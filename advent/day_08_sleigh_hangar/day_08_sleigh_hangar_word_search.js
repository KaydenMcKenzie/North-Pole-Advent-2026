
const DATA={"grid": ["HJLHWQRSONSREINDEERJ", "NBJMBVMUGRWKZBKMLYGC", "CYYNGMXRDLBXOBLOOTVJ", "JQXEGNSCUOZLEXQBPUSZ", "LRXISIKIISLFNUAVHCWR", "ANDBCLNYFDUPCFVUTMFF", "ZMQKLWLGYOGTHGILRATS", "JIJCONEEENFGAXJUOOKI", "ISRBCIVCBROENBIYNARL", "FTUBKLEHIEBXTPDBGLVA", "XLNLWRRIXTLRMIISEVBU", "ZENIOMGMSNSGESBSAOMU", "LTEZRLRNVACKNANTRLUU", "GORZKPEESLAJTIDYSTLI", "TESALNEYNLEZTGJFLOPL", "DTWRLDNUFSSCJZGEEHRV", "HFGDLEIWLGQULCKNIKAF", "CXRCUHOSIBRLCKYVGKGD", "FRYMRNPHZZJQDTHMHVUM", "WORKSHOPHLCGSHARNESS"], "paths": {"ENCHANTMENT": [72, 92, 112, 132, 152, 172, 192, 212, 232, 252, 272], "JINGLEBELLS": [294, 273, 252, 231, 210, 189, 168, 147, 126, 105, 84], "GINGERBREAD": [64, 85, 106, 127, 148, 169, 190, 211, 232, 253, 274], "CLOCKWORK": [104, 124, 144, 164, 184, 204, 224, 244, 264], "BLUEPRINT": [349, 328, 307, 286, 265, 244, 223, 202, 181], "SNOWFLAKE": [384, 365, 346, 327, 308, 289, 270, 251, 232], "FROSTBITE": [339, 318, 297, 276, 255, 234, 213, 192, 171], "EVERGREEN": [146, 166, 186, 206, 226, 246, 266, 286, 306], "STARLIGHT": [139, 138, 137, 136, 135, 134, 133, 132, 131], "MISTLETOE": [121, 141, 161, 181, 201, 221, 241, 261, 281], "NORTHPOLE": [176, 156, 136, 116, 96, 76, 56, 36, 16], "SUGARPLUM": [398, 378, 358, 338, 318, 298, 278, 258, 238], "WORKSHOP": [380, 381, 382, 383, 384, 385, 386, 387], "BLIZZARD": [183, 203, 223, 243, 263, 283, 303, 323], "REINDEER": [11, 12, 13, 14, 15, 16, 17, 18], "RUNNERS": [162, 182, 202, 222, 242, 262, 282], "HARNESS": [393, 394, 395, 396, 397, 398, 399], "TOOLBOX": [57, 56, 55, 54, 53, 52, 51], "LANTERN": [269, 249, 229, 209, 189, 169, 149], "RUDOLPH": [6, 27, 48, 69, 90, 111, 132], "CHIMNEY": [167, 187, 207, 227, 247, 267, 287], "SLEIGH": [276, 296, 316, 336, 356, 376], "AURORA": [94, 115, 136, 157, 178, 199], "TINSEL": [292, 273, 254, 235, 216, 197], "GEARS": [196, 216, 236, 256, 276]}, "words": ["SLEIGH", "RUNNERS", "HARNESS", "WORKSHOP", "CLOCKWORK", "TOOLBOX", "BLUEPRINT", "GEARS", "LANTERN", "ENCHANTMENT", "SNOWFLAKE", "AURORA", "FROSTBITE", "EVERGREEN", "TINSEL", "STARLIGHT", "BLIZZARD", "RUDOLPH", "REINDEER", "JINGLEBELLS", "MISTLETOE", "GINGERBREAD", "CHIMNEY", "NORTHPOLE", "SUGARPLUM"]};
const N=20,board=document.getElementById('board'),highlights=document.getElementById('highlights'),wordLines=document.getElementById('wordLines'),progress=document.getElementById('progress'),message=document.getElementById('message');
const found=new Set(),foundOrder=[],cells=[];
let start=null,current=[],pointerId=null,hintTimer=null,hintCell=null;
const svgNS='http://www.w3.org/2000/svg';
// Day 8: keep discovery order so the original alternating red/green markings restore exactly.
const savedProgress=window.NorthPoleProgress;
const params=new URLSearchParams(window.location.search);
const bridged=window.parent!==window&&window.location.protocol==='file:'&&params.get('bridge')==='1';
function readProgress(){
 if(bridged){try{return JSON.parse(params.get('state'));}catch(_){return null;}}
 return savedProgress?.load(8)??null;
}
function saveProgress(){
 const snapshot={foundOrder:[...foundOrder],finished:found.size===DATA.words.length};
 if(bridged)window.parent.postMessage({type:'north-pole-day-8-progress',state:snapshot},'*');
 else savedProgress?.save(8,snapshot,{completed:snapshot.finished});
}
function build(){
 DATA.grid.join('').split('').forEach((letter,index)=>{
  const cell=document.createElement('button');cell.type='button';cell.className='cell';cell.textContent=letter;cell.dataset.index=index;cell.tabIndex=-1;
  cell.setAttribute('role','gridcell');cell.setAttribute('aria-label',`Row ${Math.floor(index/N)+1}, column ${index%N+1}, letter ${letter}`);
  board.appendChild(cell);cells.push(cell);
 });update();
}
function line(a,b){
 if(a==null||b==null)return[];
 const r1=Math.floor(a/N),c1=a%N,r2=Math.floor(b/N),c2=b%N,dr=r2-r1,dc=c2-c1;
 if(!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return[];
 const steps=Math.max(Math.abs(dr),Math.abs(dc)),sr=Math.sign(dr),sc=Math.sign(dc);
 return Array.from({length:steps+1},(_,k)=>(r1+k*sr)*N+c1+k*sc);
}
function atPointer(e){
 const el=document.elementFromPoint(e.clientX,e.clientY),cell=el?.closest('.cell');
 return cell&&board.contains(cell)?Number(cell.dataset.index):null;
}
function clearDrag(){cells.forEach(c=>c.classList.remove('dragging'));current=[]}
function draw(path){clearDrag();current=path;path.forEach(i=>cells[i].classList.add('dragging'))}
function same(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i])}
function drawStroke(parent,x1,y1,x2,y2,color,width,opacity,word){
 const el=document.createElementNS(svgNS,'line');
 for(const [k,v] of Object.entries({x1,y1,x2,y2,stroke:color,'stroke-width':width,'stroke-linecap':'round',opacity,'data-word':word,'data-color':color==='#c82e3c'?'red':'green'}))el.setAttribute(k,v);
 parent.appendChild(el);
}
const bankColumns=[
 ['SLEIGH','RUNNERS','HARNESS','WORKSHOP','CLOCKWORK'],
 ['TOOLBOX','BLUEPRINT','GEARS','LANTERN','RUDOLPH'],
 ['CHIMNEY','SUGARPLUM','BLIZZARD','FROSTBITE','EVERGREEN'],
 ['SNOWFLAKE','MISTLETOE','STARLIGHT','NORTHPOLE','AURORA'],
 ['TINSEL','JINGLEBELLS','GINGERBREAD','ENCHANTMENT','REINDEER']
];
const bankLeft=[238,399,549,712,860],bankY=[913,944,974,1004,1033];
function renderHighlights(){
 highlights.replaceChildren();wordLines.replaceChildren();
 foundOrder.forEach((word,j)=>{
  const path=DATA.paths[word],a=path[0],b=path[path.length-1],color=j%2===0?'#c82e3c':'#2b943d';
  drawStroke(highlights,a%N+.5,Math.floor(a/N)+.5,b%N+.5,Math.floor(b/N)+.5,color,.79,.62,word);
  let col=-1,row=-1;
  for(let k=0;k<bankColumns.length;k++){const t=bankColumns[k].indexOf(word);if(t>=0){col=k;row=t;break}}
  if(col>=0)drawStroke(wordLines,bankLeft[col],bankY[row],bankLeft[col]+Math.min(125,word.length*10.4),bankY[row],color,3,.84,word);
 });
}
function update(){
 progress.textContent=`${found.size} of ${DATA.words.length} found`;
 document.getElementById('foundWords').textContent=foundOrder.join(', ');
 renderHighlights();
 saveProgress();
 if(found.size===DATA.words.length){message.textContent='All 25 words found! The Sleigh Hangar plans are back in order!';if(window.parent!==window)window.parent.postMessage({type:'north-pole-day-8-complete'},'*');}
}
board.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 const i=atPointer(e);if(i===null)return;
 e.preventDefault();start=i;pointerId=e.pointerId;board.setPointerCapture(e.pointerId);draw([i]);
});
board.addEventListener('pointermove',e=>{
 if(start===null||e.pointerId!==pointerId)return;
 const i=atPointer(e);if(i!==null){const path=line(start,i);if(path.length)draw(path)}
});
function finish(e){
 if(start===null||e.pointerId!==pointerId)return;
 const end=atPointer(e);if(end!==null){const path=line(start,end);if(path.length)draw(path)}
 const match=DATA.words.find(w=>!found.has(w)&&(same(DATA.paths[w],current)||same([...DATA.paths[w]].reverse(),current)));
 if(match){found.add(match);foundOrder.push(match);message.textContent=`${match} found!`;update()}
 else if(current.length>1){message.textContent='Not quite. Try another straight-line selection.'}
 clearDrag();start=null;pointerId=null;
}
board.addEventListener('pointerup',finish);
board.addEventListener('pointercancel',()=>{clearDrag();start=null;pointerId=null});
function clearHint(){if(hintTimer)clearTimeout(hintTimer);hintTimer=null;if(hintCell!==null)cells[hintCell].classList.remove('hint');hintCell=null}
document.getElementById('hint').addEventListener('click',()=>{
 clearHint();const remaining=DATA.words.filter(w=>!found.has(w));if(!remaining.length)return;
 const word=remaining[0];hintCell=DATA.paths[word][0];cells[hintCell].classList.add('hint');
 message.textContent=`Look for ${word} near the highlighted starting square.`;
 hintTimer=setTimeout(clearHint,5000);
});
document.getElementById('clear').addEventListener('click',()=>{
 clearDrag();clearHint();start=null;pointerId=null;message.textContent='Selection cleared. Found words remain marked.';
});
document.getElementById('reset').addEventListener('click',()=>{
 found.clear();foundOrder.length=0;clearDrag();clearHint();start=null;pointerId=null;
 update();message.textContent='Puzzle reset. Find all 25 words!';
});
const saved=readProgress();
if(Array.isArray(saved?.foundOrder)){
 for(const word of saved.foundOrder){
  if(DATA.words.includes(word)&&!found.has(word)){found.add(word);foundOrder.push(word);}
 }
}
build();
