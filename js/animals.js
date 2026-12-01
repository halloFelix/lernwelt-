/* Animierte Tiere für Schatzsuche und Tierpuzzle.
   Jedes Tier ist ein SVG (viewBox 0 0 200 200); die Aktion startet über die Klasse „act“ (siehe style.css). */
'use strict';

(() => {
  const INK = '#4E4740';
  const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
  const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="5" fill="#E7A9A0" opacity=".55"/>`;

  const A = {};
  const def = (id, name, line, scene, d) => { A[id] = { id, name, line, scene, d }; };

  def('hase', 'Hase', 'Ein Hase! Er hüpft und wackelt mit den Ohren.', 'wiese', `
    <g class="a-body">
      <g class="ear-l"><ellipse cx="82" cy="46" rx="13" ry="36" fill="#D3CABF"/><ellipse cx="82" cy="50" rx="6" ry="26" fill="#E9C4B8"/></g>
      <g class="ear-r"><ellipse cx="118" cy="46" rx="13" ry="36" fill="#D3CABF"/><ellipse cx="118" cy="50" rx="6" ry="26" fill="#E9C4B8"/></g>
      <ellipse cx="100" cy="152" rx="44" ry="38" fill="#D3CABF"/>
      <ellipse cx="100" cy="158" rx="25" ry="24" fill="#F1EBE3"/>
      <circle cx="100" cy="102" r="36" fill="#D3CABF"/>
      ${eye(87, 96)}${eye(113, 96)}${cheek(78, 112)}${cheek(122, 112)}
      <ellipse cx="100" cy="110" rx="6" ry="4.5" fill="#C98F84"/>
      <path d="M100 114 Q94 122 88 118 M100 114 Q106 122 112 118" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="78" cy="188" rx="16" ry="8" fill="#C7BDB1"/><ellipse cx="122" cy="188" rx="16" ry="8" fill="#C7BDB1"/>
    </g>`);

  def('frosch', 'Frosch', 'Ein Frosch! Er fängt eine Fliege. Hmm, lecker!', 'teich', `
    <g class="fly"><ellipse cx="100" cy="26" rx="7" ry="5" fill="#6E655C"/><ellipse cx="95" cy="20" rx="5" ry="3" fill="#E2E8EA"/><ellipse cx="105" cy="20" rx="5" ry="3" fill="#E2E8EA"/></g>
    <g class="a-body">
      <rect class="tongue" x="96" y="28" width="8" height="106" rx="4" fill="#D98F86"/>
      <ellipse cx="100" cy="150" rx="58" ry="40" fill="#8FA680"/>
      <ellipse cx="100" cy="160" rx="36" ry="24" fill="#D3DDCB"/>
      <circle cx="72" cy="106" r="20" fill="#8FA680"/><circle cx="128" cy="106" r="20" fill="#8FA680"/>
      <circle cx="72" cy="104" r="12" fill="#fff"/><circle cx="128" cy="104" r="12" fill="#fff"/>
      ${eye(72, 106, 6)}${eye(128, 106, 6)}
      <path d="M66 132 Q100 150 134 132" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${cheek(60, 134)}${cheek(140, 134)}
      <ellipse cx="62" cy="186" rx="20" ry="8" fill="#7A9270"/><ellipse cx="138" cy="186" rx="20" ry="8" fill="#7A9270"/>
    </g>`);

  def('pinguin', 'Pinguin', 'Ein Pinguin mit Schal! Er watschelt hin und her.', 'eis', `
    <g class="a-body">
      <ellipse class="wing-l" cx="56" cy="132" rx="11" ry="32" fill="#5F5A55"/>
      <ellipse class="wing-r" cx="144" cy="132" rx="11" ry="32" fill="#5F5A55"/>
      <ellipse cx="100" cy="128" rx="48" ry="62" fill="#5F5A55"/>
      <ellipse cx="100" cy="140" rx="32" ry="46" fill="#FBF7F0"/>
      <circle cx="86" cy="92" r="9" fill="#fff"/><circle cx="114" cy="92" r="9" fill="#fff"/>
      ${eye(87, 93, 4.5)}${eye(113, 93, 4.5)}
      <polygon points="91,104 109,104 100,116" fill="#D9B25E"/>
      <path d="M62 116 Q100 130 138 116 L138 126 Q100 140 62 126 Z" fill="#C0705A"/>
      <rect x="120" y="124" width="12" height="28" rx="4" fill="#C0705A"/>
      <ellipse cx="84" cy="190" rx="14" ry="7" fill="#D9A94E"/><ellipse cx="116" cy="190" rx="14" ry="7" fill="#D9A94E"/>
    </g>`);

  def('elefant', 'Elefant', 'Ein Elefant! Er spritzt mit Wasser. Platsch!', 'savanne', `
    <g class="drops">
      <circle class="d1" cx="150" cy="58" r="5" fill="#9DBED0"/><circle class="d2" cx="156" cy="64" r="4" fill="#9DBED0"/>
      <circle class="d3" cx="144" cy="62" r="4" fill="#9DBED0"/><circle class="d4" cx="152" cy="70" r="3.5" fill="#9DBED0"/>
    </g>
    <g class="a-body">
      <circle cx="58" cy="100" r="34" fill="#A9B4B8"/><circle cx="142" cy="100" r="34" fill="#A9B4B8"/>
      <circle cx="58" cy="102" r="22" fill="#D6B3AC" opacity=".6"/><circle cx="142" cy="102" r="22" fill="#D6B3AC" opacity=".6"/>
      <ellipse cx="100" cy="162" rx="50" ry="32" fill="#B5BEC2"/>
      <circle cx="100" cy="104" r="40" fill="#B5BEC2"/>
      <path class="trunk" d="M100 120 C 100 142 120 148 128 132 C 134 118 132 96 146 76" stroke="#B5BEC2" stroke-width="17" fill="none" stroke-linecap="round"/>
      ${eye(86, 96, 5)}${eye(114, 96, 5)}${cheek(76, 114)}${cheek(124, 114)}
      <rect x="66" y="176" width="22" height="20" rx="8" fill="#A9B4B8"/><rect x="112" y="176" width="22" height="20" rx="8" fill="#A9B4B8"/>
    </g>`);

  def('schwein', 'Schwein', 'Ein Schwein mit Partyhut! Es tanzt.', 'wiese', `
    <g class="a-body">
      <path class="tail" d="M146 150 c 10 -4 12 8 4 8 c -8 0 -4 -12 6 -10" stroke="#D9A094" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="154" rx="48" ry="36" fill="#E9BAAE"/>
      <polygon points="66,72 74,98 92,84" fill="#D9A094"/><polygon points="134,72 126,98 108,84" fill="#D9A094"/>
      <circle cx="100" cy="106" r="36" fill="#E9BAAE"/>
      <polygon points="100,34 86,74 114,74" fill="#D9B25E"/><circle cx="100" cy="34" r="6" fill="#C0705A"/>
      <circle cx="94" cy="60" r="3" fill="#C0705A"/><circle cx="105" cy="52" r="2.5" fill="#7895AA"/>
      ${eye(87, 100, 5)}${eye(113, 100, 5)}
      <ellipse cx="100" cy="118" rx="15" ry="11" fill="#D9A094"/>
      <ellipse cx="95" cy="118" rx="3" ry="4" fill="#A7766D"/><ellipse cx="105" cy="118" rx="3" ry="4" fill="#A7766D"/>
      <ellipse cx="78" cy="188" rx="12" ry="8" fill="#D9A094"/><ellipse cx="122" cy="188" rx="12" ry="8" fill="#D9A094"/>
    </g>`);

  def('baer', 'Bär', 'Ein Bär! Er macht Seifenblasen.', 'wald', `
    <g class="bubbles">
      <circle class="b1" cx="152" cy="64" r="10" fill="#DCEAF0" fill-opacity=".35" stroke="#9DBED0" stroke-width="2.5"/>
      <circle class="b2" cx="160" cy="70" r="7" fill="#DCEAF0" fill-opacity=".35" stroke="#9DBED0" stroke-width="2.5"/>
      <circle class="b3" cx="146" cy="72" r="8" fill="#DCEAF0" fill-opacity=".35" stroke="#9DBED0" stroke-width="2.5"/>
      <circle class="b4" cx="156" cy="60" r="6" fill="#DCEAF0" fill-opacity=".35" stroke="#9DBED0" stroke-width="2.5"/>
    </g>
    <g class="a-body">
      <circle cx="70" cy="70" r="16" fill="#A47E5E"/><circle cx="130" cy="70" r="16" fill="#A47E5E"/>
      <circle cx="70" cy="70" r="8" fill="#C9A486"/><circle cx="130" cy="70" r="8" fill="#C9A486"/>
      <ellipse cx="100" cy="156" rx="50" ry="38" fill="#A47E5E"/>
      <ellipse cx="100" cy="160" rx="30" ry="26" fill="#C9A486"/>
      <circle cx="100" cy="104" r="40" fill="#A47E5E"/>
      <ellipse cx="100" cy="118" rx="18" ry="14" fill="#E3CDB6"/>
      <ellipse cx="100" cy="112" rx="7" ry="5" fill="${INK}"/>
      ${eye(86, 96, 5)}${eye(114, 96, 5)}
      <path d="M128 150 L146 82" stroke="#8E6E55" stroke-width="5" stroke-linecap="round"/>
      <circle cx="148" cy="74" r="9" fill="none" stroke="#8E6E55" stroke-width="4"/>
      <ellipse cx="128" cy="152" rx="11" ry="9" fill="#A47E5E"/>
    </g>`);

  def('katze', 'Katze', 'Eine Katze! Sie spielt mit dem Wollknäuel.', 'stube', `
    <g class="yarn"><circle cx="40" cy="178" r="16" fill="#7895AA"/><path d="M28 170 Q40 160 52 172 M26 182 Q40 172 54 184 M34 192 Q44 182 54 188" stroke="#A7BDCB" stroke-width="2.5" fill="none"/></g>
    <g class="a-body">
      <path class="tail" d="M140 170 C 168 168 172 132 156 120" stroke="#D9A06A" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="108" cy="160" rx="42" ry="32" fill="#D9A06A"/>
      <g class="head">
        <polygon points="72,76 78,108 98,88" fill="#D9A06A"/><polygon points="136,76 130,108 110,88" fill="#D9A06A"/>
        <polygon points="78,84 82,102 92,92" fill="#E9C4B8"/><polygon points="130,84 126,102 116,92" fill="#E9C4B8"/>
        <circle cx="104" cy="112" r="32" fill="#D9A06A"/>
        ${eye(92, 108, 5)}${eye(116, 108, 5)}${cheek(84, 122)}${cheek(124, 122)}
        <polygon points="100,118 108,118 104,123" fill="#C98F84"/>
        <path d="M104 123 Q99 129 94 126 M104 123 Q109 129 114 126" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M70 116 L86 118 M70 124 L86 122 M138 116 L122 118 M138 124 L122 122" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
      </g>
      <ellipse cx="84" cy="188" rx="12" ry="7" fill="#C98F5A"/><ellipse cx="124" cy="188" rx="12" ry="7" fill="#C98F5A"/>
    </g>`);

  def('hund', 'Hund', 'Ein Hund! Er wedelt mit dem Schwanz und freut sich.', 'wiese', `
    <g class="a-body">
      <path class="tail" d="M142 152 C 160 146 166 128 160 116" stroke="#C9A97E" stroke-width="10" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="156" rx="46" ry="36" fill="#E3CDA8"/>
      <ellipse cx="100" cy="162" rx="24" ry="22" fill="#F3E8D4"/>
      <ellipse class="ear-l" cx="66" cy="98" rx="14" ry="28" fill="#A47E5E"/>
      <ellipse class="ear-r" cx="134" cy="98" rx="14" ry="28" fill="#A47E5E"/>
      <circle cx="100" cy="102" r="36" fill="#E3CDA8"/>
      <circle cx="114" cy="92" r="11" fill="#C9A97E" opacity=".6"/>
      ${eye(87, 96, 5)}${eye(113, 96, 5)}
      <ellipse cx="100" cy="112" rx="8" ry="6" fill="${INK}"/>
      <path d="M100 118 Q94 126 88 122 M100 118 Q106 126 112 122" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path class="tongue" d="M96 124 Q100 140 104 124 Z" fill="#D98F86"/>
      <ellipse cx="80" cy="188" rx="14" ry="8" fill="#C9A97E"/><ellipse cx="120" cy="188" rx="14" ry="8" fill="#C9A97E"/>
    </g>`);

  // Hintergründe für das Puzzle (geben jedem Teil eigene Merkmale)
  const SCENES = {
    wiese:   { sky: '#DCE5E6', ground: '#C3CFB4', extra: '<circle cx="168" cy="34" r="16" fill="#E3C38C"/><path d="M20 40 h40 a10 10 0 0 0 -16 -12 a12 12 0 0 0 -22 4 a8 8 0 0 0 -2 8z" fill="#fff" opacity=".8"/><g fill="#E9C4B8"><circle cx="24" cy="176" r="4"/><circle cx="178" cy="184" r="4"/><circle cx="34" cy="190" r="3"/></g>' },
    teich:   { sky: '#DCE5E6', ground: '#B9CBC9', extra: '<circle cx="34" cy="34" r="14" fill="#E3C38C"/><ellipse cx="40" cy="176" rx="22" ry="6" fill="#8FA680"/><ellipse cx="170" cy="182" rx="20" ry="5" fill="#8FA680"/><path d="M178 150 v-40 M184 150 v-30" stroke="#7A8C72" stroke-width="3"/>' },
    eis:     { sky: '#E6ECEE', ground: '#F4F6F6', extra: '<path d="M0 150 L30 120 L56 150 Z M150 150 L176 110 L200 150 Z" fill="#DCE5EA"/><circle cx="160" cy="36" r="4" fill="#fff"/><circle cx="40" cy="50" r="3" fill="#fff"/><circle cx="100" cy="24" r="3" fill="#fff"/>' },
    savanne: { sky: '#EEE2CC', ground: '#D8C493', extra: '<circle cx="40" cy="40" r="18" fill="#E3B47C"/><path d="M160 150 v-34 M140 116 h40 q-20 -18 -40 0z" stroke="#8E6E55" stroke-width="4" fill="#9DAE94"/>' },
    wald:    { sky: '#DEE6DE', ground: '#BFCBB0', extra: '<g fill="#9DAE94"><polygon points="20,150 36,96 52,150"/><polygon points="160,150 176,90 192,150"/></g><circle cx="100" cy="26" r="12" fill="#E3C38C"/>' },
    stube:   { sky: '#EFE3D3', ground: '#D9C2A0', extra: '<rect x="18" y="26" width="40" height="34" rx="4" fill="#DCE5E6" stroke="#C9A97E" stroke-width="4"/><path d="M38 26 v34 M18 43 h40" stroke="#C9A97E" stroke-width="3"/><rect x="150" y="30" width="30" height="40" rx="4" fill="#C0705A" opacity=".5"/>' },
  };

  App.animals = A;
  App.animalSvg = (id, cls = '') => `<svg class="animal ani-${id} ${cls}" viewBox="0 0 200 200" aria-hidden="true">${A[id].d}</svg>`;
  App.sceneSvg = (id, extraCls = '') => {
    const s = SCENES[A[id].scene];
    return `<svg class="scene ani-${id} ${extraCls}" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true">
      <rect width="200" height="200" fill="${s.sky}"/>
      <path d="M0 140 Q60 120 110 136 T200 132 V200 H0 Z" fill="${s.ground}"/>
      ${s.extra}
      <g transform="translate(24 22) scale(.76)">${A[id].d}</g>
    </svg>`;
  };
  // Aktion (neu) starten
  App.playAnimal = el => {
    el.classList.remove('act');
    void el.getBoundingClientRect();
    el.classList.add('act');
  };
})();
