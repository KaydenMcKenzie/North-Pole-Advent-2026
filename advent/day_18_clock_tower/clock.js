(() => {
  'use strict';
  const clock = document.getElementById('christmas-clock');
  const pivot = clock.querySelector('.pivot');
  const hourHand = clock.querySelector('.hour');
  const minuteHand = clock.querySelector('.minute');
  const status = document.getElementById('preview-status');
  // Separate hour and minute controls. For this puzzle, the accepted answer uses
  // the hour hand exactly on 4 and the minute hand on 30.
  let hour = 20, minute = 10, solved = false, drag = null;
  const mod = (n, m) => ((n % m) + m) % m;
  const draw = () => {
    hourHand.style.setProperty('--angle', `${hour * 15 - 90}deg`);
    minuteHand.style.setProperty('--angle', `${minute * 6 - 90}deg`);
    hourHand.setAttribute('aria-label', `Hour hand: ${Math.floor(hour / 2) || 12}${hour % 2 ? ' and a half' : ''}`);
    minuteHand.setAttribute('aria-label', `Minute hand: ${minute} minutes`);
  };
  const validate = () => {
    if (solved || hour !== 8 || minute !== 30) return false;
    solved = true;
    clock.dataset.solved = 'true';
    if (status) status.textContent = 'Correct! Clock unlocked. Ready for the next scene.';
    clock.dispatchEvent(new CustomEvent('clock:solved', {bubbles:true, detail:{hour:4,minute:30}}));
    return true;
  };
  // Resize the rendered sprites without modifying the original image assets.
  const sizeHands = () => {
    const scale = clock.clientWidth / 1672;
    clock.style.setProperty('--hour-width', `${307 * scale}px`);
    clock.style.setProperty('--minute-width', `${366 * scale}px`);
  };
  new ResizeObserver(sizeHands).observe(clock);
  sizeHands(); draw();
  // Select the nearest visible hand axis, even where the transparent PNG boxes overlap.
  const chooseHand = (event, fallback) => {
    const p = pivot.getBoundingClientRect();
    const x = event.clientX - p.left, y = event.clientY - p.top;
    const r = Math.hypot(x, y), s = clock.clientWidth / 1672;
    const a = mod(Math.atan2(x, -y) * 180 / Math.PI, 360);
    const dist = (b) => Math.abs(mod(a - b + 180, 360) - 180);
    if (r < 40*s) return null;
    if (r > 238*s) return minuteHand;
    return dist(hour*15) < dist(minute*6) ? hourHand : dist(hour*15) > dist(minute*6) ? minuteHand : fallback;
  };
  const setFromPointer = (event) => {
    const p = pivot.getBoundingClientRect();
    const x = event.clientX - p.left, y = event.clientY - p.top;
    if (Math.hypot(x,y) < 12) return;
    const a = mod(Math.atan2(x,-y)*180/Math.PI,360);
    if (drag.hand === hourHand) hour = mod(Math.round(a / 15), 24);
    else minute = mod(Math.round(a / 6), 60);
    draw();
  };
  for (const hand of [hourHand, minuteHand]) {
    hand.addEventListener('pointerdown', event => {
      if (solved || drag || event.button !== 0) return;
      const picked = chooseHand(event, hand); if (!picked) return;
      event.preventDefault();
      drag = {hand:picked, capture:hand, pointer:event.pointerId};
      hand.setPointerCapture(event.pointerId);
    });
    hand.addEventListener('pointermove', event => {
      if (drag && drag.pointer === event.pointerId) setFromPointer(event);
    });
    hand.addEventListener('pointerup', event => {
      if (!drag || drag.pointer !== event.pointerId) return;
      setFromPointer(event); drag = null; validate();
    });
    hand.addEventListener('pointercancel', () => { drag = null; });
    hand.addEventListener('lostpointercapture', () => { drag = null; });
    hand.addEventListener('keydown', event => {
      if (solved || !['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const step = ['ArrowRight','ArrowUp'].includes(event.key) ? 1 : -1;
      if (hand === hourHand) hour = mod(hour + step, 24);
      else minute = mod(minute + step, 60);
      draw(); validate();
    });
  }
})();
