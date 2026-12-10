/* La mesa es una entrada al mismo mapa. El diálogo conserva el encuadre de Leaflet. */
(() => {
  'use strict';
  const root=document.getElementById('aeternalis-atlas');
  if(!root || document.getElementById('ae-mesa'))return;
  const base=new URL('../../',document.currentScript.src);
  const page=path=>new URL(path,base).href;
  const forum=location.origin!==base.origin;
  const exit=forum?'/':page('biblioteca/index.html');
  const label=forum?'Foro':'Biblioteca';
  const editor=['cartografo','caminos','dibujar'].some(k=>new URLSearchParams(location.search).get(k)==='1');
  const dialog=document.createElement('dialog');
  dialog.id='ae-mesa';
  dialog.setAttribute('aria-labelledby','ae-mesa-titulo');
  const books=[
    ['mapa','Atlas de los reinos','Abrir el mapa','biblioteca/assets/books/02_atlas_aeternalis.webp','Encuadernación azul con rosa de los vientos'],
    ['rutas','Libro de caminos','Planificar un viaje','assets/explorador/objetos/exp-003.webp','Brújulas y estuche sobre una carta de viaje'],
    ['mar','Carta náutica','Explorar los mares','assets/explorador/objetos/exp-002.webp','Carta de navegación con ornamentos de metal']
  ];
  dialog.innerHTML=`
    <div class="am-pliego">
      <nav aria-label="Salir de la mesa"><a href="${exit}">‹ &nbsp;${label}</a><span>Aeternalis</span><a href="${page('herbario.html')}">Herbario &nbsp;›</a></nav>
      <section>
        <header><span>Atlas de Aeternalis</span><h1 id="ae-mesa-titulo">Mesa de cartografía</h1></header>
        <div class="am-tomos">${books.map(([key,title,action,src,alt])=>`
          <button type="button" data-abrir="${key}">
            <span class="am-tapa"><img src="${page(src)}" alt="${alt}" fetchpriority="high"></span>
            <strong>${title}</strong><span class="am-accion">${action} &nbsp;›</span>
          </button>`).join('')}</div>
        <button type="button" data-abrir="ciudades">
          <img src="${page('assets/heraldica/escudos/her-113-buho-alado-con-escudete-dorado.webp')}" alt="">
          <span>Ciudades y emblemas<small>Consultar el índice ilustrado</small></span>
          <img src="${page('assets/heraldica/escudos/her-063-cabeza-de-kraken-sobre-azul.webp')}" alt="">
        </button>
        <div class="am-aviso" role="status"></div>
      </section>
    </div>`;
  document.body.append(dialog);
  const status=dialog.querySelector('[role="status"]');
  const byId=id=>document.getElementById(id);
  let back, pending, timer, failed=false;
  const heading=dialog.querySelector('h1');heading.tabIndex=-1;
  const ready=()=>typeof window.AeternalisAtlas?.open==='function';
  const stop=()=>{clearTimeout(timer);pending=null;status.textContent='';};
  function desk(){
    stop();
    if(!dialog.open){
      if(dialog.showModal)dialog.showModal();
      else {dialog.setAttribute('open','');root.setAttribute('inert','');}
      heading.focus({preventScroll:true});
    }
  }
  function dismiss(){
    if(!dialog.open)return;
    if(dialog.close)dialog.close();
    else {dialog.removeAttribute('open');root.removeAttribute('inert');}
    if(back)back.focus({preventScroll:true});
  }
  function error(message){
    stop();desk();
    status.textContent=message+' ';
    const retry=document.createElement('button');
    retry.type='button';retry.textContent='Reintentar';retry.onclick=()=>location.reload();status.append(retry);
  }
  function fail(){
    failed=true;
    error('No se pudo abrir el atlas.');
  }
  function navigate(view,id){
    const url=new URL(location.href);
    url.searchParams.delete('naval');url.searchParams.delete('vista');url.searchParams.delete('ciudad');
    if(view==='ciudad')url.searchParams.set('ciudad',id);
    else if(view)url.searchParams.set('vista',view);
    if(url.href!==location.href)try{history.pushState({aeMesa:true},'',url);}catch(_){}
  }
  function enter(view,id,save){
    if(failed)return fail();
    if(!pending)pending=Date.now();
    clearTimeout(timer);
    const sea=byId('ae-toggle-naval');
    if(view==='mar' && ready() && !sea && !window.AeternalisMaestro &&
       !document.querySelector('script[src*="JS_CARGADOR_SUPERMAPA_NAVAL"],script[src*="js/supermapa-naval.js"]')){
      const naval=document.createElement('script');
      naval.src=page('foroactivo/JS_CARGADOR_SUPERMAPA_NAVAL.js?v=3.9.7');
      naval.onerror=()=>error('No se pudo cargar la carta náutica.');
      document.head.append(naval);
    }
    if(!ready() || (view==='mar' && !sea)){
      if(Date.now()-pending>45000)return error(ready()?'La carta náutica no está disponible. Puedes abrir el atlas terrestre.':'El atlas tarda en responder.');
      if(dialog.open)status.textContent=view==='mar'?'Desplegando la carta náutica…':'Desplegando el atlas…';
      timer=setTimeout(()=>enter(view,id,save),120);
      return;
    }
    stop();dismiss();
    if(sea && (sea.getAttribute('aria-pressed')==='true')!==(view==='mar'))sea.click();
    window.AeternalisAtlas.open(view==='mar'?'mapa':view,id);
    if(save)navigate(view,id);
  }
  function route(){
    const q=new URLSearchParams(location.search), city=q.get('ciudad'), view=q.get('vista');
    stop();
    if(editor)return dismiss();
    if(/^(?:place-\d+|poi-laberinto-ataras|poi-santuario-eradil)$/.test(city||''))return enter('ciudad',city);
    if(q.get('naval')==='1')return enter('mar');
    if(books.some(b=>b[0]===view)||view==='ciudades')return enter(view);
    desk();
  }
  function install(){
    const bar=root.querySelector('.ae-atlas__buttons');
    if(!bar||back)return;
    const link=bar.querySelector('.ae-atlas__exit');
    if(!forum && link){link.href=exit;link.title='Volver a la Biblioteca';link.textContent='‹ Biblioteca';}
    back=document.createElement('button');back.id='ae-volver-mesa';back.type='button';
    back.title='Volver a la mesa de cartografía';back.setAttribute('aria-label',back.title);
    back.innerHTML='<span aria-hidden="true">☰</span><span> Menú</span>';
    back.onclick=()=>{if(!editor)navigate();desk();};bar.prepend(back);
  }
  dialog.addEventListener('click',e=>{
    const btn=e.target.closest('button[data-abrir]');
    if(btn)enter(btn.dataset.abrir,null,true);
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(ready())enter('mapa',null,true);});
  document.addEventListener('ae:atlas-ready',install);
  document.addEventListener('ae:atlas-error',fail);
  window.addEventListener('popstate',route);
  if(ready())install();
  route();
})();
