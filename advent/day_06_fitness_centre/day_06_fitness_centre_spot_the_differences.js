
    'use strict';
    // 22 marked regions transcribed from the user's answer-key overlay.
    // Coordinates are based on the original unmodified 1672 x 941 images.
    const spots = [
      [102,199,95,73], [529,219,103,81], [1099,219,101,81],
      [1296,320,102,82], [1033,359,183,81], [797,423,76,60],
      [118,359,69,54], [365,350,57,45], [1565,481,43,33],
      [603,557,184,80], [247,546,56,44], [102,583,67,53],
      [76,692,95,97], [972,584,121,53], [1297,621,101,80],
      [1425,677,101,80], [817,788,134,41], [972,742,39,80],
      [655,720,50,41], [1264,811,102,81], [282,865,95,97],
      [519,898,50,40]
    ];
    const found = new Set();
    const scenes = [...document.querySelectorAll('.scene')];
    const score = document.getElementById('score');
    const finish = document.getElementById('finish');
    const NS = 'http://www.w3.org/2000/svg';


    // Day 6: preserve the original 22 discovery IDs and draw using markSpot.
    const progress = window.NorthPoleProgress;
    const params = new URLSearchParams(window.location.search);
    const bridged = window.parent !== window && window.location.protocol === 'file:' && params.get('bridge') === '1';
    let restoring = true;
    function readProgress() {
      if (bridged) { try { return JSON.parse(params.get('state')); } catch (_) { return null; } }
      return progress?.load(6) ?? null;
    }
    function saveProgress() {
      if (restoring) return;
      const snapshot = {found:[...found], finished:found.size === spots.length};
      if (bridged) window.parent.postMessage({type:'north-pole-day-6-progress',state:snapshot}, '*');
      else progress?.save(6,snapshot,{completed:snapshot.finished});
    }

    function markSpot(index) {
      if (!Number.isInteger(index) || index < 0 || index >= spots.length || found.has(index)) return;
      found.add(index);
      const [cx, cy, rx, ry] = spots[index];
      for (const scene of scenes) {
        const marks = scene.querySelector('.marks');
        const ellipse = document.createElementNS(NS, 'ellipse');
        ellipse.setAttribute('cx', cx);
        ellipse.setAttribute('cy', cy);
        ellipse.setAttribute('rx', rx);
        ellipse.setAttribute('ry', ry);
        marks.appendChild(ellipse);
      }
      score.textContent = `${found.size} of ${spots.length} differences found`;
      saveProgress();
      if (found.size === spots.length) {
        finish.classList.add('visible');
        finish.textContent = `🎄 You found all ${spots.length} differences! Merry Christmas!`;
        if (!restoring && window.parent !== window) window.parent.postMessage({type:'north-pole-day-6-complete'}, '*');
      }
    }

    function locateSpot(x, y) {
      const candidates = spots.map(([cx,cy,rx,ry], i) => {
        const distance = Math.hypot((x-cx)/rx, (y-cy)/ry);
        return { i, distance };
      }).filter(x => x.distance <= 1).sort((a,b) => a.distance-b.distance);
      if (!candidates.length) return -1;
      // The first matching region wins, even if already found: overlapping
      // circles cannot be used to count a second discovery by clicking twice.
      return candidates[0].i;
    }

    for (const scene of scenes) {
      scene.addEventListener('click', event => {
        const bounds = scene.getBoundingClientRect();
        const x = (event.clientX-bounds.left) * 1672 / bounds.width;
        const y = (event.clientY-bounds.top) * 941 / bounds.height;
        const index = locateSpot(x, y);
        if (index !== -1) markSpot(index);
      });
    }
    const saved = readProgress();
    if (Array.isArray(saved?.found)) for (const index of saved.found) markSpot(index);
    restoring = false;
    saveProgress();
    // Exposed for automated local click-target validation only.
    window.__fitnessPuzzle = { spots, found, markSpot, locateSpot };
  