const guests = [
  { id:'pip', name:'Pip Tinselwick' },
  { id:'nellie', name:'Nellie Honeywell' },
  { id:'basil', name:'Basil Sproutwhistle' },
  { id:'scarlet', name:'Scarlet Noel' },
  { id:'percy', name:'Percy Postlewick' },
  { id:'arabella', name:'Arabella Glimmerglass' },
  { id:'otto', name:'Otto Crumblepot' },
  { id:'edmund', name:'Edmund Northwick' },
  { id:'beatrice', name:'Lady Beatrice Mistlewick' },
  { id:'barnaby', name:'Barnaby Wrenchwick' }
];

const clues = [
  '<b>Basil Sproutwhistle and Otto Crumblepot</b> must not be seated beside one another. At last year\'s Christmas dinner, Otto described Basil\'s prize-winning Brussels sprouts as “tiny green balls of misery.” The disagreement ended with a spoonful of mashed potatoes sailing across the table and landing in Santa\'s beard.',
  '<b>Pip Tinselwick and Scarlet Noel</b> must be kept apart. Last Christmas, Pip accidentally launched an exploding Christmas cracker into Scarlet\'s dessert. She has yet to forgive him—or the glitter she found in her hair three days later.',
  '<b>Barnaby Wrenchwick and Lady Beatrice Mistlewick</b> cannot sit beside each other. Barnaby\'s experimental self-stirring gravy boat sent gravy straight into Beatrice\'s lap.',
  '<b>Otto</b> wants to sit closest to the Christmas pudding.',
  '<b>Basil</b> insists on sitting near the Brussels sprouts.',
  '<b>Pip</b> absolutely refuses to sit near the Brussels sprouts.',
  '<b>Scarlet Noel</b> refuses to sit at the place setting directly in front of the cranberry sauce. She says one careless sleeve is all it takes to ruin a perfectly good Christmas gown.',
  '<b>Nellie Honeywell</b> wants to sit directly opposite Otto Crumblepot. She baked the Christmas pudding herself and fully intends to watch his face when he takes the first bite.',
  '<b>Edmund Northwick</b> wants to sit as far away from the stuffing as possible. Sage makes him sneeze uncontrollably, and Eleanor has banned sneezing anywhere near the gravy boat after “the incident” two Christmases ago.',
  '<b>Percy Postlewick</b> wants to sit near the gingerbread biscuits. He insists they are the perfect snack for late-night Christmas mail sorting—and has already wrapped two in a napkin “for later.”',
  '<b>Arabella Glimmerglass</b> refuses to sit near the gravy. Last year somebody bumped the gravy boat and ruined an entire sketchbook of ornament designs. She still brings it up.',
  '<b>Otto</b> insists on sitting beside Percy, who has promised to deliver his official Christmas pudding review by express post before Nellie has a chance to argue with it.',
  '<b>Lady Beatrice Mistlewick</b> has volunteered to sit directly between Pip and Scarlet as a <i>civilized buffer</i>. She has packed a lace handkerchief, emergency etiquette cards and very low expectations.',
  '<b>Basil Sproutwhistle</b> insists on a champagne-coloured napkin. He claims green napkins distract from the natural beauty of his prize-winning Brussels sprouts.'
];

const state = new DiningSeating.SeatingState();
let selectedGuest = null;
let hintLevel = 0;

const guestGrid = document.getElementById('guestGrid');
const clueList = document.getElementById('clueList');
const checkBtn = document.getElementById('checkBtn');
const hintBtn = document.getElementById('hintBtn');
const howBtn = document.getElementById('howBtn');
const modalBackdrop = document.getElementById('modalBackdrop');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
const modalClose = document.getElementById('modalClose');
const artModalBackdrop = document.getElementById('artModalBackdrop');
const howArtWrap = document.getElementById('howArtWrap');
const hintArtWrap = document.getElementById('hintArtWrap');
const howArtClose = document.getElementById('howArtClose');
const hintArtClose = document.getElementById('hintArtClose');
const hintArtImage = document.getElementById('hintArtImage');
const completionArtWrap = document.getElementById('completionArtWrap');
const completionArtClose = document.getElementById('completionArtClose');

function shortName(id) {
  const g = guests.find(x => x.id === id);
  if (!g) return '';
  if (id === 'beatrice') return 'Beatrice';
  return g.name.split(' ')[0];
}

function renderGuests() {
  guestGrid.innerHTML = '';
  guests.forEach(g => {
    const btn = document.createElement('button');
    btn.className = 'guest-card';
    btn.dataset.guest = g.id;
    btn.innerHTML = `<span class="guest-name">${g.name}</span><span class="guest-seat">${state.guestSeat[g.id] ? `Seat ${state.guestSeat[g.id]}` : 'Not seated'}</span>`;
    btn.addEventListener('click', () => selectGuest(g.id));
    guestGrid.appendChild(btn);
  });
  refreshSelectionStyles();
}

function renderClues() {
  clueList.innerHTML = '';
  clues.forEach((html, i) => {
    const row = document.createElement('label');
    row.className = 'clue';
    row.innerHTML = `<input type="checkbox" aria-label="Mark clue ${i+1} complete"><span><b>${i+1}.</b> ${html}</span>`;
    clueList.appendChild(row);
  });
}

function selectGuest(id) {
  selectedGuest = selectedGuest === id ? null : id;
  refreshSelectionStyles();
}

function refreshSelectionStyles() {
  document.querySelectorAll('.guest-card').forEach(card => card.classList.toggle('selected', card.dataset.guest === selectedGuest));
  document.querySelectorAll('.seat').forEach(seat => seat.classList.toggle('selected', state.seats[seat.dataset.seat] === selectedGuest && !!selectedGuest));
}

function handleSeatClick(seatNum) {
  const current = state.seats[seatNum];
  if (!selectedGuest) {
    if (current) selectGuest(current);
    return;
  }

  if (current === selectedGuest) {
    selectedGuest = null;
    refreshSelectionStyles();
    return;
  }

  state.placeGuest(selectedGuest, seatNum);
  selectedGuest = null;
  renderSeats();
  renderGuests();
  updateCheckState();
}

function renderSeats() {
  document.querySelectorAll('.seat').forEach(btn => {
    const n = Number(btn.dataset.seat);
    const guestId = state.seats[n];
    btn.classList.toggle('occupied', !!guestId);
    btn.querySelector('.seat-name').textContent = guestId ? shortName(guestId) : '';
    btn.setAttribute('aria-label', guestId ? `Seat ${n}, ${guests.find(g=>g.id===guestId).name}` : `Seat ${n}, empty`);
  });
  refreshSelectionStyles();
}

function updateCheckState() {
  checkBtn.disabled = !state.isFull();
}

function showModal(title, bodyHtml, closeText='Got It') {
  modalTitle.textContent = title;
  modalBody.innerHTML = bodyHtml;
  modalClose.querySelector('span').textContent = closeText;
  modalBackdrop.hidden = false;
  modalClose.focus();
}

function closeModal() { modalBackdrop.hidden = true; }

function showHowArt() {
  howArtWrap.hidden = false;
  hintArtWrap.hidden = true;
  completionArtWrap.hidden = true;
  artModalBackdrop.hidden = false;
  howArtClose.focus();
}

function showHintArt(src, altText) {
  hintArtImage.src = src;
  hintArtImage.alt = altText;
  howArtWrap.hidden = true;
  completionArtWrap.hidden = true;
  hintArtWrap.hidden = false;
  artModalBackdrop.hidden = false;
  hintArtClose.focus();
}

function showCompletionArt() {
  howArtWrap.hidden = true;
  hintArtWrap.hidden = true;
  completionArtWrap.hidden = false;
  artModalBackdrop.hidden = false;
  completionArtClose.focus();
}

function closeArtModal() { artModalBackdrop.hidden = true; }

howBtn.addEventListener('click', showHowArt);

hintBtn.addEventListener('click', () => {
  hintLevel = Math.min(3, hintLevel + 1);
  if (hintLevel === 1) {
    showHintArt('assets/hint1.webp', 'Hint 1 — Even-Numbered Seats');
  } else if (hintLevel === 2) {
    showHintArt('assets/hint2.webp', 'Hint 2 — Upper Left');
  } else {
    showHintArt('assets/hint3.webp', 'Hint 3 — Exact Placement');
  }
});

checkBtn.addEventListener('click', () => {
  if (state.isCorrect()) {
    if (window.parent !== window) {
      window.parent.postMessage({type:'north-pole-day-12-complete'}, '*');
    } else {
      showCompletionArt();
    }
  } else {
    showModal('Not Quite Yet', `<p>Hmm… something still isn't quite right.</p><p>Have another look at Eleanor's seating notes and try again. No one is being served until she is satisfied.</p>`);
  }
});

modalClose.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', e => { if (e.target === modalBackdrop) closeModal(); });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!artModalBackdrop.hidden) closeArtModal(); else if (!modalBackdrop.hidden) closeModal(); });
document.querySelectorAll('.seat').forEach(btn => btn.addEventListener('click', () => handleSeatClick(Number(btn.dataset.seat))));
howArtClose.addEventListener('click', closeArtModal);
hintArtClose.addEventListener('click', closeArtModal);
completionArtClose.addEventListener('click', closeArtModal);
artModalBackdrop.addEventListener('click', e => { if (e.target === artModalBackdrop) closeArtModal(); });

renderGuests();
renderClues();
renderSeats();
updateCheckState();
