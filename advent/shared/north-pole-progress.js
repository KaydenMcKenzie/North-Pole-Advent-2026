/* North Pole Advent 2026: browser-local progress, one record per day.
   No network, account, timer or asset dependencies. Completion is sticky across replays. */
(function () {
  'use strict';
  const prefix = 'north-pole-advent-2026:day:';
  const key = day => Number.isInteger(day) && day >= 1 && day <= 25
    ? prefix + String(day).padStart(2, '0') : null;
  function read(day) {
    const name = key(day);
    if (!name) return null;
    try {
      const record = JSON.parse(window.localStorage.getItem(name));
      return record && record.version === 1 && typeof record.completed === 'boolean'
        ? record : null;
    } catch (_) { return null; }
  }
  function write(day, state, completed) {
    const name = key(day);
    if (!name) return false;
    try {
      const previous = read(day);
      window.localStorage.setItem(name, JSON.stringify({
        version: 1, completed: completed === true || previous?.completed === true,
        state: state ?? null
      }));
      return true;
    } catch (_) { return false; }
  }
  window.NorthPoleProgress = Object.freeze({
    load(day) { return read(day)?.state ?? null; },
    isCompleted(day) { return read(day)?.completed === true; },
    save(day, state, options = {}) { return write(day, state, options.completed === true); },
    complete(day) { return write(day, read(day)?.state ?? null, true); },
    clearRun(day) { return write(day, null, false); }
  });
})();
