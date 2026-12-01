/* Spiel: Schatzsuche – Sand wegwischen, Schatzkiste finden, ein Tier zeigt eine lustige Aktion
   (Bereich: Spiel & Spaß) */
'use strict';

(() => {
  const { shuffle, svg, h, wait, rand } = App.util;
  const C = App.colors;

  // chest = Größe der Kiste (Anteil der kürzeren Seite), brush = Pinselradius in px
  const LEVELS = {
    1: { chest: 0.34, brush: 70 },
    2: { chest: 0.29, brush: 62 },
    3: { chest: 0.25, brush: 54 },
    4: { chest: 0.21, brush: 48 },
    5: { chest: 0.18, brush: 42 },
  };

  const CHEST = svg(`
    <g class="glow"><ellipse cx="100" cy="92" rx="70" ry="30" fill="#F1D9A0" opacity=".9"/></g>
    <rect x="22" y="88" width="156" height="88" rx="10" fill="#A9774E"/>
    <rect x="22" y="88" width="156" height="16" fill="#8E6E55"/>
    <path d="M60 88 V176 M140 88 V176" stroke="#D2AE6A" stroke-width="10"/>
    <rect x="88" y="112" width="24" height="30" rx="5" fill="#D2AE6A"/>
    <circle cx="100" cy="124" r="4" fill="#6E655C"/>
    <g class="lid">
      <path d="M22 92 V70 C 22 36 178 36 178 70 V92 Z" fill="#B98559"/>
      <path d="M60 92 V44 M140 92 V44" stroke="#D2AE6A" stroke-width="10"/>
      <rect x="22" y="84" width="156" height="10" fill="#8E6E55"/>
    </g>`, '0 0 200 200');

  let order = [];

  function nextAnimal() {
    if (!order.length) order = shuffle(Object.keys(App.animals));
    return order.pop();
  }

  function paintSand(g, w, hgt) {
    const grad = g.createLinearGradient(0, 0, 0, hgt);
    grad.addColorStop(0, '#EBDCBD');
    grad.addColorStop(1, '#D6BE93');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, hgt);
    // Dünen / Sandberge
    for (let i = 0; i < 7; i++) {
      const x = Math.random() * w, y = Math.random() * hgt, r = (0.2 + Math.random() * 0.3) * Math.max(w, hgt);
      const rg = g.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r);
      rg.addColorStop(0, 'rgba(250,240,218,.45)');
      rg.addColorStop(1, 'rgba(250,240,218,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, hgt);
    }
    // Sandkörner
    const n = Math.floor(w * hgt / 60);
    for (let i = 0; i < n; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(150,118,80,.22)' : 'rgba(255,250,236,.45)';
      const s = 1 + Math.random() * 1.8;
      g.fillRect(Math.random() * w, Math.random() * hgt, s, s);
    }
  }

  function round(ctx) {
    const cfg = LEVELS[ctx.level] || LEVELS[1];
    const board = ctx.board;
    const animalId = nextAnimal();
    const animal = App.animals[animalId];

    const wrap = h('div', { class: 'dig' });
    const ground = h('div', { class: 'dig-ground' });
    const chest = h('div', { class: 'chest' }, CHEST);
    const pet = h('div', { class: 'pet' }, App.animalSvg(animalId));
    const sparkle = h('div', { class: 'sparkle' }, svg(`<path d="M50 6 L58 42 L94 50 L58 58 L50 94 L42 58 L6 50 L42 42 Z" fill="#F4E2B0"/>`));
    const canvas = h('canvas', { class: 'sand' });
    ground.append(chest, pet);
    wrap.append(ground, canvas, sparkle);
    board.appendChild(wrap);

    const g = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    let cx = 0, cy = 0, cs = 0;       // Kiste: Mitte und Größe (px)
    let fx = 0.5, fy = 0.5;          // Kiste relativ (bleibt beim Drehen gleich)
    let found = false;
    let wiped = 0;
    let painted = false;

    // Platz der Kiste jedes Mal anders, nicht direkt am Rand
    fx = 0.15 + Math.random() * 0.7;
    fy = 0.18 + Math.random() * 0.64;

    function layout() {
      const { w, h: bh } = ctx.size();
      wrap.style.cssText = `left:0;top:0;width:${w}px;height:${bh}px`;
      cs = Math.min(w, bh) * cfg.chest;
      cx = Math.max(cs * 0.6, Math.min(w - cs * 0.6, fx * w));
      cy = Math.max(cs * 0.6, Math.min(bh - cs * 0.6, fy * bh));
      chest.style.cssText = `left:${cx - cs / 2}px;top:${cy - cs / 2}px;width:${cs}px;height:${cs}px`;
      const ps = cs * 1.15;
      pet.style.cssText = `left:${cx - ps / 2}px;top:${cy - cs * 0.42 - ps * 0.85}px;width:${ps}px;height:${ps}px`;
      sparkle.style.cssText = `left:${cx - cs * 0.2}px;top:${cy - cs * 0.2}px;width:${cs * 0.4}px;height:${cs * 0.4}px`;
      if (!painted || w !== W || bh !== H) {
        // Beim ersten Mal (oder nach dem Drehen) Sand neu auftragen
        W = w; H = bh;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(bh * dpr);
        canvas.style.width = w + 'px';
        canvas.style.height = bh + 'px';
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.globalCompositeOperation = 'source-over';
        if (!found) paintSand(g, w, bh);
        painted = true;
      }
    }

    function dab(x, y) {
      const r = cfg.brush;
      g.globalCompositeOperation = 'destination-out';
      const rg = g.createRadialGradient(x, y, r * 0.45, x, y, r);
      rg.addColorStop(0, 'rgba(0,0,0,1)');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.globalCompositeOperation = 'source-over';
    }

    // Wie viel von der Kiste ist schon frei?
    function uncovered() {
      const x0 = Math.max(0, Math.round((cx - cs * 0.4) * dpr)), y0 = Math.max(0, Math.round((cy - cs * 0.3) * dpr));
      const ww = Math.round(cs * 0.8 * dpr), hh = Math.round(cs * 0.6 * dpr);
      const data = g.getImageData(x0, y0, ww, hh).data;
      let free = 0, all = 0;
      for (let i = 3; i < data.length; i += 4 * 6) { all++; if (data[i] < 60) free++; }
      return all ? free / all : 0;
    }

    let last = null, moves = 0;
    function local(e) {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    canvas.addEventListener('pointerdown', e => {
      if (found || !ctx.alive) return;
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      last = local(e);
      dab(last.x, last.y);
    });
    canvas.addEventListener('pointermove', e => {
      if (!last || found) return;
      const p = local(e);
      const d = Math.hypot(p.x - last.x, p.y - last.y);
      const step = cfg.brush * 0.3;
      for (let t = step; t < d; t += step) dab(last.x + (p.x - last.x) * t / d, last.y + (p.y - last.y) * t / d);
      dab(p.x, p.y);
      wiped += d;
      last = p;
      if (++moves % 6 === 0) check();
      // Sanfte Hilfe nach viel Wischen: ein kleines Funkeln über der Kiste
      if (wiped > (W + H) * 5) sparkle.classList.add('show');
    });
    const up = () => { if (last) { last = null; check(); } };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    async function check() {
      if (found || uncovered() < 0.5) return;
      found = true;
      sparkle.classList.remove('show');
      canvas.classList.add('gone');
      ctx.say('Du hast die Schatzkiste gefunden! Mal sehen, wer drin ist …');
      await wait(1300);
      if (!ctx.alive) return;
      chest.classList.add('open');
      await wait(700);
      if (!ctx.alive) return;
      pet.classList.add('show');
      App.playAnimal(pet.querySelector('.animal'));
      await ctx.speechDone();
      ctx.say(animal.line);
      await wait(5200);
      if (!ctx.alive) return;
      ctx.complete(0, 99);
    }

    // Tier antippen → Aktion nochmal
    pet.addEventListener('pointerdown', () => {
      if (!found) return;
      App.playAnimal(pet.querySelector('.animal'));
    });

    layout();
    ctx.onResize(layout);
    ctx.prompt('Im Sand ist eine Schatzkiste versteckt. Wisch den Sand weg!');
  }

  App.register('treasure', {
    icon: svg(`
      <path d="M4 70 Q30 36 56 58 Q76 30 96 66 V96 H4 Z" fill="#E3CFA8"/>
      <rect x="30" y="52" width="40" height="28" rx="4" fill="#A9774E"/>
      <path d="M30 56 C 30 40 70 40 70 56 Z" fill="#B98559"/>
      <rect x="46" y="58" width="8" height="10" rx="2" fill="${C.ochre}"/>
      <path d="M8 88 Q30 74 52 84 Q74 70 96 86 V96 H8 Z" fill="#D6BE93"/>
      <path d="M78 20 L81 30 L91 33 L81 36 L78 46 L75 36 L65 33 L75 30 Z" fill="${C.ochre}"/>`),
    round,
  });
})();
