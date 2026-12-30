'use strict';
// Zuhause Teil 19 (16.65, docs/zuhause.md): Wellen ohne Ruckeln.
// Was in einer Welle zum ersten Mal vorkommt – Gegner, Armbrüste, Geschosse, Stimmen –, entstand bisher mitten im Kampf,
// jedes Stück am Handy mit 30 bis 100 ms in einem einzigen Bild. Jetzt ist es fertig, bevor die Plünderer kommen:
// - hinter dem Ladebild beim Betreten (v3PrewarmMap),
// - daheim nebenbei, solange nichts los ist (ein Stück nach dem anderen, mit Pausen),
// - zügig, während das Fenster „Wellen“ offen ist und solange der Countdown läuft.
// Gebaut wird in Häppchen von wenigen Millisekunden (model3Steps, drei-figuren.js). Fehlt trotzdem etwas, baut das Spiel
// es wie immer beim ersten Gebrauch.
const ZV = { q: [], lauf: null, sig: '', naechst: 0, pause: 0, toene: '', lade: 0, seit: 0 };

// Welche Welle steht an? 0: keine (unterwegs, noch ohne Mainbase; zu Besuch, solange dort keine läuft)
function zvWelle() {
  const p = game.player;
  if (p && game.running && zuGastUeb()) return zuGastUeb().n;
  if (!p || !game.running || !p.zuhause) return 0;
  const s = zhSlotAt(p.x, p.y);
  if (s < 0 || !zuIstMein(p, s)) return 0;
  if (ZUL) return ZUL.s === s ? ZUL.n : 0;
  const Z = p.zuhause;
  if (!Z.hs) return 0;
  return WLB.an ? wlWahl(Z) : wlNaechste(Z);
}
// Türme, deren Teile verschieden sind: je Art, Stufe und Zahl der Bolzen einer
function zvTuerme() {
  const p = game.player;
  const L = new Map();
  const Z = zuGastUeb() ? zh.besuch.dat : p.zuhause;
  for (const e of (Z && Z.turm) || []) {
    const ai = zuTAi(e[2]);
    if (e[3] === 0 || ai === 2 || ai === 3) continue;
    const k = zuTAi(e[2]) + ':' + zuTSt(e[2]) + ':' + ztBolzenZahl(e[2]);
    if (!L.has(k)) L.set(k, e[2]);
  }
  return L;
}
const zvArten = (n) => wlPlan(n).arten.map((a) => a.id);

// Stimmen und Wehlaute der Arten laden (2D und 3D)
function zvToene(n) {
  if (typeof MOB_FILE === 'undefined' || typeof sfxFiles === 'undefined') return;
  const ids = new Set();
  for (const id of zvArten(n)) {
    const F = MOB_FILE[voiceOf({ typeId: id, type: MONSTER_TYPES[id] })];
    if (F) { ids.add(F[0]); ids.add(F[1]); }
  }
  const key = [...ids].join();
  if (key === ZV.toene) return;
  ZV.toene = key;
  sfxFiles.vorab([...ids]);
}
// Was fehlt noch? Alle 0,5 s nachgesehen; ändert sich die Welle oder ein Turm, beginnt die Liste neu
function zvPlan() {
  const n = zvWelle();
  if (n) zvToene(n);
  const drei = !!(V3.on && V3.gl);
  const T = n && drei ? zvTuerme() : null;
  const sig = n ? [n, drei, V3.ctxGen || 0, T ? [...T.keys()].join() : '', ZUL || zuGastUeb() ? 1 : 0].join('|') : '';
  if (sig === ZV.sig) return;
  ZV.sig = sig;
  ZV.q = [];
  ZV.lauf = null;
  if (!n) return;
  // Bilder der Beute (Gold, Splitter, Tränke): entstanden sonst mit dem ersten besiegten Plünderer
  const lv = game.player.level;
  if (ZV.beute !== lv) {
    ZV.q.push(function* () { lootImg(lootIconUrl('gold')); });
    ZV.q.push(function* () { lootIconUrl('splinter'); });
    for (const k of ['hp', 'mp']) ZV.q.push(function* () { potionIconUrl(k, potionSizeFor(lv).id); });
    ZV.q.push(function* () { ZV.beute = lv; });
  }
  if (!drei) return;
  for (const id of zvArten(n)) {
    // Plünderer nehmen jeden Kopf ihrer Art (monVariant3)
    const V = monArten3(id) > 1 ? monArten3(id) : 0;
    for (let v = V ? 0 : -1; v < V; v++) {
      const m = MODELS3.get(monKey3(id, v));
      if (!m || !m.lods || m.lods.length < LOD3.length) ZV.q.push(() => model3Steps(id, v, 3));
      if (!V) break;
    }
  }
  for (const c of T.values()) {
    // Golem, Drache, Seele und Gewitterkugel (16.67)
    if (zuTAi(c) > 3) ZV.q.push(function* () { tnModell3(zuTAi(c), zuTSt(c), opts.graphics !== 'niedrig'); });
    for (const [art, bau] of ztVorrat(c)) {
      if (!ZT_GEO.has(art) || ZT_GEO.gen !== (V3.ctxGen || 0)) ZV.q.push(function* () { ztForm(art, bau); });
    }
  }
}
// höchstens etwa ms lang arbeiten; einzeln: nach einem fertigen Stück aufhören. true: alles da
function zvArbeit(ms, einzeln) {
  const t0 = performance.now();
  do {
    if (!ZV.lauf) {
      const next = ZV.q.shift();
      if (!next) return true;
      ZV.lauf = next();
    }
    let fertig = true;
    try {
      fertig = ZV.lauf.next().done;
    } catch (err) {
      console.warn('Welle vorbereiten:', err);
    }
    if (fertig) {
      ZV.lauf = null;
      if (einzeln) break;
    }
  } while (performance.now() - t0 < ms);
  return !ZV.lauf && !ZV.q.length;
}
const zvEilig = () => WLB.an || !!ZUL || !!zuGastUeb();
// je Bild
function zvTick() {
  const t = performance.now();
  if (t > ZV.naechst || (WLB.an && ZV.wahl !== WLB.n)) {
    ZV.naechst = t + 500;
    ZV.wahl = WLB.n;
    zvPlan();
  }
  if (!ZV.lauf && (!ZV.q.length || (t < ZV.pause && !zvEilig()))) return;
  zvArbeit(zvEilig() ? (typeof IS_PC !== 'undefined' && IS_PC ? 8 : 6) : 3, !zvEilig());
  if (!ZV.lauf) ZV.pause = t + 350;
}

if (typeof v3Prewarm === 'function') {
  const _zvPrewarm = v3Prewarm;
  // eslint-disable-next-line no-global-assign
  v3Prewarm = function () {
    const r = _zvPrewarm.apply(this, arguments);
    try { zvTick(); } catch (err) { console.warn('Welle vorbereiten:', err); }
    return r;
  };
  // hinter dem Ladebild nach den Monstern der Umgebung (daheim gibt es keine), höchstens 0,8 s je Ladebild
  const _zvMap = v3PrewarmMap;
  // eslint-disable-next-line no-global-assign
  v3PrewarmMap = function (ms) {
    if (!_zvMap.apply(this, arguments)) return false;
    try {
      const an = typeof MAPLOAD !== 'undefined' ? MAPLOAD.since : 0;
      if (ZV.seit !== an) { ZV.seit = an; ZV.lade = 0; }
      if (ZV.lade >= 800) return true;
      const t0 = performance.now();
      zvPlan();
      const fertig = zvArbeit(ms);
      ZV.lade += performance.now() - t0;
      return fertig || ZV.lade >= 800;
    } catch (err) {
      console.warn('Welle vorbereiten:', err);
      return true;
    }
  };
}
// 2D (und solange 3D noch lädt): nur die Stimmen und der Goldsack
if (typeof window !== 'undefined') {
  setInterval(() => {
    if (V3.on || typeof game === 'undefined' || !game.running) return;
    try {
      zvPlan();
      zvArbeit(4, true);
    } catch (err) {
      console.warn('Welle vorbereiten:', err);
    }
  }, 700);
}
