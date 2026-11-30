/* Spiel: Große Buchstaben mit dem Finger nachfahren (Bereich: Buchstaben & Laute) */
'use strict';

(() => {
  const { pick, h, svg } = App.util;
  const C = App.colors;

  // Bogen als Punktliste (Winkel in Grad, 0 = rechts, 90 = unten)
  function arc(cx, cy, rx, ry, a0, a1) {
    const pts = [];
    const steps = Math.max(6, Math.round(Math.abs(a1 - a0) / 12));
    for (let i = 0; i <= steps; i++) {
      const a = (a0 + (a1 - a0) * i / steps) * Math.PI / 180;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return pts;
  }

  // Striche in Schreibreihenfolge, Raster 0..100
  const L = {
    I: [[[50, 12], [50, 88]]],
    L: [[[32, 12], [32, 88]], [[32, 88], [70, 88]]],
    T: [[[20, 12], [80, 12]], [[50, 12], [50, 88]]],
    H: [[[28, 12], [28, 88]], [[72, 12], [72, 88]], [[28, 50], [72, 50]]],
    E: [[[32, 12], [32, 88]], [[32, 12], [70, 12]], [[32, 50], [64, 50]], [[32, 88], [70, 88]]],
    F: [[[32, 12], [32, 88]], [[32, 12], [70, 12]], [[32, 50], [64, 50]]],
    A: [[[50, 12], [22, 88]], [[50, 12], [78, 88]], [[33, 62], [67, 62]]],
    V: [[[22, 12], [50, 88], [78, 12]]],
    X: [[[24, 12], [76, 88]], [[76, 12], [24, 88]]],
    M: [[[20, 88], [20, 12], [50, 58], [80, 12], [80, 88]]],
    N: [[[26, 88], [26, 12], [74, 88], [74, 12]]],
    W: [[[12, 12], [31, 88], [50, 34], [69, 88], [88, 12]]],
    K: [[[30, 12], [30, 88]], [[72, 12], [30, 56]], [[44, 46], [74, 88]]],
    Z: [[[24, 12], [76, 12], [24, 88], [76, 88]]],
    O: [arc(50, 50, 32, 38, -90, -450)],
    C: [arc(54, 50, 32, 38, -40, -320)],
    U: [[[28, 12]].concat(arc(50, 62, 22, 26, 180, 0)).concat([[72, 12]])],
    J: [[[64, 12]].concat(arc(46, 66, 18, 22, 0, 180))],
    D: [[[30, 12], [30, 88]], [[30, 12], [44, 12]].concat(arc(44, 50, 28, 38, -90, 90)).concat([[30, 88]])],
    P: [[[30, 88], [30, 12]], [[30, 12], [50, 12]].concat(arc(50, 32, 20, 20, -90, 90)).concat([[30, 52]])],
    B: [[[30, 12], [30, 88]], [[30, 12], [50, 12]].concat(arc(50, 30, 18, 18, -90, 90)).concat([[30, 48]]),
        [[30, 48], [52, 48]].concat(arc(52, 68, 20, 20, -90, 90)).concat([[30, 88]])],
    R: [[[30, 88], [30, 12]], [[30, 12], [50, 12]].concat(arc(50, 32, 20, 20, -90, 90)).concat([[30, 52]]), [[46, 52], [72, 88]]],
    S: [arc(50, 31, 20, 19, -20, -270).concat(arc(50, 69, 21, 19, -90, 160))],
    G: [arc(54, 50, 32, 38, -40, -320).concat([[78, 56], [58, 56]])],
  };
  const LEVELS = {
    1: ['I', 'L', 'T', 'H', 'E', 'F'],
    2: ['A', 'V', 'X', 'M', 'N', 'W', 'K', 'Z'],
    3: ['O', 'C', 'U', 'J', 'D', 'P', 'M', 'W'],
    4: ['B', 'R', 'S', 'G', 'D', 'P', 'K'],
    5: Object.keys(L),
  };
  // Ein Bild zum Buchstaben, wenn vorhanden („M wie Mond")
  const WIE = { A: 'Apfel', B: 'Ball', F: 'Fisch', H: 'Haus', K: 'Krone', L: 'Leiter', M: 'Mond', N: 'Nuss', P: 'Pilz', R: 'Rakete', S: 'Sonne', T: 'Tasse', W: 'Wolke', Z: 'Zitrone', E: 'Ente', O: 'Oma', U: 'Uhr', D: 'Dach', G: 'Gurke' };

  // gleichmäßig verteilte Kontrollpunkte entlang eines Strichs
  function resample(pts, step = 4) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const d = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.max(1, Math.round(d / step));
      for (let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    return out;
  }
  const pathD = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');

  let lastLetter = '';

  function round(ctx) {
    const pool = LEVELS[ctx.level] || LEVELS[1];
    const letter = pick(pool.filter(l => l !== lastLetter));
    lastLetter = letter;
    const strokes = L[letter].map(s => resample(s));
    const board = ctx.board;
    const NS = 'http://www.w3.org/2000/svg';

    const wrap = h('div', { class: 'trace' });
    wrap.innerHTML = `<svg viewBox="-10 -10 120 120">
      <g class="t-base">${strokes.map(s => `<path d="${pathD(s)}"/>`).join('')}</g>
      <g class="t-ink"></g>
      <circle class="t-start" r="7"/>
    </svg>`;
    board.appendChild(wrap);
    const svgEl = wrap.querySelector('svg');
    const ink = wrap.querySelector('.t-ink');
    const startDot = wrap.querySelector('.t-start');

    let si = 0;         // aktueller Strich
    let pi = 0;         // erreichter Punkt im Strich
    let inkPath = null;
    let tracing = false;
    let misses = 0;
    let done = false;

    function newInk() {
      inkPath = document.createElementNS(NS, 'path');
      ink.appendChild(inkPath);
      drawInk();
    }
    function drawInk() { inkPath.setAttribute('d', pathD(strokes[si].slice(0, pi + 1))); }
    function moveDot() {
      if (si >= strokes.length) { startDot.style.opacity = 0; return; }
      const p = strokes[si][pi];
      startDot.setAttribute('cx', p[0]);
      startDot.setAttribute('cy', p[1]);
    }

    function toLocal(e) {
      const r = svgEl.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width * 120 - 10, (e.clientY - r.top) / r.height * 120 - 10];
    }

    const TOL = 13;
    function advance(p) {
      const s = strokes[si];
      // großzügig: bis zu 4 Punkte voraus dürfen erreicht werden
      for (let k = Math.min(s.length - 1, pi + 4); k > pi; k--) {
        if (Math.hypot(s[k][0] - p[0], s[k][1] - p[1]) < TOL) { pi = k; drawInk(); break; }
      }
      if (pi >= s.length - 2) {
        pi = s.length - 1;
        drawInk();
        si++;
        pi = 0;
        tracing = false;
        if (si >= strokes.length) return finish();
        newInk();
        moveDot();
      } else moveDot();
    }

    function finish() {
      done = true;
      startDot.style.opacity = 0;
      wrap.classList.add('done');
      ctx.say(`${ctx.praise()} Das ist ein ${letter}. ${letter} wie ${WIE[letter] || ''}.`.replace(' wie .', '.'));
      ctx.complete(misses >= 3 ? 3 : misses, 3);
    }

    svgEl.addEventListener('pointerdown', e => {
      if (done || !ctx.alive) return;
      e.preventDefault();
      const p = toLocal(e);
      const s = strokes[si];
      if (Math.hypot(s[pi][0] - p[0], s[pi][1] - p[1]) < TOL * 1.4) {
        tracing = true;
        try { svgEl.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
        startDot.classList.remove('hint');
      } else {
        misses++;
        if (misses >= 2) startDot.classList.add('hint');
      }
    });
    svgEl.addEventListener('pointermove', e => { if (tracing && !done) advance(toLocal(e)); });
    const up = () => { tracing = false; };
    svgEl.addEventListener('pointerup', up);
    svgEl.addEventListener('pointercancel', up);

    function layout() {
      const { w, h: bh } = ctx.size();
      const s = Math.min(w, bh) * 0.98;
      wrap.style.cssText = `left:${(w - s) / 2}px;top:${(bh - s) / 2}px;width:${s}px;height:${s}px`;
    }

    newInk();
    moveDot();
    layout();
    ctx.onResize(layout);
    ctx.prompt(`Fahr das ${letter} mit dem Finger nach. Fang beim grünen Punkt an.`);
  }

  App.register('letters', {
    icon: svg(`
      <path d="M26 86 L50 14 L74 86 M35 60 H65" fill="none" stroke="${C.sandDeep}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M26 86 L50 14 L62 50" fill="none" stroke="${C.terra}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="62" cy="50" r="7" fill="${C.sage}"/>`),
    round,
  });
})();
