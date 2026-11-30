/* Gemeinsame Bausteine: Bilder (SVG), Formen, Ziehen & Ablegen */
'use strict';

(() => {
  const C = App.colors;
  const { svg } = App.util;
  const W = '#FBF7F0';      // fast weiß
  const BROWN = C.brown;
  const DG = C.greyDeep;

  /* ---------------- Bilder (viewBox 0 0 100 100) ---------------- */
  const P = {};
  const def = (id, name, art, d) => { P[id] = { id, name, art, d }; };
  const stem = (x1, y1, x2, y2, w = 4) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${DG}" stroke-width="${w}" stroke-linecap="round"/>`;

  def('apfel', 'Apfel', 'der', `
    <path d="M50 30 C 38 22 17 24 15 46 C 13 68 30 90 42 90 C 46 90 48 88 50 88 C 52 88 54 90 58 90 C 70 90 87 68 85 46 C 83 24 62 22 50 30 Z" fill="${C.terra}"/>
    <path d="M50 30 C 50 22 52 16 56 11" stroke="${DG}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M55 21 C 60 11 72 10 77 14 C 71 22 61 25 55 21 Z" fill="${C.sage}"/>`);
  def('birne', 'Birne', 'die', `
    <path d="M50 20 C 41 20 39 31 39 39 C 39 48 25 54 25 70 C 25 84 37 92 50 92 C 63 92 75 84 75 70 C 75 54 61 48 61 39 C 61 31 59 20 50 20 Z" fill="${C.ochre}"/>
    ${stem(50, 21, 54, 8)}
    <path d="M53 14 C 58 6 68 6 72 9 C 67 16 58 18 53 14 Z" fill="${C.sage}"/>`);
  def('banane', 'Banane', 'die', `
    <path d="M20 26 C 22 64 46 86 84 76 C 88 75 89 70 85 69 C 58 72 36 58 31 26 C 30 20 20 20 20 26 Z" fill="${C.ochre}"/>
    ${stem(25, 24, 23, 14, 6)}`);
  def('ball', 'Ball', 'der', `
    <circle cx="50" cy="52" r="40" fill="${C.stone}"/>
    <path d="M10 52 C 30 64 70 64 90 52" stroke="${W}" stroke-width="5" fill="none"/>
    <path d="M50 12 C 38 32 38 72 50 92" stroke="${W}" stroke-width="5" fill="none"/>`);
  def('baum', 'Baum', 'der', `
    <rect x="43" y="56" width="14" height="36" rx="4" fill="${BROWN}"/>
    <circle cx="50" cy="40" r="30" fill="${C.sage}"/>
    <circle cx="30" cy="54" r="16" fill="${C.sage}"/><circle cx="70" cy="54" r="16" fill="${C.sage}"/>`);
  def('brot', 'Brot', 'das', `
    <path d="M10 64 C 10 38 30 28 50 28 C 70 28 90 38 90 64 V74 C 90 79 87 82 82 82 H18 C 13 82 10 79 10 74 Z" fill="#CFA06A"/>
    <path d="M34 40 L28 54 M52 38 L46 54 M70 40 L64 54" stroke="#A87C4E" stroke-width="4" stroke-linecap="round"/>`);
  def('mond', 'Mond', 'der', `<path d="M58 10 A40 40 0 1 0 58 90 A48 48 0 0 1 58 10 Z" fill="${C.ochre}"/>`);
  def('maus', 'Maus', 'die', `
    <path d="M86 72 C 96 72 96 86 84 86" stroke="${C.grey}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M12 70 C 18 48 38 40 58 42 C 78 44 88 56 88 72 H22 C 16 72 12 72 12 70 Z" fill="${C.grey}"/>
    <circle cx="48" cy="38" r="12" fill="${C.grey}"/><circle cx="48" cy="38" r="6" fill="${C.rose}"/>
    <circle cx="28" cy="58" r="3.5" fill="${DG}"/><circle cx="13" cy="68" r="3" fill="${C.rose}"/>`);
  def('milch', 'Milch', 'die', `
    <path d="M30 30 L38 12 H62 L70 30 V90 H30 Z" fill="${W}" stroke="${C.sandDeep}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="30" y="48" width="40" height="20" fill="${C.stone}"/>
    <path d="M30 30 H70" stroke="${C.sandDeep}" stroke-width="3"/>`);
  def('melone', 'Melone', 'die', `
    <path d="M6 36 A44 44 0 0 0 94 36 Z" fill="${C.sage}"/>
    <path d="M14 36 A36 36 0 0 0 86 36 Z" fill="${C.terra}"/>
    <ellipse cx="36" cy="50" rx="2.5" ry="4" fill="${DG}"/><ellipse cx="50" cy="56" rx="2.5" ry="4" fill="${DG}"/><ellipse cx="64" cy="50" rx="2.5" ry="4" fill="${DG}"/>`);
  def('sonne', 'Sonne', 'die', `
    <g stroke="${C.ochre}" stroke-width="6" stroke-linecap="round">
      <path d="M50 8 V20 M50 80 V92 M8 50 H20 M80 50 H92 M20 20 L28 28 M72 72 L80 80 M80 20 L72 28 M20 80 L28 72"/></g>
    <circle cx="50" cy="50" r="22" fill="${C.ochre}"/>`);
  def('socke', 'Socke', 'die', `
    <path d="M36 8 H64 V54 L80 66 C 90 74 84 92 70 90 L40 84 C 30 82 28 72 34 66 L36 62 Z" fill="${C.stone}"/>
    <rect x="36" y="8" width="28" height="12" fill="${W}" opacity=".7"/>`);
  def('fisch', 'Fisch', 'der', `
    <path d="M70 50 L92 32 V68 Z" fill="${C.stone}" stroke="${C.stone}" stroke-width="4" stroke-linejoin="round"/>
    <ellipse cx="44" cy="50" rx="34" ry="22" fill="${C.stone}"/>
    <circle cx="26" cy="46" r="4" fill="${W}"/>`);
  def('haus', 'Haus', 'das', `
    <rect x="22" y="46" width="56" height="44" fill="${C.sandDeep}"/>
    <path d="M12 50 L50 14 L88 50 Z" fill="${C.terra}" stroke="${C.terra}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="42" y="64" width="16" height="26" rx="2" fill="${BROWN}"/>`);
  def('herz', 'Herz', 'das', `<path d="M50 88 C 22 68 7 52 7 33 C 7 19 18 10 30 10 C 39 10 46 15 50 23 C 54 15 61 10 70 10 C 82 10 93 19 93 33 C 93 52 78 68 50 88 Z" fill="${C.terra}"/>`);
  def('hut', 'Hut', 'der', `
    <ellipse cx="50" cy="74" rx="44" ry="10" fill="${BROWN}"/>
    <path d="M28 74 V40 C 28 30 72 30 72 40 V74 Z" fill="${BROWN}"/>
    <rect x="28" y="58" width="44" height="8" fill="${C.ochre}"/>`);
  def('eis', 'Eis', 'das', `
    <path d="M32 46 L50 94 L68 46 Z" fill="${C.ochre}" stroke="${C.ochre}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="50" cy="34" r="22" fill="${C.rose}"/>`);
  def('ei', 'Ei', 'das', `<ellipse cx="50" cy="54" rx="28" ry="36" fill="${W}" stroke="${C.sandDeep}" stroke-width="3"/>`);
  def('tasse', 'Tasse', 'die', `
    <path d="M70 40 C 90 40 90 66 70 66" stroke="${C.stone}" stroke-width="7" fill="none"/>
    <path d="M18 30 H74 V64 C 74 78 64 86 50 86 H42 C 28 86 18 78 18 64 Z" fill="${C.stone}"/>`);
  def('tomate', 'Tomate', 'die', `
    <ellipse cx="50" cy="56" rx="38" ry="33" fill="${C.terra}"/>
    <path d="M50 26 L40 18 L46 30 L32 30 L46 34 L50 40 L54 34 L68 30 L54 30 L60 18 Z" fill="${C.sage}" stroke="${C.sage}" stroke-width="3" stroke-linejoin="round"/>`);
  def('kerze', 'Kerze', 'die', `
    <rect x="36" y="38" width="28" height="54" rx="4" fill="${W}" stroke="${C.sandDeep}" stroke-width="3"/>
    <path d="M50 8 C 58 18 60 26 50 32 C 40 26 42 18 50 8 Z" fill="${C.ochre}"/>`);
  def('krone', 'Krone', 'die', `<path d="M12 78 L16 30 L34 52 L50 22 L66 52 L84 30 L88 78 Z" fill="${C.ochre}" stroke="${C.ochre}" stroke-width="5" stroke-linejoin="round"/>`);
  def('kaese', 'Käse', 'der', `
    <path d="M10 70 L90 38 V78 H10 Z" fill="#E2C178" stroke="#E2C178" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="36" cy="68" r="5" fill="#C9A45C"/><circle cx="66" cy="62" r="6" fill="#C9A45C"/><circle cx="78" cy="70" r="3.5" fill="#C9A45C"/>`);
  def('karotte', 'Karotte', 'die', `
    <path d="M34 30 C 44 26 56 26 66 30 L52 94 C 51 96 49 96 48 94 Z" fill="#CF8A5A" stroke="#CF8A5A" stroke-width="3" stroke-linejoin="round"/>
    <path d="M50 28 C 42 16 36 12 34 8 M50 28 C 50 16 50 10 50 4 M50 28 C 58 16 64 12 66 8" stroke="${C.sage}" stroke-width="5" stroke-linecap="round" fill="none"/>`);
  def('kirschen', 'Kirschen', 'die', `
    <path d="M34 66 C 40 40 52 22 64 12 C 64 30 66 50 70 66" stroke="${C.sage}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="72" r="17" fill="${C.terra}"/><circle cx="70" cy="74" r="17" fill="${C.terra}"/>`);
  def('leiter', 'Leiter', 'die', `<g stroke="${BROWN}" stroke-width="7" stroke-linecap="round"><path d="M30 8 V92 M70 8 V92 M30 24 H70 M30 44 H70 M30 64 H70 M30 84 H70"/></g>`);
  def('loeffel', 'Löffel', 'der', `
    <rect x="46" y="44" width="8" height="50" rx="4" fill="${C.grey}"/>
    <ellipse cx="50" cy="26" rx="17" ry="22" fill="${C.grey}"/>`);
  def('nuss', 'Nuss', 'die', `
    <path d="M50 12 C 72 12 84 34 84 54 C 84 76 68 90 50 90 C 32 90 16 76 16 54 C 16 34 28 12 50 12 Z" fill="#B48A62"/>
    <path d="M50 12 C 42 30 42 70 50 90" stroke="#9A7350" stroke-width="3" fill="none"/>`);
  def('rakete', 'Rakete', 'die', `
    <path d="M34 62 L20 84 L36 80 Z M66 62 L80 84 L64 80 Z" fill="${C.terra}"/>
    <path d="M50 6 C 66 20 68 48 64 82 H36 C 32 48 34 20 50 6 Z" fill="${C.stone}"/>
    <circle cx="50" cy="40" r="9" fill="${W}"/>
    <path d="M42 84 L50 96 L58 84 Z" fill="${C.ochre}"/>`);
  def('gurke', 'Gurke', 'die', `
    <rect x="10" y="34" width="80" height="32" rx="16" fill="${C.sage}" transform="rotate(-20 50 50)"/>
    <g fill="#7A8C72" transform="rotate(-20 50 50)"><circle cx="30" cy="46" r="2.5"/><circle cx="46" cy="54" r="2.5"/><circle cx="62" cy="45" r="2.5"/><circle cx="74" cy="54" r="2.5"/></g>`);
  def('zitrone', 'Zitrone', 'die', `<path d="M8 50 C 14 46 18 28 50 26 C 82 28 86 46 92 50 C 86 54 82 72 50 74 C 18 72 14 54 8 50 Z" fill="#E0BF62"/>`);
  def('pilz', 'Pilz', 'der', `
    <path d="M40 52 L37 86 C 37 91 63 91 63 86 L60 52 Z" fill="#EFE6D6" stroke="${C.sandDeep}" stroke-width="2"/>
    <path d="M11 57 C 11 30 30 15 50 15 C 70 15 89 30 89 57 Z" fill="${C.terra}"/>
    <circle cx="34" cy="36" r="5" fill="#F1E4D3"/><circle cx="58" cy="28" r="4" fill="#F1E4D3"/><circle cx="68" cy="44" r="5" fill="#F1E4D3"/>`);
  def('wolke', 'Wolke', 'die', `
    <path d="M24 72 C 10 72 8 52 24 50 C 24 34 44 28 52 40 C 60 26 84 32 80 52 C 94 54 92 72 78 72 Z" fill="#B8C5C8"/>`);
  def('uhr', 'Uhr', 'die', `
    <circle cx="50" cy="50" r="40" fill="${W}" stroke="${C.stone}" stroke-width="6"/>
    <path d="M50 50 V28 M50 50 L64 58" stroke="${DG}" stroke-width="5" stroke-linecap="round"/>`);
  def('auto', 'Auto', 'das', `
    <path d="M10 66 V54 C 10 50 12 48 16 48 L28 32 C 30 30 32 28 36 28 H62 C 66 28 68 30 70 32 L80 48 H86 C 90 48 92 52 92 56 V66 Z" fill="${C.terra}"/>
    <path d="M34 34 H48 V48 H24 Z M54 34 H66 L74 48 H54 Z" fill="${W}" opacity=".85"/>
    <circle cx="30" cy="68" r="10" fill="${DG}"/><circle cx="72" cy="68" r="10" fill="${DG}"/>`);
  def('blatt', 'Blatt', 'das', `
    <path d="M50 7 C 77 25 81 60 50 93 C 19 60 23 25 50 7 Z" fill="${C.sage}"/>
    <path d="M50 22 V86 M50 44 L38 34 M50 44 L62 34 M50 62 L36 52 M50 62 L64 52" stroke="#7A8C72" stroke-width="3" stroke-linecap="round" fill="none"/>`);

  def('erdbeere', 'Erdbeere', 'die', `
    <path d="M50 92 C 26 74 16 54 20 40 C 24 28 38 26 50 32 C 62 26 76 28 80 40 C 84 54 74 74 50 92 Z" fill="${C.terra}"/>
    <g fill="${C.ochre}"><ellipse cx="38" cy="48" rx="2" ry="3"/><ellipse cx="54" cy="46" rx="2" ry="3"/><ellipse cx="66" cy="54" rx="2" ry="3"/><ellipse cx="44" cy="62" rx="2" ry="3"/><ellipse cx="58" cy="68" rx="2" ry="3"/><ellipse cx="34" cy="60" rx="2" ry="3"/></g>
    <path d="M30 32 L38 18 L50 28 L62 18 L70 32 C 60 38 40 38 30 32 Z" fill="${C.sage}"/>`);
  def('paprika', 'Paprika', 'die', `
    <path d="M24 42 C 24 30 36 28 42 34 C 46 30 54 30 58 34 C 64 28 76 30 76 42 C 76 64 72 88 60 90 C 54 91 52 88 50 88 C 48 88 46 91 40 90 C 28 88 24 64 24 42 Z" fill="${C.sage}"/>
    <path d="M50 32 C 50 22 54 16 60 12" stroke="#7A8C72" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  def('saft', 'Saft', 'der', `
    <path d="M58 24 L64 6 H72" stroke="${C.grey}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="28" y="24" width="44" height="68" rx="5" fill="${C.ochre}"/>
    <circle cx="50" cy="58" r="12" fill="#CF8A5A"/><path d="M50 46 C 52 42 56 40 60 41" stroke="${C.sage}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
  def('honig', 'Honig', 'der', `
    <rect x="24" y="32" width="52" height="58" rx="12" fill="#D9A94E"/>
    <rect x="28" y="18" width="44" height="16" rx="5" fill="${BROWN}"/>
    <rect x="34" y="50" width="32" height="22" rx="5" fill="${W}" opacity=".8"/>`);
  def('kuchen', 'Kuchen', 'der', `
    <path d="M10 76 L90 46 V82 H10 Z" fill="#E9D3A8" stroke="#E9D3A8" stroke-width="4" stroke-linejoin="round"/>
    <path d="M10 76 L90 46 V58 L10 84 Z" fill="${C.rose}" opacity=".9"/>
    <circle cx="74" cy="44" r="7" fill="${C.terra}"/>`);

  App.pics = P;
  App.pic = id => svg(P[id].d);
  App.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  App.withArt = id => App.cap(P[id].art) + ' ' + P[id].name;   // „Der Apfel"

  /* ---------------- Einfache Formen (für Muster) ---------------- */
  App.shapes = {
    circle:   '<circle cx="50" cy="50" r="42"/>',
    square:   '<rect x="12" y="12" width="76" height="76" rx="8"/>',
    triangle: '<polygon points="50,10 92,86 8,86"/>',
    heart:    '<path d="M50 88 C 22 68 7 52 7 33 C 7 19 18 10 30 10 C 39 10 46 15 50 23 C 54 15 61 10 70 10 C 82 10 93 19 93 33 C 93 52 78 68 50 88 Z"/>',
    diamond:  '<polygon points="50,6 88,50 50,94 12,50"/>',
    star:     '<polygon points="50,6 61,38 95,38 67,58 78,91 50,71 22,91 33,58 5,38 39,38"/>',
  };
  App.shapeSvg = (key, fill) => svg(`<g fill="${fill}" stroke="${fill}" stroke-width="4" stroke-linejoin="round">${App.shapes[key]}</g>`);

  /* ---------------- Ziehen & Ablegen ---------------- */
  // it = { el, x, y (Mitte), hx, hy (Heimatplatz), s (Größe) }
  App.makeDrag = function (ctx) {
    let lock = null;
    const place = (it, scale = 1) => {
      it.el.style.transform = `translate(${it.x - it.s / 2}px, ${it.y - it.s / 2}px) scale(${scale})`;
    };
    const snap = (it, scale = 1) => {           // ohne Animation (z. B. beim Drehen)
      it.el.style.transition = 'none';
      place(it, scale);
      void it.el.offsetWidth;
      it.el.style.transition = '';
    };
    const home = it => { it.x = it.hx; it.y = it.hy; place(it); };
    const size = (it, s) => { it.s = s; it.el.style.width = it.el.style.height = s + 'px'; };
    function add(it, { onDrop, canDrag = () => true }) {
      let st = null;
      it.el.classList.add('piece');
      it.el.addEventListener('pointerdown', e => {
        if (lock || !ctx.alive || !canDrag(it)) return;
        e.preventDefault();
        lock = it;
        try { it.el.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
        st = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: it.x, y: it.y };
        it.el.classList.add('dragging');
        place(it, 1.06);
      });
      it.el.addEventListener('pointermove', e => {
        if (!st || e.pointerId !== st.id) return;
        const { w, h } = ctx.size();
        it.x = Math.max(it.s * 0.3, Math.min(w - it.s * 0.3, st.x + e.clientX - st.cx));
        it.y = Math.max(it.s * 0.3, Math.min(h - it.s * 0.3, st.y + e.clientY - st.cy));
        place(it, 1.06);
      });
      const end = e => {
        if (!st || e.pointerId !== st.id) return;
        st = null;
        lock = null;
        it.el.classList.remove('dragging');
        onDrop(it);
      };
      it.el.addEventListener('pointerup', end);
      it.el.addEventListener('pointercancel', end);
    }
    return { add, place, snap, home, size };
  };

  // Rechteck-Test mit großzügigem Rand
  App.inRect = (x, y, r, pad = 0) => x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
})();
