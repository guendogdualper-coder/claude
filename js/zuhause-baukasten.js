'use strict';
// Baukasten fürs Zuhause (seit 16.57, Teil 11): alles auf dem eigenen Land selbst bauen, versetzen und abreißen – Boden und
// Wege, Mainbase, Goldmine, Möbel, Beete, Kochstelle, Bäume, Mauern, Türme, Schmuck, Trophäen – und Land dazukaufen.
// Hier: Werkzeuge, Regeln, Gesten, Kamera, Rückgängig und die Anleitung beim ersten Betreten. Aussehen (Leiste unten,
// Symbole, Markierungen in 3D und 2D): zuhause-bauansicht.js. Stücke, Preise und Spielstand: zuhause-grund.js.
// - Drei Werkzeuge: „Bauen“ (Stück wählen, auf den Boden tippen oder ziehen), „Versetzen“ (antippen, ziehen, drehen) und
//   „Abreißen“ (antippen oder Rahmen ziehen, alles Betroffene leuchtet rot, dann bestätigen).
// - Gerade Linien: Boden, Mauern und Bäume entstehen beim Ziehen in einer Linie, die an der Achse einrastet; Rahmen, Fläche
//   und freies Malen gibt es dazu. Gebaut wird erst beim Loslassen, vorher zeigt die Vorschau jede Kachel, Anzahl und Preis.
// - Ein Finger baut, zwei Finger verschieben und zoomen das Bild (Maus: rechte Taste ziehen, Rad zoomt, WASD verschiebt).
const ZBK = {
  an: false, s: -1, cam: null,
  wz: 'bauen', // Werkzeug: bauen | hand | weg
  kat: 'res', stk: '', // Abteilung und gewähltes Stück
  rot: 0, form: 'linie', baumForm: 'einzeln', breit: 1,
  innen: false, // Dach ausgeblendet
  sel: '', // Kennung des gewählten Stücks (Versetzen)
  weg: new Set(), // Kennungen, die abgerissen werden sollen ('f|x|y' = Boden)
  wegArt: 'stk', // stk | boden
  land: -1, // gewählter Landstreifen (0 West, 1 Nord, 2 Ost, 3 Süd)
  plan: null, // Vorlage für ein neues Haus: [w, h, Wand, Dach, Farbe, Tür]
  v: null, // Vorschau unter dem Finger
  g: null, // laufende Geste
  f: new Map(), // Finger und Maustasten auf dem Bild
  maus: null, // letzter Ort der Maus (Vorschau ohne Drücken)
  tasten: new Set(),
  undo: [], nr: 0, meld: null, alt: null, sparT: 0,
  hilfe: 0, // Schritt der Anleitung (0 = aus)
  gruss: null // Zuhause bis 16.56: zuerst sagen, was daraus geworden ist (zurückgezahltes Gold)
};
const ZBK_FINGER = 46; // so weit steht das Stück beim Ziehen über dem Finger (Pixel)

// === Wo und wer ============================================================================================================
// eigenes Grundstück, auf dem man gerade steht, sonst -1
function zbkEigen() {
  const p = game.player;
  if (!p || !game.running || p.dead || (typeof WAECHTER !== 'undefined' && WAECHTER)) return -1;
  const s = zhSlotAt(p.x, p.y);
  if (s < 0 || zhBesuchHier(p, s) || zhSlotOf(p.name) !== s) return -1;
  return s;
}
const zbkDrei = () => typeof V3 !== 'undefined' && V3.on;
const zbkZ = () => zhState(game.player);
const zbkNeu = () => { ZBK.nr++; };

// Wie weit man beim Bauen herauszoomen kann. Seit 16.58.1 am Handy quer bis 4,4 (vorher überall 3,2): dann steht das ganze
// Land über der Leiste, und ein Rahmen rundherum geht in einem Zug. Auf sehr großen oder breiten Bildschirmen weniger,
// sonst sähe man zu beiden Seiten hinter den Wald (ZBK_WALD).
function zbkZoomMax() {
  const D = v3FixDist();
  return Math.min(Math.max(3.2, Math.min(4.4, 78 / D)), (ZBK_WALD.seite + 6) / (0.33 * D * renderer.w / renderer.h));
}
// So weit steht rund um die Landmitte sicher Wald (Kacheln; dahinter kommt nichts mehr)
const ZBK_WALD = { seite: 70, hinten: 60, vorn: 54 };

function zhBauStart() {
  const s = zbkEigen();
  if (s < 0 || ZBK.an || (typeof MAPLOAD !== 'undefined' && MAPLOAD.on)) return false;
  const p = game.player;
  const Z = zbkZ();
  if (typeof releaseInput === 'function') releaseInput();
  input.walkTo = null;
  if (typeof setTarget === 'function') setTarget(null);
  if (typeof ui !== 'undefined' && ui.closePanels) ui.closePanels();
  Object.assign(ZBK, {
    an: true, s, wz: 'bauen', kat: Z.hs ? 'res' : 'haus', stk: Z.hs ? '' : 'haus', rot: 0, innen: false, sel: '', land: -1, v: null, g: null, maus: null, undo: [],
    meld: null, wegArt: 'stk', hilfe: 0
  });
  ZBK.weg.clear();
  ZBK.f.clear();
  ZBK.tasten.clear();
  // Kamera: feste Sicht von oben, frei verschiebbar; die Figur bleibt stehen
  ZBK.cam = { x: p.x, y: p.y };
  if (typeof V3 !== 'undefined') {
    ZBK.alt = { yaw: V3.yaw || 0, tilt: V3.orbitTilt || 0, schulter: V3.tilt || 0, zoom: V3.zoomMul || 1, kind: V3.camKind, max: ZOOM3.max };
    if (V3.on) {
      ZOOM3.max = zbkZoomMax();
      V3.camKind = 'f';
      V3.yaw = V3.yawGoal = 0;
      V3.orbitTilt = 0.12;
      V3.orbitNow = 0;
      V3.zoomMul = innerHeight < 480 ? 1.85 : 1.5;
    }
  }
  if (typeof zoom2dMul === 'function' && !zbkDrei()) {
    ZBK.alt = Object.assign(ZBK.alt || {}, { zoom2: zoom2dMul() });
    zoom2dSet(0.85);
  }
  document.body.classList.add('zbk-an');
  zh.key = '';
  // Anleitung beim ersten Mal (und bis sie fertig oder übersprungen ist)
  ZBK.gruss = !Z.tut && zgLeer(Z) && Z.alt ? Math.max(0, +Z.alt.gold || 0) : null;
  if (!Z.tut) Z.tut = zgLeer(Z) ? 1 : 9;
  if (Z.tut < 9) zbkHilfe(Z.tut);
  if (ZBK.cam && !Z.hs) {
    const R = zhRect(s);
    ZBK.cam.x = (R.cx + (Z.land[2] - Z.land[0]) / 2) * TILE;
    ZBK.cam.y = (R.cy + (Z.land[3] - Z.land[1]) / 2) * TILE;
  }
  zbkNeu();
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.2 }, 'item');
  return true;
}
function zhBauEnde() {
  if (!ZBK.an) return;
  zbkAbbruch();
  ZBK.an = false;
  zumAus();
  ZBK.cam = null;
  ZBK.innen = false;
  ZBK.f.clear();
  ZBK.weg.clear();
  ZBK.undo = [];
  if (typeof V3 !== 'undefined' && ZBK.alt) {
    const A = ZBK.alt;
    if (A.max) ZOOM3.max = A.max;
    if (V3.on && A.zoom) {
      V3.camKind = A.kind;
      V3.yaw = V3.yawGoal = A.yaw;
      V3.orbitTilt = V3.orbitNow = A.tilt;
      V3.tilt = A.schulter;
      V3.zoomMul = A.zoom;
    }
  }
  if (ZBK.alt && ZBK.alt.zoom2 != null && !zbkDrei()) zoom2dSet(ZBK.alt.zoom2);
  ZBK.alt = null;
  document.body.classList.remove('zbk-an');
  if (typeof releaseInput === 'function') releaseInput();
  zbvAus();
  zh.key = '';
  zh.showKey = '';
  if (ZBK.s === zbkEigen()) {
    zhShowUpdate();
    zgHeraustreten(ZBK.s);
  }
  if (typeof saveGame === 'function') saveGame();
}
// Meldung in der Leiste (das Chatfenster ist beim Bauen nicht zu sehen)
function zbkMeld(t, art = 'warn') {
  ZBK.meld = { t, art, bis: performance.now() + (t.length > 60 ? 4600 : 3200) };
  return false;
}
if (typeof zhMsg === 'function') {
  const _zbkMsg = zhMsg;
  // eslint-disable-next-line no-global-assign
  zhMsg = function (t, kind) {
    if (ZBK.an) zbkMeld(String(t), kind === 'level' ? 'gut' : kind === 'warn' || /^(Zu wenig|Hier kann|Mehr als|Höchstens|Erst )/.test(t) ? 'warn' : 'gut');
    return _zbkMsg.apply(this, arguments);
  };
}
function zbkSpeichern() {
  if (ZBK.sparT) return;
  ZBK.sparT = setTimeout(() => {
    ZBK.sparT = 0;
    if (typeof saveGame === 'function') saveGame();
  }, 900);
}

// === Was steht wo? =========================================================================================================
// Alle Stücke auf dem Grundstück: { key, art, id, name, S, x, y, w, h, rot } – Kacheln ab der Mitte
// art: haus | beet | stueck | moebel | mauer | mtor | turm
function zbkTeile(Z) {
  const L = [];
  if (Z.hs) L.push({ key: 'haus', art: 'haus', id: 'haus', name: 'Mainbase', S: ZG.hausS, x: Z.hs[0], y: Z.hs[1], w: Z.hs[2], h: Z.hs[3], rot: 0 });
  for (const e of Z.bau || []) {
    const S = zgSt(e[0]);
    if (!S) continue;
    const [w, h] = zgMass(S, e[3]);
    L.push({ key: zgKey(e), art: S.art === 'furn' ? 'moebel' : 'stueck', id: e[0], name: S.name, S, x: e[1], y: e[2], w, h, rot: e[3] | 0 });
  }
  for (let i = 0; i < ZH.beete.n; i++) {
    const o = zhBeetDa(i, Z.plus) && zhBeetKasten(Z, i);
    if (!o) continue;
    const b = Z.beet && Z.beet[i];
    const c = b && ZH.saatBy[b.c];
    L.push({ key: 'b' + i, art: 'beet', id: 'beet', i, name: c ? `Beet mit ${c.name}` : 'Beet', S: null, x: o[0], y: o[1], w: o[2], h: o[3], rot: zhBeetLang(Z, i) });
  }
  for (const e of Z.mauer || []) {
    // große Tore (seit 16.58) liegen über drei Kacheln; die Kennung ist die ihrer Mitte
    const b = zuTorB(e);
    const [x, y] = zuKacheln(e)[0];
    L.push({ key: 'm|' + e[0] + '|' + e[1], art: e[2] ? 'mtor' : 'mauer', id: e[2] ? 'mtor' : 'mauer', name: e[2] ? 'Tor' : zuStufe(Z.ms || 1).name, S: null, x, y, w: b === 1 ? 3 : 1, h: b === 2 ? 3 : 1, rot: b === 2 ? 1 : 0, e });
  }
  for (const e of Z.turm || []) L.push({ key: 't|' + e[0] + '|' + e[1], art: 'turm', id: 'turm' + zuTAi(e[2]), name: zuTDef(e[2]).name, S: null, x: e[0], y: e[1], w: 1, h: 1, rot: zuDreh(e[2]), e });
  return L;
}
// gemerkt, solange nichts gebaut wurde (die Vorschau fragt in jedem Bild)
const _zbkMerk = { nr: -1, teile: null, stand: new Map() };
function zbkMerk() {
  if (_zbkMerk.nr !== ZBK.nr) {
    _zbkMerk.nr = ZBK.nr;
    _zbkMerk.teile = null;
    _zbkMerk.stand.clear();
  }
  return _zbkMerk;
}
function zbkAlle(Z) {
  const M = zbkMerk();
  return M.teile || (M.teile = zbkTeile(Z));
}
function zbkBelegt(Z, ohne) {
  const M = zbkMerk();
  const k = ohne ? [...ohne].join('§') : '';
  let S = M.stand.get(k);
  if (!S) M.stand.set(k, S = zgKachelStand(Z, ohne));
  return S;
}
const zbkTeil = (Z, key) => (key ? zbkAlle(Z).find((T) => T.key === key) || null : null);
// Kennungen der Stücke, die im Haus stehen (Möbel, Rüstungsständer, Trophäen): sie ziehen mit dem Haus um
function zbkImHaus(Z) {
  if (!Z.hs) return [];
  const [x0, y0, x1, y1] = zgHausInnen(Z.hs);
  return zbkAlle(Z).filter((T) => T.art === 'moebel' || (T.art === 'stueck' && T.x >= x0 && T.y >= y0 && T.x + T.w <= x1 && T.y + T.h <= y1)).map((T) => T.key);
}
// Höhe eines Stücks in Kacheln (zum Antippen: hohe Stücke ragen im Bild nach oben)
function zbkHoch(T) {
  if (T.art === 'haus') return 2.4;
  if (T.art === 'moebel') return T.S.flach ? 0.05 : T.S.wand ? 1.4 : 0.8;
  if (T.art === 'beet') return 0.25;
  if (T.art === 'mauer') return 1;
  if (T.art === 'mtor') return zuTorB(T.e) ? 2.7 : 1.6;
  if (T.art === 'turm') return 3;
  if (T.S.art === 'baum') return T.S.obj === 'ROCK' ? 0.6 : 2.2;
  if (T.S.art === 'busch') return 0.5;
  if (T.S.art === 'tor') return 2.8;
  const b = typeof PROP_BOUNDS !== 'undefined' && PROP_BOUNDS[T.S.typ];
  return b ? Math.max(0.4, Math.min(2.6, -b.y / 40)) : 1.2;
}
// Stück unter dem Finger (Kacheln ab der Mitte, mit Bruchteil)
function zbkTreffer(fx, fy, touch) {
  const Z = zbkZ();
  const k = zbkDrei() ? 1 / Math.tan(V3.pitch + (V3.orbitNow || 0)) : 0.8;
  const r = touch ? 0.3 : 0.08;
  let best = null;
  let bz = -Infinity;
  for (const T of zbkAlle(Z)) {
    if (T.art === 'moebel' && !ZBK.innen) continue;
    // bei offenem Dach ist das Haus nur an seinen Mauern zu greifen, innen gelten die Möbel
    if (T.art === 'haus' && ZBK.innen && fx > T.x + 1 && fx < T.x + T.w - 1 && fy > T.y + 1 && fy < T.y + T.h - 1) continue;
    const breit = T.art === 'stueck' && T.S.art === 'baum' && T.S.obj !== 'ROCK' ? 0.45 : r;
    const rr = T.art === 'haus' ? 0 : breit;
    if (fx < T.x - rr || fx > T.x + T.w + rr || fy > T.y + T.h + r || fy < T.y - zbkHoch(T) * k) continue;
    const boden = fx >= T.x && fx <= T.x + T.w && fy >= T.y && fy <= T.y + T.h;
    const z = T.y + T.h + (boden ? 0.6 : 0) - (T.art === 'haus' ? 6 : 0) - ((T.S && T.S.flach) || T.art === 'beet' ? 0.5 : 0);
    if (z > bz) {
      bz = z;
      best = T;
    }
  }
  return best;
}

// === Darf das hier stehen? =================================================================================================
// Ergebnis: { ok, grund, k: [[x, y, w, h, frei] …] }
const ZBK_GRUND = {
  land: 'Das liegt außerhalb deines Landes', wasser: 'Im Wasser geht das nicht', voll: 'Hier steht schon etwas', vor: 'Vor der Haustür muss Platz bleiben',
  tor: 'Hier steht schon ein Tor', tuer: 'Die Haustür muss frei bleiben', haus: 'Möbel gehören ins Haus', wand: 'Das hängt an der Rückwand',
  bau: 'Hier wächst gerade die Mainbase hin'
};
function zbkKachelGrund(Z, C, x, y, innen) {
  if (!zgImLand(Z.land, x, y)) return 'land';
  const k = C.B.get(x + ',' + y);
  if (k && !(innen && k === 'innen')) return k === 'vor' || k === 'tuer' || k === 'bau' ? k : 'voll';
  const t = C.G.get(x + ',' + y);
  return t === 'f' || t === 'g' ? 'wasser' : '';
}
// Möbel: liegen (0), stehen (1), hängen an der Wand (2)
const zbkEbene = (S) => (S.flach ? 0 : S.grp === 'wand' ? 2 : 1);
const zbkUeber = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function zbkStueckPruef(Z, id, x, y, rot, ohne) {
  const S = zgSt(id);
  const beet = id === 'beet';
  const [w, h] = beet ? zhBeetMass(rot) : zgMass(S, rot);
  if (S && S.art === 'furn') {
    if (!Z.hs) return { ok: false, grund: 'haus', k: [[x, y, w, h, false]] };
    const [x0, y0, x1, y1] = zgHausInnen(Z.hs);
    const da = { x, y, w, h };
    let grund = x < x0 || y < y0 || x + w > x1 || y + h > y1 ? 'haus' : '';
    if (!grund) {
      const E = zbkEbene(S);
      for (const T of zbkAlle(Z)) {
        if (T.art !== 'moebel' && T.art !== 'stueck') continue;
        if ((ohne && ohne.has(T.key)) || !zbkUeber(da, T)) continue;
        const F = T.art === 'stueck' ? 1 : zbkEbene(T.S);
        // Bilder hängen über Bett und Tisch, aber nicht im Regal oder Kamin
        if (E === F || (E === 2 && F === 1 && T.S.wand) || (F === 2 && E === 1 && S.wand)) { grund = 'voll'; break; }
      }
    }
    return { ok: !grund, grund, k: [[x, y, w, h, !grund]] };
  }
  const C = zbkBelegt(Z, ohne);
  const innen = !!S && (S.art === 'puppe' || S.art === 'tro');
  const k = [];
  let grund = '';
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      let g = zbkKachelGrund(Z, C, x + i, y + j, innen);
      if (!g && innen && C.B.get(x + i + ',' + (y + j)) === 'innen') {
        const da = { x: x + i, y: y + j, w: 1, h: 1 };
        if (zbkAlle(Z).some((T) => T.art === 'moebel' && !(ohne && ohne.has(T.key)) && zbkEbene(T.S) === 1 && zbkUeber(da, T))) g = 'voll';
      }
      if (g) grund = grund || g;
      k.push([x + i, y + j, 1, 1, !g]);
    }
  }
  return { ok: !grund, grund, k };
}
// Turm, Wasserspender, Mauer: eine Kachel, seit 16.58 bis ans letzte Feld des Landes
function zbkWehrPruef(Z, x, y, ohne, C) {
  C = C || zbkBelegt(Z, ohne);
  const g = zbkKachelGrund(Z, C, x, y, false);
  return { ok: !g, grund: g, k: [[x, y, 1, 1, !g]] };
}
// Tor mit der Mitte (x, y), b 1 quer, 2 längs: drei Kacheln. Mauerstücke dort gehen im Tor auf (weg; die Hälfte ihres Preises
// zurück), alles andere muss frei sein
function zbkTorPruef(Z, x, y, b, ohne, C) {
  C = C || zbkBelegt(Z, ohne);
  const k = [];
  const weg = [];
  let grund = '';
  for (const [a, c] of zuKacheln([x, y, 1, 100, b])) {
    const da = C.B.get(a + ',' + c);
    let g = '';
    if (da && da.slice(0, 2) === 'm|') {
      const e = (Z.mauer || []).find((q) => 'm|' + q[0] + '|' + q[1] === da);
      if (e && !e[2]) weg.push(e);
      else g = 'tor';
    } else g = zbkKachelGrund(Z, C, a, c, false);
    grund = grund || g;
    k.push([a, c, 1, 1, !g]);
  }
  return { ok: !grund, grund, k, weg, preis: ZU.tor.preis - weg.reduce((s, e) => s + zuRueckgabe(Z, e, false), 0) };
}
const zbkTorV = (Q, x, y, b, T) => Object.assign(Q, {
  art: 'mtor', id: 'mtor', mx: x, my: y, b, x: b === 1 ? x - 1 : x, y: b === 2 ? y - 1 : y, w: b === 1 ? 3 : 1, h: b === 2 ? 3 : 1, rot: b - 1, T, preis: T ? 0 : Q.preis, ersetzt: !T && Q.weg.length ? 'tor' : ''
});
// Wo rastet das Tor ein, wenn der Finger bei (fx, fy) ist? In der Mauer daneben (bis anderthalb Kacheln weit) liegt es in ihrer
// Richtung und rutscht so, dass es ganz in ihr steht oder ihre Lücke schließt; sonst steht es frei, gedreht mit dem Knopf
function zbkTorOrt(Z, fx, fy, rot, T, C) {
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const M = new Set([...(Z.mauer || []).flatMap(zuKacheln), ...(Z.turm || []).filter((e) => !zuIstWasser(e[2]))].map(([x, y]) => x + ',' + y));
  const wehr = (x, y) => M.has(x + ',' + y);
  let best = null;
  let bw = 1e9;
  for (let y = y0 - 2; y <= y0 + 2; y++) {
    for (let x = x0 - 2; x <= x0 + 2; x++) {
      const d = Math.hypot(fx - x - 0.5, fy - y - 0.5);
      if (d > 1.5) continue;
      for (const b of [1, 2]) {
        const [dx, dy] = b === 1 ? [1, 0] : [0, 1];
        const an = (i) => wehr(x + dx * i, y + dy * i);
        // Kachel i in einer Lücke: Mauer auf beiden Seiten, höchstens drei Kacheln weiter
        const luecke = (i) => !an(i) && [1, 2, 3].some((n) => an(i - n)) && [1, 2, 3].some((n) => an(i + n));
        let mauer = 0;
        let ueber = 0;
        for (const i of [-1, 0, 1]) {
          if (an(i)) mauer += an(i - 1) || an(i + 1) || !(wehr(x + dx * i + dy, y + dy * i + dx) || wehr(x + dx * i - dy, y + dy * i - dx)) ? 1 : 0;
          else if (luecke(i)) mauer++;
          else ueber++;
        }
        // höchstens am Ende einer Mauer angesetzt
        if (!mauer && !an(-2) && !an(2)) continue;
        const loch = (luecke(-2) ? 1 : 0) + (luecke(2) ? 1 : 0);
        // läuft die Mauer am Ende des Tors quer weiter, ist fast immer ein Tor in ihr gemeint
        const n = an(2) ? 2 : -2;
        const ecke = wehr(x + dx * n + dy, y + dy * n + dx) || wehr(x + dx * n - dy, y + dy * n - dx);
        const w = d + 1.5 * loch + (mauer ? 1.1 * ueber : ecke ? 1.3 : 0.4);
        if (w >= bw) continue;
        const Q = zbkTorPruef(Z, x, y, b, null, C);
        if (!Q.ok) continue;
        bw = w;
        best = zbkTorV(Q, x, y, b, T);
      }
    }
  }
  if (best) return best;
  const b = rot & 1 ? 2 : 1;
  return zbkTorV(zbkTorPruef(Z, x0, y0, b, null, C), x0, y0, b, T);
}
function zbkHausPruef(Z, hs, ohne) {
  const C = zbkBelegt(Z, ohne);
  const k = [];
  let grund = '';
  const d = zgHausTuer(hs);
  for (let j = 0; j <= hs[3]; j++) {
    for (let i = 0; i < hs[2]; i++) {
      // eine Reihe vor der Tür bleibt frei
      if (j === hs[3] && i !== d && i !== d + 1) continue;
      const g = zbkKachelGrund(Z, C, hs[0] + i, hs[1] + j, false);
      if (g && !(j === hs[3] && g === 'vor')) {
        grund = grund || (j === hs[3] ? 'vor' : g);
        k.push([hs[0] + i, hs[1] + j, 1, 1, false]);
      } else k.push([hs[0] + i, hs[1] + j, 1, 1, true]);
    }
  }
  return { ok: !grund, grund, k };
}

// === Rückgängig und Ausführen ==============================================================================================
const ZBK_FELDER = ['land', 'bd', 'hs', 'bau', 'lage', 'plus', 'bl', 'beet', 'mauer', 'turm', 'ms', 'samen', 'hausHp', 'mb', 'mbG', 'gm', 'hof', 'jobs'];
function zbkStand(Z) {
  const S = {};
  for (const k of ZBK_FELDER) S[k] = Z[k] === undefined ? undefined : JSON.parse(JSON.stringify(Z[k]));
  return S;
}
// Eine Änderung ausführen: fn(Z, p) ändert den Spielstand und gibt false zurück, wenn nichts daraus wird.
// Bezahlt wird der Unterschied des Wertes (zgWert); wird es weniger, kommt die Hälfte zurück. selbst: fn rechnet selbst ab
function zbkMach(name, fn, selbst) {
  const p = game.player;
  const Z = zbkZ();
  const S = zbkStand(Z);
  const vor = zgWert(Z);
  const gold = p.gold;
  if (fn(Z, p) === false) {
    if (!selbst) zbkZurueck(Z, S);
    return false;
  }
  if (!selbst) {
    const d = zgWert(Z) - vor;
    if (d > p.gold) {
      zbkZurueck(Z, S);
      return zbkMeld(`Zu wenig Gold – das kostet ${zhGold(d)} Gold.`);
    }
    p.gold -= d > 0 ? d : Math.round(d / 2);
  }
  ZBK.undo.push({ S, gold: p.gold - gold, name });
  if (ZBK.undo.length > 40) ZBK.undo.shift();
  zbkNachBau();
  return true;
}
function zbkZurueck(Z, S) {
  for (const k of ZBK_FELDER) {
    if (S[k] === undefined) delete Z[k];
    else Z[k] = S[k];
  }
}
function zbkRueckgaengig() {
  if (ZBK.g) return zbkAbbruch();
  const U = ZBK.undo[ZBK.undo.length - 1];
  if (!U) return zbkMeld('Es gibt nichts rückgängig zu machen.');
  const p = game.player;
  if (p.gold - U.gold < 0) return zbkMeld(`Dafür müsstest du ${zhGold(U.gold)} Gold zurückgeben – so viel hast du nicht mehr.`);
  ZBK.undo.pop();
  p.gold -= U.gold;
  zbkZurueck(zbkZ(), U.S);
  ZBK.weg.clear();
  zbkNachBau();
  if (!zbkTeil(zbkZ(), ZBK.sel)) zbkWaehle('');
  zbkMeld(`Rückgängig: ${U.name}`, 'gut');
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.25 }, 'item');
  return true;
}
// nach jeder Änderung: Welt, Mauern und Türme, Anzeige, Speichern
function zbkNachBau() {
  if (game.world) game.world.zhVersteckt = '';
  zuAnwenden(ZBK.s);
  zh.key = '';
  zh.showKey = '';
  zhShowUpdate();
  zgHeraustreten(ZBK.s);
  zbkNeu();
  zbkSpeichern();
  zbkHilfePruef();
}
const ZBK_STAUB = ['#d8c8a0', '#a8916a', '#fff6d8'];
// Staub und ein dumpfer Schlag, wo gebaut oder abgerissen wurde
function zbkFunken(x, y, w, h, farben = ZBK_STAUB) {
  if (typeof particles !== 'function') return;
  const R = zhRect(ZBK.s);
  particles((R.cx + x + w / 2) * TILE, (R.cy + y + h * 0.75) * TILE, {
    count: Math.min(40, 10 + Math.round(w * h * 2)), color: farben, angle: -Math.PI / 2, spread: 2.6, speed: [14, 44], life: [0.35, 0.85], size: [1.4, 2.8], drag: 1.8, jitter: 8 + Math.max(w, h) * 14
  });
}
const zbkTon = (id = 'block', vol = 0.3) => { if (typeof anTon === 'function') anTon(id, { vol }, 'item'); };

// === Katalog ===============================================================================================================
// Abteilung eines Stücks (Beete und Wasserspender gehören seit 16.61 zu den Ressourcen)
function zbkKatVon(id) {
  if (!id) return '';
  if (id === 'haus') return 'haus';
  if (id.slice(0, 6) === 'boden:') return 'boden';
  if (id === 'beet' || id === 'turm3') return 'res';
  if (id === 'mauer' || id === 'mtor' || /^turm\d$/.test(id)) return 'wehr';
  const S = zgSt(id);
  return S ? S.kat : '';
}
// Was steht in einer Abteilung? Einträge { id, name, preis, frei (so viele noch umsonst), n, max, zu (Grund, warum es noch nicht geht),
// voll (Grund, warum keins mehr dazukommt, obwohl n < max) }
// Geht keins mehr? '' oder der Satz dazu
const zbkVoll = (E) => E.voll || (E.max == null || E.n < E.max ? '' : E.max === 1 ? `${E.name} steht schon – versetzen geht mit der Hand.` : `Mehr als ${E.max} gehen nicht (${E.name}).`);
function zbkListe(kat) {
  const p = game.player;
  const Z = zbkZ();
  const gs = zhGs(Z);
  const ws = Math.max(zhWs(p), Z.wsMax || 1);
  const out = [];
  const zahl = {};
  for (const e of Z.bau || []) zahl[e[0]] = (zahl[e[0]] || 0) + 1;
  if (kat === 'boden') {
    const n = zgBdZahl(Z.bd);
    for (const t in ZG.boden) {
      const B = ZG.boden[t];
      out.push({ id: 'boden:' + t, name: B.name, preis: n[t] < B.frei ? 0 : B.preis, frei: Math.max(0, B.frei - n[t]), n: n[t] });
    }
    out.push({ id: 'boden:-', name: 'Gras (Boden weg)', preis: 0, gras: true });
    return out;
  }
  const turm = (ai) => {
    const T = ZU.arten[ai].stufen[0];
    const w = ai === 3;
    const A = ZU.arten[ai];
    const E = { id: 'turm' + ai, name: A.name, preis: T.preis, n: zuTurmZahl(Z, w), max: w ? zuWasserMax(p) : zuTurmMax(p), zu: zaMb(Z) < T.ws ? `ab Mainbase Stufe ${T.ws}` : '' };
    if (A.je) {
      // neue Arten (16.67): gezählt wird die Art, dazu gilt die Grenze für alle Türme zusammen
      if (E.n >= E.max) E.voll = `Es stehen schon ${E.max} Türme – mehr gehen bei Mainbase Stufe ${zaMb(Z)} nicht.`;
      E.n = zuArtZahl(Z, ai);
      E.max = A.je;
    }
    out.push(E);
  };
  if (kat === 'wehr') {
    const M = zuStufe(Z.ms || 1);
    const z = zuZaehlen(Z.mauer || []);
    out.push({ id: 'mauer', name: M.name, preis: M.preis, n: z.mauer, max: ZU.max });
    out.push({ id: 'mtor', name: 'Tor', preis: ZU.tor.preis, n: z.tore, max: ZU.maxTore });
    for (let ai = 0; ai < ZU.arten.length; ai++) if (ai !== 3) turm(ai);
    return out;
  }
  for (const S of ZG.liste) {
    if (S.kat !== kat) continue;
    const n = zahl[S.id] || 0;
    out.push({ id: S.id, name: S.name, preis: zgPreis(S, n), frei: Math.max(0, (S.frei || 0) - n), n, max: S.max, zu: (S.id === 'goldmine' || S.mb) && !Z.hs ? 'erst die Mainbase setzen' : S.mb && zaMb(Z) < S.mb ? `ab Mainbase Stufe ${S.mb}` : S.ws && ws < S.ws ? `ab Wohnstufe ${S.ws}` : S.gs && gs < S.gs ? `ab Gartenstufe ${S.gs}` : '' });
    // Ressourcen: Gold, dann die Farm mit allem Wasser
    if (S.id === 'goldmine') {
      const b = zgBeetZahl(Z.plus);
      const N = zgBeetNaechstes(b);
      out.push({ id: 'beet', name: 'Beet', preis: N ? N.preis : 0, frei: ZH.beete.neu.slice(b).findIndex((q) => q && q.preis > 0), n: b, max: ZH.beete.n, zu: N && gs < N.gs ? `ab Gartenstufe ${N.gs}` : '' });
    } else if (S.id === 'wasserblock') turm(3);
  }
  if (kat === 'tro') {
    const tro = zhTro(p);
    for (const b of zhBosse()) {
      const S = zgSt('tro:' + b);
      if (S) out.push({ id: S.id, name: S.name, preis: 0, n: zahl[S.id] || 0, max: 1, zu: tro.includes(b) ? '' : 'noch nicht besiegt' });
    }
  }
  return out;
}
const zbkEintrag = (id) => (id ? zbkListe(zbkKatVon(id)).find((E) => E.id === id) || null : null);
// Zieht man das Stück (Boden, Mauer, Bäume), statt es einzeln zu setzen?
function zbkZugArt(id) {
  if (!id) return '';
  if (id.slice(0, 6) === 'boden:') return 'boden';
  if (id === 'mauer') return 'mauer';
  const S = zgSt(id);
  return S && (S.art === 'baum' || S.art === 'busch') ? 'baum' : '';
}
const zbkForm = () => (zbkZugArt(ZBK.stk) === 'baum' ? ZBK.baumForm : ZBK.form);

function zbkWerkzeug(wz) {
  if (ZBK.wz === wz) return;
  zbkAbbruch();
  ZBK.wz = wz;
  ZBK.meld = null;
  ZBK.v = null;
  ZBK.weg.clear();
  if (wz !== 'hand') zbkWaehle('');
  if (wz === 'bauen' && ZBK.kat === 'land') ZBK.kat = 'boden';
  zbkNeu();
}
function zbkGruppe(kat) {
  zbkAbbruch();
  ZBK.meld = null;
  ZBK.wz = 'bauen';
  ZBK.kat = kat;
  ZBK.weg.clear();
  ZBK.land = -1;
  ZBK.v = null;
  ZBK.sel = '';
  ZUB.wahl = null;
  const Z = zbkZ();
  // seit 16.61 hängt nichts am Finger, bevor man es ausgesucht hat
  ZBK.stk = kat === 'haus' && !Z.hs ? 'haus' : '';
  ZBK.rot = 0;
  // Möbel sieht man nur ohne Dach
  zbkDach(kat === 'moebel');
  if (kat === 'haus' && Z.hs) zbkZeige(Z.hs[0] + Z.hs[2] / 2, Z.hs[1] + Z.hs[3] / 2, 0);
  if (kat === 'moebel' && !Z.hs) zbkMeld('Möbel stehen im Haus – setz zuerst deine Mainbase.');
  zbkNeu();
}
// Dach ab (und näher heran) oder wieder drauf (und zurück zur Übersicht)
function zbkDach(auf) {
  const hs = zbkZ().hs;
  auf = !!auf && !!hs;
  if (auf === ZBK.innen) return;
  ZBK.innen = auf;
  if (auf) {
    ZBK.zoomVor = zbkDrei() ? V3.zoomMul || 1 : 0;
    zbkZeige(hs[0] + hs[2] / 2, hs[1] + hs[3] / 2, 1.2);
  } else if (ZBK.zoomVor) {
    const R = zhRect(ZBK.s);
    zbkZeige(ZBK.cam.x / TILE - R.cx, ZBK.cam.y / TILE - R.cy - 1.2, Math.max(ZBK.zoomVor, V3.zoomMul || 1));
    ZBK.zoomVor = 0;
  }
  zbkNeu();
}
function zbkStueckWahl(id) {
  const E = zbkEintrag(id);
  if (!E) return;
  if (E.zu) return zbkMeld(`${E.name}: ${E.zu}.`);
  if (zbkVoll(E)) return zbkMeld(zbkVoll(E));
  zbkAbbruch();
  ZBK.stk = id;
  ZBK.rot = 0;
  ZBK.v = null;
  zbkNeu();
}
function zbkWaehle(key) {
  if (ZBK.sel === key) return;
  ZBK.sel = key;
  ZUB.wahl = key.slice(0, 2) === 't|' ? key.slice(2).replace('|', ',') : null;
  zbkNeu();
}
// Kamera zu einer Stelle (Kacheln ab der Mitte), gleitend
function zbkZeige(x, y, zoom) {
  if (!ZBK.cam) return;
  const R = zhRect(ZBK.s);
  ZBK.gleit = { x: (R.cx + x) * TILE, y: (R.cy + y + 1.2) * TILE, zoom: zoom || 0 };
}

// === Vorschau ==============================================================================================================
// Kacheln einer Form von (x0, y0) bis (x1, y1). schritt: Abstand der Bäume
function zbkFormKacheln(form, x0, y0, x1, y1, achse, breit, schritt) {
  const L = [];
  if (form === 'linie') {
    const h = achse === 'x';
    const [a, b] = h ? [x0, x1] : [y0, y1];
    const d = a <= b ? schritt : -schritt;
    const von = -Math.floor((breit - 1) / 2);
    for (let q = a; d > 0 ? q <= b : q >= b; q += d) for (let r = 0; r < breit; r++) L.push(h ? [q, y0 + von + r] : [x0 + von + r, q]);
    return L;
  }
  const xa = Math.min(x0, x1);
  const xb = Math.max(x0, x1);
  const ya = Math.min(y0, y1);
  const yb = Math.max(y0, y1);
  for (let y = ya; y <= yb; y++) {
    for (let x = xa; x <= xb; x++) {
      const rand = x === xa || x === xb || y === ya || y === yb;
      if (form === 'rahmen' && !rand) continue;
      if (schritt > 1 && ((x - x0) % schritt || (y - y0) % schritt)) continue;
      L.push([x, y]);
    }
  }
  return L;
}
// Vorschau für Boden, Mauer und Bäume: jede Kachel mit Stand 'ok', 'da' (steht schon so), 'nein' oder 'teuer'
function zbkZugVorschau(id, liste) {
  const p = game.player;
  const Z = zbkZ();
  const art = zbkZugArt(id);
  const V = { art, id, k: [], bau: [], n: 0, preis: 0, zurueck: 0, grund: '', teuer: false };
  const gesehen = new Set();
  let gold = p.gold;
  const C = zbkBelegt(Z);
  if (art === 'boden') {
    const neu = id.slice(6);
    const N = zgBdZahl(Z.bd);
    let platz = ZG.maxBoden - C.G.size;
    let preis = 0;
    for (const [x, y] of liste) {
      const k = x + ',' + y;
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      const alt = C.G.get(k);
      const b = C.B.get(k);
      if (!zgImLand(Z.land, x, y)) { V.k.push([x, y, 'nein']); V.grund = V.grund || 'land'; continue; }
      if (b === 'haus' || b === 'innen' || b === 'tuer') { V.k.push([x, y, 'nein']); V.grund = V.grund || 'voll'; continue; }
      if ((neu === '-' && !alt) || alt === neu) { V.k.push([x, y, 'da']); continue; }
      if (b && b !== 'vor' && (neu === 'f' || neu === 'g')) { V.k.push([x, y, 'nein']); V.grund = V.grund || 'voll'; continue; }
      let d = 0;
      if (alt && N[alt] > ZG.boden[alt].frei) d -= ZG.boden[alt].preis / 2;
      if (neu !== '-' && N[neu] >= ZG.boden[neu].frei) d += ZG.boden[neu].preis;
      if (preis + d > gold || (neu !== '-' && !alt && platz <= 0)) { V.k.push([x, y, 'teuer']); V.teuer = true; continue; }
      if (alt) N[alt]--;
      if (neu !== '-') N[neu]++;
      if (neu !== '-' && !alt) platz--;
      preis += d;
      V.bau.push([x, y]);
      V.k.push([x, y, neu === '-' ? 'weg' : 'ok']);
    }
    V.preis = Math.round(preis);
  } else if (art === 'mauer') {
    const S = zuStufe(Z.ms || 1);
    let frei = ZU.max - zuZaehlen(Z.mauer || []).mauer;
    for (const [x, y] of liste) {
      const k = x + ',' + y;
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      const b = C.B.get(k);
      if (b && (b[0] === 'm' || b[0] === 't') && b[1] === '|') { V.k.push([x, y, 'da']); continue; }
      const Q = zbkWehrPruef(Z, x, y, null, C);
      if (!Q.ok) { V.k.push([x, y, 'nein']); V.grund = V.grund || Q.grund; continue; }
      if (gold < S.preis || frei <= 0) { V.k.push([x, y, 'teuer']); V.teuer = true; continue; }
      gold -= S.preis;
      frei--;
      V.preis += S.preis;
      V.bau.push([x, y]);
      V.k.push([x, y, 'ok']);
    }
  } else if (art === 'baum') {
    const S = zgSt(id);
    let n = zgZahl(Z, id);
    let frei = ZG.maxBau - (Z.bau || []).length;
    for (const [x, y] of liste) {
      const k = x + ',' + y;
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      const g = zbkKachelGrund(Z, C, x, y, false);
      if (g) { V.k.push([x, y, C.B.get(k) === 'p|' + id + '|' + x + '|' + y ? 'da' : 'nein']); V.grund = V.grund || g; continue; }
      const d = zgPreis(S, n);
      if (gold < d || n >= S.max || frei <= 0) { V.k.push([x, y, 'teuer']); V.teuer = true; continue; }
      gold -= d;
      n++;
      frei--;
      V.preis += d;
      V.bau.push([x, y]);
      V.k.push([x, y, 'ok']);
    }
  }
  V.n = V.bau.length;
  V.ok = V.n > 0;
  return V;
}
// Der Finger ist knapp über den Rand des Landes hinaus: das letzte Feld zählt (dort stehen seit 16.58 die Mauern)
function zbkAnsLand(Z, x, y, n) {
  const [W, N, O, S] = Z.land;
  const q = (v, a, b) => (v < a && v >= a - n ? a : v >= b && v < b + n ? b - 1 : v);
  return [q(x, -W, O), q(y, -N, S)];
}
// Vorschau für ein einzelnes Stück mit der Mitte an der Stelle (fx, fy) – oder für eines, das gerade versetzt wird (T)
function zbkSetzVorschau(id, fx, fy, rot, T) {
  const Z = zbkZ();
  const p = game.player;
  const ohne = T ? new Set([T.key]) : null;
  const S = zgSt(id);
  if (id === 'mtor') {
    const V = zbkTorOrt(Z, fx, fy, rot, T, zbkBelegt(Z, ohne));
    return Object.assign(V, { teuer: V.preis > p.gold });
  }
  // Beete liegen quer oder längs, Türme und Stücke mit Vorderseite drehen sich in Vierteln (zuhause-drehen.js)
  const seiten = zqSeiten(id);
  rot = seiten > 1 ? (rot | 0) % seiten : 0;
  if (id === 'haus') {
    const P = T ? Z.hs.slice(2) : zbkPlan();
    const [w, h] = P;
    const hs = [Math.round(fx - w / 2), Math.round(fy - h / 2), ...P];
    if (T) for (const k of zbkImHaus(Z)) ohne.add(k);
    const Q = zbkHausPruef(Z, hs, ohne);
    return Object.assign(Q, { art: 'haus', id, hs, x: hs[0], y: hs[1], w, h, rot: 0, T, preis: 0, teuer: false });
  }
  if (id === 'mauer' || id.slice(0, 4) === 'turm') {
    const [x, y] = zbkAnsLand(Z, Math.floor(fx), Math.floor(fy), 1);
    const Q = zbkWehrPruef(Z, x, y, ohne);
    const preis = T || id === 'mauer' ? 0 : ZU.arten[+id[4]].stufen[0].preis;
    return Object.assign(Q, { art: id === 'mauer' ? 'mauer' : 'turm', id, x, y, w: 1, h: 1, rot, T, preis, teuer: preis > p.gold });
  }
  const [w, h] = id === 'beet' ? zhBeetMass(rot) : zgMass(S, rot);
  let x;
  let y;
  if (S && S.art === 'furn') {
    x = Math.round((fx - w / 2) * 2) / 2;
    y = Math.round((fy - h / 2) * 2) / 2;
    if (Z.hs) {
      const [x0, y0, x1, y1] = zgHausInnen(Z.hs);
      // nahe am Haus rastet es innen ein; Wandstücke immer an der Rückwand
      if (fx > x0 - 1.5 && fx < x1 + 1.5 && fy > y0 - 2 && fy < y1 + 1.5) {
        x = Math.max(x0, Math.min(x1 - w, x));
        y = S.wand ? y0 : Math.max(y0, Math.min(y1 - h, y));
      }
    }
  } else {
    x = Math.round(fx - w / 2);
    y = Math.round(fy - h / 2);
  }
  const Q = zbkStueckPruef(Z, id, x, y, rot, ohne);
  const E = T ? null : zbkEintrag(id);
  const preis = E ? E.preis : 0;
  return Object.assign(Q, { art: id === 'beet' ? 'beet' : S.art === 'furn' ? 'moebel' : 'stueck', id, S, x, y, w, h, rot, T, preis, teuer: preis > p.gold });
}
// neue Mainbase: Stufe 1, eine kleine Hütte aus Holz (seit 16.59; größer und aus besserem Baustoff wird sie mit den Stufen,
// zuhause-ausbau.js und zuhause-baustoff.js). Wie hs ab der dritten Stelle
const zbkPlan = () => ZBK.plan || (ZBK.plan = [ZG.haus.start[0], ZG.haus.start[1], 0, 0, 0, 1, 0]);

// === Bauen =================================================================================================================
function zbkBaueZug(V) {
  if (!V || !V.n) {
    if (V && V.k.length && V.k.every((q) => q[2] === 'da')) return zbkMeld(V.id === 'boden:-' ? 'Hier ist schon Gras.' : 'Das ist schon gebaut.');
    if (V && V.teuer) return zbkMeld(zbkTeuerText(V));
    return zbkMeld((V && ZBK_GRUND[V.grund]) || 'Hier geht das nicht.');
  }
  const name = zbkEintrag(V.id).name;
  if (V.art === 'mauer') {
    if (!zbkMach('Mauer', () => (zuMauernBauen(V.bau) ? true : false), true)) return false;
  } else if (V.art === 'boden') {
    const neu = V.id.slice(6);
    const ok = zbkMach(name, (Z, p) => {
      const M = zgBdLesen(Z.bd);
      for (const [x, y] of V.bau) {
        if (neu === '-') M.delete(x + ',' + y);
        else M.set(x + ',' + y, neu);
      }
      Z.bd = zgBdSchreiben(M);
      p.gold -= V.preis;
    }, true);
    if (!ok) return false;
    const F = { a: ZBK_STAUB, f: ['#9fd8ff', '#e8f6ff'], g: ['#a07850', '#d8c8a0'], e: ['#e86a8a', '#f0d040', '#ffffff'], '-': ['#6aa04a', '#9ac86a'] }[neu] || ['#c8c0b0', '#8e8678', '#fff6d8'];
    const jede = Math.max(1, Math.ceil(V.bau.length / 14));
    V.bau.forEach(([x, y], i) => { if (i % jede === 0) zbkFunken(x, y, 1, 1, F); });
    zbkTon(neu === 'f' ? 'wasser' : 'block', 0.24);
  } else {
    const ok = zbkMach(name, (Z) => { Z.bau = Z.bau.concat(V.bau.map(([x, y]) => [V.id, x, y])); });
    if (!ok) return false;
    V.bau.forEach(([x, y], i) => { if (i < 12) zbkFunken(x, y, 1, 1, ['#5a8a3a', '#8ab85a', '#d8c8a0']); });
    zbkTon('schwung_leicht', 0.28);
  }
  if (V.teuer) zbkMeld(zbkTeuerText(V));
  return true;
}
function zbkTeuerText(V) {
  const Z = zbkZ();
  const S = zgSt(V.id);
  if (V.art === 'mauer' && zuZaehlen(Z.mauer || []).mauer >= ZU.max) return `Mehr als ${ZU.max} Mauerstücke gehen nicht.`;
  if (V.art === 'boden' && zgBdLesen(Z.bd).size >= ZG.maxBoden) return `Mehr als ${ZG.maxBoden} Kacheln Boden gehen nicht.`;
  if (V.art === 'baum' && S && zgZahl(Z, V.id) >= S.max) return `Mehr als ${S.max} gehen nicht (${S.name}).`;
  return V.n ? `Das Gold reicht nur für ${V.n} ${V.n === 1 ? 'Stück' : 'Stücke'}.` : 'Dafür reicht das Gold nicht.';
}
function zbkBaueStueck(V) {
  if (!V) return false;
  if (!V.ok) return zbkMeld(`${ZBK_GRUND[V.grund] || 'Hier geht das nicht'}.`);
  if (V.teuer) return zbkMeld(`Zu wenig Gold – das kostet ${zhGold(V.preis)} Gold.`);
  if (V.art === 'mtor') return zbkMach('Tor', () => zuTorBauen(V.mx, V.my, V.b) === true, true);
  if (V.art === 'turm') return zbkMach('Turm', () => (zuTurmBauen(V.x, V.y, +V.id[4], V.rot) === true ? true : false), true);
  let ok = false;
  if (V.art === 'haus') {
    ok = zbkMach('Mainbase', (Z) => {
      Z.hs = V.hs.slice();
      Z.hausHp = 100;
      zaHausNeu(Z);
    });
    if (ok) {
      if (ZBK.stk === 'haus') ZBK.stk = '';
      zbkTon('amboss', 0.32);
      if (typeof ui !== 'undefined' && ui.banner && !ZBK.hilfe) ui.banner('Deine Mainbase entsteht', 'Antippen und verbessern – mit jeder Stufe wird sie schöner');
    }
  } else if (V.art === 'beet') {
    ok = zbkMach('Beet', (Z) => {
      let i = 0;
      while (i < ZH.beete.n && zhBeetDa(i, Z.plus)) i++;
      const N = zgBeetNaechstes(zgBeetZahl(Z.plus));
      if (i >= ZH.beete.n || !N) return zbkMeld('Mehr Beete gibt es nicht.');
      if (zhGs(Z) < N.gs) return zbkMeld(`Das nächste Beet gibt es ab Gartenstufe ${N.gs}.`);
      Z.lage = Object.assign({}, Z.lage, { ['b' + i]: [V.x, V.y] });
      Z.plus = (Z.plus || 0) | (1 << i);
      Z.bl = V.rot ? (Z.bl | 0) | (1 << i) : (Z.bl | 0) & ~(1 << i);
      if (!Array.isArray(Z.beet)) Z.beet = [];
      Z.beet[i] = null;
    });
    if (ok) zbkTon('block');
  } else {
    ok = zbkMach(V.S.name, (Z) => {
      const E = zbkEintrag(V.id);
      if (!E || E.zu) return zbkMeld(E ? `${E.name}: ${E.zu}.` : 'Das gibt es noch nicht.');
      if (E.n >= E.max || Z.bau.length >= ZG.maxBau) return zbkMeld(E.n >= E.max ? `Mehr als ${E.max} gehen nicht (${E.name}).` : `Mehr als ${ZG.maxBau} Stücke gehen nicht.`);
      Z.bau = Z.bau.concat([V.rot ? [V.id, V.x, V.y, V.rot] : [V.id, V.x, V.y]]);
      if (V.id === 'goldmine') zaMineNeu(Z);
      if (V.id === 'hof') zaHofNeu(Z);
    });
    if (ok) zbkTon(V.art === 'moebel' ? 'schwung_leicht' : 'block');
  }
  if (!ok) return false;
  zbkFunken(V.x, V.y, V.w, V.h);
  // voll? dann nichts mehr in der Hand
  const E = ZBK.stk && zbkEintrag(ZBK.stk);
  if (E && (E.zu || zbkVoll(E))) ZBK.stk = '';
  return true;
}

// === Versetzen, drehen, Haus ändern ========================================================================================
// Tor versetzen: Mauerstücke am neuen Platz wechseln an den alten, wenn das Tor dort in einer Mauer stand – die Mauer bleibt so
// geschlossen, wenn man es an ihr entlangschiebt. Was übrig ist, wird zur Hälfte erstattet
function zbkTorVersetzen(Z, p, T, V) {
  const e = T.e;
  const gleich = (a, b) => a[0] === b[0] && a[1] === b[1];
  const weg = V.weg.slice();
  const neu = [V.mx, V.my, 1, zuH(e[3]) === null ? 100 : e[3], V.b];
  const drauf = new Set(zuKacheln(neu).map(([x, y]) => x + ',' + y));
  const rest = Z.mauer.filter((q) => !gleich(q, e) && !weg.some((w) => gleich(w, q)));
  const steht = new Set([...drauf, ...[...rest.flatMap(zuKacheln), ...(Z.turm || []).filter((q) => !zuIstWasser(q[2]))].map(([x, y]) => x + ',' + y)]);
  const alt = zuKacheln(e);
  const [dx, dy] = (zuTorB(e) || V.b) === 1 ? [1, 0] : [0, 1];
  const [a, z] = [alt[0], alt[alt.length - 1]];
  const vorn = steht.has(a[0] - dx + ',' + (a[1] - dy));
  if (vorn || steht.has(z[0] + dx + ',' + (z[1] + dy))) {
    for (const [x, y] of vorn ? alt : alt.slice().reverse()) {
      if (!drauf.has(x + ',' + y) && weg.length) rest.push([x, y].concat(weg.shift().slice(2)));
    }
  }
  for (const w of weg) p.gold += zuRueckgabe(Z, w, false);
  Z.mauer = rest.concat([neu]);
}
function zbkVersetze(V) {
  const T = V && V.T;
  if (!T) return false;
  if (V.x === T.x && V.y === T.y && (V.rot | 0) === (T.rot | 0)) return true;
  if (T.art === 'haus' && zaBaustelle(zbkZ())) return zbkMeld('Solange an der Mainbase gebaut wird, bleibt sie, wo sie ist.');
  if (!V.ok) return zbkMeld(`${ZBK_GRUND[V.grund] || 'Hier ist kein Platz'}. Es bleibt, wo es war.`);
  let neu = T.key;
  const ok = zbkMach(`${T.name} versetzt`, (Z, p) => {
    if (T.art === 'haus') {
      const dx = V.x - Z.hs[0];
      const dy = V.y - Z.hs[1];
      const mit = new Set(zbkImHaus(Z));
      Z.bau = Z.bau.map((e) => (mit.has(zgKey(e)) ? [e[0], e[1] + dx, e[2] + dy].concat(e.slice(3)) : e));
      Z.hs = [V.x, V.y].concat(Z.hs.slice(2));
    } else if (T.art === 'beet') {
      Z.lage = Object.assign({}, Z.lage, { [T.key]: [V.x, V.y] });
      Z.bl = V.rot ? (Z.bl | 0) | (1 << T.i) : (Z.bl | 0) & ~(1 << T.i);
    } else if (T.art === 'mtor') {
      zbkTorVersetzen(Z, p, T, V);
      neu = 'm|' + V.mx + '|' + V.my;
    } else if (T.art === 'mauer') {
      Z.mauer = Z.mauer.map((e) => (e[0] === T.x && e[1] === T.y ? [V.x, V.y].concat(e.slice(2)) : e));
      neu = 'm|' + V.x + '|' + V.y;
    } else if (T.art === 'turm') {
      Z.turm = Z.turm.map((e) => (e[0] === T.x && e[1] === T.y ? [V.x, V.y, zuMitDreh(e[2], V.rot)].concat(e.slice(3)) : e));
      zaZug(Z, T.x, T.y, V.x, V.y);
      neu = 't|' + V.x + '|' + V.y;
    } else {
      Z.bau = Z.bau.map((e) => (zgKey(e) === T.key ? (V.rot ? [e[0], V.x, V.y, V.rot] : [e[0], V.x, V.y]) : e));
      neu = 'p|' + T.id + '|' + V.x + '|' + V.y;
    }
  });
  if (!ok) return false;
  zbkFunken(V.x, V.y, V.w, V.h);
  zbkTon('block', 0.26);
  ZBK.sel = '';
  zbkWaehle(neu);
  return true;
}
// Drehen (seit 16.66 fast alles, zuhause-drehen.js): Was in der Hand ist, dreht sich am Zeiger, was schon steht, an seinem Platz –
// passt es dort gedreht nicht, einen Schritt daneben
function zbkDrehe() {
  // beim Setzen: das Stück in der Hand
  if (ZBK.wz === 'bauen') {
    if (!ZBK.stk) return zbkMeld('Wähle erst ein Stück.');
    if (zqSeiten(ZBK.stk) < 2) return zbkMeld(zqNein({ art: ZBK.stk, id: ZBK.stk, S: zgSt(ZBK.stk), name: (zbkEintrag(ZBK.stk) || {}).name || 'Das' }));
    ZBK.rot = (ZBK.rot + 1) & 3;
    zbkZiehAktuell();
    zbkNeu();
    return true;
  }
  if (ZBK.g && ZBK.g.art === 'griff' && ZBK.g.zieht) {
    if (zqSeiten(ZBK.g.T.id) < 2) return zbkMeld(zqNein(Object.assign({}, ZBK.g.T, { key: '' })));
    ZBK.g.rot = (ZBK.g.rot + 1) & 3;
    zbkZiehAktuell();
    zbkNeu();
    return true;
  }
  const Z = zbkZ();
  const T = zbkTeil(Z, ZBK.sel);
  if (!zqDrehbar(T)) return zbkMeld(zqNein(T));
  // die Mainbase schaut immer nach vorn, bei ihr wandert die Tür
  if (T.art === 'haus') {
    for (const t of zqTuerWeiter()) {
      if (!zbkHausAendern(7, t)) continue;
      ZBK.meld = null;
      return true;
    }
    return false;
  }
  if (T.art === 'mtor') {
    const b = zuTorB(T.e) === 1 ? 2 : 1;
    const C = zbkBelegt(Z, new Set([T.key]));
    for (const m of [0, 1, -1]) {
      const x = T.e[0] + (b === 1 ? m : 0);
      const y = T.e[1] + (b === 2 ? m : 0);
      const Q = zbkTorPruef(Z, x, y, b, null, C);
      if (Q.ok) return zbkVersetze(zbkTorV(Q, x, y, b, T));
    }
    return zbkMeld('Zum Drehen ist hier zu wenig Platz.');
  }
  const rot = (T.rot + 1) % zqSeiten(T.id);
  if (T.art === 'turm') return zbkVersetze({ ok: true, T, x: T.x, y: T.y, w: 1, h: 1, rot });
  const [w, h] = T.art === 'beet' ? zhBeetMass(rot) : zgMass(T.S, rot);
  // um die Mitte drehen; passt es dort nicht, einen Schritt daneben
  const q = T.art === 'moebel' ? 0.5 : 1;
  // (hin wird abgerundet, zurück auf: so steht es nach vier Vierteldrehungen wieder genau an seinem Platz)
  const rund = rot & 1 ? Math.floor : Math.ceil;
  const x0 = rund((T.x + (T.w - w) / 2) / q) * q;
  const y0 = rund((T.y + (T.h - h) / 2) / q) * q;
  for (const [dx, dy] of [[0, 0], [-q, 0], [q, 0], [0, -q], [0, q], [T.x - x0, T.y - y0]]) {
    const V = Object.assign(zbkStueckPruef(Z, T.id, x0 + dx, y0 + dy, rot, new Set([T.key])), { T, x: x0 + dx, y: y0 + dy, w, h, rot });
    if (V.ok) return zbkVersetze(V);
  }
  return zbkMeld('Zum Drehen ist hier zu wenig Platz.');
}
// i: Stelle in hs (4 Baustoff, 5 Dach, 6 Dachfarbe, 7 Tür, 8 Wandfarbe); ohne Haus ändert es die Vorlage
function zbkHausAendern(i, v) {
  const Z = zbkZ();
  if (!Z.hs) {
    zbkPlan()[i - 2] = v;
    zbkNeu();
    return true;
  }
  if (Z.hs[i] === v) return true;
  const hs = Z.hs.slice();
  hs[i] = v;
  if (i === 7) {
    if (zaBaustelle(Z)) return zbkMeld('Solange an der Mainbase gebaut wird, bleibt die Tür, wo sie ist.');
    const ohne = new Set(['haus', ...zbkImHaus(Z)]);
    if (!zbkHausPruef(Z, hs, ohne).ok) return zbkMeld('Vor der neuen Tür ist kein Platz.');
  }
  const ok = zbkMach('Mainbase geändert', (q) => { q.hs = hs; });
  if (ok) {
    zbkFunken(hs[0], hs[1], hs[2], hs[3]);
    zbkTon('block', 0.24);
  }
  return ok;
}
// === Abreißen ==============================================================================================================
// Was käme zurück? { n, gold, boden }
function zbkAbrissWert(keys) {
  const Z = zbkZ();
  const K = zbkOhne(Z, keys);
  let gold = Math.round((zgWert(Z) - zgWert(K)) / 2) + zaAbrissPlus(Z, keys);
  let n = 0;
  let boden = 0;
  for (const k of keys) {
    if (k.slice(0, 2) === 'f|') { boden++; continue; }
    n++;
    const [a, x, y] = k.split('|');
    if (a === 'm') {
      const e = (Z.mauer || []).find((q) => q[0] === +x && q[1] === +y);
      if (e) gold += zuRueckgabe(Z, e, false);
    } else if (a === 't') {
      const e = (Z.turm || []).find((q) => q[0] === +x && q[1] === +y);
      if (e) gold += zuRueckgabe(Z, e, true);
    }
  }
  return { n, boden, gold };
}
// Spielstand ohne diese Stücke (nur Land und Bauten; Mauern und Türme macht zuAbreissen)
function zbkOhne(Z, keys) {
  const K = { land: Z.land, bd: Z.bd, hs: Z.hs, bau: Z.bau, lage: Z.lage, plus: Z.plus, bl: Z.bl, mbG: Z.mbG, gm: Z.gm, hof: Z.hof };
  const haus = keys.has('haus');
  if (haus) K.hs = null;
  K.bau = (Z.bau || []).filter((e) => {
    const S = zgSt(e[0]);
    return S.fest || !(keys.has(zgKey(e)) || (haus && S.art === 'furn'));
  });
  for (const k of keys) if (/^b\d+$/.test(k)) K.plus &= ~(1 << +k.slice(1));
  K.bl = (K.bl | 0) & K.plus;
  let M = null;
  for (const k of keys) {
    if (k.slice(0, 2) !== 'f|') continue;
    M = M || zgBdLesen(Z.bd);
    M.delete(k.slice(2).replace('|', ','));
  }
  if (M) K.bd = zgBdSchreiben(M);
  return K;
}
function zbkAbreissen(keys) {
  keys = new Set(keys);
  if (!keys.size) return zbkMeld('Tippe an, was weg soll.');
  const Z0 = zbkZ();
  const teile = zbkTeile(Z0).filter((T) => keys.has(T.key));
  if (teile.length === 1 && teile[0].S && teile[0].S.fest && keys.size === 1) return zbkMeld('Der Ausgang bleibt – versetzen kannst du ihn.');
  const W = zbkAbrissWert(keys);
  const name = teile.length === 1 && !W.boden ? teile[0].name : 'Abreißen';
  const ok = zbkMach(name, (Z, p) => {
    const wehr = [...keys].filter((k) => k[1] === '|' && (k[0] === 'm' || k[0] === 't')).map((k) => k.slice(2).split('|').map(Number));
    if (wehr.length) zuAbreissen(wehr);
    const K = zbkOhne(Z, keys);
    const vor = zgWert(Z);
    for (const k of keys) {
      if (!/^b\d+$/.test(k)) continue;
      const i = +k.slice(1);
      const b = Z.beet && Z.beet[i];
      // was dort wuchs, kommt als Samen zurück
      if (b && ZH.saatBy[b.c]) {
        if (!Z.samen || typeof Z.samen !== 'object') Z.samen = {};
        Z.samen[b.c] = (Number.isInteger(Z.samen[b.c]) ? Z.samen[b.c] : 0) + 1;
      }
      if (Z.beet) Z.beet[i] = null;
      Z.lage = Object.assign({}, Z.lage);
      delete Z.lage[k];
    }
    Z.bd = K.bd;
    Z.hs = K.hs;
    Z.bau = K.bau;
    Z.plus = K.plus;
    Z.bl = K.bl;
    p.gold += Math.round((vor - zgWert(Z)) / 2);
    zaAbgerissen(p, Z);
  }, true);
  if (!ok) return false;
  const jede = Math.max(1, Math.ceil(teile.length / 16));
  teile.forEach((T, i) => { if (i % jede === 0) zbkFunken(T.x, T.y, T.w, T.h, ['#8e8270', '#6a5a48', '#c8b896']); });
  zbkTon('stein_bruch', 0.3);
  ZBK.weg.clear();
  if (keys.has(ZBK.sel)) zbkWaehle('');
  zbkMeld(`${W.n + W.boden === 1 ? 'Abgerissen' : `${W.n ? `${W.n} ${W.n === 1 ? 'Stück' : 'Stücke'}` : ''}${W.n && W.boden ? ' und ' : ''}${W.boden ? `${W.boden} Kacheln Boden` : ''} abgerissen`}${W.gold ? ` · ${zhGold(W.gold)} Gold zurück` : ''}`, 'gut');
  zbkNeu();
  return true;
}
// Rahmen des Abriss-Werkzeugs: alles darin
function zbkRahmenKeys(x0, y0, x1, y1) {
  const Z = zbkZ();
  const xa = Math.min(x0, x1);
  const xb = Math.max(x0, x1) + 1;
  const ya = Math.min(y0, y1);
  const yb = Math.max(y0, y1) + 1;
  const out = new Set();
  if (ZBK.wegArt === 'boden') {
    for (const k of zgBdLesen(Z.bd).keys()) {
      const [x, y] = k.split(',').map(Number);
      if (x >= xa && x < xb && y >= ya && y < yb) out.add('f|' + x + '|' + y);
    }
    return out;
  }
  for (const T of zbkAlle(Z)) {
    if (T.S && T.S.fest) continue;
    if (T.art === 'moebel' && !ZBK.innen) continue;
    if (T.art === 'haus') {
      // das Haus nur, wenn der Rahmen es ganz umschließt
      if (!ZBK.innen && T.x >= xa && T.y >= ya && T.x + T.w <= xb && T.y + T.h <= yb) out.add('haus');
      continue;
    }
    if (T.x < xb && xa < T.x + T.w && T.y < yb && ya < T.y + T.h) out.add(T.key);
  }
  return out;
}

// === Land dazukaufen =======================================================================================================
// Streifen, der bei einem Kauf dazukommt: [x, y, w, h] ab der Mitte
function zbkStreifen(land, i) {
  const [W, N, O, S] = land;
  const n = ZH.landSchritt;
  return i === 0 ? [-W - n, -N, n, N + S] : i === 1 ? [-W, -N - n, W + O, n] : i === 2 ? [O, -N, n, N + S] : [-W, S, W + O, n];
}
function zbkLandWahl(i) {
  const Z = zbkZ();
  if (!zgLandGeht(Z.land, i)) return zbkMeld(`Im ${ZG.seiten[i][0]} geht es nicht weiter.`);
  ZBK.land = ZBK.land === i ? -1 : i;
  if (ZBK.land >= 0) {
    const [x, y, w, h] = zbkStreifen(Z.land, i);
    const R = zhRect(ZBK.s);
    // nur so weit schwenken, dass der Streifen im Bild ist
    const cx = i === 0 || i === 2 ? x + w / 2 : ZBK.cam.x / TILE - R.cx;
    const cy = i === 1 || i === 3 ? y + h / 2 : ZBK.cam.y / TILE - R.cy - 1.2;
    zbkZeige(cx + (i === 0 ? 7 : i === 2 ? -7 : 0), cy + (i === 1 ? 5 : i === 3 ? -5 : 0), 0);
  }
  zbkNeu();
  return true;
}
function zbkLandKaufen() {
  const i = ZBK.land;
  const p = game.player;
  const Z = zbkZ();
  if (i < 0 || !zgLandGeht(Z.land, i)) return zbkMeld('Wähle erst eine Seite.');
  const preis = zgLandPreis(Z.land);
  if (p.gold < preis) return zbkMeld(`Zu wenig Gold – dieser Streifen kostet ${zhGold(preis)} Gold.`);
  p.gold -= preis;
  Z.land = Z.land.slice();
  Z.land[i] += ZH.landSchritt;
  ZBK.undo = [];
  ZBK.land = -1;
  zbkNachBau();
  if (typeof ui !== 'undefined' && ui.banner) ui.banner('Mehr Land', `${Z.land[0] + Z.land[2]} × ${Z.land[1] + Z.land[3]} Felder gehören jetzt dir`);
  zbkTon('stufe', 0.35);
  return true;
}

// === Gesten ================================================================================================================
// Bildschirm → Kacheln ab der Mitte des Grundstücks (mit Bruchteil)
function zbkWelt(cx, cy) {
  const w = typeof screenToWorld === 'function' ? screenToWorld(cx, cy) : null;
  if (!w || !isFinite(w.x) || !isFinite(w.y)) return null;
  const R = zhRect(ZBK.s);
  return { fx: w.x / TILE - R.cx, fy: w.y / TILE - R.cy };
}
function zbkSchwenk(ax, ay, bx, by) {
  const a = screenToWorld(ax, ay);
  const b = screenToWorld(bx, by);
  if (!a || !b || !isFinite(a.x + a.y + b.x + b.y)) return;
  // am oberen Bildrand zieht es sonst zu schnell (die Ferne ist gestaucht)
  const m = 30 * TILE;
  zbkSchieb(Math.max(-m, Math.min(m, a.x - b.x)), Math.max(-m, Math.min(m, a.y - b.y)));
}
function zbkSchieb(dx, dy) {
  if (!ZBK.cam) return;
  ZBK.gleit = null;
  Object.assign(ZBK.cam, zbkGrenze(ZBK.cam.x + dx, ZBK.cam.y + dy));
}
// Die Kamera darf bis knapp über den Rand des Landes. Seit 16.58.1 bleibt sie weit herausgezoomt näher an der Mitte, damit
// man in den Ecken nicht hinter den Wald sieht (0,33 / 0,4 / 0,27: aus dem Abstand der Kamera die halbe Breite des oberen
// Bildrands, mal Seitenverhältnis, und der Weg zum oberen und unteren Bildrand)
function zbkGrenze(x, y, zoom = V3.zoomMul) {
  const L = zbkZ().land;
  const R = zhRect(ZBK.s);
  const D = zbkDrei() ? v3FixDist() * (zoom || 1) : 0;
  const bis = (land, wald) => Math.min(land, Math.max(0, wald));
  const s = ZBK_WALD.seite - 0.33 * D * renderer.w / renderer.h;
  return {
    x: Math.max(R.cx - bis(L[0] + 3, s), Math.min(R.cx + bis(L[2] + 3, s), x / TILE)) * TILE,
    y: Math.max(R.cy - bis(L[1] + 2, ZBK_WALD.hinten - 0.4 * D), Math.min(R.cy + bis(L[3] + 4, ZBK_WALD.vorn - 0.27 * D), y / TILE)) * TILE
  };
}
// beginnt eine Linie schräg neben dem Ende einer bestehenden, rastet sie dort an (Finger treffen selten genau)
function zbkFang(x, y, id) {
  const Z = zbkZ();
  let gleich;
  if (id === 'mauer') {
    const M = new Set([...(Z.mauer || []).flatMap(zuKacheln), ...(Z.turm || []).filter((e) => !zuIstWasser(e[2]))].map((e) => e[0] + ',' + e[1]));
    gleich = (a, b) => M.has(a + ',' + b);
  } else {
    const t = id.slice(6);
    if (t === '-') return [x, y];
    const M = zgBdLesen(Z.bd);
    gleich = (a, b) => M.get(a + ',' + b) === t;
  }
  const an = (a, b) => gleich(a + 1, b) || gleich(a - 1, b) || gleich(a, b + 1) || gleich(a, b - 1);
  if (gleich(x, y) || an(x, y)) return [x, y];
  for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    if (!gleich(x + dx, y + dy)) continue;
    // schräg daneben: die freie Kachel in Verlängerung der Linie
    const laengs = gleich(x + 2 * dx, y + dy);
    return laengs ? [x, y + dy] : [x + dx, y];
  }
  return [x, y];
}
function zbkBeginn(cx, cy, touch, id) {
  const q = zbkWelt(cx, cy);
  if (!q) return;
  const G = { id, touch, cx, cy, cx0: cx, cy0: cy, art: 'schwenk', bewegt: false, t0: performance.now() };
  ZBK.g = G;
  if (ZBK.wz === 'weg') {
    Object.assign(G, { art: 'rahmen', x0: Math.floor(q.fx), y0: Math.floor(q.fy), x1: Math.floor(q.fx), y1: Math.floor(q.fy), fx: q.fx, fy: q.fy });
    zbkNeu();
    return;
  }
  if (ZBK.wz === 'hand' || (ZBK.kat === 'haus' && !ZBK.stk)) {
    let T = zbkTreffer(q.fx, q.fy, touch);
    if (ZBK.wz !== 'hand' && T && T.art !== 'haus') T = null;
    // ein gewähltes Stück lässt sich auch greifen, wenn ein anderes davor steht
    const S = zbkTeil(zbkZ(), ZBK.sel);
    if (S && T !== S && q.fx > S.x - 0.4 && q.fx < S.x + S.w + 0.4 && q.fy > S.y - 0.4 && q.fy < S.y + S.h + 0.4) T = S;
    if (!T) return;
    // das Haus erst antippen, dann ziehen – sonst rutscht es beim Umsehen mit
    G.art = T.art === 'haus' && ZBK.wz === 'hand' && ZBK.sel !== 'haus' ? 'schwenk' : 'griff';
    G.T = T;
    G.gx = q.fx - (T.x + T.w / 2);
    G.gy = q.fy - (T.y + T.h / 2);
    G.rot = T.rot;
    if (G.art === 'griff') zbkWaehle(T.key);
    zbkNeu();
    return;
  }
  if (ZBK.kat === 'land') {
    G.land = true;
    return;
  }
  if (!ZBK.stk) return;
  const art = zbkZugArt(ZBK.stk);
  if (art) {
    let [x, y] = zbkAnsLand(zbkZ(), Math.floor(q.fx), Math.floor(q.fy), 2);
    if (touch && art !== 'baum' && zbkForm() !== 'flaeche') [x, y] = zbkFang(x, y, ZBK.stk);
    Object.assign(G, { art: 'zug', x0: x, y0: y, x1: x, y1: y, achse: 'x', frei: [[x, y]] });
  } else {
    G.art = 'setz';
    G.hoch = 0;
  }
  zbkZiehAktuell();
}
// Kleines Zittern zählt nicht (seit 16.59.2): Ruht der Finger genau zwischen zwei Feldern, sprang das Stück sonst hin und her
function zbkRuhig(q, G) {
  const H = ZBK.ruhe;
  if (H && H.G === G && Math.hypot(q.fx - H.fx, q.fy - H.fy) < 0.12) return Object.assign({}, q, { fx: H.fx, fy: H.fy });
  ZBK.ruhe = { G, fx: q.fx, fy: q.fy };
  return q;
}
// Vorschau zur laufenden Geste neu rechnen (nach jeder Bewegung, beim Drehen und wenn das Bild unter dem Finger wandert)
function zbkZiehAktuell() {
  const G = ZBK.g;
  if (!G) {
    // Maus ohne Drücken: das Stück folgt dem Zeiger
    const M = ZBK.maus;
    if (!M || ZBK.wz !== 'bauen' || !ZBK.stk) {
      if (ZBK.v) { ZBK.v = null; zbkNeu(); }
      return;
    }
    let q = zbkWelt(M.x, M.y);
    if (!q) return;
    q = zbkRuhig(q, null);
    const art = zbkZugArt(ZBK.stk);
    let V;
    if (art) {
      const [x, y] = zbkAnsLand(zbkZ(), Math.floor(q.fx), Math.floor(q.fy), 2);
      if (ZBK.v && ZBK.v.hov === x + ',' + y + ',' + ZBK.nr0) return;
      V = zbkZugVorschau(ZBK.stk, zbkFormKacheln(art === 'baum' || zbkForm() !== 'linie' ? 'flaeche' : 'linie', x, y, x, y, 'x', art === 'boden' ? ZBK.breit : 1, 1));
      V.hov = x + ',' + y + ',' + ZBK.nr0;
    } else V = zbkSetzVorschau(ZBK.stk, q.fx, q.fy, ZBK.rot, null);
    zbkVorschauSetzen(V);
    return;
  }
  const hoch = G.touch && (G.art === 'setz' || G.art === 'griff') ? G.hoch || 0 : 0;
  // Umstellen (zuhause-umstellen.js): losgelassen liegt das Stück fest an seiner Stelle
  let q = G.welt || zbkWelt(G.cx, G.cy - hoch);
  if (!q) return;
  if (!G.welt) q = zbkRuhig(q, G);
  if (G.art === 'setz') zbkVorschauSetzen(zbkSetzVorschau(ZBK.stk, q.fx, q.fy, ZBK.rot, null));
  else if (G.art === 'griff' && G.zieht) zbkVorschauSetzen(zbkSetzVorschau(G.T.id, q.fx - G.gx, q.fy - G.gy, G.rot, G.T));
  else if (G.art === 'zug') {
    const [x, y] = zbkAnsLand(zbkZ(), Math.floor(q.fx), Math.floor(q.fy), 6);
    const form = zbkForm();
    const art = zbkZugArt(ZBK.stk);
    if (form === 'einzeln') {
      G.x0 = x;
      G.y0 = y;
    }
    G.x1 = x;
    G.y1 = y;
    // Linie: rastet an der längeren Richtung ein; umgeschwenkt wird erst, wenn die andere deutlich länger ist
    const dx = Math.abs(q.fx - (G.x0 + 0.5));
    const dy = Math.abs(q.fy - (G.y0 + 0.5));
    if (G.achse === 'x' ? dy > dx * 1.25 + 0.35 : dx > dy * 1.25 + 0.35) G.achse = G.achse === 'x' ? 'y' : 'x';
    if (form === 'frei') {
      let [a, b] = G.frei[G.frei.length - 1];
      while ((a !== x || b !== y) && G.frei.length < 400) {
        if (Math.abs(x - a) >= Math.abs(y - b)) a += Math.sign(x - a);
        else b += Math.sign(y - b);
        G.frei.push([a, b]);
      }
    }
    const L = form === 'frei' ? zbkBreit(G.frei, art === 'boden' ? ZBK.breit : 1)
      : form === 'einzeln' ? [[x, y]] : zbkFormKacheln(form, G.x0, G.y0, x, y, G.achse, art === 'boden' ? ZBK.breit : 1, art === 'baum' ? 2 : 1);
    const V = zbkZugVorschau(ZBK.stk, L);
    if (form === 'linie') V.achse = [G.achse, G.x0, G.y0];
    zbkVorschauSetzen(V);
  } else if (G.art === 'rahmen') {
    const x = Math.floor(q.fx);
    const y = Math.floor(q.fy);
    if (G.x1 !== x || G.y1 !== y) {
      G.x1 = x;
      G.y1 = y;
      zbkNeu();
    }
  }
}
// freier Zug in Wegbreite
function zbkBreit(L, breit) {
  if (breit <= 1) return L;
  const von = -Math.floor((breit - 1) / 2);
  const out = [];
  for (const [x, y] of L) for (let j = 0; j < breit; j++) for (let i = 0; i < breit; i++) out.push([x + von + i, y + von + j]);
  return out;
}
function zbkVorschauSetzen(V) {
  const sig = V ? [V.art, V.id, V.x, V.y, V.rot, V.ok, V.teuer, V.preis, V.k.map((k) => k.join('.')).join('_'), V.achse ? V.achse.join() : ''].join('|') : '';
  if (ZBK.v && ZBK.vSig === sig) {
    V.hov && (ZBK.v.hov = V.hov);
    return;
  }
  ZBK.vSig = sig;
  ZBK.v = V;
  ZBK.vNr = (ZBK.vNr || 0) + 1;
}
// alles loslassen, ohne zu bauen
function zbkAbbruch() {
  const G = ZBK.g;
  ZBK.g = null;
  ZBK.v = null;
  ZBK.vSig = '';
  if (G && G.zieht && game.world) {
    game.world.zhVersteckt = '';
    zuAnwenden(ZBK.s);
    zh.showKey = '';
    zhShowUpdate();
  }
  zbkNeu();
  return true;
}
function zbkDown(e) {
  if (ZUM.an) return zumDown(e);
  if (!ZBK.an || !renderer || e.target !== renderer.canvas) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (zbkEigen() !== ZBK.s) return zhBauEnde();
  if (typeof MAPLOAD !== 'undefined' && MAPLOAD.on) return;
  const akt = document.activeElement;
  if (akt && akt.blur && akt !== document.body) akt.blur();
  try { renderer.canvas.setPointerCapture(e.pointerId); } catch (err) { /* Finger schon weg */ }
  ZBK.f.set(e.pointerId, { x: e.clientX, y: e.clientY });
  ZBK.gleit = null;
  if (e.pointerType === 'mouse') {
    if (ZBK.g) return;
    if (e.button !== 0) {
      ZBK.g = { id: e.pointerId, art: 'schwenk', cx: e.clientX, cy: e.clientY, cx0: e.clientX, cy0: e.clientY, bewegt: true, rechts: true };
      return;
    }
    ZBK.maus = { x: e.clientX, y: e.clientY };
    return zbkBeginn(e.clientX, e.clientY, false, e.pointerId);
  }
  ZBK.maus = null;
  if (ZBK.f.size === 2) {
    // der zweite Finger bricht das Bauen ab: ab jetzt verschieben und zoomen
    zbkAbbruch();
    const [a, b] = [...ZBK.f.values()];
    ZBK.g = { art: 'zwei', d0: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), z0: zbkDrei() ? V3.zoomMul || 1 : zoom2dMul(), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    return;
  }
  if (ZBK.f.size > 1 || ZBK.g) return;
  zbkBeginn(e.clientX, e.clientY, true, e.pointerId);
}
function zbkMove(e) {
  if (!ZBK.an) return;
  if (ZUM.an) return zumMove(e);
  const F = ZBK.f.get(e.pointerId);
  if (!F) {
    if (e.pointerType === 'mouse' && renderer) {
      ZBK.maus = e.target === renderer.canvas ? { x: e.clientX, y: e.clientY } : null;
      if (e.target === renderer.canvas) e.stopImmediatePropagation();
    }
    return;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  const px = F.x;
  const py = F.y;
  F.x = e.clientX;
  F.y = e.clientY;
  if (e.pointerType === 'mouse') ZBK.maus = { x: e.clientX, y: e.clientY };
  const G = ZBK.g;
  if (!G) return;
  if (G.art === 'zwei') {
    const [a, b] = [...ZBK.f.values()];
    if (!a || !b) return;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    zbkSchwenk(G.mx, G.my, mx, my);
    G.mx = mx;
    G.my = my;
    const d = Math.max(20, Math.hypot(a.x - b.x, a.y - b.y));
    if (zbkDrei()) v3SetZoom((G.z0 * G.d0) / d);
    else zoom2dSet((G.z0 * d) / G.d0);
    return;
  }
  if (e.pointerId !== G.id) return;
  G.cx = e.clientX;
  G.cy = e.clientY;
  const weit = Math.hypot(G.cx - G.cx0, G.cy - G.cy0);
  if (!G.bewegt && weit > (G.touch ? 9 : 4)) {
    G.bewegt = true;
    if (G.art === 'griff') {
      // ab jetzt hängt das Stück am Finger; an seinem Platz ist es so lange weg
      G.zieht = true;
      if (game.world) game.world.zhVersteckt = [G.T.key, ...(G.T.art === 'haus' ? zbkImHaus(zbkZ()) : [])].join('§');
      zuAnwenden(ZBK.s);
      zh.showKey = '';
      zhShowUpdate();
    }
    zbkNeu();
  }
  if (!G.bewegt) return;
  if (G.art === 'schwenk') {
    zbkSchwenk(px, py, G.cx, G.cy);
    return;
  }
  if (G.touch && (G.art === 'setz' || G.art === 'griff')) G.hoch = Math.min(ZBK_FINGER, Math.max(G.hoch || 0, (weit - 9) * 1.1));
  zbkZiehAktuell();
}
function zbkUp(e) {
  if (!ZBK.an) return;
  if (ZUM.an) return zumUp(e);
  if (!ZBK.f.has(e.pointerId)) return;
  ZBK.f.delete(e.pointerId);
  e.preventDefault();
  e.stopImmediatePropagation();
  const G = ZBK.g;
  if (!G) return;
  if (G.art === 'zwei') {
    // erst wenn beide Finger weg sind, wird wieder gebaut
    if (ZBK.f.size === 0) ZBK.g = null;
    else if (ZBK.f.size === 1) ZBK.g = { art: 'rest' };
    return;
  }
  if (G.art === 'rest') {
    if (ZBK.f.size === 0) ZBK.g = null;
    return;
  }
  if (e.pointerId !== G.id) return;
  if (e.type === 'pointercancel') return zbkAbbruch();
  if (G.art === 'zug' || G.art === 'setz') {
    const V = ZBK.v;
    ZBK.g = null;
    ZBK.v = null;
    ZBK.vSig = '';
    zbkNeu();
    if (G.art === 'zug') zbkBaueZug(V);
    else zbkBaueStueck(V);
    if (e.pointerType !== 'mouse') ZBK.maus = null;
    return;
  }
  if (G.art === 'griff') {
    const V = ZBK.v;
    const zieht = G.zieht;
    zbkAbbruch();
    if (zieht && V) zbkVersetze(V);
    return;
  }
  if (G.art === 'rahmen') {
    ZBK.g = null;
    if (G.bewegt && (G.x0 !== G.x1 || G.y0 !== G.y1)) {
      const K = zbkRahmenKeys(G.x0, G.y0, G.x1, G.y1);
      if (!K.size) zbkMeld(ZBK.wegArt === 'boden' ? 'In diesem Rahmen liegt kein gebauter Boden.' : 'In diesem Rahmen steht nichts.');
      for (const k of K) ZBK.weg.add(k);
    } else zbkWegTipp(G);
    zbkNeu();
    return;
  }
  // nur getippt?
  ZBK.g = null;
  if (G.bewegt || G.rechts) return zbkNeu();
  if (G.land) {
    const q = zbkWelt(G.cx, G.cy);
    const Z = zbkZ();
    if (!q) return;
    for (let i = 0; i < 4; i++) {
      if (!zgLandGeht(Z.land, i)) continue;
      const [x, y, w, h] = zbkStreifen(Z.land, i);
      if (q.fx >= x && q.fx <= x + w && q.fy >= y && q.fy <= y + h) return zbkLandWahl(i);
    }
    ZBK.land = -1;
  } else if (ZBK.wz === 'hand') zbkWaehle(G.T ? G.T.key : '');
  zbkNeu();
}
function zbkWegTipp(G) {
  const Z = zbkZ();
  if (ZBK.wegArt === 'boden') {
    const k = 'f|' + G.x0 + '|' + G.y0;
    if (!zgBdLesen(Z.bd).has(G.x0 + ',' + G.y0)) return zbkMeld('Hier liegt kein gebauter Boden.');
    if (ZBK.weg.has(k)) ZBK.weg.delete(k);
    else ZBK.weg.add(k);
    return true;
  }
  const T = zbkTreffer(G.fx, G.fy, G.touch);
  if (!T) return zbkMeld('Tippe an, was weg soll, oder zieh einen Rahmen darum.');
  if (T.S && T.S.fest) return zbkMeld('Der Ausgang bleibt – versetzen kannst du ihn.');
  if (ZBK.weg.has(T.key)) ZBK.weg.delete(T.key);
  else ZBK.weg.add(T.key);
  return true;
}
// Tasten: WASD und Pfeile schieben das Bild, R dreht, Entf reißt ab, Strg+Z nimmt zurück, Esc bricht ab oder beendet
function zbkTaste(e) {
  if (!ZBK.an || !game.running) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
  if (/^F\d+$/.test(e.key) || zbkFenster()) return;
  e.stopImmediatePropagation();
  if (ZUM.an) return e.ctrlKey || e.metaKey || e.altKey ? undefined : zumTaste(e);
  if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') {
    e.preventDefault();
    zbkRueckgaengig();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (typeof MOVE_KEYS !== 'undefined' && MOVE_KEYS[e.code]) {
    e.preventDefault();
    ZBK.tasten.add(e.code);
    return;
  }
  if (e.repeat) return;
  if (e.code === 'Escape') {
    if (ZBK.g) zbkAbbruch();
    else if (ZBK.weg.size) { ZBK.weg.clear(); zbkNeu(); } else if (ZBK.sel) zbkWaehle('');
    else if (ZBK.wz === 'bauen' && ZBK.stk && ZBK.stk !== 'haus') { ZBK.stk = ''; ZBK.v = null; zbkNeu(); } else zhBauEnde();
  } else if (e.code === 'KeyR') zbkDrehe();
  else if (e.code === 'Delete' || e.code === 'Backspace') {
    if (ZBK.weg.size) zbkAbreissen(ZBK.weg);
    else if (ZBK.sel) zbkAbreissen([ZBK.sel]);
  } else if (e.code === 'Enter' && ZBK.weg.size) zbkAbreissen(ZBK.weg);
  else if (e.key === '1') zbkWerkzeug('bauen');
  else if (e.key === '2') zbkWerkzeug('hand');
  else if (e.key === '3') zbkWerkzeug('weg');
}
if (typeof window !== 'undefined') {
  const mit = (fn) => (e) => { try { fn(e); } catch (err) { console.warn('Baukasten:', err); } };
  window.addEventListener('pointerdown', mit(zbkDown), true);
  window.addEventListener('pointermove', mit(zbkMove), true);
  window.addEventListener('pointerup', mit(zbkUp), true);
  window.addEventListener('pointercancel', mit(zbkUp), true);
  window.addEventListener('keydown', mit(zbkTaste), true);
  window.addEventListener('keyup', mit((e) => ZBK.tasten.delete(e.code)), true);
  window.addEventListener('blur', mit(() => {
    ZBK.tasten.clear();
    ZBK.f.clear();
    if (ZUM.an) zumFest();
    else if (ZBK.an && ZBK.g) zbkAbbruch();
  }));
}
// Beim Bauen läuft die Figur nicht, die Kamera schaut nie über die Schulter, und das Dach geht auf Wunsch ab
if (typeof moveVector === 'function') {
  const _zbkMoveVector = moveVector;
  // eslint-disable-next-line no-global-assign
  moveVector = function () { return ZBK.an ? { x: 0, y: 0 } : _zbkMoveVector.apply(this, arguments); };
}
if (typeof v3Shoulder === 'function') {
  const _zbkShoulder = v3Shoulder;
  // eslint-disable-next-line no-global-assign
  v3Shoulder = function () { return !ZBK.an && _zbkShoulder.apply(this, arguments); };
}
if (typeof houseAt === 'function') {
  const _zbkHouseAt = houseAt;
  // eslint-disable-next-line no-global-assign
  houseAt = function (x, y) {
    if (ZBK.an && game.player && x === game.player.x && y === game.player.y) return ZBK.innen ? zhHausRect(ZBK.s) : null;
    return _zbkHouseAt.apply(this, arguments);
  };
}

// steht ein Fenster oder eine Frage offen? (Tagesbelohnung, Handel, Einladung)
const zbkFenster = () => !!document.getElementById('ssDialog') || (typeof ui !== 'undefined' && !!ui.anyPanelOpen && ui.anyPanelOpen());

// Finger am Bildrand: Richtung [x, y], in die das Land wandern soll, sonst null. Nur, wenn er ein Stück dorthin gezogen
// wurde (wer am Rand ansetzt, soll in Ruhe bauen), und nie quer zu einer geraden Linie. Die Leiste unten ist beim Ziehen
// durchsichtig, deshalb zählt der Rand des Bildschirms und nicht ihre Oberkante.
function zbkAmRand(G) {
  if (!G || !G.bewegt || !['zug', 'setz', 'griff', 'rahmen'].includes(G.art)) return null;
  const k = (d) => Math.max(0, Math.min(1, (34 - d) / 34));
  const hin = 24;
  let x = (G.cx - G.cx0 > hin ? k(innerWidth - G.cx) : 0) - (G.cx0 - G.cx > hin ? k(G.cx) : 0);
  let y = (G.cy - G.cy0 > hin ? k(innerHeight - G.cy) : 0) - (G.cy0 - G.cy > hin ? k(G.cy - 14) : 0);
  if (G.art === 'zug' && zbkForm() === 'linie') {
    if (G.achse === 'x') y = 0;
    else x = 0;
  }
  return x || y ? [x, y] : null;
}

// === Jedes Bild ============================================================================================================
// vor dem Zeichnen: Kamera, Vorschau am Finger, Modelle · danach: Markierungen in 2D und die Schildchen
function zbkVorBild() {
  if (ZG.neu && !ZBK.an && zbkEigen() >= 0 && !zbkFenster() && !(typeof MAPLOAD !== 'undefined' && MAPLOAD.on) && !(typeof FULL3 !== 'undefined' && V3.on && FULL3.loading)) {
    // zum ersten Mal daheim: gleich bauen
    ZG.neu = false;
    if (zbkZ().tut !== 9) zhBauStart();
  }
  if (!ZBK.an) return;
  if (zbkEigen() !== ZBK.s) return zhBauEnde();
  const now = performance.now();
  const dt = Math.min(0.1, (now - (ZBK.t || now)) / 1000);
  ZBK.t = now;
  // Tasten schieben das Bild
  let kx = 0;
  let ky = 0;
  for (const c of ZBK.tasten) {
    const v = MOVE_KEYS[c];
    if (v) { kx += v[0]; ky += v[1]; }
  }
  const schnell = 17 * TILE * (zbkDrei() ? V3.zoomMul || 1 : 1);
  if (kx || ky) zbkSchieb(kx * schnell * dt, ky * schnell * dt);
  // am Bildrand wandert das Land unter dem Finger mit (kurz warten, dann langsam anlaufen)
  const G = ZBK.g;
  const rand = zbkAmRand(G);
  if (rand) {
    G.rand = (G.rand || 0) + dt;
    const v = 11 * TILE * (zbkDrei() ? (V3.zoomMul || 1) / 1.5 : 1) * Math.max(0, Math.min(1, (G.rand - 0.25) / 0.9)) * dt;
    if (v > 0) zbkSchieb(rand[0] * v, rand[1] * v);
  } else if (G) G.rand = 0;
  if (ZBK.gleit && !G) {
    const Q = Object.assign(ZBK.gleit, zbkGrenze(ZBK.gleit.x, ZBK.gleit.y, ZBK.gleit.zoom || undefined));
    const q = 1 - Math.exp(-dt * 7);
    ZBK.cam.x += (Q.x - ZBK.cam.x) * q;
    ZBK.cam.y += (Q.y - ZBK.cam.y) * q;
    if (Q.zoom && zbkDrei()) V3.zoomMul += (Q.zoom - V3.zoomMul) * q;
    if (Math.hypot(Q.x - ZBK.cam.x, Q.y - ZBK.cam.y) < 1.5) ZBK.gleit = null;
  }
  // beim Herauszoomen rückt das Bild von selbst wieder zur Mitte
  Object.assign(ZBK.cam, zbkGrenze(ZBK.cam.x, ZBK.cam.y));
  if (ZBK.nr0 !== ZBK.nr) {
    ZBK.nr0 = ZBK.nr;
    ZBK.vSig = '';
  }
  zbkZiehAktuell();
  zbvBild();
}
if (typeof render === 'function') {
  const _zbkRender = render;
  // eslint-disable-next-line no-global-assign
  render = function () {
    try { zbkVorBild(); } catch (err) { zbkFehler(err); }
    const r = _zbkRender.apply(this, arguments);
    if (ZBK.an) {
      try { zbvNachBild(); } catch (err) { zbkFehler(err); }
    }
    return r;
  };
}
function zbkFehler(err) {
  if (zbkFehler.n > 5) return;
  zbkFehler.n = (zbkFehler.n || 0) + 1;
  console.warn('Baukasten:', err);
}
// Die normale Anzeige daheim ist beim Bauen weg
if (typeof zhHud === 'function') {
  const _zbkHud = zhHud;
  // eslint-disable-next-line no-global-assign
  zhHud = function () {
    if (ZBK.an) {
      if (zh.el && !zh.el.hidden) zh.el.hidden = true;
      return;
    }
    return _zbkHud.apply(this, arguments);
  };
}

// === Anleitung beim ersten Betreten ========================================================================================
// Kurze Schritte; jeder ist erledigt, sobald das Gebaute da ist. Z.tut: Schritt, 9 = fertig oder übersprungen
const zbkHat = (id) => (Z) => (Z.bau || []).some((e) => e[0] === id);
const ZBK_HILFE = [
  { t: 'Setz zuerst deine Mainbase', x: () => `${zbkTipp()} auf die Wiese. Sie fängt als kleine Holzhütte an und wird mit jeder Stufe schöner.`, da: (Z) => !!Z.hs, geh: () => zbkGruppe('haus') },
  { t: 'Stell deine Goldmine auf', x: () => `${zbkTipp()} neben die Mainbase. Sie sammelt von selbst Gold, auch wenn du nicht spielst.`, da: zbkHat('goldmine'), geh: () => { zbkGruppe('res'); ZBK.stk = 'goldmine'; } },
  { t: 'Zieh einen Weg zur Tür', x: () => 'Vor der Haustür ansetzen und ziehen – die Linie bleibt von selbst gerade. Loslassen baut.', da: (Z) => !!Z.bd, geh: () => { zbkGruppe('boden'); ZBK.stk = 'boden:a'; ZBK.form = 'linie'; ZBK.breit = 2; zbkZurTuer(); } },
  { t: 'Setz dein erstes Beet', x: () => `${zbkTipp()} auf eine freie Stelle. Dort pflanzt du später Karotten, Obst und Kräuter.`, da: (Z) => !!Z.plus, geh: () => { zbkGruppe('res'); ZBK.stk = 'beet'; } },
  { t: 'Setz einen Wasserblock daneben', x: () => 'Ohne Wasser wächst nichts. Ein Block hält bis zu fünf Beete ringsum immer feucht.', da: zbkHat('wasserblock'), geh: () => { zbkGruppe('res'); ZBK.stk = 'wasserblock'; } },
  { t: 'Stell dein Bett auf', x: () => 'Das Dach ist jetzt offen. Im Bett ruhst du dich aus; mit jeder Stufe der Mainbase passt mehr hinein.', da: (Z) => (Z.bau || []).some((e) => zgSt(e[0]) && zgSt(e[0]).art === 'furn'), geh: () => { zbkGruppe('moebel'); ZBK.stk = 'bett'; } },
  { t: 'Der Rest gehört dir', x: () => `Mauern, Türme, Bäume, mehr Land: alles ${zhhKlein() ? 'liegt im Laden' : 'steht unten in der Leiste'}. Nach „Fertig“ tippst du an, was du verbessern willst.`, da: () => false, geh: () => zbkGruppe('res') }
];
// die Haustür ins obere Drittel holen, davor ist Platz für den Weg
function zbkZurTuer() {
  const hs = zbkZ().hs;
  if (hs) zbkZeige(hs[0] + zgHausTuer(hs) + 1, hs[1] + hs[3] + 1.6, 0);
}
const zbkTipp = () => (input.touchUi ? 'Tippe' : 'Klicke');
function zbkHilfe(n) {
  const Z = zbkZ();
  if (n > 1) ZBK.gruss = null;
  if (n > ZBK_HILFE.length) {
    Z.tut = 9;
    ZBK.hilfe = 0;
    zbkNeu();
    return;
  }
  Z.tut = n;
  ZBK.hilfe = n;
  ZBK_HILFE[n - 1].geh();
  // schon da (nach einer Pause weitergebaut)? gleich zum nächsten Schritt
  if (ZBK_HILFE[n - 1].da(Z)) zbkHilfe(n + 1);
  zbkNeu();
}
function zbkHilfePruef() {
  if (!ZBK.hilfe) return;
  if (ZBK_HILFE[ZBK.hilfe - 1].da(zbkZ())) {
    zbkTon('stufe', 0.22);
    zbkHilfe(ZBK.hilfe + 1);
  }
}
