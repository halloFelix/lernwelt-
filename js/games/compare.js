/* Spiel: Zwei Mengen vergleichen – „Wo sind mehr?" (Bereich: Zahlen & Mengen) */
'use strict';

(() => {
  const { shuffle, pick, rand, h, svg } = App.util;
  const C = App.colors;

  const THINGS = [
    { id: 'apfel', pl: 'Äpfel' }, { id: 'birne', pl: 'Birnen' }, { id: 'nuss', pl: 'Nüsse' },
    { id: 'pilz', pl: 'Pilze' }, { id: 'blatt', pl: 'Blätter' }, { id: 'kirschen', pl: 'Kirschen' },
  ];

  // a/b = Bereich der Mengen, diff = Mindestabstand, fewer = manchmal „Wo sind weniger?", trick = kleinere Menge größer gezeichnet
  const LEVELS = {
    1: { min: 1, max: 6,  diff: 2, fewer: false, trick: false },
    2: { min: 2, max: 8,  diff: 1, fewer: true,  trick: false },
    3: { min: 2, max: 9,  diff: 1, fewer: true,  trick: true },
    4: { min: 3, max: 10, diff: 1, fewer: true,  trick: true },
    5: { min: 5, max: 12, diff: 1, fewer: true,  trick: true },
  };

  let lastThing = null;

  function grid(n) {
    const cols = n <= 3 ? n : n <= 4 ? 2 : n <= 9 ? 3 : 4;
    return { cols, rows: Math.ceil(n / cols) };
  }

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    let a, b;
    do { a = rand(cfg.min, cfg.max); b = rand(cfg.min, cfg.max); } while (Math.abs(a - b) < cfg.diff);
    const askFewer = cfg.fewer && Math.random() < 0.4;
    const target = askFewer ? (a < b ? 0 : 1) : (a > b ? 0 : 1);
    const thing = pick(THINGS.filter(t => t !== lastThing));
    lastThing = thing;
    const board = ctx.board;

    let errors = 0, done = false;
    const sides = [a, b].map((n, i) => {
      const el = h('button', { class: 'card side', 'aria-label': String(n) });
      el.addEventListener('click', () => {
        if (done || !ctx.alive) return;
        if (i === target) {
          done = true;
          sides.forEach(s => s.el.classList.remove('hint'));
          el.classList.add('right');
          ctx.say(`${ctx.praise()} ${App.cap(['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'][n])}${n === 1 ? '' : ' ' + thing.pl}.`);
          ctx.complete(errors, 2);
        } else {
          errors++;
          el.classList.add('press');
          setTimeout(() => el.classList.remove('press'), 380);
          if (errors >= 1) sides[target].el.classList.add('hint');
        }
      });
      board.appendChild(el);
      return { n, el };
    });

    function layout() {
      const { w, h: bh } = ctx.size();
      const sw = Math.min(w * 0.44, 520), sh = Math.min(bh * 0.86, 560);
      const small = Math.min(a, b);
      sides.forEach((s, i) => {
        const x = i === 0 ? w / 2 - sw - w * 0.03 : w / 2 + w * 0.03;
        s.el.style.cssText = `left:${x}px;top:${(bh - sh) / 2}px;width:${sw}px;height:${sh}px;border-radius:40px;display:block`;
        const { cols, rows } = grid(s.n);
        // „Trick": die kleinere Menge wird größer gezeichnet, damit man wirklich zählen bzw. vergleichen muss
        const big = cfg.trick && s.n === small ? 1.25 : 1;
        const o = Math.min(sw / cols * 0.62 * big, sh / rows * 0.62 * big, 140);
        const gx = sw / cols, gy = sh / rows;
        let html = '';
        for (let k = 0; k < s.n; k++) {
          const r = Math.floor(k / cols), c = k % cols;
          const inRow = Math.min(cols, s.n - r * cols);
          const cx = sw / 2 + (c - (inRow - 1) / 2) * gx * (cfg.trick && s.n === small ? 1 : 0.92);
          const cy = sh / 2 + (r - (rows - 1) / 2) * gy;
          html += `<div class="thing" style="width:${o}px;height:${o}px;transform:translate(${cx - o / 2}px,${cy - o / 2}px)">${App.pic(thing.id)}</div>`;
        }
        s.el.innerHTML = html;
      });
    }

    layout();
    ctx.onResize(layout);
    ctx.prompt(askFewer ? `Wo sind weniger ${thing.pl}?` : `Wo sind mehr ${thing.pl}?`);
  }

  App.register('compare', {
    icon: svg(`
      <rect x="6" y="18" width="40" height="64" rx="10" fill="${C.cream}" stroke="${C.sandDeep}" stroke-width="3"/>
      <rect x="54" y="18" width="40" height="64" rx="10" fill="${C.cream}" stroke="${C.sandDeep}" stroke-width="3"/>
      <circle cx="26" cy="50" r="9" fill="${C.terra}"/>
      <circle cx="66" cy="34" r="7" fill="${C.terra}"/><circle cx="82" cy="34" r="7" fill="${C.terra}"/>
      <circle cx="66" cy="52" r="7" fill="${C.terra}"/><circle cx="82" cy="52" r="7" fill="${C.terra}"/>
      <circle cx="74" cy="68" r="7" fill="${C.terra}"/>`),
    round,
  });
})();
