/* Ruhige Lernwelt – Kern: Speicher, Sprache, Bildschirme, Spielzeit, Anpassung, Elternbereich */
'use strict';

const App = (() => {
  const KEY = 'ruhigeLernwelt.v1';

  const AREAS = [
    { id: 'formen', name: 'Formen & Farben' },
    { id: 'zahlen', name: 'Zahlen & Mengen' },
    { id: 'laute',  name: 'Buchstaben & Laute' },
    { id: 'logik',  name: 'Gedächtnis & Logik' },
    { id: 'spass',  name: 'Spiel & Spaß' },
  ];

  // Alle 8 Spiele (Reihenfolge = Reihenfolge der Kacheln). Umsetzung registriert sich per App.register().
  const GAMES = [
    { id: 'shapes',  area: 'formen', name: 'Formen einsetzen' },
    { id: 'colors',  area: 'formen', name: 'Nach Farben sortieren' },
    { id: 'count',   area: 'zahlen', name: 'Zählen' },
    { id: 'compare', area: 'zahlen', name: 'Wo sind mehr?' },
    { id: 'sounds',  area: 'laute',  name: 'Anlaute erkennen' },
    { id: 'letters', area: 'laute',  name: 'Buchstaben nachfahren' },
    { id: 'memory',  area: 'logik',  name: 'Memory' },
    { id: 'pattern', area: 'logik',  name: 'Muster fortsetzen' },
    { id: 'shopping', area: 'logik', name: 'Einkaufen' },
    { id: 'treasure', area: 'spass', name: 'Schatzsuche' },
    { id: 'puzzle',   area: 'spass', name: 'Tierpuzzle' },
    { id: 'balloons', area: 'spass', name: 'Ballons' },
    { id: 'paint',    area: 'spass', name: 'Malbuch' },
    { id: 'draw',     area: 'spass', name: 'Malen' },
  ];
  const impl = {};

  const MAX_LEVEL = 5;
  const UP_AFTER = 3;          // so viele fehlerfreie Runden in Folge → etwas schwerer
  const DOWN_AFTER = 2;        // so viele mühsame Runden → etwas leichter
  const GRACE_MS = 5 * 60000;  // laufende Aufgabe darf noch beendet werden – spätestens nach 5 Min. Pause
  const NEW_SESSION_MS = 30 * 60000; // 30 Min. nicht benutzt → neue Spielzeit
  const PAUSE_LOCK_MS = 60 * 60000;  // Pausenbildschirm bleibt bis zu 60 Min. (oder bis Eltern freigeben)

  const DEFAULTS = {
    settings: {
      enabled: Object.fromEntries(GAMES.map(g => [g.id, true])),
      limitMin: 15,
      speech: true,
      rate: 0.95,
      v: 2,
      voiceURI: '',
      adaptive: true,
      startLevel: Object.fromEntries(AREAS.map(a => [a.id, 1])),
    },
    progress: {},
    play: { playedMs: 0, lastActive: 0, lockedAt: 0 },
  };

  /* ---------------- Speicher ---------------- */
  let S;
  function load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
    const d = JSON.parse(JSON.stringify(DEFAULTS));
    if (raw && typeof raw === 'object') {
      Object.assign(d.settings, raw.settings || {});
      // Umstellung auf das neue, natürlichere Standard-Sprechtempo
      if (!(raw.settings || {}).v) { if (d.settings.rate === 0.85) d.settings.rate = 0.95; d.settings.v = 2; }
      d.settings.enabled = Object.assign({}, DEFAULTS.settings.enabled, (raw.settings || {}).enabled);
      d.settings.startLevel = Object.assign({}, DEFAULTS.settings.startLevel, (raw.settings || {}).startLevel);
      d.progress = raw.progress || {};
      d.play = Object.assign(d.play, raw.play || {});
    }
    S = d;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* privat / voll – App läuft trotzdem */ }
  }

  /* ---------------- Hilfsfunktionen ---------------- */
  const $ = id => document.getElementById(id);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function h(tag, attrs, html) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === 'class') el.className = attrs[k];
      else if (k === 'style') el.style.cssText = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    if (html != null) el.innerHTML = html;
    return el;
  }
  /* Zuverlässiges Antippen für Kinderhände:
     löst beim Loslassen aus, auch wenn der Finger etwas verrutscht (Safari wertet das sonst nicht als Klick). */
  function onTap(el, fn) {
    let id = null;
    const clear = () => { id = null; el.classList.remove('pressed'); };
    el.addEventListener('pointerdown', e => {
      if (e.button > 0 || id !== null) return;
      id = e.pointerId;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      el.classList.add('pressed');
    });
    el.addEventListener('pointerup', e => {
      if (e.pointerId !== id) return;
      clear();
      const r = el.getBoundingClientRect(), pad = 30;
      if (e.clientX >= r.left - pad && e.clientX <= r.right + pad && e.clientY >= r.top - pad && e.clientY <= r.bottom + pad) fn(e);
    });
    el.addEventListener('pointercancel', clear);
    el.addEventListener('lostpointercapture', clear);
    // Tastatur/Bedienungshilfen (kein Zeiger): normaler Klick
    el.addEventListener('click', e => { if (e.detail === 0) fn(e); });
  }
  const svg = (inner, vb = '0 0 100 100') => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;

  /* ---------------- Sprache ---------------- */
  const Speech = {
    voice: null,
    unlocked: false,
    current: null,             // Referenz halten – sonst bricht Safari Ansagen manchmal ab
    last: Promise.resolve(),
    available: () => 'speechSynthesis' in window,
    germanVoices() {
      if (!this.available()) return [];
      return speechSynthesis.getVoices().filter(v => /^de([-_]|$)/i.test(v.lang))
        .sort((a, b) => this.score(b) - this.score(a));
    },
    // Bewertet, wie natürlich eine Stimme klingt (Premium/Erweitert/„Natural“ zuerst, Spaßstimmen nie)
    score(v) {
      const s = (v.name + ' ' + v.voiceURI).toLowerCase();
      if (/eloquence|grandma|grandpa|rocko|shelley|sandy|reed|eddy|\bflo\b|albert|bahh|bells|boing|bubbles|cellos|wobble|whisper|zarvox|jester|organ|superstar|trinoids|\bfred\b|junior|kathy|ralph|bad news|good news/.test(s)) return -100;
      let sc = 0;
      if (/premium/.test(s)) sc += 40;
      if (/enhanced|erweitert|verbessert|natural|neural|online/.test(s)) sc += 30;
      if (/anna|petra|helena|marlene|katja|vicki|seraphina|amala|google deutsch/.test(s)) sc += 10;
      if (/de[-_]de/i.test(v.lang)) sc += 5;
      if (v.localService) sc += 2;
      return sc;
    },
    quality(v) {
      const sc = this.score(v);
      return sc >= 40 ? 'sehr natürlich' : sc >= 30 ? 'natürlich' : 'einfach';
    },
    pickVoice() {
      const vs = this.germanVoices();
      if (!vs.length) { this.voice = null; return; }
      this.voice = vs.find(v => v.voiceURI === S.settings.voiceURI) || vs[0];
    },
    init() {
      if (!this.available()) return;
      this.pickVoice();
      speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => this.pickVoice());
    },
    // iOS gibt Sprachausgabe erst nach einer Berührung frei
    unlock() {
      if (this.unlocked || !this.available()) return;
      this.unlocked = true;
      try {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        speechSynthesis.speak(u);
      } catch (e) { /* egal */ }
    },
    stop() { if (this.available()) speechSynthesis.cancel(); },
    speak(text, force) {
      if (!text || (!S.settings.speech && !force) || !this.available()) {
        this.last = Promise.resolve();
        return this.last;
      }
      if (!this.voice) this.pickVoice();
      const rate = S.settings.rate;
      // Kleine Textglättung für einen flüssigeren Satzfluss
      const clean = text.replace(/\s+/g, ' ').replace(/ …/g, '…').trim();
      this.last = new Promise(resolve => {
        let done = false;
        const fin = () => { if (!done) { done = true; resolve(); } };
        const go = () => {
          const u = new SpeechSynthesisUtterance(clean);
          u.lang = (this.voice && this.voice.lang) || 'de-DE';
          if (this.voice) u.voice = this.voice;
          u.rate = rate;
          u.pitch = 1.02;
          u.volume = 1;
          u.onend = fin;
          u.onerror = fin;
          this.current = u;
          if (speechSynthesis.paused) speechSynthesis.resume();
          speechSynthesis.speak(u);
        };
        // Sicherheitsnetz, falls onend nicht kommt
        setTimeout(fin, 1200 + clean.length * 85 / rate);
        if (speechSynthesis.speaking || speechSynthesis.pending) {
          speechSynthesis.cancel();
          setTimeout(go, 40);
        } else go();
      });
      return this.last;
    },
  };

  const PRAISE = ['Schön!', 'Genau!', 'Prima!', 'Super gemacht!', 'Richtig!', 'Sehr gut!', 'Toll!', 'Klasse!'];
  let lastPraise = '';
  function praise() {
    const p = pick(PRAISE.filter(x => x !== lastPraise));
    lastPraise = p;
    return p;
  }

  /* ---------------- Schwierigkeit ---------------- */
  function gameMeta(id) { return GAMES.find(g => g.id === id); }
  function prog(id) {
    if (!S.progress[id]) {
      S.progress[id] = { level: S.settings.startLevel[gameMeta(id).area] || 1, streak: 0, struggle: 0, rounds: 0 };
    }
    return S.progress[id];
  }
  function record(id, errors, hard) {
    const p = prog(id);
    p.rounds++;
    if (S.settings.adaptive) {
      if (errors === 0) { p.streak++; p.struggle = Math.max(0, p.struggle - 1); }
      else if (errors >= hard) { p.struggle++; p.streak = 0; }
      else { p.streak = 0; }
      if (p.streak >= UP_AFTER && p.level < MAX_LEVEL) { p.level++; p.streak = 0; p.struggle = 0; }
      if (p.struggle >= DOWN_AFTER && p.level > 1) { p.level--; p.struggle = 0; p.streak = 0; }
    }
    save();
  }

  /* ---------------- Bildschirme ---------------- */
  let screen = '';
  function show(name) {
    screen = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    $('parent-key').classList.toggle('show', name === 'home' || name === 'pause');
  }

  function renderHome() {
    const tiles = $('tiles');
    tiles.innerHTML = '';
    const list = GAMES.filter(g => impl[g.id] && S.settings.enabled[g.id]);
    // Spalten so wählen, dass höchstens 3 Reihen entstehen – alles passt ohne Scrollen auf den Bildschirm
    const cols = Math.max(1, list.length <= 4 ? list.length : list.length <= 10 ? Math.ceil(list.length / 2) : list.length <= 12 ? 4 : Math.ceil(list.length / 3));
    const rows = Math.ceil(list.length / cols);
    tiles.style.setProperty('--cols', cols);
    // Kachelgröße so wählen, dass alles ohne Scrollen auf den Bildschirm passt
    tiles.style.setProperty('--tile', `min(${(86 / (cols + (cols - 1) * 0.16)).toFixed(2)}vw, ${rows > 2 ? 25 : rows > 1 ? 36 : 44}vh, 280px)`);
    if (!list.length) {
      tiles.style.setProperty('--cols', 1);
      tiles.appendChild(h('p', { class: 'empty-note' }, 'Keine Spiele aktiv.<br>Bitte im Elternbereich einschalten.'));
      return;
    }
    list.forEach(g => {
      const b = h('button', { class: 'tile', 'aria-label': g.name }, impl[g.id].icon);
      onTap(b, () => startGame(g.id));
      tiles.appendChild(b);
    });
  }

  function goHome() {
    stopGame();
    renderHome();
    if (pauseDue()) return showPause();
    show('home');
  }

  /* ---------------- Spielablauf ---------------- */
  let run = 0;              // erhöht sich bei jedem Start/Stopp → alte Abläufe beenden sich selbst
  let current = null;
  let prompt = '';
  let resizeFn = null;

  function startGame(id) {
    if (pauseDue()) return showPause();
    stopGame();
    const myRun = ++run;
    const game = impl[id];
    const meta = gameMeta(id);
    const board = $('board');
    board.innerHTML = '';
    board.classList.remove('fading');
    $('btn-repeat').classList.toggle('hidden', !S.settings.speech);

    let busy = false;
    const ctx = {
      board,
      get level() { return prog(id).level; },
      get alive() { return myRun === run; },
      area: meta.area,
      prompt(text) { prompt = text; return Speech.speak(text); },
      setPrompt(text) { prompt = text; },
      say: text => Speech.speak(text),
      praise,
      speechDone: () => Speech.last,
      onResize(fn) { resizeFn = fn; },
      size() { const r = board.getBoundingClientRect(); return { w: r.width, h: r.height }; },
      // Runde beendet: Lernstand anpassen, dann ruhig zur nächsten Aufgabe oder zur Pause
      async complete(errors, hard = 2) {
        if (busy || !ctx.alive) return;
        busy = true;
        record(id, errors, hard);
        await Speech.last;
        await wait(900);
        if (!ctx.alive) return;
        if (pauseDue()) { stopGame(); return showPause(); }
        board.classList.add('fading');
        await wait(600);
        if (!ctx.alive) return;
        board.innerHTML = '';
        resizeFn = null;
        prompt = '';
        game.round(ctx);
        busy = false;
        requestAnimationFrame(() => board.classList.remove('fading'));
      },
    };
    current = { id, game, ctx };
    show('game');
    board.classList.add('fading');
    setTimeout(() => {
      if (!ctx.alive) return;
      game.round(ctx);
      requestAnimationFrame(() => board.classList.remove('fading'));
    }, 350);
  }

  function stopGame() {
    run++;
    if (current && current.game.stop) current.game.stop();
    current = null;
    resizeFn = null;
    prompt = '';
    Speech.stop();
  }

  /* ---------------- Spielzeit & Pause ---------------- */
  const limitMs = () => S.settings.limitMin * 60000;
  function pauseDue() {
    if (S.play.lockedAt) return true;
    return limitMs() > 0 && S.play.playedMs >= limitMs();
  }
  function freshSessionCheck() {
    const now = Date.now();
    if (S.play.lockedAt && now - S.play.lockedAt > PAUSE_LOCK_MS) {
      S.play.lockedAt = 0;
      S.play.playedMs = 0;
    }
    if (!S.play.lockedAt && S.play.lastActive && now - S.play.lastActive > NEW_SESSION_MS) {
      S.play.playedMs = 0;
    }
    S.play.lastActive = now;
    save();
  }
  function resetPlaytime() {
    S.play.playedMs = 0;
    S.play.lockedAt = 0;
    save();
  }
  function showPause() {
    stopGame();
    if (!S.play.lockedAt) { S.play.lockedAt = Date.now(); save(); }
    show('pause');
    setTimeout(() => { if (screen === 'pause') Speech.speak('Jetzt machen wir eine Pause.'); }, 800);
  }
  let tickCount = 0;
  function tick() {
    if (document.visibilityState !== 'visible') return;
    if (screen === 'home' || screen === 'game') {
      S.play.playedMs += 1000;
      if (screen === 'home' && pauseDue()) showPause();
      else if (screen === 'game' && limitMs() > 0 && S.play.playedMs >= limitMs() + GRACE_MS) showPause();
    }
    if (screen === 'pause' && !pauseDue()) goHome();
    S.play.lastActive = Date.now();
    if (++tickCount % 10 === 0) save();
  }

  /* ---------------- Elternbereich: Zugang ---------------- */
  let holdTimer = null;
  function setupParentKey() {
    const key = $('parent-key');
    const cancel = () => { clearTimeout(holdTimer); holdTimer = null; key.classList.remove('holding'); };
    key.addEventListener('pointerdown', e => {
      e.preventDefault();
      cancel();
      key.classList.add('holding');
      holdTimer = setTimeout(() => { cancel(); openGate(); }, 3000);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => key.addEventListener(t, cancel));
  }

  let gate = { answer: 0, input: '' };
  function openGate() {
    stopGame();
    const a = rand(12, 39), b = rand(11, 29);
    gate = { answer: a + b, input: '' };
    $('gate-task').textContent = `${a} + ${b} = ?`;
    $('gate-display').textContent = '';
    show('gate');
  }
  function setupGate() {
    const pad = $('keypad');
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].forEach(k => {
      const b = h('button', null, k);
      b.addEventListener('click', () => {
        if (k === '⌫') gate.input = gate.input.slice(0, -1);
        else if (k === 'OK') {
          if (Number(gate.input) === gate.answer) { openParents(); return; }
          openGate(); // neue Aufgabe, ohne Aufhebens
          return;
        } else if (gate.input.length < 3) gate.input += k;
        $('gate-display').textContent = gate.input;
      });
      pad.appendChild(b);
    });
    $('gate-cancel').addEventListener('click', leaveParents);
  }
  function leaveParents() {
    if (pauseDue()) { show('pause'); return; }
    goHome();
  }

  /* ---------------- Elternbereich: Einstellungen ---------------- */
  function switchBtn(on, onChange, disabled) {
    const b = h('button', { class: 'switch' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(on) });
    if (disabled) b.disabled = true;
    b.addEventListener('click', () => {
      const v = !b.classList.contains('on');
      b.classList.toggle('on', v);
      b.setAttribute('aria-checked', String(v));
      onChange(v);
    });
    return b;
  }
  function row(label, control, sub) {
    const r = h('div', { class: 'p-row' });
    r.appendChild(h('span', { class: 'lbl' }, label + (sub ? `<span class="sub">${sub}</span>` : '')));
    if (control) r.appendChild(control);
    return r;
  }
  function section(title) {
    const s = h('section', { class: 'p-section' });
    s.appendChild(h('h2', null, title));
    return s;
  }
  const fmtMin = m => (m === 0 ? 'aus' : m + ' Min.');

  function openParents() {
    const P = $('parents');
    P.innerHTML = '';
    P.scrollTop = 0;
    const st = S.settings;

    const head = h('div', { class: 'p-head' });
    head.appendChild(h('h1', null, 'Elternbereich'));
    const done = h('button', { class: 'text-btn primary' }, 'Fertig');
    done.addEventListener('click', leaveParents);
    head.appendChild(done);
    P.appendChild(head);

    // Spiele
    const sg = section('Spiele');
    AREAS.forEach(a => {
      GAMES.filter(g => g.area === a.id).forEach(g => {
        const ready = !!impl[g.id];
        const lvl = ready ? `Stufe ${prog(g.id).level} von ${MAX_LEVEL}` : 'folgt in Kürze';
        sg.appendChild(row(g.name, switchBtn(ready && st.enabled[g.id], v => { st.enabled[g.id] = v; save(); }, !ready),
          `${a.name} · ${lvl}`));
      });
    });
    P.appendChild(sg);

    // Spielzeit
    const sz = section('Spielzeit');
    const stepper = h('div', { class: 'stepper' });
    const minus = h('button', { 'aria-label': 'weniger' }, '−');
    const val = h('span', { class: 'val' }, fmtMin(st.limitMin));
    const plus = h('button', { 'aria-label': 'mehr' }, '+');
    const setLimit = d => {
      st.limitMin = Math.max(0, Math.min(60, st.limitMin + d));
      val.textContent = fmtMin(st.limitMin);
      save();
    };
    minus.addEventListener('click', () => setLimit(-5));
    plus.addEventListener('click', () => setLimit(5));
    stepper.append(minus, val, plus);
    sz.appendChild(row('Zeitlimit', stepper, 'Danach erscheint ein ruhiger Pausenbildschirm.'));
    const playedMin = Math.floor(S.play.playedMs / 60000);
    const resetPlay = h('button', { class: 'text-btn' }, 'Neu starten');
    const playedRow = row('Heute gespielt', resetPlay, `${playedMin} Min.${S.play.lockedAt ? ' · Pause ist aktiv' : ''}`);
    resetPlay.addEventListener('click', () => {
      resetPlaytime();
      playedRow.querySelector('.sub').textContent = '0 Min.';
      resetPlay.textContent = 'Erledigt';
    });
    sz.appendChild(playedRow);
    P.appendChild(sz);

    // Sprache
    const ss = section('Sprachansagen');
    ss.appendChild(row('Sprachansagen', switchBtn(st.speech, v => { st.speech = v; save(); })));
    const range = h('input', { type: 'range', min: '0.6', max: '1.1', step: '0.05', value: String(st.rate) });
    range.addEventListener('input', () => { st.rate = Number(range.value); save(); });
    range.addEventListener('change', () => Speech.speak('Finde den Kreis.', true));
    ss.appendChild(row('Sprechtempo', range, 'links langsamer, rechts schneller'));
    const sel = h('select');
    sel.appendChild(h('option', { value: '' }, 'Automatisch'));
    Speech.germanVoices().forEach(v => {
      const o = h('option', { value: v.voiceURI }, `${v.name} · ${Speech.quality(v)}`);
      if (v.voiceURI === st.voiceURI) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => { st.voiceURI = sel.value; save(); Speech.pickVoice(); Speech.speak('Hallo! So klinge ich. Schön, dass du da bist.', true); });
    ss.appendChild(row('Stimme', sel, Speech.germanVoices().length ? '' : 'Keine deutsche Stimme gefunden'));
    const test = h('button', { class: 'text-btn' }, 'Probe hören');
    test.addEventListener('click', () => Speech.speak('Hallo! Wir gehen einkaufen. Wir brauchen Äpfel, Brot und Milch.', true));
    ss.appendChild(row('Ansage testen', test));
    ss.appendChild(h('p', { class: 'p-note' }, 'Am natürlichsten klingen die „Premium“- oder „Erweitert“-Stimmen. Auf dem iPad laden: Einstellungen → Bedienungshilfen → Gesprochene Inhalte → Stimmen → Deutsch → z. B. „Anna (Premium)“. Danach die App neu öffnen und die Stimme hier auswählen.'));
    P.appendChild(ss);

    // Schwierigkeit
    const sd = section('Schwierigkeit');
    sd.appendChild(row('Automatisch anpassen', switchBtn(st.adaptive, v => { st.adaptive = v; save(); }),
      'Nach mehreren richtigen Antworten etwas schwerer, bei Mühe wieder leichter.'));
    AREAS.forEach(a => {
      const seg = h('div', { class: 'seg' });
      for (let i = 1; i <= MAX_LEVEL; i++) {
        const b = h('button', { class: st.startLevel[a.id] === i ? 'on' : '' }, String(i));
        b.addEventListener('click', () => {
          st.startLevel[a.id] = i;
          // Spiele dieses Bereichs beginnen ab jetzt auf dieser Stufe
          GAMES.filter(g => g.area === a.id).forEach(g => { S.progress[g.id] = { level: i, streak: 0, struggle: 0, rounds: 0 }; });
          save();
          seg.querySelectorAll('button').forEach((x, k) => x.classList.toggle('on', k + 1 === i));
        });
        seg.appendChild(b);
      }
      sd.appendChild(row(a.name, seg, 'Startstufe'));
    });
    P.appendChild(sd);

    // Lernstand
    const sl = section('Lernstand');
    const reset = h('button', { class: 'text-btn warn' }, 'Zurücksetzen');
    let armed = false;
    reset.addEventListener('click', () => {
      if (!armed) { armed = true; reset.textContent = 'Wirklich zurücksetzen?'; return; }
      S.progress = {};
      save();
      reset.textContent = 'Zurückgesetzt';
      setTimeout(openParents, 700);
    });
    sl.appendChild(row('Lernstand zurücksetzen', reset, 'Alle Spiele beginnen wieder auf ihrer Startstufe.'));
    sl.appendChild(h('p', { class: 'p-note' }, 'Alle Daten bleiben nur auf diesem Gerät. Keine Werbung, kein Tracking, keine Verbindungen nach außen.'));
    P.appendChild(sl);

    show('parents');
  }

  /* ---------------- Gesten sperren ---------------- */
  function lockGestures() {
    const inScroll = t => t && t.closest && t.closest('.scroll');
    document.addEventListener('touchmove', e => { if (!inScroll(e.target)) e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', e => e.preventDefault());
    document.addEventListener('gesturechange', e => e.preventDefault());
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('dblclick', e => e.preventDefault());
    document.addEventListener('selectstart', e => e.preventDefault());
    // Doppeltipp-Zoom verhindert CSS (touch-action) – keine touchend-Sperre mehr, die schnelle Tipper verschluckt
    // Die Seite selbst darf nie verrutschen (z. B. wenn der Browser ein Element „in Sicht“ scrollt)
    window.addEventListener('scroll', e => {
      const t = e.target === document ? document.scrollingElement : e.target;
      if (t && !(t.closest && t.closest('.scroll')) && (t.scrollTop || t.scrollLeft)) { t.scrollTop = 0; t.scrollLeft = 0; }
    }, true);
    document.addEventListener('pointerdown', () => Speech.unlock(), { capture: true });
  }

  /* ---------------- Start ---------------- */
  function init() {
    load();
    freshSessionCheck();
    Speech.init();
    lockGestures();
    setupParentKey();
    setupGate();
    onTap($('btn-home'), goHome);
    onTap($('btn-repeat'), () => { if (prompt) Speech.speak(prompt); });
    window.addEventListener('resize', () => { if (resizeFn) resizeFn(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        freshSessionCheck();
        if (screen === 'pause' && !pauseDue()) goHome();
      } else { Speech.stop(); save(); }
    });
    setInterval(tick, 1000);
    renderHome();
    if (pauseDue()) { show('pause'); } else show('home');

    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }
  document.addEventListener('DOMContentLoaded', init);

  return {
    register(id, game) { impl[id] = game; },
    util: { wait, rand, pick, shuffle, h, svg, onTap },
    colors: {
      terra: '#C2805F', sage: '#9DAE94', ochre: '#D2AE6A', stone: '#8FA1A6', rose: '#B9958A',
      grey: '#A39A90', greyDeep: '#6E655C', sand: '#E8DCC8', sandDeep: '#DCCDB4', cream: '#F5EFE4',
      hole: '#E1D4BE', holeEdge: '#D3C3A8', brown: '#8E6E55',
    },
  };
})();
