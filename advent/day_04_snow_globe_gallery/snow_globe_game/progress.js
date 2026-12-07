/* Day 04: save the current run in the shared browser-local Advent record.
   Retain the original scene API and URL/session fallback for unavailable storage. */
(function(){
 'use strict';
 const day=4, recordKey='north-pole-advent-2026:day:04';
 const url=new URL(location.href), token=url.searchParams.get('run');
 const fresh=url.searchParams.get('fresh')==='1';
 const embedded=window.parent!==window;
 const fileBridge=embedded && url.searchParams.get('bridge')==='1';
 const valid=n=>Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=44;
 const parse=a=>new Set((Array.isArray(a)?a:[]).map(Number).filter(valid));
 const newRun=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
 let api=null;
 try{api=embedded?window.parent.NorthPoleProgress:null;}catch(_){}
 // On file://, the parent can have an isolated storage origin. Its wrapper
 // supplies the saved snapshot and receives updates via a source-checked message.
 const bridge=fileBridge&&!api;
 function readRecord(){
  if(bridge)return null;
  try{
   if(api)return api.load(day);
   const r=JSON.parse(window.localStorage.getItem(recordKey));
   return r?.version===1?r.state:null;
  }catch(_){return null;}
 }
 function writeRecord(snapshot){
  if(bridge){window.parent.postMessage({type:'north-pole-day-4-progress',state:snapshot},'*');return true;}
  try{
   if(api)return api.save(day,snapshot,{completed:snapshot.finished});
   const previous=JSON.parse(window.localStorage.getItem(recordKey));
   window.localStorage.setItem(recordKey,JSON.stringify({version:1,completed:snapshot.finished||previous?.completed===true,state:snapshot}));
   return true;
  }catch(_){return false;}
 }
 const saved=fresh?null:readRecord();
 let run=typeof saved?.run==='string'&&saved.run?saved.run:(!fresh&&token?token:newRun());
 let state=saved?parse(saved.found):(!fresh&&token?parse((url.searchParams.get('found')||'').split(',')):new Set());
 function readSession(){try{return parse(JSON.parse(sessionStorage.getItem('northpole-2026-day04-'+run)));}catch(_){return null;}}
 if(!saved&&!fresh&&token&&!bridge){const old=readSession();if(old)for(const n of old)state.add(n);}
 function snapshot(){return {run,found:[...state].sort((a,b)=>a-b),finished:state.size===44};}
 function persist(){
  writeRecord(snapshot());
  try{sessionStorage.setItem('northpole-2026-day04-'+run,JSON.stringify([...state]));}catch(_){}
 }
 function address(dest){const u=new URL(dest,location.href);u.searchParams.delete('fresh');u.searchParams.set('run',run);u.searchParams.set('found',snapshot().found.join(','));if(fileBridge)u.searchParams.set('bridge','1');return u;}
 function rememberURL(){try{history.replaceState(history.state,'',address(location.href).href);}catch(_){} }
 let sent=false;
 function completion(){if(state.size===44&&!sent&&embedded){sent=true;window.parent.postMessage({type:'north-pole-day-4-complete'},'*');}}
 function update(){document.dispatchEvent(new CustomEvent('northpole:seekfind-progress'));}
 function sync(){
  const latest=readRecord();
  if(latest&&typeof latest.run==='string'&&latest.run){
   if(latest.run!==run)sent=false;
   run=latest.run;state=parse(latest.found);
  }else if(!bridge){const old=readSession();if(old)for(const n of old)state.add(n);}
 }
 function save(){persist();rememberURL();update();completion();}
 window.NorthPoleSeekFind=Object.freeze({
  found(){return new Set(state);},
  reset(){run=newRun();state.clear();sent=false;save();},
  markFound(id){const n=Number(id);if(!valid(n))return false;sync();state.add(n);save();return true;},
  isFound(id){return state.has(Number(id));},
  navigate(dest){sync();persist();location.href=address(dest).href;}
 });
 persist();rememberURL();
 window.addEventListener('pageshow',()=>{sync();update();completion();});
 window.addEventListener('storage',e=>{if(e.key===recordKey){sync();update();completion();}});
})();

/* Day 04 accessibility: load the separate, game-local enhancement only. */
(function(){
 const base=new URL('.',document.currentScript.src);
 if(document.getElementById('day04-accessibility-css'))return;
 const css=document.createElement('link');css.id='day04-accessibility-css';css.rel='stylesheet';css.href=new URL('day_04_snow_globe_accessibility.css',base).href;document.head.appendChild(css);
 const script=document.createElement('script');script.src=new URL('day_04_snow_globe_accessibility.js',base).href;document.head.appendChild(script);
})();
