/* Dos catálogos canónicos. Cada ficha medicinal tiene su propia lámina y un estudio de contraste. */
(() => {
  'use strict';
  const root=document.getElementById('herbario'),lupa=document.getElementById('lupa');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const get=async path=>{
    const response=await fetch(path,{cache:'no-cache'});
    if(!response.ok)throw Error(path);
    return response.json();
  };
  const groups=[
    ['medicina','Hierbas medicinales','Apuntes de la botica','h-11'],
    ['flores','Flores de los reinos','Corolas, cálices y campanillas','exp-073',[38,39,40,41,42,43,44,46,47,48,49,57,60,62,66,67,68,69,70,73,74,76,78,86,88,89]],
    ['bosque','Árboles y bejucos','Del tocón al dosel','exp-055',[53,54,55,58,87,93]],
    ['frutos','Frutos y bulbos','Semillas, espinas y raíces','exp-083',[52,63,64,65,77,83,85]],
    ['hongos','Reino de los hongos','En la madera, en la piedra, junto al agua','exp-056',[56,59,79,80,81,84,91]],
    ['copas','Copas y cazadoras','Trampas y tallos del dosel','exp-071',[61,71,72,90,92]]
  ].map(([id,name,caption,cover,numbers])=>({id,name,caption,cover,numbers}));
  const byId=new Map(),leaves=[],pairs=new Map();
  let current,query='',scope='indice',lastPage='',viewIndex=-1;
  const markKey='aeternalis.herbario.senal';
  const saved=()=>{try{return byId.get(localStorage.getItem(markKey));}catch(_){return null;}};
  function chapter(id){return groups.find(group=>group.id===id);}
  function register(data,group){
    const med=group.id==='medicina',id=data.id;
    const [name,latin]=med?data.name.split(' · '):[data.nombre,''];
    const art=med?data.plate:{image:data.ruta,width:data.dimensiones[0],height:data.dimensiones[1]};
    const keywords=med?[data.region,data.description,data.fieldStudy.organ,latin,data.usage]:[data.tipo,...data.motivos,data.ambientacion,data.contexto];
    const leaf={id,med,name,latin,data,group,art,number:leaves.length+1,search:fold([name,group.name,...keywords].join(' '))};
    if(med)pairs.set(data.fieldStudy.id,id);
    group.items.push(leaf);leaves.push(leaf);byId.set(id,leaf);
  }
  function artwork(art,name,cls=''){
    if(!art.rect)return `<img class="${cls}" src="${esc(art.image)}" alt="${esc(name)}" loading="${cls==='thumb'?'lazy':'eager'}" decoding="async">`;
    const [x,y,w,h]=art.rect;
    return `<svg class="${cls}" viewBox="${x} ${y} ${w} ${h}" style="aspect-ratio:${w}/${h}" overflow="hidden" role="img" aria-label="${esc(name)}"><image href="${esc(art.image)}" width="${art.width}" height="${art.height}"/></svg>`;
  }
  function activeIllustration(){
    const {data,art,name}=current;
    const detail=data.vistas?.[viewIndex];
    return detail?{art:{...art,rect:detail.rect},title:detail.nombre,detail}:{art,title:name};
  }
  function illustration(){
    const {art,title,detail}=activeIllustration();
    const d=current.data;
    return `<figure>
      <button type="button" class="lamina${current.med?' acuarela':''}" data-act="lupa" aria-label="Ampliar ${esc(title)}">${artwork(art,title,'original')}<span>Ampliar ＋</span></button>
      <figcaption>${esc(detail?.nombre||d.tipo||d.fieldStudy?.organ)}</figcaption></figure>
      ${d.vistas?.length?`<div class="vistas">${['Completa',...d.vistas.map(v=>v.nombre)].map((t,i)=>`<button data-view="${i-1}" aria-pressed="${i-1===viewIndex}">${esc(t)}</button>`).join('')}</div>`:''}`;
  }
  function related(id,heading){
    const l=byId.get(id);
    return l?`<a class="cruce" href="#${l.id}">${artwork(l.art,'','thumb')}<span><small>${heading}</small>${esc(l.name)} &nbsp;›</span></a>`:'';
  }
  function medicinal(){
    const d=current.data,s=d.fieldStudy;
    return `<p class="inicio">${esc(d.description)}</p>
      <dl>${[['Lugar',d.region],['Observación',s.season],['Parte estudiada',s.organ]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <h2>Notas del herbolario</h2><p>${esc(s.note)}</p>
      ${related(s.id,'Otra especie · Lámina comparada')}
      <details><summary>Preparación y uso en el rol</summary>
        <dl>${[['Preparación',d.preparation],['Uso',d.usage],['Límites',d.limits],['Riesgo',d.risk],['Fuente',d.source]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <small>Botánica ficticia de Aeternalis. Sin aplicación médica real.</small>
      </details>
      <details><summary>Una historia de campo</summary><p>${esc(s.encounter)}</p></details>
      <a class="obra" href="codice-salud/index.html?hierba=${d.id}">Abrir esta ficha en el Códice Médico ↗</a>`;
  }
  function botanical(){
    const d=current.data, {detail}=activeIllustration(), text=detail||d;
    return `<p class="inicio">${esc(text.ambientacion)}</p>
      <h2>Rasgos de la lámina</h2><p>${esc(text.descripcionVisual)}</p>
      ${related(pairs.get(current.id),'Comparar con la botica')}
      ${[['Entorno',text.contexto],['En el camino',text.usoNarrativo],['Créditos visibles en el original',d.procedenciaVisible]].filter(([,v])=>v).map(([k,v])=>`<details><summary>${k}</summary><p>${esc(v)}</p></details>`).join('')}
      <a class="obra" href="cuadernos-explorador.html?familia=flora">Ver la colección de los Cuadernos ↗</a>`;
  }
  function page(){
    const {name,latin,number,group,id}=current;
    const n=number-1;
    const previous=leaves[n-1],next=leaves[n+1],marked=saved()?.id===id;
    return `<div class="pasos"><a href="#${scope}">‹ Índice</a><a href="#${group.id}">${group.name}</a>
      <button type="button" aria-pressed="${marked}" data-act="guardar">${marked?'Quitar cinta':'Marcar página'}</button></div>
      <article class="libro">
        <section class="hoja imagen"><div class="folio">Lámina ${String(number).padStart(2,'0')} &nbsp; ✧ &nbsp; ${leaves.length}</div>${illustration()}</section>
        <section class="hoja texto"><span class="folio">${group.caption}</span>
        <h1 tabindex="-1">${esc(name)}</h1>${latin?`<i>${esc(latin)}</i>`:''}
        ${current.med?medicinal():botanical()}
        </section>
      </article>
      <nav class="pasos" aria-label="Pasar página">
       <a rel="prev" href="#${previous?.id||'indice'}">‹ ${previous?'Anterior':'Índice'}</a><span>${number} / ${leaves.length}</span>
       <a rel="next" href="#${next?.id||'indice'}">${next?'Siguiente':'Índice'} ›</a>
      </nav>`;
  }
  function index(){
    const group=chapter(scope), mark=saved();
    return `<div class="libro indice">
      <section class="hoja cubierta">
        <span class="folio">Gran Biblioteca &nbsp; ✧ &nbsp; Aeternalis</span>
        <img class="portada" src="assets/decoracion/libros/dec-003-libro-arbol-medallon-turquesa.webp" alt="Cubierta del árbol de luz turquesa">
        <h1 tabindex="-1">Herbario</h1><p>Flora y hongos de los reinos</p>
        <div class="folio">${leaves.length-groups[0].items.length} láminas de campo · ${groups[0].items.length} fichas medicinales</div>
        ${mark?`<a class="cinta" href="#${mark.id}">Volver a la cinta · ${esc(mark.name)} ›</a>`:''}
      </section>
      <section class="hoja sumario">
        <div class="folio">${group?`<a href="#indice">‹ Todos los capítulos</a>`:'Índice ilustrado'}</div>
        <h2>${group?.name||'Tabla de materias'}</h2>
        <label class="buscar"><span aria-hidden="true">⌕</span><input id="consulta" type="search" value="${esc(query)}" placeholder="Buscar por nombre, entorno o rasgo…" aria-label="Buscar en ${group?.name||'todo el herbario'}" autocomplete="off"></label>
        <nav class="capitulos" aria-label="Índice del Herbario"></nav>
      </section></div>`;
  }
  function results(){
    const group=chapter(scope), q=fold(query);
    const holder=root.querySelector('.capitulos');
    if(!group&&!q){
      holder.innerHTML=groups.map((g,i)=>`<a href="#${g.id}">${artwork(byId.get(g.cover).art,'','thumb')}<span><small>Capítulo ${['I','II','III','IV','V','VI'][i]}</small>${g.name}</span><em>${g.items.length}</em></a>`).join('');
    }else{
      const items=(group?.items||leaves).filter(l=>q.split(/\s+/).every(term=>l.search.includes(term)));
      holder.innerHTML=items.map(l=>`<a href="#${l.id}">${artwork(l.art,'','thumb')}<span><small>${esc(l.data.tipo||l.group.name)}</small>${esc(l.name)}</span><em>${l.number}</em></a>`).join('')||'<p role="status">No hay coincidencias. Prueba con otro nombre o rasgo.</p>';
    }
    holder.scrollTop=0;
  }
  function render(){
    if(lupa.open)lupa.close();
    const id=location.hash.slice(1);
    current=byId.get(id);viewIndex=-1;
    if(!current){
      const next=chapter(id)?.id||'indice';
      if(next!==scope)query='';
      scope=next;
    }else if(!lastPage)scope=current.group.id;
    document.title=(current?.name||chapter(scope)?.name||'Flora y hongos')+' · Herbario de Aeternalis';
    root.innerHTML=current?page():index();
    if(!current){
      results();root.querySelector('input').addEventListener('input',e=>{query=e.target.value;results();});
      const old=root.querySelector('.capitulos [href="#'+lastPage+'"]');
      if(old)old.scrollIntoView?.({block:'nearest'});
    }
    if(lastPage)root.querySelector('h1').focus({preventScroll:true});
    window.scrollTo(0,0);
    lastPage=current?.id||scope;
  }
  root.addEventListener('click',e=>{
    const btn=e.target.closest('button');if(!btn||!current)return;
    if(btn.dataset.act==='guardar'){
      try{
        const marked=saved()?.id===current.id;
        if(marked)localStorage.removeItem(markKey);else localStorage.setItem(markKey,current.id);
        btn.textContent=marked?'Marcar página':'Quitar cinta';btn.setAttribute('aria-pressed',String(!marked));
      }catch(_){btn.textContent='Guardado no disponible';}
    }else if(btn.dataset.act==='lupa'){
      const {art,title}=activeIllustration();
      lupa.querySelector('figure').innerHTML=artwork(art,title,'ampliada')+'<figcaption>'+esc(title)+'</figcaption>';
      lupa.showModal();
    }else if(btn.hasAttribute('data-view')){
      viewIndex=Number(btn.dataset.view);
      root.innerHTML=page();
      root.querySelector('[data-view][aria-pressed=true]').focus({preventScroll:true});
    }
  });
  lupa.addEventListener('click',e=>{if(e.target===lupa)lupa.close();});
  document.addEventListener('keydown',e=>{
    if(!current||lupa.open||e.altKey||e.metaKey||e.ctrlKey)return;
    const key={ArrowLeft:'prev',ArrowRight:'next'}[e.key];
    if(key){e.preventDefault();root.querySelector('[rel='+key+']').click();}
  });
  Promise.all([get('data/explorador/catalogo.json'),get('data/codice-salud/compendio.json')]).then(([catalog,book])=>{
    const flora=new Map(catalog.recursos.filter(r=>r.familia==='flora').map(r=>[r.id,r]));
    for(const group of groups){
      group.items=[];
      const data=group.numbers?group.numbers.map(n=>flora.get('exp-'+String(n).padStart(3,'0'))):book.herbs;
      for(const entry of data)register(entry,group);
    }
    window.addEventListener('hashchange',render);render();
  }).catch(err=>{
    console.error('[Herbario]',err);
    root.innerHTML='<p role="alert">No se pudo abrir el Herbario. <button>Volver a intentar</button></p>';
    root.querySelector('button').onclick=()=>location.reload();
  });
})();
