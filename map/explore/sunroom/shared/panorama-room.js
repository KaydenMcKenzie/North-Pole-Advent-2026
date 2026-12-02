(() => {
'use strict';
const v=document.getElementById('view');
const w=document.getElementById('world');
const prev=document.getElementById('prev');
const next=document.getElementById('next');
const viewer=document.getElementById('hotspotViewer');
const viewerImage=document.getElementById('hotspotImage');
const hotspots=[...document.querySelectorAll('.hotspot')];
let current=0,target=0,dragging=false,originX=0,originTarget=0,activePointer=null,lastPointerType='mouse',lastOpenedHotspot=null;
const maxScroll=()=>Math.max(0,w.offsetWidth-v.clientWidth);
const clamp=x=>Math.max(0,Math.min(maxScroll(),x));
function navUpdate(){prev.disabled=target<1;next.disabled=target>=maxScroll()-1}
function panBy(delta){target=clamp(target+delta);navUpdate()}
function animate(){current+=(target-current)*.14;if(Math.abs(target-current)<.1)current=target;w.style.transform=`translate3d(${-current}px,-50%,0)`;requestAnimationFrame(animate)}
function recenter(){current=target=clamp(maxScroll()*.5);w.style.transform=`translate3d(${-current}px,-50%,0)`;navUpdate()}
function clearArmed(except=null){hotspots.forEach(h=>{if(h!==except){h.classList.remove('is-armed');h.setAttribute('aria-pressed','false')}})}
function armHotspot(h){clearArmed(h);h.classList.add('is-armed');h.setAttribute('aria-pressed','true')}
function openHotspot(h){const src=h.dataset.src;if(!src)return;lastOpenedHotspot=h;clearArmed();viewerImage.alt=h.dataset.alt||'';viewerImage.src=src;viewer.hidden=false}
function closeHotspot(){viewer.hidden=true;viewerImage.removeAttribute('src');viewerImage.alt='';if(lastOpenedHotspot){lastOpenedHotspot.focus({preventScroll:true});lastOpenedHotspot=null}}
prev.addEventListener('click',()=>panBy(-Math.min(v.clientWidth*.42,520)));
next.addEventListener('click',()=>panBy(Math.min(v.clientWidth*.42,520)));
v.addEventListener('pointerdown',e=>{if(e.target.closest('.nav,.hotspot,.hotspot-viewer,.return-parent'))return;if(e.pointerType==='mouse'&&e.button!==0)return;if(dragging)return;clearArmed();dragging=true;activePointer=e.pointerId;originX=e.clientX;originTarget=target;if(e.pointerType!=='touch')v.setPointerCapture(e.pointerId);v.classList.add('is-dragging')});
v.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==activePointer)return;const dist=e.clientX-originX;if(Math.abs(dist)>2){target=clamp(originTarget-dist);navUpdate()}});
function stopDrag(e){if(e&&e.pointerId!==activePointer)return;dragging=false;activePointer=null;v.classList.remove('is-dragging')}
v.addEventListener('pointerup',stopDrag);v.addEventListener('pointercancel',stopDrag);v.addEventListener('lostpointercapture',stopDrag);
v.addEventListener('wheel',e=>{if(maxScroll()<=0)return;e.preventDefault();clearArmed();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;panBy(delta*.8)},{passive:false});
hotspots.forEach(h=>{
  h.setAttribute('aria-pressed','false');
  h.addEventListener('pointerdown',e=>{lastPointerType=e.pointerType||'mouse';e.stopPropagation()});
  h.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const touchLike=lastPointerType==='touch'||lastPointerType==='pen'||matchMedia('(hover:none)').matches;if(touchLike&&!h.classList.contains('is-armed')){armHotspot(h);return}openHotspot(h)});
});
viewer.addEventListener('pointerdown',e=>e.stopPropagation());viewer.addEventListener('click',closeHotspot);
document.addEventListener('keydown',e=>{if(!viewer.hidden){if(e.key==='Escape'){e.preventDefault();closeHotspot()}return}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();clearArmed();panBy(e.key==='ArrowLeft'?-210:210)}});
window.addEventListener('resize',recenter);window.addEventListener('load',recenter);
function preloadCloseups(){const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return;const load=()=>hotspots.forEach(h=>{const img=new Image();img.decoding='async';img.src=h.dataset.src});if('requestIdleCallback'in window)requestIdleCallback(load,{timeout:2500});else setTimeout(load,1200)}
const panorama=document.querySelector('.panorama');if(panorama.complete)preloadCloseups();else panorama.addEventListener('load',preloadCloseups,{once:true});
recenter();requestAnimationFrame(animate);
})();
