/* Spiel: Einkaufen – Einkaufsliste merken, dann die richtigen Dinge vom Regal in den Wagen ziehen
   (Bereich: Gedächtnis & Logik) */
'use strict';

(() => {
  const { shuffle, h, svg, wait } = App.util;
  const C = App.colors;

  const GOODS = ['apfel', 'banane', 'birne', 'brot', 'milch', 'kaese', 'ei', 'tomate', 'karotte',
    'kirschen', 'gurke', 'zitrone', 'fisch', 'melone', 'nuss'];

  // list = Anzahl auf der Liste, shelf = Anzahl im Regal, peek = kleine Liste bleibt sichtbar
  const LEVELS = {
    1: { list: 1, shelf: 3, peek: true },
    2: { list: 2, shelf: 4, peek: true },
    3: { list: 2, shelf: 6, peek: false },
    4: { list: 3, shelf: 8, peek: false },
    5: { list: 4, shelf: 10, peek: false },
  };

  const CART = svg(`
    <path d="M6 14 H20 L28 66 H84" fill="none" stroke="${C.greyDeep}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 24 H92 L84 58 H27 Z" fill="${C.cream}" stroke="${C.greyDeep}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 24 L42 58 M58 24 L57 58 M76 24 L72 58 M24 41 H88" stroke="${C.sandDeep}" stroke-width="3"/>
    <circle cx="36" cy="80" r="7" fill="${C.greyDeep}"/><circle cx="76" cy="80" r="7" fill="${C.greyDeep}"/>`, '0 0 100 92');

  const CHECK = svg('<path d="M24 52 L42 70 L76 32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>');

  const names = ids => {
    const n = ids.map(id => App.pics[id].name);
    return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1];
  };

  let last = [];

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const pool = shuffle(GOODS.filter(g => !last.includes(g)).concat(last));
    const list = pool.slice(0, cfg.list);
    const shelfIds = shuffle(list.concat(pool.slice(cfg.list).slice(0, cfg.shelf - cfg.list)));
    last = list;
    const board = ctx.board;
    const listText = names(list);

    /* -------- Phase 1: Einkaufsliste -------- */
    const note = h('div', { class: 'note' });
    list.forEach(id => note.appendChild(h('div', { class: 'note-item' }, App.pic(id))));
    const go = h('button', { class: 'go-btn', 'aria-label': 'Fertig gemerkt' }, CHECK);
    board.append(note, go);

    function layoutNote() {
      const { w, h: bh } = ctx.size();
      const s = Math.min(150, (w * 0.8) / list.length - 24, bh * 0.36);
      note.style.setProperty('--s', s + 'px');
      note.style.left = '50%';
      note.style.top = bh * 0.38 + 'px';
      go.style.top = bh * 0.8 + 'px';
    }
    layoutNote();
    ctx.onResize(layoutNote);
    ctx.prompt(list.length === 1
      ? `Wir gehen einkaufen. Wir brauchen: ${listText}. Merk es dir.`
      : `Wir gehen einkaufen. Wir brauchen: ${listText}. Merk dir alles.`);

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

    /* -------- Phase 2: Regal und Einkaufswagen -------- */
    function shop() {
      const drag = App.makeDrag(ctx);
      const shelf = h('div', { class: 'shelf' });
      const cart = h('div', { class: 'cart' }, CART);
      board.append(shelf, cart);

      let mini = null;
      if (cfg.peek) {
        mini = h('div', { class: 'note mini' });
        list.forEach(id => mini.appendChild(h('div', { class: 'note-item', 'data-id': id }, App.pic(id))));
        board.appendChild(mini);
      }

      let errors = 0;
      let inCart = 0;
      const items = shelfIds.map(id => {
        const it = { id, el: h('div', { 'aria-label': App.pics[id].name }, App.pic(id)), x: 0, y: 0, hx: 0, hy: 0, s: 100, done: false, slot: -1 };
        board.appendChild(it.el);
        drag.add(it, { onDrop, canDrag: x => !x.done });
        return it;
      });
      let cartRect = { x: 0, y: 0, w: 0, h: 0 };
      let slots = [];

      function layout() {
        const { w, h: bh } = ctx.size();
        const top = cfg.peek ? 96 : 0;
        // Regal links
        const sw = w * 0.62, sh = bh - top;
        shelf.style.cssText = `left:0;top:${top}px;width:${sw}px;height:${sh}px`;
        const perRow = Math.ceil(items.length / 2);
        const s = Math.max(90, Math.min(sw / perRow * 0.78, sh / 2 * 0.74, 150));
        items.forEach((it, i) => {
          const row = Math.floor(i / perRow), col = i % perRow;
          const inRow = row === 0 ? perRow : items.length - perRow;
          it.hx = sw / 2 + (col - (inRow - 1) / 2) * (sw / perRow);
          it.hy = top + sh * (row === 0 ? 0.47 : 0.93) - s * 0.42;
          drag.size(it, s);
          if (!it.done) { it.x = it.hx; it.y = it.hy; drag.snap(it); }
        });
        // Wagen rechts
        const cw = Math.min(w * 0.33, 360);
        const ch = cw * 0.92;
        const cx = w - cw, cy = top + (sh - ch) / 2 + 20;
        cart.style.cssText = `left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px`;
        cartRect = { x: cx, y: cy, w: cw, h: ch };
        // Plätze im Korb (Korbfläche ≈ x 22–92 %, y 24–58 % der Grafik)
        const n = list.length;
        const cols = Math.min(n, 3), rows = Math.ceil(n / 3);
        slots = [];
        for (let i = 0; i < n; i++) {
          const r = Math.floor(i / cols), c = i % cols;
          const inR = Math.min(cols, n - r * cols);
          slots.push({
            x: cx + cw * (0.56 + (c - (inR - 1) / 2) * (0.66 / cols)),
            y: cy + ch * (0.36 - (rows - 1 - r) * 0.2) - 6,
          });
        }
        items.filter(it => it.done).forEach(it => { it.x = slots[it.slot].x; it.y = slots[it.slot].y; drag.snap(it, 0.62); });
        if (mini) {
          const ms = 64;
          mini.style.setProperty('--s', ms + 'px');
          mini.style.left = sw / 2 + 'px';
          mini.style.top = '44px';
        }
      }

      function onDrop(it) {
        if (!App.inRect(it.x, it.y, cartRect, it.s * 0.25)) { drag.home(it); return; }
        if (list.includes(it.id) && !it.done) {
          it.done = true;
          it.slot = inCart++;
          it.x = slots[it.slot].x;
          it.y = slots[it.slot].y;
          it.el.classList.remove('hint');
          it.el.classList.add('placed', 'in-cart');
          drag.place(it, 0.62);
          if (mini) mini.querySelector(`[data-id="${it.id}"]`).classList.add('got');
          if (inCart === list.length) {
            cart.classList.add('full');
            ctx.say(`${ctx.praise()} Alles eingekauft.`);
            ctx.complete(errors, 2);
          } else {
            ctx.say(`${ctx.praise()} ${App.withArt(it.id)}.`);
          }
          return;
        }
        // Nicht auf der Liste: ruhig zurück ins Regal
        errors++;
        drag.home(it);
        if (errors >= 2) {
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
