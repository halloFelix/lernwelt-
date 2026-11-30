/* Spiel: Gegenstände nach Farbe in Körbe sortieren (Bereich: Formen & Farben) */
'use strict';

(() => {
  const { shuffle, h, svg } = App.util;
  const C = App.colors;

  // Gedämpfte, aber gut unterscheidbare Farben
  const COLORS = [
    { id: 'rot',  name: 'Rot',  c: '#C0705A', light: '#E7C3B6' },
    { id: 'gelb', name: 'Gelb', c: '#D9B25E', light: '#EEDDB5' },
    { id: 'gruen', name: 'Grün', c: '#8FA680', light: '#D3DDCB' },
    { id: 'blau', name: 'Blau', c: '#7895AA', light: '#CBD6DF' },
  ];

  // Spielzeug, einfarbig gezeichnet
  const TOYS = {
    ball: c => `<circle cx="50" cy="52" r="38" fill="${c}"/><path d="M14 46 C 34 58 66 58 86 46" stroke="#FBF7F0" stroke-width="4" fill="none" opacity=".7"/>`,
    klotz: c => `<rect x="16" y="16" width="68" height="68" rx="8" fill="${c}"/><rect x="30" y="30" width="40" height="40" rx="4" fill="#FBF7F0" opacity=".35"/>`,
    becher: c => `<path d="M22 22 H78 L70 86 H30 Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="M22 34 H78" stroke="#FBF7F0" stroke-width="4" opacity=".5"/>`,
    stern: c => `<polygon points="50,8 61,38 94,38 67,58 78,90 50,71 22,90 33,58 6,38 39,38" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
    fisch: c => `<path d="M68 50 L92 32 V68 Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="42" cy="50" rx="34" ry="22" fill="${c}"/><circle cx="24" cy="46" r="4" fill="#FBF7F0"/>`,
    herz: c => `<path d="M50 86 C 24 66 10 52 10 34 C 10 21 20 13 31 13 C 40 13 46 18 50 25 C 54 18 60 13 69 13 C 80 13 90 21 90 34 C 90 52 76 66 50 86 Z" fill="${c}"/>`,
    blume: c => `<g fill="${c}"><circle cx="50" cy="26" r="16"/><circle cx="74" cy="44" r="16"/><circle cx="65" cy="72" r="16"/><circle cx="35" cy="72" r="16"/><circle cx="26" cy="44" r="16"/></g><circle cx="50" cy="52" r="12" fill="#FBF7F0" opacity=".8"/>`,
    auto: c => `<path d="M10 64 V54 C 10 50 12 48 16 48 L28 32 C 30 30 32 28 36 28 H62 C 66 28 68 30 70 32 L80 48 H86 C 90 48 92 52 92 56 V64 Z" fill="${c}"/><circle cx="30" cy="68" r="10" fill="${C.greyDeep}"/><circle cx="72" cy="68" r="10" fill="${C.greyDeep}"/>`,
  };

  // Korb in zwei Ebenen: Henkel hinten, Korb vorne – so liegen die Dinge sichtbar *im* Korb
  const basketBack = () => svg(`<path d="M22 34 C 22 0 78 0 78 34" fill="none" stroke="#B5946A" stroke-width="5"/>`);
  const basketFront = col => svg(`
    <path d="M8 40 H92 L82 94 H18 Z" fill="#C9A97E" stroke="#C9A97E" stroke-width="4" stroke-linejoin="round"/>
    <path d="M13 56 H87 M15 70 H85 M17 83 H83" stroke="#B5946A" stroke-width="3"/>
    <path d="M30 40 L34 94 M50 40 V94 M70 40 L66 94" stroke="#B5946A" stroke-width="3"/>
    <rect x="4" y="32" width="92" height="18" rx="8" fill="${col.c}"/>`);

  const LEVELS = {
    1: { colors: 3, items: 6 },
    2: { colors: 3, items: 8 },
    3: { colors: 4, items: 8 },
    4: { colors: 4, items: 10 },
    5: { colors: 4, items: 12 },
  };

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const cols = shuffle(COLORS).slice(0, cfg.colors);
    // jede Farbe mindestens einmal, Rest zufällig; Spielzeuge wechseln
    const colorList = shuffle(cols.concat(Array.from({ length: cfg.items - cols.length }, (_, i) => cols[i % cols.length])));
    const toyKeys = shuffle(Object.keys(TOYS));
    const board = ctx.board;
    const drag = App.makeDrag(ctx);

    const baskets = cols.map(col => {
      const back = h('div', { class: 'basket' }, basketBack());
      const el = h('div', { class: 'basket front', 'aria-label': col.name }, basketFront(col));
      board.append(back, el);
      return { col, el, back, rect: null, count: 0 };
    });
    let errors = 0, placed = 0;
    const items = colorList.map((col, i) => {
      const it = { col, el: h('div', null, svg(TOYS[toyKeys[i % toyKeys.length]](col.c))), x: 0, y: 0, hx: 0, hy: 0, s: 100, done: false, errors: 0, b: null, k: 0 };
      board.appendChild(it.el);
      drag.add(it, { onDrop, canDrag: x => !x.done });
      return it;
    });

    function inBasketPos(b, k) {
      const r = b.rect;
      const row = Math.floor(k / 3), c = k % 3;
      return { x: r.x + r.w * (0.3 + c * 0.2 + row * 0.1), y: r.y + r.h * (0.22 - row * 0.09) };
    }

    function layout() {
      const { w, h: bh } = ctx.size();
      const n = baskets.length;
      const bw = Math.min(w / n * 0.62, bh * 0.34, 240);
      baskets.forEach((b, i) => {
        const x = w / n * (i + 0.5) - bw / 2, y = bh * 0.06;
        b.el.style.cssText = b.back.style.cssText = `left:${x}px;top:${y}px;width:${bw}px;height:${bw}px`;
        b.rect = { x, y, w: bw, h: bw };
      });
      const m = items.length;
      const rows = m > 5 ? 2 : 1;
      const perRow = Math.ceil(m / rows);
      const s = Math.max(88, Math.min(w / perRow * 0.6, bh * 0.2, 130));
      items.forEach((it, i) => {
        const r = Math.floor(i / perRow), c = i % perRow;
        const inRow = r === 0 ? perRow : m - perRow;
        it.hx = w / 2 + (c - (inRow - 1) / 2) * (w / perRow) * 0.92;
        it.hy = rows === 1 ? bh * 0.74 : bh * (0.62 + r * 0.24);
        drag.size(it, s);
        if (it.done) { const p = inBasketPos(it.b, it.k); it.x = p.x; it.y = p.y; drag.snap(it, 0.6); }
        else { it.x = it.hx; it.y = it.hy; drag.snap(it); }
      });
    }

    function onDrop(it) {
      const target = baskets.find(b => App.inRect(it.x, it.y, b.rect, it.s * 0.2));
      if (!target) { drag.home(it); return; }
      const right = baskets.find(b => b.col === it.col);
      if (target === right) {
        it.done = true;
        it.b = target;
        it.k = target.count++;
        const p = inBasketPos(target, it.k);
        it.x = p.x; it.y = p.y;
        right.el.classList.remove('hint');
        it.el.classList.add('placed');
        drag.place(it, 0.6);
        placed++;
        if (placed === items.length) {
          ctx.say(`${ctx.praise()} Alles sortiert.`);
          ctx.complete(errors, 3);
        } else {
          ctx.say(`${ctx.praise()} ${it.col.name}.`);
        }
        return;
      }
      it.errors++;
      errors++;
      if (it.errors >= 2) right.el.classList.add('hint');
      drag.home(it);
    }

    layout();
    ctx.onResize(layout);
    ctx.prompt('Leg jedes Ding in den Korb mit der gleichen Farbe.');
  }

  App.register('colors', {
    icon: svg(`
      <path d="M10 56 H52 L46 90 H16 Z" fill="#C9A97E"/><rect x="8" y="50" width="46" height="10" rx="4" fill="#C0705A"/>
      <path d="M54 56 H92 L86 90 H60 Z" fill="#C9A97E"/><rect x="52" y="50" width="42" height="10" rx="4" fill="#7895AA"/>
      <circle cx="30" cy="30" r="14" fill="#C0705A"/><rect x="60" y="16" width="26" height="26" rx="5" fill="#7895AA"/>`),
    round,
  });
})();
