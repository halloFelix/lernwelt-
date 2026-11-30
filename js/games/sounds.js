/* Spiel: Anlaute erkennen – „Was beginnt mit M?" (Bereich: Buchstaben & Laute) */
'use strict';

(() => {
  const { shuffle, pick, h, svg } = App.util;
  const C = App.colors;

  // Nur Wörter, deren Anfangslaut eindeutig zum Buchstaben passt (kein „Ei", „Sch", „St" …)
  const WORDS = {
    A: ['apfel', 'auto'],
    B: ['ball', 'baum', 'banane', 'birne', 'brot', 'blatt'],
    F: ['fisch'],
    H: ['haus', 'herz', 'hut'],
    K: ['kerze', 'krone', 'karotte', 'kirschen', 'kaese'],
    L: ['leiter', 'loeffel'],
    M: ['mond', 'maus', 'milch', 'melone'],
    N: ['nuss'],
    P: ['pilz'],
    R: ['rakete'],
    S: ['sonne', 'socke'],
    T: ['tasse', 'tomate'],
    W: ['wolke'],
    Z: ['zitrone'],
  };
  const EASY = ['M', 'S', 'A', 'B', 'H', 'T'];
  // Wie die Stimme den Buchstaben sprechen soll
  const SAY = { A: 'A', B: 'B', F: 'F', H: 'H', K: 'K', L: 'L', M: 'M', N: 'N', P: 'P', R: 'R', S: 'S', T: 'T', W: 'W', Z: 'Z' };

  const LEVELS = {
    1: { opts: 3, letters: EASY },
    2: { opts: 3, letters: Object.keys(WORDS) },
    3: { opts: 4, letters: Object.keys(WORDS) },
    4: { opts: 4, letters: Object.keys(WORDS), similar: true },
    5: { opts: 5, letters: Object.keys(WORDS), similar: true, listenOnly: true },  // nur hören, Buchstabe nicht sichtbar
  };
  const SIMILAR = { M: 'N', N: 'M', B: 'P', P: 'B', K: 'T', T: 'K', F: 'W', W: 'F' };

  let lastLetter = '';

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const letter = pick(cfg.letters.filter(l => l !== lastLetter));
    lastLetter = letter;
    const answer = pick(WORDS[letter]);
    let others = shuffle(cfg.letters.filter(l => l !== letter));
    if (cfg.similar && SIMILAR[letter]) others = [SIMILAR[letter]].concat(others.filter(l => l !== SIMILAR[letter]));
    const choices = shuffle([answer].concat(others.slice(0, cfg.opts - 1).map(l => pick(WORDS[l]))));
    const board = ctx.board;

    const big = h('div', { class: 'big-letter', 'aria-label': letter }, letter);
    board.appendChild(big);

    let errors = 0, done = false;
    const cards = choices.map(id => {
      const el = h('button', { class: 'card', 'aria-label': App.pics[id].name }, `<svg class="pic" viewBox="0 0 100 100">${App.pics[id].d}</svg>`);
      el.addEventListener('click', () => {
        if (done || !ctx.alive) return;
        if (id === answer) {
          done = true;
          cards.forEach(c => c.el.classList.remove('hint'));
          el.classList.add('right');
          ctx.say(`${ctx.praise()} ${App.pics[id].name} beginnt mit ${SAY[letter]}.`);
          ctx.complete(errors, 2);
        } else {
          errors++;
          el.classList.add('press');
          setTimeout(() => el.classList.remove('press'), 380);
          ctx.say(`${App.pics[id].name}.`);   // neutral benennen, ohne Wertung
          if (errors >= 2) cards.find(c => c.id === answer).el.classList.add('hint');
        }
      });
      board.appendChild(el);
      return { id, el };
    });

    function layout() {
      const { w, h: bh } = ctx.size();
      const fs = Math.min(bh * 0.3, 200);
      big.style.cssText = `left:0;right:0;top:${bh * 0.02}px;font-size:${fs}px` + (cfg.listenOnly ? ';visibility:hidden' : '');
      const k = cards.length;
      const c = Math.max(120, Math.min(bh * 0.4, w / k * 0.82, 230));
      const gap = c * 0.2;
      const total = k * c + (k - 1) * gap;
      cards.forEach((card, i) => {
        card.el.style.cssText = `left:${(w - total) / 2 + i * (c + gap)}px;top:${bh * 0.42}px;width:${c}px;height:${c}px`;
      });
    }

    layout();
    ctx.onResize(layout);
    ctx.prompt(`Was beginnt mit ${SAY[letter]}?`);
  }

  App.register('sounds', {
    icon: svg(`
      <path d="M10 76 V24 L28 54 L46 24 V76" fill="none" stroke="${C.greyDeep}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M80 22 A28 28 0 1 0 80 78 A34 34 0 0 1 80 22 Z" fill="${C.ochre}"/>`),
    round,
  });
})();
