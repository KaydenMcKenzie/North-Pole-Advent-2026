
(()=>{
'use strict';
const W=1287,H=724;
const boxes=[[328, 213, 44, 44], [385, 213, 44, 44], [443, 213, 44, 44], [557, 213, 44, 44], [614, 213, 44, 44], [671, 213, 44, 44], [728, 213, 44, 44], [785, 213, 44, 44], [842, 213, 44, 44], [899, 213, 44, 44], [956, 213, 44, 44], [216, 313, 45, 45], [274, 313, 45, 45], [332, 313, 45, 45], [390, 313, 44, 45], [448, 313, 44, 44], [505, 312, 45, 45], [563, 313, 45, 45], [621, 313, 45, 45], [679, 312, 45, 45], [797, 313, 44, 44], [855, 313, 44, 44], [912, 313, 44, 44], [969, 313, 44, 44], [1027, 312, 44, 45], [238, 410, 45, 45], [297, 410, 44, 45], [410, 410, 45, 45], [471, 410, 45, 45], [533, 410, 44, 45], [651, 411, 45, 45], [709, 411, 45, 44], [772, 411, 44, 44], [833, 411, 45, 44], [939, 411, 44, 44], [1001, 411, 45, 45], [388, 508, 44, 44], [450, 508, 44, 45], [511, 508, 45, 45], [573, 508, 44, 44], [682, 508, 44, 44], [740, 508, 44, 44], [798, 508, 44, 44], [855, 508, 45, 44]];
const solution=["T", "H", "E", "G", "R", "E", "A", "T", "E", "S", "T", "C", "H", "R", "I", "S", "T", "M", "A", "S", "M", "A", "G", "I", "C", "I", "S", "T", "H", "E", "K", "I", "N", "D", "W", "E", "G", "I", "V", "E", "A", "W", "A", "Y"];
const starters={"2": "E", "15": "S", "22": "G", "30": "K", "33": "D", "43": "Y"};
const intro=document.getElementById('introScreen');
const game=document.getElementById('gameScreen');
const stage=document.getElementById('gameStage');
const tileLayer=document.getElementById('tiles');
const capture=document.getElementById('keyCapture');
const status=document.getElementById('status');
const howToPlayOverlay=document.getElementById('howToPlayOverlay');
const howToPlayOpen=document.getElementById('howToPlayOpen');
const howToPlayClose=document.getElementById('howToPlayClose');
let active=-1;
let lastActiveBeforeHelp=-1;
const values=Array(solution.length).fill('');
const tiles=[];

// Day 5 uses the same per-day storage record as the existing Advent games.
const day=5, progress=window.NorthPoleProgress;
const params=new URLSearchParams(window.location.search);
const bridged=window.parent!==window && window.location.protocol==='file:' && params.get('bridge')==='1';
let started=false;
function readSaved(){
  if(bridged){try{return JSON.parse(params.get('state'));}catch(_){return null;}}
  return progress?.load(day)??null;
}
function saveProgress(){
  if(!started)return;
  const snapshot={values:[...values],active,wrong:tiles.flatMap((tile,i)=>tile.classList.contains('wrong')?[i]:[]),finished:stage.classList.contains('solved'),status:status.textContent};
  if(bridged)window.parent.postMessage({type:'north-pole-day-5-progress',state:snapshot},'*');
  else progress?.save(day,snapshot,{completed:snapshot.finished});
}
function restoreProgress(){
  const saved=readSaved();
  if(!saved||!Array.isArray(saved.values)||saved.values.length!==solution.length)return false;
  for(let i=0;i<solution.length;i++){
    if(!starters[i]){
      values[i]=typeof saved.values[i]==='string'&&/^[A-Z]?$/.test(saved.values[i])?saved.values[i]:'';
      tiles[i].textContent=values[i];
      if(Array.isArray(saved.wrong)&&saved.wrong.includes(i)&&values[i])tiles[i].classList.add('wrong');
    }
  }
  const finished=saved.finished===true&&values.every((v,i)=>v===solution[i]);
  if(finished){stage.classList.add('solved');active=-1;}
  else if(Number.isInteger(saved.active)&&saved.active>=0&&saved.active<tiles.length&&!starters[saved.active]){
    active=saved.active;tiles[active].classList.add('active');
  }
  status.textContent=typeof saved.status==='string'?saved.status:'';
  return true;
}


function pct(v,total){return (v/total*100)+'%'}
function fontPx(h){return Math.max(20,Math.round(h*.78))}
boxes.forEach((b,i)=>{
  const [x,y,w,h]=b;
  const el=document.createElement('div');
  el.className='tile';
  el.tabIndex=starters[i] ? -1 : 0;
  el.dataset.i=i;
  el.setAttribute('role','textbox');
  el.setAttribute('aria-label',starters[i] ? `Given letter ${starters[i]}` : `Letter ${i+1}`);
  el.style.left=pct(x,W);el.style.top=pct(y,H);el.style.width=pct(w,W);el.style.height=pct(h,H);
  el.style.fontSize=`calc(${fontPx(h)}px * min(100vw / ${W}, 100vh / ${H}))`;
  if(starters[i]){el.classList.add('locked');values[i]=starters[i];el.textContent=starters[i];}
  else{
    el.addEventListener('click',()=>activate(i,true));
    el.addEventListener('focus',()=>activate(i,false));
  }
  tiles.push(el);tileLayer.appendChild(el);
});


function resizeTileText(){
  const scale=stage.getBoundingClientRect().width/W;
  tiles.forEach(el=>el.style.fontSize=(36*scale)+'px');
}
window.addEventListener('resize',resizeTileText);

function activate(i,keyboard){
  if(i<0 || starters[i]) return;
  if(active>=0) tiles[active].classList.remove('active');
  active=i;tiles[i].classList.add('active');
  tiles[i].classList.remove('wrong');
  if(keyboard){capture.value='';capture.focus({preventScroll:true});}
  saveProgress();
}
function nextEditable(from,dir=1){
  let i=from;
  for(let n=0;n<solution.length;n++){
    i=(i+dir+solution.length)%solution.length;
    if(!starters[i]) return i;
  }
  return from;
}
function setLetter(ch){
  if(active<0 || starters[active]) return;
  ch=(ch||'').toUpperCase();
  if(!/^[A-Z]$/.test(ch)) return;
  values[active]=ch;tiles[active].textContent=ch;tiles[active].classList.remove('wrong');
  const current=active;
  const n=nextEditable(current,1);
  activate(n,false);
  if(values.every(Boolean)) checkFilled();
  saveProgress();
}
function erase(){
  if(active<0 || starters[active]) return;
  if(values[active]){values[active]='';tiles[active].textContent='';tiles[active].classList.remove('wrong');saveProgress();return;}
  const p=nextEditable(active,-1);activate(p,false);values[p]='';tiles[p].textContent='';tiles[p].classList.remove('wrong');saveProgress();
}
function checkFilled(){
  let good=true;
  for(let i=0;i<solution.length;i++){
    if(values[i]!==solution[i]){good=false;if(!starters[i]) tiles[i].classList.add('wrong');}
  }
  if(good){
    if(active>=0){tiles[active].classList.remove('active');active=-1;}
    stage.classList.add('solved');status.textContent='Cryptogram solved. The greatest Christmas magic is the kind we give away.';
    capture.blur();
    saveProgress();
    if(window.parent!==window)window.parent.postMessage({type:'north-pole-day-5-complete'},'*');
  } else status.textContent='Some letters need another look.';
  saveProgress();
}
function openHowToPlay(){
  lastActiveBeforeHelp=active;
  howToPlayOverlay.classList.remove('hidden');
  howToPlayClose.focus({preventScroll:true});
}
function closeHowToPlay(){
  howToPlayOverlay.classList.add('hidden');
  if(!game.classList.contains('hidden') && !stage.classList.contains('solved')){
    const restore = (lastActiveBeforeHelp>=0 && !starters[lastActiveBeforeHelp]) ? lastActiveBeforeHelp : nextEditable(-1,1);
    activate(restore,true);
  }
}
function keyHandler(e){
  if(!howToPlayOverlay.classList.contains('hidden')){
    if(e.key==='Escape' || e.key==='Enter' || e.key===' '){e.preventDefault();closeHowToPlay();}
    return;
  }
  if(game.classList.contains('hidden') || stage.classList.contains('solved')) return;
  if(/^[a-zA-Z]$/.test(e.key)){e.preventDefault();setLetter(e.key);}
  else if(e.key==='Backspace'||e.key==='Delete'){e.preventDefault();erase();}
  else if(e.key==='ArrowRight'||e.key==='Tab'){e.preventDefault();activate(nextEditable(active<0?0:active,1),false);}
  else if(e.key==='ArrowLeft'){e.preventDefault();activate(nextEditable(active<0?0:active,-1),false);}
  else if(e.key==='Enter' && values.every(Boolean)){e.preventDefault();checkFilled();}
}
document.addEventListener('keydown',keyHandler);
capture.addEventListener('input',()=>{const c=capture.value.slice(-1);capture.value='';setLetter(c);});

resizeTileText();

document.getElementById('playHotspot').addEventListener('click',()=>{
  if(started)return;
  started=true;
  intro.classList.add('hidden');game.classList.remove('hidden');
  setTimeout(()=>{resizeTileText();if(!stage.classList.contains('solved')&&active<0)activate(nextEditable(-1,1),false);saveProgress();},20);
});
howToPlayOpen.addEventListener('click',openHowToPlay);
howToPlayClose.addEventListener('click',closeHowToPlay);
howToPlayOverlay.addEventListener('click',(e)=>{if(e.target===howToPlayOverlay) closeHowToPlay();});
const restored=restoreProgress();
if(window.parent!==window||restored)document.getElementById('playHotspot').click();
})();
