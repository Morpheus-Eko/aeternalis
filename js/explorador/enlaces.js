/* Accesos a los nuevos cuadernos desde los módulos existentes. */
(() => {
  'use strict';
  if (window.AeternalisCuadernosEnlaces) {window.AeternalisCuadernosEnlaces.scan();return;}
  const base=new URL('../../',document.currentScript.src),placed=new Map();
  const groups=[
    {selector:'#aeb-bestiary',label:'Cuadernos del explorador',links:[['Nuevas criaturas','cuadernos-explorador.html?familia=fauna'],['Herbario ilustrado','herbario.html']]},
    {selector:'#ae-codice-salud',label:'Mesa del herbolario',links:[['Herbario medicinal','herbario.html#medicina'],['Plantas y hongos ilustrados','cuadernos-explorador.html?familia=flora'],['Frascos e instrumentos','cuadernos-explorador.html?familia=objetos']]},
    {selector:'#ae-folio-registro',label:'Repertorios ilustrados',links:[['Objetos para las historias','cuadernos-explorador.html?familia=objetos'],['Escudos y emblemas','assets/heraldica/']]},
    {selector:'#aet-biblioteca',label:'Colecciones de los viajeros',links:[['Cuadernos del explorador','cuadernos-explorador.html'],['Archivo heráldico','assets/heraldica/'],['Decoración y glifos','assets/decoracion/'],['Ilustraciones y recursos','assets/']]}
  ];
  if(!document.getElementById('aex-related-css')){const css=document.createElement('link');css.id='aex-related-css';css.rel='stylesheet';css.href=new URL('css/cuadernos-enlaces.css?v=53.1',base).href;document.head.append(css);}
  let queued=false;
  function scan(){
    for(const [mount,nav] of placed){if(!mount.isConnected||!nav.isConnected){nav.remove();placed.delete(mount);}}
    for(const group of groups)for(const mount of document.querySelectorAll(group.selector)){
      if(placed.has(mount))continue;
      if(mount.id==='aet-biblioteca'&&mount.querySelector('#aet-herbarium'))continue;
      const modal=mount.dataset.aefrModal==='true';
      const footer=modal?mount.querySelector('.aefr-frame .aefr-footer'):null;
      if(modal&&!footer)continue;
      const nav=document.createElement('nav');nav.className='aex-related';nav.setAttribute('aria-label',group.label);nav.dataset.aexFor=mount.id;
      const label=document.createElement('span');label.textContent=group.label;nav.append(label);
      for(const [title,path] of group.links){const a=document.createElement('a');a.href=new URL(path,base).href;a.textContent=title;a.target='_blank';a.rel='noopener noreferrer';nav.append(a);}
      if(modal)footer.before(nav);else mount.before(nav);
      placed.set(mount,nav);
    }
  }
  const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;scan();});};
  window.AeternalisCuadernosEnlaces={version:'1.2.0',scan};
  function start(){scan();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
