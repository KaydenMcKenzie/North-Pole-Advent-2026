(()=>{
'use strict';
const v=document.getElementById('view'),w=document.getElementById('world'),prev=document.getElementById('prev'),next=document.getElementById('next');
let current=0,target=0,dragging=false,originX=0,originTarget=0,activePointer=null;
const maxScroll=()=>Math.max(0,w.offsetWidth-v.clientWidth),clamp=x=>Math.max(0,Math.min(maxScroll(),x));
function navUpdate(){prev.disabled=target<1;next.disabled=target>=maxScroll()-1; schedulePan();}
function panBy(delta){target=clamp(target+delta);navUpdate()}
let panFramePending=false;
function schedulePan(){if(!panFramePending&&current!==target){panFramePending=true;requestAnimationFrame(animate)}}
function animate(){panFramePending=false;if(current===target)return;current+=(target-current)*.14;if(Math.abs(target-current)<.1)current=target;w.style.transform=`translate3d(${-current}px,-50%,0)`;schedulePan();}
function recenter(){current=target=clamp(maxScroll()*.5);w.style.transform=`translate3d(${-current}px,-50%,0)`;navUpdate()}
prev.addEventListener('click',()=>panBy(-Math.min(v.clientWidth*.42,520)));next.addEventListener('click',()=>panBy(Math.min(v.clientWidth*.42,520)));
v.addEventListener('pointerdown',e=>{if(e.target.closest('.nav,.destination-hotspot,.return-link'))return;if(e.pointerType==='mouse'&&e.button!==0)return;if(dragging)return;dragging=true;activePointer=e.pointerId;originX=e.clientX;originTarget=target;if(e.pointerType!=='touch')v.setPointerCapture(e.pointerId);v.classList.add('is-dragging')});
v.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==activePointer)return;const dist=e.clientX-originX;if(Math.abs(dist)>2){target=clamp(originTarget-dist);navUpdate()}});
function stopDrag(e){if(e&&activePointer!==null&&e.pointerId!==activePointer)return;dragging=false;activePointer=null;v.classList.remove('is-dragging')}
v.addEventListener('pointerup',stopDrag);v.addEventListener('pointercancel',stopDrag);v.addEventListener('lostpointercapture',stopDrag);
v.addEventListener('wheel',e=>{if(maxScroll()<=0)return;e.preventDefault();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;panBy(delta*.8)},{passive:false});
document.querySelectorAll('.destination-hotspot').forEach(h=>h.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(h.dataset.href)window.location.href=h.dataset.href}));
document.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();panBy(e.key==='ArrowLeft'?-210:210)}});
window.addEventListener('resize',recenter);window.addEventListener('load',recenter);recenter();
})();
