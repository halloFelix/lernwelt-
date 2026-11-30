/* Spiel: Dinge zählen und die passende Anzahl antippen (Bereich: Zahlen & Mengen) */
'use strict';

(() => {
  const { shuffle, pick, rand, h, svg } = App.util;
  const C = App.colors;

  const WORDS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'];
  const CAP = ['Null', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];

  const THINGS = [
    { pl: 'Äpfel', one: 'Ein Apfel', d: `
      <path d="M50 30 C 38 22 17 24 15 46 C 13 68 30 90 42 90 C 46 90 48 88 50 88 C 52 88 54 90 58 90 C 70 90 87 68 85 46 C 83 24 62 22 50 30 Z" fill="${C.terra}"/>
      <path d="M50 30 C 50 22 52 16 56 11" stroke="${C.greyDeep}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M55 21 C 60 11 72 10 77 14 C 71 22 61 25 55 21 Z" fill="${C.sage}"/>` },
    { pl: 'Birnen', one: 'Eine Birne', d: `
      <path d="M50 20 C 41 20 39 31 39 39 C 39 48 25 54 25 70 C 25 84 37 92 50 92 C 63 92 75 84 75 70 C 75 54 61 48 61 39 C 61 31 59 20 50 20 Z" fill="${C.ochre}"/>
      <path d="M50 21 C 50 15 51 11 54 7" stroke="${C.greyDeep}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M53 14 C 58 6 68 6 72 9 C 67 16 58 18 53 14 Z" fill="${C.sage}"/>` },
    { pl: 'Blätter', one: 'Ein Blatt', d: `
      <path d="M50 7 C 77 25 81 60 50 93 C 19 60 23 25 50 7 Z" fill="${C.sage}"/>
      <path d="M50 22 V86 M50 44 L38 34 M50 44 L62 34 M50 62 L36 52 M50 62 L64 52" stroke="#7A8C72" stroke-width="3" stroke-linecap="round" fill="none"/>` },
    { pl: 'Eicheln', one: 'Eine Eichel', d: `
      <path d="M28 46 C 28 72 40 90 50 92 C 60 90 72 72 72 46 Z" fill="${C.ochre}"/>
      <path d="M21 48 C 21 31 35 22 50 22 C 65 22 79 31 79 48 Z" fill="${C.brown}"/>
      <path d="M50 22 V11" stroke="${C.greyDeep}" stroke-width="5" stroke-linecap="round"/>` },
    { pl: 'Pilze', one: 'Ein Pilz', d: `
      <path d="M40 52 L37 86 C 37 91 63 91 63 86 L60 52 Z" fill="#EFE6D6" stroke="${C.sandDeep}" stroke-width="2"/>
      <path d="M11 57 C 11 30 30 15 50 15 C 70 15 89 30 89 57 Z" fill="${C.terra}"/>
      <circle cx="34" cy="36" r="5" fill="#F1E4D3"/><circle cx="58" cy="28" r="4" fill="#F1E4D3"/><circle cx="68" cy="44" r="5" fill="#F1E4D3"/>` },
    { pl: 'Steine', one: 'Ein Stein', d: `
      <ellipse cx="50" cy="56" rx="41" ry="30" fill="${C.grey}"/>
      <ellipse cx="38" cy="46" rx="13" ry="6" fill="#B6AEA4"/>` },
  ];

  // Stufen: Zahlenbereich, Anzahl Antworten, Punkte auf Karten, Anordnung
  const LEVELS = {
    1: { min: 1, max: 5,  opts: 3, dots: true,  scatter: false },
    2: { min: 2, max: 7,  opts: 3, dots: false, scatter: false },
    3: { min: 3, max: 9,  opts: 4, dots: false, scatter: false },
    4: { min: 4, max: 10, opts: 4, dots: false, scatter: true },
    5: { min: 5, max: 12, opts: 4, dots: false, scatter: true },
  };

  let lastN = 0, lastThing = null;

  function makeOptions(n, cfg) {
    const set = new Set([n]);
    const near = shuffle([n - 1, n + 1, n - 2, n + 2, n - 3, n + 3]);
    for (const x of near) {
      if (set.size >= cfg.opts) break;
      if (x >= 1 && x <= Math.max(cfg.max, 3)) set.add(x);
    }
    let x = 1;
    while (set.size < cfg.opts) { set.add(x++); }
    return [...set].sort((a, b) => a - b);
  }

  function dotsSvg(n, size) {
    const perRow = 5;
    const rows = Math.ceil(n / perRow);
    const r = 7, gap = 20;
    const w = Math.min(n, perRow) * gap;
    const hgt = rows * gap;
    let c = '';
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow), col = i % perRow;
      const inRow = Math.min(perRow, n - row * perRow);
      const ox = (w - inRow * gap) / 2;
      c += `<circle cx="${ox + col * gap + gap / 2}" cy="${row * gap + gap / 2}" r="${r}" fill="${C.grey}"/>`;
    }
    return `<svg class="dots" viewBox="0 0 ${w} ${hgt}" style="width:${size * w / 100}px;height:${size * hgt / 100}px">${c}</svg>`;
  }

  // Zufällige, sich nicht überlappende Plätze (in Pixeln innerhalb der Ablage)
  function scatterPositions(n, w, hgt, o) {
    const minD = o * 1.3;
    for (let attempt = 0; attempt < 60; attempt++) {
      const pts = [];
      let tries = 0;
      while (pts.length < n && tries < 3000) {
        tries++;
        const p = { x: o * 0.8 + Math.random() * (w - o * 1.6), y: o * 0.75 + Math.random() * (hgt - o * 1.5) };
        if (pts.every(q => Math.hypot(q.x - p.x, q.y - p.y) > minD)) pts.push(p);
      }
      if (pts.length === n) return pts.map(p => ({ x: p.x / w, y: p.y / hgt }));
    }
    return null;
  }

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    let n;
    do { n = rand(cfg.min, cfg.max); } while (n === lastN && cfg.max > cfg.min);
    lastN = n;
    const thing = pick(THINGS.filter(t => t !== lastThing));
    lastThing = thing;
    const options = makeOptions(n, cfg);

    const board = ctx.board;
    const tray = h('div', { class: 'tray' });
    board.appendChild(tray);

    let counted = 0;
    const things = [];
    for (let i = 0; i < n; i++) {
      const el = h('div', { class: 'thing' }, svg(`<circle class="mark" cx="50" cy="54" r="50" fill="${C.sage}" fill-opacity=".28"/>${thing.d}`));
      el.addEventListener('pointerdown', e => {
        e.preventDefault();
        if (el.classList.contains('counted') || done) return;
        el.classList.add('counted');
        counted++;
        ctx.say(WORDS[counted]);
      });
      board.appendChild(el);
      things.push(el);
    }

    let errors = 0;
    let done = false;
    const cards = options.map(v => {
      const el = h('button', { class: 'card', 'aria-label': String(v) });
      el.addEventListener('click', () => {
        if (done || !ctx.alive) return;
        if (v === n) {
          done = true;
          cards.forEach(c => c.el.classList.remove('hint'));
          el.classList.add('right');
          ctx.say(`${ctx.praise()} ${n === 1 ? thing.one : CAP[n] + ' ' + thing.pl}.`);
          ctx.complete(errors, 2);
        } else {
          errors++;
          el.classList.add('press');
          setTimeout(() => el.classList.remove('press'), 380);
          if (errors >= 2) cards.find(c => c.v === n).el.classList.add('hint');
        }
      });
      board.appendChild(el);
      return { v, el };
    });

    let scatter = null;

    function layout() {
      const { w, h: bh } = ctx.size();
      const trayH = bh * 0.58;
      tray.style.height = trayH + 'px';

      // Gegenstände
      const cols = Math.min(n, 5), rows = Math.ceil(n / 5);
      let o = Math.min(w / cols * 0.62, trayH / rows * 0.62, 150);
      const so = Math.max(84, Math.min(trayH * 0.25, w * 0.11, 120));
      if (cfg.scatter && !scatter) scatter = scatterPositions(n, w, trayH, so);
      if (cfg.scatter && scatter) {
        o = so;
        things.forEach((el, i) => {
          const x = scatter[i].x * w, y = scatter[i].y * trayH;
          el.style.width = el.style.height = o + 'px';
          el.style.transform = `translate(${x - o / 2}px, ${y - o / 2}px)`;
        });
      } else {
        const gx = Math.min(w / cols, o * 1.45);
        const gy = Math.min(trayH / rows, o * 1.4);
        things.forEach((el, i) => {
          const row = Math.floor(i / 5), col = i % 5;
          const inRow = Math.min(5, n - row * 5);
          const x = w / 2 + (col - (inRow - 1) / 2) * gx;
          const y = trayH / 2 + (row - (rows - 1) / 2) * gy;
          el.style.width = el.style.height = o + 'px';
          el.style.transform = `translate(${x - o / 2}px, ${y - o / 2}px)`;
        });
      }

      // Antwortkarten
      const k = cards.length;
      const c = Math.max(110, Math.min(bh * 0.32, w / (k + 1) * 0.85, 180));
      const gap = c * 0.32;
      const total = k * c + (k - 1) * gap;
      const y = trayH + (bh - trayH) / 2;
      cards.forEach((card, i) => {
        const x = (w - total) / 2 + i * (c + gap);
        const el = card.el;
        el.style.width = el.style.height = c + 'px';
        el.style.left = x + 'px';
        el.style.top = (y - c / 2) + 'px';
        el.innerHTML = `<span class="num" style="font-size:${cfg.dots ? c * 0.4 : c * 0.54}px">${card.v}</span>` +
          (cfg.dots ? dotsSvg(card.v, c * 0.55) : '');
      });
    }

    layout();
    ctx.onResize(layout);
    ctx.prompt(`Wie viele ${thing.pl} siehst du?`);
  }

  App.register('count', {
    icon: svg(`
      <circle cx="24" cy="36" r="13" fill="${C.terra}"/>
      <circle cx="50" cy="36" r="13" fill="${C.terra}"/>
      <circle cx="76" cy="36" r="13" fill="${C.terra}"/>
      <rect x="30" y="58" width="40" height="34" rx="10" fill="${C.cream}" stroke="${C.sandDeep}" stroke-width="3"/>
      <circle cx="40" cy="75" r="4" fill="${C.grey}"/><circle cx="50" cy="75" r="4" fill="${C.grey}"/><circle cx="60" cy="75" r="4" fill="${C.grey}"/>`),
    round,
  });
})();
