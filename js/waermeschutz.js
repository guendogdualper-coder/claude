'use strict';
// Leistung und Wärmeschutz (Spieler: „Am Handy wird das Handy sehr schnell warm, nach einer halben Stunde kommt eine
// Warnung“). Wärme = Arbeit je Sekunde von Prozessor und Grafikkarte. Gemessen (docs/leistung.md, Abschnitt Wärme)
// waren die großen Hebel die Bildrate (am Handy liefen 60 Bilder/s, auf 120-Hz-Handys mit „Max“ sogar 120), die
// Auflösung der 3D-Welt und die Schattenkarte in jedem Bild. Darum:
//   - Einstellung „Leistung“ (opts.leistung): Akku schonen (Handy-Standard) / Ausgewogen / Maximal (PC-Standard).
//     Sie bestimmt, was die Bildrate „Auto“ bedeutet (leistungCap, frameCap in spiel.js), wie fein die 3D-Welt am
//     Handy gezeichnet wird (leistungDprCap, gfx in optionen.js) und ob die Schattenkarte jedes Bild neu entsteht
//     (leistungShadowEvery, v3RenderScene in drei-kern.js).
//   - Offene Fenster, große Karte und Stillstand (keine Eingabe, Figur steht) brauchen keine volle Bildrate.
//   - Wärmeschutz: Es gibt keine Temperatur-Schnittstelle. Ein heißes Handy drosselt den Prozessor – dieselbe kleine
//     Rechenprobe (alle 10 s, wenige Millisekunden) dauert dann deutlich länger als in den ersten Minuten. Bleibt sie
//     zwei Minuten lang mindestens 40 % langsamer, wird gespart – nicht zurück in derselben Sitzung (ein heißes Handy
//     kühlt im Spiel kaum ab). Seit 16.69 nur noch dort, wo man es nicht sieht: höchstens 30 Bilder/s, dann die
//     Schattenkarte seltener neu. Bis 16.68 gingen nach rund 7 Minuten die Schatten aus und nach rund 10 Minuten die
//     Auflösung auf 1,2-fach („nach 10 Minuten verpixelt“). Dabei muss das Handy nicht einmal heiß sein: iOS taktet
//     auch bei ruhigen Szenen herunter, dann dauert die Probe genauso länger.
//   - Schärfe (seit 16.69): Die 3D-Welt wird am Handy in jedem Modus 2-fach und mit geglätteten Kanten gezeichnet
//     (v3MakeRenderer). Nur wenn das Gerät nicht einmal annähernd nachkommt, geht es einmal auf 1,5-fach (SCHAERFE).
//   - Akku: Wo der Browser ihn verrät (Android), spart das Spiel bei höchstens 20 % ohne Ladekabel wie „Akku schonen“.
// PC: Standard „Maximal“ (wie bisher); der Wärmeschutz greift nur am Handy.

const LEISTUNG_MODES = {
  spar: { label: 'Akku schonen' },
  mittel: { label: 'Ausgewogen' },
  max: { label: 'Maximal' }
};
// Bildrate „Auto“ je Modus. 40 heißt: 30 auf 60-Hz-Bildschirmen, 40 auf 120 Hz, 45 auf 90 Hz (frameCap rundet auf
// ganze Bildschirmtakte, gleichmäßig). 0 = so viele, wie der Bildschirm zeigt.
const LEISTUNG_FPS = { spar: 30, mittel: 40, max: 60 };
// in offenen Fenstern / auf der großen Karte und bei Stillstand (nur „Akku schonen“ und „Ausgewogen“)
const LEISTUNG_RUHE = { spar: 20, mittel: 30 };
const HEAT = {
  inputAt: 0, moveAt: 0, px: 0, py: 0, panel: false, panelAt: 0, still: false,
  iters: 0, probes: [], mins: [], base: 0, hot: 0, steps: 0, startAt: 0, said: {}, schatten: false, fps: false,
  batLow: false
};
// Schwaches Gerät (seit 16.69): kam es weit nicht nach (capQualityStep in zeichnen.js), wird die Welt etwas weicher
// gezeichnet: 1 = höchstens 2-fach (nur bei Ultra weniger als sonst), 2 = 1,5-fach. Für drei Tage gemerkt, damit das
// nächste Spiel gleich so beginnt und sich mittendrin nichts ändert.
const SCHAERFE = {
  key: 'seelenstein.schaerfe',
  stufe: (() => {
    try {
      const [n, t] = (localStorage.getItem('seelenstein.schaerfe') || '').split(':').map(Number);
      return (n === 1 || n === 2) && Date.now() - t < 3 * 86400000 ? n : 0;
    } catch (e) { return 0; }
  })(),
  setzen(n) {
    this.stufe = n;
    try { if (n) localStorage.setItem(this.key, n + ':' + Date.now()); else localStorage.removeItem(this.key); } catch (e) { /* privat */ }
  }
};

function leistungMode() {
  const m = LEISTUNG_MODES[opts.leistung] ? opts.leistung : (typeof IS_PC !== 'undefined' && IS_PC ? 'max' : 'spar');
  // wenig Akku ohne Ladekabel: sparsam, egal was eingestellt ist
  return HEAT.batLow ? 'spar' : m;
}

// Bildrate für „Auto“ (frameCap, spiel.js); quality.cap30 = das Gerät hielt die 60 nicht (zeichnen.js)
function leistungCap() {
  const m = leistungMode();
  const pc = typeof IS_PC !== 'undefined' && IS_PC;
  let cap = pc ? (m === 'max' ? 0 : m === 'mittel' ? 60 : 30) : LEISTUNG_FPS[m];
  if (quality.cap30 && (cap === 0 || cap > 30)) cap = 30;
  return leistungRuheCap(cap);
}

// Wärmeschutz und Ruhe auf eine Bildrate anwenden: für „Auto“ (leistungCap) und seit Wärme 2 auch für die
// Bildrate „30 (Akku)“ (frameCap, spiel.js) – vorher lief „30 (Akku)“ in Fenstern und im Stillstand weiter mit 30
// statt 20 Bildern/s, also gerade die sparsamste Einstellung ohne Ruhe-Drosselung
function leistungRuheCap(cap) {
  const m = leistungMode();
  // Wärmeschutz: höchstens 30 Bilder/s (bis 16.68 ging es danach noch auf 24)
  if (HEAT.fps && (cap === 0 || cap > 30)) cap = 30;
  const ruhe = LEISTUNG_RUHE[m];
  const still = !!ruhe && (cap === 0 || cap > ruhe) && leistungRuhig();
  if (still) cap = ruhe;
  // Wechsel zwischen Ruhe und Spiel: die Bildzeiten davor nicht als Ruckeln werten (adaptQuality)
  if (still !== HEAT.still) {
    HEAT.still = still;
    if (typeof qualityPause === 'function') qualityPause(3000);
  }
  return cap;
}

// Ruhe: ein Fenster oder die große Karte ist offen, oder seit 20 s keine Eingabe und die Figur steht (nicht im Kampf)
function leistungRuhig() {
  const now = performance.now();
  if (now - HEAT.panelAt > 500) {
    HEAT.panelAt = now;
    HEAT.panel = (typeof ui !== 'undefined' && typeof ui.anyPanelOpen === 'function' && ui.anyPanelOpen()) ||
      (typeof bigMapOpen === 'function' && bigMapOpen());
  }
  if (HEAT.panel) return true;
  const p = game.player;
  if (!p) return false;
  if (Math.abs(p.x - HEAT.px) + Math.abs(p.y - HEAT.py) > 1) {
    HEAT.px = p.x;
    HEAT.py = p.y;
    HEAT.moveAt = now;
  }
  if (now - HEAT.inputAt < 20000 || now - HEAT.moveAt < 20000) return false;
  // im Kampf (vor Kurzem getroffen oder angegriffen, ein Monster verfolgt die Figur) nie
  return !(p.lastCombat > game.time - 10) && !p.__chased && !p.dead;
}

// Auflösung am Handy (gfx in optionen.js): die 3D-Welt 2-fach, bei „Maximal“ so fein, wie die Grafikstufe es vorgibt.
// Bis 16.68 zeichnete „Akku schonen“ sie mit der halben Gerätedichte (1,5-fach auf dem iPhone, ohne Kantenglättung) und
// der Wärmeschutz nahm davon noch 20 %. Mit geglätteten Kanten flimmern auch krumme Faktoren nicht mehr. Die 2D-Ansicht
// bleibt bei der halben Dichte: Dort malt der Prozessor jeden Bildpunkt, und krumme Faktoren sieht man an den Kacheln.
function leistungDprCap() {
  if (typeof IS_PC !== 'undefined' && IS_PC) return 99;
  const dev = window.devicePixelRatio || 1;
  const m = leistungMode();
  if (opts.view === '2d') return SCHAERFE.stufe === 2 ? 1.35 : m === 'spar' && dev >= 2.6 ? Math.round(dev * 50) / 100 : m === 'max' ? 99 : 2;
  return SCHAERFE.stufe === 2 ? 1.5 : SCHAERFE.stufe || m !== 'max' ? 2 : 99;
}

// Schattenkarte nur jedes n-te Bild neu (v3RenderScene): „Akku schonen“ jedes zweite – die Schatten werfen nur Figuren,
// bei 30 Bildern/s fällt das nicht auf; die Karte bleibt mit ihrer eigenen Lage gültig (kein Verrutschen)
function leistungShadowEvery() {
  return (leistungMode() === 'spar' ? 2 : 1) + (HEAT.schatten ? 1 : 0);
}

// --- Wärmeschutz: Rechenprobe ---------------------------------------------------------------------------------
let _heatSink = 0;
function heatWork(n) {
  let x = 1.0001;
  let s = 0;
  for (let i = 0; i < n; i++) {
    x = x * 1.0000001 + 0.5 / (i + 1);
    s += Math.sqrt(x + i);
  }
  _heatSink = s;
  return s;
}
function heatProbe() {
  if (typeof IS_PC !== 'undefined' && IS_PC) return;
  if (document.hidden || !game.running || typeof quality === 'undefined') return;
  const now = performance.now();
  if (!HEAT.startAt) HEAT.startAt = now;
  // Länge der Probe einmal so einstellen, dass sie rund 5 ms dauert (Safari misst nur auf 1 ms genau)
  if (!HEAT.iters) {
    // erst warmlaufen lassen (die ersten Durchläufe sind ohne optimierten Code langsamer und täuschen eine kurze Probe vor)
    for (let k = 0; k < 4; k++) heatWork(100000);
    let n = 20000;
    for (let k = 0; k < 12; k++) {
      const t0 = performance.now();
      heatWork(n);
      if (performance.now() - t0 >= 5) break;
      n *= 2;
    }
    HEAT.iters = n;
    return;
  }
  const t0 = performance.now();
  heatWork(HEAT.iters);
  const ms = performance.now() - t0;
  // in der ersten Minute nachstellen, bis eine Probe sicher über 4 ms liegt (optimierter Code ist schneller als beim
  // Einstellen, und Safari misst nur auf 1 ms genau – zu kurze Proben wären zu ungenau)
  if (!HEAT.mins.length && ms < 4 && HEAT.iters < 4e7) {
    HEAT.iters *= 2;
    HEAT.probes.length = 0;
    return;
  }
  HEAT.probes.push(ms);
  if (HEAT.probes.length < 6) return;
  // eine Minute: Median der sechs Proben
  const med = HEAT.probes.slice().sort((a, b) => a - b)[3];
  HEAT.probes.length = 0;
  HEAT.mins.push(med);
  // Grundwert: schnellste Minute ab der zweiten (die erste baut noch Welt und Shader)
  if (HEAT.mins.length >= 2) HEAT.base = HEAT.base ? Math.min(HEAT.base, med) : med;
  if (!HEAT.base || now - HEAT.startAt < 5 * 60000) return;
  if (med >= HEAT.base * 1.4) HEAT.hot++;
  else HEAT.hot = 0;
  if (HEAT.hot >= 2 && !HEAT.schatten) {
    HEAT.hot = 0;
    heatStep();
  }
}
// Sparen, ohne dass das Bild schlechter wird (seit 16.69): erst höchstens 30 Bilder/s, dann die Schattenkarte seltener.
// Schärfe, Schatten und die Nachbearbeitung von „Plus“ bleiben.
function heatStep() {
  HEAT.steps++;
  const vorher = typeof frameCap === 'function' ? frameCap() : 30;
  if (!HEAT.fps && (vorher === 0 || vorher > 30)) HEAT.fps = true;
  else HEAT.fps = HEAT.schatten = true;
  if (typeof qualityPause === 'function') qualityPause(5000);
  // gemessen wird weiter gegen den Grundwert der ersten Minuten (Sparen macht die Probe nicht schneller)
  console.info('Wärmeschutz: Stufe ' + HEAT.steps);
  if (!HEAT.schatten && !HEAT.said.heat && typeof ui !== 'undefined' && ui.log) {
    HEAT.said.heat = true;
    ui.log('Das Gerät wird warm: Das Spiel läuft jetzt mit 30 Bildern pro Sekunde. Die Grafik bleibt gleich.', 'info');
  }
}
setInterval(() => { try { heatProbe(); } catch (e) { /* nur Schutz */ } }, 10000);
// Stillstand zählt erst ab dem Laden bzw. ab dem Spielstart (spiel.js startGame ruft leistungStart)
HEAT.inputAt = HEAT.moveAt = performance.now();
function leistungStart() {
  HEAT.inputAt = HEAT.moveAt = performance.now();
  HEAT.panelAt = 0;
}

// Eingaben merken (Stillstand), passiv und ganz vorn
for (const ev of ['pointerdown', 'keydown', 'touchstart', 'wheel']) {
  window.addEventListener(ev, () => { HEAT.inputAt = performance.now(); }, { capture: true, passive: true });
}

// Akku (nur wo der Browser ihn verrät, z. B. Chrome auf Android; Safari auf dem iPhone nicht)
if (navigator.getBattery) {
  navigator.getBattery().then((bat) => {
    const check = () => {
      const low = !bat.charging && bat.level <= 0.2;
      if (low === HEAT.batLow) return;
      HEAT.batLow = low;
      if (typeof applyOpts === 'function' && typeof renderer !== 'undefined' && renderer.canvas) applyOpts();
      if (low && !HEAT.said.bat && typeof ui !== 'undefined' && ui.log && typeof game !== 'undefined' && game.running) {
        HEAT.said.bat = true;
        ui.log('Akku fast leer: Das Spiel spart jetzt Strom.', 'info');
      }
    };
    check();
    bat.addEventListener('levelchange', check);
    bat.addEventListener('chargingchange', check);
  }).catch(() => {});
}

// Sparoptik (seit Wärme 2): Auf Grafik „Niedrig“ stehen alle Dauer-Animationen der Oberfläche still (Glanz der Balken,
// pulsierende Knöpfe, Sternchen im Inventar; css/style.css und css/seltenheit.css, Abschnitt „Sparoptik“ unter
// .spar-fx). Gemessen am iPhone hielten sie den Compositor auf 60 Zusammensetzungen je Sekunde statt der 30 des Spiels,
// die box-shadow-Animationen ließen dazu jedes Mal die ganze HUD-Ebene neu malen und rastern.
function sparOptik() {
  return opts.graphics === 'niedrig';
}
function sparOptikAnwenden() {
  document.documentElement.classList.toggle('spar-fx', sparOptik());
  // seit 15.68: am Handy und Tablet steht die Oberfläche immer still (feste Leuchtringe statt Pulsieren, kein
  // wandernder Glanz auf den Balken) – gemessen hielten die Dauer-Animationen den Compositor auf 60 Bildern je Sekunde
  // und ließen die HUD-Ebene neu malen; in 2D hing so jedes zehnte Bild bis zu 0,2 s. Vignette und Licht bleiben.
  document.documentElement.classList.toggle('ruhig-ui', typeof IS_PC !== 'undefined' && !IS_PC);
}
sparOptikAnwenden();

// Welt hinter einem Vollbild-Fenster (seit Wärme 2, nur mit der Sparoptik): Inventar, Charakter, Händler, Schmied usw.
// decken am Handy fast das ganze Bild (Inventar 88 %, fast deckender Hintergrund). frame (spiel.js) zeichnet die Welt
// dahinter dann nur noch etwa 4-mal je Sekunde statt 20-mal; Spiel-Logik (Kampf, Ton, Netz) läuft unverändert weiter.
// Wahr, wenn ein offenes Fenster (außer dem Todesfenster) mindestens 70 % des Bildschirms deckt und keine Laufeingabe
// aktiv ist. Die Fläche wird höchstens zweimal je Sekunde gemessen (getBoundingClientRect); schließt das gemerkte
// Fenster auf irgendeinem Weg, zählt das sofort (hidden), ui.closePanels/toggle setzen die Messung zurück.
const VERDECKT = { at: 0, el: null };
function leistungVerdeckt() {
  if (!sparOptik() || !game.running) return false;
  if (leistungLaufEingabe()) return false;
  const now = performance.now();
  if (VERDECKT.el && (VERDECKT.el.hidden || !VERDECKT.el.isConnected)) VERDECKT.at = 0;
  if (now - VERDECKT.at > 500) {
    VERDECKT.at = now;
    VERDECKT.el = leistungDeckFenster();
  }
  return !!VERDECKT.el;
}
// offenes Fenster, das mindestens die Hälfte des Bildschirms deckt (oder null). Bis 16.15 waren es 70 % – seit 16.16 sind
// die Fenster auf dem Handy quer verkleinert (Einstellung Fenstergröße) und decken weniger, sollen aber weiter Akku sparen.
function leistungDeckFenster() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (!vw || !vh) return null;
  for (const el of document.querySelectorAll('.panel')) {
    if (el.hidden || el.id === 'panelDeath') continue;
    const r = el.getBoundingClientRect();
    const w = Math.min(r.right, vw) - Math.max(r.left, 0);
    const h = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (w > 0 && h > 0 && w * h >= 0.5 * vw * vh) return el;
  }
  return null;
}
// Steuerknüppel, Lauftaste oder Laufziel (Maus): dann bewegt sich die Welt hinter dem Fenster sichtbar
function leistungLaufEingabe() {
  if (typeof input === 'undefined') return false;
  const s = input.stick;
  if (s && Math.abs(s.x) + Math.abs(s.y) > 0.05) return true;
  if (input.walkTo || input.mouseWalk) return true;
  if (input.keys && input.keys.size && typeof MOVE_KEYS !== 'undefined') for (const k of input.keys) if (MOVE_KEYS[k]) return true;
  return false;
}
// Fenster geschlossen oder gewechselt (ui.closePanels, ui.toggle): im nächsten Bild neu prüfen – die Welt wird sofort
// wieder jedes Bild gezeichnet, und die Ruhe-Bildrate (leistungRuhig) endet ohne Verzögerung
function leistungFensterWechsel() {
  VERDECKT.at = 0;
  VERDECKT.el = null;
  HEAT.panelAt = 0;
}
