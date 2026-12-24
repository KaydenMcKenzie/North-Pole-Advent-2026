function load(){try{return JSON.parse(localStorage.getItem("day24-crossword")||"{}")}catch{return {}}} function save(){try{localStorage.setItem("day24-crossword",JSON.stringify(values))}catch{}}

  // Preserve the original crossword data, clue text, keyboard controls, checking, hints and clearing.
  const DATA={"rows": 29, "cols": 32, "entries": [{"word": "SCROOGE", "row": 0, "col": 12, "direction": "D", "index": 0, "number": 1, "clue": "The miser visited by three Christmas spirits.", "explore": false}, {"word": "CRACKER", "row": 1, "col": 12, "direction": "A", "index": 1, "number": 2, "clue": "The Christmas dinner novelty that contains a terrible joke and a paper crown.", "explore": false}, {"word": "CLARENCE", "row": 1, "col": 15, "direction": "D", "index": 2, "number": 3, "clue": "The name of the angel in It's a Wonderful Life.", "explore": false}, {"word": "CANDYCANE", "row": 2, "col": 4, "direction": "D", "index": 3, "number": 4, "clue": "The striped Christmas sweet shaped like a shepherd's crook.", "explore": false}, {"word": "COAL", "row": 3, "col": 2, "direction": "A", "index": 4, "number": 5, "clue": "The substance traditionally left for children on the naughty list.", "explore": false}, {"word": "SANTAPAUSE", "row": 4, "col": 0, "direction": "D", "index": 5, "number": 6, "clue": "What you might call Santa when he stops moving.", "explore": false}, {"word": "RUDOLPH", "row": 4, "col": 7, "direction": "D", "index": 6, "number": 7, "clue": "Santa's most famous red-nosed reindeer.", "explore": false}, {"word": "POLAREXPRESS", "row": 4, "col": 11, "direction": "A", "index": 7, "number": 8, "clue": "The magical train that takes children to the North Pole.", "explore": false}, {"word": "SNOW", "row": 4, "col": 22, "direction": "D", "index": 8, "number": 9, "clue": "The kind of weather Bing Crosby dreams of at Christmas.", "explore": false}, {"word": "EGGNOG", "row": 6, "col": 12, "direction": "A", "index": 9, "number": 10, "clue": "A creamy festive drink traditionally sprinkled with nutmeg.", "explore": false}, {"word": "GINGERBREAD", "row": 6, "col": 13, "direction": "D", "index": 10, "number": 11, "clue": "The edible building material used to construct a delicious little house.", "explore": false}, {"word": "STAR", "row": 6, "col": 19, "direction": "D", "index": 11, "number": 12, "clue": "The festive decoration traditionally placed at the very top of a Christmas tree, representing the Star of Bethlehem.", "explore": false}, {"word": "CHIMNEY", "row": 6, "col": 30, "direction": "D", "index": 12, "number": 13, "clue": "Santa's preferred entrance into a house.", "explore": false}, {"word": "WHAM", "row": 8, "col": 2, "direction": "A", "index": 13, "number": 14, "clue": "The musical duo behind the 1984 Christmas hit Last Christmas.", "explore": false}, {"word": "POINSETTIA", "row": 8, "col": 10, "direction": "A", "index": 14, "number": 15, "clue": "The festive plant famous for its bright red leaves.", "explore": false}, {"word": "TURTLEDOVES", "row": 8, "col": 17, "direction": "D", "index": 15, "number": 16, "clue": "The birds given on the second day of Christmas.", "explore": false}, {"word": "WREATH", "row": 10, "col": 2, "direction": "A", "index": 16, "number": 17, "clue": "A circular decoration traditionally hung on the front door.", "explore": false}, {"word": "WHOVILLE", "row": 10, "col": 2, "direction": "D", "index": 17, "number": 17, "clue": "The town whose Christmas celebrations the Grinch tries to steal.", "explore": false}, {"word": "TINSEL", "row": 10, "col": 6, "direction": "D", "index": 18, "number": 18, "clue": "The sparkly strands that somehow end up everywhere except on the tree.", "explore": false}, {"word": "BOXINGDAY", "row": 10, "col": 9, "direction": "D", "index": 19, "number": 19, "clue": "The day after Christmas.", "explore": false}, {"word": "FROSTY", "row": 10, "col": 15, "direction": "D", "index": 20, "number": 20, "clue": "The snowman brought to life by an old silk hat.", "explore": false}, {"word": "YULELOG", "row": 10, "col": 23, "direction": "D", "index": 21, "number": 21, "clue": "A traditional French Christmas dessert shaped like a piece of firewood.", "explore": false}, {"word": "GRISWOLD", "row": 10, "col": 26, "direction": "D", "index": 22, "number": 22, "clue": "The surname of the family in National Lampoon's Christmas Vacation.", "explore": false}, {"word": "DONNER", "row": 11, "col": 8, "direction": "A", "index": 23, "number": 23, "clue": "The reindeer whose name means thunder in German.", "explore": false}, {"word": "NUTCRACKER", "row": 11, "col": 22, "direction": "A", "index": 24, "number": 24, "clue": "The ballet featuring the Sugar Plum Fairy.", "explore": false}, {"word": "CHARLIEBROWN", "row": 11, "col": 28, "direction": "D", "index": 25, "number": 25, "clue": "The character who chooses a rather pathetic little Christmas tree.", "explore": false}, {"word": "STOCKING", "row": 12, "col": 0, "direction": "A", "index": 26, "number": 26, "clue": "Something hung by the fireplace in hopes of receiving goodies.", "explore": false}, {"word": "ELVES", "row": 12, "col": 20, "direction": "D", "index": 27, "number": 27, "clue": "Santa's little helpers who probably deserve overtime pay.", "explore": false}, {"word": "FROSTEDFLAKES", "row": 13, "col": 12, "direction": "A", "index": 28, "number": 28, "clue": "What snowmen supposedly eat for breakfast.", "explore": false}, {"word": "KEVIN", "row": 14, "col": 5, "direction": "A", "index": 29, "number": 29, "clue": "The little boy accidentally left behind when his family flies to Paris.", "explore": false}, {"word": "DRUM", "row": 14, "col": 11, "direction": "D", "index": 30, "number": 30, "clue": "The instrument played by a little boy for the newborn King.", "explore": false}, {"word": "HOLLY", "row": 15, "col": 0, "direction": "A", "index": 31, "number": 31, "clue": "The halls are traditionally decked with boughs of this.", "explore": false}, {"word": "GERMANY", "row": 15, "col": 9, "direction": "A", "index": 32, "number": 32, "clue": "The country credited with popularizing the modern Christmas tree tradition.", "explore": false}, {"word": "YELLOW", "row": 15, "col": 19, "direction": "A", "index": 33, "number": 33, "clue": "The colour of snow you should definitely never eat.", "explore": false}, {"word": "FRUITCAKE", "row": 17, "col": 6, "direction": "D", "index": 34, "number": 34, "clue": "The traditional Christmas cake that seems capable of surviving several generations.", "explore": false}, {"word": "BLUE", "row": 17, "col": 14, "direction": "A", "index": 35, "number": 35, "clue": "The colour of Elvis Presley's Christmas.", "explore": false}, {"word": "BB", "row": 17, "col": 14, "direction": "D", "index": 36, "number": 35, "clue": "Ralphie's unusual Christmas wish in A Christmas Story: a Red Ryder ___ gun.", "explore": false}, {"word": "FRANKINCENSE", "row": 17, "col": 19, "direction": "D", "index": 37, "number": 36, "clue": "One of the three gifts brought by the Wise Men, besides gold and myrrh.", "explore": false}, {"word": "TURKEY", "row": 18, "col": 4, "direction": "A", "index": 38, "number": 37, "clue": "The traditional bird served at many Christmas dinners.", "explore": false}, {"word": "SYRUP", "row": 18, "col": 17, "direction": "A", "index": 39, "number": 38, "clue": "Buddy's favourite food group that he pours over spaghetti.", "explore": false}, {"word": "JINGLEBELLS", "row": 20, "col": 5, "direction": "A", "index": 40, "number": 39, "clue": "The famous bells that ring during a one-horse open sleigh ride.", "explore": false}, {"word": "GRANDMA", "row": 20, "col": 8, "direction": "D", "index": 41, "number": 40, "clue": "The relative who has an unfortunate encounter with a reindeer.", "explore": false}, {"word": "CRANBERRIES", "row": 22, "col": 6, "direction": "A", "index": 42, "number": 41, "clue": "The tart red berries often served alongside Christmas dinner.", "explore": false}, {"word": "SILENT", "row": 22, "col": 16, "direction": "D", "index": 43, "number": 42, "clue": "The kind of night described in a traditional carol about Bethlehem.", "explore": false}, {"word": "MISTLETOE", "row": 25, "col": 8, "direction": "A", "index": 44, "number": 43, "clue": "The festive greenery underneath which Mommy was caught kissing Santa Claus.", "explore": false}]};const entries=DATA.entries;const grid=document.getElementById('grid'),clueBox=document.getElementById('clues'),status=document.getElementById('status');grid.style.gridTemplateColumns=`repeat(${DATA.cols},var(--cell))`;grid.style.gridTemplateRows=`repeat(${DATA.rows},var(--cell))`;
const cells=new Map(),values=load(),members=new Map();let selected=null,active=null,checked=false;
// Touch devices: each playable square contains a genuine, directly tappable text input.
// Keep its native focus during automatic advancement; the original render draws the letters.
const touchKeyboard=navigator.maxTouchPoints>0||window.matchMedia('(any-pointer: coarse)').matches;
const mobileInputs=new Map();
const inputSeed='\u200B';
function resetMobileInput(input){
  input.value=inputSeed;
  input.setSelectionRange(inputSeed.length,inputSeed.length);
}
function isMobileInput(el){return !!el&&el.classList.contains('crossword-touch-input');}
function focusMobileKeyboard(k){
  const input=mobileInputs.get(k);
  if(!input)return;
  input.focus({preventScroll:true});
  resetMobileInput(input);
}
function attachMobileInput(el,k,r,c){
  const input=document.createElement('input');
  input.type='text';
  input.className='crossword-touch-input';
  input.inputMode='text';
  input.autocomplete='off';
  input.setAttribute('autocorrect','off');
  input.setAttribute('autocapitalize','characters');
  input.setAttribute('aria-label',`Row ${r+1} column ${c+1}: type crossword letters`);
  input.spellcheck=false;
  input.tabIndex=-1;
  // The field covers the square and receives the actual user tap. Its box is not hidden,
  // but its text is transparent so the existing letter and number artwork stays visible.
  Object.assign(input.style,{position:'absolute',inset:'0',width:'100%',height:'100%',minWidth:'0',margin:'0',fontSize:'16px',color:'transparent',webkitTextFillColor:'transparent',background:'transparent',border:'0',borderRadius:'0',padding:'0',outline:'none',boxShadow:'none',caretColor:'transparent',zIndex:'3',appearance:'none',webkitAppearance:'none',touchAction:'manipulation',opacity:'1'});
  el.removeAttribute('role');
  el.removeAttribute('aria-label');
  el.tabIndex=-1;
  mobileInputs.set(k,input);
  el.append(input);
  resetMobileInput(input);
  // Do not focus a different field during auto-advance; this keeps the native keyboard open.
  function consumeMobileInput(event){
    if(event.isComposing)return;
    const text=input.value.replace(/\u200B/g,'');
    if((event.inputType||'').startsWith('delete')||input.value===''){
      handleCrosswordKey({key:'Backspace',target:input,preventDefault(){}});
    }else{
      for(const letter of text){
        if(/^[a-zA-Z]$/.test(letter))handleCrosswordKey({key:letter,target:input,preventDefault(){}});
      }
    }
    resetMobileInput(input);
  }
  input.addEventListener('input',consumeMobileInput);
  input.addEventListener('compositionend',consumeMobileInput);
  // Focus can also occur through assistive technology, without a click.
  input.addEventListener('focus',()=>{resetMobileInput(input);});
}

for(const e of entries){for(let i=0;i<e.word.length;i++){let r=e.row+(e.direction==='D'?i:0),c=e.col+(e.direction==='A'?i:0),k=`${r},${c}`;if(!members.has(k))members.set(k,[]);members.get(k).push(e);}}
const numbers=new Map(entries.map(e=>[`${e.row},${e.col}`,e.number]));for(let r=0;r<DATA.rows;r++)for(let c=0;c<DATA.cols;c++){const k=`${r},${c}`,el=document.createElement('div');el.className='cell'+(members.has(k)?'':' empty');if(members.has(k)){el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',`Row ${r+1} column ${c+1}`);if(numbers.has(k)){const n=document.createElement('span');n.className='num';n.textContent=numbers.get(k);el.append(n)}if(touchKeyboard)attachMobileInput(el,k,r,c);el.addEventListener('click',()=>{choose(k,true);scrollSelectedClue();if(touchKeyboard)focusMobileKeyboard(k)});el.addEventListener('focus',()=>{if(!selected)choose(k,false)});}grid.append(el);cells.set(k,el)}
for(const d of ['A','D']){let h=document.createElement('h3');h.className='section';h.textContent=d==='A'?'Across':'Down';clueBox.append(h);for(const e of entries.filter(x=>x.direction===d).sort((a,b)=>a.number-b.number)){const div=document.createElement('div');div.className='clue';div.tabIndex=0;div.setAttribute('role','button');div.id=`clue-${e.index}`;div.innerHTML=`<strong>${e.number}.</strong> ${e.clue}${e.explore?' <span class="explore" role="button" tabindex="0" aria-label="Explore kitchen">🔎 EXPLORE</span>':''} <small>(${e.word.length})</small>`;div.addEventListener('click',()=>{choose(`${e.row},${e.col}`,false,e);if(touchKeyboard)focusMobileKeyboard(selected)});div.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();nextClue();ev.stopPropagation()}});clueBox.append(div)}}
let lastClue=null;
function choose(k,toggle=false,force=null){if(!members.has(k))return;let opts=members.get(k);if(force)active=force;else if(!active||!opts.includes(active))active=opts[0];else if(toggle&&opts.length>1)active=opts[(opts.indexOf(active)+1)%opts.length];const changed=lastClue!==active;lastClue=active;selected=k;render();if(!touchKeyboard)cells.get(k).focus({preventScroll:true});revealWithin(grid.parentElement,cells.get(k));if(changed)scrollSelectedClue()}
function revealWithin(panel,item){
 const p=panel.getBoundingClientRect(), q=item.getBoundingClientRect();
 const left=p.left+panel.clientLeft, top=p.top+panel.clientTop;
 const dx=q.left<left?q.left-left:q.right>left+panel.clientWidth?q.right-left-panel.clientWidth:0;
 const dy=q.top<top?q.top-top:q.bottom>top+panel.clientHeight?q.bottom-top-panel.clientHeight:0;
 if(dx||dy)panel.scrollTo({left:panel.scrollLeft+dx,top:panel.scrollTop+dy,behavior:'instant'});
}
function scrollSelectedClue(){if(active)revealWithin(clueBox,document.getElementById(`clue-${active.index}`));}
function wordKeys(e){return Array.from(e.word,(_,i)=>`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`);}
function render(){save();status.textContent=`${entries.filter(e=>wordKeys(e).every((k,i)=>values[k]===e.word[i])).length} of 45 correct`; for(const [k,el] of cells){if(!members.has(k))continue;el.className='cell';if(active&&members.get(k).includes(active))el.classList.add('active');if(k===selected)el.classList.add('selected');if(checked&&values[k]){let good=members.get(k).every(e=>{let i=e.direction==='A'?Number(k.split(',')[1])-e.col:Number(k.split(',')[0])-e.row;return values[k]===e.word[i]});el.classList.add(good?'right':'wrong')}if(k===selected)el.classList.add('selected');let old=el.querySelector('.letter');if(old)old.remove();if(values[k]){let s=document.createElement('span');s.className='letter';s.textContent=values[k];el.append(s)}}document.querySelectorAll('.clue').forEach(x=>x.classList.remove('on'));if(active){document.getElementById(`clue-${active.index}`).classList.add('on');document.getElementById('current').textContent=`Selected: ${active.number} ${active.direction==='A'?'Across':'Down'} — ${active.clue}`}}
function move(step){if(!active)return;let idx=active.direction==='A'?Number(selected.split(',')[1])-active.col:Number(selected.split(',')[0])-active.row;idx=Math.max(0,Math.min(active.word.length-1,idx+step));choose(`${active.row+(active.direction==='D'?idx:0)},${active.col+(active.direction==='A'?idx:0)}`,false,active)}
// Tab and Enter advance to the next clue (Across in number order, then Down).
const clueOrder=[...entries].sort((a,b)=>a.direction.localeCompare(b.direction)||a.number-b.number);
function nextClue(backwards=false){
 const index=clueOrder.indexOf(active), step=backwards?-1:1;
 for(let n=1;n<clueOrder.length;n++){
  const next=clueOrder[(index+step*n+clueOrder.length)%clueOrder.length];
  const keys=wordKeys(next);
  if(keys.every(k=>values[k]))continue;
  choose(keys[0],false,next);return true;
 }
 return false;
}
function handleCrosswordKey(e){if(!selected||e.target.closest('.explore'))return;if(e.target.tagName==='BUTTON'&&e.key!=='Tab'&&e.key!=='Enter')return;
if((e.key==='Tab'||e.key==='Enter')){e.preventDefault();nextClue(e.key==='Tab'&&e.shiftKey);return;}
if(/^[a-zA-Z]$/.test(e.key)){values[selected]=e.key.toUpperCase();checked=false;status.textContent='';document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));const keys=wordKeys(active),i=keys.indexOf(selected);if(i<keys.length-1){choose(keys[i+1],false,active);}else if(keys.every(k=>values[k])){nextClue();}else{choose(keys.find(k=>!values[k]),false,active);}render();e.preventDefault()}else if(e.key==='Backspace'||e.key==='Delete'){if(values[selected])delete values[selected];else move(-1);checked=false;document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));render();e.preventDefault()}else if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){let [r,c]=selected.split(',').map(Number);if(e.key==='ArrowRight')c++;if(e.key==='ArrowLeft')c--;if(e.key==='ArrowDown')r++;if(e.key==='ArrowUp')r--;if(members.has(`${r},${c}`))choose(`${r},${c}`,false);e.preventDefault()}}
document.addEventListener('keydown',e=>{
  // Native text input handles mobile letters and backspace through input events.
  if(isMobileInput(e.target)&&(/^[a-zA-Z]$/.test(e.key)||e.key==='Backspace'))return;
  handleCrosswordKey(e);
});
document.getElementById('check').onclick=()=>{checked=true;let correct=entries.filter(e=>[...e.word].every((ch,i)=>values[`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`]===ch)).length;status.textContent=correct===45?'🎉 All 45 answers correct! The Gazette crossword is complete!':`${correct} of 45 answers correct.`;if(correct===45){setTimeout(()=>parent.postMessage({type:'north-pole-day-24-complete'},'*'),600);}document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));for(const e of entries){const good=[...e.word].every((ch,i)=>values[`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`]===ch);document.getElementById(`clue-${e.index}`).classList.add(good?'correct':'incorrect')}render();if(correct<45){const bad=entries.find(e=>[...e.word].some((ch,i)=>values[`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`]!==ch));if(bad){const i=[...bad.word].findIndex((ch,i)=>values[`${bad.row+(bad.direction==='D'?i:0)},${bad.col+(bad.direction==='A'?i:0)}`]!==ch);choose(`${bad.row+(bad.direction==='D'?i:0)},${bad.col+(bad.direction==='A'?i:0)}`,false,bad);status.textContent=`${correct} of 45 correct`}}};document.getElementById('hint').onclick=()=>{if(!active){status.textContent='Select a clue first.';return}let i=[...active.word].findIndex((ch,i)=>values[`${active.row+(active.direction==='D'?i:0)},${active.col+(active.direction==='A'?i:0)}`]!==ch);if(i<0){status.textContent='This word is already correct!';return}let k=`${active.row+(active.direction==='D'?i:0)},${active.col+(active.direction==='A'?i:0)}`;values[k]=active.word[i];checked=false;document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));status.textContent=`Hint: one letter filled in for ${active.number} ${active.direction==='A'?'Across':'Down'}.`;render()};document.getElementById('clear').onclick=()=>{if(!confirm('Clear all crossword entries?'))return;for(const k in values)delete values[k];checked=false;document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));status.textContent='Puzzle cleared.';render()};choose(`${entries[0].row},${entries[0].col}`,false,entries[0]);




 document.addEventListener("wheel",e=>{if(e.ctrlKey){e.preventDefault();let n=parseFloat(getComputedStyle(grid).getPropertyValue("--cell"));grid.style.setProperty("--cell",Math.max(30,Math.min(76,n+(e.deltaY<0?4:-4)))+"px");}},{passive:false});