/* Spiel: Memory mit wenigen Karten (Bereich: Gedächtnis & Logik) */
'use strict';

(() => {
  const { shuffle, h, svg, wait } = App.util;
  const C = App.colors;

  const POOL = ['apfel', 'ball', 'mond', 'sonne', 'fisch', 'haus', 'herz', 'baum', 'auto', 'tasse', 'krone', 'pilz', 'wolke', 'birne', 'hut', 'rakete'];
  const LEVELS = { 1: 3, 2: 4, 3: 5, 4: 6, 5: 8 };   // Anzahl Paare
  const LAYOUT = { 2: [2, 2], 3: [3, 2], 4: [4, 2], 5: [5, 2], 6: [4, 3], 8: [4, 4] };

  function round(ctx) {
    const pairs = LEVELS[ctx.level] || 2;
    const ids = shuffle(POOL).slice(0, pairs);
    const deck = shuffle(ids.concat(ids));
    const board = ctx.board;

    const cards = deck.map(id => {
      const el = h('button', { class: 'mcard', 'aria-label': 'Karte' },
        `<div class="in"><div class="face back"></div><div class="face front"><svg class="pic" viewBox="0 0 100 100">${App.pics[id].d}</svg></div></div>`);
      board.appendChild(el);
      const c = { id, el, open: false, matched: false };
      el.addEventListener('click', () => flip(c));
      return c;
    });

    let first = null, busy = false, mismatches = 0, found = 0;

    async function flip(c) {
      if (busy || c.open || c.matched || !ctx.alive) return;
      c.open = true;
      c.el.classList.add('open');
      if (!first) {
        first = c;
        // Sanfte Hilfe nach vielen Fehlversuchen: das passende Gegenstück schimmert
        if (mismatches >= pairs + 2) cards.find(x => x !== c && x.id === c.id).el.classList.add('hint');
        return;
      }
      const a = first, b = c;
      first = null;
      busy = true;
      cards.forEach(x => x.el.classList.remove('hint'));
      if (a.id === b.id) {
        await wait(500);
        a.matched = b.matched = true;
        a.el.classList.add('matched');
        b.el.classList.add('matched');
        found++;
        busy = false;
        if (found === pairs) {
          ctx.say(`${ctx.praise()} Alle Paare gefunden.`);
          ctx.complete(Math.max(0, mismatches - pairs), pairs + 1);
        } else {
          ctx.say(`${ctx.praise()} ${App.withArt(a.id)}.`);
        }
      } else {
        mismatches++;
        await wait(1400);
        if (!ctx.alive) return;
        a.open = b.open = false;
        a.el.classList.remove('open');
        b.el.classList.remove('open');
        await wait(400);
        busy = false;
      }
    }

    function layout() {
      const { w, h: bh } = ctx.size();
      const [cols, rows] = LAYOUT[pairs];
      const s = Math.min(w / cols * 0.8, bh / rows * 0.82, 210);
      const gx = Math.min(w / cols, s * 1.22), gy = Math.min(bh / rows, s * 1.18);
      cards.forEach((c, i) => {
        const r = Math.floor(i / cols), k = i % cols;
        const x = w / 2 + (k - (cols - 1) / 2) * gx - s / 2;
        const y = bh / 2 + (r - (rows - 1) / 2) * gy - s / 2;
        c.el.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px`;
      });
    }

    layout();
    ctx.onResize(layout);
    ctx.prompt('Finde die Paare.');
  }

  App.register('memory', {
    icon: svg(`
      <rect x="8" y="10" width="38" height="38" rx="9" fill="${C.sand}" stroke="${C.sandDeep}" stroke-width="3"/>
      <rect x="54" y="10" width="38" height="38" rx="9" fill="${C.cream}" stroke="${C.sandDeep}" stroke-width="3"/>
      <rect x="8" y="54" width="38" height="38" rx="9" fill="${C.cream}" stroke="${C.sandDeep}" stroke-width="3"/>
      <rect x="54" y="54" width="38" height="38" rx="9" fill="${C.sand}" stroke="${C.sandDeep}" stroke-width="3"/>
      <circle cx="73" cy="29" r="10" fill="${C.terra}"/><circle cx="27" cy="73" r="10" fill="${C.terra}"/>`),
    round,
  });
})();
