/* видеоурок и большая игра в отдельном окне */
(()=>{
/* если браузер не смог открыть файл по частям, загружаем видео целиком */
document.querySelectorAll('.vd video').forEach(v=>{let once=false;const src=v.getAttribute('src'),note=v.closest('.vd').querySelector('.vq');
  const whole=async()=>{if(once)return;once=true;
    try{const r=await fetch(src);if(!r.ok)throw 0;const u=URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'video/mp4'}));
      const t=v.currentTime,go=!v.paused;v.addEventListener('loadedmetadata',()=>{v.currentTime=t;if(go)v.play().catch(()=>{})},{once:true});v.src=u;v.load()}
    catch(e){if(v.error)note.textContent='Видео ашылмады. Интернетті тексеріп, бетті жаңарт.'}};
  v.addEventListener('error',whole);
  /* если сервер отдаёт файл только целиком, перемотка не работает: тогда загружаем видео в память */
  v.addEventListener('loadedmetadata',async()=>{if(once)return;const c=new AbortController();
    try{const r=await fetch(src,{headers:{Range:'bytes=0-1'},signal:c.signal});const part=r.status===206;c.abort();if(!part)whole()}catch(e){}},{once:true})});
const g=document.getElementById('xg');if(!g)return;
const b=g.querySelector('.xgb'),play=g.querySelector('.xgp'),bar=g.querySelector('.xgc'),top=g.querySelector('.xgt');
const small=()=>matchMedia('(max-width:820px),(pointer:coarse)').matches;let f=null,w=null;
const focusGame=()=>{try{f&&f.contentWindow.focus()}catch(e){}};
function full(on){b.classList.toggle('full',on);top.hidden=!on;document.documentElement.classList.toggle('xgl',on);if(on)focusGame()}
function shut(){full(false);if(f){f.remove();f=null}if(w){w.remove();w=null}bar.hidden=true;play.hidden=false;play.focus({preventScroll:true});b.scrollIntoView({block:'center'})}
const gl=()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}};
play.onclick=()=>{if(!gl()){play.disabled=true;play.style.cssText='font-size:17px;width:86%;cursor:default';play.textContent='Бұл ойынға 3D-графика керек. Сабақты басқа құрылғыда немесе Chrome-да аш.';return}
  document.querySelectorAll('video').forEach(v=>v.pause());
  w=document.createElement('p');w.className='xgw';w.textContent='Ойын жүктеліп жатыр';
  f=document.createElement('iframe');f.title=g.dataset.name;f.allow='fullscreen; autoplay';f.onload=()=>{if(w){w.remove();w=null}focusGame()};f.src=g.dataset.src;
  b.append(f);play.hidden=true;bar.hidden=false;if(small())full(true);else b.scrollIntoView({block:'center'})};
g.querySelector('.xgf').onclick=()=>full(true);
g.querySelectorAll('.xgx').forEach(x=>x.onclick=()=>{if(b.classList.contains('full')&&!small()){full(false);focusGame()}else shut()});
})();
