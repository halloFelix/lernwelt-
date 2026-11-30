/* Spiel: Muster fortsetzen – Farb- und Formreihen (Bereich: Gedächtnis & Logik) */
'use strict';

(() => {
  const { shuffle, pick, h, svg } = App.util;
  const C = App.colors;

  const COLS = [C.terra, C.sage, C.ochre, '#7895AA'];
  const SHAPES = Object.keys(App.shapes);

  // unit = Grundmuster (Indizes in die Zeichenliste), kinds = wie sich die Zeichen unterscheiden
  const LEVELS = {
    1: { units: [[0, 1]], kind: 'both', opts: 3 },
    2: { units: [[0, 0, 1], [0, 1, 1]], kind: 'both', opts: 3 },
    3: { units: [[0, 1, 2], [0, 0, 1, 1]], kind: 'both', opts: 3 },
    4: { units: [[0, 1, 2], [0, 1, 0, 2], [0, 0, 1, 1]], kind: 'shape', opts: 4 },
    5: { units: [[0, 1, 2, 3], [0, 1, 1, 2], [0, 0, 1, 2, 2]], kind: 'shape', opts: 4 },
  };

  function makeTokens(kind, n) {
    const cs = shuffle(COLS), ss = shuffle(SHAPES);
    const shape = pick(['circle', 'square', 'heart']);
    const color = pick(COLS);
    return Array.from({ length: n }, (_, i) => ({
      shape: kind === 'color' ? shape : ss[i],
      color: kind === 'shape' ? color : cs[i],
    }));
  }
  const same = (a, b) => a.shape === b.shape && a.color === b.color;

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const unit = pick(cfg.units);
    const kinds = Math.max(...unit) + 1;
    const tokens = makeTokens(cfg.kind, Math.max(kinds, cfg.opts));
    const len = Math.min(10, Math.max(5, unit.length * 2 + 1));
    const seq = Array.from({ length: len + 1 }, (_, i) => tokens[unit[i % unit.length]]);
    const answer = seq[len];
    const shown = seq.slice(0, len);
    // Auswahl: richtige Lösung + andere Zeichen
    const options = shuffle([answer].concat(tokens.filter(t => !same(t, answer)).slice(0, cfg.opts - 1)));

    const board = ctx.board;
    const drag = App.makeDrag(ctx);
    const row = shown.map(t => {
      const el = h('div', { class: 'thing' }, App.shapeSvg(t.shape, t.color));
      board.appendChild(el);
      return el;
    });
    const slot = h('div', { class: 'slot' });
    board.appendChild(slot);
    let slotPos = { x: 0, y: 0 }, size = 100;

    let errors = 0, done = false;
    const items = options.map(t => {
      const it = { t, el: h('div', null, App.shapeSvg(t.shape, t.color)), x: 0, y: 0, hx: 0, hy: 0, s: 100 };
      board.appendChild(it.el);
      drag.add(it, { onDrop, canDrag: () => !done });
      return it;
    });

    function layout() {
      const { w, h: bh } = ctx.size();
      const n = len + 1;
      size = Math.min(w / n * 0.78, bh * 0.2, 130);
      const gap = w / n;
      const y = bh * 0.3;
      row.forEach((el, i) => {
        const x = gap * (i + 0.5);
        el.style.cssText = `width:${size}px;height:${size}px;transform:translate(${x - size / 2}px,${y - size / 2}px)`;
      });
      slotPos = { x: gap * (len + 0.5), y };
      const sp = size * 1.12;
      slot.style.cssText = `left:${slotPos.x - sp / 2}px;top:${y - sp / 2}px;width:${sp}px;height:${sp}px`;
      const k = items.length;
      const os = Math.max(96, size * 1.1);
      items.forEach((it, i) => {
        it.hx = w / 2 + (i - (k - 1) / 2) * os * 1.6;
        it.hy = bh * 0.74;
        drag.size(it, os);
        if (it.placed) { it.x = slotPos.x; it.y = slotPos.y; drag.snap(it, size / os); }
        else { it.x = it.hx; it.y = it.hy; drag.snap(it); }
      });
    }

    function onDrop(it) {
      const near = Math.hypot(it.x - slotPos.x, it.y - slotPos.y) < size * 0.9;
      if (!near) { drag.home(it); return; }
      if (same(it.t, answer)) {
        done = true;
        it.placed = true;
        it.x = slotPos.x; it.y = slotPos.y;
        it.el.classList.add('placed');
        slot.classList.remove('hint');
        slot.classList.add('filled');
        drag.place(it, size / it.s);
        items.forEach(o => { if (o !== it) o.el.classList.add('fade'); });
        ctx.say(ctx.praise());
        ctx.complete(errors, 2);
        return;
      }
      errors++;
      drag.home(it);
      if (errors >= 2) items.find(o => same(o.t, answer)).el.classList.add('hint');
    }

    layout();
    ctx.onResize(layout);
    ctx.prompt('Was kommt als Nächstes? Zieh es in die Lücke.');
  }

  App.register('pattern', {
    icon: svg(`
      <circle cx="14" cy="50" r="10" fill="${C.terra}"/><rect x="30" y="40" width="20" height="20" rx="3" fill="${C.sage}"/>
      <circle cx="66" cy="50" r="10" fill="${C.terra}"/>
      <rect x="78" y="38" width="18" height="24" rx="5" fill="none" stroke="${C.sandDeep}" stroke-width="3" stroke-dasharray="5 4"/>`),
    round,
  });
})();
