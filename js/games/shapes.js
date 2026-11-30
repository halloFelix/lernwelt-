/* Spiel: Formen in passende Umrisse ziehen (Bereich: Formen & Farben) */
'use strict';

(() => {
  const { shuffle, pick, h, svg } = App.util;
  const C = App.colors;

  function poly(cx, cy, points, rOuter, rInner, rot = -90) {
    const pts = [];
    const total = rInner ? points * 2 : points;
    for (let i = 0; i < total; i++) {
      const r = rInner && i % 2 ? rInner : rOuter;
      const a = (rot + (360 / total) * i) * Math.PI / 180;
      pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
    }
    return `<polygon points="${pts.join(' ')}"/>`;
  }

  // Alle Formen im Raster 0..100, Mittelpunkt (50,50)
  const SHAPES = {
    circle:   { name: 'Kreis',     art: 'Der', d: '<circle cx="50" cy="50" r="43"/>' },
    square:   { name: 'Quadrat',   art: 'Das', d: '<rect x="12" y="12" width="76" height="76" rx="6"/>' },
    triangle: { name: 'Dreieck',   art: 'Das', d: '<polygon points="50,9 93,85 7,85"/>' },
    star:     { name: 'Stern',     art: 'Der', d: poly(50, 54, 5, 47, 21) },
    heart:    { name: 'Herz',      art: 'Das', d: '<path d="M50 88 C 22 68 7 52 7 33 C 7 19 18 10 30 10 C 39 10 46 15 50 23 C 54 15 61 10 70 10 C 82 10 93 19 93 33 C 93 52 78 68 50 88 Z"/>' },
    semi:     { name: 'Halbkreis', art: 'Der', d: '<path d="M6 72 A44 44 0 0 1 94 72 Z"/>' },
    oval:     { name: 'Oval',      art: 'Das', d: '<ellipse cx="50" cy="50" rx="45" ry="28"/>' },
    rect:     { name: 'Rechteck',  art: 'Das', d: '<rect x="5" y="26" width="90" height="48" rx="6"/>' },
    diamond:  { name: 'Raute',     art: 'Die', d: '<polygon points="50,5 86,50 50,95 14,50"/>' },
    hexagon:  { name: 'Sechseck',  art: 'Das', d: poly(50, 50, 6, 46, 0, 0) },
  };

  // Stufen: Anzahl Formen und welche Formen vorkommen dürfen
  const LEVELS = {
    1: { n: 3, pool: ['circle', 'square', 'triangle', 'star', 'heart'] },
    2: { n: 4, pool: ['circle', 'square', 'triangle', 'star', 'heart', 'semi', 'diamond'] },
    3: { n: 4, pool: Object.keys(SHAPES) },
    4: { n: 5, pool: Object.keys(SHAPES), similar: true },
    5: { n: 6, pool: Object.keys(SHAPES), similar: true },
  };
  const SIMILAR = [['circle', 'oval'], ['square', 'rect'], ['square', 'diamond'], ['circle', 'hexagon'], ['circle', 'semi']];
  const PIECE_COLORS = [C.terra, C.sage, C.ochre, C.stone, C.rose];

  const shapeSvg = (key, fill, stroke) =>
    svg(`<g fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round">${SHAPES[key].d}</g>`);

  let cleanup = null;

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    let keys;
    if (cfg.similar) {
      const pair = pick(SIMILAR);
      keys = pair.concat(shuffle(cfg.pool.filter(k => !pair.includes(k))).slice(0, cfg.n - 2));
    } else {
      keys = shuffle(cfg.pool).slice(0, cfg.n);
    }
    const holeOrder = shuffle(keys);
    let pieceOrder = shuffle(keys);
    if (keys.length > 1 && pieceOrder.every((k, i) => k === holeOrder[i])) pieceOrder = pieceOrder.slice(1).concat(pieceOrder[0]);
    const colors = shuffle(PIECE_COLORS);

    const board = ctx.board;
    const holes = holeOrder.map(k => {
      const el = h('div', { class: 'hole' }, shapeSvg(k, C.hole, C.holeEdge));
      board.appendChild(el);
      return { key: k, el, x: 0, y: 0, filled: false };
    });
    const pieces = pieceOrder.map((k, i) => {
      const el = h('div', { class: 'piece', 'aria-label': SHAPES[k].name }, shapeSvg(k, colors[i], colors[i]));
      board.appendChild(el);
      return { key: k, el, x: 0, y: 0, hx: 0, hy: 0, placed: false, errors: 0 };
    });

    let s = 100;
    let totalErrors = 0;
    let dragging = null;

    const place = (p, scale = 1) => {
      p.el.style.transform = `translate(${p.x - s / 2}px, ${p.y - s / 2}px) scale(${scale})`;
    };

    function layout() {
      const { w, h: bh } = ctx.size();
      const n = keys.length;
      s = Math.max(110, Math.min(w / n * 0.72, bh * 0.36, 230));
      holes.forEach((ho, i) => {
        ho.x = w / n * (i + 0.5);
        ho.y = bh * 0.27;
        ho.el.style.width = ho.el.style.height = s + 'px';
        ho.el.style.transform = `translate(${ho.x - s / 2}px, ${ho.y - s / 2}px)`;
      });
      pieces.forEach((p, i) => {
        p.hx = w / n * (i + 0.5);
        p.hy = bh * 0.76;
        p.el.style.width = p.el.style.height = s + 'px';
        if (p.placed) { const ho = holes.find(x => x.key === p.key); p.x = ho.x; p.y = ho.y; }
        else if (p !== dragging) { p.x = p.hx; p.y = p.hy; }
        p.el.style.transition = 'none';
        place(p);
        void p.el.offsetWidth;
        p.el.style.transition = '';
      });
    }

    function drop(p) {
      let best = null, bestD = Infinity;
      holes.forEach(ho => {
        const d = Math.hypot(ho.x - p.x, ho.y - p.y);
        if (d < bestD) { bestD = d; best = ho; }
      });
      const near = best && bestD < s * 0.6;
      // Großzügig: liegt die Form nahe genug am richtigen Loch, rastet sie trotzdem ein
      const right = holes.find(ho => ho.key === p.key);
      const nearRight = Math.hypot(right.x - p.x, right.y - p.y) < s * 0.62;

      if (nearRight) {
        p.placed = true;
        right.filled = true;
        right.el.classList.remove('hint');
        p.x = right.x; p.y = right.y;
        place(p);
        p.el.classList.add('placed');
        const sh = SHAPES[p.key];
        ctx.say(`${ctx.praise()} ${sh.art} ${sh.name}.`);
        if (pieces.every(x => x.placed)) ctx.complete(totalErrors, 3);
        return;
      }
      if (near && !best.filled) {
        // falsches Loch: kein Ton, kein Rot – einfach sanft zurückgleiten
        p.errors++;
        totalErrors++;
        if (p.errors >= 2) right.el.classList.add('hint');
      }
      p.x = p.hx; p.y = p.hy;
      place(p);
    }

    pieces.forEach(p => {
      let start = null;
      p.el.addEventListener('pointerdown', e => {
        if (p.placed || dragging || !ctx.alive) return;
        e.preventDefault();
        dragging = p;
        try { p.el.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
        start = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: p.x, y: p.y };
        p.el.classList.add('dragging');
        place(p, 1.05);
      });
      p.el.addEventListener('pointermove', e => {
        if (!start || e.pointerId !== start.id) return;
        const { w, h: bh } = ctx.size();
        p.x = Math.max(s * 0.3, Math.min(w - s * 0.3, start.x + e.clientX - start.cx));
        p.y = Math.max(s * 0.3, Math.min(bh - s * 0.3, start.y + e.clientY - start.cy));
        place(p, 1.05);
      });
      const end = e => {
        if (!start || e.pointerId !== start.id) return;
        start = null;
        dragging = null;
        p.el.classList.remove('dragging');
        drop(p);
      };
      p.el.addEventListener('pointerup', end);
      p.el.addEventListener('pointercancel', end);
    });

    layout();
    ctx.onResize(layout);
    cleanup = () => { dragging = null; };
    ctx.prompt(ctx.level <= 1 ? 'Schieb jede Form in ihr Loch.' : 'Wohin passen die Formen?');
  }

  App.register('shapes', {
    icon: svg(`
      <circle cx="30" cy="34" r="20" fill="${C.terra}"/>
      <polygon points="72,14 92,50 52,50" fill="${C.sage}" stroke="${C.sage}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="18" y="60" width="32" height="32" rx="4" fill="${C.hole}" stroke="${C.holeEdge}" stroke-width="3"/>
      <rect x="56" y="60" width="32" height="32" rx="4" fill="${C.ochre}"/>`),
    round,
    stop() { if (cleanup) cleanup(); },
  });
})();
