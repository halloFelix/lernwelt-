/* Spiel: Einkaufen – Einkaufsliste merken, dann die richtigen Dinge vom Regal in den Wagen ziehen
   (Bereich: Gedächtnis & Logik) */
'use strict';

(() => {
  const { shuffle, h, svg, wait } = App.util;
  const C = App.colors;

  const GOODS = ['apfel', 'banane', 'birne', 'brot', 'milch', 'kaese', 'ei', 'tomate', 'karotte',
    'kirschen', 'gurke', 'zitrone', 'fisch', 'melone', 'nuss', 'pilz', 'erdbeere', 'paprika', 'saft', 'honig', 'kuchen'];

  // list = Anzahl auf der Liste, shelf = Anzahl im Regal
  const LEVELS = {
    1: { list: 3, shelf: 9 },
    2: { list: 3, shelf: 12 },
    3: { list: 4, shelf: 14 },
    4: { list: 5, shelf: 16 },
    5: { list: 6, shelf: 18 },
  };

  const CART = svg(`
    <path d="M6 14 H20 L28 66 H84" fill="none" stroke="${C.greyDeep}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 24 H92 L84 58 H27 Z" fill="${C.cream}" stroke="${C.greyDeep}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 24 L42 58 M58 24 L57 58 M76 24 L72 58 M24 41 H88" stroke="${C.sandDeep}" stroke-width="3"/>
    <circle cx="36" cy="80" r="7" fill="${C.greyDeep}"/><circle cx="76" cy="80" r="7" fill="${C.greyDeep}"/>`, '0 0 100 92');

  const CHECK = svg('<path d="M24 52 L42 70 L76 32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>');

  // kleines Zettel-Symbol für die Ecke
  const NOTE_ICON = svg(`
    <rect x="22" y="10" width="56" height="80" rx="8" fill="#FBF7F0" stroke="${C.sandDeep}" stroke-width="4"/>
    <circle cx="36" cy="30" r="6" fill="${C.terra}"/><path d="M48 30 H66" stroke="${C.sandDeep}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="36" cy="50" r="6" fill="${C.ochre}"/><path d="M48 50 H66" stroke="${C.sandDeep}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="36" cy="70" r="6" fill="${C.sage}"/><path d="M48 70 H66" stroke="${C.sandDeep}" stroke-width="5" stroke-linecap="round"/>`);

  const names = ids => {
    const n = ids.map(id => App.pics[id].name);
    return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1];
  };

  let last = [];

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const pool = shuffle(GOODS.filter(g => !last.includes(g))).concat(shuffle(last));
    const list = pool.slice(0, cfg.list);
    const shelfIds = shuffle(list.concat(pool.slice(cfg.list, cfg.shelf)));
    last = list;
    const board = ctx.board;
    const listText = names(list);
    const noteSize = (w, bh) => Math.max(70, Math.min(140, (w * 0.84) / list.length - 26, bh * 0.34));

    /* -------- Phase 1: Einkaufsliste -------- */
    const note = h('div', { class: 'note' });
    list.forEach(id => note.appendChild(h('div', { class: 'note-item' }, App.pic(id))));
    const go = h('button', { class: 'go-btn', 'aria-label': 'Fertig gemerkt' }, CHECK);
    board.append(note, go);

    function layoutNote() {
      const { w, h: bh } = ctx.size();
      note.style.setProperty('--s', noteSize(w, bh) + 'px');
      note.style.left = '50%';
      note.style.top = bh * 0.38 + 'px';
      go.style.top = bh * 0.8 + 'px';
    }
    layoutNote();
    ctx.onResize(layoutNote);
    ctx.prompt(`Wir gehen einkaufen. Wir brauchen: ${listText}. Merk dir alles.`);

    go.addEventListener('click', async () => {
      if (go.disabled || !ctx.alive) return;
      go.disabled = true;
      note.classList.add('gone');
      go.classList.add('gone');
      await wait(650);
      if (!ctx.alive) return;
      note.remove();
      go.remove();
      shop();
    });

    /* -------- Phase 2: Regal und Einkaufswagen (Liste nur über den Zettel in der Ecke) -------- */
    function shop() {
      const drag = App.makeDrag(ctx);
      const shelf = h('div', { class: 'shelf' });
      const cart = h('div', { class: 'cart' }, CART);
      const listBtn = h('button', { class: 'list-btn', 'aria-label': 'Einkaufsliste ansehen' }, NOTE_ICON);
      board.append(shelf, cart, listBtn);

      const rows = shelfIds.length > 12 ? 3 : 2;
      const boards = Array.from({ length: rows }, () => {
        const b = h('div', { class: 'shelf-board' });
        shelf.appendChild(b);
        return b;
      });

      let errors = 0, peeks = 0, inCart = 0;
      let overlay = null, overlayNote = null;
      const got = new Set();
      const items = shelfIds.map(id => {
        const it = { id, el: h('div', { 'aria-label': App.pics[id].name }, App.pic(id)), x: 0, y: 0, hx: 0, hy: 0, s: 100, done: false, slot: -1 };
        board.appendChild(it.el);
        drag.add(it, { onDrop, canDrag: x => !x.done && !overlay });
        return it;
      });
      let cartRect = { x: 0, y: 0, w: 0, h: 0 };
      let slots = [];

      function layout() {
        const { w, h: bh } = ctx.size();
        // Regal links
        const sw = w * 0.66, sh = bh;
        shelf.style.cssText = `left:0;top:0;width:${sw}px;height:${sh}px`;
        const perRow = Math.ceil(items.length / rows);
        const s = Math.max(78, Math.min(sw / perRow * 0.8, sh / rows * 0.7, 140));
        const base = r => sh * (0.04 + (r + 1) * (0.91 / rows));
        boards.forEach((b, r) => { b.style.top = base(r) + 'px'; });
        items.forEach((it, i) => {
          const r = Math.floor(i / perRow), col = i % perRow;
          const inRow = Math.min(perRow, items.length - r * perRow);
          it.hx = sw / 2 + (col - (inRow - 1) / 2) * (sw * 0.94 / perRow);
          it.hy = base(r) - s * 0.42;
          drag.size(it, s);
          if (!it.done) { it.x = it.hx; it.y = it.hy; drag.snap(it); }
        });
        // Wagen rechts
        const cw = Math.min(w * 0.31, 340);
        const ch = cw * 0.92;
        const cx = w - cw, cy = (bh - ch) / 2 - 10;
        cart.style.cssText = `left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px`;
        cartRect = { x: cx, y: cy, w: cw, h: ch };
        // Plätze im Korb (Korbfläche ≈ x 22–92 %, y 24–58 % der Grafik)
        const n = list.length;
        const cols = Math.min(n, 3), crow = Math.ceil(n / 3);
        slots = [];
        for (let i = 0; i < n; i++) {
          const r = Math.floor(i / cols), c = i % cols;
          const inR = Math.min(cols, n - r * cols);
          slots.push({
            x: cx + cw * (0.56 + (c - (inR - 1) / 2) * (0.62 / cols)),
            y: cy + ch * (0.36 - (crow - 1 - r) * 0.18) - 6,
          });
        }
        items.filter(it => it.done).forEach(it => { it.x = slots[it.slot].x; it.y = slots[it.slot].y; drag.snap(it, 0.6); });
        if (overlay) layoutOverlay();
      }

      /* Ganze Einkaufsliste nochmal ansehen */
      function layoutOverlay() {
        const { w, h: bh } = ctx.size();
        overlayNote.style.setProperty('--s', noteSize(w, bh) + 'px');
      }
      function showList() {
        if (overlay || !ctx.alive) return;
        peeks++;
        overlay = h('div', { class: 'list-overlay' });
        overlayNote = h('div', { class: 'note' });
        list.forEach(id => overlayNote.appendChild(h('div', { class: 'note-item' + (got.has(id) ? ' got' : '') }, App.pic(id))));
        overlayNote.style.left = '50%';
        overlayNote.style.top = '50%';
        overlay.appendChild(overlayNote);
        layoutOverlay();
        board.appendChild(overlay);
        requestAnimationFrame(() => requestAnimationFrame(() => overlay && overlay.classList.add('show')));
        ctx.say(`Wir brauchen: ${listText}.`);
        overlay.addEventListener('click', () => {
          const o = overlay;
          overlay = null;
          o.classList.remove('show');
          setTimeout(() => o.remove(), 600);
        });
      }
      listBtn.addEventListener('click', showList);

      function onDrop(it) {
        if (!App.inRect(it.x, it.y, cartRect, it.s * 0.25)) { drag.home(it); return; }
        if (list.includes(it.id) && !it.done) {
          it.done = true;
          it.slot = inCart++;
          got.add(it.id);
          it.x = slots[it.slot].x;
          it.y = slots[it.slot].y;
          items.forEach(x => x.el.classList.remove('hint'));
          it.el.classList.add('placed', 'in-cart');
          drag.place(it, 0.6);
          if (inCart === list.length) {
            cart.classList.add('full');
            listBtn.classList.add('gone');
            ctx.say(`${ctx.praise()} Alles eingekauft.`);
            // Nachsehen auf der Liste zählt als kleine Hilfe
            ctx.complete(errors + peeks, 2);
          } else {
            ctx.say(`${ctx.praise()} ${App.withArt(it.id)}.`);
          }
          return;
        }
        // Nicht auf der Liste: ruhig zurück ins Regal
        errors++;
        drag.home(it);
        if (errors >= 3) {
          const missing = items.find(x => list.includes(x.id) && !x.done);
          if (missing) missing.el.classList.add('hint');
        }
      }

      layout();
      ctx.onResize(layout);
      ctx.setPrompt(`Wir brauchen: ${listText}.`);
      ctx.say('Leg die Sachen von der Liste in den Einkaufswagen.');
    }
  }

  App.register('shopping', {
    icon: svg(`
      <rect x="14" y="10" width="44" height="58" rx="6" fill="#FBF7F0" stroke="${C.sandDeep}" stroke-width="3"/>
      <circle cx="28" cy="26" r="7" fill="${C.terra}"/><path d="M40 26 H50" stroke="${C.sandDeep}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="28" cy="44" r="7" fill="${C.ochre}"/><path d="M40 44 H50" stroke="${C.sandDeep}" stroke-width="4" stroke-linecap="round"/>
      <path d="M44 56 H52 L56 82 H88" fill="none" stroke="${C.greyDeep}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M53 62 H92 L88 78 H55 Z" fill="${C.sage}"/>
      <circle cx="60" cy="90" r="4" fill="${C.greyDeep}"/><circle cx="84" cy="90" r="4" fill="${C.greyDeep}"/>`),
    round,
  });
})();
