
  // Preserve the original crossword data, clue text, keyboard controls, checking, hints and clearing.
  const DATA={"rows": 21, "cols": 27, "entries": [{"word": "HOTCHOCOLATE", "row": 13, "col": 3, "direction": "A", "index": 3, "number": 23, "clue": "A warm winter drink made with chocolate", "explore": false}, {"word": "MISTLETOE", "row": 6, "col": 10, "direction": "D", "index": 20, "number": 12, "clue": "A Christmas decoration hung above a doorway for a holiday kiss", "explore": false}, {"word": "PEPPERMINT", "row": 7, "col": 3, "direction": "A", "index": 24, "number": 13, "clue": "Which festive ingredient is circled on Mrs. Claus's shopping list?", "explore": true}, {"word": "NUTMEG", "row": 11, "col": 5, "direction": "D", "index": 10, "number": 20, "clue": "The fragrant spice commonly sprinkled on eggnog", "explore": false}, {"word": "EGGNOG", "row": 9, "col": 8, "direction": "D", "index": 11, "number": 18, "clue": "A festive drink traditionally made with milk, eggs, and spices", "explore": false}, {"word": "WHISK", "row": 12, "col": 3, "direction": "D", "index": 15, "number": 21, "clue": "A kitchen tool used to mix ingredients quickly", "explore": false}, {"word": "SNOWFLAKE", "row": 9, "col": 0, "direction": "A", "index": 25, "number": 17, "clue": "What is the secret word written at the bottom of the note beside the oven?", "explore": true}, {"word": "PIE", "row": 5, "col": 7, "direction": "D", "index": 19, "number": 9, "clue": "A sweet baked dessert with a crust and filling", "explore": false}, {"word": "YEAST", "row": 3, "col": 12, "direction": "D", "index": 7, "number": 6, "clue": "The ingredient that makes dough rise and become fluffy", "explore": false}, {"word": "HONEY", "row": 3, "col": 8, "direction": "A", "index": 4, "number": 5, "clue": "The sweet, sticky ingredient made by bees", "explore": false}, {"word": "ICING", "row": 6, "col": 1, "direction": "D", "index": 6, "number": 11, "clue": "A sugary coating drizzled over Christmas cookies", "explore": false}, {"word": "GINGERBREAD", "row": 5, "col": 14, "direction": "D", "index": 2, "number": 10, "clue": "The spicy Christmas biscuit often shaped like a little person", "explore": false}, {"word": "CRANBERRY", "row": 10, "col": 13, "direction": "A", "index": 13, "number": 19, "clue": "A tiny red fruit often used in Christmas sauces", "explore": false}, {"word": "SCARF", "row": 7, "col": 20, "direction": "D", "index": 16, "number": 14, "clue": "A warm, knitted item worn around the neck", "explore": false}, {"word": "WORKSHOP", "row": 0, "col": 5, "direction": "D", "index": 17, "number": 1, "clue": "The magical place where Santa's elves create toys for Christmas", "explore": false}, {"word": "CARAMEL", "row": 8, "col": 20, "direction": "A", "index": 14, "number": 16, "clue": "A sweet treat made by melting sugar until golden brown", "explore": false}, {"word": "ROLLINGPIN", "row": 1, "col": 4, "direction": "A", "index": 9, "number": 2, "clue": "A tool used to flatten cookie dough", "explore": false}, {"word": "MARSHMALLOW", "row": 1, "col": 26, "direction": "D", "index": 21, "number": 3, "clue": "A soft, fluffy confection often toasted over a fire", "explore": false}, {"word": "FLOUR", "row": 3, "col": 22, "direction": "A", "index": 18, "number": 7, "clue": "The white powder used as the base of most baking recipes", "explore": false}, {"word": "HOLLY", "row": 2, "col": 24, "direction": "D", "index": 5, "number": 4, "clue": "A festive plant with red berries and prickly leaves", "explore": false}, {"word": "CANDYCANE", "row": 12, "col": 12, "direction": "D", "index": 1, "number": 22, "clue": "A sweet Christmas treat shaped like a shepherd's staff", "explore": false}, {"word": "CUPCAKE", "row": 4, "col": 18, "direction": "D", "index": 12, "number": 8, "clue": "A small baked treat decorated with icing and sprinkles", "explore": false}, {"word": "CINNAMON", "row": 18, "col": 8, "direction": "A", "index": 23, "number": 24, "clue": "Which spice jar has a little golden snowflake on its label?", "explore": true}, {"word": "FRUITCAKE", "row": 20, "col": 4, "direction": "A", "index": 8, "number": 25, "clue": "A traditional Christmas dessert filled with dried fruit", "explore": false}, {"word": "VANILLA", "row": 8, "col": 16, "direction": "D", "index": 22, "number": 15, "clue": "According to Mrs. Claus's recipe book, what ingredient must be added last?", "explore": true}]};const entries=DATA.entries;const grid=document.getElementById('grid'),clueBox=document.getElementById('clues'),status=document.getElementById('status');grid.style.gridTemplateColumns=`repeat(${DATA.cols},20.9px)`;grid.style.gridTemplateRows=`repeat(${DATA.rows},20.9px)`;
const cells=new Map(),values={},members=new Map();let selected=null,active=null,checked=false;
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
  if(!input||!document.getElementById('kitchenExplore').hidden)return;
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
for(const d of ['A','D']){let h=document.createElement('h3');h.className='section';h.textContent=d==='A'?'Across':'Down';clueBox.append(h);for(const e of entries.filter(x=>x.direction===d).sort((a,b)=>a.number-b.number)){const div=document.createElement('div');div.className='clue';div.tabIndex=0;div.setAttribute('role','button');div.id=`clue-${e.index}`;div.innerHTML=`<strong>${e.number}.</strong> ${e.clue}${e.explore?' <span class="explore" role="button" tabindex="0" aria-label="Explore kitchen">🔎 EXPLORE</span>':''} <small>(${e.word.length})</small>`;div.addEventListener('click',()=>{choose(`${e.row},${e.col}`,false,e);if(touchKeyboard)focusMobileKeyboard(selected)});div.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();choose(`${e.row},${e.col}`,false,e)}});clueBox.append(div)}}
function choose(k,toggle=false,force=null){if(!members.has(k))return;let opts=members.get(k);if(force)active=force;else if(!active||!opts.includes(active))active=opts[0];else if(toggle&&opts.length>1)active=opts[(opts.indexOf(active)+1)%opts.length];selected=k;render();if(!touchKeyboard)cells.get(k).focus({preventScroll:true})}
function scrollSelectedClue(){
  if(!active)return;
  const clue=document.getElementById(`clue-${active.index}`);
  if(!clue)return;
  const panel=clueBox.getBoundingClientRect(),item=clue.getBoundingClientRect();
  const scale=panel.height/clueBox.clientHeight;
  clueBox.scrollTop+=(item.top-panel.top)/scale-(clueBox.clientHeight-clue.offsetHeight)/2;
}
function render(){for(const [k,el] of cells){if(!members.has(k))continue;el.className='cell';if(active&&members.get(k).includes(active))el.classList.add('active');if(k===selected)el.classList.add('selected');if(checked&&values[k]){let good=members.get(k).every(e=>{let i=e.direction==='A'?Number(k.split(',')[1])-e.col:Number(k.split(',')[0])-e.row;return values[k]===e.word[i]});el.classList.add(good?'right':'wrong')}if(k===selected)el.classList.add('selected');let old=el.querySelector('.letter');if(old)old.remove();if(values[k]){let s=document.createElement('span');s.className='letter';s.textContent=values[k];el.append(s)}}document.querySelectorAll('.clue').forEach(x=>x.classList.remove('on'));if(active){document.getElementById(`clue-${active.index}`).classList.add('on');document.getElementById('current').textContent=`Selected: ${active.number} ${active.direction==='A'?'Across':'Down'} — ${active.clue}`}}
function move(step){if(!active)return;let idx=active.direction==='A'?Number(selected.split(',')[1])-active.col:Number(selected.split(',')[0])-active.row;idx=Math.max(0,Math.min(active.word.length-1,idx+step));choose(`${active.row+(active.direction==='D'?idx:0)},${active.col+(active.direction==='A'?idx:0)}`,false,active)}
// Tab and Enter advance to the next clue (Across in number order, then Down).
const clueOrder=[...entries].sort((a,b)=>a.direction.localeCompare(b.direction)||a.number-b.number);
function nextClue(backwards=false){
  if(!clueOrder.length)return;
  const index=clueOrder.findIndex(item=>item.index===active?.index);
  const next=clueOrder[(index+(backwards?-1:1)+clueOrder.length)%clueOrder.length];
  choose(`${next.row},${next.col}`,false,next);
  document.getElementById(`clue-${next.index}`).scrollIntoView({block:'nearest',behavior:'smooth'});
}
function handleCrosswordKey(e){if(!selected||e.target.tagName==='BUTTON'||e.target.closest('.explore')||!document.getElementById('kitchenExplore').hidden)return;
if((e.key==='Tab'||e.key==='Enter') && (cells.get(selected)===document.activeElement||isMobileInput(document.activeElement))){e.preventDefault();nextClue(e.key==='Tab'&&e.shiftKey);return;}
if(/^[a-zA-Z]$/.test(e.key)){values[selected]=e.key.toUpperCase();checked=false;status.textContent='';document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));move(1);render();e.preventDefault()}else if(e.key==='Backspace'||e.key==='Delete'){if(values[selected])delete values[selected];else move(-1);checked=false;document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));render();e.preventDefault()}else if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){let [r,c]=selected.split(',').map(Number);if(e.key==='ArrowRight')c++;if(e.key==='ArrowLeft')c--;if(e.key==='ArrowDown')r++;if(e.key==='ArrowUp')r--;if(members.has(`${r},${c}`))choose(`${r},${c}`,false);e.preventDefault()}}
document.addEventListener('keydown',e=>{
  // Native text input handles mobile letters and backspace through input events.
  if(isMobileInput(e.target)&&(/^[a-zA-Z]$/.test(e.key)||e.key==='Backspace'))return;
  handleCrosswordKey(e);
});
document.getElementById('check').onclick=()=>{checked=true;let correct=entries.filter(e=>[...e.word].every((ch,i)=>values[`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`]===ch)).length;status.textContent=correct===25?'🎉 All 25 answers correct! The kitchen crossword is complete!':`${correct} of 25 answers correct.`;if(correct===25&&window.parent&&window.parent!==window){window.parent.postMessage({type:'north-pole-day-3-complete'},'*');}document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));for(const e of entries){const good=[...e.word].every((ch,i)=>values[`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`]===ch);document.getElementById(`clue-${e.index}`).classList.add(good?'correct':'incorrect')}render();if(correct<25){const bad=entries.find(e=>[...e.word].some((ch,i)=>values[`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`]!==ch));if(bad){const i=[...bad.word].findIndex((ch,i)=>values[`${bad.row+(bad.direction==='D'?i:0)},${bad.col+(bad.direction==='A'?i:0)}`]!==ch);choose(`${bad.row+(bad.direction==='D'?i:0)},${bad.col+(bad.direction==='A'?i:0)}`,false,bad);status.textContent+=` Ready to correct: ${bad.number} ${bad.direction==='A'?'Across':'Down'}. The highlighted square is ready for typing.`}}};document.getElementById('hint').onclick=()=>{if(!active){status.textContent='Select a clue first.';return}let i=[...active.word].findIndex((ch,i)=>values[`${active.row+(active.direction==='D'?i:0)},${active.col+(active.direction==='A'?i:0)}`]!==ch);if(i<0){status.textContent='This word is already correct!';return}let k=`${active.row+(active.direction==='D'?i:0)},${active.col+(active.direction==='A'?i:0)}`;values[k]=active.word[i];checked=false;document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));status.textContent=`Hint: one letter filled in for ${active.number} ${active.direction==='A'?'Across':'Down'}.`;render()};document.getElementById('clear').onclick=()=>{if(!confirm('Clear all crossword entries?'))return;for(const k in values)delete values[k];checked=false;document.querySelectorAll('.clue').forEach(x=>x.classList.remove('incorrect','correct'));status.textContent='Puzzle cleared.';render()};choose(`${entries[0].row},${entries[0].col}`,false,entries[0]);



function fitBoard(){
  const wrapper=document.getElementById('scaleBox');
  const stage=document.getElementById('stage');
  const view=document.documentElement.clientWidth;
  // Never shrink the crossword below its authored size: narrow displays can scroll.
  const scale=Math.max(1,Math.min(1.16,(view-24)/1536));
  wrapper.style.width=(1536*scale)+'px';
  wrapper.style.height=(1024*scale)+'px';
  stage.style.transform='scale('+scale+')';
}
window.addEventListener('resize',fitBoard,{passive:true});
fitBoard();

const explorer=document.getElementById('kitchenExplore');
let returnFocus=null;
function openExplore(el){returnFocus=el;if(isMobileInput(document.activeElement))document.activeElement.blur();document.querySelector('.viewport').inert=true;document.body.classList.add('exploring');explorer.hidden=false;if(!explorer.getAttribute('src'))explorer.src='day_03_kitchen_explore.html';explorer.focus();}
function closeExplore(){explorer.hidden=true;document.body.classList.remove('exploring');document.querySelector('.viewport').inert=false; if(returnFocus)returnFocus.focus({preventScroll:true});}
document.querySelectorAll('.explore').forEach(el=>{el.addEventListener('click',e=>{e.stopPropagation();openExplore(el)});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();openExplore(el)}})});
window.addEventListener('message',e=>{if(e.source===explorer.contentWindow&&e.data?.type==='day03-return-crossword')closeExplore()});
