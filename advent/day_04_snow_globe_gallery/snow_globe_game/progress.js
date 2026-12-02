/* Day 04: a new launch resets all items; scene navigation preserves this run. */
(function(){
 'use strict';
 const url=new URL(location.href), token=url.searchParams.get('run'), fresh=!token||url.searchParams.get('fresh')==='1';
 const run=fresh?Date.now().toString(36)+'-'+Math.random().toString(36).slice(2):token;
 const KEY='northpole-2026-day04-'+run;
 const valid=n=>Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=44;
 const parse=a=>new Set((Array.isArray(a)?a:[]).map(Number).filter(valid));
 let state=fresh?new Set():parse((url.searchParams.get('found')||'').split(','));
 function read(){try{const raw=sessionStorage.getItem(KEY);if(raw!==null)return parse(JSON.parse(raw));}catch(_){}return null;}
 if(!fresh){const stored=read();if(stored)for(const n of stored)state.add(n);}
 function persist(){try{sessionStorage.setItem(KEY,JSON.stringify([...state]));}catch(_){} }
 function address(dest){const u=new URL(dest,location.href);u.searchParams.delete('fresh');u.searchParams.set('run',run);u.searchParams.set('found',[...state].sort((a,b)=>a-b).join(','));return u;}
 function rememberURL(){try{history.replaceState(history.state,'',address(location.href).href);}catch(_){} }
 let sent=false;
 function completion(){if(state.size===44&&!sent&&window.parent!==window){sent=true;window.parent.postMessage({type:'north-pole-day-4-complete'},'*');}}
 function save(){persist();rememberURL();document.dispatchEvent(new CustomEvent('northpole:seekfind-progress'));completion();}
 window.NorthPoleSeekFind=Object.freeze({
  found(){return new Set(state);},
  reset(){state.clear();sent=false;save();},
  markFound(id){const n=Number(id);if(!valid(n))return false;state.add(n);save();return true;},
  isFound(id){return state.has(Number(id));},
  navigate(dest){location.href=address(dest).href;}
 });
 persist();rememberURL();
 window.addEventListener('pageshow',()=>{const s=read();if(s)for(const n of s)state.add(n);document.dispatchEvent(new CustomEvent('northpole:seekfind-progress'));completion();});
})();

/* Day 04 accessibility: load the separate, game-local enhancement only. */
(function(){
 const base=new URL('.',document.currentScript.src);
 if(document.getElementById('day04-accessibility-css'))return;
 const css=document.createElement('link');css.id='day04-accessibility-css';css.rel='stylesheet';css.href=new URL('day_04_snow_globe_accessibility.css',base).href;document.head.appendChild(css);
 const script=document.createElement('script');script.src=new URL('day_04_snow_globe_accessibility.js',base).href;document.head.appendChild(script);
})();
