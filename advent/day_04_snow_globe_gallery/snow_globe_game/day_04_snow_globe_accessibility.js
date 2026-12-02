/* No game answers, artwork, hotspot positions or saved-progress rules are changed. */
(()=>{
 'use strict';
 function init(){
  if(document.getElementById('day04-guide'))return;
  const main=document.querySelector('main'),track=document.getElementById('itemTrack');
  const api=window.NorthPoleSeekFind;if(!main||!api)return;
  const ids=[...new Set([...document.querySelectorAll('[data-find-id]')].map(e=>Number(e.dataset.findId)))];
  const guide=document.createElement('aside');guide.id='day04-guide';guide.className='day04-guide'+(track?'':' gallery-guide');guide.setAttribute('aria-live','polite');
  const title=document.createElement('strong'),detail=document.createElement('span');guide.append(title,detail);main.append(guide);
  function refresh(){
   const found=api.found();
   if(!track){title.textContent='11 snow globes • 4 hidden items in each';detail.textContent=`${found.size} of 44 items found in total. Scroll through the gallery and choose a globe to explore.`;return;}
   const count=ids.filter(id=>found.has(id)).length;
   title.textContent=`This globe: ${count} of 4 found • Total: ${found.size} of 44`;
   detail.textContent=count===4?'All 4 found here! Return to the gallery to choose another globe.':'Only 4 items are hidden in this globe. Click or tap an item picture below to enlarge it.';
   for(const item of track.querySelectorAll('.strip-item')){
    const id=Number(item.dataset.item);item.setAttribute('role','button');item.tabIndex=0;item.setAttribute('aria-label',`Enlarge item ${id}${found.has(id)?', found':''}`);item.title='Click to enlarge';
   }
  }
  document.addEventListener('northpole:seekfind-progress',refresh);window.addEventListener('pageshow',refresh);refresh();
  if(!track)return;
  const dialog=document.createElement('dialog');dialog.id='day04-item-preview';dialog.setAttribute('aria-labelledby','day04-preview-title');
  const heading=document.createElement('h2');heading.id='day04-preview-title';heading.textContent='Item close-up';
  const img=document.createElement('img');img.alt='Enlarged item to find';
  const close=document.createElement('button');close.type='button';close.textContent='Close';dialog.append(heading,img,close);document.body.append(dialog);
  let opener=null,gesture=null,moved=false;
  function open(item){const source=item.querySelector('img');if(!source||dialog.open)return;opener=item;img.src=source.currentSrc||source.src;dialog.showModal();close.focus();}
  function dismiss(){if(dialog.open)dialog.close();}
  close.addEventListener('click',dismiss);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();}});
  dialog.addEventListener('close',()=>{if(opener)opener.focus({preventScroll:true});});
  // Stop Escape from reaching the game's existing return-to-gallery shortcut.
  document.addEventListener('keydown',e=>{if(dialog.open&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss();}},true);
  track.addEventListener('pointerdown',e=>{gesture={x:e.clientX,y:e.clientY};moved=false;},true);
  track.addEventListener('pointermove',e=>{if(gesture&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7)moved=true;},true);
  track.addEventListener('pointercancel',()=>{moved=true;gesture=null;},true);
  track.addEventListener('click',e=>{const item=e.target.closest('.strip-item');if(item&&!moved)open(item);gesture=null;moved=false;});
  track.addEventListener('keydown',e=>{const item=e.target.closest('.strip-item');if(item&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();open(item);}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
