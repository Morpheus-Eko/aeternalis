/* Aeternalis · laboratorio iconográfico v1.3.0 · no altera datos del juego */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),root=$('ae-gallery'),status=$('ae-status'),search=$('ae-find');
 const data={view:'herbs',query:'',herbs:[],diseases:[],icon:null,rules:null};
 const valid=path=>typeof path==='string'&&(
  /^assets\/(?:explorador\/(?:flora|objetos)\/exp-\d{3}|decoracion\/escenas\/dec-\d{3}-[a-z0-9-]+)\.(?:webp|png)$/.test(path)||
  /^assets\/(medicina|codex|pestilencias)\/[a-zA-Z0-9_/-]+\.webp$/.test(path)|| /^assets\/medicina\/patologias-v01\/(fd|com|sn)_(paciente|signos|organo|cuidados)(?:_tinta)?\.svg$/.test(path) )&&!path.includes('..');
 const image=(path,caption,archival)=>{
  if(!valid(path))return null;
  const figure=document.createElement('figure'),link=document.createElement('a'),img=document.createElement('img'),text=document.createElement('figcaption');
  link.href='../'+(valid(archival)?archival:path);link.target='_blank';link.rel='noopener noreferrer';link.title='Ampliar ilustración';
  if(path.startsWith('assets/explorador/')||path.startsWith('assets/decoracion/'))figure.classList.add('gabinete__color');
  img.src='../'+path;img.loading='lazy';img.decoding='async';img.alt=caption;
  text.textContent=caption;link.appendChild(img);figure.append(link,text);return figure;
 };
 const paragraph=(text,cls)=>{const el=document.createElement('p');if(cls)el.className=cls;el.textContent=text;return el;};
 const card=(title,sub,kind)=>{
  const article=document.createElement('article');article.className='gabinete__card gabinete__card--'+kind;
  const h=document.createElement('h2');h.textContent=title;article.append(h,paragraph(sub,'gabinete__sub'));return article;
 };
 const imageBand=(article,items)=>{
  const band=document.createElement('div');band.className='gabinete__plates';
  for(const item of items){if(!item)continue;const f=image(item.path,item.label,item.archival);if(f)band.appendChild(f);}
  if(band.childElementCount)article.appendChild(band);
 };
 const normalize=name=>name.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const filtered=name=>normalize(name).includes(data.query);
 function herbPlate(h){
  const {plate}=h;
  if(!plate||!/^assets\/medicina\/herbario-v55\/folio-[12]\.webp$/.test(plate.image)||
     !Array.isArray(plate.rect)||plate.rect.length!==4||!plate.rect.every(Number.isInteger)||
     !Number.isInteger(plate.width)||!Number.isInteger(plate.height))return null;
  const [x,y,width,height]=plate.rect;
  if(x<0||y<0||width<=0||height<=0||x+width>plate.width||y+height>plate.height)return null;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),drawing=document.createElementNS(ns,'image');
  svg.setAttribute('viewBox',plate.rect.join(' '));svg.setAttribute('overflow','hidden');
  svg.setAttribute('role','img');svg.setAttribute('aria-label',h.name);
  drawing.setAttribute('href','../'+plate.image);
  drawing.setAttribute('width',plate.width);drawing.setAttribute('height',plate.height);
  const link=document.createElement('a');link.className='gabinete__herb-plate';
  link.href='../'+plate.image;link.target='_blank';link.rel='noopener noreferrer';link.title='Ver el pliego de ocho materias';
  svg.appendChild(drawing);link.appendChild(svg);return link;
 }
 function herbCards(){
  return data.herbs.filter(h=>filtered([h.name,h.region,h.fieldStudy&&h.fieldStudy.name].join(' '))).map(h=>{
   const item=data.icon.herbs[h.id],s=h.fieldStudy,a=card(h.name,h.region,'herb');
   const portrait=herbPlate(h);
   if(portrait)a.appendChild(portrait);
   imageBand(a,[
    s&&{path:s.image,label:'Especie comparada · '+s.name},
    item&&{path:item.instrument,label:item.instrumentLabel||'Objeto de la escena'},
    {path:h.image,label:h.imageStatus},
    {path:h.detail,label:h.illustrationNote}]);
   if(s)a.appendChild(paragraph(s.note,'gabinete__field'));
   const nav=document.createElement('nav');
   nav.className='gabinete__links';
   for(const [label,href] of [['Ficha medicinal','./index.html?hierba='+encodeURIComponent(h.id)],['Herbario','../herbario.html#'+encodeURIComponent(h.id)]]){
    const link=document.createElement('a');link.href=href;link.textContent=label;nav.appendChild(link);
   }
   a.appendChild(nav);
   return a;
  });
 }
 function diseaseCards(){
  return data.diseases.filter(d=>filtered(d.name)).map(d=>{
   const item=data.icon.diseases[d.id],a=card(d.name,d.region,'disease');
   if(item)imageBand(a,item.specific?[
    item.specific.patient,item.specific.signs,item.specific.organ,
    {path:item.seal,label:'Sello del expediente'}
   ]:[{path:item.seal,label:'Sello del expediente'},item.anatomy,item.detail,item.consequence]);
   a.appendChild(paragraph('Umbral de exposición: superar '+d.target+' en 1d100 modificado.','gabinete__field'),paragraph(item&&(item.specificDisclaimer||item.disclaimer)||'Grabados no diagnósticos.','gabinete__warning'));
   return a;
  });
 }
 function careCards(){
  const c=data.icon.care,rows=[];
  if(!c)return rows;
  for(const d of data.diseases.filter(d=>filtered(d.name)||!data.query)){
   const a=card('Cuidados · '+d.name,'Las bonificaciones proceden del reglamento original; las imágenes son genéricas.','care');
   const specific=data.icon.diseases[d.id]&&data.icon.diseases[d.id].specific;
   imageBand(a,[...(specific?[specific.care]:[]),c.potion,c.spell,c.followup]);
   a.appendChild(paragraph(data.rules.potion+' +'+d.potion+' · '+data.rules.spell+' +'+d.spell,'gabinete__field'),paragraph('Los vendajes y utensilios no curan ni revierten secuelas automáticamente.','gabinete__warning'));
   rows.push(a);
  }
  return rows;
 }
 function render(){
  root.replaceChildren();const cards=data.view==='herbs'?herbCards():data.view==='diseases'?diseaseCards():careCards();
  for(const c of cards)root.appendChild(c);
  status.textContent=cards.length+' fichas a la vista · catálogo ilustrativo no canónico';
 }
 for(const button of document.querySelectorAll('[data-view]'))button.addEventListener('click',()=>{
  data.view=button.dataset.view;for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b===button));
  search.value='';data.query='';render();
 });
 search.addEventListener('input',()=>{data.query=normalize(search.value.trim());render();});
 Promise.all([
  fetch('../data/codice-salud/compendio.json?v=2.5.0'),
  fetch('../data/pestilencias/enfermedades.json?v=1.4.0'),
  fetch('../data/codice-salud/iconografia-clinica-v01.json?v=1.3.0')
 ].map(r=>r.then(x=>{if(!x.ok)throw Error('HTTP '+x.status);return x.json();})))
 .then(([book,rules,icon])=>{
  if(!Array.isArray(book.herbs)||!Array.isArray(rules.diseases)||icon.schema!=='aeternalis-codice-salud-iconografia-v1')throw Error('Catálogos incompatibles');
  data.herbs=book.herbs;data.diseases=rules.diseases;data.rules=rules.rules;data.icon=icon;render();
 }).catch(e=>{status.textContent='No se pudo leer la biblioteca: '+e.message;});
})();
