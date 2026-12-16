'use strict';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg';
const rounds=[
  {name:'Christmas Cottage',cols:7,rows:5},
  {name:'Victorian Christmas Market',cols:8,rows:6},
  {name:"Santa’s Toymaker’s Workshop",cols:9,rows:7},
  {name:'Grand Christmas Celebration',cols:10,rows:8}
];
const game=$('game'),stageArt=$('stageArt'),board=$('puzzleBoard'),tray=$('tray'),ghost=$('dragGhost');
const FOCUS_DEFAULT_ZOOM=1.65;
let roundIndex=0,cols=7,rows=5,w=0,h=0,zoom=1,imageURL='',pieces=[],placed=new Set(),selected=null,drag=null,roundToken=0,completionHandled=false,victoryTimer=null;

function svg(tag,attrs={}){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el}
function say(text){$('notice').textContent=text}
function randomSign(){return Math.random()<.5?-1:1}

/* Intro sequence follows the same 1s arrival / 2s recognition pacing used by the shared calendar. */
const intro=$('intro'),sceneImage=$('sceneImage'),sceneSources=['assets/scene1.webp','assets/scene2.webp','assets/scene3.webp'];
const scenePreloads=sceneSources.map(src=>{const i=new Image();i.src=src;return i});
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function showIntroScene(index){
  const img=scenePreloads[index];try{await img.decode()}catch{}
  if(intro.hidden)return;
  intro.className=`intro intro-step-${index}`;sceneImage.src=img.src;$('letsPlay').hidden=index!==2;
  if(index===0){await pause(reduceMotion?10:1000);if(!intro.hidden)showIntroScene(1)}
  else if(index===1){await pause(reduceMotion?10:2650);if(!intro.hidden)showIntroScene(2)}
}
$('letsPlay').onclick=()=>{intro.hidden=true;game.hidden=false;startRound(0)};
showIntroScene(0);

/* Matching jigsaw edge generator: each shared edge is inverted on its neighbor. */
function edge(x,y,dx,dy,sign,depth){
  const len=Math.hypot(dx,dy), nx=-dy/len, ny=dx/len;
  const P=(t,u)=>`${(x+dx*t+nx*u*depth*sign).toFixed(4)} ${(y+dy*t+ny*u*depth*sign).toFixed(4)}`;
  if(!sign)return ` L ${P(1,0)}`;
  return ` L ${P(.34,0)} C ${P(.43,0)} ${P(.43,.12)} ${P(.41,.36)} C ${P(.28,1.20)} ${P(.72,1.20)} ${P(.59,.36)} C ${P(.57,.12)} ${P(.57,0)} ${P(.66,0)} L ${P(1,0)}`;
}
function buildPieces(){
  const horizontal=Array.from({length:rows-1},()=>Array.from({length:cols},randomSign));
  const vertical=Array.from({length:rows},()=>Array.from({length:cols-1},randomSign));
  w=1500/cols;h=1000/rows;const depth=Math.min(w,h)*.26;pieces=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const x=c*w,y=r*h,id=r*cols+c;
    const top=r?-horizontal[r-1][c]:0,right=c<cols-1?vertical[r][c]:0,bottom=r<rows-1?horizontal[r][c]:0,left=c?-vertical[r][c-1]:0;
    const d=`M ${x} ${y}`+edge(x,y,w,0,top,depth)+edge(x+w,y,0,h,right,depth)+edge(x+w,y+h,-w,0,bottom,depth)+edge(x,y+h,0,-h,left,depth)+' Z';
    pieces.push({id,x,y,d,pad:depth*1.25+2});
  }
}
function clipped(parent,p,key,outline=true){
  const id=`clip-${roundToken}-${key}-${p.id}`;
  const defs=svg('defs'),clip=svg('clipPath',{id,clipPathUnits:'userSpaceOnUse'});clip.append(svg('path',{d:p.d}));defs.append(clip);parent.append(defs);
  parent.append(svg('image',{href:imageURL,x:0,y:0,width:1500,height:1000,preserveAspectRatio:'none','clip-path':`url(#${id})`}));
  if(outline)parent.append(svg('path',{d:p.d,fill:'none',stroke:'#28170b','stroke-opacity':'.48','stroke-width':2,'vector-effect':'non-scaling-stroke'}));
}
function pieceSVG(p,key){const s=svg('svg',{viewBox:`${p.x-p.pad} ${p.y-p.pad} ${w+2*p.pad} ${h+2*p.pad}`,preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'});clipped(s,p,key);return s}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawSlots(){board.replaceChildren();for(const p of pieces)board.append(svg('path',{d:p.d,fill:'#edcf92',stroke:'#8f6738','stroke-width':1.5,'vector-effect':'non-scaling-stroke'}))}
function populateTray(){
  tray.replaceChildren();
  for(const p of shuffle([...pieces])){
    const b=document.createElement('button');b.type='button';b.className='piece';b.dataset.id=p.id;b.setAttribute('aria-label',`Puzzle piece ${p.id+1}`);
    b.append(pieceSVG(p,'tray'));b.addEventListener('pointerdown',e=>beginDrag(e,p,b));b.addEventListener('click',e=>{if(e.detail===0)select(p.id)});tray.append(b);
  }
  tray.scrollTop=0;
}
function resetCompletionState(){
  completionHandled=false;clearTimeout(victoryTimer);victoryTimer=null;
  $('nextPuzzle').classList.remove('ready');$('celebrationFx').replaceChildren();
}
function startRound(index){
  resetCompletionState();roundIndex=index;roundToken++;cols=rounds[index].cols;rows=rounds[index].rows;imageURL=`assets/puzzle${index+1}.webp`;
  $('referenceImage').src=imageURL;$('largeReference').src=imageURL;placed.clear();selected=null;zoom=game.classList.contains('focus')?FOCUS_DEFAULT_ZOOM:1;
  board.setAttribute('viewBox','0 0 1500 1000');
  board.setAttribute('preserveAspectRatio','none');
  buildPieces();drawSlots();populateTray();updateCounters();applyZoom();say(rounds[index].name);
}
function clearCurrent(){resetCompletionState();placed.clear();selected=null;drawSlots();populateTray();updateCounters();say('Puzzle cleared.')}
function updateCounters(){
  $('round').textContent=`${roundIndex+1} of 4`;$('count').textContent=`${placed.size} / ${pieces.length}`;
  const label=roundIndex===3?'Finish':'Next Puzzle';$('nextPuzzle').setAttribute('aria-label',label);$('nextPuzzle').title=label;
  $('nextPuzzle').classList.toggle('ready',placed.size===pieces.length);
}
function launchCelebration(){
  const layer=$('celebrationFx');layer.replaceChildren();
  const rect=$('assembly').getBoundingClientRect(),originX=rect.left+rect.width/2,originY=rect.top+rect.height*.48;
  const count=reduceMotion?18:72, palette=['#f6cf58','#c51f2b','#1e7a42','#fff0bd','#df8c2f'];
  for(let i=0;i<count;i++){
    const bit=document.createElement('i'),angle=(Math.PI*2*i/count)+(Math.random()-.5)*.18,distance=90+Math.random()*Math.min(innerWidth,innerHeight)*.42;
    const dx=Math.cos(angle)*distance,dy=Math.sin(angle)*distance-(35+Math.random()*110);
    bit.className='celebration-bit '+(i%6===0?'star':i%4===0?'ribbon':'confetti');
    bit.style.setProperty('--x',originX+'px');bit.style.setProperty('--y',originY+'px');bit.style.setProperty('--dx',dx.toFixed(1)+'px');bit.style.setProperty('--dy',dy.toFixed(1)+'px');
    bit.style.setProperty('--rot',(Math.random()*760-380).toFixed(0)+'deg');bit.style.setProperty('--delay',(Math.random()*.12).toFixed(2)+'s');bit.style.setProperty('--c',palette[i%palette.length]);
    layer.append(bit);
  }
  layer.classList.remove('burst');void layer.offsetWidth;layer.classList.add('burst');
  setTimeout(()=>{layer.classList.remove('burst');layer.replaceChildren()},reduceMotion?500:1900);
}
function showVictory(){
  clearTimeout(victoryTimer);victoryTimer=null;$('nextPuzzle').classList.remove('ready');
  game.hidden=true;$('victory').hidden=false;
}
function handlePuzzleComplete(){
  if(completionHandled)return;completionHandled=true;launchCelebration();$('nextPuzzle').classList.add('ready');
  if(roundIndex===rounds.length-1){say('Final puzzle complete!');victoryTimer=setTimeout(showVictory,1000)}
  else say('Puzzle complete! Next Puzzle is ready.');
}
function select(id){
  if(placed.has(id))return;selected=id;
  for(const b of tray.children){const active=+b.dataset.id===id;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))}
  say('Piece selected. Choose its matching position.');
}
function boardCoordinate(cx,cy){
  const rect=board.getBoundingClientRect();if(cx<rect.left||cy<rect.top||cx>rect.right||cy>rect.bottom)return null;
  return {x:(cx-rect.left)/rect.width*1500,y:(cy-rect.top)/rect.height*1000};
}
function attempt(id,cx,cy){
  const p=pieces[id],q=boardCoordinate(cx,cy);if(!p||!q||placed.has(id))return false;
  if(Math.abs(q.x-(p.x+w/2))>w*.52||Math.abs(q.y-(p.y+h/2))>h*.52){say('Not quite the right spot.');return false}
  place(id);return true;
}
function place(id){
  const p=pieces[id];placed.add(id);clipped(board,p,'placed');tray.querySelector(`[data-id="${id}"]`)?.remove();selected=null;updateCounters();
  if(placed.size===pieces.length){
    board.replaceChildren(svg('image',{href:imageURL,x:0,y:0,width:1500,height:1000,preserveAspectRatio:'none'}));handlePuzzleComplete();
  }else say(`${placed.size} of ${pieces.length} pieces placed.`);
}
function beginDrag(e,p,b){
  if(e.button!==0||drag)return;if(e.pointerType!=='touch')e.preventDefault();select(p.id);drag={id:p.id,x:e.clientX,y:e.clientY,moved:false,pointer:e.pointerId};b.setPointerCapture(e.pointerId);
}
window.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pointer)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  if(!drag.moved){drag.moved=true;ghost.replaceChildren(pieceSVG(pieces[drag.id],'ghost'));const r=board.getBoundingClientRect();ghost.style.width=`${r.width*(w+2*pieces[drag.id].pad)/1500}px`;ghost.style.height='auto';ghost.hidden=false}
  ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
});
window.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pointer)return;const d=drag;drag=null;ghost.hidden=true;ghost.replaceChildren();if(d.moved)attempt(d.id,e.clientX,e.clientY)});
window.addEventListener('pointercancel',()=>{drag=null;ghost.hidden=true;ghost.replaceChildren()});
board.addEventListener('click',e=>{if(selected!==null)attempt(selected,e.clientX,e.clientY)});

function applyZoom(){
  const area=$('assembly'),zoomArea=$('zoomArea');
  if(game.classList.contains('focus')){
    const fitWidth=Math.min(area.clientWidth,area.clientHeight*1.5);zoomArea.style.width=`${fitWidth*zoom}px`;zoomArea.style.height=`${fitWidth*zoom/1.5}px`;zoomArea.style.minWidth='0';zoomArea.style.minHeight='0';
  }else{zoomArea.style.width='100%';zoomArea.style.height='100%';zoomArea.style.minWidth='100%';zoomArea.style.minHeight='100%'}
  $('zoomOut').disabled=zoom<=1;$('zoomIn').disabled=zoom>=2;
  if(zoom===1){area.scrollLeft=0;area.scrollTop=0}
}
function setFocus(on){
  game.classList.toggle('focus',on);
  stageArt.src=on?'assets/focus-board.webp':'assets/standard-board.webp';
  zoom=on?FOCUS_DEFAULT_ZOOM:1;
  requestAnimationFrame(()=>{applyZoom();const area=$('assembly');area.scrollLeft=0;area.scrollTop=0;});
}
$('focusMode').onclick=()=>setFocus(true);$('exitFocus').onclick=()=>setFocus(false);
$('zoomOut').onclick=()=>{zoom=Math.max(1,Math.round((zoom-.25)*100)/100);applyZoom();say(`Zoom ${Math.round(zoom*100)}%`)};
$('zoomIn').onclick=()=>{zoom=Math.min(2,Math.round((zoom+.25)*100)/100);applyZoom();say(`Zoom ${Math.round(zoom*100)}%`)};
$('clearPuzzle').onclick=clearCurrent;
$('nextPuzzle').onclick=()=>{
  if(placed.size!==pieces.length){say(`${pieces.length-placed.size} pieces still to place.`);return}
  if(roundIndex<rounds.length-1)startRound(roundIndex+1);else showVictory();
};
window.addEventListener('resize',()=>{if(!game.hidden)applyZoom()});

$('howToPlay').onclick=()=>$('howDialog').showModal();$('closeHow').onclick=()=>$('howDialog').close();
$('reference').onclick=()=>$('referenceDialog').showModal();$('closeReference').onclick=()=>$('referenceDialog').close();
$('playAgain').onclick=()=>{resetCompletionState();$('victory').hidden=true;game.hidden=false;setFocus(false);startRound(0)};
$('returnNorthPole').onclick=()=>{location.href='../../index.html#calendar'};
