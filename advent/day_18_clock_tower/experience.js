(() => {
'use strict';
const $=id=>document.getElementById(id), status=$('status');
const scenes=[...document.querySelectorAll('main>.scene,main>.clock,main>.clockwork,main>.crypto')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let clueKnown=false,restoring=false;let active=$('scene-one');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function show(id, effect='in'){
 const next=$(id);for(const el of scenes){if(el!==next){el.hidden=true;el.classList.remove('in','flip');}}
 next.hidden=false;next.classList.remove('in','flip');if(effect&&!reduced){void next.offsetWidth;next.classList.add(effect);}active=next;
}
function announce(s){status.textContent=s;}
$('clock-hot').disabled=true;
// Locked introductory artwork, matching the established brief recognition timing.
if(new URLSearchParams(location.search).get('entrance')==='1'){show('room','');announce('Explore the desk for the Clock Code.');}
else (async()=>{await wait(1800);if(active!==$('scene-one'))return;show('scene-two');await wait(1400);if(active===$('scene-two'))show('scene-three');})();
$('start').addEventListener('click',()=>{show('room');announce('Explore the desk for the Clock Code.');});
$('desk-hot').addEventListener('click',()=>show(clueKnown?'clue':'desk'));
$('document-hot').addEventListener('click',()=>show('cryptogram-one'));
$('cryptogram-one').addEventListener('cryptogram-one:solved',async()=>{await wait(650);clueKnown=true;$('clock-hot').disabled=false;show('clue','flip');announce('The reverse of the paper reveals 4:30 pm. Select the paper to return to the Clock Tower.');},{once:true});
$('clue-return').addEventListener('click',()=>{show('room');announce('Set the Christmas Clock to the time on the reverse of the paper.');});
$('clock-hot').addEventListener('click',()=>{if(clueKnown)show('christmas-clock');});
$('christmas-clock').addEventListener('clock:solved',async()=>{
 await wait(500);show('clockwork');
 if(!reduced){
 const layer=document.createElement('div');layer.className='clock-opening';layer.setAttribute('aria-hidden','true');
 layer.innerHTML='<div class="shell" style="background-image:url(assets/clock-face.webp)"></div><div class="dial-door"><div class="dial-full" style="background-image:url(assets/clock-face.webp)"><img class="restored-hand hour-layer" src="assets/hour-hand.webp" alt=""><img class="restored-hand minute-layer" src="assets/minute-hand.webp" alt=""></div></div>';
 $('clockwork').append(layer);layer.style.pointerEvents='auto';await wait(850);layer.remove();}
 show('horatio-shock');
 announce('Horatio discovers debris jammed in the gears.');
 await wait(10000);
 if(active===$('horatio-shock'))finishShock();
},{once:true});
function finishShock(){
 if(active!==$('horatio-shock'))return;
 show('clockwork');
 announce('Remove the objects trapped in the clockwork.');
}
$('horatio-shock').addEventListener('click',finishShock);
const video=$('restoration-video');
async function playClip(src){
 video.src=src;video.muted=false;video.load();
 return new Promise(resolve=>{
 let done=false;let timer;const finish=()=>{if(done)return;done=true;clearTimeout(timer);video.removeEventListener('ended',finish);video.removeEventListener('error',finish);resolve();};
 video.addEventListener('ended',finish,{once:true});video.addEventListener('error',finish,{once:true});
 // Fail gracefully on browsers that restrict audio autoplay; preserve visual playback.
 video.play().catch(()=>{video.muted=true;return video.play();}).catch(finish);
 timer=setTimeout(finish,20000);
 });
}
$('cryptogram').addEventListener('cryptogram:solved',async()=>{
 if(restoring)return;restoring=true;show('restore-video','');announce('The clockwork springs back to life.');
 await playClip('assets/gears-turning.mp4');await playClip('assets/clock-closing.mp4');video.pause();show('victory');announce('The Christmas Clock has been restored.');
},{once:true});
$('replay').addEventListener('click',()=>{if(new URLSearchParams(location.search).get('entrance')==='1')location.href='index.html';else location.reload();});
$('exit').addEventListener('click',()=>{location.href='https://kaydenmckenzie.github.io/North-Pole-Advent-2026/';});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active===$('desk'))show('room');});
})();
