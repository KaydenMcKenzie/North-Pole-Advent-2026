/* 2026 North Pole Advent: individual day activation + inspect-before-opening.
   The approved village, Gazette, courtyard, and all source door artwork are unchanged.
   When opened directly as a local file, this review simulates December 1.
   On a hosted website, dates follow America/Toronto and no simulation controls appear.
*/
const ADVENT_2026_DAYS = {
  1:{title:'Elf Chambers',activity:'North Pole Sorting Disaster'},
  2:{title:'North Pole Post Office',activity:'Word Scramble'},
  3:{title:'Nellie’s Kitchen',activity:'Christmas Crossword'},
  4:{title:'Snow Globe Gallery',activity:'Seek & Find'},
  5:{title:'Grand North Pole Library',activity:'Christmas Cryptogram'},
  6:{title:'Santa’s Fitness Center',activity:'Spot the Differences'},
  7:{title:'Owlery',activity:'Feathered Friends!'},
  8:{title:'Sleigh Hangar',activity:'Word Search'},
  9:{title:'Star Observatory',activity:'Christmas Codebreaker'},
  10:{title:'Grand Ball Room',activity:'LEFT/RIGHT Gift Exchange'},
  11:{title:'Frosty Pavilion',activity:'Holiday Hangman'},
  12:{title:'Dining Hall',activity:'Seating Logic Puzzle'},
  13:{title:'Winter Garden',activity:'Matching Letter Pairs'},
  14:{title:'Santa’s Office',activity:'Sudoku Puzzle'},
  15:{title:'Candy Cane Confectionery',activity:'Christmas Rebus'},
  16:{title:'Mechanical Room',activity:'Christmas Labyrinth'},
  17:{title:'Reindeer Stables',activity:'Reindeer Training Academy'},
  18:{title:'Winter Clock Tower',activity:'The Winter Clock'},
  19:{title:'Music Hall',activity:'Christmas Connections'},
  20:{title:'Ornament Atelier',activity:'Enchanted Ornament'},
  21:{title:'Wrapping Parlor',activity:'Christmas Pieces'},
  22:{title:'Mapmaker’s Study',activity:'Mapmaker’s Challenge'},
  23:{title:'Private Sitting Room',activity:'Christmas Word Scramble'},
  24:{title:'North Pole Archives',activity:'Christmas Eve Crossword Special'},
  25:{title:'Christmas Celebration',activity:'Grand Christmas Celebration'}
};

const courtyard = document.querySelector('#calendar.advent-courtyard');
const buttons = Array.from(document.querySelectorAll('button.advent-entrance'));
const previewDialog = document.getElementById('advent2026Dialog');
const focusDialog = document.getElementById('adventFocusDialog');
const focusImg = document.getElementById('adventFocusImage');
const focusDoor = document.getElementById('adventFocusDoor');
const previewSelect = document.getElementById('adventPreviewDay');
const reviewTools = document.getElementById('adventReviewTools');
const dateStatus = document.getElementById('adventTodayMessage');
const LOCAL_REVIEW = window.location.protocol === 'file:' || ['localhost','127.0.0.1'].includes(window.location.hostname);
let reviewDay = 1;
let selectedDay = null;
let opener = null;
let opening = false;
let finishTimer = null;

function torontoDateParts() {
  const parts = new Intl.DateTimeFormat('en-US',{
    timeZone:'America/Toronto',year:'numeric',month:'numeric',day:'numeric'
  }).formatToParts(new Date());
  const out={};
  for(const p of parts) if(['year','month','day'].includes(p.type))out[p.type]=Number(p.value);
  return out;
}
function calendarState() {
  if(LOCAL_REVIEW) return {today:reviewDay,availableThrough:reviewDay,finished:false};
  const d=torontoDateParts();
  if(d.year<2026 || (d.year===2026 && d.month<12)) return {today:null,availableThrough:0,finished:false};
  if(d.year>2026 || d.month!==12 || d.day>25) return {today:null,availableThrough:25,finished:true};
  return {today:d.day,availableThrough:d.day,finished:false};
}
function refreshDoorAvailability(){
  const state=calendarState();
  for(const btn of buttons){
    const day=Number(btn.dataset.day);
    const isToday=state.today===day;
    const isPast=day<=state.availableThrough && !isToday;
    const locked=!(isToday || isPast);
    btn.disabled=locked;
    btn.classList.toggle('is-today',isToday);
    btn.classList.toggle('is-previous',isPast);
    btn.classList.toggle('is-locked',locked);
    btn.setAttribute('aria-label', locked
      ? `Day ${day}: ${ADVENT_2026_DAYS[day].title}. Locked until December ${day}, 2026.`
      : isToday
      ? `Today's door: December ${day}, ${ADVENT_2026_DAYS[day].title}. View door in full detail.`
      : `Revisit Day ${day}: ${ADVENT_2026_DAYS[day].title}.`);
    btn.removeAttribute('title');
  }
  if(LOCAL_REVIEW){
    dateStatus.textContent=`Testing December ${state.today}: only Door ${state.today} zooms into the centre. Earlier doors can be revisited.`;
  } else if(state.today){
    dateStatus.textContent=`Today's enchanted doorway is Door ${state.today}. Click to see it up close!`;
  } else if(state.finished){
    dateStatus.textContent='Christmas has arrived! All 25 Advent memories are open to revisit.';
  } else {
    dateStatus.textContent='The first enchanted doorway opens December 1, 2026.';
  }
}
function openPreview(day){
 const data=ADVENT_2026_DAYS[day];
 document.getElementById('advent2026Day').textContent=`DECEMBER ${day}, 2026`;
 document.getElementById('advent2026Title').textContent=data.title;
 document.getElementById('advent2026Activity').textContent=data.activity;
 previewDialog.showModal();
}
function closeFocus({returnFocus=true}={}){
 clearTimeout(finishTimer);
 opening=false;
 focusDialog.classList.remove('is-opening');
 if(focusDialog.open)focusDialog.close();
 document.body.classList.remove('advent-focus-active');
 if(returnFocus && opener && !opener.disabled)opener.focus({preventScroll:true});
}
function showZoom(day,button){
 if(focusDialog.open || previewDialog.open)return;
 selectedDay=day; opener=button; opening=false;
 focusDialog.classList.remove('is-opening');
 focusImg.src=`assets/img/doors-2026/full/door-${String(day).padStart(2,'0')}.webp`;
 focusImg.alt=`Full detail of Advent Door ${day}, ${ADVENT_2026_DAYS[day].title}`;
 focusDoor.disabled=false;
 focusDoor.setAttribute('aria-label',`Open Door ${day}: ${ADVENT_2026_DAYS[day].title}`);
 document.body.classList.add('advent-focus-active');
 focusDialog.showModal();
 focusDoor.focus({preventScroll:true});
}
function openFocusedDoor(){
 if(opening || !focusDialog.open || !selectedDay)return;
 opening=true;
 focusDoor.disabled=true;
 focusDialog.classList.add('is-opening');
 const chosen=selectedDay;
 const reveal=()=>{
    closeFocus({returnFocus:false});
    openPreview(chosen);
 };
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) reveal();
 else finishTimer=setTimeout(reveal,950);
}
for(const btn of buttons){
 btn.addEventListener('click',()=>{
  const day=Number(btn.dataset.day), state=calendarState();
  // Re-check the date on every click (including when the calendar crosses midnight).
  if(day===1 && day<=state.availableThrough){window.location.href='advent/day_01_sorting_disaster/day_01_sorting_disaster_experience.html';return;}
  if(day===2 && day<=state.availableThrough){window.location.href='advent/day_02_post_office/day_02_post_office_experience.html';return;}
  if(day===3 && day<=state.availableThrough){window.location.href='advent/day_03_kitchen/day_03_kitchen_experience.html';return;}
  if(day===4 && day<=state.availableThrough){window.location.href='advent/day_04_snow_globe_gallery/day_04_snow_globe_gallery_experience.html';return;}
  if(day===5 && day<=state.availableThrough){window.location.href='advent/day_05_library/day_05_library_experience.html';return;}
  if(day===6 && day<=state.availableThrough){window.location.href='advent/day_06_fitness_centre/day_06_fitness_centre_experience.html';return;}
  if(day===7 && day<=state.availableThrough){window.location.href='advent/day_07_feathered_friends/index.html';return;}
  if(day===8 && day<=state.availableThrough){window.location.href='advent/day_08_sleigh_hangar/day_08_sleigh_hangar_experience.html';return;}
  if(day===9 && day<=state.availableThrough){window.location.href='advent/day_09_observatory/day_09_observatory_experience.html';return;}
  if(day===10 && day<=state.availableThrough){window.location.href='advent/day_10_ballroom/day_10_ballroom_experience.html';return;}
  if(day===11 && day<=state.availableThrough){window.location.href='advent/day_11_frosty_pavilion/day_11_frosty_pavilion_experience.html';return;}
  if(day===12 && day<=state.availableThrough){window.location.href='advent/day_12_dining_hall/day_12_dining_hall_experience.html';return;}
   if(day===13 && day<=state.availableThrough){window.location.href='advent/day_13_winter_garden/day_13_winter_garden_experience.html';return;}
   if(day===14 && day<=state.availableThrough){window.location.href='advent/day_14_santas_office/day_14_santas_office_experience.html';return;}
   if(day===15 && day<=state.availableThrough){window.location.href='advent/day_15_candy_cane_confectionery/day_15_candy_cane_confectionery_experience.html';return;}
   if(day===16 && day<=state.availableThrough){window.location.href='advent/day_16_mechanical_room/day_16_mechanical_room_experience.html';return;}
   if(day===17 && day<=state.availableThrough){window.location.href='advent/day_17_reindeer_flight_lineup/day_17_reindeer_flight_lineup_experience.html';return;}
   if(day===18 && day<=state.availableThrough){window.location.href='advent/day_18_clock_tower/day_18_clock_tower_experience.html';return;}
   if(day===19 && day<=state.availableThrough){window.location.href='advent/day_19_music_hall/day_19_music_hall_experience.html';return;}
   if(day===20 && day<=state.availableThrough){window.location.href='advent/day_20_ornament_atelier/index.html';return;}
   if(day===21 && day<=state.availableThrough){window.location.href='advent/day_21_wrapping_parlor/index.html';return;}
   if(day===22 && day<=state.availableThrough){window.location.href='advent/day_22_mapmakers_study/index.html';return;}
   if(day===23 && day<=state.availableThrough){window.location.href='advent/day_23_christmas_word_scramble/index.html';return;}
   if(day===24 && day<=state.availableThrough){window.location.href='advent/day_24_gazette/day_24_gazette_experience.html';return;}
   if(day===25 && day<=state.availableThrough){window.location.href='advent/day_25_christmas_celebration/index.html';return;}
  if(day===state.today)showZoom(day,btn);
  else if(day<=state.availableThrough)openPreview(day); // Earlier days: replay, without the grand entrance.
  else refreshDoorAvailability();
 });
}
focusDoor.addEventListener('click',openFocusedDoor);
// Click outside the door or press Escape to return; no visible controls around the artwork.
focusDialog.addEventListener('click',event=>{
  if (!event.target.closest?.('#adventFocusDoor')) closeFocus();
});
focusDialog.addEventListener('cancel',()=>{closeFocus()});
document.getElementById('advent2026Close').addEventListener('click',()=>previewDialog.close());
previewDialog.addEventListener('click',event=>{if(event.target===previewDialog)previewDialog.close()});
previewDialog.addEventListener('close',()=>{if(opener && !opener.disabled)opener.focus({preventScroll:true})});

if(LOCAL_REVIEW){
 reviewTools.hidden=false;
 for(let day=1;day<=25;day++){
  const opt=document.createElement('option');opt.value=day;opt.textContent=`December ${day} — ${ADVENT_2026_DAYS[day].title}`;
  previewSelect.appendChild(opt);
 }
 previewSelect.value=String(reviewDay);
 previewSelect.addEventListener('change',()=>{
   reviewDay=Number(previewSelect.value);
   if(focusDialog.open)closeFocus();
   if(previewDialog.open)previewDialog.close();
   refreshDoorAvailability();
 });
}
refreshDoorAvailability();
// Update date locks automatically across midnight while the page is left open.
setInterval(refreshDoorAvailability,60000);

for(const [id,side] of [['courtyardLeft',-1],['courtyardRight',1]]){
 const arrow=document.getElementById(id);
 if(arrow)arrow.addEventListener('click',()=>courtyard.scrollBy({left:side*Math.min(570,courtyard.clientWidth*.8),behavior:'smooth'}));
}
