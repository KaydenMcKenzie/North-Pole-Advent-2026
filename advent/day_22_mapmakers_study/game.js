'use strict';

const M=window.MAP;
const W=M.width||1250,H=M.height||685;
const OW=1672,OH=941,SX=W/OW,SY=H/OH;
const KEY='northpole.day22.connected.v2';
const $=id=>document.getElementById(id);
const board=$('board'),viewport=$('viewport'),fog=$('fog'),ctx=fog.getContext('2d'),targets=$('targets'),dialog=$('scene');
const dirs=['up','right','down','left'];
const vectors={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const lines={
  1:['Bathroom mishap','“THE DOOR WAS LOCKED! ...Wasn’t it?”'],
  2:['Mistletoe couple','“We were inspecting the mistletoe. For quality control!”'],
  3:['Santa impersonator','“Ho! Ho! Ho! — Oh, sugarplums! How long have you been standing there?”'],
  4:['Cookie thief','“These are evidence. I’m conducting an investigation.”'],
  5:['Tangled Christmas lights','“Before you ask, yes, I meant to do this.”'],
  6:['Runaway toy train','“THERE’S NO BRAKE!”'],
  7:['Hungry reindeer','“That’s the third wreath he’s eaten this morning!”'],
  8:['Snowball ambush','“I regret nothing.”'],
  9:['Sleigh test gone wrong','“Good news: the sleigh works. Bad news: steering is apparently optional.”'],
  10:['Giant present disaster','“I may have underestimated the ribbon.”'],
  11:['Snowman headlock','“He started it.”'],
  12:['Snowball fight','“QUICK! PICK A SIDE!”']
};

const adjacency=M.nodes.map(()=>({}));
function direction(a,b){
  const [x,y]=M.nodes[a],[u,v]=M.nodes[b];
  return Math.abs(u-x)>Math.abs(v-y)?(u>x?'right':'left'):(v>y?'down':'up');
}
for(const [a,b] of M.edges){
  for(const [x,y] of [[a,b],[b,a]]){
    const d=direction(x,y);
    if(adjacency[x][d]!==undefined)throw Error(`Duplicate direction at node ${x}: ${d}`);
    adjacency[x][d]=y;
  }
}
const special=new Map(M.blocks.map(b=>[`${b.from}:${b.dir}`,b]));
const blank=()=>({position:M.start,visited:[M.start],blocked:[],seen:[],moves:0,completed:false,pending:null,introSeen:false});
let state=blank(),zoom=1,ready=false,storageOK=true,storyTimer=null;
try{
  const saved=JSON.parse(localStorage.getItem(KEY));
  if(saved&&Number.isInteger(saved.position)&&M.nodes[saved.position]&&Array.isArray(saved.visited)&&Array.isArray(saved.blocked)&&Array.isArray(saved.seen))state={...blank(),...saved};
}catch(e){storageOK=false;}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){storageOK=false;}
  if(!storageOK)$('saveNote').textContent='Browser storage unavailable; progress may not survive closing this page.';
}

const storyOverlay=$('storyOverlay'),storyImage=$('storyImage'),beginJourney=$('beginJourney'),victoryExit=$('victoryExit'),victoryReplay=$('victoryReplay');
function storyOpen(){return !storyOverlay.hidden;}
function clearStoryTimer(){if(storyTimer){clearTimeout(storyTimer);storyTimer=null;}}
function setStoryHotspots(mode){
  beginJourney.hidden=mode!=='scene3'&&mode!=='intro';
  beginJourney.classList.toggle('intro-hotspot',mode==='intro');
  beginJourney.setAttribute('aria-label',mode==='intro'?'Continue':'Begin Journey');
  victoryExit.hidden=mode!=='victory';
  victoryReplay.hidden=mode!=='victory';
}
function hideStory(){clearStoryTimer();storyOverlay.hidden=true;setStoryHotspots('none');}
function showStory(src,alt,mode){
  clearStoryTimer();storyImage.src=src;storyImage.alt=alt||'';setStoryHotspots(mode);storyOverlay.hidden=false;
}
function startIntro(){
  showStory('assets/scene-1.webp','Gideon in the Mapmaker’s Study','scene1');
  storyTimer=setTimeout(()=>{
    showStory('assets/scene-2.webp','Gideon looks up from the map in the Mapmaker’s Study','scene2');
    storyTimer=setTimeout(()=>{
      showStory('assets/gideon-intro.webp','Gideon explains the clouded route and urgent message','intro');
    },2400);
  },1100);
}
function showVictory(){
  state.pending={kind:'complete'};save();
  showStory('assets/victory.webp','Gideon congratulates you for completing Day 22','victory');
}
function goBack(){
  if(history.length>1){history.back();return;}
  window.location.href='../../index.html#calendar';
}
beginJourney.onclick=()=>{if(beginJourney.classList.contains('intro-hotspot')){showStory('assets/scene-3.png','How to Play — Day 22 The Mapmaker’s Challenge','scene3');return;}state.introSeen=true;state.pending=null;save();hideStory();$('viewport').focus({preventScroll:true});};
victoryExit.onclick=goBack;
victoryReplay.onclick=()=>{
  state={...blank(),introSeen:true};save();hideStory();render();setZoom(1);$('viewport').focus({preventScroll:true});
};

const cloud=new Image();
cloud.src='assets/cloud.webp';
const base=document.createElement('canvas');base.width=W;base.height=H;
const bc=base.getContext('2d');

function buildFog(){
  bc.clearRect(0,0,W,H);
  bc.save();
  bc.beginPath();
  bc.roundRect(158*SX,83*SY,1378*SX,795*SY,28*Math.min(SX,SY));
  bc.clip();
  bc.fillStyle='#c8c9df';
  bc.fillRect(158*SX,83*SY,1378*SX,795*SY);
  for(let y=58,r=0;y<940;y+=92,r++){
    for(let x=114,c=0;x<1580;x+=105,c++){
      bc.save();
      bc.translate((x+(r%2)*35)*SX,y*SY);
      bc.rotate(((r*17+c*13)%4)*Math.PI/2);
      bc.drawImage(cloud,-91*SX,-91*SY,182*SX,182*SY);
      bc.restore();
    }
  }
  bc.restore();

  // Preserve Version 6's soft perimeter.
  bc.globalCompositeOperation='destination-in';
  const gx=bc.createLinearGradient(158*SX,0,1536*SX,0);
  gx.addColorStop(0,'transparent');gx.addColorStop(14/1378,'#000');gx.addColorStop(1-14/1378,'#000');gx.addColorStop(1,'transparent');
  bc.fillStyle=gx;bc.fillRect(0,0,W,H);
  const gy=bc.createLinearGradient(0,83*SY,0,878*SY);
  gy.addColorStop(0,'transparent');gy.addColorStop(14/795,'#000');gy.addColorStop(1-14/795,'#000');gy.addColorStop(1,'transparent');
  bc.fillStyle=gy;bc.fillRect(0,0,W,H);

  // Keep the same two landmark buildings visible at the start as Version 6.
  bc.globalCompositeOperation='destination-out';
  for(const [x,y,w,h] of [[65,375,231,216],[1344,375,271,215]]){
    bc.beginPath();
    bc.roundRect(x*SX,y*SY,w*SX,h*SY,18*Math.min(SX,SY));
    bc.fill();
  }
  bc.globalCompositeOperation='source-over';
}

function reveal(x,y){
  const rw=62*SX,rh=62*SY;
  ctx.save();
  ctx.globalCompositeOperation='destination-out';
  ctx.fillStyle='#000';
  ctx.beginPath();
  ctx.roundRect(x-rw/2,y-rh/2,rw,rh,8*Math.min(SX,SY));
  ctx.fill();
  ctx.restore();
}

function activeArtworkAreas(){
  if(!Array.isArray(M.artReveals))return[];
  const visited=new Set(state.visited);
  return M.artReveals.filter(area=>{
    const ring=Array.isArray(area.ring)?area.ring:[];
    if(!ring.length)return false;
    const ratio=Number.isFinite(area.ratio)?area.ratio:.5;
    const needed=Math.ceil(ring.length*ratio);
    let clear=0;
    for(const n of ring)if(visited.has(n))clear++;
    return clear>=needed;
  });
}

function revealArtwork(areas){
  if(!areas.length)return;
  ctx.save();
  ctx.globalCompositeOperation='destination-out';
  ctx.fillStyle='#000';
  for(const area of areas){
    const rects=Array.isArray(area.rects)?area.rects:(area.rect?[area.rect]:[]);
    for(const rect of rects){
      const [x,y,w,h]=rect;
      ctx.beginPath();ctx.roundRect(x,y,w,h,18*Math.min(SX,SY));ctx.fill();
    }
  }
  ctx.restore();
}

function blockedTarget(n,d){
  const b=special.get(`${n}:${d}`);
  if(b)return b.point;
  const [x,y]=M.nodes[n],[dx,dy]=vectors[d];
  return [x+dx*69*SX,y+dy*69*SY];
}

function coverUnvisitedPathTiles(){
  const visited=new Set(state.visited);
  const sw=66*SX,sh=66*SY;
  ctx.save();ctx.globalCompositeOperation='source-over';
  for(let n=0;n<M.nodes.length;n++){
    if(visited.has(n))continue;
    const [x,y]=M.nodes[n];
    ctx.drawImage(base,x-sw/2,y-sh/2,sw,sh,x-sw/2,y-sh/2,sw,sh);
  }
  ctx.restore();
}

function revealBlocked(x,y){
  // Version 6 behavior: reveal the obstruction without moving or making it walkable.
  ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';
  const blobs=[[0,0,43],[-25,-4,27],[24,5,29],[-6,-25,25],[8,25,27]];
  for(const [dx,dy,r] of blobs){
    ctx.beginPath();
    ctx.ellipse(x+dx*SX,y+dy*SY,r*SX,r*SY,0,0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}

function revealBlockedAttempts(){
  for(const key of state.blocked){
    const [rawNode,d]=String(key).split(':');
    const n=Number(rawNode);
    if(!Number.isInteger(n)||!M.nodes[n]||!vectors[d])continue;
    const [x,y]=blockedTarget(n,d);revealBlocked(x,y);
  }
}

function renderFog(){
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(base,0,0);
  for(const n of state.visited)if(M.nodes[n])reveal(...M.nodes[n]);
  revealArtwork(activeArtworkAreas());
  coverUnvisitedPathTiles();
  revealBlockedAttempts();
}

function place(el,x,y){el.style.left=`${x/W*100}%`;el.style.top=`${y/H*100}%`;}
function updateCounters(){
  $('movesValue').textContent=String(state.moves);
  $('encountersValue').textContent=`${state.seen.length} / 12`;
}
function render(pan=false){
  renderFog();
  place($('player'),...M.nodes[state.position]);
  targets.replaceChildren();
  const tw=62*SX,th=62*SY;
  for(const d of dirs){
    const n=adjacency[state.position][d];
    const p=n===undefined?blockedTarget(state.position,d):M.nodes[n];
    const b=document.createElement('button');
    b.type='button';b.className='target';b.dataset.dir=d;b.setAttribute('aria-label',`Explore ${d}`);
    b.style.width=`${tw/W*100}%`;b.style.height=`${th/H*100}%`;
    place(b,...p);b.onclick=()=>move(d);b.disabled=state.completed;targets.append(b);
  }
  for(const b of document.querySelectorAll('.control-hotspot[data-dir]'))b.disabled=state.completed;
  updateCounters();
  $('status').textContent=state.completed?'Letter delivered!':`Moves: ${state.moves}. Encounters: ${state.seen.length} of 12.`;
  if(pan&&zoom>1)center();
}

function center(){
  const [x,y]=M.nodes[state.position];
  viewport.scrollLeft=x/W*board.clientWidth-viewport.clientWidth/2;
  viewport.scrollTop=y/H*board.clientHeight-viewport.clientHeight/2;
}

function show(kind,id){
  if(kind==='encounter'){
    $('sceneType').textContent=`Discovery ${id} of 12`;
    $('sceneTitle').textContent=lines[id][0];
    $('sceneText').textContent=lines[id][1];
    $('sceneImage').src=`assets/encounters/encounter-${String(id).padStart(2,'0')}.png`;
    $('sceneImage').alt=lines[id][0];
    $('sceneImage').hidden=false;
  }else{
    showVictory();
    return;
  }
  $('continue').textContent='Continue';
  if(!dialog.open)dialog.showModal();
}

function move(d){
  if(!ready||dialog.open||storyOpen()||state.completed||!vectors[d])return;
  const n=adjacency[state.position][d];
  let encounter;
  if(n===undefined){
    const key=`${state.position}:${d}`;
    if(!state.blocked.includes(key))state.blocked.push(key);
    encounter=special.get(key)?.encounter;
    render();
    $('status').textContent=`Blocked. The obstruction has been revealed. Encounters: ${state.seen.length} of 12.`;
  }else{
    state.position=n;state.moves++;
    if(!state.visited.includes(n))state.visited.push(n);
    encounter=M.walk[n];
    render(true);
  }
  if(encounter&&!state.seen.includes(encounter)){
    state.seen.push(encounter);state.pending={kind:'encounter',id:encounter};save();show('encounter',encounter);updateCounters();
  }else if(state.position===M.finish){
    state.completed=true;state.pending={kind:'complete'};render();save();show('complete');
  }else save();
}

function closeScene(){dialog.close();state.pending=null;save();}
$('continue').onclick=closeScene;
dialog.addEventListener('cancel',e=>{e.preventDefault();closeScene();});
for(const b of document.querySelectorAll('.control-hotspot[data-dir]'))b.onclick=()=>move(b.dataset.dir);
document.addEventListener('keydown',e=>{
  const d={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];
  if(d&&!dialog.open&&!storyOpen()&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(!e.repeat)move(d);}
});

function setZoom(v){
  zoom=Math.max(1,Math.min(3,v));
  board.style.width=`${zoom*100}%`;
  $('minus').disabled=zoom===1;$('plus').disabled=zoom===3;
  if(zoom>1)center();else{viewport.scrollLeft=0;viewport.scrollTop=0;}
  $('status').textContent=`Map zoom ${Math.round(zoom*100)} percent. Moves: ${state.moves}. Encounters: ${state.seen.length} of 12.`;
}
$('minus').onclick=()=>setZoom(zoom-.5);
$('plus').onclick=()=>setZoom(zoom+.5);
$('reset').onclick=()=>{
  if(!confirm('Reset Day 22 progress on this browser?'))return;
  if(dialog.open)dialog.close();hideStory();state={...blank(),introSeen:true};save();render();setZoom(1);
};
$('back').onclick=goBack;

const storyPreloads=['assets/scene-1.webp','assets/scene-2.webp','assets/gideon-intro.webp','assets/scene-3.png','assets/victory.webp'].map(src=>{
  const im=new Image();im.src=src;return im.decode().catch(()=>{});
});
Promise.all([cloud.decode(),$('boardArt').decode(),$('interfaceArt').decode(),$('player').decode(),...storyPreloads]).then(()=>{
  buildFog();ready=true;render();setZoom(1);save();
  if(state.pending?.kind==='complete'||state.completed)showVictory();
  else if(state.pending?.kind==='encounter')show('encounter',state.pending.id);
  else if(!state.introSeen)startIntro();
}).catch(e=>{
  $('status').textContent='Unable to load Day 22 assets. Extract the entire ZIP before opening index.html.';
  console.error(e);
});
