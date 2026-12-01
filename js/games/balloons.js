/* Spiel: Ballons – aufsteigende Ballons durch Tippen platzen lassen (Bereich: Spiel & Spaß)
   Stufe 1: alle Ballons · 2: nach Farbe · 3: nach Form · 4: nach Zahl · 5: nach Buchstabe */
'use strict';

(() => {
  const { shuffle, pick, rand, h, svg } = App.util;

  const COLORS = [
    { id: 'rot',  adj: 'roten',  c: '#C0705A' },
    { id: 'gelb', adj: 'gelben', c: '#D9B25E' },
    { id: 'gruen', adj: 'grünen', c: '#8FA680' },
    { id: 'blau', adj: 'blauen', c: '#7895AA' },
  ];
  const SHAPES = {
    circle:   { name: 'dem Kreis',    d: '<circle cx="50" cy="50" r="16"/>' },
    square:   { name: 'dem Quadrat',  d: '<rect x="35" y="35" width="30" height="30" rx="3"/>' },
    triangle: { name: 'dem Dreieck',  d: '<polygon points="50,32 68,66 32,66"/>' },
    star:     { name: 'dem Stern',    d: '<polygon points="50,30 55,44 70,44 58,53 62,68 50,59 38,68 42,53 30,44 45,44"/>' },
    heart:    { name: 'dem Herz',     d: '<path d="M50 68 C 38 59 31 52 31 43 C 31 37 36 33 41 33 C 45 33 48 35 50 39 C 52 35 55 33 59 33 C 64 33 69 37 69 43 C 69 52 62 59 50 68 Z"/>' },
  };
  const NUM_WORD = ['', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'];
  const LETTERS = ['A', 'B', 'E', 'H', 'K', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'U', 'W'];

  const LEVELS = {
    1: { mode: 'all',    speed: 55, max: 4, goal: 10 },
    2: { mode: 'color',  speed: 62, max: 5, goal: 8 },
    3: { mode: 'shape',  speed: 70, max: 5, goal: 8 },
    4: { mode: 'number', speed: 76, max: 6, goal: 8 },
    5: { mode: 'letter', speed: 84, max: 6, goal: 10 },
  };

  function balloonSvg(color, label) {
    return svg(`
      <path class="string" d="M50 112 C 44 124 56 134 50 148" stroke="#B9AD9C" stroke-width="2" fill="none"/>
      <g class="body">
        <ellipse cx="50" cy="56" rx="40" ry="50" fill="${color}"/>
        <ellipse cx="36" cy="34" rx="8" ry="14" fill="#fff" opacity=".28" transform="rotate(-20 36 34)"/>
        <polygon points="44,104 56,104 50,113" fill="${color}"/>
        ${label}
      </g>
      <g class="burst" stroke="${color}" stroke-width="4" stroke-linecap="round">
        <path d="M50 10 V-6 M50 102 V118 M6 56 H-10 M94 56 H110 M18 22 L8 12 M82 22 L92 12 M18 90 L8 100 M82 90 L92 100"/>
      </g>`, '-12 -10 124 162');
  }

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const board = ctx.board;
    const sky = h('div', { class: 'sky' });
    board.appendChild(sky);

    // Ziel festlegen
    let target, prompt, isTarget, makeLabel = () => '';
    const textLabel = t => `<text x="50" y="60" text-anchor="middle" dominant-baseline="middle" font-size="40" font-weight="600" fill="#FBF7F0" font-family="ui-rounded, -apple-system, system-ui, sans-serif">${t}</text>`;
    if (cfg.mode === 'all') {
      prompt = 'Lass die Ballons platzen! Tipp sie an.';
      isTarget = () => true;
    } else if (cfg.mode === 'color') {
      target = pick(COLORS);
      prompt = `Tipp nur die ${target.adj} Ballons an.`;
      isTarget = b => b.color === target;
    } else if (cfg.mode === 'shape') {
      target = pick(Object.keys(SHAPES));
      prompt = `Tipp nur die Ballons mit ${SHAPES[target].name} an.`;
      isTarget = b => b.label === target;
      makeLabel = k => `<g fill="#FBF7F0">${SHAPES[k].d}</g>`;
    } else if (cfg.mode === 'number') {
      target = rand(1, 9);
      prompt = `Tipp nur die Ballons mit der Zahl ${NUM_WORD[target]} an.`;
      isTarget = b => b.label === target;
      makeLabel = k => textLabel(k);
    } else {
      target = pick(LETTERS);
      prompt = `Tipp nur die Ballons mit dem ${target} an.`;
      isTarget = b => b.label === target;
      makeLabel = k => textLabel(k);
    }

    function newLabel(wantTarget) {
      if (cfg.mode === 'shape') return wantTarget ? target : pick(Object.keys(SHAPES).filter(k => k !== target));
      if (cfg.mode === 'number') return wantTarget ? target : pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => k !== target));
      if (cfg.mode === 'letter') return wantTarget ? target : pick(LETTERS.filter(k => k !== target));
      return null;
    }

    const balloons = [];
    let popped = 0, errors = 0, done = false, lastX = [], spawnIn = 0.3, t0 = 0, raf = 0;
    let bw = 110, bh = 150;

    function spawn() {
      const { w, h: H } = ctx.size();
      const anyTarget = balloons.some(b => !b.gone && isTarget(b));
      const wantTarget = cfg.mode === 'all' || !anyTarget || Math.random() < 0.45;
      let color = pick(COLORS);
      if (cfg.mode === 'color') color = wantTarget ? target : pick(COLORS.filter(c => c !== target));
      const label = newLabel(wantTarget);
      // Platz suchen, der nicht direkt neben den letzten Ballons liegt
      let x, tries = 0;
      do { x = bw * 0.6 + Math.random() * (w - bw * 1.2); tries++; } while (tries < 20 && lastX.some(l => Math.abs(l - x) < bw * 1.1));
      lastX = [x].concat(lastX).slice(0, 3);
      const el = h('div', { class: 'balloon' }, balloonSvg(color.c, label != null ? makeLabel(label) : ''));
      el.style.width = bw + 'px';
      el.style.height = bh + 'px';
      sky.appendChild(el);
      const b = { el, color, label, x, y: H + bh * 0.2, phase: Math.random() * 6.28, speed: cfg.speed * (0.85 + Math.random() * 0.3), gone: false };
      if (errors >= 3 && isTarget(b) && cfg.mode !== 'all') el.classList.add('hint');
      el.addEventListener('pointerdown', e => { e.preventDefault(); tap(b); });
      balloons.push(b);
    }

    function tap(b) {
      if (b.gone || done || !ctx.alive) return;
      if (isTarget(b)) {
        b.gone = true;
        b.el.classList.add('pop');
        setTimeout(() => b.el.remove(), 450);
        popped++;
        if (popped >= cfg.goal) return finish();
        ctx.say(cfg.goal <= 10 ? NUM_WORD[popped] : String(popped));
      } else {
        // falscher Ballon: kein Ton, er schaukelt nur kurz
        errors++;
        b.el.classList.remove('wobble');
        void b.el.offsetWidth;
        b.el.classList.add('wobble');
        if (errors >= 3) balloons.forEach(x => { if (!x.gone && isTarget(x)) x.el.classList.add('hint'); });
      }
    }

    function finish() {
      done = true;
      balloons.forEach(b => { if (!b.gone) b.el.classList.add('away'); });
      ctx.say(`${ctx.praise()} ${App.cap(NUM_WORD[cfg.goal])} Ballons sind geplatzt.`);
      ctx.complete(errors, 3);
    }

    function frame(ts) {
      if (!ctx.alive) return;
      if (!t0) t0 = ts;
      const dt = Math.min(0.05, (ts - (frame.last || ts)) / 1000);
      frame.last = ts;
      const { w, h: H } = ctx.size();
      bw = Math.max(150, Math.min(190, w * 0.15));
      bh = bw * 1.36;
      if (!done) {
        spawnIn -= dt;
        const alive = balloons.filter(b => !b.gone).length;
        if (spawnIn <= 0 && alive < cfg.max) { spawn(); spawnIn = 1.0 + Math.random() * 0.8; }
      }
      const time = (ts - t0) / 1000;
      for (const b of balloons) {
        if (b.gone) continue;
        b.y -= b.speed * dt * (done ? 1.8 : 1);
        const x = b.x + Math.sin(time * 0.9 + b.phase) * 14;
        b.el.style.transform = `translate(${x - bw / 2}px, ${b.y - bh / 2}px) rotate(${Math.sin(time * 0.9 + b.phase) * 4}deg)`;
        if (b.y < -bh) { b.gone = true; b.el.remove(); }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    ctx.prompt(prompt);
  }

  App.register('balloons', {
    icon: svg(`
      <path d="M34 66 C 30 76 38 84 34 94" stroke="#B9AD9C" stroke-width="2" fill="none"/>
      <path d="M66 58 C 62 70 70 80 66 94" stroke="#B9AD9C" stroke-width="2" fill="none"/>
      <ellipse cx="34" cy="42" rx="20" ry="25" fill="#C0705A"/>
      <ellipse cx="66" cy="34" rx="20" ry="25" fill="#7895AA"/>
      <ellipse cx="27" cy="32" rx="4" ry="7" fill="#fff" opacity=".3"/><ellipse cx="59" cy="24" rx="4" ry="7" fill="#fff" opacity=".3"/>`),
    round,
  });
})();
