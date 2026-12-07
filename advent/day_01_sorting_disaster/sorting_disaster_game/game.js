'use strict';
// All scenes are the user's supplied approved artwork; coordinates are percentages of each complete image.
// Static/offline app: no external libraries, API calls, tracking, forms, or login.
const image=document.querySelector('#sceneImage');
const stage=document.querySelector('#stage');
const layer=document.querySelector('#hotspots');
const toast=document.querySelector('#toast');
const intro=document.querySelector('#entrance');
const dialog=document.querySelector('#dialog');
const status=document.querySelector('#screenReaderStatus');
const children=['Chloe','Blake','Emma','Riley','Evan','Ethan','Sophia','Maggie']; // Keep exact visible lettering on the tags.
const destinations=['London, England','Ottawa, Canada','Sydney, Australia','Berlin, Germany','Ottawa, Canada','Dublin, Ireland','Edinburgh, Scotland','Oslo, Norway'];
const addressOverlayLabels=['London','Ottawa','Sydney','Berlin','Ottawa','Dublin','Edinburgh','Oslo'];
const solutions=[
 {name:'Emma',destination:'Ottawa, Canada'},
 {name:'Ethan',destination:'Ottawa, Canada'},
 {name:'Chloe',destination:'Dublin, Ireland'},
 {name:'Maggie',destination:'Edinburgh, Scotland'},
 {name:'Riley',destination:'Sydney, Australia'},
 {name:'Sofia',destination:'Oslo, Norway'},
 {name:'Evan',destination:'Berlin, Germany'},
 {name:'Blake',destination:'London, England'}
];
const giftViews=[
 [14,15,16,17,18], [20,21,22,23,24], [26,27,28,29,30], [32,33,34,35,36],
 [38,39,40,41,42], [44,45,46,47,48], [50,51,52,53,54], [56,57,58,59,60]
];
const returnViews=[19,25,31,37,43,49,55,13];
const giftCenters=[11.7,22.7,33.8,44.9,55.8,66.9,77.8,88.8];
const nameCenters=[11.7,16.8,21.8,26.9,31.8,36.9,41.5,46.3];
const destinationCenters=[57.1,61.8,66.5,71.2,75.9,80.6,85.4,90.1];
// A visit resumes the saved adventure, if any. Completing or explicitly restarting
// a run never removes the separate calendar completion record.
let assignments=Array.from({length:8},()=>({name:null,destination:null}));
let scene=1, activeGift=null, giftTurn=0, pendingTag=null, result=null, tableScene=10;
let unlockedHints=0, hintButtonPresses=0;
let entranceActive=true, introTimer=null, introTimers=[], toastTimer=null, dialogReturn=null, modalAction=null, storyReady=false, listViewed=false;
// Save only game state; no artwork, account or network request is involved.
function persist(completed=false){
  window.NorthPoleProgress?.save(1,{
    scene,activeGift,giftTurn,pendingTag,tableScene,storyReady,listViewed,
    unlockedHints,hintButtonPresses,checked:Array.isArray(result),
    assignments:assignments.map(a=>({...a}))
  },{completed});
}
function restoreProgress(){
  const saved=window.NorthPoleProgress?.load(1);
  if(!saved||!Array.isArray(saved.assignments)||saved.assignments.length!==8)return false;
  const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const validTag=v=>v===null||integer(v,0,7);
  if(!saved.assignments.every(a=>a&&validTag(a.name)&&validTag(a.destination)))return false;
  for(const kind of ['name','destination']){
    const tags=saved.assignments.map(a=>a[kind]).filter(v=>v!==null);
    if(new Set(tags).size!==tags.length)return false;
  }
  const n=saved.scene;
  if(!integer(n,1,62))return false;
  const tableViews=[10,13,...returnViews];
  if(!tableViews.includes(saved.tableScene))return false;
  const gift=saved.activeGift;
  if(gift!==null&&(!integer(gift,0,7)||!integer(saved.giftTurn,0,4)||giftViews[gift][saved.giftTurn]!==n))return false;
  if(gift===null&&giftViews.some(views=>views.includes(n)))return false;
  const ready=saved.storyReady===true, viewed=saved.listViewed===true;
  if((n>=10&&!ready)||(viewed&&!ready)||((gift!==null||n>=61)&&!viewed))return false;
  assignments=saved.assignments.map(a=>({...a}));
  storyReady=ready;listViewed=viewed;tableScene=saved.tableScene;
  activeGift=gift;giftTurn=integer(saved.giftTurn,0,4)?saved.giftTurn:0;
  unlockedHints=integer(saved.unlockedHints,0,4)?saved.unlockedHints:0;
  hintButtonPresses=integer(saved.hintButtonPresses,0,Number.MAX_SAFE_INTEGER)?Math.max(saved.hintButtonPresses,unlockedHints):unlockedHints;
  pendingTag=gift===null&&saved.pendingTag&&['name','destination'].includes(saved.pendingTag.kind)&&integer(saved.pendingTag.i,0,7)?{...saved.pendingTag}:null;
  result=saved.checked===true?assignments.map((_,i)=>giftResult(i)):null;
  // Reject a victory scene if its actual assignments do not pass the original check.
  if(n>=61&&!assignments.every((_,i)=>giftResult(i)==='correct')){
    activeGift=null;pendingTag=null;result=null;hideEntrance();goto(13);return true;
  }
  hideEntrance();goto(n===1?2:n);return true;
}
function sortingUnlocked(){return storyReady&&listViewed}
function askToViewList(){note('First, take a closer look at Pip’s Christmas Order List above the presents.',4600)}
function imagePath(n){if(n>=10&&n<=60)return 'assets/sorting-approved-'+String(n-9).padStart(2,'0')+'.webp';return 'assets/scene-'+String(n).padStart(2,'0')+'.webp'}
function announce(msg){status.textContent=msg}
function note(msg,ms=3200){clearTimeout(toastTimer);toast.textContent=msg;toast.classList.add('show');announce(msg);toastTimer=setTimeout(()=>toast.classList.remove('show'),ms)}
function hideNote(){clearTimeout(toastTimer);toast.classList.remove('show')}
function preload(n){if(n<1||n>62)return;const im=new Image();im.src=imagePath(n)}
function goto(n){
  if(n<1||n>62)return;
  // The illustration in scene 11 is a preview; scene 12 shows the readable order list.
  // Only reaching the full list unlocks sorting and the hint button.
  if(n===12)listViewed=true;
  hideNote();scene=n;
  const ratio=n<=4?2.5:n<=9?2000/1379:2016/1248;
  stage.style.setProperty('--scene-ratio',ratio);
  image.classList.add('changing');
  image.onload=()=>image.classList.remove('changing');
  image.onerror=()=>note('This illustration could not load. Keep the assets folder next to index.html.',7000);
  image.src=imagePath(n);
  image.alt=sceneLabel(n);
  render();persist();preload(n+1);
}
function sceneLabel(n){if(n<=4)return 'Gideon welcomes you to the Elf Chambers';if(n===5)return 'The Enchanted Map of the North Pole';if(n<=9)return 'Pip and Gideon in the Toymaker’s Workshop';if(n===62)return 'Pip thanks you for saving Christmas';if(n===61)return 'All eight correctly sorted Christmas presents';if(activeGift!==null)return `Present number ${activeGift+1}, ${['front','right side','back','left side','bottom'][giftTurn]}`;return 'The eight presents and their name and address tags in the Elf Chambers';}
function spot(x,y,w,h,label,onClick,kind=''){
 const b=document.createElement('button');b.type='button';b.className='hotspot '+kind;
 Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
 b.title=label;b.setAttribute('aria-label',label);
 b.addEventListener('click',ev=>{ev.stopPropagation();if(entranceActive)return;onClick()});
 layer.appendChild(b);return b;
}
function allClick(label,fn){spot(0,0,100,100,label,fn,'full-scene')}
function openDialog(title,message,buttonLabel='Continue',action=null,mode='storybook'){
 modalAction=action;dialog.dataset.mode=mode;document.querySelector('#dialogClose').textContent=buttonLabel;document.getElementById('dialogCancel').hidden=true;
 document.querySelector('#dialogTitle').textContent=title;
 document.querySelector('#dialogText').textContent=message;
 dialog.hidden=false;document.querySelector('#dialogClose').focus();
}
function closeDialog(){dialog.hidden=true;delete dialog.dataset.mode;modalAction=null;document.querySelector('#dialogClose').textContent='Continue';dialogReturn?.focus?.();dialogReturn=null}
document.querySelector('#dialogClose').addEventListener('click',()=>{const action=modalAction;closeDialog();if(action)action()});
document.getElementById('dialogCancel').addEventListener('click',closeDialog);
dialog.addEventListener('click',e=>{e.stopPropagation();if(e.target===dialog)closeDialog()});
// Five flight positions, flashes, and arrival timing follow the user's earlier Gideon entrance HTML.
// The original HTML linked external sprite images, not embedded files; matching poses from
// the user's older sprite sheet are included here instead.
const flightPoses=[...document.querySelectorAll('.flight-pose')];
const entranceFlash=document.getElementById('entranceFlash');
const flightSparks=document.getElementById('flightSparks');
function clearEntranceTimers(){introTimers.forEach(clearTimeout);introTimers=[];if(introTimer){clearTimeout(introTimer);introTimer=null}}
function scheduleEntrance(fn,ms){introTimers.push(setTimeout(fn,ms))}
function hideEntrance(){entranceActive=false;clearEntranceTimers();intro.classList.remove('active','go-away');stage.classList.remove('intro-mode');stage.removeAttribute('data-flight-shot');entranceFlash.classList.remove('on');flightPoses.forEach(p=>p.classList.remove('on'))}
function entranceSkip(){if(!entranceActive)return;hideEntrance();goto(2)}
function entranceShot(n){
 stage.dataset.flightShot=String(n);
 flightPoses.forEach((p,i)=>p.classList.toggle('on',i===n-1));
 flightSparks.style.opacity=n===0?'0':n===5?'.6':'1';
}
function transitionEntrance(n){
 if(!entranceActive)return;
 entranceFlash.classList.add('on');
 scheduleEntrance(()=>{if(!entranceActive)return;entranceShot(n);scheduleEntrance(()=>entranceFlash.classList.remove('on'),95)},290);
}
function playEntrance(){
 intro.querySelectorAll('img[data-src]').forEach(img=>{img.src=img.dataset.src;delete img.dataset.src;});
 hideEntrance();entranceActive=true;
 goto(1);stage.classList.add('intro-mode');
 entranceShot(0);flightSparks.style.opacity='0';
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){entranceSkip();return}
 intro.classList.remove('go-away');intro.classList.add('active');
 // 2.00, 3.35, 4.70, 6.05 and 7.40 seconds: original pose progression.
 [2000,3350,4700,6050,7400].forEach((t,i)=>scheduleEntrance(()=>transitionEntrance(i+1),t));
 // At landing the completed approved illustration (including Gideon's dialogue) takes over.
 scheduleEntrance(()=>{if(!entranceActive)return;entranceFlash.classList.add('on')},8670);
 scheduleEntrance(()=>{if(!entranceActive)return;goto(2);flightPoses.forEach(p=>p.classList.remove('on'));intro.classList.add('go-away')},9020);
 scheduleEntrance(()=>{hideEntrance();announce('Gideon has arrived. Click the illustration to continue.')},9730);
}
for(let i=0;i<34;i++){
 const s=document.createElement('span');s.className='flight-dot';
 s.style.left=(12+(i*19%70))+'%';s.style.top=(9+(i*31%65))+'%';s.style.setProperty('--delay',(i%9*.12)+'s');flightSparks.appendChild(s)
}
stage.addEventListener('click',()=>{if(entranceActive)entranceSkip()});
function openMap(){activeGift=null;pendingTag=null;goto(5)}
function toTable(n=tableScene,options={}){
  if(options.reset){clearAssignments();result=null;}
  activeGift=null;pendingTag=null;goto(n);
  announce(sortingUnlocked()
    ? 'Click a gift to inspect it, or choose a name tag and then a gift to attach it. Dragging tags onto gifts works on computers too.'
    : 'First, enlarge and read Pip’s Christmas Order List above the presents. Gifts, tags and hints unlock afterwards.');
}
function openGift(i){
  if(!sortingUnlocked()){askToViewList();return}
  activeGift=i;giftTurn=0;pendingTag=null;goto(giftViews[i][0]);announce('Inspect present '+(i+1)+' using the illustrated arrows. Click name and address tags below while inspecting it. Click X to return.');
}
function turnGift(direction){if(activeGift===null)return;giftTurn=(giftTurn+direction+5)%5;goto(giftViews[activeGift][giftTurn]);}
function closeGift(){if(activeGift===null)return;tableScene=returnViews[activeGift];toTable(tableScene)}
function normalize(n){return n==='Sophia'?'Sofia':n}
function clearAssignments(){assignments=Array.from({length:8},()=>({name:null,destination:null}))}
function assign(kind,tagIndex,giftIndex){
 if(!sortingUnlocked()){askToViewList();return}
 const existing=assignments[giftIndex][kind];
 if(existing===tagIndex){assignments[giftIndex][kind]=null;note('Removed '+(kind==='name'?'name':'destination')+' from Present '+(giftIndex+1));}
 else{
   assignments.forEach((a,i)=>{if(i!==giftIndex&&a[kind]===tagIndex)a[kind]=null});
   assignments[giftIndex][kind]=tagIndex;
   note((kind==='name'?children[tagIndex]:destinations[tagIndex])+' attached to Present '+(giftIndex+1));
 }
 result=null;pendingTag=null;persist();render();
}
function clickTag(kind,i){
 if(!sortingUnlocked()){askToViewList();return}
 if(activeGift!==null){assign(kind,i,activeGift);return}
 if(pendingTag?.kind===kind&&pendingTag.i===i){pendingTag=null;note('Selection cancelled.')}else{
   pendingTag={kind,i};
   note('Now click the present for '+(kind==='name'?children[i]:destinations[i])+'.',4400);
 }
 persist();render();
}
function clickGift(i){
 if(!sortingUnlocked()){askToViewList();return}
 if(pendingTag){const t=pendingTag;assign(t.kind,t.i,i);return}
 openGift(i);
}
function giftResult(i){const a=assignments[i];if(a.name===null||a.destination===null)return 'incomplete';return normalize(children[a.name])===solutions[i].name && destinations[a.destination]===solutions[i].destination?'correct':'wrong'}
function checkAnswers(){
 if(!sortingUnlocked()){askToViewList();return}
 const states=assignments.map((_,i)=>giftResult(i));
 const correct=states.filter(x=>x==='correct').length;
 const wrong=states.filter(x=>x==='wrong').length;
 const incomplete=8-correct-wrong;
 result=states;
 if(correct===8){activeGift=null;giftTurn=0;pendingTag=null;goto(62);persist(true);return;}
 persist();render();
 const message=`${correct} correctly sorted · ${wrong} mismatched · ${incomplete} still unfinished.\n\nGreen marks are correct. Red marks need another look, and gold marks still need a name or an address.`;
  openDialog('Gideon’s delivery check',message,'Return to Sorting',null,'delivery');
  // Only the numbers are dynamic; surrounding illustrated panel and button are locked.
  document.getElementById('dialogText').innerHTML =
    `<span class="delivery-totals">${correct} correctly sorted · ${wrong} mismatched · ${incomplete} still unfinished.</span>`+
    `<span class="delivery-explanation"><span class="delivery-green">Green</span> marks are correct. `+
    `<span class="delivery-red">Red</span> marks need another look, and `+
    `<span class="delivery-gold">Gold</span> marks still need a name or an address.</span>`;
}
function clearGuesses(){
 closeDialog();clearAssignments();activeGift=null;giftTurn=0;pendingTag=null;result=null;
 if(scene!==10&&scene!==13){toTable(13)}else render();
 persist();
 note('All guesses have been cleared. Your adventure and unlocked hints are safe.',3500);
}
function confirmClearGuesses(){
 if(!sortingUnlocked()){askToViewList();return}
 openDialog('Clear your guesses?', 'Remove all name and delivery assignments from the presents?\n\nYour adventure and Pip’s unlocked hints will be kept.','Yes, clear guesses',clearGuesses,'confirmation');
 const alt=document.getElementById('dialogCancel');alt.hidden=false;
 alt.textContent='Keep my guesses';
}
// Hints are unlocked in their original order and remembered with the current run.
const hintMenu=document.getElementById('hintMenu');
const hintArtwork=document.getElementById('hintArtwork');
const hintImage=document.getElementById('hintImage');
const hintTabs=document.getElementById('hintTabs');
const hintMemoryReturn=document.getElementById('hintMemoryReturn');
const memoryCanvas=document.getElementById('memoryCanvas');
const memoryImage=document.getElementById('memoryImage');
const hintArtFiles={1:'assets/hint-1-updated.webp',2:'assets/hint-2-updated.webp',3:'assets/hint-3-updated.webp',4:'assets/hint-4-updated.webp'};
const memoryArtFiles={1:'assets/memory-book-1.webp',2:'assets/memory-book-2.webp',3:'assets/memory-book-3.webp',4:'assets/memory-book-4.webp'};
const hintAlt={
  1:'Hint 1. Pip explains the toy categories.',
  2:'Hint 2. The pink package is going to London.',
  3:'Hint 3. Sophia’s gift is white wrapping with holly.',
  4:'Hint 4. The gift going to Scotland has green and red tartan.'
};
// Percentages refer to the actual complete 2016x1248 image, NOT the wide game stage.
// Actual painted memory buttons, measured against the complete 2016×1248 illustrations.
const memoryButtonPositions={
  1:[{left:44.3,top:48.0,width:11.5,height:7.0}],
  2:[{left:38.5,top:49.1,width:11.6,height:7.1},{left:50.3,top:49.1,width:11.6,height:7.1}],
  3:[{left:32.5,top:49.1,width:11.6,height:7.1},{left:44.3,top:49.1,width:11.6,height:7.1},{left:56.2,top:49.1,width:11.6,height:7.1}],
  4:[{left:25.8,top:49.1,width:11.8,height:7.1},{left:37.8,top:49.1,width:11.8,height:7.1},{left:49.8,top:49.1,width:11.8,height:7.1},{left:62.0,top:49.1,width:11.8,height:7.1}]
};
let currentHintNumber=0;
let currentMemoryLevel=1;
let hintReturnLevel=0;
function showHint(){
  if(!sortingUnlocked()){askToViewList();return}
  closeDialog();
  if(!hintMenu.hidden||!hintArtwork.hidden)return;
  hintButtonPresses=Math.max(hintButtonPresses,unlockedHints)+1;
  unlockedHints=Math.max(unlockedHints,Math.min(4,hintButtonPresses));
  persist();
  if(hintButtonPresses<=4){
    // New hints 2, 3, 4 return to book scenes 58, 59, 60 respectively.
    openHint(hintButtonPresses, hintButtonPresses===1?0:hintButtonPresses-1);
  }else{
    returnToMemoryBook(4);
  }
}
function renderHintMenu(level){
  currentMemoryLevel=Math.max(1,Math.min(4,level));
  hintTabs.replaceChildren();
  memoryImage.src=memoryArtFiles[currentMemoryLevel];
  memoryImage.alt=`Pip’s Memory Book page ${currentMemoryLevel}`;
  memoryButtonPositions[currentMemoryLevel].forEach((pos,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='memory-art-hit';
    button.setAttribute('aria-label',`Review Memory ${index+1}`);
    button.title=`Memory ${index+1}`;
    for(const key of ['left','top','width','height'])button.style[key]=pos[key]+'%';
    button.addEventListener('click',()=>openHint(index+1,currentMemoryLevel));
    hintTabs.appendChild(button);
  });
}
function openHint(number,returnLevel=0){
  if(number<1||number>4)return;
  currentHintNumber=number;
  hintReturnLevel=returnLevel;
  hintImage.src=hintArtFiles[number];
  hintImage.alt=hintAlt[number];
  hintMenu.hidden=true;
  hintArtwork.hidden=false;
  document.getElementById('hintClose').hidden=false;
  hintMemoryReturn.hidden=number===1;
}
function closeHintToSorting(){
  hintArtwork.hidden=true;
  hintMenu.hidden=true;
  hintImage.removeAttribute('src');
  // No goto(), toTable(), or reset: keep all assignments and selection untouched.
}
function returnToMemoryBook(level){
  hintArtwork.hidden=true;
  hintMenu.hidden=false;
  hintImage.removeAttribute('src');
  renderHintMenu(level);
}
function closeHint(){closeHintToSorting();}
document.getElementById('memoryClose').addEventListener('click',closeHintToSorting);
document.getElementById('hintClose').addEventListener('click',e=>{e.preventDefault();closeHintToSorting();});
hintMemoryReturn.addEventListener('click',e=>{
  e.preventDefault();
  if(hintReturnLevel>0)returnToMemoryBook(hintReturnLevel);
  else closeHintToSorting();
});
function openOrderList(){const previous=scene;tableScene=13;goto(previous===10?11:12)}
function drawPlate(i){
 const a=assignments[i];if(a.name===null&&a.destination===null)return;
 const p=document.createElement('span');p.className='plate';
 if(a.name===null||a.destination===null)p.classList.add('partial');
 if(result)p.classList.add(result[i]||'');
 p.style.left=giftCenters[i]+'%';p.style.top='64.5%';
 const n=a.name===null?'?':children[a.name];const loc=a.destination===null?'?':destinations[a.destination].split(',')[0];
 p.textContent=n+' · '+loc;layer.appendChild(p);
}
function renderTagTextOverlays(){
  nameCenters.forEach((cx,i)=>{
    const t=document.createElement('span');
    t.className='tag-text tag-text-name';
    t.style.left=cx+'%';
    t.style.top='73.75%';
    t.textContent=children[i];
    layer.appendChild(t);
  });
  destinationCenters.forEach((cx,i)=>{
    const t=document.createElement('span');
    t.className='tag-text tag-text-destination';
    t.style.left=cx+'%';
    t.style.top='73.95%';
    t.textContent=addressOverlayLabels[i];
    layer.appendChild(t);
  });
}
function renderSortingHotspots(){
 // Players can SEE the gifts and painted controls, but cannot use them yet.
 // The scroll above the gifts is the only way to unlock sorting after the story.
 if(!sortingUnlocked()){
   spot(32.0,8.1,34.5,24,'Read Pip’s damaged Christmas Order List first',openOrderList,'play-highlight');
   spot(84.0,22.0,13.4,9.6,'Open the Enchanted Map',openMap,'play-highlight');
   return;
 }
 if(activeGift!==null){
   spot(71.7,5,7.4,12,'Close present view',closeGift,'play-highlight');
   spot(23,32.3,8,14.6,'Rotate present left',()=>turnGift(-1),'play-highlight');
   spot(69.5,32.3,9,14.6,'Rotate present right',()=>turnGift(1),'play-highlight');
 }else{
   giftCenters.forEach((cx,i)=>{
     const b=spot(cx-5.35,30,10.7,36,`Present ${i+1}. Click to inspect or attach selected tag.`,()=>clickGift(i),'gift-spot '+(result?'result-'+result[i]:'') );
     b.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='move'});
     b.addEventListener('drop',e=>{e.preventDefault();try{const t=JSON.parse(e.dataTransfer.getData('application/x-northpole-tag')||e.dataTransfer.getData('text/plain'));if(['name','destination'].includes(t.kind)&&Number.isInteger(t.i))assign(t.kind,t.i,i)}catch{}});
     drawPlate(i);
   });
   // Scroll/list above the gifts, illustrated in the user's artwork.
   spot(32.0,8.1,34.5,24,'Open Pip’s damaged Christmas Order List',openOrderList,'play-highlight');
 }
 nameCenters.forEach((cx,i)=>{
   const used=assignments.some(a=>a.name===i);
   const selected=activeGift!==null&&assignments[activeGift].name===i;
   const pending=pendingTag?.kind==='name'&&pendingTag.i===i;
   const b=spot(cx-2.14,68.2,4.36,11.6,`Child name tag: ${children[i]}`,()=>clickTag('name',i),'tag-orb '+(selected?'tagged ':'')+(pending?'pending ':'')+(used?'used':''));
   b.draggable=true;b.addEventListener('dragstart',e=>{e.dataTransfer.setData('application/x-northpole-tag',JSON.stringify({kind:'name',i}));e.dataTransfer.setData('text/plain',JSON.stringify({kind:'name',i}))});
 });
 destinationCenters.forEach((cx,i)=>{
   const used=assignments.some(a=>a.destination===i);
   const selected=activeGift!==null&&assignments[activeGift].destination===i;
   const pending=pendingTag?.kind==='destination'&&pendingTag.i===i;
   const b=spot(cx-2.12,68.2,4.38,11.6,`Delivery address tag: ${destinations[i]}`,()=>clickTag('destination',i),'tag-orb '+(selected?'tagged ':'')+(pending?'pending ':'')+(used?'used':''));
   b.draggable=true;b.addEventListener('dragstart',e=>{e.dataTransfer.setData('application/x-northpole-tag',JSON.stringify({kind:'destination',i}));e.dataTransfer.setData('text/plain',JSON.stringify({kind:'destination',i}))});
 });
 spot(4.7,83.2,14.5,7.6,'Open Pip’s hint and memory book',showHint,'hint-orb');
 spot(79.9,83.2,15.6,7.6,'Check gift assignments',checkAnswers,'action-orb');
 spot(43.7,83.2,12.6,7.6,'Clear all gift name and address guesses',confirmClearGuesses,'action-orb clear-art-hit');
 // The illustrated "Open the Enchanted Map" sign remains interactive.
 spot(84.0,22.0,13.4,9.6,'Open the Enchanted Map',openMap,'play-highlight');
}
function render(){
 layer.replaceChildren();
 if(scene===1)return; // Gideon's animated arrival is automatic.
 if(scene===2){allClick('Continue Gideon’s introduction',()=>goto(3));return}
 if(scene===3){allClick('Continue to hear about the presents',()=>goto(4));return}
 if(scene===4){
   // Only Gideon's glowing compass medallion is the way to the map.
   spot(29.75,24.95,3.6,9.0,'Gideon’s glowing medallion: open the Enchanted Map',openMap,'orb-medallion');return
 }
 if(scene===5){
   spot(83.15,61.0,12.05,17.9,'Travel to the Toymaker’s Workshop',()=>goto(6),'map-orb');
   spot(9.8,43.1,13.5,18.8,'Return to the Elf Chambers',()=>storyReady?toTable():goto(4),'map-orb');return;
 }
 if(scene===6){
   // An image-aligned, softly wobbling silhouette of the stacked crates, never a rectangular highlight.
   const crates=document.createElement('div');crates.className='wobbling-crates';crates.setAttribute('aria-hidden','true');layer.appendChild(crates);
   spot(68.4,35.5,23.4,45.7,'Investigate the wobbling boxes',()=>goto(7),'workshop-box-hit');return
 }
 if(scene===7){allClick('Continue speaking with Pip',()=>goto(8));return}
 if(scene===8){allClick('Continue, then return to the Elf Chambers',()=>goto(9));return}
 if(scene===9){
   // The dialogue itself is not a button; return only via Gideon's illuminated compass.
   spot(11.55,34.45,3.45,5.0,'Gideon’s glowing medallion: return to the Elf Chambers',()=>{const first=!storyReady;storyReady=true;toTable(first?10:tableScene,{reset:first})},'orb-medallion');return;
 }
 if(scene===11){allClick('Enlarge the damaged Christmas Order List',()=>goto(12));return}
 if(scene===12){allClick('Close order list and return to sorting',()=>toTable(13));return}
 if(scene===61){goto(62);return}
 if(scene===62){
   spot(0,0,100,100,'Continue to Gideon’s Christmas thank-you',()=>showIllustratedThankYou(),'success-exit');
   return;
 }

 renderSortingHotspots();
}
function showIllustratedThankYou(){
  // The supplied sorting-approved-57.webp is empty. Keep Pip's supplied celebration
  // illustration visible and use an illustrated-style, accessible completion dialog.
  openDialog('A Christmas thank-you', 'You did it! Every present is ready for delivery, and Pip can finally relax.\n\nThank you for helping save Christmas!', 'Leave the game', ()=>{if(scene===62&&assignments.every((_,i)=>giftResult(i)==='correct')){persist(true);window.NorthPoleProgress?.clearRun(1);}leaveGame();}, 'final');
}
function leaveGame(){
  // The Advent calendar can supply ?return=<encoded main calendar URL> when launching this game.
  // Otherwise the normal sibling Advent page is ../index.html when this game is in its own folder.
  // The original approved index.html transition intentionally stays untouched;
  // on the live site it is the same-origin referrer to this game.html page.
  let entranceReturn='';
  try{
    const ref=new URL(document.referrer);
    if(ref.origin===window.location.origin && ref.pathname.endsWith('/index.html'))entranceReturn=ref.searchParams.get('return')||'';
  }catch{}
  const returnUrl=new URLSearchParams(window.location.search).get('return') || entranceReturn || '../index.html';
  const target=new URL(returnUrl,window.location.href);
  if(!['http:','https:','file:'].includes(target.protocol)){note('Unable to open the Advent calendar link.');return;}
  window.location.assign(target.href);
}
function restart(){
 closeDialog();closeHintToSorting();
 assignments=Array.from({length:8},()=>({name:null,destination:null}));
 activeGift=null;giftTurn=0;pendingTag=null;result=null;tableScene=10;
 storyReady=false;listViewed=false;unlockedHints=0;hintButtonPresses=0;
 window.NorthPoleProgress?.clearRun(1);
 playEntrance();
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!hintArtwork.hidden){closeHint();return}
 if(e.key==='Escape'&&!hintMenu.hidden){closeHint();return}
 if(!hintMenu.hidden||!hintArtwork.hidden)return;
 if(e.key==='Escape'){if(!dialog.hidden){closeDialog();return}if(entranceActive){entranceSkip();return}if(activeGift!==null){closeGift();return}if(scene===12||scene===11){toTable(13);return}}
 if(!dialog.hidden)return;
 if(entranceActive&&(e.key==='Enter'||e.key===' ')){e.preventDefault();entranceSkip();return}
 if(activeGift!==null){if(e.key==='ArrowLeft'){e.preventDefault();turnGift(-1)}else if(e.key==='ArrowRight'){e.preventDefault();turnGift(1)}}
 if(e.altKey&&e.key.toLowerCase()==='r'){e.preventDefault();restart()}
 if(e.key==='F1'&&scene>=10&&scene<=61){e.preventDefault();showHint()}
});
window.__northPole={getState:()=>({scene,activeGift,giftTurn,storyReady,listViewed,unlockedHints,hintButtonPresses,assignments:assignments.map(a=>({...a})),intro:entranceActive}),goTo:goto,openGift,turnGift,closeGift,assign,checkAnswers,restart,toTable,entranceSkip};
if(!restoreProgress()){
 // Enter through the actual game page to check its own saved state before Gideon's animation.
 // This also avoids relying on storage being shared between separate local file URLs.
 if(new URLSearchParams(window.location.search).get('resume')==='1'){
  hideEntrance(); // prevents the existing inline entranceSkip call from creating a new save
  window.location.replace('index.html');
 }else if(document.body.dataset.entrancePrepared==='true'){entranceSkip();}else{preload(2);preload(3);playEntrance();}
}
