'use strict';
// Kleine Drachen in 3D (seit 16.87): Feuerdrache, Drachenbrut, Kristallwyrm, Sonnenwyrm und ihre Verwandten aus den
// Instanzen. Bis 16.86 standen sie auf dem Leib eines Wolfs mit angesetzten Flügeln, die angelegt wie ein zerknülltes
// Tuch aussahen. Jetzt sind sie echte Verwandte der Großdrachen (drei-grossdrache.js): derselbe Leib mit Muskeln,
// Bauchplatten, Kiefer und gewölbten Flughäuten, aber in eigenen Maßen (gdrWuchs3) – der Schlüpfling mit großem Kopf,
// rundem Bauch und Stummelflügeln, der Jungdrache halbstark, der Wyrm lang und schlank wie eine Eidechse.
// Bewegung aus drei-grossdrache-gang.js, dazu hier: Tiefflug hinter einem fernen Ziel her, Feuerspeien, der Sprung und
// die Hopser der Brut, eigene Ruhegesten (kratzen, putzen, niesen) und der Kragen des Sonnenwyrms.

// --- Wuchs (Maße gegenüber dem Großdrachen, siehe gdrWuchs3) ------------------------------------------------------
// angelegte Schwinge: schmale Leiber tragen sie tiefer und dichter als der Großdrache (Finger wie dort, siehe gdrMass3)
const DRA_FALTEN3 = { arm: [0.18, 0.41, -0.89], unter: [0.11, -0.14, 0.98], m1: [[0.03, -0.33, -0.94], [0, -0.16, -0.99], [-0.03, -0.01, -1], [-0.07, 0.1, -0.99]] };
const DRA_WUCHS3 = {
  brut: { id: 'brut', rumpf: [0.76, 1.08, 1.04], brust: [0.8, 1.02, 0.98], hals: [0.5, 0.94, 1.3, 1.05], kopf: [1.5, 0.96], rute: [0.6, 1, 1.15], vorn: [0.78, 1.2], hinten: [1.15], fuss: 1.35, fluegel: [0.5, 0.85, 0.44] },
  jung: { id: 'jung', rumpf: [0.88, 0.96, 0.96], hals: [0.86, 0.95, 1.05], kopf: [1.24, 1.12], rute: [0.82, 0.95, 1], vorn: [0.92, 1.05], hinten: [1.02], fuss: 1.15, fluegel: [0.84, 1, 0.84] },
  wyrm: { id: 'wyrm', rumpf: [1.02, 0.82, 0.84], hals: [1.2, 0.8, 0.88], kopf: [1.02, 1.08], rute: [1.12, 0.84, 0.9], vorn: [0.95, 0.86], hinten: [0.84], fuss: 1, fluegel: [0.92, 0.9, 0.94] }
};

DRA_WUCHS3.jung.falten = DRA_WUCHS3.wyrm.falten = DRA_FALTEN3;
// Stummelflügel: kurze Finger, dafür viel Haut – der Fächer hängt tiefer, damit sie sich nicht einrollt
DRA_WUCHS3.brut.falten = { arm: [0.22, 0.4, -0.89], unter: [0.11, -0.14, 0.98], m1: [[0.03, -0.4, -0.92], [0, -0.26, -0.96], [-0.02, -0.14, -0.99], [-0.05, -0.05, -1]], m2: [[0, -0.42, -0.91], [0, -0.36, -0.93], [0, -0.3, -0.95], [0, -0.26, -0.96]], nq: [[0.95, 0.3, 0], [0.9, 0.44, 0], [0.75, 0.66, 0], [0.3, 0.95, 0]] };

// --- Eierschale (Schlüpflinge) ------------------------------------------------------------------------------------
// Kuppe mit gezacktem Bruchrand, außen gesprenkelt, innen hell; r Halbmesser, F {schale, fleck, innen, glut}
function draSchale3(Q, F) {
  const { K, fern } = Q, nu = fern ? 10 : 20, nv = fern ? 2 : 4, key = 'dra:schale:' + F.schale + F.fleck + nu;
  const geo = geo3(key, () => {
    const pos = [], col = [], idx = [], c = new THREE.Color(), a = new THREE.Color(F.schale), b = new THREE.Color(F.fleck), inn = new THREE.Color(F.innen), gl = F.glut ? new THREE.Color(F.glut) : null;
    for (let s = 0; s < 2; s++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const w = (i / nu) * Math.PI * 2, zack = (i % 2 ? 0.2 : -0.12) + 0.16 * Math.sin(w * 2 + 1) + 0.08 * Math.sin(w * 5), t = (j / nv) * (1.28 + zack * (j / nv)), r = s ? 0.92 : 1;
      const x = Math.sin(t) * Math.cos(w) * r, y = Math.cos(t) * 1.22 * r, z = Math.sin(t) * Math.sin(w) * r;
      pos.push(x, y, z);
      const f = bwStufe(0.52, 0.66, gdrRausch3(x * 3.1 + 7, y * 3.1, z * 3.1));
      if (s) c.copy(inn).multiplyScalar(0.75 + 0.25 * (j / nv)); else { c.copy(a).lerp(b, f * 0.85); c.multiplyScalar(0.86 + 0.14 * y); if (gl) c.lerp(gl, 0.9 * bwStufe(0.8, 1, j / nv) * (i % 2 ? 0.3 : 0.8)); }
      col.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
    }
    const n = (nu + 1) * (nv + 1), id = (s, j, i) => s * n + j * (nu + 1) + i;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      idx.push(id(0, j, i), id(0, j, i + 1), id(0, j + 1, i), id(0, j, i + 1), id(0, j + 1, i + 1), id(0, j + 1, i));
      idx.push(id(1, j, i), id(1, j + 1, i), id(1, j, i + 1), id(1, j, i + 1), id(1, j + 1, i), id(1, j + 1, i + 1));
    }
    for (let i = 0; i < nu; i++) idx.push(id(0, nv, i), id(0, nv, i + 1), id(1, nv, i), id(0, nv, i + 1), id(1, nv, i + 1), id(1, nv, i));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
  K(geo, null, { bone: GDR.head, p: [0.02, 0.125, -0.07], s: [0.2, 0.19, 0.21], r: [-0.3, 0.5, -0.14], mat: 'face', haut: 0, ao: 0, shine: 0.35, noShadow: true });
}

// --- Kragen (Sonnenwyrm) ----------------------------------------------------------------------------------------------
// Hautfächer mit Strahlen hinter dem Kiefer wie bei einer Kragenechse: in Ruhe am Hals zusammengelegt, beim Drohen und
// Speien rundum aufgestellt. Vier Knochen (oben/unten, links/rechts), dazwischen geht die Haut weich über.
const DRA_KRAGEN3 = 7; // Zahl der Stützstrahlen
function draKragen3(Q) {
  const { b, A, W, rig, V, fern, res } = Q, KM = W.KM, n = DRA_KRAGEN3, nu = fern ? 6 : 18, nv = fern ? 2 : 5;
  const ork = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(KM);
  const kn = [];
  for (const sx of BS_SIDES3) for (const h of [1, -1]) { kn.push(rig.length); const p = ork(sx * 0.13, h * 0.08 - 0.03, -0.1); rig.push({ pos: [p.x, p.y, p.z], parent: GDR.head }); }
  res.kragen = kn;
  const c = new THREE.Color(), innen = new THREE.Color(V.kragenI), rand = new THREE.Color(V.kragenR), saum = new THREE.Color(V.memEdge), dunkel = new THREE.Color(V.scaleD);
  for (const sx of BS_SIDES3) {
    const s = sx > 0 ? 0 : 2;
    // u 0 (Nacken) … 1 (Kehle), v 0 (Wurzel) … 1 (Rand); in Ruhe zeigen die Strahlen am Hals entlang nach hinten
    const pt = (u, v) => {
      const w = 1.35 - 2.55 * u, str = Math.abs(Math.sin(u * (n - 1) * Math.PI)), r = 0.145 + 0.035 * v, l = (0.6 - 0.14 * Math.abs(u - 0.42)) * (1 - 0.13 * str * v);
      return ork(sx * (Math.cos(w) * r + 0.02 * v), Math.sin(w) * r * 0.95 - 0.045 - 0.1 * v * u, -0.1 - l * v);
    };
    const gew = (u) => { const o = 1 - bwStufe(0.25, 0.75, u); return [[kn[s], o], [kn[s + 1], 1 - o]]; };
    const pos = [], col = [], si = [], sw = [], idx = [];
    for (let t = 0; t < 2; t++) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv, p = pt(u, v), str = Math.abs(Math.sin(u * (n - 1) * Math.PI));
      pos.push(p.x + (t ? 0 : sx * 0.006), p.y, p.z);
      c.copy(innen).lerp(rand, bwStufe(0.25, 0.8, v)).lerp(saum, 0.8 * bwStufe(0.88, 1, v)).lerp(dunkel, 0.3 * (1 - str) + 0.5 * bwStufe(0.6, 0.74, gdrRausch3(u * 9, v * 4, 3)) * bwStufe(0.15, 0.4, v) * (1 - v));
      if (t) c.multiplyScalar(0.72);
      col.push(c.r, c.g, c.b);
      aelPushW3(si, sw, gew(u));
    }
    const m = (nu + 1) * (nv + 1);
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = i * (nv + 1) + j, d = a + 1, e = a + nv + 1, f = e + 1, vorn = sx > 0 ? [a, e, d, d, e, f] : [a, d, e, d, f, e];
      idx.push(...vorn, ...[vorn[0], vorn[2], vorn[1], vorn[3], vorn[5], vorn[4]].map((k) => k + m));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    A(g, null, { mat: 'face', haut: 0, ao: 0, shine: 0.3, noShadow: true });
    // Knochenstrahlen mit kleiner Spitze
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), P = [0, 0.5, 1.07].map((v) => pt(u, v));
      bkoZug3(A, 'dra:strahl' + sx + k, P.map((p) => [p.x + sx * 0.004, p.y, p.z]), [0.015, 0.011, 0.003], 5, 5, { col: (v) => (v > 0.8 ? V.hornTip : V.wingTop), gew: () => gew(u), haut: 0, glanz: 0.4, mat: 'face', noShadow: true });
    }
  }
}
// k 0 (angelegt) … 1 (aufgestellt); z zittert beim Drohen
function draKragenLage3(a, k, z) {
  const kn = a.model.kragen;
  if (!kn) return;
  for (let i = 0; i < 4; i++) {
    const sx = i < 2 ? 1 : -1, o = i % 2 ? -1 : 1, B = a.bones[kn[i]];
    // nach außen (um die Hochachse) und nach oben bzw. unten (um die Querachse)
    B.rotation.set(o * (0.72 * k + 0.05 * z), -sx * (0.98 * k + 0.07 * z), 0);
  }
}

// --- Bau ------------------------------------------------------------------------------------------------------------
// Plan C: h Welthöhe des Kopfes, V Farben und Zutaten (wie bei den Großdrachen), zusatz(Q) eigene Teile
function draBau3(b, id, C, v) {
  const res = grossdrache3(b, id, C.V), W = res.gdrW, fern = GEO3_LOD < 1;
  res.boss3 = null;
  res.ownScale = null;
  // Punkte für Effekte in den neuen Maßen
  const pts = {};
  for (const k in GDR_PTS3) { const [bn, p] = GDR_PTS3[k]; pts[k] = [bn, W.pt(bn, p)]; }
  res.gdPts = pts;
  if (C.zusatz) C.zusatz({ b, A: adder(b, null), K: adder(b, W.KM), W, g: W.g, rig: res.rig, V: C.V, C, fern, v: v || 0, res });
  return res;
}

// --- Bewegung ------------------------------------------------------------------------------------------------------
// Kleine Leiber sind flinker: dieselben Federn, nur schneller
const DRA_TAFEL3 = (k) => bwTafel(Object.fromEntries(Object.entries(DRA_F3).map(([n, [w, z]]) => [n, [w * k, z]])));
const DRA_F3 = {
  hover: [5, 0.9], rear: [7, 0.76], crouch: [9, 0.72], twist: [8.5, 0.72], roll: [7.5, 0.7], vor: [9, 0.74], legsUp: [9, 0.85], clawUp: [9.5, 0.8],
  neckUp: [7, 0.74], neckFwd: [9, 0.72], kopfX: [8.5, 0.75], kopfZ: [8.5, 0.68], jaw: [14, 0.95], look: [5.5, 1], wing: [7.5, 0.8], wingH: [7.5, 0.68], wingS: [8, 0.7],
  flapAmp: [6, 1], flapHz: [5, 1], tailUp: [5.5, 0.66], curl: [6.5, 0.62], glow: [6, 1], lie: [4.6, 0.92], splay: [6, 0.9], droop: [4, 1], dreh: [9, 0.8]
};

// Ruhegesten: [Name, Dauer, Bewegung(u, h, T, D, E, now)] – ohne Bewegung gelten die der Großdrachen
const DRA_GESTEN3 = {
  // sich mit dem Hinterfuß am Hals kratzen, den Kopf genüsslich schief
  kratzen: ['kratzen', 3.2, (u, h, T, D, E, now) => {
    const s = E.s, r = bwStufe(0.2, 0.3, u) * (1 - bwStufe(0.72, 0.8, u)), f = Math.sin(now * 34) * r;
    D.pfote = { i: s > 0 ? 2 : 3, k: h, p: [0.46, 0.34 + 0.07 * f, 0.92 + 0.07 * f], h: -0.75 + 0.3 * f, z: 0.5, a: 0.9 };
    D.blick = 0.95 * s * h;
    D.kopfTief = 0.3 * h;
    Object.assign(T, { crouch: 0.3 * h, rear: 0.3 * h, neckUp: -0.35 * h, neckFwd: -0.35 * h, kopfZ: 0.5 * s * h + 0.05 * f, twist: 0.42 * s * h, roll: -0.2 * s * h, wing: 0.18 * h, wingH: 0.12 * h, jaw: 0.02 + 0.12 * r });
  }],
  // eine Pranke heben und ablecken
  putzen: ['putzen', 3.4, (u, h, T, D, E, now) => {
    const s = E.s, l = Math.sin(now * 9) * bwStufe(0.24, 0.34, u) * (1 - bwStufe(0.74, 0.82, u));
    D.pfote = { i: s > 0 ? 0 : 1, k: h, p: [-0.02, -0.12 + 0.03 * l, 0.72], h: 0.75, z: 0.5 };
    D.blick = 0.32 * s * h;
    D.kopfTief = (0.42 + 0.1 * l) * h;
    Object.assign(T, { crouch: 0.16 * h, neckUp: -0.78 * h, neckFwd: 0.1 * h, jaw: 0.04 + 0.14 * Math.max(0, l), roll: -0.05 * s * h });
  }],
  // Luft holen, die Augen zu, niesen – aus den Nüstern kommt nur ein Wölkchen
  niesen: ['niesen', 2.4, (u, h, T, D, E, now) => {
    const w = bwStufe(0.05, 0.48, u) * (1 - bwStufe(0.52, 0.56, u)), z = bwStufe(0.52, 0.57, u) * (1 - bwStufe(0.62, 0.8, u));
    Object.assign(T, { neckUp: 0.55 * w - 0.6 * z, neckFwd: -0.65 * w + 0.7 * z, kopfX: -0.35 * w + 0.35 * z, jaw: 0.1 + 0.3 * w + 0.7 * z, crouch: 0.35 * z, wing: 0.1 + 0.25 * w + 0.6 * z, wingH: 0.3 * z, tailUp: 0.15 * w });
    D.beben = 0.25 * w;
    if (z > 0.5 && !E.weg) { E.weg = true; D.puff = 1; }
  }],
  // Flügel ausprobieren: ein paar Schläge, die Vorderfüße heben fast ab
  flattern: ['flattern', 2.8, (u, h, T, D, E) => {
    const k = bwStufe(0.18, 0.34, u) * (1 - bwStufe(0.68, 0.84, u));
    Object.assign(T, { wing: 0.02 + 0.98 * h, wingH: 0.25 * h, flapAmp: 0.85 * k, flapHz: 2.5, rear: 0.24 * k, neckUp: 0.45 * h, neckFwd: 0.1 * h, tailUp: 0.12 * h, jaw: 0.1 * h });
    D.blick = 0.3 * E.s * h * (1 - k);
  }]
};
const DRA_RUHE3 = {
  brut: [['umsehen', 3], DRA_GESTEN3.kratzen, DRA_GESTEN3.niesen, ['schuetteln', 1.4], DRA_GESTEN3.flattern, ['schnuppern', 2.8]],
  jung: [['umsehen', 3.6], DRA_GESTEN3.kratzen, ['strecken', 3.4], ['schuetteln', 1.5], DRA_GESTEN3.putzen, ['schnuppern', 3], DRA_GESTEN3.flattern],
  wyrm: [['umsehen', 4], DRA_GESTEN3.putzen, ['strecken', 3.8], ['schuetteln', 1.6], ['schwanz', 2.4], ['schnuppern', 3.2]]
};

const DRA_KRAGENF3 = bwFeder(9, 0.55);

// Ziele über die Haltung der Großdrachen hinaus: Tiefflug (def.flug) oder Hopser (def.hops)
function draZiel3(T, D, G, c, o) {
  const def = o.a.model.def3 || BOSS3[o.a.model.boss3], foe = c.foe, frei = foe && !(c.sl && c.sl.an) && c.roar >= 1.95 && !c.stagger;
  if (def.flug) {
    // hinter einem fernen Ziel her: abheben und dicht über dem Boden gleiten, vor dem Ziel landen
    const ab = def.flugAb || 3.4, will = frei && o.tempo > 1.5 && o.wd > (G.tief > 0.3 ? ab * 0.65 : ab) ? 1 : 0;
    G.tief = (G.tief || 0) + (will - (G.tief || 0)) * Math.min(1, c.dt * (will ? 3.2 : 4.5));
    const f = bwStufe(0.12, 0.8, G.tief);
    if (f > 0.01) {
      Object.assign(T, { hover: def.flug * f, wing: Math.max(T.wing, bwStufe(0, 0.3, f)), wingH: 0.1 * f, flapAmp: 0.82 * f, flapHz: def.flapHz || 1.9, neckUp: -0.18 * f, neckFwd: 0.62 * f, kopfX: -0.06 * f, crouch: 0, tailUp: 0.16 * f, jaw: 0.12 });
      D.kopfG += 0.03 * Math.sin(o.now * 3.1);
    }
  } else if (def.hops) {
    // Schlüpflinge galoppieren und schlagen dabei mit den Stummelflügeln, als könnten sie schon fliegen
    const f = (frei ? 1 : 0.35) * bwStufe(1.2, 2.6, o.tempo);
    G.hops = (G.hops || 0) + (f - (G.hops || 0)) * Math.min(1, c.dt * 5);
    if (G.hops > 0.02) {
      Object.assign(T, { wing: 0.1 + 0.9 * G.hops, wingH: 0.34 * G.hops, flapAmp: 0.95 * G.hops, flapHz: 3.6, tailUp: 0.22 * G.hops, neckUp: 0.2 * G.hops, jaw: 0.25 * G.hops });
      D.hoch = 0.1 * G.hops * Math.max(0, Math.sin((G.ct || 0) * Math.PI * 2 + 0.6)) * o.sc;
    }
  }
  if (o.a.model.kragen) {
    // Kragen: angelegt, im Kampf halb, beim Brüllen und Speien ganz aufgestellt
    const droht = c.roar < 1.7 || (c.sl && c.sl.an) ? 1 : foe && o.wd < 7 ? 0.42 : 0;
    const K = G.kragen || (G.kragen = bwWert(0));
    bwZieh(K, droht, DRA_KRAGENF3.takt(c.dt));
    G.krZ = (G.krZ || 0) + ((droht === 1 ? 0.5 : 0) - (G.krZ || 0)) * (1 - Math.exp(-c.dt * 14));
    draKragenLage3(o.a, K.x, G.krZ > 0.005 ? Math.sin(o.now * 31) * G.krZ : 0);
  }
  if (D.puff) draPuff3(o.a);
  // steht das Ziel dicht davor, beißt oder schlägt er lieber zu
  if (c.sl && c.sl.neu && def.nah && foe && o.wd < 1.7 + 1.6 * o.sc && Math.random() < 0.75) c.S.kind = def.nah;
}

// Schläge: speien (Hals spannen, Kehle glüht, Kopf stößt vor), sprung (Brut), hieb der Großdrachen sonst
function draHieb3(G, L, art, Z, D, T, now, a) {
  const w = L.hol, h = L.hieb, n = L.nach;
  if (art === 'speien') {
    // tief Luft holen: der Hals zieht sich zum S zurück, die Brust geht hoch, die Schwingen stützen
    Z.neckUp += 0.62 * w + 0.04 * h;
    Z.neckFwd += -0.95 * w + 0.86 * h;
    Z.kopfX += 0.3 * w - 0.3 * h;
    Z.rear += 0.16 * w - 0.02 * h;
    Z.crouch += 0.12 * w + 0.16 * h;
    Z.vor += -0.12 * w + 0.14 * h;
    Z.jaw += 0.1 * w + 1.0 * h * (1 - bwStufe(0.45, 0.9, n));
    Z.wing += 0.62 * w + 0.5 * h;
    Z.wingH += 0.4 * w + 0.08 * h;
    Z.wingS += 0.1 * w - 0.25 * h;
    Z.tailUp += 0.16 * w - 0.05 * h;
    // die Kehle glüht beim Luftholen auf
    T.glow = Math.max(T.glow, 1.1 * w + 0.9 * h);
    if (h > 0.5) D.beben = 0.55 * (1 - bwStufe(0, 0.6, n));
    if (n > 0 && n < 0.9) Z.kopfZ += 0.12 * Math.sin(n * 15) * (1 - n);
    if (w > 0.25 && L.w === 1) draGlimm3(a, G, w);
    return true;
  }
  if (art === 'sprung') {
    // ducken, mit dem Hinterteil wackeln, losspringen, mit beiden Pranken landen
    const wack = Math.sin(now * 21) * bwStufe(0.4, 0.8, w) * (1 - h);
    Z.crouch += 0.95 * w + 0.35 * h * bwStufe(0.1, 0.5, n);
    Z.vor += -0.2 * w + 0.42 * h;
    Z.roll += 0.07 * wack;
    Z.curl += 0.22 * wack;
    Z.neckUp += -0.3 * w + 0.15 * h;
    Z.neckFwd += -0.45 * w + 0.7 * h;
    Z.jaw += 0.3 * w + 0.9 * h * (1 - bwStufe(0.1, 0.35, n));
    Z.legsUp += 1.0 * h * (1 - bwStufe(0.12, 0.4, n));
    Z.wing += 0.35 * w + 0.95 * h;
    Z.wingH += 0.45 * w - 0.2 * h;
    Z.tailUp += 0.25 * w;
    if (h > 0.02) D.hoch = Math.max(D.hoch || 0, 0.5 * Math.sin(Math.PI * bwKlemm(n > 0 ? 0.5 + n * 1.6 : h * 0.5, 0, 1)));
    return true;
  }
  return false;
}

// --- Maulrauch und Glut (wenige, kurzlebige Bilder) -------------------------------------------------------------
const DRA_RAUCH = [];
const _draP = new THREE.Vector3(), _draD = new THREE.Vector3();
let draHaken = false;
function draAnmeld3() {
  if (draHaken || typeof FX3_HOOKS === 'undefined') return;
  draHaken = true;
  FX3_HOOKS.push({ parts: [], fn: draRauchBild3 });
}
function draTeil3(a, art, n, weit, gr, dauer) {
  if (!V3.on || (typeof LOAD !== 'undefined' && LOAD.level >= 2)) return;
  draAnmeld3();
  gdrMaul3(a, _draP, _draD);
  const F = a.model.def3.C.atem || ['#ffb04a', '#ff5a1e'];
  for (let i = 0; i < n; i++) {
    const t = Math.random();
    DRA_RAUCH.push({ art, x: _draP.x, y: _draP.y, z: _draP.z, vx: _draD.x * weit * (0.5 + t) + (Math.random() - 0.5) * 0.5, vy: _draD.y * weit * 0.4 + 0.15 + 0.25 * Math.random(), vz: _draD.z * weit * (0.5 + t) + (Math.random() - 0.5) * 0.5, t0: game.time, d: dauer * (0.7 + 0.6 * Math.random()), g: gr * (0.7 + 0.6 * Math.random()), f: art === 'rauch' ? '#8d8580' : F[i % F.length] });
  }
  while (DRA_RAUCH.length > 70) DRA_RAUCH.shift();
}
// Nieser: ein graues Wölkchen und zwei Fünkchen
function draPuff3(a) { draTeil3(a, 'rauch', 4, 1.1, 0.3, 0.9); draTeil3(a, 'glut', 2, 1.6, 0.09, 0.5); }
// beim Luftholen glimmt es im Maul
function draGlimm3(a, G, w) {
  if (game.time - (G.glimm || 0) < 0.05) return;
  G.glimm = game.time;
  draTeil3(a, 'glut', 1, 0.35, 0.13 + 0.1 * w, 0.28);
}
function draRauchBild3(h) {
  let j = 0;
  for (const p of DRA_RAUCH) {
    const u = (game.time - p.t0) / p.d;
    if (u < 0 || u >= 1) continue;
    DRA_RAUCH[j++] = p;
    const s = (game.time - p.t0) * (1 - 0.35 * u);
    if (p.art === 'rauch') bsSmoke3(h, p.x + p.vx * s, p.y + p.vy * s + 0.25 * u, p.z + p.vz * s, p.g * (0.7 + 1.5 * u), p.f, 0.5 * (1 - u) * Math.min(1, u * 8));
    else bsSprite3(h, p.x + p.vx * s, p.y + p.vy * s, p.z + p.vz * s, p.g * (1 + 0.8 * u), 'disc', p.f, 0.85 * (1 - u));
  }
  DRA_RAUCH.length = j;
}

// --- Anmeldung ----------------------------------------------------------------------------------------------------
const DRA_TOD3 = { at: 0.95, dur: 0.45 };
function draReg3(id, C, D) {
  C.id = id;
  C.bau = draBau3;
  C.V.wuchs = DRA_WUCHS3[C.wuchs];
  C.def = Object.assign({
    kind: 'drake', mob: 1, tod: DRA_TOD3, todK: 1.45, bruell: 0.45, blob: 1.15, melee: ['bite'], tafel: DRA_TAFEL3(C.wuchs === 'brut' ? 1.3 : 1.12),
    einlagen: DRA_RUHE3[C.wuchs], ziel3: draZiel3, hieb3: draHieb3, emi: [0.08, 0.04, 0.02], C
  }, D);
  GMO3[id] = C;
}

// Schlüpflinge: zwei Hornknubbel
const DRA_KNUBBEL3 = [[[[0.115, 0.19, -0.05], [0.15, 0.25, -0.12], [0.17, 0.28, -0.2]], [0.046, 0.036, 0.008]], [[[0.17, 0.09, -0.1], [0.21, 0.1, -0.17], [0.235, 0.11, -0.24]], [0.026, 0.02, 0.004]]];

draReg3('feuerdrache', {
  h: 1.9, wuchs: 'jung', atem: ['#ffb84a', '#ff6a1e', '#ffe08a'], V: {
    hide: '#8a1d12', hideTop: '#b8401f', scaleD: '#4a0d0a', belly: '#c47a36', bellyTop: '#e8b066', armor: '#5a1a12', armorTop: '#a8522a',
    horn: '#6a4a38', hornTip: '#ecd6a8', claw: '#e4d4bc', tooth: '#f6ead2', maul: '#4a1008', zunge: '#b84a34',
    mem: '#a83416', memB: '#c0501e', memEdge: '#ffa040', wingBone: '#6e170f', wingTop: '#a03a1e',
    eye: '#ffc63a', augeK: 1.12, lava: '#ff7a24', glut: 0.42, glutF: '#ff6a1a', ader: 0.35, durch: '#ffb060', horns: 'krone', hornK: 0.92, muster: 1.1
  }
}, { flug: 0.62, melee: ['speien'], nah: 'bite' });

draReg3('drachenbrut', {
  h: 1.2, wuchs: 'brut', V: {
    hide: '#a2461a', hideTop: '#cc7c36', scaleD: '#6a260e', belly: '#dcae70', bellyTop: '#f4dcae', armor: '#8a3a18', armorTop: '#cc7434',
    horn: '#7a5a42', hornTip: '#e8d4ac', claw: '#d8c4a4', tooth: '#fbf2de', maul: '#6a1a14', zunge: '#d8685a',
    mem: '#c86024', memB: '#dc7c34', memEdge: '#ffc468', wingBone: '#9c4016', wingTop: '#d07430',
    eye: '#ffd23a', lava: null, glut: 0.12, glutF: '#ff8a3a', ader: 0.15, durch: '#ffc880', horns: DRA_KNUBBEL3, augeK: 1.5, pupille: 1.5, muster: 1.5, tailEnd: 'glatt'
  },
  arten: 3, zusatz: (Q) => { if (Q.v === 1) draSchale3(Q, { schale: '#e6d2ac', fleck: '#a8683c', innen: '#fff4dc' }); }
}, { hops: 1, melee: ['bite', 'sprung', 'bite'] });

draReg3('kristallwyrm', {
  h: 2.2, wuchs: 'wyrm', atem: ['#9fd8ff', '#e0f4ff', '#6aa8ff'], V: {
    hide: '#34438c', hideTop: '#5a72c0', scaleD: '#1c2456', belly: '#8fb4e0', bellyTop: '#d4ecff', armor: '#2a3470', armorTop: '#6a86cc',
    horn: '#8ab0e8', hornTip: '#f0faff', claw: '#d8e6f8', tooth: '#ffffff', maul: '#28245c', zunge: '#7a8ad8',
    mem: '#44549e', memB: '#5a70b8', memEdge: '#a8dcff', wingBone: '#26326c', wingTop: '#4e64ae',
    eye: '#d8f6ff', eyeD: '#101a50', eyeW: '#1c2866', augeK: 1.15, lava: '#9fdcff', kristall: '#8fd0ff', kristallT: '#d0c8ff',
    glut: 0.5, glutF: '#8fd4ff', ader: 0.45, durch: '#c4e4ff', horns: 'schwung', hornK: 0.82, spines: 'crystal', tailEnd: 'crystal'
  }
}, { flug: 0.7, melee: ['speien'], nah: 'claw' });

draReg3('sonnenwyrm', {
  h: 2.2, wuchs: 'wyrm', atem: ['#fff0a0', '#ffb83a', '#ffffff'], V: {
    hide: '#b89a58', hideTop: '#ecd69a', scaleD: '#8a6430', belly: '#e0a848', bellyTop: '#ffe6a4', armor: '#a87428', armorTop: '#f0c860',
    horn: '#c88a24', hornTip: '#fff0b0', claw: '#6a4a28', tooth: '#fffaf0', maul: '#6a2a14', zunge: '#d87a4a',
    mem: '#d89a34', memB: '#e8b450', memEdge: '#fff0b0', wingBone: '#a07a3c', wingTop: '#e0c07a',
    eye: '#ff6a1a', eyeD: '#2a0c04', eyeW: '#3a1c10', augeK: 1.2, lava: '#ffd060', glut: 0.35, glutF: '#ffc040', ader: 0.35, durch: '#fff0b0', horns: 'stummel', hornK: 1.1, muster: 1.2, tailEnd: 'glatt', kragenI: '#e8a83a', kragenR: '#d8541e'
  },
  zusatz: draKragen3
}, { flug: 0.7, melee: ['speien'], nah: 'bite' });

draReg3('i_brut', {
  h: 1.2, wuchs: 'brut', V: {
    hide: '#43291f', hideTop: '#74503c', scaleD: '#22130e', belly: '#b47840', bellyTop: '#e4b070', armor: '#2c1c18', armorTop: '#6e5648',
    horn: '#4a3c34', hornTip: '#b49a7c', claw: '#c8b498', tooth: '#f4e8d0', maul: '#5a140c', zunge: '#c8583a',
    mem: '#7a3418', memB: '#94441e', memEdge: '#ff9a40', wingBone: '#34201a', wingTop: '#6a4634',
    eye: '#ffb42a', lava: '#ff7a2a', glut: 0.9, glutF: '#ff5a1a', ader: 0.5, durch: '#ff9a50', horns: DRA_KNUBBEL3, augeK: 1.5, pupille: 1.5, muster: 1.3, tailEnd: 'glatt'
  },
  arten: 3, zusatz: (Q) => { if (Q.v === 1) draSchale3(Q, { schale: '#4c403c', fleck: '#2a2220', innen: '#ff9a4a', glut: '#ff7a2a' }); }
}, { hops: 1, melee: ['bite', 'sprung', 'bite'] });

draReg3('i_aschedrache', {
  h: 1.9, wuchs: 'jung', atem: ['#ff8a3a', '#ff5a1e', '#8d8078'], V: {
    hide: '#3c2a26', hideTop: '#6e5850', scaleD: '#1c1210', belly: '#8a5434', bellyTop: '#c08a5a', armor: '#2a2220', armorTop: '#6e645e',
    horn: '#4a413c', hornTip: '#a8988a', claw: '#c4b8a8', tooth: '#e8decb', maul: '#40100a', zunge: '#a0482e',
    mem: '#5a2418', memB: '#74301e', memEdge: '#d86a30', wingBone: '#2a1e1c', wingTop: '#5a4842',
    eye: '#ff9a2a', augeK: 1.12, lava: '#ff6a24', glut: 0.95, glutF: '#ff5a1a', ader: 0.5, durch: '#ff9060', horns: 'widder', plates: true, torn: true, muster: 1.1
  }
}, { flug: 0.62, melee: ['speien'], nah: 'claw' });

draReg3('i_leerenwyrmling', {
  h: 2.05, wuchs: 'wyrm', atem: ['#c8a0ff', '#7a4aff', '#9fe0ff'], V: {
    hide: '#231a48', hideTop: '#483680', scaleD: '#0e0a24', belly: '#6e52b0', bellyTop: '#b89cf0', armor: '#1a1238', armorTop: '#54409a',
    horn: '#4a3a86', hornTip: '#c8b4ff', claw: '#c0b0e8', tooth: '#f0eaff', maul: '#2c1250', zunge: '#8a60d0',
    mem: '#33246c', memB: '#46338c', memEdge: '#a884ff', wingBone: '#1c1440', wingTop: '#40307a',
    eye: '#a8f4ff', eyeD: '#140a34', eyeW: '#1c1240', augeK: 1.15, lava: '#b48cff', kristall: '#a88aff', kristallT: '#8fe0ff',
    glut: 0.8, glutF: '#a06aff', ader: 0.8, durch: '#b890ff', horns: 'sturm', hornK: 0.8, spines: 'crystal', tailEnd: 'crystal'
  }
}, { flug: 0.7, melee: ['speien'], nah: 'bite' });
