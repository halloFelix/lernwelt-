/* Spiel: Malen – freies Malen und Kritzeln mit dem Finger; Farbe links wählen, auf Wunsch ein Ausmalbild als Vorlage
   (Bereich: Spiel & Spaß) */
'use strict';

(() => {
  const { h, svg, wait, pick } = App.util;
  const C = App.colors;

  // Stifte (kräftig genug zum Malen, aber nicht grell)
  const PENS = [
    { name: 'Rot',       c: '#D65A4A' }, { name: 'Orange',   c: '#EC9A3E' },
    { name: 'Gelb',      c: '#F2CF4E' }, { name: 'Hellgrün', c: '#9CC95E' },
    { name: 'Grün',      c: '#4F9A5C' }, { name: 'Hellblau', c: '#80C2E2' },
    { name: 'Blau',      c: '#3F74C2' }, { name: 'Lila',     c: '#9A6BC0' },
    { name: 'Rosa',      c: '#F09DB9' }, { name: 'Braun',    c: '#9A6B45' },
    { name: 'Beige',     c: '#E8D3AE' }, { name: 'Grau',     c: '#9C9A96' },
    { name: 'Schwarz',   c: '#3C3A38' }, { name: 'Weiß',     c: '#FFFFFF' },
  ];

  /* ---------- Ausmalbilder (viewBox 0 0 400 300) ---------- */
  // R = ausmalbare Fläche, L = feste Linie/Detail (nicht antippbar)
  const R = s => s.replace(/<(path|rect|circle|ellipse|polygon)\b/g, '<$1 class="rg"');
  const L = s => `<g class="ln">${s}</g>`;
  const BG = '<rect class="rg bg" x="0" y="0" width="400" height="300"/>';
  const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3C3A38"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff"/>`;
  function star(cx, cy, r) {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.45 : r; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); }
    return `<polygon points="${p.join(' ')}"/>`;
  }
  function petals(cx, cy, n, d, rx, ry) {
    let s = '';
    for (let i = 0; i < n; i++) { const a = i * 360 / n; s += `<ellipse cx="${cx}" cy="${cy - d}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${cx} ${cy})"/>`; }
    return s;
  }

  const PICS = [
    { id: 'fisch', name: 'Fisch', acc: 'einen Fisch', lvl: 1, d: BG + R(`
        <polygon points="290,150 368,92 368,208"/>
        <path d="M150 86 Q195 28 245 88 Z"/>
        <path d="M172 212 Q196 252 226 214 Z"/>
        <ellipse cx="190" cy="150" rx="110" ry="70"/>
        <path d="M150 88 Q136 150 150 212 L174 217 Q160 150 174 83 Z"/>
        <path d="M206 81 Q192 150 206 219 L230 216 Q216 150 230 84 Z"/>
        <circle cx="118" cy="135" r="15"/>
        <circle cx="70" cy="80" r="14"/><circle cx="48" cy="44" r="10"/><circle cx="84" cy="30" r="8"/>`)
        + L(`<circle cx="114" cy="135" r="6" fill="#3C3A38"/><path d="M92 168 Q104 176 116 170" fill="none"/>`) },
    { id: 'ballons', name: 'Ballons', acc: 'bunte Ballons', lvl: 1, d: BG + L(`<path d="M120 196 C 110 230 134 250 160 288 M210 168 C 204 220 222 250 200 288 M296 206 C 300 240 282 260 246 288" fill="none"/>`) + R(`
        <ellipse cx="120" cy="120" rx="58" ry="74"/>
        <ellipse cx="212" cy="96" rx="58" ry="74"/>
        <ellipse cx="298" cy="132" rx="58" ry="74"/>
        <polygon points="112,192 128,192 120,202"/><polygon points="204,168 220,168 212,178"/><polygon points="290,204 306,204 298,214"/>
        <path d="M18 70 h66 a16 16 0 0 0 -24 -20 a20 20 0 0 0 -36 6 a14 14 0 0 0 -6 14 z"/>`) },
    { id: 'blume', name: 'Blume', acc: 'eine Blume', lvl: 2, d: BG + R(`
        <path d="M0 250 Q200 214 400 250 V300 H0 Z"/>
        <rect x="192" y="140" width="16" height="130" rx="6"/>
        <path d="M200 220 C 160 196 130 206 120 222 C 150 234 178 234 200 220 Z"/>
        <path d="M200 196 C 240 172 270 182 280 198 C 250 210 222 210 200 196 Z"/>
        ${petals(200, 110, 6, 44, 24, 36)}
        <circle cx="200" cy="110" r="28"/>
        <circle cx="344" cy="52" r="30"/>`) },
    { id: 'eis', name: 'Eis', acc: 'ein Eis', lvl: 2, d: BG + R(`
        <polygon points="150,150 250,150 200,290"/>
        <circle cx="160" cy="130" r="42"/><circle cx="240" cy="130" r="42"/><circle cx="200" cy="86" r="44"/>
        <path d="M150 150 Q160 176 172 150 Q186 172 200 150 Q214 174 228 150 Q240 170 250 150 Z"/>
        <circle cx="206" cy="36" r="13"/>
        ${star(66, 66, 26)}${star(336, 220, 22)}`)
        + L(`<path d="M168 172 L222 238 M190 160 L234 210 M232 172 L178 238 M210 160 L166 210" fill="none"/><path d="M206 23 Q214 8 226 6" fill="none"/>`) },
    { id: 'haus', name: 'Haus', acc: 'ein Haus', lvl: 3, d: BG + R(`
        <circle cx="342" cy="54" r="30"/>
        <path d="M0 236 Q200 214 400 236 V300 H0 Z"/>
        <rect x="236" y="50" width="26" height="60"/>
        <rect x="90" y="130" width="190" height="130"/>
        <polygon points="76,134 185,52 294,134"/>
        <rect x="166" y="190" width="40" height="70" rx="4"/>
        <rect x="108" y="160" width="40" height="40"/><rect x="222" y="160" width="40" height="40"/>
        <path d="M180 262 Q190 282 160 300 H220 Q206 282 196 262 Z"/>
        <rect x="330" y="176" width="16" height="70"/>
        <circle cx="338" cy="158" r="36"/>`)
        + L(`<path d="M128 160 V200 M108 180 H148 M242 160 V200 M222 180 H262" fill="none"/><circle cx="198" cy="228" r="3" fill="#3C3A38"/>`) },
    { id: 'schmetterling', name: 'Schmetterling', acc: 'einen Schmetterling', lvl: 3, d: BG + R(`
        <path d="M196 140 C 150 40 50 40 60 110 C 66 150 140 160 196 150 Z"/>
        <path d="M204 140 C 250 40 350 40 340 110 C 334 150 260 160 204 150 Z"/>
        <path d="M196 156 C 140 160 80 190 100 236 C 120 270 180 220 196 170 Z"/>
        <path d="M204 156 C 260 160 320 190 300 236 C 280 270 220 220 204 170 Z"/>
        <circle cx="110" cy="100" r="18"/><circle cx="290" cy="100" r="18"/>
        <circle cx="132" cy="210" r="13"/><circle cx="268" cy="210" r="13"/>
        <ellipse cx="200" cy="160" rx="12" ry="56"/>
        <circle cx="200" cy="96" r="16"/>`)
        + L(`<path d="M194 84 Q180 50 164 44 M206 84 Q220 50 236 44" fill="none"/><circle cx="164" cy="44" r="4" fill="#3C3A38"/><circle cx="236" cy="44" r="4" fill="#3C3A38"/>${eye(194, 94, 3)}${eye(206, 94, 3)}`) },
    { id: 'katze', name: 'Katze', acc: 'eine Katze', lvl: 4, d: BG + R(`
        <path d="M0 240 H400 V300 H0 Z"/>
        <path d="M250 230 C 320 230 330 160 300 140 C 290 134 284 146 292 152 C 310 170 300 214 250 212 Z"/>
        <ellipse cx="200" cy="200" rx="70" ry="52"/>
        <polygon points="138,70 150,128 180,98"/><polygon points="262,70 250,128 220,98"/>
        <polygon points="146,86 154,118 170,100"/><polygon points="254,86 246,118 230,100"/>
        <circle cx="200" cy="128" r="54"/>
        <ellipse cx="180" cy="120" rx="11" ry="13"/><ellipse cx="220" cy="120" rx="11" ry="13"/>
        <polygon points="192,140 208,140 200,150"/>
        <ellipse cx="166" cy="246" rx="22" ry="12"/><ellipse cx="234" cy="246" rx="22" ry="12"/>
        <circle cx="74" cy="226" r="34"/>`)
        + L(`<circle cx="180" cy="122" r="5" fill="#3C3A38"/><circle cx="220" cy="122" r="5" fill="#3C3A38"/>
          <path d="M200 150 Q192 162 184 158 M200 150 Q208 162 216 158 M150 140 L178 144 M150 154 L178 150 M250 140 L222 144 M250 154 L222 150" fill="none"/>
          <path d="M50 210 Q74 196 98 214 M44 230 Q74 214 104 234 M56 250 Q76 236 98 252" fill="none"/>`) },
    { id: 'auto', name: 'Auto', acc: 'ein Auto', lvl: 4, d: BG + R(`
        <circle cx="60" cy="54" r="30"/>
        <path d="M250 60 h80 a20 20 0 0 0 -30 -24 a26 26 0 0 0 -46 8 a18 18 0 0 0 -4 16 z"/>
        <rect x="0" y="236" width="400" height="64"/>
        <path d="M60 220 V176 C 60 166 66 160 76 160 L120 112 C 126 106 132 102 142 102 H246 C 256 102 262 106 268 112 L300 160 H330 C 342 160 350 168 350 180 V220 Z"/>
        <path d="M134 120 H192 V160 H104 Z"/><path d="M208 120 H254 L282 160 H208 Z"/>
        <rect x="326" y="176" width="22" height="16" rx="6"/>
        <circle cx="120" cy="224" r="32"/><circle cx="290" cy="224" r="32"/>
        <circle cx="120" cy="224" r="13"/><circle cx="290" cy="224" r="13"/>`)
        + L(`<path d="M200 160 V214 M60 268 H120 M170 268 H230 M280 268 H340" fill="none"/><rect x="212" y="176" width="18" height="5" rx="2" fill="#3C3A38"/>`) },
    { id: 'schildkroete', name: 'Schildkröte', acc: 'eine Schildkröte', lvl: 5, d: BG + R(`
        <circle cx="350" cy="50" r="28"/>
        <path d="M0 244 Q200 226 400 244 V300 H0 Z"/>
        <ellipse cx="110" cy="236" rx="22" ry="14"/><ellipse cx="270" cy="236" rx="22" ry="14"/>
        <ellipse cx="146" cy="240" rx="20" ry="12"/><ellipse cx="236" cy="240" rx="20" ry="12"/>
        <path d="M300 200 C 330 196 352 176 352 156 C 352 136 334 126 318 134 C 302 142 296 170 284 190 Z"/>
        <path d="M70 214 C 70 120 130 86 190 86 C 250 86 310 120 310 214 Z"/>
        <polygon points="190,100 226,122 218,160 162,160 154,122"/>
        <polygon points="110,190 120,150 154,148 162,190"/><polygon points="270,190 260,150 226,148 218,190"/>
        <polygon points="162,166 218,166 226,208 154,208"/>
        <rect x="64" y="206" width="252" height="16" rx="8"/>
        <polygon points="62,214 44,206 52,222"/>
        ${star(40, 50, 14)}${star(96, 30, 10)}`)
        + L(`${eye(330, 150, 5)}<path d="M330 168 Q338 174 346 166" fill="none"/>`) },
    { id: 'rakete', name: 'Rakete', acc: 'eine Rakete', lvl: 5, d: BG + R(`
        <circle cx="70" cy="230" r="44"/>
        <path fill-rule="evenodd" transform="rotate(-18 70 230)" d="M-6 230 a76 16 0 1 0 152 0 a76 16 0 1 0 -152 0 Z M12 230 a58 7 0 1 0 116 0 a58 7 0 1 0 -116 0 Z"/>
        <circle cx="342" cy="60" r="30"/>
        ${star(60, 50, 16)}${star(140, 34, 11)}${star(330, 180, 14)}${star(286, 250, 11)}${star(370, 130, 9)}
        <path d="M176 230 L150 278 L196 258 Z"/><path d="M244 230 L270 278 L224 258 Z"/>
        <path d="M184 262 C 190 286 210 296 210 296 C 210 296 230 286 236 262 Z"/>
        <path d="M192 262 C 198 278 210 284 210 284 C 210 284 222 278 228 262 Z"/>
        <path d="M210 30 C 250 60 256 140 244 262 H176 C 164 140 170 60 210 30 Z"/>
        <path d="M210 30 C 228 44 240 62 245 82 H175 C 180 62 192 44 210 30 Z"/>
        <circle cx="210" cy="138" r="30"/><circle cx="210" cy="138" r="18"/>
        <rect x="186" y="200" width="48" height="12" rx="6"/>`) },
  ];

  let lastPic = '';

  const crayon = c => svg(`
    <path d="M14 30 L25 6 L36 30 Z" fill="${c}" stroke="#5F5850" stroke-width="2" stroke-linejoin="round"/>
    <rect x="12" y="28" width="26" height="74" rx="4" fill="${c}" stroke="#5F5850" stroke-width="2"/>
    <rect x="12" y="44" width="26" height="40" fill="#FBF7F0" opacity=".55"/>
    <path d="M12 44 H38 M12 84 H38" stroke="#5F5850" stroke-width="1.5" opacity=".5"/>`, '0 0 50 108');

  const CHECK = svg('<path d="M24 52 L42 70 L76 32" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>');
  const SIZES = [
    { name: 'dünn', w: 6 },
    { name: 'mittel', w: 16 },
    { name: 'dick', w: 34 },
  ];
  const ICON_BLANK = svg(`<rect x="22" y="14" width="56" height="72" rx="6" fill="#fff" stroke="#9C9A96" stroke-width="4"/>`);
  const ICON_PIC = svg(`<rect x="22" y="14" width="56" height="72" rx="6" fill="#fff" stroke="#9C9A96" stroke-width="4"/>
    <ellipse cx="46" cy="52" rx="16" ry="11" fill="none" stroke="#5F5850" stroke-width="3"/><path d="M62 52 L72 44 V60 Z" fill="none" stroke="#5F5850" stroke-width="3" stroke-linejoin="round"/>`);

  // Ausmalbild als reine Umrisse (keine Füllung), liegt über der Malfläche
  const outline = pic => `<svg class="outline" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">${pic.d}</svg>`;

  function round(ctx) {
    const board = ctx.board;
    let current = PENS[0];
    let size = SIZES[1];
    let pic = null;

    /* Stifte links */
    const box = h('div', { class: 'pens' });
    const pens = PENS.map(p => {
      const el = h('button', { class: 'pen', 'aria-label': p.name }, crayon(p.c));
      box.appendChild(el);
      App.util.onTap(el, () => {
        current = p;
        pens.forEach(x => x.classList.toggle('on', x === el));
        sizes.forEach(s => s.el.style.setProperty('--dot', current.c === '#FFFFFF' ? '#D3C3A8' : current.c));
        ctx.say(p.name);
      });
      return el;
    });
    pens[0].classList.add('on');

    /* Papier: Malfläche + optionale Umrisse */
    const paper = h('div', { class: 'paper sheet' });
    const canvas = h('canvas', { class: 'draw' });
    const lines = h('div', { class: 'lines' });
    paper.append(canvas, lines);

    /* Werkzeuge rechts: Stiftdicke, leeres Blatt, Ausmalbild, fertig */
    const tools = h('div', { class: 'tools' });
    const sizes = SIZES.map(s => {
      const el = h('button', { class: 'tool size', 'aria-label': `Stift ${s.name}` }, `<span class="dot" style="width:${Math.max(10, s.w * 1.1)}px;height:${Math.max(10, s.w * 1.1)}px"></span>`);
      el.style.setProperty('--dot', current.c);
      tools.appendChild(el);
      App.util.onTap(el, () => { size = s; sizes.forEach(x => x.el.classList.toggle('on', x === item)); });
      const item = { s, el };
      return item;
    });
    sizes[1].el.classList.add('on');
    const blankBtn = h('button', { class: 'tool', 'aria-label': 'Leeres Blatt' }, ICON_BLANK);
    const picBtn = h('button', { class: 'tool', 'aria-label': 'Ausmalbild' }, ICON_PIC);
    const done = h('button', { class: 'go-btn done-btn', 'aria-label': 'Fertig' }, CHECK);
    tools.append(blankBtn, picBtn);
    board.append(box, paper, tools, done);

    /* ---------- Malen ---------- */
    const g = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, strokes = 0, finished = false;
    function clearSheet() {
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#fff';
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.restore();
    }
    function resizeCanvas(w, hh) {
      // Bild beim Drehen erhalten
      const keep = W && H ? (() => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; })() : null;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(hh * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = hh + 'px';
      clearSheet();
      if (keep) g.drawImage(keep, 0, 0, canvas.width, canvas.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      W = w; H = hh;
    }

    let last = null, mid = null, pid = null;
    const pos = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function dot(p) {
      g.fillStyle = current.c;
      g.beginPath();
      g.arc(p.x, p.y, size.w / 2, 0, Math.PI * 2);
      g.fill();
    }
    canvas.addEventListener('pointerdown', e => {
      if (finished || !ctx.alive || pid !== null) return;
      e.preventDefault();
      pid = e.pointerId;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      last = pos(e);
      mid = last;
      dot(last);
    });
    canvas.addEventListener('pointermove', e => {
      if (e.pointerId !== pid) return;
      // alle Zwischenpunkte nutzen (Apple Pencil / schnelle Finger) für runde, flüssige Linien
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      g.strokeStyle = current.c;
      g.lineWidth = size.w;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const ev of (evs.length ? evs : [e])) {
        const p = pos(ev);
        const m = { x: (last.x + p.x) / 2, y: (last.y + p.y) / 2 };
        g.beginPath();
        g.moveTo(mid.x, mid.y);
        g.quadraticCurveTo(last.x, last.y, m.x, m.y);
        g.stroke();
        last = p;
        mid = m;
      }
    });
    const up = e => {
      if (e.pointerId !== pid) return;
      pid = null;
      strokes++;
      done.classList.add('ready');
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    /* ---------- Vorlage ---------- */
    function showPic() {
      let pool = PICS.filter(p => p.lvl <= Math.max(2, ctx.level) && p.id !== lastPic);
      pic = pick(pool);
      lastPic = pic.id;
      lines.innerHTML = outline(pic);
      lines.classList.add('show');
      ctx.say(`Hier ist ${pic.acc} zum Ausmalen.`);
    }
    App.util.onTap(picBtn, () => { if (!finished) showPic(); });
    App.util.onTap(blankBtn, () => {
      if (finished) return;
      lines.classList.remove('show');
      pic = null;
      clearSheet();
      strokes = 0;
      done.classList.remove('ready');
      ctx.say('Ein neues Blatt.');
    });

    App.util.onTap(done, async () => {
      if (finished || !ctx.alive || !strokes) return;
      finished = true;
      done.classList.remove('ready');
      paper.classList.add('admire');
      ctx.say(`${ctx.praise()} Was für ein schönes Bild!`);
      await ctx.speechDone();
      await wait(1400);
      ctx.complete(0, 99);
    });

    function layout() {
      const { w, h: bh } = ctx.size();
      const rows = Math.ceil(PENS.length / 2);
      const cell = Math.max(80, Math.min(104, bh / rows));
      const bw = cell * 2;
      box.style.cssText = `left:0;top:${(bh - cell * rows) / 2}px;width:${bw}px;height:${cell * rows}px;--cell:${cell}px`;
      const tw = 104;
      tools.style.cssText = `right:0;top:0;width:${tw}px`;
      const px = bw + 18, pw = w - px - tw - 18;
      paper.style.cssText = `left:${px}px;top:0;width:${pw}px;height:${bh}px`;
      done.style.cssText = `left:auto;right:${(tw - 124) / 2}px;top:auto;bottom:0;margin:0`;
      resizeCanvas(pw, bh);
    }

    layout();
    ctx.onResize(layout);
    ctx.prompt('Such dir links eine Farbe aus und mal mit dem Finger, was du möchtest! Rechts gibt es auch Bilder zum Ausmalen.');
  }

  App.register('draw', {
    icon: svg(`
      <rect x="10" y="12" width="64" height="76" rx="6" fill="#fff" stroke="${C.sandDeep}" stroke-width="3"/>
      <path d="M18 70 C 26 40 36 78 44 50 S 58 30 64 56" fill="none" stroke="#3F74C2" stroke-width="5" stroke-linecap="round"/>
      <path d="M20 30 C 30 22 38 36 50 26" fill="none" stroke="#D65A4A" stroke-width="5" stroke-linecap="round"/>
      <g transform="rotate(32 80 56)"><path d="M72 30 L78 16 L84 30 Z" fill="#9CC95E"/><rect x="71" y="29" width="14" height="52" rx="3" fill="#9CC95E"/></g>`),
    round,
  });
})();
