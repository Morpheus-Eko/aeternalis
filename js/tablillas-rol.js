/* AETERNALIS · Tablillas de rol v1.0
 * data-yt="ID_DE_11_CARACTERES" => pestillo musical lateral.
 * La reproducción solo comienza mediante clic; no se extraen pistas ni se descarga audio.
 * IMPORTANTE: YouTube no garantiza la reproducción de vídeos incrustados ocultos:
 * algunos navegadores, vídeos o políticas del servicio pueden bloquearla.
 */
(function(){
  'use strict';
  if(window.AeternalisTablillasRol){
    window.AeternalisTablillasRol.scan();
    return;
  }
  var ROOT='.ae-tablilla[data-yt],.ae-tablilla[data-youtube],.trolus[data-yt],.trolus[data-youtube],.tama[data-yt],.tama[data-youtube]';
  var idPattern=/^[A-Za-z0-9_-]{11}$/;
  var built=new WeakSet();
  var records=new WeakMap();
  var current=null;
  var apiPromise=null;
  var ticket=0;
  var ytPlayer=null;
  var state='idle';

  function parseId(value){
    var text=String(value||'').trim();
    if(idPattern.test(text))return text;
    // Se mantiene compatibilidad con URL completa, aunque la tablilla solo precisa el ID.
    try{
      var url=new URL(text,window.location.href);
      if(!/(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|(^|\.)youtu\.be$/.test(url.hostname))return '';
      var candidate=url.hostname.endsWith('youtu.be')?url.pathname.split('/')[1]:
        url.searchParams.get('v')||url.pathname.match(/\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/)?.[1];
      return idPattern.test(candidate||'')?candidate:'';
    }catch(_e){return '';}
  }
  function readId(root){
    return parseId(root.getAttribute('data-yt')||root.getAttribute('data-youtube'));
  }
  function label(record,mode){
    var button=record.button;
    var captions={idle:'Play',loading:'Cargando',playing:'Pausa',paused:'Play',ended:'Play',error:'Abrir'};
    var icons={idle:'▶',loading:'◌',playing:'Ⅱ',paused:'▶',ended:'▶',error:'↗'};
    var action=mode==='playing'?'Pausar música':mode==='error'?'Abrir el tema musical en YouTube':'Reproducir música';
    button.dataset.state=mode;
    button.setAttribute('aria-label',action);
    button.title=action;
    button.setAttribute('aria-pressed',String(mode==='playing'));
    button.querySelector('.ae-rol-music-mark').textContent=icons[mode]||'▶';
    button.querySelector('.ae-rol-music-caption').textContent=captions[mode]||'Play';
  }
  function ensureApi(){
    if(window.YT&&typeof window.YT.Player==='function')return Promise.resolve();
    if(apiPromise)return apiPromise;
    apiPromise=new Promise(function(resolve,reject){
      var old=window.onYouTubeIframeAPIReady;
      var settled=false;
      var timeout=window.setTimeout(function(){
        if(!settled){settled=true;reject(new Error('YouTube no respondió'));}
      },15000);
      function ready(){
        if(typeof old==='function'){try{old();}catch(e){console.warn('[AE/Tablillas] callback YouTube externo',e);}}
        if(!settled){settled=true;window.clearTimeout(timeout);resolve();}
      }
      window.onYouTubeIframeAPIReady=ready;
      if(window.YT&&typeof window.YT.Player==='function'){ready();return;}
      if(!document.querySelector('script[src*="youtube.com/iframe_api"]')){
        var script=document.createElement('script');
        script.src='https://www.youtube.com/iframe_api';
        script.async=true;
        script.onerror=function(){
          if(!settled){settled=true;window.clearTimeout(timeout);reject(new Error('Error al cargar API de YouTube'));}
        };
        (document.head||document.documentElement).appendChild(script);
      }
    }).catch(function(error){apiPromise=null;throw error;});
    return apiPromise;
  }
  function destroy(){
    ticket++;
    if(ytPlayer){try{ytPlayer.destroy();}catch(_e){}ytPlayer=null;}
    var old=document.getElementById('ae-rol-music-host');
    if(old)old.remove();
    if(current){label(current,'idle');current=null;}
    state='idle';
  }
  function host(){
    var wrap=document.createElement('div');
    wrap.id='ae-rol-music-host';
    wrap.setAttribute('aria-hidden','true');
    // Compatibilidad con la experiencia original: se oye la pista sin mostrar el vídeo.
    // No es una modalidad oficial de audio de YouTube.
    wrap.style.cssText='position:fixed;left:-10000px;top:0;width:200px;height:200px;overflow:hidden;opacity:0;pointer-events:none;z-index:-1;';
    var node=document.createElement('div');
    wrap.appendChild(node);
    document.body.appendChild(wrap);
    return node;
  }
  function start(record){
    destroy();
    current=record;
    state='loading';
    label(record,state);
    var generation=ticket;
    ensureApi().then(function(){
      if(generation!==ticket||current!==record)return;
      var node=host();
      ytPlayer=new window.YT.Player(node,{
        width:'200',height:'200',videoId:record.id,
        playerVars:{
          autoplay:1,controls:0,playsinline:1,rel:0,
          origin:window.location.origin
        },
        events:{
          onReady:function(ev){
            if(generation!==ticket||current!==record)return;
            try{ev.target.playVideo();}catch(error){failed(record,error);}
          },
          onStateChange:function(ev){
            if(generation!==ticket||current!==record)return;
            var v=ev.data;
            if(v===1)state='playing';
            else if(v===2)state='paused';
            else if(v===0)state='ended';
            else return;
            label(record,state);
          },
          onAutoplayBlocked:function(){
            if(generation!==ticket||current!==record)return;
            state='error';label(record,state);
          },
          onError:function(ev){
            if(generation!==ticket||current!==record)return;
            failed(record,new Error('Error '+ev.data));
          }
        }
      });
    }).catch(function(error){
      if(generation===ticket&&current===record)failed(record,error);
    });
  }
  function failed(record,error){
    state='error';label(record,state);
    console.warn('[AE/Tablillas] No se pudo iniciar YouTube. Se permite abrir el enlace original.',error);
  }
  function toggle(record){
    if(current!==record){start(record);return;}
    if(state==='error'){
      window.open('https://www.youtube.com/watch?v='+encodeURIComponent(record.id),'_blank','noopener,noreferrer');
      return;
    }
    if(state==='loading')return;
    if(!ytPlayer){start(record);return;}
    try{
      if(state==='playing'){
        ytPlayer.pauseVideo();
        state='paused';label(record,state);
      }else{
        ytPlayer.playVideo();
        state='playing';label(record,state);
      }
    }catch(error){failed(record,error);}
  }
  function scan(){
    document.querySelectorAll(ROOT).forEach(function(root){
      if(built.has(root))return;
      built.add(root);
      var id=readId(root);
      if(!id){console.warn('[AE/Tablillas] Se requiere ID de vídeo YouTube de 11 caracteres.',root);return;}
      var button=document.createElement('button');
      button.type='button';
      button.className='ae-rol-music';
      button.innerHTML='<span class="ae-rol-music-mark" aria-hidden="true">▶</span><span class="ae-rol-music-caption" aria-hidden="true">Play</span>';
      root.appendChild(button);
      var record={root:root,id:id,button:button};
      records.set(root,record);
      label(record,'idle');
      button.addEventListener('click',function(){toggle(record);});
    });
  }
  function schedule(){
    if(schedule.queued)return;
    schedule.queued=true;
    window.setTimeout(function(){schedule.queued=false;scan();},120);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scan,{once:true});
  else scan();
  var observer=new MutationObserver(function(mutations){
    // No se analiza todo el documento si solo cambian atributos/textos de un reproductor.
    if(mutations.some(function(m){return m.addedNodes&&m.addedNodes.length>0;}))schedule();
  });
  observer.observe(document.documentElement,{childList:true,subtree:true});
  window.AeternalisTablillasRol={version:'1.0.0',scan:scan};
})();