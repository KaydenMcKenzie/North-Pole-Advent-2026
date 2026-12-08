const storyParagraphs = [
  `Scarlet Noel stood in the middle of the Grand Ballroom with her clipboard tucked beneath one arm and surveyed the final preparations for the Grand Christmas Banquet.`,
  `“Everything must be perfect tonight,” she announced. “Musicians on the RIGHT side of the stage, floral arches on the RIGHT side of the staircase, extra chairs along the RIGHT wall, and desserts on the LEFT.”`,
  `Percy Postlewick raised his hand.`,
  `“So the spare menus go where?”`,
  `“Take them RIGHT around the Christmas tree, RIGHT past the fireplace, and leave them LEFT of the dessert table.”`,
  `Percy nodded as though this were a highly complicated postal route.`,
  `Barnaby Wrenchwick arrived next, pushing a cart piled with garland, ornaments, ribbon, and several objects Scarlet was certain did not belong in a ballroom.`,
  `“Barnaby, bring the cart RIGHT around the dance floor, then swing LEFT around the first table, continue RIGHT toward the staircase, go RIGHT past the lanterns, and stop LEFT of the tree.”`,
  `Barnaby looked proudly at the cart.`,
  `Scarlet looked at the cart.`,
  `“Close enough.”`,
  `Maestro Felix Fiddlesticks appeared with an enormous stack of sheet music.`,
  `“Orchestra?”`,
  `“Start RIGHT of the stage, move the music stands RIGHT toward the piano, put the violins LEFT of the brass, and keep the drums RIGHT near the curtain.”`,
  `Felix hurried away before Scarlet could change her mind.`,
  `For several wonderful seconds, the ballroom actually looked organized.`,
  `Then Percy came back.`,
  `“I think I may have misunderstood something.”`,
  `Scarlet closed her eyes.`,
  `“Go LEFT around the banquet tables, LEFT past the tree, then LEFT toward the fireplace. When you see Nellie, turn RIGHT.”`,
  `Percy nodded and vanished into the crowd.`,
  `Nellie Honeywell emerged from the kitchen carrying a tray of tiny Christmas puddings.`,
  `“Where do these go?”`,
  `“Take them LEFT of the dancers’ entrance, then LEFT beside the gingerbread tower. When you reach the end of the table, go RIGHT.”`,
  `Nellie followed the instructions perfectly.`,
  `Scarlet nearly applauded.`,
  `Then Clementine Frostwhistle arrived guiding three enormous snow globes.`,
  `“Scarlet, I believe these are for the staircase.”`,
  `“They are. Go LEFT around the center medallion, then RIGHT past the musicians. After that, take the first LEFT, another LEFT around the chairs, and one more LEFT toward the staircase.”`,
  `Clementine started across the room.`,
  `At that exact moment, Coach Buster Jinglebell burst through the doors carrying a crate of sparkling cider.`,
  `“Delivery!”`,
  `Scarlet pointed LEFT.`,
  `“Beverage table. Keep LEFT of the tree, then go RIGHT around Percy, LEFT past the fireplace, LEFT beside the pudding table, and finally RIGHT toward Nellie.”`,
  `Buster marched off with enormous confidence.`,
  `Percy immediately stepped into his path.`,
  `Scarlet stared at the ceiling.`,
  `A young elf approached carrying one beautifully wrapped red-and-gold present.`,
  `“Scarlet? Where does this belong?”`,
  `Scarlet looked around the room, then smiled.`,
  `“Forget the preparations. Pass it LEFT.”`,
  `The present moved.`,
  `“Now RIGHT.”`,
  `The elves grinned.`,
  `“LEFT again, then LEFT once more.”`,
  `The gift travelled through another pair of hands.`,
  `Scarlet lifted her glass.`,
  `“Keep it going LEFT, another LEFT, one more LEFT…”`,
  `She paused dramatically.`,
  `“And RIGHT.”`,
  `The present stopped in the hands of one very surprised elf.`,
  `Scarlet smiled.`,
  `“Well. At least one thing tonight ended up exactly where it was supposed to.”`
];

const stage = document.getElementById('stage');
const introScreen = document.getElementById('introScreen');
const gameScreen = document.getElementById('gameScreen');
const playBtn = document.getElementById('playBtn');
const storyText = document.getElementById('storyText');
const storyScroll = document.getElementById('storyScroll');
const giftToken = document.getElementById('giftToken');
const leftBtn = document.getElementById('leftBtn');
const rightBtn = document.getElementById('rightBtn');
const checkBtn = document.getElementById('checkBtn');
const resetBtn = document.getElementById('resetBtn');
const howToBtn = document.getElementById('howToBtn');
const howToModal = document.getElementById('howToModal');
const gotItBtn = document.getElementById('gotItBtn');
const resultMessage = document.getElementById('resultMessage');
const checkDisabledVeil = document.getElementById('checkDisabledVeil');

// Clockwise order around the circle. Coordinates are pixels in the 1672×941 Canva artwork.
const positions = [
  [606.5,151.5],
  [710,205],
  [824,293],
  [898,441],
  [832,576],
  [716,683],
  [581,731],
  [449,684],
  [325,602],
  [280,453],
  [340,292],
  [454,205]
];

const START_INDEX = 0;
const CORRECT_INDEX = 6;
let currentIndex = START_INDEX;
let gameLocked = false;

// Browser-local Day 10 progress; preserve the approved board and story.
const progress = window.NorthPoleProgress;
const params = new URLSearchParams(window.location.search);
const bridged = window.parent !== window && window.location.protocol === 'file:' && params.get('bridge') === '1';
function readProgress() {
  if (bridged) { try { return JSON.parse(params.get('state')); } catch (_) { return null; } }
  return progress?.load(10) ?? null;
}
function saveProgress() {
  if (!stage.classList.contains('game-mode')) return;
  const maxScroll = Math.max(0, storyScroll.scrollHeight - storyScroll.clientHeight);
  const scrollFraction = maxScroll ? (storyAtBottom() ? 1 : Math.max(0, Math.min(1, storyScroll.scrollTop / maxScroll))) : 0;
  const finished = gameLocked && currentIndex === CORRECT_INDEX;
  const state = {currentIndex, scrollFraction, locked: gameLocked, finished};
  if (bridged) window.parent.postMessage({type:'north-pole-day-10-progress',state}, '*');
  else progress?.save(10, state, {completed:finished});
}
function restoreProgress(saved) {
  if (!saved || !Number.isInteger(saved.currentIndex) || saved.currentIndex < 0 || saved.currentIndex >= positions.length || !Number.isFinite(saved.scrollFraction)) { resetGame(); return; }
  currentIndex = saved.currentIndex;
  setGiftPosition(currentIndex, false);
  storyScroll.scrollTop = Math.max(0, storyScroll.scrollHeight - storyScroll.clientHeight) * Math.max(0, Math.min(1, saved.scrollFraction));
  gameLocked = false;
  updateCheckState();
  if (saved.locked === true) {
    gameLocked = true;
    leftBtn.disabled = rightBtn.disabled = true;
    checkBtn.disabled = false;
    checkDisabledVeil.classList.add('ready');
    resultMessage.hidden = false;
    const won = currentIndex === CORRECT_INDEX;
    resultMessage.textContent = won ? 'Perfect! You found the winner!' : 'Not quite. Press START OVER and try the story again.';
    giftToken.classList.toggle('winner', won);
  }
  saveProgress();
  if (gameLocked && currentIndex === CORRECT_INDEX && window.parent !== window) {
    // Let the parent finish loading its iframe before notifying completion.
    window.setTimeout(() => window.parent.postMessage({type:'north-pole-day-10-complete'}, '*'), 450);
  }
}

function highlightDirections(text) {
  return text
    .replace(/\bLEFT\b/g, '<strong class="left-word">LEFT</strong>')
    .replace(/\bRIGHT\b/g, '<strong class="right-word">RIGHT</strong>');
}

function renderStory() {
  storyText.innerHTML = storyParagraphs.map(p => `<p>${highlightDirections(p)}</p>`).join('');
}

function setGiftPosition(index, animate = true) {
  const [x, y] = positions[index];
  giftToken.style.left = `${(x / 1672) * 100}%`;
  giftToken.style.top = `${(y / 941) * 100}%`;
  if (animate) {
    giftToken.classList.remove('move-pop');
    void giftToken.offsetWidth;
    giftToken.classList.add('move-pop');
    window.setTimeout(() => giftToken.classList.remove('move-pop'), 170);
  }
}

function moveGift(delta) {
  if (gameLocked || !howToModal.hidden) return;
  currentIndex = (currentIndex + delta + positions.length) % positions.length;
  setGiftPosition(currentIndex, true);
  saveProgress();
}

function storyAtBottom() {
  return storyScroll.scrollTop + storyScroll.clientHeight >= storyScroll.scrollHeight - 8;
}

function updateCheckState() {
  if (gameLocked) return;
  const ready = storyAtBottom();
  checkBtn.disabled = !ready;
  checkDisabledVeil.classList.toggle('ready', ready);
}

function clearResult() {
  resultMessage.hidden = true;
  resultMessage.textContent = '';
}

function resetGame() {
  currentIndex = START_INDEX;
  gameLocked = false;
  storyScroll.scrollTop = 0;
  leftBtn.disabled = false;
  rightBtn.disabled = false;
  checkBtn.disabled = true;
  checkDisabledVeil.classList.remove('ready');
  giftToken.classList.remove('winner');
  clearResult();
  setGiftPosition(START_INDEX, false);
  saveProgress();
}

function checkWinner() {
  if (checkBtn.disabled || gameLocked) return;
  gameLocked = true;
  leftBtn.disabled = true;
  rightBtn.disabled = true;
  resultMessage.hidden = false;
  if (currentIndex === CORRECT_INDEX) {
    resultMessage.textContent = 'Perfect! You found the winner!';
    giftToken.classList.add('winner');
    saveProgress();
    if (window.parent !== window) window.parent.postMessage({type:'north-pole-day-10-complete'}, '*');
  } else {
    resultMessage.textContent = 'Not quite. Press START OVER and try the story again.';
    saveProgress();
  }
}

function openHowTo() {
  howToModal.hidden = false;
  gotItBtn.focus();
}

function closeHowTo() {
  howToModal.hidden = true;
  howToBtn.focus();
}

function startGame(saved) {
  stage.classList.remove('intro-mode');
  stage.classList.add('game-mode');
  introScreen.classList.remove('active');
  gameScreen.classList.add('active');
  restoreProgress(saved);
}
playBtn.addEventListener('click', () => startGame(readProgress()));
leftBtn.addEventListener('click', () => moveGift(1));
rightBtn.addEventListener('click', () => moveGift(-1));
checkBtn.addEventListener('click', checkWinner);
resetBtn.addEventListener('click', resetGame);
storyScroll.addEventListener('scroll', () => { updateCheckState(); saveProgress(); }, { passive: true });
howToBtn.addEventListener('click', openHowTo);
gotItBtn.addEventListener('click', closeHowTo);
howToModal.addEventListener('click', (event) => {
  if (event.target === howToModal) closeHowTo();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !howToModal.hidden) closeHowTo();
});

renderStory();
setGiftPosition(START_INDEX, false);

// Daily experience has already shown the approved introduction.
const saved = readProgress();
if (window.parent !== window || saved) { startGame(saved); introScreen.inert = true; }
