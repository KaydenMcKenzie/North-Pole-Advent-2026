(()=>{'use strict';
const view=document.getElementById('view'),world=document.getElementById('world'),prev=document.getElementById('prev'),next=document.getElementById('next');
let current=0,target=0,dragging=false,originX=0,originTarget=0,activePointer=null;
const maxScroll=()=>Math.max(0,world.offsetWidth-view.clientWidth),clamp=x=>Math.max(0,Math.min(maxScroll(),x));
function apply(){world.style.transform=`translate3d(${-current}px,0,0)`}
function navUpdate(){prev.disabled=target<1;next.disabled=target>=maxScroll()-1}
function panBy(d){target=clamp(target+d);navUpdate()}
function animate(){current+=(target-current)*.14;if(Math.abs(target-current)<.1)current=target;apply();requestAnimationFrame(animate)}
function recenter(){current=target=clamp(maxScroll()*.5);apply();navUpdate()}
prev.addEventListener('click',()=>panBy(-Math.min(view.clientWidth*.42,520)));
next.addEventListener('click',()=>panBy(Math.min(view.clientWidth*.42,520)));
view.addEventListener('pointerdown',e=>{if(e.target.closest('button,a')||document.querySelector('.press-detail.open,.message-overlay:not([hidden])'))return;if(e.pointerType==='mouse'&&e.button!==0)return;dragging=true;activePointer=e.pointerId;originX=e.clientX;originTarget=target;if(e.pointerType!=='touch')view.setPointerCapture(e.pointerId);view.classList.add('is-dragging')});
view.addEventListener('pointermove',e=>{if(!dragging||e.pointerId!==activePointer)return;target=clamp(originTarget-(e.clientX-originX));navUpdate()});
function stopDrag(){dragging=false;activePointer=null;view.classList.remove('is-dragging')}
view.addEventListener('pointerup',stopDrag);view.addEventListener('pointercancel',stopDrag);view.addEventListener('lostpointercapture',stopDrag);
view.addEventListener('wheel',e=>{if(maxScroll()<=0)return;e.preventDefault();panBy((Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*1.25)},{passive:false});
window.addEventListener('resize',()=>{target=clamp(target);current=clamp(current);apply();navUpdate()});

const shelfDetail=document.getElementById('shelfDetail');
const classifiedDetail=document.getElementById('classifiedDetail');
const boardDetail=document.getElementById('boardDetail');
const boardImg=document.getElementById('boardDetailImg');
const reindeerHotspot=document.getElementById('reindeerReportHotspot');
const message=document.getElementById('messageOverlay');
const messageClose=document.getElementById('messageClose');
const pressHotspot=document.querySelector('.printing-press');
let returnFocus=null;

const PRESS_RELEASES={
  1:'../gazette/issue-01/Gazette_Issue_1_.html',
  4:'../gazette/issue-02/Gazette_Issue_2.html',
  7:'../gazette/issue-03/Gazette_Issue_3.html',
  10:'../gazette/issue-04/Gazette_Issue_4_.html',
  13:'../gazette/issue-05/Gazette_Issue_5_.html',
  16:'../gazette/issue-06/Gazette_Issue_6.html',
  20:'../gazette/issue-07/Gazette_Issue_7.html',
  24:'../gazette/issue-08/Gazette_Issue_8.html'
};

function activePressIssue(now=new Date()){
  if(now.getFullYear()!==2026||now.getMonth()!==11)return null;
  return PRESS_RELEASES[now.getDate()]||null;
}
function configurePress(){
  const issue=activePressIssue();
  pressHotspot.hidden=!issue;
  pressHotspot.dataset.issue=issue||'';
  pressHotspot.setAttribute('aria-hidden',issue?'false':'true');
  pressHotspot.tabIndex=issue?0:-1;
}

function openDetail(detail,trigger){returnFocus=trigger||returnFocus;detail.classList.add('open');detail.setAttribute('aria-hidden','false')}
function closeDetail(detail){detail.classList.remove('open');detail.setAttribute('aria-hidden','true')}
function closeTopDetail(){if(classifiedDetail.classList.contains('open')){closeDetail(classifiedDetail);openDetail(shelfDetail,returnFocus);return true}if(boardDetail.classList.contains('open')){closeDetail(boardDetail);returnFocus?.focus();return true}if(shelfDetail.classList.contains('open')){closeDetail(shelfDetail);returnFocus?.focus();return true}return false}

function isLateBulletinBoard(now=new Date()){
  const cutoff=new Date(2026,11,17,0,0,0,0);
  return now>=cutoff;
}
function configureBoard(){
  const late=isLateBulletinBoard();
  boardImg.src=late?'../assets/closeups/gazette-bulletin-board-dec17-25.webp':'../assets/closeups/gazette-bulletin-board-dec01-16.webp';
  boardImg.alt=late?'North Pole Gazette News, Notices and Announcements board with Reindeer Report':'North Pole Gazette News, Notices and Announcements board';
  reindeerHotspot.hidden=!late;
}

function showMessage(title,body,trigger){returnFocus=trigger||returnFocus;document.getElementById('messageTitle').textContent=title;document.getElementById('messageText').textContent=body;message.hidden=false;messageClose.focus()}
function closeMessage(){message.hidden=true;returnFocus?.focus()}
messageClose.addEventListener('click',closeMessage);
message.addEventListener('click',e=>{if(e.target===message)closeMessage()});

function openShelves(trigger){returnFocus=trigger;openDetail(shelfDetail,trigger)}
function openBoard(trigger){returnFocus=trigger;configureBoard();openDetail(boardDetail,trigger)}
function openPressIssue(){const issue=pressHotspot.dataset.issue;if(issue)location.assign(issue+"?from=pressroom")}

// Layered close-up behaviour. Clicking the dark background or the artwork outside a nested hotspot closes one layer; Escape does the same.
[shelfDetail,classifiedDetail,boardDetail].forEach(detail=>{
  detail.addEventListener('click',e=>{if(e.target===detail)closeTopDetail()});
  const stage=detail.querySelector('[data-detail-stage]');
  stage.addEventListener('click',e=>{if(e.target.closest('.detail-hotspot'))return;closeTopDetail()});
});

// Desktop: click opens. Touch: first tap reveals the approved aura, second tap opens.
let armed=null,timer=null;
function activateMainHotspot(h){const a=h.dataset.action;if(a==='shelves')openShelves(h);else if(a==='board')openBoard(h);else if(a==='press')openPressIssue();else if(a==='archives')location.assign('gazette-archives.html');else if(a==='exit')location.assign('../../index.html')}
function wireTwoTap(el,action){el.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0){action();return}if(matchMedia('(pointer:coarse)').matches){e.preventDefault();if(armed===el&&el.classList.contains('touch-active')){el.classList.remove('touch-active');armed=null;clearTimeout(timer);action()}else{document.querySelectorAll('.press-hotspot.touch-active,.detail-hotspot.touch-active').forEach(x=>x.classList.remove('touch-active'));el.classList.add('touch-active');armed=el;clearTimeout(timer);timer=setTimeout(()=>{el.classList.remove('touch-active');if(armed===el)armed=null},2600)}}else action()})}
document.querySelector('.exit-door').setAttribute('aria-label','Return to the North Pole homepage');
document.querySelectorAll('.press-hotspot[data-action]').forEach(h=>wireTwoTap(h,()=>activateMainHotspot(h)));
wireTwoTap(document.querySelector('.classified-label'),()=>{closeDetail(shelfDetail);openDetail(classifiedDetail,returnFocus)});
wireTwoTap(reindeerHotspot,()=>showMessage('Reindeer Report','The Reindeer Report will be added here when its clue artwork is complete.',reindeerHotspot));

window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!message.hidden){closeMessage();return}if(closeTopDetail())return}
  if(e.key==='ArrowLeft'&&!e.target.closest('button,a,input')){e.preventDefault();panBy(-Math.min(view.clientWidth*.42,520))}
  if(e.key==='ArrowRight'&&!e.target.closest('button,a,input')){e.preventDefault();panBy(Math.min(view.clientWidth*.42,520))}
});

document.querySelector('.panorama').addEventListener('load',recenter);
configureBoard();configurePress();
recenter();animate();
})();
