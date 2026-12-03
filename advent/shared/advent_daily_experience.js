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
 const recognition=arrival.then(()=>section('recognition'));
 const intro=recognition.then(()=>section('introduction'));
 return {doors,arrival,recognition,intro,victory:()=>section('victory')};
})();

(()=>{const entry=document.querySelector('#entry'),panel=document.querySelector('#panel'),trigger=document.querySelector('#door-trigger'),scene=document.querySelector('#scene');let opening=false,entered=false,fallback;const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
async function enterRoom(){if(entered)return;entered=true;clearTimeout(fallback);await dailyArtwork.arrival;if(!opening||!entered)return;scene.setAttribute('aria-hidden','false');scene.classList.add('visible');entry.classList.add('depart');scene.focus({preventScroll:true});entry.setAttribute('aria-hidden','true');setTimeout(()=>{entry.hidden=true},reduce()?20:1150)}
panel.addEventListener('transitionend',e=>{if(opening&&e.propertyName==='transform')enterRoom()});trigger.addEventListener('click',async()=>{if(opening)return;opening=true;trigger.disabled=true;await dailyArtwork.doors;if(!opening)return;entry.classList.add('open');fallback=setTimeout(enterRoom,reduce()?30:2350)});window.addEventListener('north-pole-reset-door',()=>{clearTimeout(fallback);opening=false;entered=false;entry.style.transition='none';panel.style.transition='none';entry.classList.remove('open','depart');entry.hidden=false;entry.setAttribute('aria-hidden','false');trigger.disabled=false;scene.classList.remove('visible');scene.setAttribute('aria-hidden','true');scene.inert=false;void entry.offsetWidth;entry.style.removeProperty('transition');panel.style.removeProperty('transition');trigger.focus({preventScroll:true})})})();


(()=>{
 const $=id=>document.getElementById(id), entry=$('entry'), arrival=$('scene'), recognition=$('recognition'), intro=$('introduction'), gameScreen=$('game-screen'), victory=$('victory'), frame=$('game-frame');
 const HOLD_ARRIVAL=1000, HOLD_RECOGNITION=2000, FADE=650;
 let phase='door', sequenceStarted=false;
 const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fadeTime=()=>reduce()?5:FADE;
 function show(el){el.inert=false;el.setAttribute('aria-hidden','false');el.classList.add('active');}
 function hide(el){el.inert=true;el.setAttribute('aria-hidden','true');el.classList.remove('active');}
 function startSequence(){
  if(sequenceStarted||!entry.hidden)return;sequenceStarted=true;phase='arrival';
  setTimeout(async()=>{await dailyArtwork.recognition;phase='recognition';show(recognition);arrival.setAttribute('aria-hidden','true');arrival.inert=true;
    setTimeout(async()=>{await dailyArtwork.intro;phase='intro';show(intro);$('lets-play').focus({preventScroll:true});setTimeout(()=>hide(recognition),fadeTime());},HOLD_RECOGNITION+fadeTime());
  },HOLD_ARRIVAL);
 }
 new MutationObserver(startSequence).observe(entry,{attributes:true,attributeFilter:['hidden']});
 function launchGame(){
  if(phase!=='intro'&&phase!=='victory')return;
  const from=phase==='intro'?intro:victory;phase='loading-game';
  frame.addEventListener('load',()=>{if(phase!=='loading-game')return;phase='game';show(gameScreen);hide(from);frame.focus({preventScroll:true});dailyArtwork.victory();},{once:true});
  frame.src=document.body.dataset.game;
 }
 $('lets-play').addEventListener('click',launchGame);$('play-again').addEventListener('click',launchGame);
 window.addEventListener('message',e=>{
  if(e.source!==frame.contentWindow||e.data?.type!==document.body.dataset.completion||phase!=='game')return;
  phase='completing';setTimeout(async()=>{await dailyArtwork.victory();if(phase!=='completing')return;phase='victory';show(victory);$('exit-day').focus({preventScroll:true});setTimeout(()=>hide(gameScreen),fadeTime());},650);
 });
 $('exit-day').addEventListener('click',()=>{if(phase==='victory')location.href=document.body.dataset.home;});
})();
