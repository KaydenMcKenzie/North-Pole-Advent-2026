
(()=>{
const HOLD_MS=2400,FADE_MS=850;
const s1=document.getElementById('scene1'),s2=document.getElementById('scene2'),game=document.getElementById('game');
const play=document.getElementById('letsPlayHotspot'),status=document.getElementById('status');
const phraseArea=document.getElementById('phraseArea'),phraseWords=document.getElementById('phraseWords'),keyboard=document.getElementById('keyboard');
const hint=document.getElementById('hintHotspot'),resultPanel=document.getElementById('resultPanel'),resultTitle=document.getElementById('resultTitle'),resultText=document.getElementById('resultText'),nextPuzzle=document.getElementById('nextPuzzle');

function transition(from,to){if(!from||!to||from===to)return;to.classList.add('active');to.style.zIndex='2';from.classList.add('leaving');from.style.zIndex='3';requestAnimationFrame(()=>{from.classList.remove('active');setTimeout(()=>{from.classList.remove('leaving');from.style.zIndex='';to.style.zIndex=''},FADE_MS+60)})}
const embedded=window.parent!==window;
if(embedded){s1.classList.remove('active');game.classList.add('active')}else setTimeout(()=>transition(s1,s2),HOLD_MS);
play.addEventListener('click',()=>transition(s2,game));

const PHRASES=[
 "Walking in a Winter Wonderland",
 "Have Yourself a Merry Little Christmas",
 "All I Want for Christmas is You",
 "There's No Place Like Home for the Holidays",
 "Santa Claus is Coming to Town",
 "Meet Me Under the Mistletoe",
 "Dashing Through the Snow",
 "It's the Most Wonderful Time of the Year",
 "May Your Days Be Merry and Bright",
 "Christmas Magic is in the Air",
 "Naughty or Nice",
 "Tis the Season to Be Jolly",
 "Rockin' Around the Christmas Tree",
 "Merry Christmas to All and to All a Good Night",
 "Believe in the Magic of Christmas"
];
const ORDER=[
 {sel:'.hat',rot:-12,dx:-34,dy:610},
 {sel:'.brow-left',rot:-6,dx:-18,dy:560},
 {sel:'.brow-right',rot:6,dx:18,dy:565},
 {sel:'.eye-left',rot:-3,dx:-26,dy:575},
 {sel:'.eye-right',rot:3,dx:24,dy:580},
 {sel:'.nose',rot:8,dx:34,dy:590},
 {sel:'.head',rot:10,dx:38,dy:520},
 {sel:'.scarf',rot:-10,dx:-30,dy:470},
 {sel:'.arm-left',rot:-14,dx:65,dy:430},
 {sel:'.arm-right',rot:14,dx:-62,dy:430},
 {sel:'.torso',rot:6,dx:24,dy:390},
 {sel:'.bottom',rot:4,dx:12,dy:350}
];
const KEY_LAYOUT=[
 ['A',37.560,64.506,4.605,7.226],['B',43.122,64.081,4.605,7.758],['C',48.744,63.974,4.844,7.864],['D',54.366,63.974,4.844,7.864],['E',59.988,64.081,4.844,7.758],['F',65.610,64.081,4.844,7.545],['G',71.172,63.974,4.904,7.758],['H',76.555,63.974,5.084,7.758],['I',82.237,63.974,5.144,7.864],['J',88.098,63.974,4.844,7.758],
 ['K',36.603,73.220,5.263,7.864],['L',42.404,73.220,5.144,7.545],['M',48.385,73.326,4.785,7.651],['N',54.187,73.220,4.964,7.758],['O',59.988,73.220,4.964,7.758],['P',65.730,73.326,4.964,7.651],['Q',71.471,73.220,4.964,7.758],['R',76.974,73.220,5.203,7.758],['S',83.014,73.220,4.904,7.758],['T',88.816,73.220,5.144,7.758],
 ['U',45.813,82.678,5.323,7.864],['V',51.794,82.678,5.203,7.864],['W',57.656,82.784,5.323,7.758],['X',63.577,82.678,5.323,7.864],['Y',69.737,83.103,4.844,7.439],['Z',75.748,82.784,4.665,7.226]
];

let queue=[],current='',guessed=new Set(),wrong=0,roundActive=false,completed=0;
const buttons=new Map();

function shuffle(arr){const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function refillQueue(){queue=shuffle(PHRASES)}
function resetFrosty(){wrong=0;ORDER.forEach(step=>{const el=document.querySelector(step.sel);el.classList.remove('falling');el.style.removeProperty('--rot');el.style.removeProperty('--dx');el.style.removeProperty('--dy');void el.offsetWidth})}
function setPhraseSizing(){const letters=(current.match(/[A-Za-z]/g)||[]).length;phraseArea.classList.toggle('compact',letters>28&&letters<=37);phraseArea.classList.toggle('tiny',letters>37)}
function buildPhrase(){phraseWords.textContent='';setPhraseSizing();for(const rawWord of current.split(' ')){const word=document.createElement('span');word.className='word';for(const ch of rawWord){const slot=document.createElement('span');if(/[A-Za-z]/.test(ch)){slot.className='slot';slot.dataset.letter=ch.toUpperCase();slot.textContent=guessed.has(ch.toUpperCase())?ch.toUpperCase():''}else{slot.className='slot punct';slot.textContent=ch}word.appendChild(slot)}phraseWords.appendChild(word)}}
function resetButtons(){buttons.forEach(b=>{b.classList.remove('used','correct','wrong');b.disabled=false})}
function startRound(){if(queue.length===0){refillQueue();completed=0}current=queue.pop();guessed=new Set();resetFrosty();resetButtons();hint.classList.remove('used');hint.disabled=false;resultPanel.classList.remove('show');roundActive=true;buildPhrase();status.textContent='New Holiday Hangman puzzle ready.'}
function uniqueLetters(){return [...new Set((current.toUpperCase().match(/[A-Z]/g)||[]))]}
function solved(){return uniqueLetters().every(l=>guessed.has(l))}
function dropNext(){if(wrong>=ORDER.length)return;const step=ORDER[wrong++];const el=document.querySelector(step.sel);el.style.setProperty('--rot',step.rot+'deg');el.style.setProperty('--dx',step.dx+'px');el.style.setProperty('--dy',step.dy+'px');void el.offsetWidth;el.classList.add('falling')}
function revealLetter(letter){guessed.add(letter);document.querySelectorAll('.slot[data-letter="'+letter+'"]').forEach(s=>s.textContent=letter)}
function lockRound(){roundActive=false;buttons.forEach(b=>b.disabled=true);hint.disabled=true}
function endRound(win){completed++;if(win){resultTitle.textContent='You Saved Frosty!';resultText.textContent='You solved: “'+current+'”';status.textContent='Puzzle solved.'}else{resultTitle.textContent='Oh Snow!';resultText.textContent='The phrase was: “'+current+'”';status.textContent='Frosty melted. The phrase was '+current+'.'}nextPuzzle.textContent=(completed>=PHRASES.length&&queue.length===0)?'Play Again':'Next Puzzle';resultPanel.classList.add('show');nextPuzzle.focus();if(embedded&&completed>=PHRASES.length&&queue.length===0)window.parent.postMessage({type:'north-pole-day-11-complete'},'*')}
function guess(letter,viaHint=false){if(!roundActive||guessed.has(letter))return;const btn=buttons.get(letter);const isCorrect=current.toUpperCase().includes(letter);revealLetter(letter);if(btn){btn.classList.add('used',isCorrect?'correct':'wrong');btn.disabled=true}if(!isCorrect&&!viaHint){dropNext();status.textContent='Wrong guess '+wrong+' of '+ORDER.length+'.';if(wrong>=ORDER.length){lockRound();setTimeout(()=>endRound(false),930);return}}else if(isCorrect){status.textContent=viaHint?'Hint revealed '+letter+'.':'Correct: '+letter+'.'}if(solved()){lockRound();setTimeout(()=>endRound(true),250)}}
function useHint(){if(!roundActive||hint.disabled)return;const remaining=uniqueLetters().filter(l=>!guessed.has(l));if(!remaining.length)return;const letter=remaining[Math.floor(Math.random()*remaining.length)];guess(letter,true);hint.classList.add('used');hint.disabled=true}

KEY_LAYOUT.forEach(([letter,l,t,w,h])=>{const b=document.createElement('button');b.type='button';b.className='letter-btn';b.setAttribute('aria-label','Guess '+letter);b.style.left=l+'%';b.style.top=t+'%';b.style.width=w+'%';b.style.height=h+'%';b.addEventListener('click',()=>guess(letter));keyboard.appendChild(b);buttons.set(letter,b)});
hint.addEventListener('click',useHint);
nextPuzzle.addEventListener('click',startRound);
refillQueue();startRound();
})();
