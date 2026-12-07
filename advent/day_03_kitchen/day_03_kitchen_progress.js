/* Day 3: browser-local persistence only. Original crossword and artwork remain unchanged. */
(function () {
  'use strict';
  const progress = window.NorthPoleProgress;
  if (!progress) return;
  const day = 3;
  const correctEntry = e => [...e.word].every((ch,i) =>
    values[`${e.row+(e.direction==='D'?i:0)},${e.col+(e.direction==='A'?i:0)}`]===ch);
  function save() {
    const finished = checked && entries.every(correctEntry);
    progress.save(day, {values:{...values}, selected, activeIndex:active?.index ?? null,
      checked, finished}, {completed:finished});
  }
  const saved = progress.load(day);
  if (saved && saved.values && typeof saved.values === 'object') {
    for (const k of members.keys()) {
      const letter = saved.values[k];
      if (typeof letter === 'string' && /^[A-Z]$/.test(letter)) values[k] = letter;
    }
    checked = saved.checked === true;
    if (members.has(saved.selected)) {
      const entry = members.get(saved.selected).find(e=>e.index===saved.activeIndex);
      choose(saved.selected,false,entry || members.get(saved.selected)[0]);
    }
    if (checked) {
      let count=0;
      for(const e of entries){
        const good=correctEntry(e);if(good)count++;
        const clue=document.getElementById(`clue-${e.index}`);
        clue.classList.remove('incorrect','correct');
        clue.classList.add(good?'correct':'incorrect');
      }
      status.textContent=count===25?'🎉 All 25 answers correct! The kitchen crossword is complete!':`${count} of 25 answers correct.`;
    }
    render();
  }
  // Every original typing, hint, check, clear and selection path already calls render.
  const originalRender=render;
  render=function(){originalRender();save();};
  save();
})();
