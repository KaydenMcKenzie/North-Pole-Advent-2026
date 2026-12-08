
(()=>{
 const answers=["RUDOLPH", "MISTLETOE", "WREATH", "NORTHSTAR", "STOCKING", "YULELOG", "SNOWFLAKE", "GINGERBREAD", "NUTCRACKER", "HOLLY", "MARSHMALLOW", "BOXINGDAY"];
 const phrase="WHENYOUWISHUPONASTARYOURCHRISTMASDREAMSTAKEFLIGHT";
 let completed=false;
 const introScreen=document.getElementById('introScreen');
 const boardScreen=document.getElementById('boardScreen');
 const beginGame=document.getElementById('beginGame');
 const completeLayer=document.getElementById('completeLayer');
 const returnMap=document.getElementById('returnMap');
 const exitNote=document.getElementById('exitNote');
 const game=document.getElementById('game');
 const all=[...game.querySelectorAll('.letter')];
 const groups=answers.map((_,g)=>[...game.querySelectorAll(`.clue-letter[data-group="${g}"]`)].sort((a,b)=>+a.dataset.i-+b.dataset.i));
 const phraseEls=[...game.querySelectorAll('.phrase-letter')].sort((a,b)=>+a.dataset.i-+b.dataset.i);
 // Day 9: save every clue and phrase letter, using the shared browser-local record.
 const progress=window.NorthPoleProgress;
 const params=new URLSearchParams(window.location.search);
 const bridged=window.parent!==window&&window.location.protocol==='file:'&&params.get('bridge')==='1';
 function readProgress(){
  if(bridged){try{return JSON.parse(params.get('state'));}catch(_){return null;}}
  return progress?.load(9)??null;
 }
 function saveProgress(){
  const finished=phraseEls.map(e=>e.value).join('')===phrase;
  const state={letters:all.map(e=>clean(e.value)),finished};
  if(bridged)window.parent.postMessage({type:'north-pole-day-9-progress',state},'*');
  else progress?.save(9,state,{completed:finished});
 }
 function clean(v){return (v||'').toUpperCase().replace(/[^A-Z]/g,'').slice(-1)}
 function setState(els,state){els.forEach(el=>{el.classList.remove('correct','wrong');if(state)el.classList.add(state)})}
 function checkGroup(g){const els=groups[g],value=els.map(e=>e.value).join('');if(value.length<answers[g].length)return setState(els,'');setState(els,value===answers[g]?'correct':'wrong')}
 function checkPhrase(){const v=phraseEls.map(e=>e.value).join('');if(v.length<phrase.length)return setState(phraseEls,'');const ok=v===phrase;setState(phraseEls,ok?'correct':'wrong');if(ok&&!completed){completed=true;setTimeout(()=>{if(window.parent!==window){window.parent.postMessage({type:'north-pole-day-9-complete'},'*')}else{completeLayer.classList.remove('hidden');returnMap.focus()}},450)}}
 function orderedPeers(el){return el.dataset.kind==='phrase'?phraseEls:groups[+el.dataset.group]}
 all.forEach(el=>{
  el.addEventListener('input',e=>{
   const raw=e.target.value.toUpperCase().replace(/[^A-Z]/g,'');
   if(raw.length>1){
    const peers=orderedPeers(el);let idx=peers.indexOf(el);
    for(const ch of raw){if(idx>=peers.length)break;peers[idx].value=ch;idx++}
    if(idx<peers.length)peers[idx].focus();else peers[peers.length-1].focus();
   } else {el.value=clean(raw); if(el.value){const peers=orderedPeers(el),i=peers.indexOf(el);if(i<peers.length-1)peers[i+1].focus()}}
   if(el.dataset.kind==='phrase')checkPhrase();else checkGroup(+el.dataset.group);
   saveProgress();
  });
  el.addEventListener('keydown',e=>{
   const peers=orderedPeers(el),i=peers.indexOf(el);
   const isLastClueLetter=el.dataset.kind==='clue' && +el.dataset.group===answers.length-1 && i===peers.length-1;
   if(isLastClueLetter && (e.key==='Tab' || e.key==='Enter')){e.preventDefault();phraseEls[0].focus();return}
   if(e.key==='Backspace'&&!el.value&&i>0){e.preventDefault();peers[i-1].value='';peers[i-1].focus(); if(el.dataset.kind==='phrase')checkPhrase();else checkGroup(+el.dataset.group);saveProgress()}
   if(e.key==='ArrowLeft'&&i>0){e.preventDefault();peers[i-1].focus()}
   if(e.key==='ArrowRight'&&i<peers.length-1){e.preventDefault();peers[i+1].focus()}
  });
 });
 beginGame.addEventListener('click',()=>{
   introScreen.classList.add('hidden');
   boardScreen.classList.remove('hidden');
   saveProgress();
   window.scrollTo({top:0,behavior:'smooth'});
   const first = document.querySelector('.clue-letter[data-group="0"][data-i="0"]');
   setTimeout(()=>first && first.focus(), 350);
 });
 const saved=readProgress();
 if(Array.isArray(saved?.letters)&&saved.letters.length===all.length){
  all.forEach((el,i)=>{el.value=typeof saved.letters[i]==='string'?clean(saved.letters[i]):'';});
  groups.forEach((_,g)=>checkGroup(g));
  checkPhrase();
 }
 if(window.parent!==window||Array.isArray(saved?.letters)){introScreen.classList.add('hidden');boardScreen.classList.remove('hidden');saveProgress();}
 returnMap.addEventListener('click',()=>{const ret=new URLSearchParams(location.search).get('return');if(ret){location.href=ret;return}if(history.length>1){history.back();return}exitNote.textContent='Activity complete. You can close this tab to return to the Advent Calendar.'});
 const modal=document.getElementById('howModal'),howBtn=document.getElementById('howBtn'),close=document.getElementById('closeHow');
 function openHow(){modal.classList.add('open');close.focus()}
 function closeHow(){modal.classList.remove('open');howBtn.focus()}
 howBtn.addEventListener('click',openHow);close.addEventListener('click',closeHow);modal.addEventListener('click',e=>{if(e.target===modal)closeHow()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))closeHow()});
})();
