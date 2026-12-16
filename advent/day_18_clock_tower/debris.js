(() => {
'use strict';
const stage=document.getElementById('clockwork'), layer=document.getElementById('objects'), reveal=document.getElementById('reveal'), picture=document.getElementById('reveal-image'), status=document.getElementById('status');
const items=DEBRIS_ITEMS.map(i=>({...i,removed:false}));
let busy=false,done=false;
const remaining=()=>items.filter(i=>i.id!=='paper'&&!i.removed).length;
for(const i of items){
 const b=document.createElement('button');b.type='button';b.className='object';b.dataset.item=i.id;b.setAttribute('aria-label',`Remove ${i.name}`);b.style.cssText=`left:${i.x/1672*100}%;top:${i.y/941*100}%;width:${i.width/1672*100}%;height:${i.height/941*100}%`;
 const img=new Image();img.src='assets/tucked/'+i.asset;img.alt='';img.draggable=false;b.append(img);layer.append(b);i.button=b;
 i.full=new Image();i.full.src='assets/reveal/'+i.asset;
 if(i.id==='paper')b.disabled=true;
 b.addEventListener('click',()=>remove(i));
}
function hit(e){
 const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)*1672/r.width,y=(e.clientY-r.top)*941/r.height;
 for(let n=items.length-1;n>=0;n--){const i=items[n];if(i.removed)continue;const ix=Math.floor(x-i.x),iy=Math.floor(y-i.y);if(ix<0||iy<0||ix>=i.width||iy>=i.height)continue;const runs=i.runs[iy];for(let j=0;j<runs.length;j+=2){if(ix>=runs[j]&&ix<runs[j+1])return i;}}
 return null;
}
function clearHover(){for(const i of items)i.button.classList.remove('hover');stage.style.cursor='default';}
stage.addEventListener('pointermove',e=>{clearHover();if(busy||e.pointerType==='touch')return;const i=hit(e);if(i&&!i.button.disabled){i.button.classList.add('hover');stage.style.cursor='pointer';}});
stage.addEventListener('pointerleave',clearHover);
stage.addEventListener('click',e=>{if(e.target.closest('button')||busy)return;const i=hit(e);if(i)remove(i);});
async function remove(i){
 if(busy||done||i.removed||(i.id==='paper'&&remaining()))return;
 busy=true;clearHover();i.removed=true;i.button.hidden=true;for(const j of items)j.button.disabled=true;
 picture.src=i.full.src; status.textContent=`Removed ${i.name}.`;
 reveal.classList.add('show');stage.dataset.revealing=i.id;
 await new Promise(resolve=>setTimeout(resolve,1800));
 reveal.classList.remove('show');picture.removeAttribute('src');delete stage.dataset.revealing;
 busy=false;
 for(const j of items)j.button.disabled=j.removed||(j.id==='paper'&&remaining()>0);
 if(i.id==='paper'){done=true;stage.dataset.solved='true';status.textContent='Hidden paper recovered.';stage.dispatchEvent(new CustomEvent('debris:solved',{bubbles:true}));}
}
})();
