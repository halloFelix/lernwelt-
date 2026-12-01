/* Spiel: Tierpuzzle – Teile an den richtigen Platz ziehen, danach zeigt das Tier eine Aktion
   (Bereich: Spiel & Spaß) */
'use strict';

(() => {
  const { shuffle, h, svg, wait } = App.util;
  const C = App.colors;

  // n = Teile pro Seite, ghost = blasses Vorlagebild im Rahmen
  const LEVELS = {
    1: { n: 2, ghost: true },
    2: { n: 3, ghost: true },
    3: { n: 3, ghost: false },
    4: { n: 4, ghost: true },
    5: { n: 4, ghost: false },
  };

  let order = [];
  const nextAnimal = () => { if (!order.length) order = shuffle(Object.keys(App.animals)); return order.pop(); };

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const n = cfg.n;
    const id = nextAnimal();
    const board = ctx.board;
    const drag = App.makeDrag(ctx);

    const frame = h('div', { class: 'pz-frame' });
    const ghost = h('div', { class: 'pz-ghost' }, App.sceneSvg(id));
    if (cfg.ghost) frame.appendChild(ghost);
    const cells = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const el = h('div', { class: 'pz-cell' });
      frame.appendChild(el);
      cells.push({ r, c, el, x: 0, y: 0, filled: false });
    }
    const full = h('div', { class: 'pz-full' }, App.sceneSvg(id));
    board.append(frame, full);

    let errors = 0, placed = 0, F = 0, cell = 0, fx = 0, fy = 0;
    const pieces = shuffle(cells.map(cl => cl)).map(target => {
      const el = h('div', { class: 'pz-piece' }, `<div class="pz-img">${App.sceneSvg(id)}</div>`);
      board.appendChild(el);
      const it = { target, el, x: 0, y: 0, hx: 0, hy: 0, s: 100, hs: 1, done: false, errors: 0 };
      drag.add(it, { onDrop, canDrag: x => !x.done });
      return it;
    });

    function layout() {
      const { w, h: bh } = ctx.size();
      F = Math.min(bh * 0.94, w * 0.5);
      cell = F / n;
      fx = w * 0.04;
      fy = (bh - F) / 2;
      frame.style.cssText = `left:${fx}px;top:${fy}px;width:${F}px;height:${F}px`;
      full.style.cssText = `left:${fx}px;top:${fy}px;width:${F}px;height:${F}px`;
      cells.forEach(cl => {
        cl.x = fx + (cl.c + 0.5) * cell;
        cl.y = fy + (cl.r + 0.5) * cell;
        cl.el.style.cssText = `left:${cl.c * cell}px;top:${cl.r * cell}px;width:${cell}px;height:${cell}px`;
      });
      // Ablage rechts: Raster, Teile ggf. etwas verkleinert
      const ax = fx + F + w * 0.04, aw = w - ax, total = pieces.length;
      const cols = Math.ceil(Math.sqrt(total * aw / bh));
      const rows = Math.ceil(total / cols);
      const slot = Math.min(aw / cols, bh / rows);
      const hs = Math.min(1, (slot * 0.86) / cell);
      pieces.forEach((it, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        it.hx = ax + (c + 0.5) * (aw / cols);
        it.hy = (bh - rows * slot) / 2 + (r + 0.5) * slot;
        it.hs = hs;
        drag.size(it, cell);
        const img = it.el.firstChild;
        img.style.cssText = `width:${F}px;height:${F}px;left:${-it.target.c * cell}px;top:${-it.target.r * cell}px`;
        if (it.done) { it.x = it.target.x; it.y = it.target.y; drag.snap(it); }
        else { it.x = it.hx; it.y = it.hy; drag.snap(it, it.hs); }
      });
    }

    const goHome = it => { it.x = it.hx; it.y = it.hy; drag.place(it, it.hs); };

    async function onDrop(it) {
      // nächstgelegene Zelle bestimmen
      let best = null, bd = Infinity;
      cells.forEach(cl => { const d = Math.hypot(cl.x - it.x, cl.y - it.y); if (d < bd) { bd = d; best = cl; } });
      const t = it.target;
      if (Math.hypot(t.x - it.x, t.y - it.y) < cell * 0.45) {
        it.done = true;
        t.filled = true;
        t.el.classList.remove('hint');
        it.x = t.x; it.y = t.y;
        it.el.classList.add('placed');
        drag.place(it, 1);
        placed++;
        if (placed === pieces.length) return finish();
        return;
      }
      if (best && bd < cell * 0.45 && !best.filled) {
        errors++;
        it.errors++;
        if (it.errors >= 2) t.el.classList.add('hint');
      }
      goHome(it);
    }

    async function finish() {
      await wait(500);
      if (!ctx.alive) return;
      full.classList.add('show');
      await wait(700);
      if (!ctx.alive) return;
      pieces.forEach(p => p.el.classList.add('hidden'));
      App.playAnimal(full.querySelector('svg'));
      ctx.say(`Super, das Puzzle ist fertig! ${App.animals[id].line}`);
      await ctx.speechDone();
      await wait(2500);
      ctx.complete(errors, Math.max(2, n));
    }

    full.addEventListener('pointerdown', () => { if (full.classList.contains('show')) App.playAnimal(full.querySelector('svg')); });

    layout();
    ctx.onResize(layout);
    ctx.prompt(n === 2 ? 'Leg die Teile in den Rahmen. Wer versteckt sich im Bild?' : 'Leg das Tierpuzzle zusammen.');
  }

  App.register('puzzle', {
    icon: svg(`
      <rect x="10" y="10" width="38" height="38" rx="4" fill="${C.sage}"/>
      <rect x="52" y="10" width="38" height="38" rx="4" fill="#DCE5E6"/>
      <rect x="10" y="52" width="38" height="38" rx="4" fill="#C3CFB4"/>
      <rect x="58" y="58" width="38" height="38" rx="4" fill="${C.terra}" transform="rotate(8 77 77)"/>
      <circle cx="44" cy="44" r="14" fill="#D3CABF"/><circle cx="40" cy="42" r="2.5" fill="#4E4740"/><circle cx="49" cy="42" r="2.5" fill="#4E4740"/>`),
    round,
  });
})();
