'use strict';
// Zuhause Teil 10 (16.54, docs/zuhause.md): Aussehen der Mauern, Tore, Türme und Wasserspender in 3D und alles, was sich
// an ihnen bewegt (Armbrust, Kristall, Fahnen, Flammen, Torflügel). Die Bilder für 2D liegen in zuhause-tuerme2d.js, die
// Geschosse in zuhause-turmkraft.js.
// - Bis 16.53 waren die Türme kaum höher als die Figur und die Mauern reichten nur bis zur Hüfte. Jetzt stehen die
//   Plattformen 2 bis 3 Kacheln über dem Boden, dazu Krone, Erker, Dächer und Fahnen; Mauern sind mannshoch.
// - Mauerwerk, Metall, Holz und Stroh kommen aus dem Muster des Bau-Materials (BAU3_QUADER … BAU3_STROH, drei-welt.js),
//   Formen haben gerade, gefaste Kanten (ztFase, ztStumpf) und wenige Dreiecke.
// - Mauern laufen gerade durch, Pfeiler stehen nur an Ecken, Enden und Abzweigen, Strebepfeiler an jeder dritten Kachel.
// - Schatten am Boden: eigene Formen im Schattenbild des Blocks (shadeCasters3), nach jedem Umbau neu gemalt (ztSchatten3).

// --- Formen in 3D ----------------------------------------------------------------------------------------------------
// Klotz mit gefasten Kanten: unten w0 × d0, oben w1 × d1, h hoch, Fuß bei y = 0, Fase c (höchstens 44 Dreiecke).
// Die Ecken der Hauptflächen tragen deren Normale, die Fasen verbinden sie: weiche Kante, und die Umriss-Hülle (Ecken
// entlang der Normalen verschoben) bleibt geschlossen – bei harten Würfeln schweben ihre Seiten frei und flimmern als
// Punktlinien. aus: weggelassene Flächen (u unten, e Osten +x, w Westen −x), etwa verdeckte Enden an der Kachelgrenze
const ztKlotz = (w0, d0, w1, d1, h, c, aus = '') => geo3(`ztk${w0},${d0},${w1},${d1},${h},${c},${aus}`, () => {
  const fehlt = (k, v) => (k === 0 ? aus.includes(v > 0 ? 'e' : 'w') : k === 1 ? v < 0 && aus.includes('u') : false);
  const N = [[h, (w0 - w1) / 2, 0], [0, 1, 0], [0, (d0 - d1) / 2, h]].map((n) => { const l = Math.hypot(...n); return n.map((v) => v / l); });
  const nor = [];
  const pos = [];
  // Ecke der Fläche k an der Seite v = [±1, ±1, ±1]
  const pt = (v, k) => {
    const ein = (i) => (i === k || fehlt(i, v[i]) ? 0 : c);
    const y = v[1] > 0 ? h - ein(1) : ein(1);
    const t = y / h;
    return { p: [v[0] * ((w0 + (w1 - w0) * t) / 2 - ein(0)), y, v[2] * ((d0 + (d1 - d0) * t) / 2 - ein(2))], n: k === 1 ? [0, v[1], 0] : [N[k][0] * v[0], N[k][1], N[k][2] * v[2]] };
  };
  const tri = (a, b, e) => {
    const A = a.p;
    const B = b.p;
    const E = e.p;
    const n = [(B[1] - A[1]) * (E[2] - A[2]) - (B[2] - A[2]) * (E[1] - A[1]), (B[2] - A[2]) * (E[0] - A[0]) - (B[0] - A[0]) * (E[2] - A[2]), (B[0] - A[0]) * (E[1] - A[1]) - (B[1] - A[1]) * (E[0] - A[0])];
    const m = [0, 1, 2].map((i) => a.n[i] + b.n[i] + e.n[i]);
    if (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0) [b, e] = [e, b];
    for (const q of [a, b, e]) { pos.push(...q.p); nor.push(...q.n); }
  };
  const S = [-1, 1];
  for (let k = 0; k < 3; k++) {
    const u = (k + 1) % 3;
    const w = (k + 2) % 3;
    const e = (a, b, d) => { const v = [0, 0, 0]; v[k] = a; v[u] = b; v[w] = d; return v; };
    for (const a of S) {
      if (fehlt(k, a)) continue;
      const q = [e(a, -1, -1), e(a, 1, -1), e(a, 1, 1), e(a, -1, 1)].map((v) => pt(v, k));
      tri(q[0], q[1], q[2]);
      tri(q[0], q[2], q[3]);
      // Fase zwischen dieser Fläche und der Fläche der Achse u
      for (const b of S) {
        if (fehlt(u, b)) continue;
        const r = e(a, b, -1);
        const z = e(a, b, 1);
        tri(pt(r, k), pt(z, k), pt(z, u));
        tri(pt(r, k), pt(z, u), pt(r, u));
      }
    }
  }
  for (const a of S) for (const b of S) for (const d of S) if (!fehlt(0, a) && !fehlt(1, b)) tri(pt([a, b, d], 0), pt([a, b, d], 1), pt([a, b, d], 2));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
});
// Pyramidenstumpf, der auf etwas steht (unten offen); läuft er spitz zu: vierseitige Spitze
const ztStumpf = (w0, d0, w1, d1, h, aus = '') => (Math.max(w1, d1) < 0.02 ? ztSpitze(w0, d0, h) : ztKlotz(w0, d0, w1, d1, h, +Math.min(0.02, 0.28 * Math.min(w1, d1, h)).toFixed(4), 'u' + aus));
const ztSpitze = (w, d, h) => geo3(`ztsp${w},${d},${h}`, () => new THREE.ConeGeometry(0.7072, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.5, 0).scale(w, h, d));
// Quader mit Fase c, Mitte bei 0; ztKante: Fase nach Größe (Leisten, Bänder, Platten)
const ztFase = (w, h, d, c, aus = '') => geo3(`ztf${w},${h},${d},${c},${aus}`, () => ztKlotz(w, d, w, d, h, c, aus).clone().translate(0, -h / 2, 0));
const ztKante = (w, h, d, aus) => ztFase(w, h, d, +Math.min(0.014, 0.28 * Math.min(w, h, d)).toFixed(4), aus);
// Fackelflamme (Tropfen, Fuß bei 0)
const ztFlamme = (h, r) => lathe3(`ztfl${h}`, [[0, 0], [r, h * 0.26], [r * 0.55, h * 0.62], [0, h]], 6);
// Kragstein: Keil an der Wand (z = 0), unten z0, oben z1 tief, h hoch, w breit
const ztKeil = (w, h, z0, z1) => geo3(`ztk${w},${h},${z0},${z1}`, () => {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const o = P.getY(i) > 0;
    P.setXYZ(i, P.getX(i) * w, o ? h : 0, P.getZ(i) > 0 ? (o ? z1 : z0) : 0);
  }
  g.computeVertexNormals();
  return g;
});
// hängendes Tuch mit Schwalbenschwanz (Blick nach +z, Oberkante bei y = 0)
const ztTuch = (w, h, k) => geo3(`ztt${w},${h},${k}`, () => {
  const x = w / 2;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-x, 0, 0, -x, -h, 0, 0, -h + k, 0, -x, 0, 0, 0, -h + k, 0, x, 0, 0, x, 0, 0, 0, -h + k, 0, x, -h, 0], 3));
  g.computeVertexNormals();
  return g;
});
// Stab von a nach z (rund oder kantig)
function ztStab(b, M, a, z, r, farbe, o = {}) {
  const d = new THREE.Vector3(z[0] - a[0], z[1] - a[1], z[2] - a[2]);
  const len = +d.length().toFixed(3);
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, (a[2] + z[2]) / 2), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1));
  b.add(o.kant ? tinyBox(r * 2, len, r * 2) : cyl3(o.r2 || r, r, len, o.seg || 7), farbe, Object.assign({ parent: M, m }, o.o || { mat: 'bau', shine: BAU3_HOLZ }));
}
// Rahmen um a gedreht (a von +z aus): im gedrehten Rahmen zeigt +z nach außen
const ztDreh = (M, a) => new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeRotationY(a));
const ztLage = (M, p, r = [0, 0, 0]) => new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'YXZ')), new THREE.Vector3(1, 1, 1)));
// n Punkte im Kreis: [x, z, Winkel]
const ztKreis = (n, r, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r, a]; });
const ztEcken = (r) => [[r, r], [-r, r], [-r, -r], [r, -r]];

// --- Farben und Maße -------------------------------------------------------------------------------------------------
const ZT_HOLZ = ['#8f6a45', '#7d5a38', '#9a7650', '#70502f'];
const ZT_DUNKEL = '#5a3d26';
const ZT_SEIL = '#cdb78c';
const ZT_HOLZ_HELL = '#c9a271';
const ZT_EISEN = '#3b3f46';
const ZT_GOLD = '#dcb75c';
const ZT_SILBER = '#dbe5ef';
const ZT_SCHIEFER = '#465064';
const ZT_ZIEGEL = '#a04a34';
const ZT_BLAU = '#3a66ad';
// Mauer je Stufe: H Höhe des Wehrgangs, W Breite, t Muster, s Seite, h hell, d dunkel
const ZT_MAUER = [null,
  { H: 1.3, W: 0.24, t: 0, s: '#8f6a45', h: '#c9a271', d: '#5a3d26' },
  { H: 1.24, W: 0.4, t: BAU3_QUADER, s: '#a19a89', h: '#bdb6a4', d: '#7d7667' },
  { H: 1.34, W: 0.5, t: BAU3_QUADER, s: '#747d8b', h: '#8f98a5', d: '#535a66' },
  { H: 1.44, W: 0.54, t: BAU3_QUADER, s: '#59616d', h: '#747d8a', d: '#3d434c' },
  { H: 1.5, W: 0.54, t: BAU3_QUADER, s: '#cdc2a6', h: '#e2d9c1', d: '#a1977c' },
  { H: 1.52, W: 0.48, t: BAU3_EISEN, s: '#5b616b', h: '#767e8a', d: '#383d44' },
  { H: 1.58, W: 0.5, t: BAU3_STAHL, s: '#8f9db1', h: '#b9c6d5', d: '#5c6878' },
  { H: 1.62, W: 0.52, t: BAU3_SEELE, s: '#524170', h: '#745f97', d: '#322748' }
];
const ztStufe = (st) => ZT_MAUER[Math.max(1, Math.min(8, st))];
// Höhe der Plattform je Turmart und Stufe (Kacheln)
const ZT_PH = [[0, 2.1, 2.35, 2.6, 2.8, 3.05], [0, 2.0, 2.2, 2.4, 2.6, 2.85], [0, 1.9, 2.1, 2.3, 2.5, 2.75]];
// Steinfarben der Türme: Pfeil wie die Mauerstufen, Frost bläulich hell, Feuer Basalt
const ZT_FROST = { t: BAU3_FROST, s: '#8fa8c2', h: '#c9dbea', d: '#667d97' };
const ZT_GLUT = { t: BAU3_GLUT, s: '#564c49', h: '#766a64', d: '#35302e' };
// Kristall: Länge (halbe Höhe) je Stufe · Feuerschale: Radius je Stufe
const ZT_KRISTALL = [0, 0.4, 0.46, 0.52, 0.58, 0.66];
const ZT_SCHALE = [0, 0.3, 0.33, 0.36, 0.39, 0.43];
// Höhe (Kacheln über dem Boden), aus der ein Turm schießt; dort sitzen Armbrust, Kristall und Flammen (ztTuerme3, zuhause-turmkraft.js)
function zuSpitzeH(code) {
  const ai = zuTAi(code);
  const st = zuTSt(code);
  if (ai === 1) return ZT_PH[1][st] + 0.42 + ZT_KRISTALL[st];
  if (ai === 2) return ZT_PH[2][st] + 0.62;
  if (ai === 3) return [0, 0.72, 0.9, 1.12][st] || 0.8;
  return ZT_PH[0][st] + (st === 1 ? 0.6 : 0.53);
}

// --- Mauern in 3D ----------------------------------------------------------------------------------------------------
const ztQ = (t, o) => Object.assign({ mat: 'bau', shine: t }, o);
// Holzpfahl mit heller, angespitzter Spitze
function ztPfahl(b, M, x, z, h, r, k) {
  b.add(cyl3(r * 0.95, r, h, 8), ZT_HOLZ[k % 4], ztQ(BAU3_HOLZ, { parent: M, p: [x, h / 2, z], shade: 0.22 }));
  b.add(lathe3('ztspitz' + r, [[r * 0.95, 0], [r * 0.62, 0.13], [0, 0.27]], 8), ZT_HOLZ_HELL, ztQ(BAU3_HOLZ, { parent: M, p: [x, h - 0.004, z] }));
}
// Rahmen eines Arms: +x zeigt vom Pfeiler weg (1 Osten, 2 Süden, 4 Westen, 8 Norden)
const ZT_ARME = [[1, 0], [2, -Math.PI / 2], [4, Math.PI], [8, Math.PI / 2]];
// Züge eines Mauerstücks: gerade Stücke durchgehend (−0,5 … 0,5), sonst je Arm ein Zug ab der Mitte. Neben einem Turm
// reicht der Zug 0,14 weiter, damit zwischen Mauer und Schaft keine Lücke bleibt. An der Kachelgrenze greifen die Züge
// 4 mm ineinander. Verdeckte Enden bekommen keine Stirnfläche (aus); nur wo der Nachbar fehlt, ein Trümmerhaufen oder ein
// offener Holzturm ist (Bits × 256), wird das Ende geschlossen
function ztZuege(M, mask) {
  const m = mask & 15;
  const t = mask >> 4;
  const o = mask >> 8;
  const L = (bit) => (t & bit ? 0.64 : 0.504);
  const E = (bit, z) => (o & bit ? '' : z);
  if (m === 5) return [{ A: M, x0: -L(4), x1: L(1), aus: E(4, 'w') + E(1, 'e') }];
  if (m === 10) return [{ A: ztDreh(M, -Math.PI / 2), x0: -L(8), x1: L(2), aus: E(8, 'w') + E(2, 'e') }];
  return ZT_ARME.filter(([bit]) => m & bit).map(([bit, a]) => ({ A: ztDreh(M, a), x0: 0, x1: L(bit), aus: 'w' + E(bit, 'e') }));
}
const ztGerade = (mask) => (mask & 15) === 5 || (mask & 15) === 10;
// Stellen im Abstand d, die in den Zug fallen (d/2-Raster, läuft über die Kachelgrenze durch)
const ztStellen = (x0, x1, d) => { const L = []; for (let x = Math.ceil((x0 + 0.02) / d - 0.5) * d + d / 2; x < x1 - 0.02; x += d) L.push(+x.toFixed(4)); return L; };
function ztPalisade(b, M, mask, dmg, pf) {
  const S = ZT_MAUER[1];
  const Z = ztZuege(M, mask);
  const gerade = ztGerade(mask);
  let k = 0;
  Z.forEach(({ A, x0, x1 }, zi) => {
    // beschädigt: am ersten Zug fehlen Pfähle, einer ist geknickt
    const kaputt = dmg && zi === 0;
    for (const x of ztStellen(x0, x1, 0.25)) {
      const h = S.H + [0.02, -0.1, 0.06, -0.04][((x * 8 + 9) | 0) & 3];
      k++;
      if (kaputt && x > 0.05) {
        ztPfahl(b, A, x, 0, 0.42 + (k % 2) * 0.18, 0.12, k);
        continue;
      }
      ztPfahl(b, A, x, 0, h, 0.125, k);
    }
    const L = +(x1 - x0).toFixed(3);
    const m = (x0 + x1) / 2;
    // Querbalken innen und außen mit Seilen, Erdwall am Fuß
    for (const y of [0.42, 1.0]) for (const s of [-1, 1]) {
      const lk = kaputt && y > 0.9 ? 0.55 : 1;
      b.add(cyl3(0.045, 0.045, +(L * lk).toFixed(3), 6), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: A, p: [x0 + (L * lk) / 2, y, s * 0.145], r: [0, 0, Math.PI / 2] }));
      if (lk === 1) for (const x of ztStellen(x0, x1, 0.5)) b.add(tinyBox(0.05, 0.13, 0.07), ZT_SEIL, { parent: A, p: [x, y, s * 0.17], mat: 'detail' });
    }
    b.add(ztStumpf(L, 0.52, L, 0.3, 0.13), '#7a6242', { parent: A, p: [m, 0, 0], mat: 'detail' });
  });
  if (!gerade || pf) {
    // Eckpfosten: dicker, höher, mit Seil gebunden
    ztPfahl(b, M, 0, 0, S.H + 0.22, 0.165, 1);
    for (const y of [0.42, 1.0]) b.add(torus3(0.165, 0.03, Math.PI * 2, 4, 10), ZT_SEIL, { parent: M, p: [0, y, 0], r: [Math.PI / 2, 0, 0], mat: 'detail' });
    if (!Z.length) for (const [x, z, h] of [[0.27, 0.1, 1.12], [-0.25, 0.13, 1.0], [0.04, -0.27, 1.06]]) ztPfahl(b, M, x, z, h, 0.11, k++);
  }
  if (dmg) {
    b.add(cyl3(0.1, 0.115, 0.8, 8), ZT_HOLZ[2], ztQ(BAU3_BALKEN, { parent: M, p: [0.12, 0.1, 0.34], r: [0, 0.45, Math.PI / 2] }));
    for (const [x, z, r] of [[-0.24, 0.36, 0.4], [0.34, 0.2, 1.3], [0.02, 0.46, 2.2]]) b.add(tinyBox(0.18, 0.03, 0.04), ZT_HOLZ_HELL, { parent: M, p: [x, 0.03, z], r: [0, r, 0.1], mat: 'detail' });
  }
}
// Bruchkante und lose Steine
function ztBrocken(b, M, S, L) {
  for (const [x, y, z, s, r] of L) b.add(ztFase(s, +(s * 0.72).toFixed(3), +(s * 0.86).toFixed(3), +(s * 0.14).toFixed(3)), r % 1 > 0.5 ? S.h : S.s, ztQ(BAU3_STONE, { parent: M, p: [x, y, z], r: [r * 0.7, r * 2.3, r * 0.4], top: S.h, topK: 0.35 }));
}
// Grasbüschel am Mauerfuß, auf beiden Seiten (weht mit wie das Gras der Wiese)
function ztGras(b, A, x0, x1, z, k) {
  [[-0.36, 1, 'tall', 0.62], [-0.05, -1, 'short', 0.9], [0.2, 1, 'short', 0.8], [0.4, -1, 'tall', 0.55]].forEach(([x, s, form, g], i) => {
    if (x < x0 || x > x1) return;
    b.add(tuftGeo('#5da63c', form), null, { parent: A, p: [x, 0, s * z], r: [0, i * 1.9 + k, 0], s: g, mat: 'grass' });
  });
}
// ein Zug Mauer im Rahmen A von x0 bis x1: Fuß, Wand, Wehrgang, Brüstung mit Zinnen und der Schmuck der Stufe
function ztZug(b, A, st, x0, x1, aus = '') {
  const S = ztStufe(st);
  const { H, W, t } = S;
  const L = +(x1 - x0).toFixed(3);
  const m = (x0 + x1) / 2;
  const metall = st === 6 || st === 7;
  b.add(ztStumpf(L, +(W + 0.22).toFixed(3), L, +(W + 0.14).toFixed(3), 0.2, aus), S.d, ztQ(BAU3_QUADER, { parent: A, p: [m, 0, 0], shade: 0.15 }));
  b.add(ztStumpf(L, +(W + 0.1).toFixed(3), L, W, H, aus), S.s, ztQ(t, { parent: A, p: [m, 0, 0], shade: 0.14 }));
  // Abschluss: Gesims und Wehrgang
  b.add(ztKante(L, 0.09, +(W + 0.12).toFixed(3), aus), S.h, ztQ(metall ? t : BAU3_QUADER, { parent: A, p: [m, H + 0.03, 0] }));
  const zi = ztStellen(x0, x1, 0.5);
  ztGras(b, A, x0, x1, W / 2 + 0.13, st);
  if (st === 2) {
    // Decksteine, jeder für sich
    for (const x of ztStellen(x0, x1, 1 / 3)) b.add(ztFase(0.31, 0.13, 0.5, 0.035), (x * 6 + 60 | 0) % 2 ? S.h : '#bdb7a8', ztQ(BAU3_STONE, { parent: A, p: [x, H + 0.13, 0] }));
    return;
  }
  // Brüstung auf beiden Seiten, darauf Zinnen mit Deckplatte
  for (const s of [-1, 1]) {
    const z = s * (W / 2 - 0.02);
    b.add(ztKante(L, 0.12, 0.13, aus), S.s, ztQ(t, { parent: A, p: [m, H + 0.13, z] }));
    if (st <= 5) for (const x of zi) {
      b.add(ztFase(0.27, 0.22, 0.15, 0.02, 'u'), S.s, ztQ(BAU3_STONE, { parent: A, p: [x, H + 0.3, z] }));
      b.add(ztKante(0.31, 0.045, 0.19), st === 5 ? ZT_GOLD : S.h, st === 5 ? { parent: A, p: [x, H + 0.43, z] } : ztQ(BAU3_STONE, { parent: A, p: [x, H + 0.43, z] }));
      if (st === 4) b.add(ztStumpf(0.06, 0.06, 0.006, 0.006, 0.17), ZT_EISEN, { parent: A, p: [x, H + 0.45, z] });
    }
  }
  const band = (y, h, c, o, zu) => b.add(ztKante(L, h, +(W + 0.1 * (1 - y / H) + zu).toFixed(3), aus), c, Object.assign({ parent: A, p: [m, y, 0] }, o));
  if (st === 3) band(H * 0.62, 0.07, S.h, ztQ(BAU3_STONE), 0.045);
  if (st === 4) {
    // Eisenbänder mit Bolzen
    for (const y of [H * 0.3, H * 0.74]) {
      band(y, 0.09, ZT_EISEN, null, 0.03);
      for (const x of ztStellen(x0, x1, 0.25)) for (const s of [-1, 1]) b.add(tinyBox(0.05, 0.05, 0.03), '#8b939e', { parent: A, p: [x, y, s * ((W + 0.1 * (1 - y / H)) / 2 + 0.022)], mat: 'detail' });
    }
  }
  if (st === 5) {
    // Goldleiste unter dem Gesims, Blendbögen in der Wand
    band(H - 0.07, 0.045, ZT_GOLD, null, 0.07);
    band(0.26, 0.05, S.h, ztQ(BAU3_STONE), 0.05);
    for (const x of zi) for (const s of [-1, 1]) {
      const y = 0.78;
      const z = s * ((W + 0.1 * (1 - y / H)) / 2 + 0.004);
      b.add(tinyBox(0.3, 0.66, 0.02), S.h, { parent: A, p: [x, y, z], mat: 'detail' });
      b.add(tinyBox(0.21, 0.56, 0.03), '#8f8671', { parent: A, p: [x, y - 0.03, z], mat: 'detail' });
      b.add(tinyBox(0.15, 0.15, 0.03), '#8f8671', { parent: A, p: [x, y + 0.25, z], r: [0, 0, Math.PI / 4], mat: 'detail' });
    }
  }
  if (metall) {
    // Träger oben und unten, Kreuzstreben dazwischen, Klingen auf der Krone
    const c = st === 6 ? ZT_EISEN : '#e3ebf3';
    for (const y of [0.3, H - 0.16]) band(y, 0.1, c, ztQ(t), 0.06);
    const y0 = 0.36;
    const y1 = H - 0.22;
    for (const x of L > 0.8 ? [m] : zi) for (const s of [-1, 1]) {
      const w = L > 0.8 ? 0.42 : 0.2;
      for (const q of [-1, 1]) ztStab(b, A, [x - q * w, y0, s * (W / 2 + 0.055)], [x + q * w, y1, s * (W / 2 + 0.02)], 0.028, st === 6 ? '#454b54' : '#c3cfdc', { kant: true, o: ztQ(t) });
    }
    for (const x of ztStellen(x0, x1, 0.25)) for (const s of [-1, 1]) b.add(ztStumpf(st === 7 ? 0.1 : 0.07, 0.05, 0.006, 0.006, st === 7 ? 0.3 : 0.24), st === 7 ? '#eaf1f8' : '#7a828e', { parent: A, p: [x, H + 0.18, s * (W / 2 - 0.02)] });
  }
  if (st === 8) {
    // Kristalle auf der Brüstung, zwei große wachsen aus dem Fuß
    const P = kristallPal3('#b98cff', '#1e1250');
    for (const x of zi) for (const s of [-1, 1]) {
      b.add(ztFase(0.26, 0.12, 0.17, 0.02, 'u'), S.h, ztQ(BAU3_STONE, { parent: A, p: [x, H + 0.24, s * (W / 2 - 0.02)] }));
      kristall3(b, ztLage(A, [x, H + 0.28, s * (W / 2 - 0.02)], [0, x * 7 + s, s * 0.12]), 0.06, 0.16, P, { v: (x > 0 ? 1 : 0) + (s > 0 ? 2 : 0), tip: 2, lod: 1 });
    }
    for (const s of [-1, 1]) if (0.2 * s > x0 && 0.2 * s < x1) kristall3(b, ztLage(A, [0.2 * s, 0.06, s * (W / 2 + 0.06)], [s * 0.42, 0.4 * s, 0]), 0.055, 0.2, P, { v: 1, tip: 1.8, lod: 1 });
  }
}
// Pfeiler an Ecken, Enden und Abzweigen: eigener Kopf je Stufe
function ztPfeiler(b, M, st) {
  const S = ztStufe(st);
  const { H, W, t } = S;
  const P = +(W + 0.2).toFixed(3);
  const Hp = H + 0.34;
  b.add(ztStumpf(+(P + 0.2).toFixed(3), +(P + 0.2).toFixed(3), +(P + 0.1).toFixed(3), +(P + 0.1).toFixed(3), 0.24), S.d, ztQ(BAU3_QUADER, { parent: M, shade: 0.15 }));
  b.add(ztStumpf(+(P + 0.08).toFixed(3), +(P + 0.08).toFixed(3), P, P, Hp), S.s, ztQ(t, { parent: M, shade: 0.14 }));
  b.add(ztKante(+(P + 0.12).toFixed(3), 0.1, +(P + 0.12).toFixed(3)), S.h, ztQ(BAU3_STONE, { parent: M, p: [0, Hp + 0.03, 0] }));
  const y = Hp + 0.08;
  const e = P / 2 - 0.05;
  if (st === 2) {
    b.add(ztStumpf(+(P + 0.06).toFixed(3), +(P + 0.06).toFixed(3), 0.1, 0.1, 0.24), S.s, ztQ(BAU3_STONE, { parent: M, p: [0, y, 0], top: S.h, topK: 0.4 }));
    b.add(ztFase(0.17, 0.17, 0.17, 0.04), S.h, ztQ(BAU3_STONE, { parent: M, p: [0, y + 0.3, 0] }));
  } else if (st <= 5) {
    for (const [x, z] of ztEcken(e)) {
      b.add(ztFase(0.2, 0.22, 0.2, 0.02, 'u'), S.s, ztQ(BAU3_STONE, { parent: M, p: [x, y + 0.1, z] }));
      b.add(ztKante(0.24, 0.045, 0.24), st === 5 ? ZT_GOLD : S.h, st === 5 ? { parent: M, p: [x, y + 0.23, z] } : ztQ(BAU3_STONE, { parent: M, p: [x, y + 0.23, z] }));
      if (st === 4) b.add(ztStumpf(0.07, 0.07, 0.006, 0.006, 0.22), ZT_EISEN, { parent: M, p: [x, y + 0.25, z] });
    }
    if (st >= 4) {
      const c = st === 4 ? ZT_EISEN : ZT_GOLD;
      b.add(ztKante(+(P + 0.07).toFixed(3), 0.08, +(P + 0.07).toFixed(3)), c, { parent: M, p: [0, H * 0.66, 0] });
    }
    if (st === 5) {
      // Zeltdach in Blau mit goldener Kugel
      b.add(ztStumpf(+(P - 0.06).toFixed(3), +(P - 0.06).toFixed(3), 0.04, 0.04, 0.52), ZT_BLAU, bauRoof3({ parent: M, p: [0, y + 0.06, 0] }));
      b.add(sphere3(0.065, 8, 6), ZT_GOLD, { parent: M, p: [0, y + 0.62, 0] });
    }
  } else if (st <= 7) {
    const c = st === 6 ? ZT_EISEN : '#eaf1f8';
    b.add(ztStumpf(+(P + 0.02).toFixed(3), +(P + 0.02).toFixed(3), 0.03, 0.03, 0.42), S.s, ztQ(t, { parent: M, p: [0, y, 0] }));
    b.add(ztStumpf(0.07, 0.07, 0.006, 0.006, 0.34), c, { parent: M, p: [0, y + 0.36, 0] });
    for (const [x, z] of ztEcken(e + 0.03)) b.add(ztStumpf(0.075, 0.075, 0.006, 0.006, 0.28), c, { parent: M, p: [x, y, z] });
    for (const yb of [0.34, H * 0.8]) b.add(ztKante(+(P + 0.1).toFixed(3), 0.1, +(P + 0.1).toFixed(3)), st === 6 ? ZT_EISEN : '#e3ebf3', ztQ(t, { parent: M, p: [0, yb, 0] }));
  } else {
    // Seelenstein: Klauen halten einen großen Kristall
    const K = kristallPal3('#b98cff', '#1e1250');
    for (const [x, z] of ztEcken(e)) b.add(ztStumpf(0.14, 0.14, 0.03, 0.03, 0.32), S.d, { parent: ztLage(M, [x, y, z], [z * -0.5, 0, x * 0.5]) });
    kristall3(b, ztLage(M, [0, y + 0.16, 0], [0, 0.5, 0]), 0.12, 0.34, K, { v: 2, both: true, tip: 2, tipLow: 0.7 });
  }
}
function ztSteinmauer(b, M, mask, st, dmg, pf) {
  const S = ztStufe(st);
  const Z = ztZuege(M, mask);
  const gerade = ztGerade(mask);
  Z.forEach(({ A, x0, x1, aus }, zi) => {
    if (!dmg || zi) return ztZug(b, A, st, x0, x1, aus);
    // beschädigt: vom ersten Zug steht ein Teil noch ganz, daneben klafft eine Bresche bis zur halben Höhe
    const xm = gerade ? 0.02 : x0 + 0.1;
    if (xm > x0 + 0.05) ztZug(b, A, st, x0, xm, aus.replace('e', ''));
    const L = +(x1 - xm).toFixed(3);
    const W = S.W;
    b.add(ztStumpf(L, +(W + 0.22).toFixed(3), L, +(W + 0.14).toFixed(3), 0.2), S.d, ztQ(BAU3_QUADER, { parent: A, p: [(xm + x1) / 2, 0, 0] }));
    for (const [f, h] of [[0.17, 0.62], [0.5, 0.36], [0.83, 0.52]]) b.add(ztStumpf(+(L / 3).toFixed(3), +(W + 0.1).toFixed(3), +(L / 3 - 0.02).toFixed(3), +(W + 0.05).toFixed(3), +(S.H * h).toFixed(3)), S.s, ztQ(S.t, { parent: A, p: [xm + L * f, 0, 0], shade: 0.14, top: S.d, topK: 0.5 }));
    ztBrocken(b, A, S, [[xm + L * 0.2, S.H * 0.62 + 0.05, 0.05, 0.19, 0.3], [xm + L * 0.55, S.H * 0.36 + 0.05, -0.06, 0.2, 1.7], [xm + L * 0.85, S.H * 0.52 + 0.04, 0.04, 0.15, 2.6],
      [xm + L * 0.3, 0.08, W / 2 + 0.2, 0.2, 0.8], [xm + L * 0.75, 0.06, W / 2 + 0.26, 0.15, 1.9], [xm + L * 0.5, 0.07, -W / 2 - 0.2, 0.18, 2.4]]);
  });
  if (!gerade) ztPfeiler(b, M, st);
  else if (pf && !dmg) {
    // Strebepfeiler auf beiden Seiten (jede dritte Kachel), ab der Zitadelle mit Wappentuch
    const { A } = Z[0];
    for (const s of [-1, 1]) {
      const F = s > 0 ? A : ztDreh(A, Math.PI);
      b.add(ztKeil(0.26, +(S.H * 0.86).toFixed(3), 0.24, 0.07), S.s, ztQ(S.t, { parent: F, p: [0, 0, S.W / 2], shade: 0.14 }));
      b.add(ztKante(0.32, 0.12, 0.34), S.d, ztQ(BAU3_STONE, { parent: F, p: [0, 0.06, S.W / 2 + 0.12] }));
      if (st === 5) {
        b.add(ztTuch(0.3, 0.72, 0.1), '#2f5597', { parent: F, p: [0, S.H - 0.02, S.W / 2 + 0.14], r: [-0.1, 0, 0], mat: 'detail' });
        b.add(ztKante(0.36, 0.045, 0.05), ZT_GOLD, { parent: F, p: [0, S.H, S.W / 2 + 0.13] });
      }
    }
  }
}
// eingeschlagen: Reste der Wand und Schutt
function ztSchutt(b, M, st, mask, k) {
  const S = ztStufe(st);
  if (st === 1) {
    for (const [x, z, h, i] of [[0, 0, 0.34, 0], [0.25, 0.02, 0.18, 1], [-0.25, 0.01, 0.24, 2]]) b.add(cyl3(0.08, 0.12, h, 7), ZT_HOLZ[i], ztQ(BAU3_HOLZ, { parent: M, p: [x, h / 2, z], top: ZT_HOLZ_HELL, topK: 0.8 }));
    for (const [x, z, l, r, y] of [[0.1, 0.24, 0.86, 0.5, 0.1], [-0.14, -0.2, 0.74, -0.8, 0.09], [-0.05, 0.12, 0.6, 1.5, 0.25]]) b.add(cyl3(0.1, 0.11, l, 7), ZT_HOLZ[(l * 10 | 0) % 4], ztQ(BAU3_BALKEN, { parent: M, p: [x, y, z], r: [0, r, Math.PI / 2] }));
    return;
  }
  for (const { A, x0, x1 } of ztZuege(M, mask)) {
    const L = +(x1 - x0).toFixed(3);
    b.add(ztStumpf(L, +(S.W + 0.2).toFixed(3), L, +(S.W + 0.02).toFixed(3), 0.2), S.d, ztQ(BAU3_QUADER, { parent: A, p: [(x0 + x1) / 2, 0, 0] }));
  }
  b.add(ztStumpf(0.5, 0.5, 0.34, 0.3, 0.36), S.s, ztQ(BAU3_STONE, { parent: M, r: [0, k, 0], top: S.d, topK: 0.5 }));
  const L = [];
  for (let i = 0; i < 11; i++) {
    const a = i * 2.39 + k;
    const r = 0.16 + (i % 4) * 0.1;
    L.push([Math.cos(a) * r, 0.34 - r * 0.62 + (i % 3) * 0.03, Math.sin(a) * r, 0.13 + (i % 4) * 0.04, i * 0.73 + 0.2]);
  }
  ztBrocken(b, M, S, L);
}
// Tor: zwei Pfeiler, Bogen (Stein) bzw. Strohdach (Holz) darüber; die Flügel sind eigene, bewegliche Teile (ztTuerme3, zuhause-turmkraft.js)
const ZT_TOR_H = 1.12;
function ztTor(b, M, st, kap, dmg, k) {
  const S = ztStufe(st);
  if (kap) {
    ztSchutt(b, M, st, 5, k);
    for (let i = 0; i < 4; i++) b.add(ztKante(0.14, 0.05, 0.86 - i * 0.12), ZT_HOLZ[i], ztQ(BAU3_HOLZ, { parent: M, p: [-0.27 + i * 0.18, 0.3 - i * 0.03, 0.22 + (i % 2) * 0.08], r: [0.25, 0.35 * (i - 1.5), 0.1] }));
    return;
  }
  if (st === 1) {
    for (const s of [-1, 1]) {
      ztPfahl(b, M, s * 0.43, 0, 1.56, 0.13, s + 1);
      ztPfahl(b, M, s * 0.43, 0.2, 0.9, 0.1, s + 2);
      ztPfahl(b, M, s * 0.43, -0.2, 0.9, 0.1, s + 3);
      for (const y of [0.4, 0.8]) b.add(ztKante(0.07, 0.07, 0.62), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: M, p: [s * 0.43, y, 0] }));
      ztStab(b, M, [s * 0.42, 0.9, 0], [s * 0.2, 1.26, 0], 0.035, ZT_DUNKEL, { kant: true });
    }
    b.add(ztKante(1.16, 0.13, 0.16), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: M, p: [0, 1.32, 0] }));
    // kleines Strohdach
    for (const s of [-1, 1]) ztStab(b, M, [s * 0.43, 1.4, 0.3], [s * 0.43, 1.4, -0.3], 0.04, ZT_HOLZ[1], { kant: true, o: ztQ(BAU3_BALKEN) });
    b.add(ztStumpf(1.36, 0.8, 1.2, 0.05, 0.4), '#d8b765', ztQ(BAU3_STROH, { parent: M, p: [0, 1.42, 0] }));
    b.add(cyl3(0.05, 0.05, 1.28, 6), '#b0904a', { parent: M, p: [0, 1.82, 0], r: [0, 0, Math.PI / 2], mat: 'detail' });
  } else {
    const D = +(S.W + 0.24).toFixed(3);
    const Hp = S.H + 0.5;
    const metall = st === 6 || st === 7;
    const pf = (s) => {
      const x = s * 0.44;
      b.add(ztStumpf(0.38, +(D + 0.1).toFixed(3), 0.32, +(D + 0.02).toFixed(3), 0.24), S.d, ztQ(BAU3_QUADER, { parent: M, p: [x, 0, 0] }));
      b.add(ztStumpf(0.28, D, 0.26, +(D - 0.04).toFixed(3), Hp), S.s, ztQ(S.t, { parent: M, p: [x, 0, 0], shade: 0.14 }));
      b.add(ztKante(0.36, 0.09, +(D + 0.06).toFixed(3)), S.h, ztQ(BAU3_STONE, { parent: M, p: [x, Hp + 0.03, 0] }));
      // Kopf: Zeltdach (2, 5), Zinnen mit Stacheln (3, 4), Metallspitze (6, 7), Kristall (8)
      if (st === 2 || st === 5) {
        b.add(ztStumpf(0.38, +(D + 0.08).toFixed(3), 0.04, +(D * 0.34).toFixed(3), 0.36), st === 2 ? ZT_ZIEGEL : ZT_BLAU, bauRoof3({ parent: M, p: [x, Hp + 0.07, 0] }));
        if (st === 5) b.add(sphere3(0.055, 8, 6), ZT_GOLD, { parent: M, p: [x, Hp + 0.47, 0] });
      } else if (st <= 4) for (const z of [-1, 1]) {
        b.add(ztFase(0.26, 0.2, 0.2, 0.02, 'u'), S.s, ztQ(BAU3_STONE, { parent: M, p: [x, Hp + 0.17, z * (D / 2 - 0.1)] }));
        if (st === 4) b.add(ztStumpf(0.07, 0.07, 0.006, 0.006, 0.22), ZT_EISEN, { parent: M, p: [x, Hp + 0.26, z * (D / 2 - 0.1)] });
      } else if (metall) {
        b.add(ztStumpf(0.3, +(D - 0.02).toFixed(3), 0.03, 0.03, 0.4), S.s, ztQ(S.t, { parent: M, p: [x, Hp + 0.07, 0] }));
        b.add(ztStumpf(0.06, 0.06, 0.006, 0.006, 0.3), st === 6 ? ZT_EISEN : '#eaf1f8', { parent: M, p: [x, Hp + 0.42, 0] });
      } else {
        const K = kristallPal3('#b98cff', '#1e1250');
        kristall3(b, ztLage(M, [x, Hp + 0.06, 0], [0, s, 0]), 0.1, 0.3, K, { v: 1 + s, tip: 2 });
        for (const z of [-1, 1]) kristall3(b, ztLage(M, [x, Hp + 0.06, z * 0.17], [z * 0.4, 0, 0]), 0.055, 0.16, K, { v: 2, tip: 1.8, lod: 1 });
      }
      // Fackel an beiden Seiten
      for (const z of [-1, 1]) {
        const F = z > 0 ? M : ztDreh(M, Math.PI);
        const fx = x * z;
        ztStab(b, F, [fx, 0.92, D / 2], [fx, 1.12, D / 2 + 0.1], 0.022, ZT_EISEN, { kant: true, o: { mat: 'detail' } });
        b.add(ztFlamme(0.18, 0.055), st === 8 ? '#c79bff' : '#ff9a3a', { parent: F, p: [fx, 1.12, D / 2 + 0.1], mat: 'glow' });
        b.add(ztFlamme(0.11, 0.032), st === 8 ? '#f0e0ff' : '#ffe9a0', { parent: F, p: [fx, 1.12, D / 2 + 0.125], mat: 'glow' });
      }
    };
    pf(-1);
    pf(1);
    // Bogen aus Keilsteinen und Wand darüber
    const yb = ZT_TOR_H - 0.3;
    const Db = +(S.W + 0.1).toFixed(3);
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI;
      b.add(ztKante(0.17, 0.11, Db), i === 3 && st >= 5 ? (st === 5 ? ZT_GOLD : S.h) : i % 2 ? S.h : S.s, ztQ(metall ? S.t : BAU3_STONE, { parent: M, p: [Math.cos(a) * 0.32, yb + Math.sin(a) * 0.36, 0], r: [0, 0, a - Math.PI / 2] }));
    }
    const yo = ZT_TOR_H + 0.04;
    const ho = +(S.H + 0.26 - yo).toFixed(3);
    b.add(ztKante(0.66, ho, +(Db - 0.06).toFixed(3)), S.s, ztQ(S.t, { parent: M, p: [0, yo + ho / 2, 0] }));
    for (const s of [-1, 1]) b.add(ztKante(0.12, 0.3, +(Db - 0.06).toFixed(3)), S.s, ztQ(BAU3_STONE, { parent: M, p: [s * 0.27, ZT_TOR_H - 0.04, 0] }));
    b.add(ztKante(0.66, 0.08, +(Db + 0.04).toFixed(3)), S.h, ztQ(BAU3_STONE, { parent: M, p: [0, S.H + 0.28, 0] }));
    if (st >= 3 && st <= 5) for (const x of [-0.17, 0.17]) for (const z of [-1, 1]) b.add(ztFase(0.17, 0.18, 0.13, 0.018, 'u'), S.s, ztQ(BAU3_STONE, { parent: M, p: [x, S.H + 0.4, z * (Db / 2 - 0.05)] }));
    if (st >= 4) for (const z of [0, Math.PI]) {
      const F = z ? ztDreh(M, z) : M;
      b.add(ztFase(0.2, 0.24, 0.04, 0.03), st === 5 ? ZT_GOLD : st === 8 ? '#8a5ad8' : ZT_EISEN, { parent: F, p: [0, yo + ho * 0.55, Db / 2 - 0.02] });
      b.add(ztFase(0.1, 0.12, 0.03, 0.02), st === 5 ? ZT_BLAU : st === 8 ? '#e4ccff' : '#9aa2ae', { parent: F, p: [0, yo + ho * 0.55, Db / 2 + 0.005], mat: st === 8 ? 'glow' : 'detail' });
    }
  }
  if (dmg) {
    ztBrocken(b, M, S, [[0.36, 0.08, 0.42, 0.2, 0.5], [-0.3, 0.06, 0.46, 0.15, 1.6], [0.1, 0.05, 0.5, 0.12, 2.7]]);
    for (const [x, y, r, l] of [[-0.43, 0.9, 0.5, 0.36], [-0.4, 0.62, -0.5, 0.26], [0.44, 0.5, 0.6, 0.3]]) b.add(tinyBox(0.03, l, 0.02), '#221e1b', { parent: M, p: [x, y, (st === 1 ? 0.13 : S.W / 2 + 0.12) + 0.004], r: [0, 0, r], mat: 'detail' });
  }
}

// --- Türme in 3D -----------------------------------------------------------------------------------------------------
// Tür mit Rahmen, Bogenstein und Stufe (Blick nach +z, f Vorderkante)
function ztTuer(b, M, f, C) {
  b.add(ztKante(0.34, 0.09, 0.2), C.d, ztQ(BAU3_STONE, { parent: M, p: [0, 0.045, f + 0.08] }));
  b.add(ztKante(0.26, 0.5, 0.05), ZT_HOLZ[1], ztQ(BAU3_BRETTER, { parent: M, p: [0, 0.34, f] }));
  for (const y of [0.22, 0.46]) b.add(tinyBox(0.25, 0.035, 0.07), ZT_EISEN, { parent: M, p: [0, y, f], mat: 'detail' });
  b.add(sphere3(0.022, 6, 5), ZT_GOLD, { parent: M, p: [0.08, 0.34, f + 0.035], mat: 'detail' });
  for (const s of [-1, 1]) for (const [y, h] of [[0.16, 0.2], [0.36, 0.17], [0.53, 0.15]]) b.add(ztFase(0.09, h, 0.1, 0.012), (y * 100 | 0) % 2 ? C.s : C.h, ztQ(BAU3_STONE, { parent: M, p: [s * 0.17, y, f] }));
  for (const [x, y, r] of [[-0.12, 0.65, 0.6], [0.12, 0.65, -0.6]]) b.add(ztFase(0.17, 0.09, 0.1, 0.012), C.h, ztQ(BAU3_STONE, { parent: M, p: [x, y, f], r: [0, 0, r] }));
  b.add(ztFase(0.1, 0.14, 0.12, 0.014), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, 0.71, f] }));
}
// Schießscharte mit hellem Rahmen; licht: Farbe des Scheins von innen
function ztScharte(b, M, y, f, C, licht, g = 1) {
  b.add(ztFase(+(0.19 * g).toFixed(3), +(0.4 * g).toFixed(3), 0.07, 0.015), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, y, f] }));
  b.add(tinyBox(+(0.075 * g).toFixed(3), +(0.29 * g).toFixed(3), 0.05), licht || '#1b1917', { parent: M, p: [0, y, f + 0.016], mat: licht ? 'glow' : 'detail' });
}
// Eckquader: abwechselnd lange und kurze helle Steine an den vier Kanten eines eckigen Schafts (hb(y) halbe Breite)
function ztEckquader(b, M, y0, y1, hb, farbe) {
  let i = 0;
  for (let y = y0 + 0.1; y < y1 - 0.05; y += 0.2) {
    const w = hb(y);
    const l = i++ % 2;
    for (const [sx, sz] of ztEcken(1)) b.add(tinyBox(l ? 0.24 : 0.15, 0.185, l ? 0.15 : 0.24), farbe, { parent: M, p: [sx * (w - (l ? 0.11 : 0.065)), y, sz * (w - (l ? 0.065 : 0.11))], mat: 'detail' });
  }
}
// eckige Krone: Kragsteine, Platte, Bohlenboden, Brüstung, Zinnen. y Höhe der Plattform, W halbe Breite, B halbe Breite
// des Schafts; o: ecken [Ecken ohne Zinne, dort sitzt ein Erker], kappe Farbe der Deckplatten, dmg
function ztKrone(b, M, C, y, W, B, o = {}) {
  const R = (v) => +v.toFixed(3);
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    for (const x of [-0.75, -0.25, 0.25, 0.75]) b.add(ztKeil(0.13, 0.26, 0.05, R(W - B + 0.02)), C.h, ztQ(BAU3_STONE, { parent: A, p: [x * W * 0.86, y - 0.36, B - 0.02] }));
    // Brüstung: vorn und hinten über die ganze Breite, seitlich dazwischen (sonst lägen die Ecken doppelt)
    const L = s % 2 ? 2 * W - 0.26 : 2 * W;
    b.add(ztKante(R(L), 0.18, 0.13), C.s, ztQ(C.b, { parent: A, p: [0, y + 0.09, W - 0.065] }));
    if (o.dmg && s === 0) continue;
    b.add(ztFase(0.28, 0.25, 0.15, 0.022, 'u'), C.s, ztQ(BAU3_STONE, { parent: A, p: [0, y + 0.29, W - 0.068] }));
    b.add(ztKante(0.33, 0.05, 0.2), o.kappe || C.h, o.kappe ? { parent: A, p: [0, y + 0.435, W - 0.068] } : ztQ(BAU3_STONE, { parent: A, p: [0, y + 0.435, W - 0.068] }));
  }
  b.add(ztKante(2 * W, 0.12, 2 * W), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, y - 0.05, 0] }));
  b.add(ztKante(R(2 * W - 0.24), 0.03, R(2 * W - 0.24)), '#8a6846', ztQ(BAU3_BRETTER, { parent: M, p: [0, y + 0.02, 0] }));
  ztEcken(W - 0.13).forEach(([x, z], i) => {
    if ((o.ecken && o.ecken.includes(i)) || (o.dmg && i === 0)) return;
    b.add(ztFase(0.27, 0.3, 0.27, 0.025, 'u'), C.s, ztQ(BAU3_STONE, { parent: M, p: [x, y + 0.31, z] }));
    b.add(ztKante(0.32, 0.05, 0.32), o.kappe || C.h, o.kappe ? { parent: M, p: [x, y + 0.48, z] } : ztQ(BAU3_STONE, { parent: M, p: [x, y + 0.48, z] }));
    if (o.dorn) b.add(ztStumpf(0.08, 0.08, 0.006, 0.006, 0.26), o.dorn, { parent: M, p: [x, y + 0.5, z] });
  });
}
// runde Krone: Kragsteine im Kreis, Ring, Boden und Zinnen; R Radius der Platte, B Radius des Schafts
function ztRundkrone(b, M, C, y, R, B, n, o = {}) {
  for (const [x, z, a] of ztKreis(12, B - 0.03)) b.add(ztKeil(0.12, 0.26, 0.05, +(R - B + 0.03).toFixed(3)), C.h, ztQ(BAU3_STONE, { parent: M, p: [x, y - 0.36, z], r: [0, a, 0] }));
  b.add(lathe3('ztring' + R, [[R - 0.16, -0.1], [R, -0.1], [R + 0.015, -0.04], [R + 0.015, 0.02], [R - 0.02, 0.04], [R - 0.02, 0.18], [R - 0.14, 0.18], [R - 0.14, 0]], 18), C.s, ztQ(C.b, { parent: M, p: [0, y, 0] }));
  b.add(cyl3(R - 0.12, R - 0.12, 0.05, 18), '#8a6846', ztQ(BAU3_BRETTER, { parent: M, p: [0, y, 0] }));
  ztKreis(n, R - 0.08, Math.PI / n).forEach(([x, z, a], i) => {
    if (o.dmg && (i === 0 || i === n - 1)) return;
    b.add(ztFase(0.24, 0.24, 0.15, 0.022, 'u'), C.s, ztQ(BAU3_STONE, { parent: M, p: [x, y + 0.28, z], r: [0, a, 0] }));
    b.add(ztKante(0.28, 0.05, 0.2), o.kappe || C.h, o.kappe && !o.stein ? { parent: M, p: [x, y + 0.42, z], r: [0, a, 0] } : ztQ(BAU3_STONE, { parent: M, p: [x, y + 0.42, z], r: [0, a, 0] }));
  });
}
// Erker mit Spitzdach an einer Ecke der Krone
function ztErker(b, M, C, x, z, y, dach, knauf, licht) {
  const A = ztLage(M, [x, y, z]);
  b.add(lathe3('zterk', [[0.02, -0.44], [0.11, -0.28], [0.19, -0.1], [0.19, 0]], 10), C.h, ztQ(BAU3_STONE, { parent: A }));
  b.add(cyl3(0.175, 0.18, 0.66, 12), C.s, ztQ(BAU3_STONE, { parent: A, p: [0, 0.32, 0] }));
  b.add(cyl3(0.2, 0.2, 0.05, 12), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, 0.62, 0] }));
  const w = Math.atan2(x, z);
  for (const a of [w, w + Math.PI / 2, w - Math.PI / 2, 0]) b.add(tinyBox(0.055, 0.2, 0.03), licht || '#1b1917', { parent: ztDreh(A, a), p: [0, 0.38, 0.172], mat: licht ? 'glow' : 'detail' });
  b.add(lathe3('ztkegel', [[0.27, 0], [0.24, 0.06], [0.13, 0.36], [0.03, 0.68], [0, 0.72]], 12), dach, bauRoof3({ parent: A, p: [0, 0.63, 0], shade: 0.15 }));
  b.add(sphere3(0.045, 7, 5), knauf, { parent: A, p: [0, 1.36, 0] });
  b.add(ztStumpf(0.03, 0.03, 0.004, 0.004, 0.2), knauf, { parent: A, p: [0, 1.38, 0], mat: 'detail' });
}
// Banner an der Wand mit Zeichen (0 Pfeil, 1 Kristall, 2 Flamme)
function ztBanner(b, M, y, f, farbe, rand, ai, w = 0.36, h = 0.95) {
  b.add(ztKante(w + 0.1, 0.045, 0.06), rand, { parent: M, p: [0, y, f + 0.03] });
  for (const s of [-1, 1]) b.add(sphere3(0.034, 6, 5), rand, { parent: M, p: [s * (w / 2 + 0.05), y, f + 0.03], mat: 'detail' });
  b.add(ztTuch(w, h, 0.14), rand, { parent: M, p: [0, y - 0.01, f + 0.03], mat: 'detail' });
  b.add(ztTuch(w - 0.07, h - 0.05, 0.14), farbe, { parent: M, p: [0, y - 0.01, f + 0.036], mat: 'detail', shade: 0.25 });
  const F = ztLage(M, [0, y - h * 0.44, f + 0.045]);
  if (ai === 1) {
    for (let k = 0; k < 3; k++) b.add(tinyBox(0.026, 0.25, 0.01), '#f2fbff', { parent: F, r: [0, 0, (k * Math.PI) / 3], mat: 'detail' });
    b.add(tinyBox(0.07, 0.07, 0.014), ZT_SILBER, { parent: F, r: [0, 0, Math.PI / 4], mat: 'detail' });
  } else if (ai === 2) {
    b.add(horn3(0.27, 0.075, 6), '#ffb347', { parent: F, p: [0, -0.12, 0], s: [1, 1, 0.2], mat: 'glow' });
    for (const s of [-1, 1]) b.add(horn3(0.17, 0.05, 5), '#ff8a3a', { parent: F, p: [s * 0.05, -0.12, 0.002], r: [0, 0, -s * 0.3], s: [1, 1, 0.2], mat: 'glow' });
  } else {
    b.add(tinyBox(0.024, 0.28, 0.01), rand, { parent: F, mat: 'detail' });
    b.add(ztStumpf(0.12, 0.012, 0.006, 0.012, 0.12), rand, { parent: F, p: [0, 0.1, 0], mat: 'detail' });
    for (const s of [-1, 1]) for (const q of [0, 0.05]) b.add(tinyBox(0.07, 0.02, 0.01), rand, { parent: F, p: [s * 0.03, -0.12 + q, 0], r: [0, 0, s * 0.7], mat: 'detail' });
  }
}
// Fahnenmast (die Fahne weht: ztFahne3, zuhause-turmkraft.js); Fuß bei p, h hoch
function ztMast(b, M, p, h, farbe, knauf) {
  b.add(cyl3(0.018, 0.026, h, 6), farbe, { parent: M, p: [p[0], p[1] + h / 2, p[2]] });
  b.add(sphere3(0.045, 7, 5), knauf, { parent: M, p: [p[0], p[1] + h + 0.02, p[2]] });
}
// Lage und Farben der Fahnen je Code: [x, y, z der Mastspitze, Länge, Höhe, Tuch, Saum]
function ztFahnen(ai, st) {
  if (ai === 0) {
    const y = ZT_PH[0][st];
    if (st === 1) return [[0, y + 2.42, 0, 0.52, 0.26, '#c8452f', '#f1d48a']];
    if (st === 2) return [[0, y + 1.5, -0.5, 0.6, 0.32, '#c8452f', '#f1d48a']];
    if (st === 3) return [[-0.49, y + 1.55, -0.49, 0.7, 0.36, '#c8452f', '#f1d48a']];
    if (st === 4) return [[0, y + 1.75, -0.54, 0.78, 0.42, '#8a2730', '#c9ced6']];
    return [[-0.49, y + 2.05, -0.49, 0.7, 0.36, '#2f5db0', '#f1d48a'], [0.49, y + 2.05, -0.49, 0.7, 0.36, '#2f5db0', '#f1d48a']];
  }
  return [];
}
// Schaden: Risse, Ruß, ein Loch und Brocken am Fuß (f Vorderkante unten, B halbe Breite)
function ztTurmSchaden(b, M, C, H, B) {
  const f = B + 0.012;
  for (const [x, y, r, l] of [[-0.16, H * 0.78, 0.6, 0.36], [-0.06, H * 0.64, -0.5, 0.3], [0.2, H * 0.36, 0.8, 0.32], [0.12, H * 0.24, -0.4, 0.24]]) b.add(tinyBox(0.035, l, 0.05), '#221e1b', { parent: M, p: [x, y, f - 0.01], r: [0, 0, r], mat: 'detail' });
  for (const [x, y, s] of [[-0.24, H * 0.5, 0.2], [-0.08, H * 0.53, 0.16], [-0.18, H * 0.44, 0.15]]) b.add(ztFase(s, s, 0.06, 0.03), '#1c1917', { parent: M, p: [x, y, f - 0.012], r: [0, 0, x * 5], mat: 'detail' });
  ztBrocken(b, M, C, [[0.52, 0.09, 0.44, 0.24, 0.3], [-0.46, 0.08, 0.5, 0.2, 1.2], [0.12, 0.07, 0.62, 0.17, 2.1], [-0.16, 0.05, 0.68, 0.12, 2.7], [0.6, 0.06, 0.1, 0.15, 3.4]]);
}
// Pfeiltürme: 1 Holzgerüst mit Strohdach, 2 runder Steinturm, 3 Wehrturm mit Treppenerker, 4 Bollwerk mit zwei Erkern,
// 5 Zitadellenturm mit vier Erkern und Gold. Oben steht die Armbrust (ztTuerme3, zuhause-turmkraft.js)
function ztPfeilturm(b, M, st, dmg) {
  const H = ZT_PH[0][st];
  if (st === 1) return ztHolzturm(b, M, H, dmg);
  const C = Object.assign({ b: st === 2 ? BAU3_RUND : BAU3_QUADER }, ztStufe(st));
  if (st === 2) {
    b.add(lathe3('ztschaft2', [[0.55, 0], [0.55, 0.12], [0.49, 0.2], [0.455, 0.6], [0.43, 1.2], [0.42, H - 0.1]], 18), C.s, ztQ(BAU3_RUND, { parent: M, shade: 0.12 }));
    b.add(lathe3('ztband2', [[0.43, 0], [0.485, 0.02], [0.485, 0.09], [0.43, 0.11]], 18), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, 1.22, 0] }));
    ztTuer(b, M, 0.485, C);
    for (const [a, y] of [[0, 1.62], [Math.PI / 2, 0.95], [-Math.PI / 2, 0.95], [Math.PI, 1.62], [Math.PI / 2, 1.75], [-Math.PI / 2, 1.75]]) ztScharte(b, ztDreh(M, a), y, 0.425, C);
    ztRundkrone(b, M, C, H, 0.62, 0.42, 8, { dmg });
    ztMast(b, M, [0, H, -0.5], 1.5, ZT_HOLZ[1], ZT_GOLD);
    // Efeu am Schaft
    for (const [a, y, r] of [[0.75, 0.2, 0.17], [0.95, 0.46, 0.14], [0.68, 0.7, 0.11], [1.0, 0.8, 0.09], [-2.2, 0.3, 0.17], [-2.4, 0.6, 0.13]]) b.add(sphere3(1, 7, 5), a > 0.8 ? '#4f7f3a' : '#3f6d31', { parent: ztDreh(M, a), p: [0, y, 0.49 - y * 0.04], s: [r, r * 1.05, 0.05], mat: 'detail' });
    if (dmg) ztTurmSchaden(b, M, C, H, 0.43);
    return;
  }
  const w0 = 0.5;
  const w1 = 0.4;
  const hb = (y) => w0 - (w0 - w1) * (y / H);
  b.add(ztStumpf(1.12, 1.12, 1.04, 1.04, 0.2), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(w0 * 2, w0 * 2, w1 * 2, w1 * 2, H - 0.08), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.14 }));
  ztEckquader(b, M, 0.2, H - 0.36, hb, st === 4 ? C.d : C.h);
  ztTuer(b, M, hb(0.3) - 0.01, C);
  const licht = st === 5 ? '#ffd98a' : null;
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const A = ztDreh(M, a);
    ztScharte(b, A, 0.95, hb(0.95) + 0.005, C, licht);
    ztScharte(b, A, H * 0.68, hb(H * 0.68) + 0.005, C, licht);
  }
  // Gesims, ab Bollwerk Eisen- bzw. Goldbänder
  b.add(ztKante(+(hb(1.24) * 2 + 0.09).toFixed(3), 0.08, +(hb(1.24) * 2 + 0.09).toFixed(3)), st === 5 ? ZT_GOLD : C.h, st === 5 ? { parent: M, p: [0, 1.24, 0] } : ztQ(BAU3_STONE, { parent: M, p: [0, 1.24, 0] }));
  if (st === 4) for (const y of [0.84, H - 0.5]) {
    const w = +(hb(y) * 2 + 0.05).toFixed(3);
    b.add(ztKante(w, 0.1, w), ZT_EISEN, { parent: M, p: [0, y, 0] });
    for (let s = 0; s < 4; s++) for (const x of [-0.32, -0.11, 0.11, 0.32]) b.add(tinyBox(0.055, 0.055, 0.04), '#8b939e', { parent: ztDreh(M, (s * Math.PI) / 2), p: [x, y, w / 2 + 0.01], mat: 'detail' });
  }
  if (st === 3) {
    ztScharte(b, M, H * 0.72, hb(H * 0.72) + 0.005, C);
    ztKrone(b, M, C, H, 0.63, w1, { dmg, ecken: [3] });
    ztErker(b, M, C, 0.5, -0.5, H, ZT_ZIEGEL, ZT_GOLD);
    ztMast(b, M, [-0.49, H + 0.45, -0.49], 1.1, ZT_HOLZ[1], ZT_GOLD);
    // Holzschilde an der Brüstung
    for (const [a, c, c2] of [[0, '#b8402a', '#f1d48a'], [Math.PI / 2, '#2f5db0', '#f1d48a'], [-Math.PI / 2, '#2f5db0', '#f1d48a']]) {
      const A = ztLage(ztDreh(M, a), [0, H + 0.02, 0.645], [Math.PI / 2 - 0.1, 0, 0]);
      b.add(cyl3(0.16, 0.16, 0.035, 14), c2, { parent: A });
      b.add(cyl3(0.13, 0.13, 0.05, 14), c, { parent: A, mat: 'detail' });
      b.add(sphere3(0.045, 7, 5), '#d5dbe2', { parent: A, p: [0, 0.025, 0], mat: 'detail' });
    }
  } else if (st === 4) {
    ztBanner(b, M, H - 0.62, hb(H - 1) + 0.03, '#8a2730', '#c9ced6', 0);
    ztKrone(b, M, C, H, 0.65, w1, { dmg, ecken: [2, 3], dorn: ZT_EISEN });
    for (const x of [-0.52, 0.52]) ztErker(b, M, C, x, -0.52, H, ZT_SCHIEFER, '#aab2bd');
    ztMast(b, M, [0, H, -0.54], 1.75, ZT_EISEN, '#aab2bd');
  } else {
    ztBanner(b, M, H - 0.62, hb(H - 1) + 0.03, '#2f5db0', ZT_GOLD, 0);
    ztKrone(b, M, C, H, 0.65, w1, { dmg, ecken: [0, 1, 2, 3], kappe: ZT_GOLD });
    for (const [i, [x, z]] of ztEcken(0.53).entries()) if (!dmg || i) ztErker(b, M, C, x, z, H, ZT_BLAU, ZT_GOLD, '#ffd98a');
  }
  if (dmg) ztTurmSchaden(b, M, C, H, hb(H * 0.5));
}
function ztHolzturm(b, M, H, dmg) {
  const e = (y) => 0.43 - 0.1 * (y / H);
  const eck = (sx, sz, y) => [sx * e(y), y, sz * e(y)];
  const BK = ztQ(BAU3_BALKEN);
  ztEcken(1).forEach(([sx, sz], i) => {
    b.add(ztFase(0.27, 0.16, 0.27, 0.035), '#948d80', ztQ(BAU3_STONE, { parent: M, p: [sx * 0.43, 0.06, sz * 0.43] }));
    ztStab(b, M, eck(sx, sz, 0.08), eck(sx, sz, H), 0.07, ZT_HOLZ[i], { r2: 0.06 });
  });
  // Riegel und Kreuzstreben; vorn in den unteren Feldern die Leiter
  const Y = [0.14, 0.82, 1.48, H - 0.06];
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    for (let i = 0; i < 4; i++) if (i && i < 3) b.add(ztKante(+(e(Y[i]) * 2 + 0.16).toFixed(3), 0.08, 0.06), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: A, p: [0, Y[i], e(Y[i]) + 0.05] }));
    for (let i = 0; i < 3; i++) {
      if (s === 0 && i < 2) continue;
      for (const q of [-1, 1]) ztStab(b, A, [-q * e(Y[i]), Y[i] + 0.03, e(Y[i]) + 0.03], [q * e(Y[i + 1]), Y[i + 1] - 0.03, e(Y[i + 1]) + 0.03], 0.026, ZT_HOLZ[3], { kant: true, o: BK });
    }
  }
  for (const s of [-1, 1]) ztStab(b, M, [s * 0.13, 0.02, 0.56], [s * 0.12, H - 0.02, 0.4], 0.026, ZT_HOLZ[2], { kant: true });
  for (let k = 0; k < 9; k++) {
    const y = 0.16 + k * 0.22;
    b.add(ztKante(0.3, 0.035, 0.035), ZT_HOLZ_HELL, ztQ(BAU3_BALKEN, { parent: M, p: [0, y, 0.565 - 0.16 * (y / H)] }));
  }
  // Plattform: Träger, Bohlen, Brüstung aus Brettern mit Handlauf
  for (const x of [-0.36, 0, 0.36]) b.add(ztKante(0.09, 0.09, 1.24), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: M, p: [x, H, 0] }));
  b.add(ztKante(1.26, 0.06, 1.26), '#a07c54', ztQ(BAU3_BRETTER, { parent: M, p: [0, H + 0.07, 0] }));
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    const L = s % 2 ? 1.12 : 1.24;
    if (dmg && s === 0) {
      b.add(ztKante(0.5, 0.32, 0.05), ZT_HOLZ[2], ztQ(BAU3_BRETTER, { parent: A, p: [-0.36, H + 0.27, 0.59] }));
      b.add(ztKante(0.7, 0.06, 0.07), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: A, p: [0.24, H + 0.2, 0.62], r: [0, 0, -0.6] }));
      continue;
    }
    b.add(ztKante(L, 0.34, 0.05), ZT_HOLZ[2], ztQ(BAU3_BRETTER, { parent: A, p: [0, H + 0.27, 0.59] }));
    b.add(ztKante(L + 0.04, 0.06, 0.09), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: A, p: [0, H + 0.46, 0.59] }));
  }
  // runde Schilde an der Brüstung
  for (const [a, x, c, c2] of [[0, -0.36, '#b8402a', '#f1d48a'], [0, 0.36, '#2f5db0', '#f1d48a'], [Math.PI / 2, 0, '#b8402a', '#f1d48a'], [-Math.PI / 2, 0, '#b8402a', '#f1d48a']]) {
    if (dmg && x > 0) continue;
    const A = ztLage(ztDreh(M, a), [x, H + 0.27, 0.63], [Math.PI / 2, 0, 0]);
    b.add(cyl3(0.14, 0.14, 0.035, 12), c2, { parent: A });
    b.add(cyl3(0.112, 0.112, 0.05, 12), c, { parent: A, mat: 'detail' });
    b.add(sphere3(0.04, 6, 5), '#d5dbe2', { parent: A, p: [0, 0.025, 0], mat: 'detail' });
  }
  // hohe Stützen (die Armbrust bleibt von schräg oben sichtbar) und Strohdach in zwei Schwüngen
  const yd = H + 1.42;
  for (const [i, [x, z]] of ztEcken(0.55).entries()) b.add(cyl3(0.045, 0.05, 1.36, 7), ZT_HOLZ[i], ztQ(BAU3_HOLZ, { parent: M, p: [x, H + 0.74, z] }));
  for (const s of [-1, 1]) {
    b.add(ztKante(1.22, 0.07, 0.07), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: M, p: [0, yd - 0.04, s * 0.55] }));
    b.add(ztKante(0.07, 0.07, 1.22), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: M, p: [s * 0.55, yd - 0.04, 0] }));
  }
  const stroh = '#dcbb68';
  b.add(ztStumpf(1.28, 1.28, 1.4, 1.4, 0.08), '#a8863f', ztQ(BAU3_STROH, { parent: M, p: [0, yd - 0.02, 0] }));
  b.add(ztStumpf(1.4, 1.4, 0.84, 0.84, 0.36), stroh, ztQ(BAU3_STROH, { parent: M, p: [0, yd + 0.06, 0] }));
  b.add(ztStumpf(0.9, 0.9, 0.08, 0.08, 0.62), stroh, ztQ(BAU3_STROH, { parent: M, p: [0, yd + 0.38, 0] }));
  b.add(torus3(0.08, 0.03, Math.PI * 2, 4, 10), ZT_SEIL, { parent: M, p: [0, yd + 0.93, 0], r: [Math.PI / 2, 0, 0], mat: 'detail' });
  ztMast(b, M, [0, yd + 0.86, 0], 0.56, ZT_HOLZ[1], ZT_GOLD);
  if (dmg) {
    b.add(tinyBox(0.4, 0.05, 0.34), '#241b12', { parent: M, p: [0.22, yd + 0.26, 0.6], r: [0.92, 0, 0], mat: 'detail' });
    for (const [x, z, r] of [[-0.3, 0.6, 0.4], [0.36, 0.54, 1.3], [0.05, 0.7, 2.2]]) b.add(ztKante(0.34, 0.04, 0.09), ZT_HOLZ[2], ztQ(BAU3_BALKEN, { parent: M, p: [x, 0.03, z], r: [0, r, 0] }));
  }
}
// Frosttürme: runder, bereifter Schaft, Schneekrone, Eiszapfen, wachsende Kristalle; oben halten Klauen den großen
// Kristall (er schwebt und dreht sich: ztTuerme3, zuhause-turmkraft.js)
const ZT_EIS = ['#8fdcff', '#0d3a6e'];
function ztFrostturm(b, M, st, dmg) {
  const H = ZT_PH[1][st];
  const C = Object.assign({ b: BAU3_FROST }, ZT_FROST);
  const R = 0.4 + st * 0.008;
  const E = kristallPal3(...ZT_EIS);
  const metall = st >= 5 ? ZT_SILBER : st >= 3 ? '#8ea3ba' : '#6d8096';
  // Schneewehen am Fuß, Schaft mit Bändern
  for (const [x, z, a, h, c] of [[0.36, 0.34, 0.34, 0.12, 0.28], [-0.4, 0.28, 0.3, 0.1, 0.26], [-0.3, -0.38, 0.34, 0.12, 0.28], [0.42, -0.24, 0.28, 0.1, 0.3]]) b.add(sphere3(1, 9, 5), '#f3f9fe', { parent: M, p: [x, 0.01, z], s: [a, h, c], mat: 'detail' });
  b.add(lathe3('ztfrost' + st, [[R + 0.13, 0], [R + 0.13, 0.12], [R + 0.06, 0.2], [R + 0.02, 0.7], [R - 0.02, 1.3], [R - 0.03, H - 0.1]], 18), C.s, ztQ(BAU3_FROST, { parent: M, shade: 0.1 }));
  for (const y of st >= 4 ? [0.92, H - 0.62] : [1.12]) b.add(lathe3('ztfband' + R, [[R - 0.02, 0], [R + 0.055, 0.02], [R + 0.055, 0.09], [R - 0.02, 0.11]], 18), st >= 5 ? ZT_SILBER : C.h, st >= 5 ? { parent: M, p: [0, y, 0] } : ztQ(BAU3_STONE, { parent: M, p: [0, y, 0] }));
  ztTuer(b, M, R + 0.055, C);
  for (const [a, y] of [[Math.PI / 2, 0.8], [-Math.PI / 2, 0.8], [Math.PI, 1.4], [Math.PI / 2, H * 0.68], [-Math.PI / 2, H * 0.68]]) ztScharte(b, ztDreh(M, a), y, R + 0.0, C, '#8fe3ff');
  if (st >= 4) ztBanner(b, M, H - 0.6, R + 0.03, '#2c6cab', ZT_SILBER, 1, 0.34, 0.9);
  else ztScharte(b, M, H * 0.7, R, C, '#8fe3ff');
  // Kristalle wachsen aus Fuß und Schaft
  const K = [[0.62, 0.05, 0.5, 0.11, 0.42, 0.34], [0.95, 0.03, 0.52, 0.07, 0.26, 0.6], [-0.7, 0.05, 0.5, 0.1, 0.36, 0.4], [-2.5, 0.05, 0.5, 0.12, 0.46, 0.35], [2.4, 0.05, 0.52, 0.09, 0.3, 0.45], [1.5, 0.05, 0.5, 0.08, 0.3, 0.5]];
  if (st >= 3) K.push([0.8, 1.0, 0.36, 0.07, 0.26, 0.9], [-0.95, 1.3, 0.36, 0.07, 0.24, 0.9], [2.6, 1.2, 0.36, 0.08, 0.26, 0.9]);
  if (st >= 5) K.push([-2.2, 1.7, 0.36, 0.08, 0.28, 0.85], [0.5, 1.75, 0.36, 0.06, 0.22, 0.9]);
  K.slice(0, 3 + st * 2).forEach(([a, y, r, kr, kh, n], i) => kristall3(b, ztLage(ztDreh(M, a), [0, y, r], [n, i, 0]), kr, kh, E, { v: i & 3, tip: 1.7, lod: kr < 0.075 ? 1 : 0 }));
  // Krone mit Schneehauben, Eiszapfen darunter
  ztRundkrone(b, M, C, H, 0.6, R - 0.02, 8, { dmg, kappe: '#f6fbff', stein: true });
  b.add(cyl3(0.47, 0.47, 0.03, 18), '#eef7fd', { parent: M, p: [0, H + 0.02, 0], mat: 'detail' });
  ztKreis(st >= 3 ? 16 : 10, 0.585, 0.2).forEach(([x, z, a], i) => b.add(horn3(+(0.13 + ((i * 5) % 4) * 0.055 + st * 0.012).toFixed(3), 0.03, 5), '#c6efff', { parent: M, p: [x, H - 0.08, z], r: [Math.PI, a, 0], mat: 'detail' }));
  // Sockel und Klauen
  b.add(lathe3('ztfsockel', [[0.3, 0], [0.3, 0.07], [0.2, 0.12], [0.16, 0.22], [0.2, 0.27], [0.12, 0.3]], 12), metall, { parent: M, p: [0, H + 0.03, 0] });
  b.add(cyl3(0.13, 0.13, 0.02, 12), '#d9f6ff', { parent: M, p: [0, H + 0.335, 0], mat: 'glow' });
  const L = ZT_KRISTALL[st];
  for (const [, , a] of ztKreis(4, 1, Math.PI / 4)) {
    const A = ztDreh(M, a);
    b.add(tube3([[0, H + 0.08, 0.24], [0, H + 0.2, 0.36], [0, H + 0.5 + L * 0.3, 0.38], [0, H + 0.62 + L * 0.8, 0.27]], 0.055, 0.012, 8, 6), metall, { parent: A });
  }
  if (st >= 4) for (const [x, z] of ztKreis(4, 0.5, Math.PI / 4)) kristall3(b, ztLage(M, [x, H + 0.44, z], [z * 0.25, x * 3, -x * 0.25]), 0.075, 0.26 + (st - 4) * 0.12, E, { v: 1, tip: 2 });
  if (dmg) {
    ztTurmSchaden(b, M, C, H, R + 0.01);
    for (const [x, z, r] of [[0.3, 0.62, 0.4], [-0.32, 0.6, 1.9]]) kristall3(b, ztLage(M, [x, 0.05, z], [1.3, r, 0]), 0.06, 0.18, E, { lod: 1, tip: 1.6 });
  }
}
// Feuertürme: wuchtiger Basalt mit Glut in den Fugen, Strebepfeiler, gebogene Hörner und eine große Feuerschale (die
// Flammen malt ztTuerme3)
function ztFeuerturm(b, M, st, dmg) {
  const H = ZT_PH[2][st];
  const C = Object.assign({ b: BAU3_QUADER }, ZT_GLUT);
  const metall = st >= 5 ? ZT_GOLD : ZT_EISEN;
  const w0 = 0.46;
  const w1 = 0.36;
  const hb = (y) => w0 - (w0 - w1) * (y / H);
  b.add(ztStumpf(1.16, 1.16, 1.06, 1.06, 0.22), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(w0 * 2, w0 * 2, w1 * 2, w1 * 2, H - 0.1), C.s, ztQ(BAU3_GLUT, { parent: M, shade: 0.12 }));
  // Strebepfeiler an den Ecken, oben abgeschrägt
  for (const [sx, sz] of ztEcken(1)) {
    const hs = H * 0.62;
    b.add(ztStumpf(0.26, 0.26, 0.17, 0.17, +hs.toFixed(3)), C.d, ztQ(BAU3_QUADER, { parent: ztLage(M, [sx * 0.42, 0.1, sz * 0.42], [-sz * 0.045, 0, sx * 0.045]) }));
    b.add(ztStumpf(0.21, 0.21, 0.04, 0.04, 0.2), C.h, ztQ(BAU3_STONE, { parent: M, p: [sx * (0.42 - hs * 0.045), hs + 0.09, sz * (0.42 - hs * 0.045)] }));
  }
  ztTuer(b, M, hb(0.3) + 0.005, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const A = ztDreh(M, a);
    ztScharte(b, A, 0.9, hb(0.9) + 0.005, C, '#ff9a3a');
    ztScharte(b, A, H * 0.7, hb(H * 0.7) + 0.005, C, '#ff9a3a');
  }
  if (st >= 4) ztBanner(b, M, H - 0.52, hb(H - 1) + 0.03, '#a3271d', ZT_GOLD, 2, 0.34, 0.86);
  else ztScharte(b, M, H * 0.7, hb(H * 0.7) + 0.005, C, '#ff9a3a');
  if (st >= 3) for (const y of [0.76, H - 0.36]) {
    const w = +(hb(y) * 2 + 0.05).toFixed(3);
    b.add(ztKante(w, 0.09, w), metall, { parent: M, p: [0, y, 0] });
  }
  // ausladende Plattform und Hörner ringsum
  b.add(ztStumpf(w1 * 2, w1 * 2, 1.12, 1.12, 0.26), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.3, 0] }));
  b.add(ztKante(1.2, 0.12, 1.2), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, H + 0.0, 0] }));
  if (st >= 5) for (const s of [-1, 1]) {
    b.add(tinyBox(1.23, 0.045, 0.03), ZT_GOLD, { parent: M, p: [0, H + 0.02, s * 0.605], mat: 'detail' });
    b.add(tinyBox(0.03, 0.045, 1.23), ZT_GOLD, { parent: M, p: [s * 0.605, H + 0.02, 0], mat: 'detail' });
  }
  const hl = 0.42 + st * 0.05;
  ztEcken(0.5).forEach(([x, z], i) => {
    if (dmg && i === 0) return;
    const A = ztDreh(M, Math.atan2(x, z));
    b.add(ztFase(0.25, 0.2, 0.25, 0.03), C.s, ztQ(BAU3_STONE, { parent: M, p: [x, H + 0.14, z] }));
    b.add(tube3([[0, H + 0.2, 0.7], [0, H + 0.2 + hl * 0.45, 0.82], [0, H + 0.2 + hl * 0.85, 0.76], [0, H + 0.2 + hl * 1.15, 0.6]], 0.085, 0.01, 8, 7), st >= 5 ? '#3a3230' : '#2f2a28', { parent: A });
    b.add(tinyBox(0.14, 0.05, 0.14), metall, { parent: ztLage(A, [0, H + 0.27, 0.715], [0.3, 0, 0]), mat: 'detail' });
  });
  if (st >= 2) for (let s = 0; s < 4; s++) {
    if (dmg && s === 0) continue;
    const A = ztDreh(M, (s * Math.PI) / 2);
    b.add(tube3([[0, H + 0.04, 0.54], [0, H + 0.16, 0.68], [0, H + 0.32, 0.7], [0, H + 0.42 + st * 0.02, 0.62]], 0.06, 0.008, 6, 6), '#2f2a28', { parent: A });
  }
  // Feuerschale auf einem Fuß mit Streben, Rand mit Zacken, Kohlen und Glut
  const R = ZT_SCHALE[st];
  const ys = H + 0.06;
  b.add(cyl3(0.12, 0.2, 0.2, 10), ZT_EISEN, { parent: M, p: [0, ys + 0.1, 0] });
  b.add(lathe3('ztschale' + R, [[0.1, 0.16], [R * 0.62, 0.2], [R * 0.92, 0.32], [R, 0.46], [R * 0.88, 0.46], [R * 0.78, 0.36]], 16), st >= 5 ? '#5a4a2c' : '#2f3036', { parent: M, p: [0, ys, 0] });
  b.add(torus3(R * 0.97, 0.03, Math.PI * 2, 5, 18), metall, { parent: M, p: [0, ys + 0.46, 0], r: [Math.PI / 2, 0, 0] });
  for (const [x, z, a] of ztKreis(8, R)) b.add(ztStumpf(0.06, 0.05, 0.006, 0.006, 0.13), metall, { parent: M, p: [x, ys + 0.46, z], r: [0, a, 0], mat: 'detail' });
  b.add(sphere3(1, 12, 6), '#ff6a20', { parent: M, p: [0, ys + 0.38, 0], s: [R * 0.86, 0.1, R * 0.86], mat: 'glow' });
  b.add(sphere3(1, 10, 5), '#ffd27a', { parent: M, p: [0, ys + 0.41, 0], s: [R * 0.5, 0.1, R * 0.5], mat: 'glow' });
  ztKreis(7, R * 0.6).forEach(([x, z, a], i) => b.add(ztFase(0.12, 0.08, 0.1, 0.025), i % 2 ? '#2a1d18' : '#3b231a', { parent: M, p: [x, ys + 0.45, z], r: [0.3, a, 0.2 * (i % 3)], mat: 'detail' }));
  if (dmg) ztTurmSchaden(b, M, C, H, hb(H * 0.5));
}
// eingeschlagener Turm: Stumpf mit gezackter Bruchkante, innen dunkel, Schutt ringsum, dazu Reste der Art
function ztTurmRuine(b, M, ai, st, k) {
  if (ai === 0 && st === 1) {
    ztEcken(0.42).forEach(([x, z], i) => {
      const h = [0.9, 0.36, 0.62, 0.26][i];
      b.add(ztFase(0.27, 0.16, 0.27, 0.035), '#948d80', ztQ(BAU3_STONE, { parent: M, p: [x, 0.06, z] }));
      b.add(cyl3(0.05, 0.07, h, 7), ZT_HOLZ[i], ztQ(BAU3_HOLZ, { parent: M, p: [x, h / 2 + 0.08, z], top: ZT_HOLZ_HELL, topK: 0.8 }));
    });
    for (let i = 0; i < 8; i++) {
      const a = i * 2.39 + k;
      const r = 0.16 + (i % 3) * 0.13;
      b.add(ztKante(0.8 - (i % 3) * 0.14, 0.06, 0.13), ZT_HOLZ[i % 4], ztQ(BAU3_BALKEN, { parent: M, p: [Math.cos(a) * r, 0.05 + (i % 3) * 0.05, Math.sin(a) * r], r: [0, a, i % 2 ? 0.14 : -0.1] }));
    }
    b.add(ztStumpf(1.0, 1.0, 0.06, 0.06, 0.5), '#cda957', ztQ(BAU3_STROH, { parent: ztLage(M, [0.2, 0.2, -0.16], [0.35, 0.5, 0.42]) }));
    return;
  }
  const C = ai === 1 ? ZT_FROST : ai === 2 ? ZT_GLUT : ztStufe(st);
  b.add(ztStumpf(1.12, 1.12, 1.04, 1.04, 0.2), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tinyBox(0.7, 0.03, 0.7), '#231f1c', { parent: M, p: [0, 0.22, 0], mat: 'detail' });
  // Mauerreste ringsum, verschieden hoch (hinten höher)
  const T = ai === 2 ? BAU3_GLUT : BAU3_QUADER;
  for (const [x, z, w, d, h] of [[0.36, 0.38, 0.28, 0.2, 0.42], [0.02, 0.4, 0.4, 0.17, 0.2], [-0.36, 0.38, 0.28, 0.2, 0.62], [-0.4, 0.05, 0.17, 0.46, 0.84], [-0.36, -0.36, 0.28, 0.24, 1.28], [0.0, -0.4, 0.46, 0.17, 1.02], [0.36, -0.36, 0.28, 0.24, 0.78], [0.4, 0.02, 0.17, 0.46, 0.56]]) b.add(ztStumpf(w, d, +(w * 0.86).toFixed(3), +(d * 0.86).toFixed(3), h), C.s, ztQ(T, { parent: M, p: [x, 0.18, z], top: C.d, topK: 0.6 }));
  const L = [];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39 + k * 0.7;
    const r = 0.5 + (i % 4) * 0.09;
    const sz = 0.1 + (i % 5) * 0.035;
    L.push([Math.cos(a) * r, sz * 0.36, Math.sin(a) * r, +sz.toFixed(3), i * 0.71]);
  }
  ztBrocken(b, M, C, [...L, [0.05, 0.3, 0.05, 0.24, 1.1], [-0.12, 0.28, -0.12, 0.2, 2.3], [0.16, 0.27, -0.1, 0.17, 0.4]]);
  if (ai === 1) {
    const E = kristallPal3(...ZT_EIS);
    [[0.12, 0.26, 0.18, 1.2, 0.4, 0.12, 0.34], [-0.44, 0.06, 0.56, 1.35, 2, 0.08, 0.24], [0.52, 0.05, 0.44, 1.3, 1, 0.07, 0.2], [-0.1, 0.24, -0.08, 0.5, 3, 0.08, 0.22]].forEach(([x, y, z, n, a, r, h], i) => kristall3(b, ztLage(M, [x, y, z], [n, a, 0]), r, h, E, { v: i, tip: 1.6 }));
  } else if (ai === 2) {
    for (const [x, z, r] of [[0.1, 0.06, 0.09], [-0.14, -0.08, 0.075], [0.02, -0.18, 0.06], [-0.1, 0.16, 0.055]]) b.add(sphere3(r, 7, 5), '#ff7a2a', { parent: M, p: [x, 0.25, z], mat: 'glow' });
    b.add(lathe3('ztschale0.3', [[0.1, 0.16], [0.186, 0.2], [0.276, 0.32], [0.3, 0.46], [0.264, 0.46], [0.234, 0.36]], 16), '#2f3036', { parent: ztLage(M, [0.5, 0.34, 0.5], [1.9, 0.7, 0]) });
  } else {
    // zerbrochenes Dach bzw. Banner, Teile der Armbrust
    if (st >= 3) b.add(lathe3('ztkegel', [[0.27, 0], [0.24, 0.06], [0.13, 0.36], [0.03, 0.68], [0, 0.72]], 12), st === 3 ? ZT_ZIEGEL : st === 4 ? ZT_SCHIEFER : ZT_BLAU, bauRoof3({ parent: ztLage(M, [0.42, 0.24, 0.58], [1.35, 0.8, 0]) }));
    b.add(ztKante(0.1, 0.08, 0.7), ZT_HOLZ[1], ztQ(BAU3_HOLZ, { parent: M, p: [-0.08, 0.42, 0.14], r: [0.35, 0.7, 0] }));
    b.add(torus3(0.34, 0.03, Math.PI * 0.8, 5, 10), ZT_HOLZ[3], { parent: M, p: [-0.1, 0.36, 0.2], r: [1.2, 0.5, 0.3] });
  }
}
// Wasserspender: 1 Regentonne mit Rinne, 2 Pumpe mit Steintrog, 3 Sprühbrunnen (das Wasser bewegt ztTuerme3)
function ztWasser(b, M, st, dmg, kap, k) {
  const S = { t: BAU3_QUADER, s: '#a29c8f', h: '#c6c0b2', d: '#7d776b' };
  if (kap) {
    b.add(cyl3(0.44, 0.44, 0.012, 16), '#4a7fb4', { parent: M, p: [0, 0.01, 0.05], s: [1, 1, 0.75], mat: 'detail' });
    if (st >= 2) ztBrocken(b, M, S, [[-0.3, 0.1, -0.2, 0.26, 0.4], [0.3, 0.09, 0.2, 0.24, 1.7], [0.1, 0.07, -0.34, 0.2, 2.5], [-0.34, 0.06, 0.3, 0.16, 0.9]]);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1 + k;
      b.add(ztKante(0.11, 0.04, 0.54), ZT_HOLZ[i % 4], ztQ(BAU3_HOLZ, { parent: M, p: [Math.cos(a) * 0.24, 0.04 + (i % 2) * 0.03, Math.sin(a) * 0.2], r: [0, a, 0.12] }));
    }
    b.add(torus3(0.26, 0.022, Math.PI * 2, 5, 16), ZT_EISEN, { parent: M, p: [0.1, 0.1, -0.12], r: [Math.PI / 2 - 0.16, 0, 0] });
    return;
  }
  const wasser = (g, p, s) => b.add(g, '#4f9be0', { parent: M, p, s: s || 1, mat: 'detail' });
  if (st === 1) {
    // Steinplatte, bauchiges Fass aus Dauben mit drei Reifen, Hahn, Eimer, Pfosten mit Regenrinne
    b.add(ztFase(0.86, 0.1, 0.86, 0.03), S.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.05, 0] }));
    b.add(lathe3('ztfass', [[0.24, 0], [0.285, 0.18], [0.3, 0.36], [0.285, 0.54], [0.25, 0.72], [0.215, 0.72], [0.215, 0.66]], 18), ZT_HOLZ[0], ztQ(BAU3_BRETTER, { parent: M, p: [0, 0.1, -0.03] }));
    for (const [y, r] of [[0.19, 0.272], [0.46, 0.304], [0.74, 0.27]]) b.add(torus3(r, 0.02, Math.PI * 2, 5, 20), ZT_EISEN, { parent: M, p: [0, y, -0.03], r: [Math.PI / 2, 0, 0] });
    wasser(cyl3(0.222, 0.222, 0.02, 16), [0, 0.775, -0.03]);
    b.add(cyl3(0.028, 0.028, 0.14, 7), ZT_GOLD, { parent: M, p: [0, 0.3, 0.31], r: [Math.PI / 2, 0, 0] });
    b.add(ztKante(0.03, 0.08, 0.1), ZT_GOLD, { parent: M, p: [0, 0.37, 0.32] });
    b.add(cyl3(0.12, 0.095, 0.19, 12), ZT_HOLZ[2], ztQ(BAU3_BRETTER, { parent: M, p: [0.27, 0.19, 0.3] }));
    b.add(torus3(0.122, 0.012, Math.PI * 2, 4, 14), ZT_EISEN, { parent: M, p: [0.27, 0.25, 0.3], r: [Math.PI / 2, 0, 0], mat: 'detail' });
    b.add(torus3(0.115, 0.01, Math.PI, 4, 10), ZT_EISEN, { parent: M, p: [0.27, 0.28, 0.3], mat: 'detail' });
    wasser(cyl3(0.105, 0.105, 0.012, 12), [0.27, 0.287, 0.3]);
    ztPfahl(b, M, -0.35, -0.35, 1.42, 0.05, 1);
    ztStab(b, M, [-0.42, 1.36, -0.36], [0.1, 1.16, -0.1], 0.06, ZT_HOLZ[2], { kant: true, o: ztQ(BAU3_BALKEN) });
    ztStab(b, M, [-0.42, 1.4, -0.36], [0.08, 1.21, -0.11], 0.035, '#4f9be0', { kant: true, o: { mat: 'detail' } });
    ztStab(b, M, [-0.35, 1.0, -0.35], [-0.16, 1.22, -0.24], 0.022, ZT_DUNKEL, { kant: true });
    if (dmg) for (const [x, z, r] of [[-0.24, 0.42, 0.5], [0.42, -0.25, 1.6]]) b.add(ztKante(0.1, 0.04, 0.42), ZT_HOLZ[3], ztQ(BAU3_HOLZ, { parent: M, p: [x, 0.03, z], r: [0, r, 0] }));
    return;
  }
  if (st === 2) {
    // Trog aus Quadern: vier Wände, innen Wasser; Pumpe mit Haube, Schwengel und Auslauf
    b.add(ztKante(0.96, 0.08, 0.72), S.d, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.04, 0.12] }));
    for (const [x, z, w, d] of [[0, -0.14, 0.9, 0.11], [0, 0.4, 0.9, 0.11], [-0.395, 0.13, 0.11, 0.43], [0.395, 0.13, 0.11, 0.43]]) b.add(ztKante(w, 0.34, d), S.s, ztQ(BAU3_QUADER, { parent: M, p: [x, 0.25, z], shade: 0.12 }));
    for (const [x, z, w, d] of [[0, -0.14, 0.96, 0.15], [0, 0.4, 0.96, 0.15], [-0.395, 0.13, 0.15, 0.4], [0.395, 0.13, 0.15, 0.4]]) b.add(ztKante(w, 0.06, d), S.h, ztQ(BAU3_STONE, { parent: M, p: [x, 0.44, z] }));
    wasser(ztKante(0.7, 0.02, 0.44), [0, 0.375, 0.13]);
    const eisen = '#3d6478';
    b.add(ztFase(0.34, 0.16, 0.3, 0.03), S.s, ztQ(BAU3_STONE, { parent: M, p: [0, 0.08, -0.36] }));
    b.add(lathe3('ztpumpe', [[0.12, 0], [0.12, 0.06], [0.075, 0.12], [0.075, 0.72], [0.105, 0.76], [0.105, 0.84], [0.07, 0.88], [0.07, 0.94], [0, 1.04]], 12), eisen, { parent: M, p: [0, 0.14, -0.36] });
    b.add(torus3(0.085, 0.018, Math.PI * 2, 4, 12), ZT_GOLD, { parent: M, p: [0, 0.6, -0.36], r: [Math.PI / 2, 0, 0], mat: 'detail' });
    b.add(tube3([[0, 0.8, -0.3], [0, 0.84, -0.14], [0, 0.8, -0.03], [0, 0.7, -0.01]], 0.045, 0.036, 8, 7), eisen, { parent: M });
    ztStab(b, M, [0, 0.98, -0.36], [0.1, 1.24, -0.66], 0.022, ZT_EISEN, { kant: true, o: {} });
    b.add(sphere3(0.05, 8, 6), ZT_HOLZ[0], { parent: M, p: [0.1, 1.25, -0.67] });
    for (const [x, z] of [[-0.52, 0.3], [0.5, 0.44]]) b.add(sphere3(1, 7, 5), '#4f7f3a', { parent: M, p: [x, 0.06, z], s: [0.1, 0.09, 0.09], mat: 'detail' });
    if (dmg) ztBrocken(b, M, S, [[0.5, 0.08, 0.5, 0.18, 0.3], [-0.42, 0.07, 0.56, 0.15, 1.2]]);
    return;
  }
  // Sprühbrunnen: Stufe, rundes Becken aus Quadern mit Rand, Säule, obere Schale, goldene Spitze mit Düsen
  const B = { s: '#d6cfbe', h: '#efe9da', d: '#a8a08f' };
  b.add(cyl3(0.56, 0.58, 0.09, 20), B.d, ztQ(BAU3_STONE, { parent: M, p: [0, 0.045, 0] }));
  b.add(lathe3('ztbecken', [[0.46, 0.08], [0.5, 0.14], [0.47, 0.2], [0.5, 0.36], [0.53, 0.4], [0.53, 0.45], [0.42, 0.45], [0.42, 0.36]], 22), B.s, ztQ(BAU3_STONE, { parent: M }));
  wasser(cyl3(0.425, 0.425, 0.02, 20), [0, 0.375, 0]);
  b.add(lathe3('ztbsaeule', [[0.14, 0.3], [0.1, 0.42], [0.075, 0.6], [0.1, 0.76], [0.2, 0.86], [0.29, 0.94], [0.3, 0.98], [0.25, 0.98], [0.2, 0.93]], 16), B.s, ztQ(BAU3_STONE, { parent: M }));
  wasser(cyl3(0.245, 0.245, 0.016, 16), [0, 0.95, 0]);
  b.add(lathe3('ztbspitze', [[0.06, 0], [0.045, 0.08], [0.075, 0.15], [0.03, 0.24], [0, 0.27]], 10), ZT_GOLD, { parent: M, p: [0, 0.92, 0] });
  for (const [x, z, a] of ztKreis(8, 0.5)) b.add(ztFase(0.1, 0.07, 0.06, 0.015), B.h, ztQ(BAU3_STONE, { parent: M, p: [x, 0.29, z], r: [0, a, 0] }));
  if (dmg) ztBrocken(b, M, S, [[0.6, 0.08, 0.36, 0.17, 0.4], [-0.5, 0.07, 0.46, 0.14, 1.8]]);
}
if (typeof PROP3 !== 'undefined') {
  const wo = (pr) => ((pr && pr.x) / TILE) | 0;
  PROP3.zhmauer = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    if (R.kap) ztSchutt(b, MM, R.st, R.mask, wo(pr) % 7);
    else if (R.st === 1) ztPalisade(b, MM, R.mask, R.dmg, R.pf);
    else ztSteinmauer(b, MM, R.mask, R.st, R.dmg, R.pf);
  };
  PROP3.zhtor = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    ztTor(b, R.quer ? MM : ztDreh(MM, Math.PI / 2), R.st, R.kap, R.dmg, wo(pr) % 7);
  };
  PROP3.zhturm = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    if (R.ai === 3) ztWasser(b, MM, R.st, R.dmg, R.kap, wo(pr) % 7);
    else if (R.kap) ztTurmRuine(b, MM, R.ai, R.st, wo(pr) % 7);
    else [ztPfeilturm, ztFrostturm, ztFeuerturm][R.ai](b, MM, R.st, R.dmg);
  };
}

// --- Schatten am Boden (seit 16.54) ------------------------------------------------------------------------------------
// Formen für das Schattenbild des Blocks (shadeCasters3, drei-kern.js): Kästen und Spitzen zwischen zwei Höhen, dazu der
// dunkle Saum am Fuß. Wird umgebaut, malt ztSchattenTick die betroffenen Blöcke in kleinen Schritten neu – nur das
// Schattenbild, nicht den ganzen Boden. „Niedrig“ hat keine Schattenbilder.
const ztViereck = (x, z, a, c = a) => [[x - a, z - c], [x + a, z - c], [x + a, z + c], [x - a, z + c]];
const ztVieleck = (x, z, r, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, z + Math.sin((i / n) * Math.PI * 2) * r]);
const ztHoch = (pts, h) => pts.map(([x, z]) => [x + SUN_DX * h, z + SUN_DZ * h]);
function ztWirft3(out, pr, x, z) {
  const R = zuRoof(pr.roof);
  const K = 0.42;
  const saum = (pts) => shdBox3(out, pts, 0, 0.32, 0.06);
  const wurf = (pts, h0, h1, st = K) => shdBox3(out, h0 ? ztHoch(pts, h0) : pts, h1 - h0, st);
  const spitze = (pts, cx, cz, h0, h1) => shdBox3(out, [...ztHoch(pts, h0), ...ztHoch([[cx, cz]], h1)], 0, K);
  const stab = (ax, az, h0, bx, bz, h1, w) => shdSeg3(out, x + ax + SUN_DX * h0, z + az + SUN_DZ * h0, x + bx + SUN_DX * h1, z + bz + SUN_DZ * h1, w, K);
  if (pr.type !== 'zhturm') {
    const S = ztStufe(R.st);
    const c = S.W / 2 + 0.04;
    if (R.kap) {
      const V = ztViereck(x, z, 0.42);
      wurf(V, 0, 0.26, 0.34);
      return saum(V);
    }
    const H = S.H + (R.st === 1 ? 0.14 : 0.2);
    if (R.tor) {
      const V = R.quer ? ztViereck(x, z, 0.5, c) : ztViereck(x, z, c, 0.5);
      wurf(V, 0, H);
      for (const s of [-1, 1]) wurf(R.quer ? ztViereck(x + s * 0.44, z, 0.16, c + 0.1) : ztViereck(x, z + s * 0.44, c + 0.1, 0.16), 0, R.st === 1 ? 1.6 : S.H + 0.8);
      if (R.st === 1) wurf(R.quer ? ztViereck(x, z, 0.66, 0.36) : ztViereck(x, z, 0.36, 0.66), 1.42, 1.66);
      return saum(V);
    }
    // je Arm ein Kasten; er greift 0,25 in das nächste Stück, sonst liefe an der Kachelgrenze eine helle Linie durch
    const m = R.mask & 15;
    const o = R.mask >> 8;
    const L = (bit) => (m & bit ? (o & bit ? 0.5 : 0.75) : m === 5 || m === 10 || !m ? 0 : c);
    if (m & 5) {
      const V = [[x - L(4), z - c], [x + L(1), z - c], [x + L(1), z + c], [x - L(4), z + c]];
      wurf(V, 0, H);
      saum(V);
    }
    if (m & 10) {
      const V = [[x - c, z - L(8)], [x + c, z - L(8)], [x + c, z + L(2)], [x - c, z + L(2)]];
      wurf(V, 0, H);
      saum(V);
    }
    if (m !== 5 && m !== 10) {
      const V = ztViereck(x, z, R.st === 1 ? 0.17 : c + 0.1);
      wurf(V, 0, R.st === 1 ? S.H + 0.3 : S.H + (R.st >= 5 ? 0.8 : 0.6));
      saum(V);
    }
    return undefined;
  }
  const { ai, st } = R;
  if (ai === 3) {
    if (R.kap) return saum(ztViereck(x, z, 0.4));
    if (st === 1) {
      wurf(ztVieleck(x, z - 0.03, 0.3), 0, 0.82);
      stab(-0.35, -0.35, 0, -0.35, -0.35, 1.6, 0.05);
      return saum(ztViereck(x, z, 0.43));
    }
    if (st === 2) {
      wurf(ztViereck(x, z + 0.13, 0.46, 0.33), 0, 0.46);
      stab(0, -0.36, 0, 0, -0.36, 1.12, 0.09);
      return saum(ztViereck(x, z + 0.13, 0.48, 0.36));
    }
    wurf(ztVieleck(x, z, 0.53), 0, 0.45);
    wurf(ztVieleck(x, z, 0.29), 0.78, 1.0);
    stab(0, 0, 0.4, 0, 0, 1.18, 0.08);
    return saum(ztVieleck(x, z, 0.56));
  }
  if (R.kap) {
    const V = ztViereck(x, z, 0.52);
    wurf(V, 0, 0.42);
    if (ai || st > 1) wurf(ztViereck(x - 0.2, z - 0.32, 0.3, 0.14), 0, 1.16);
    return saum(V);
  }
  const H = ZT_PH[ai][st];
  if (!ai && st === 1) {
    // Holzturm: vier Beine, Plattform, Stützen und Dach
    for (const [sx, sz] of ztEcken(1)) {
      stab(sx * 0.43, sz * 0.43, 0, sx * 0.34, sz * 0.34, H, 0.07);
      stab(sx * 0.55, sz * 0.55, H, sx * 0.55, sz * 0.55, H + 1.42, 0.05);
      saum(ztViereck(x + sx * 0.43, z + sz * 0.43, 0.14));
    }
    wurf(ztViereck(x, z, 0.63), H, H + 0.5);
    return spitze(ztViereck(x, z, 0.7), x, z, H + 1.4, H + 2.4);
  }
  const rund = ai === 1 || (!ai && st === 2);
  const fuss = rund ? ztVieleck(x, z, 0.5) : ztViereck(x, z, 0.5);
  wurf(rund ? ztVieleck(x, z, 0.46) : ztViereck(x, z, 0.46), 0, H);
  saum(fuss);
  wurf(rund ? ztVieleck(x, z, 0.62) : ztViereck(x, z, ai ? 0.6 : 0.65), H - 0.28, H + (ai === 2 ? 0.1 : 0.42));
  if (ai === 1) {
    const KL = ZT_KRISTALL[st];
    const y = H + 0.42 + KL;
    shdBox3(out, [...ztHoch(ztVieleck(x, z, 0.3), y - KL), ...ztHoch(ztVieleck(x, z, 0.2), y + KL * 0.4), ...ztHoch([[x, z]], y + KL * 1.15)], 0, K);
  } else if (ai === 2) {
    const hl = 0.42 + st * 0.05;
    for (const [sx, sz] of ztEcken(1)) stab(sx * 0.52, sz * 0.52, H + 0.1, sx * 0.43, sz * 0.43, H + 0.2 + hl * 1.1, 0.07);
    wurf(ztVieleck(x, z, ZT_SCHALE[st]), H, H + 0.54);
  } else {
    // Erker mit Spitzdach
    const E = st === 3 ? [[0.5, -0.5]] : st === 4 ? [[-0.52, -0.52], [0.52, -0.52]] : st === 5 ? ztEcken(0.53) : [];
    for (const [ex, ez] of E) {
      wurf(ztVieleck(x + ex, z + ez, 0.2, 8), H - 0.3, H + 0.64);
      spitze(ztVieleck(x + ex, z + ez, 0.27, 8), x + ex, z + ez, H + 0.63, H + 1.45);
    }
  }
  return undefined;
}
const ZT_SNEU = new Set();
let ZT_MALT = null;
let ZT_SNR = 0; // zählt jede Änderung an Mauern und Türmen, die Schatten wirft
// diese Stücke kamen dazu, fielen weg oder sehen anders aus: Schattenbilder ringsum neu
function ztSchattenNeu(props) {
  if (typeof chunks3 === 'undefined' || typeof CHUNK3 === 'undefined') return;
  ZT_SNR++;
  for (const pr of props) {
    const x = pr.x * U3;
    const z = pr.y * U3 - 0.25;
    for (const dx of [0.8, -2]) for (const dz of [0.8, -2.9]) ZT_SNEU.add(Math.floor((x + dx) / CHUNK3) + ':' + Math.floor((z + dz) / CHUNK3));
  }
}
// der Boden dieses Blocks wurde neu gebaut (zuhause-grund.js), während sich Mauern änderten: sein Schattenbild noch einmal
function ztSchattenBlock(key) {
  ZT_SNEU.add(key);
}
function ztSchattenTick() {
  if (!ZT_MALT) {
    for (const key of ZT_SNEU) {
      ZT_SNEU.delete(key);
      // ein halb fertiger Boden dieses Blocks kennt noch die alten Mauern: verwerfen, er wird neu begonnen
      if (typeof chunkJob !== 'undefined' && chunkJob && chunkJob.key === key && chunkJob.part === 'terrain') chunkJob = null;
      const ch = chunks3.get(key);
      let tex = null;
      if (ch && ch.terrain) ch.terrain.traverse((o) => { if (o.material && o.material.userData && o.material.userData.shade3) tex = o.material.userData.shade3; });
      if (!tex) continue;
      const [cx, cz] = key.split(':').map(Number);
      const x0 = cx * CHUNK3;
      const z0 = cz * CHUNK3;
      ZT_MALT = { tex, gen: shadeImage3(x0, z0, shadeCasters3(x0 - 4, z0 - 4, x0 + CHUNK3 + 4, z0 + CHUNK3 + 4)) };
      break;
    }
    if (!ZT_MALT) return;
  }
  const r = ZT_MALT.gen.next();
  if (!r.done) return;
  const im = ZT_MALT.tex.image;
  if (im && im.data && im.data.length === r.value.length) {
    im.data.set(r.value);
    ZT_MALT.tex.needsUpdate = true;
  }
  ZT_MALT = null;
}
if (typeof shadeCasters3 === 'function' && typeof shdBox3 === 'function') {
  const _ztWerfer = shadeCasters3;
  // eslint-disable-next-line no-global-assign
  shadeCasters3 = function (x0, y0, x1, y1) {
    const out = _ztWerfer(x0, y0, x1, y1);
    const w = game.world;
    if (w && w.zuProps) {
      for (const L of w.zuProps) {
        if (!L) continue;
        for (const pr of L) {
          const x = pr.x * U3;
          const z = pr.y * U3 - 0.25;
          if (x < x0 - 1 || x > x1 + 1 || z < y0 - 1 || z > y1 + 1 || pr.type === 'zhtruemmer') continue;
          ztWirft3(out, pr, x, z);
        }
      }
    }
    return out;
  };
  if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhtruemmer = [0.2, 0.42, 0.28];
  if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: ztSchattenTick });
}
