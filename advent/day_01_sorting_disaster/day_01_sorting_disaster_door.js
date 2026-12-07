// Load the original door artwork first, then prepare scenes in display order.
const dailyArtwork=(()=>{
 const pending=new WeakMap();
 function ready(img){
  if(!img)return Promise.resolve();
  if(pending.has(img))return pending.get(img);
  const promise=new Promise(resolve=>{
   let finished=false;
   const done=()=>{if(finished)return;finished=true;img.removeEventListener('load',done);img.removeEventListener('error',done);resolve();};
   img.addEventListener('load',done);img.addEventListener('error',done);
   if(img.dataset.src){img.src=img.dataset.src;delete img.dataset.src;}
   if(img.complete)done();
  }).then(()=>img.naturalWidth&&typeof img.decode==='function'?img.decode().catch(()=>{}):undefined);
  pending.set(img,promise);return promise;
 }
 const section=id=>ready(document.querySelector('#'+id+' img'));
 const doors=Promise.all([ready(document.getElementById('frame')),ready(document.getElementById('panel'))]);
 const arrival=doors.then(()=>section('scene'));
 arrival.then(()=>{const link=document.createElement('link');link.rel='prefetch';link.as='document';link.href='sorting_disaster_game/index.html';document.head.appendChild(link);const first=new Image();first.src='sorting_disaster_game/assets/gideon-entrance/pose-01.webp';});
 const recognition=arrival.then(()=>section('recognition'));
 const intro=recognition.then(()=>section('introduction'));
 return {doors,arrival,recognition,intro,victory:()=>section('victory')};
})();

(()=>{const entry=document.querySelector('#entry'),panel=document.querySelector('#panel'),trigger=document.querySelector('#door-trigger'),scene=document.querySelector('#scene');let opening=false,entered=false,fallback;const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
async function enterRoom(){if(entered)return;entered=true;clearTimeout(fallback);await dailyArtwork.arrival;if(!opening||!entered)return;scene.setAttribute('aria-hidden','false');scene.classList.add('visible');entry.classList.add('depart');scene.focus({preventScroll:true});entry.setAttribute('aria-hidden','true');setTimeout(()=>{entry.hidden=true},reduce()?20:1150)}
panel.addEventListener('transitionend',e=>{if(opening&&e.propertyName==='transform')enterRoom()});trigger.addEventListener('click',async()=>{if(opening)return;opening=true;trigger.disabled=true;await dailyArtwork.doors;if(!opening)return;entry.classList.add('open');fallback=setTimeout(enterRoom,reduce()?30:2350)});window.addEventListener('north-pole-reset-door',()=>{clearTimeout(fallback);opening=false;entered=false;entry.style.transition='none';panel.style.transition='none';entry.classList.remove('open','depart');entry.hidden=false;entry.setAttribute('aria-hidden','false');trigger.disabled=false;scene.classList.remove('visible');scene.setAttribute('aria-hidden','true');scene.inert=false;void entry.offsetWidth;entry.style.removeProperty('transition');panel.style.removeProperty('transition');trigger.focus({preventScroll:true})})})();
new MutationObserver(()=>{if(document.getElementById('entry').hidden)location.replace('sorting_disaster_game/game.html?resume=1');}).observe(document.getElementById('entry'),{attributes:true,attributeFilter:['hidden']});
