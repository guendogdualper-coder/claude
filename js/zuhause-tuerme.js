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
const ZT_PH = [[0, 2.1, 2.35, 2.6, 2.8, 3.05], [0, 1.75, 2.2, 2.55, 2.85, 3.15], [0, 1.7, 2.1, 2.45, 2.8, 3.1]];
// Steinfarben der Türme: Pfeil wie die Mauerstufen, Frost bläulich hell, Feuer Basalt
const ZT_FROST = { t: BAU3_FROST, s: '#8fa8c2', h: '#c9dbea', d: '#667d97' };
const ZT_GLUT = { t: BAU3_GLUT, s: '#564c49', h: '#766a64', d: '#35302e' };
// Kristall: Länge (halbe Höhe) je Stufe · Feuerschale: Radius je Stufe
const ZT_KRISTALL = [0, 0.36, 0.46, 0.54, 0.6, 0.68];
const ZT_SCHALE = [0, 0.27, 0.33, 0.37, 0.41, 0.48];
// Höhe (Kacheln über dem Boden), aus der ein Turm schießt; dort sitzen Armbrust, Kristall und Flammen (ztTuerme3, zuhause-turmkraft.js)
function zuSpitzeH(code) {
  const ai = zuTAi(code);
  const st = zuTSt(code);
  if (ai > 3) return tnSpitzeH(ai, st);
  if (ai === 1) return ZT_PH[1][st] + 0.42 + ZT_KRISTALL[st];
  if (ai === 2) return ZT_PH[2][st] + 0.62;
  if (ai === 3) return [0, 0.72, 0.9, 1.12][st] || 0.8;
  return ZT_PH[0][st] + (st === 1 ? 0.68 : 0.61);
}

// --- Mauern in 3D ----------------------------------------------------------------------------------------------------
const ztQ = (t, o) => Object.assign({ mat: 'bau', shine: t }, o);
// Holzpfahl mit heller, angespitzter Spitze
// nei: Neigung [vor/zurück, zur Seite] – seit 16.62 steht kein Pfahl der Palisade mehr ganz gerade
function ztPfahl(b, M, x, z, h, r, k, nei) {
  const Q = nei ? ztLage(M, [x, 0, z], [nei[0], k * 0.7, nei[1]]) : M;
  const [px, pz] = nei ? [0, 0] : [x, z];
  b.add(cyl3(r * 0.95, r, h, 8), ZT_HOLZ[k % 4], ztQ(BAU3_HOLZ, { parent: Q, p: [px, h / 2, pz], shade: 0.22 }));
  b.add(lathe3('ztspitz' + r, [[r * 0.95, 0], [r * 0.62, 0.13], [0, 0.27]], 8), ZT_HOLZ_HELL, ztQ(BAU3_HOLZ, { parent: Q, p: [px, h - 0.004, pz] }));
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
function ztPalisade(b, M, mask, dmg, pf, v = 0) {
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
      const q = (k * 5 + v * 7) % 9;
      ztPfahl(b, A, x, 0.012 * ((q % 3) - 1), h + 0.05 * ((q % 5) - 2) * 0.6, [0.118, 0.125, 0.131][q % 3], k + v, [0.02 * ((q % 4) - 1.5), 0.017 * ((q % 5) - 2)]);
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
function ztZug(b, A, st, x0, x1, aus = '', v = 0) {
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
    // (seit 16.62 behauen: jeder etwas anders hoch, breit und verdreht, dazwischen Moos)
    ztStellen(x0, x1, 1 / 3).forEach((x, i) => {
      const k = (v * 3 + i * 5 + (x > 0 ? 1 : 0)) % 6;
      const h = 0.13 + 0.022 * (k % 4);
      b.add(fwStein(k, true), [S.h, '#bdb7a8', S.s][(k + i) % 3], ztQ(BAU3_STATUE, { parent: A, p: [x, H + 0.06 + h / 2, 0], s: [0.325, h, 0.5 + 0.03 * (k % 3)], r: [0.03 * ((k % 3) - 1), 0.05 * ((k % 5) - 2), 0] }));
      if (fwFein() && (k + v) % 4 === 1) fwMoos(b, A, x, H + 0.06 + h, 0.06, 0.14, 0.2, k);
    });
    return;
  }
  // Brüstung auf beiden Seiten, darauf Zinnen mit Deckplatte
  for (const s of [-1, 1]) {
    const z = s * (W / 2 - 0.02);
    b.add(ztKante(L, 0.12, 0.13, aus), S.s, ztQ(t, { parent: A, p: [m, H + 0.13, z] }));
    if (st <= 5) zi.forEach((x, i) => fwZinne(b, A, x, H + 0.185, z, S, v * 5 + i * 2 + (s > 0 ? 1 : 0), { kappe: st === 5 ? ZT_GOLD : null, ganz: st === 5, dorn: st === 4 ? ZT_EISEN : null }));
  }
  if (st <= 5 && fwFein()) fwGang(b, A, st, x0, x1, H + 0.085, +(W - 0.17).toFixed(3), v);
  const band = (y, h, c, o, zu) => b.add(ztKante(L, h, +(W + 0.1 * (1 - y / H) + zu).toFixed(3), aus), c, Object.assign({ parent: A, p: [m, y, 0] }, o));
  if (st === 3) band(H * 0.62, 0.07, S.h, ztQ(BAU3_STONE), 0.045);
  if (st === 4) for (const s of [-1, 1]) ztBohlen(b, s > 0 ? A : ztDreh(A, Math.PI), s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, (y) => (W + 0.1 * (1 - y / H)) / 2, H * 0.62, v * 3 + s);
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
// Bollwerk (seit 16.70 mit Bohlen, vorher sah es der Festungsmauer zu ähnlich): dicke, oben angespitzte Bohlen vor dem
// Stein, zwei Eisenbänder mit Bolzen darüber und Dornen nach außen. F: Blick nach +z, z(y) Abstand der Wand, h Oberkante
const ZT_BOHLE = ['#4d3526', '#5b402d', '#423023', '#543a29'];
function ztBohlen(b, F, x0, x1, z, h, v) {
  const L = +(x1 - x0).toFixed(3);
  const m = (x0 + x1) / 2;
  const n = Math.max(1, Math.round(L / 0.25));
  const w = L / n;
  const d = z(h / 2) + 0.02;
  for (let i = 0; i < n; i++) {
    const k = (i * 7 + v * 5 + 40) % 11;
    const hb = +(h - 0.05 + 0.02 * (k % 4)).toFixed(3);
    const x = x0 + (i + 0.5) * w;
    b.add(tinyBox(+(w - 0.016).toFixed(3), hb, 0.08), ZT_BOHLE[k % 4], ztQ(BAU3_BALKEN, { parent: F, p: [x, hb / 2 + 0.03, d], r: [-0.035, 0, 0.012 * ((k % 3) - 1)] }));
    b.add(ztStumpf(+(w - 0.016).toFixed(3), 0.08, 0.012, 0.03, 0.13), ZT_BOHLE[(k + 1) % 4], { parent: F, p: [x, hb + 0.03, d - 0.02], top: ZT_HOLZ_HELL, topK: 0.45 });
  }
  for (const y of [h * 0.3, h * 0.78]) {
    b.add(tinyBox(L, 0.11, 0.05), ZT_EISEN, ztQ(BAU3_EISEN, { parent: F, p: [m, y, d + 0.045] }));
    for (const x of ztStellen(x0, x1, 0.5)) b.add(tinyBox(0.07, 0.07, 0.03), '#98a1ad', { parent: F, p: [x, y, d + 0.075], mat: 'detail' });
  }
  for (const x of ztStellen(x0, x1, 0.5)) b.add(ztStumpf(0.1, 0.1, 0.006, 0.006, 0.4), '#7d8591', { parent: F, p: [x + 0.12, h + 0.12, d + 0.02], r: [1.15, 0, 0] });
}
// Schieferdach mit Eisenspitze
function ztSchieferdach(b, M, x, y, w, d, h) {
  b.add(ztStumpf(w, d, 0.05, +Math.max(0.05, d - w).toFixed(3), h), ZT_SCHIEFER, bauRoof3({ parent: M, p: [x, y, 0] }));
  b.add(ztKante(+(w + 0.03).toFixed(3), 0.05, +(d + 0.03).toFixed(3)), ZT_EISEN, { parent: M, p: [x, y + 0.01, 0] });
  const q = Math.max(0, (d - w) / 2);
  for (const z of q > 0.05 ? [-q, q] : [0]) b.add(ztStumpf(0.075, 0.075, 0.006, 0.006, 0.34), ZT_EISEN, { parent: M, p: [x, y + h - 0.03, z] });
}
// Pfeiler an Ecken, Enden und Abzweigen: eigener Kopf je Stufe
function ztPfeiler(b, M, st, v = 0) {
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
    ztEcken(e).forEach(([x, z], i) => fwZinne(b, M, x, y - 0.01, z, S, v * 7 + i, { w: 0.21, h: 0.25, d: 0.21, kappe: st === 5 ? ZT_GOLD : null, ganz: st === 5, dorn: st === 4 ? ZT_EISEN : null }));
    if (fwFein()) ztEckquader(b, M, 0.24, Hp, (yy) => P / 2 + 0.045 * (1 - yy / Hp), st === 4 ? S.d : S.h);
    if (st >= 4) {
      const c = st === 4 ? ZT_EISEN : ZT_GOLD;
      b.add(ztKante(+(P + 0.07).toFixed(3), 0.08, +(P + 0.07).toFixed(3)), c, { parent: M, p: [0, H * 0.66, 0] });
    }
    if (st === 4) ztSchieferdach(b, M, 0, y + 0.06, +(P - 0.02).toFixed(3), +(P - 0.02).toFixed(3), 0.44);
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
function ztSteinmauer(b, M, mask, st, dmg, pf, v = 0) {
  const S = ztStufe(st);
  const Z = ztZuege(M, mask);
  const gerade = ztGerade(mask);
  Z.forEach(({ A, x0, x1, aus }, zi) => {
    if (!dmg || zi) return ztZug(b, A, st, x0, x1, aus, v + zi);
    // beschädigt: vom ersten Zug steht ein Teil noch ganz, daneben klafft eine Bresche bis zur halben Höhe
    const xm = gerade ? 0.02 : x0 + 0.1;
    if (xm > x0 + 0.05) ztZug(b, A, st, x0, xm, aus.replace('e', ''), v);
    const L = +(x1 - xm).toFixed(3);
    const W = S.W;
    b.add(ztStumpf(L, +(W + 0.22).toFixed(3), L, +(W + 0.14).toFixed(3), 0.2), S.d, ztQ(BAU3_QUADER, { parent: A, p: [(xm + x1) / 2, 0, 0] }));
    for (const [f, h] of [[0.17, 0.62], [0.5, 0.36], [0.83, 0.52]]) b.add(ztStumpf(+(L / 3).toFixed(3), +(W + 0.1).toFixed(3), +(L / 3 - 0.02).toFixed(3), +(W + 0.05).toFixed(3), +(S.H * h).toFixed(3)), S.s, ztQ(S.t, { parent: A, p: [xm + L * f, 0, 0], shade: 0.14, top: S.d, topK: 0.5 }));
    ztBrocken(b, A, S, [[xm + L * 0.2, S.H * 0.62 + 0.05, 0.05, 0.19, 0.3], [xm + L * 0.55, S.H * 0.36 + 0.05, -0.06, 0.2, 1.7], [xm + L * 0.85, S.H * 0.52 + 0.04, 0.04, 0.15, 2.6],
      [xm + L * 0.3, 0.08, W / 2 + 0.2, 0.2, 0.8], [xm + L * 0.75, 0.06, W / 2 + 0.26, 0.15, 1.9], [xm + L * 0.5, 0.07, -W / 2 - 0.2, 0.18, 2.4]]);
  });
  if (!gerade) ztPfeiler(b, M, st, v);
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

// --- Torhaus über drei Felder (seit 16.58) -----------------------------------------------------------------------------
// Bis 16.57 war das Tor eine Kachel breit und der Bogen niedriger als die Figur (rund 1,7 Kacheln hoch): Sie verdeckte ihn
// ganz, und man sah nicht, dass man hindurchgeht. Jetzt stehen links und rechts Türme, dazwischen ein Bogen, innen 1,76
// breit und 2,2 hoch. Die Kamera schaut schräg von oben (rund 49°): der Sturz ist nur so tief wie die Mauer, sonst läge
// er vor dem Kopf der Figur im Durchgang. Die Flügel sind eigene, bewegliche Teile (ztTorblattGeo, zuhause-turmkraft.js).
// b halbe Breite innen, auf Kämpfer (ab hier rundet sich der Bogen), h Scheitel, x Mitte der Türme, H ihr Gesims, W Wand über dem Bogen
const ZT_TH = { b: 0.88, auf: 1.55, h: 2.2, x: 1.2, H: 2.86, W: 2.74 };
const ztBogenY = (x) => ZT_TH.auf + (ZT_TH.h - ZT_TH.auf) * Math.sqrt(Math.max(0, 1 - (x / ZT_TH.b) ** 2));
// n Punkte in gleichen Abständen auf dem Bogen (halbe Ellipse a × c): [x, y, Winkel nach außen]
function ztBogen(n, a, c) {
  const P = Array.from({ length: 181 }, (_, i) => [Math.cos((i / 180) * Math.PI) * a, Math.sin((i / 180) * Math.PI) * c]);
  const L = [0];
  for (let i = 1; i <= 180; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return Array.from({ length: n }, (_, k) => {
    const [x, y] = P[L.findIndex((l) => l >= ((k + 0.5) / n) * L[180])];
    return [+x.toFixed(3), +y.toFixed(3), Math.atan2(y / (c * c), x / (a * a))];
  });
}
// Wappentuch je Stufe: Tuch und Zeichen darauf (der Stein, nach dem das Spiel heißt)
const ZT_WAPPEN = [null, ['#9c3b2c', '#efe0b8'], ['#9c3b2c', '#efe0b8'], ['#86303a', '#e3cf96'], ['#93232f', '#cfd5dd'], ['#2f5597', ZT_GOLD], ['#3b2529', '#e0683a'], ['#2f5388', '#eef4fa'], ['#553599', '#e2ceff']];
const ztRaute = (w, h, t) => geo3(`ztra${w},${h},${t}`, () => {
  const R = [[0, h, 0], [-w, 0, 0], [0, -h, 0], [w, 0, 0]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(R.flatMap((p, i) => [...p, ...R[(i + 1) % 4], 0, 0, t]), 3));
  g.computeVertexNormals();
  return g;
});
// Tuch mit Stange und Zeichen (Rahmen F: Blick nach +z), oben bei y
function ztTorBanner(b, F, x, y, z, w, h, st, riss) {
  const [c, zeichen] = ZT_WAPPEN[st];
  const hh = riss ? +(h * 0.62).toFixed(3) : h;
  b.add(ztKante(+(w + 0.1).toFixed(3), 0.05, 0.05), st === 5 ? ZT_GOLD : st >= 6 ? ZT_EISEN : ZT_DUNKEL, { parent: F, p: [x, y, z + 0.02], mat: 'detail' });
  b.add(ztTuch(w, hh, riss ? 0.2 : 0.13), c, { parent: F, p: [x, y, z + 0.035], r: [-0.05, 0, 0], mat: 'detail' });
  // heller Saum oben und das Zeichen
  b.add(tinyBox(w, 0.045, 0.012), zeichen, { parent: F, p: [x, y - 0.09, z + 0.045], mat: 'detail' });
  if (!riss) b.add(ztRaute(+(w * 0.27).toFixed(3), +(w * 0.42).toFixed(3), 0.03), zeichen, { parent: F, p: [x, y - h * 0.47, z + 0.062], mat: st === 8 ? 'glow' : 'detail' });
}
// Fackel im Korb (Rahmen F: Blick nach +z), Fuß bei y an der Wand z
function ztFackel(b, F, x, y, z, st) {
  ztStab(b, F, [x, y, z - 0.02], [x, y + 0.24, z + 0.14], 0.03, st === 1 ? ZT_DUNKEL : ZT_EISEN, { kant: true, o: { mat: 'detail' } });
  b.add(cyl3(0.085, 0.05, 0.1, 6), st === 5 ? ZT_GOLD : ZT_EISEN, { parent: F, p: [x, y + 0.26, z + 0.14], mat: 'detail' });
  fwFeuer(b, F, x, y + 0.28, z + 0.14, 1, st === 8 ? 'seele' : 'feuer');
}
// Stelle der beiden vorderen Fackeln (Höhe, Abstand vor der Mitte): dort flackert Licht (ztTuerme3)
const ztFackelOrt = (st) => (st === 1 ? [1.28, 0.6] : [1.42, 0.68]);
function ztTorhaus(b, M, st, kap, dmg, k) {
  const S = ztStufe(st);
  const T = ZT_TH;
  const vh = [M, ztDreh(M, Math.PI)]; // Rahmen der Vorder- und der Rückseite
  if (kap) return ztTorhausRuine(b, M, st, k);
  if (st === 1) {
    // Palisade: je Seite vier Stämme mit Brettern und Strebe, darüber zwei Balken und ein Strohdach
    for (const s of [-1, 1]) {
      ztPfahl(b, M, s * 1.02, 0.25, 2.5, 0.145, s + 1);
      ztPfahl(b, M, s * 1.02, -0.25, 2.5, 0.145, s + 2);
      ztPfahl(b, M, s * 1.35, 0.25, dmg && s > 0 ? 1.5 : 2.2, 0.14, s + 3);
      ztPfahl(b, M, s * 1.35, -0.25, 2.26, 0.14, s + 4);
      b.add(ztStumpf(0.72, 0.98, 0.56, 0.74, 0.15), '#7a6242', { parent: M, p: [s * 1.19, 0, 0], mat: 'detail' });
      vh.forEach((F, i) => {
        const e = i ? -s : s;
        for (const [y, r] of [[0.46, 0.02], [0.98, -0.03], [1.5, 0.025]]) b.add(ztKante(0.66, 0.17, 0.05), ZT_HOLZ[(Math.round(y * 2) + i) % 4], ztQ(BAU3_BRETTER, { parent: F, p: [e * 1.19, y, 0.405], r: [0, 0, r] }));
        ztStab(b, F, [e * 0.98, 0.52, 0.45], [e * 1.4, 1.44, 0.45], 0.035, ZT_DUNKEL, { kant: true });
        ztFackel(b, F, e * 1.02, 0.99, 0.46, st);
      });
      for (const y of [0.24, 1.84]) for (const z of [-0.25, 0.25]) b.add(torus3(0.148, 0.028, Math.PI * 2, 4, 10), ZT_SEIL, { parent: M, p: [s * 1.02, y, z], r: [Math.PI / 2, 0, 0], mat: 'detail' });
      // Bug: schräge Stützen unter dem Balken
      ztStab(b, M, [s * 0.92, 1.72, 0], [s * 0.56, 2.24, 0], 0.05, ZT_DUNKEL, { kant: true });
    }
    for (const z of [-0.25, 0.25]) b.add(cyl3(0.105, 0.115, 3.06, 8), ZT_HOLZ[1], ztQ(BAU3_BALKEN, { parent: M, p: [0, 2.32, z], r: [0, 0, Math.PI / 2] }));
    for (let i = 0; i < 7; i++) b.add(ztKante(0.27, 0.05, 0.62), ZT_HOLZ[i % 4], ztQ(BAU3_BRETTER, { parent: M, p: [(i - 3) * 0.28, 2.45, 0], r: [0, 0.03 * ((i % 3) - 1), 0] }));
    // Dach: Stroh auf Sparren, vorn nur wenig über der Wand (sonst verdeckt die Traufe den Balken)
    for (const s of [-1, 1]) for (const z of [-0.26, 0.26]) ztStab(b, M, [s * 0.66, 2.46, z], [s * 0.66, 2.82, z], 0.045, ZT_HOLZ[1], { kant: true, o: ztQ(BAU3_BALKEN) });
    b.add(ztStumpf(1.86, 0.98, 1.6, 0.1, 0.52), '#d8b765', ztQ(BAU3_STROH, { parent: M, p: [0, 2.8, 0] }));
    b.add(ztStumpf(1.92, 1.04, 1.86, 0.98, 0.07), '#b0904a', ztQ(BAU3_STROH, { parent: M, p: [0, 2.75, 0] }));
    b.add(cyl3(0.06, 0.06, 1.72, 6), '#b0904a', { parent: M, p: [0, 3.32, 0], r: [0, 0, Math.PI / 2], mat: 'detail' });
    // Hirschschädel mit Geweih am Balken
    for (const F of vh) {
      const G = '#e6d8b8';
      b.add(ztStumpf(0.09, 0.07, 0.19, 0.12, 0.26), G, { parent: F, p: [0, 2.2, 0.42], mat: 'detail' });
      for (const s of [-1, 1]) {
        b.add(tinyBox(0.045, 0.05, 0.02), '#2a201a', { parent: F, p: [s * 0.055, 2.38, 0.485], mat: 'detail' });
        for (const [a, z, r] of [[[0.07, 2.46, 0.42], [0.27, 2.62, 0.48], 0.024], [[0.27, 2.62, 0.48], [0.36, 2.9, 0.5], 0.018], [[0.2, 2.56, 0.46], [0.17, 2.8, 0.53], 0.015], [[0.31, 2.74, 0.49], [0.46, 2.84, 0.52], 0.013]]) ztStab(b, F, [s * a[0], a[1], a[2]], [s * z[0], z[1], z[2]], r, G, { kant: true, o: { mat: 'detail' } });
      }
    }
    // Schwelle aus Bohlen
    for (let i = 0; i < 4; i++) b.add(ztKante(1.72, 0.05, 0.22), ZT_HOLZ[i], ztQ(BAU3_BRETTER, { parent: M, p: [0, 0.004, (i - 1.5) * 0.235] }));
    if (dmg) {
      for (const [x, z, r, l] of [[0.98, 0.62, 0.5, 0.6], [-1.3, 0.6, -0.7, 0.5]]) b.add(cyl3(0.09, 0.1, l, 7), ZT_HOLZ[2], ztQ(BAU3_BALKEN, { parent: M, p: [x, 0.1, z], r: [0, r, Math.PI / 2] }));
      for (const [x, z, r] of [[-0.98, 0.66, 0.4], [1.42, 0.62, 1.3], [1.1, -0.66, 2.2]]) b.add(tinyBox(0.2, 0.03, 0.05), ZT_HOLZ_HELL, { parent: M, p: [x, 0.03, z], r: [0, r, 0.1], mat: 'detail' });
    }
    return undefined;
  }
  const metall = st === 6 || st === 7;
  const Db = +(S.W + 0.14).toFixed(3);
  // Die beiden Türme
  for (const s of [-1, 1]) {
    const x = s * T.x;
    const leck = dmg && s > 0; // beschädigt: am rechten Turm fehlt ein Stück der Krone
    b.add(ztStumpf(0.76, 1.14, 0.69, 1.07, 0.3), S.d, ztQ(BAU3_QUADER, { parent: M, p: [x, 0, 0], shade: 0.15 }));
    b.add(ztStumpf(0.65, 1.03, 0.61, 0.97, T.H), S.s, ztQ(S.t, { parent: M, p: [x, 0, 0], shade: 0.16 }));
    b.add(ztKante(0.7, 0.08, 1.06), st === 5 ? ZT_GOLD : S.h, ztQ(st === 5 ? BAU3_STONE : metall ? S.t : BAU3_STONE, { parent: M, p: [x, T.H - 0.13, 0] }));
    b.add(ztKante(0.78, 0.12, 1.14), S.h, ztQ(BAU3_STONE, { parent: M, p: [x, T.H + 0.03, 0] }));
    const y = T.H + 0.09;
    // Krone: Zeltdach (2, 5), Zinnen (3, 4), Metallspitzen (6, 7), Kristall in Klauen (8)
    if (st === 2 || st === 5) {
      b.add(ztStumpf(0.86, 1.22, 0.05, 0.34, 0.62), st === 2 ? ZT_ZIEGEL : ZT_BLAU, bauRoof3({ parent: M, p: [x, y, 0] }));
      b.add(ztKante(0.1, 0.07, 0.42), st === 2 ? '#7d3626' : ZT_GOLD, { parent: M, p: [x, y + 0.63, 0], mat: 'detail' });
      if (st === 5) for (const z of [-0.17, 0.17]) {
        b.add(sphere3(0.065, 8, 6), ZT_GOLD, { parent: M, p: [x, y + 0.72, z] });
        b.add(ztStumpf(0.035, 0.035, 0.005, 0.005, 0.16), ZT_GOLD, { parent: M, p: [x, y + 0.76, z] });
      }
    } else if (st <= 4) {
      b.add(ztKante(0.52, 0.03, 0.86), S.d, ztQ(BAU3_QUADER, { parent: M, p: [x, y + 0.02, 0] }));
      if (st === 4) ztSchieferdach(b, M, x, y + 0.08, 0.62, 0.98, 0.64);
      for (const [ex, ez] of [[-0.27, -0.45], [-0.27, 0], [-0.27, 0.45], [0.27, -0.45], [0.27, 0], [0.27, 0.45], [0, -0.45], [0, 0.45]]) {
        if (!ex && st === 3) continue;
        if (leck && ez > 0 && ex >= 0) continue;
        const w = ex ? 0.22 : 0.16;
        fwZinne(b, M, x + ex, y, ez, S, k * 3 + (s + 1) * 9 + (ex * 10 | 0) + (ez * 20 | 0) + 40, { w, h: 0.28, d: 0.23, dorn: st === 4 && ex ? ZT_EISEN : null });
      }
    } else if (metall) {
      const c = st === 6 ? ZT_EISEN : '#eaf1f8';
      b.add(ztStumpf(0.7, 1.06, 0.05, 0.28, 0.5), S.s, ztQ(S.t, { parent: M, p: [x, y, 0] }));
      for (const z of [-0.12, 0.12]) b.add(ztStumpf(0.08, 0.08, 0.006, 0.006, 0.42), c, { parent: M, p: [x, y + 0.44, z] });
      for (const [ex, ez] of [[-0.33, -0.51], [-0.33, 0.51], [0.33, -0.51], [0.33, 0.51]]) if (!leck || ez < 0 || ex < 0) b.add(ztStumpf(0.09, 0.09, 0.006, 0.006, 0.36), c, { parent: M, p: [x + ex, y - 0.02, ez] });
      for (const yb of [0.42, 1.5, T.H - 0.36]) b.add(ztKante(0.72, 0.1, 1.08), st === 6 ? ZT_EISEN : '#e3ebf3', ztQ(S.t, { parent: M, p: [x, yb, 0] }));
    } else {
      const K = kristallPal3('#b98cff', '#1e1250');
      for (const [ex, ez] of [[-0.26, -0.44], [-0.26, 0.44], [0.26, -0.44], [0.26, 0.44]]) b.add(ztStumpf(0.17, 0.17, 0.035, 0.035, 0.46), S.d, { parent: ztLage(M, [x + ex, y, ez], [ez * -0.9, 0, ex * 1.3]) });
      kristall3(b, ztLage(M, [x, y + 0.22, 0], [0, 0.5 + s, 0]), 0.2, 0.52, K, { v: 2 + s, both: true, tip: 2, tipLow: 0.7 });
      for (const z of [-1, 1]) kristall3(b, ztLage(M, [x, y - 0.02, z * 0.3], [z * 0.5, 0.4, 0]), 0.085, 0.24, K, { v: 1, tip: 1.8, lod: 1 });
    }
    vh.forEach((F, i) => {
      const e = (i ? -s : s) * T.x;
      // Ecksteine, abwechselnd breit und schmal
      if (st <= 5) for (const c of [-1, 1]) for (let j = 0; j < 7; j++) {
        const w = j % 2 ? 0.11 : 0.17;
        b.add(tinyBox(w, 0.17, 0.03), S.h, { parent: F, p: [e + c * (0.31 - w / 2 + 0.012 - j * 0.0025), 0.46 + j * 0.33, 0.513 - j * 0.0045], mat: 'detail' });
      }
      if (st === 4) ztBohlen(b, F, e - 0.33, e + 0.33, () => 0.51, 0.98, k + i);
      if (st === 4) for (const yb of [1.84]) {
        b.add(ztKante(0.68, 0.1, 0.05), ZT_EISEN, ztQ(BAU3_EISEN, { parent: F, p: [e, yb, 0.5] }));
        for (const c of [-0.26, 0, 0.26]) b.add(tinyBox(0.055, 0.055, 0.03), '#8b939e', { parent: F, p: [e + c, yb, 0.535], mat: 'detail' });
      }
      if (st === 8) for (const [cx, cy, g] of [[-0.2, 0.28, 0.24], [0.17, 0.24, 0.18]]) kristall3(b, ztLage(F, [e + cx, cy, 0.54], [0.5, 0.3, -cx]), g * 0.34, g, kristallPal3('#b98cff', '#1e1250'), { v: 1, tip: 1.8, lod: 1 });
      if (st === 2) {
        // Schießscharte im Rahmen
        b.add(tinyBox(0.2, 0.62, 0.02), S.h, { parent: F, p: [e, 2.14, 0.497], mat: 'detail' });
        b.add(tinyBox(0.085, 0.5, 0.03), '#1b181c', { parent: F, p: [e, 2.14, 0.5], mat: 'detail' });
      } else ztTorBanner(b, F, e, 2.6, 0.5, 0.36, 0.88, st, leck && !i);
      ztFackel(b, F, e, 1.13, 0.52, st);
    });
  }
  // Bogen aus Keilsteinen, der Schlussstein ist größer
  ztBogen(11, T.b + 0.1, T.h - T.auf + 0.1).forEach(([x, y, a], i) => {
    const mitte = i === 5;
    b.add(ztKante(mitte ? 0.27 : 0.245, mitte ? 0.3 : 0.21, +(Db + (mitte ? 0.13 : 0.06)).toFixed(3)), mitte && st === 5 ? ZT_GOLD : i % 2 ? S.h : S.s, ztQ(metall ? S.t : BAU3_STONE, { parent: M, p: [x, T.auf + y + (mitte ? 0.05 : 0), 0], r: [0, 0, a - Math.PI / 2] }));
  });
  // Wand darüber: drei Stufen, deren Unterkante im Bogen liegt
  b.add(ztKante(1.86, +(T.W - 2.27).toFixed(3), Db), S.s, ztQ(S.t, { parent: M, p: [0, (2.27 + T.W) / 2, 0] }));
  for (const s of [-1, 1]) {
    b.add(ztKante(0.27, 0.16, Db), S.s, ztQ(S.t, { parent: M, p: [s * 0.575, 2.23, 0] }));
    b.add(ztKante(0.24, 0.32, Db), S.s, ztQ(S.t, { parent: M, p: [s * 0.8, 2.15, 0] }));
  }
  b.add(ztKante(1.88, 0.1, +(Db + 0.13).toFixed(3)), S.h, ztQ(metall ? S.t : BAU3_QUADER, { parent: M, p: [0, T.W + 0.03, 0] }));
  if (st === 5) b.add(ztKante(1.88, 0.045, +(Db + 0.09).toFixed(3)), ZT_GOLD, { parent: M, p: [0, T.W - 0.06, 0] });
  if (st === 2) for (let i = 0; i < 5; i++) b.add(ztFase(0.35, 0.14, +(Db + 0.04).toFixed(3), 0.035), i % 2 ? S.h : '#bdb7a8', ztQ(BAU3_STONE, { parent: M, p: [(i - 2) * 0.37, T.W + 0.14, 0] }));
  else for (const s of [-1, 1]) {
    const z = s * (Db / 2 - 0.02);
    b.add(ztKante(1.84, 0.12, 0.13), S.s, ztQ(S.t, { parent: M, p: [0, T.W + 0.13, z] }));
    if (st <= 5) for (const x of [-0.66, -0.22, 0.22, 0.66]) {
      if (dmg && s > 0 && x > 0.5) continue;
      fwZinne(b, M, x, T.W + 0.185, z, S, k + (s + 1) * 5 + (x * 10 | 0) + 20, { kappe: st === 5 ? ZT_GOLD : null, ganz: st === 5, dorn: st === 4 ? ZT_EISEN : null });
    } else if (metall) for (let x = -0.75; x < 0.8; x += 0.25) b.add(ztStumpf(st === 7 ? 0.1 : 0.075, 0.05, 0.006, 0.006, st === 7 ? 0.36 : 0.28), st === 7 ? '#eaf1f8' : '#7a828e', { parent: M, p: [x, T.W + 0.18, z] });
    else for (const x of [-0.62, 0.62]) {
      b.add(ztFase(0.26, 0.12, 0.17, 0.02, 'u'), S.h, ztQ(BAU3_STONE, { parent: M, p: [x, T.W + 0.24, z] }));
      kristall3(b, ztLage(M, [x, T.W + 0.28, z], [0, x * 7 + s, s * 0.12]), 0.07, 0.2, kristallPal3('#b98cff', '#1e1250'), { v: x > 0 ? 1 : 2, tip: 2, lod: 1 });
    }
  }
  if (metall) for (const yb of [2.4]) b.add(ztKante(1.86, 0.08, +(Db + 0.07).toFixed(3)), st === 6 ? ZT_EISEN : '#e3ebf3', ztQ(S.t, { parent: M, p: [0, yb + 0.22, 0] }));
  if (st === 8) kristall3(b, ztLage(M, [0, T.W + 0.3, 0], [0, 0.4, 0]), 0.17, 0.46, kristallPal3('#b98cff', '#1e1250'), { v: 3, both: true, tip: 2.2, tipLow: 0.8 });
  // Bollwerk: Fallgitter, hochgezogen – die Zähne schauen unter dem Bogen heraus
  if (st === 4) for (const x of [-0.64, -0.32, 0, 0.32, 0.64]) {
    const yo = ztBogenY(x) + 0.12;
    b.add(ztKante(0.06, 0.34, 0.06), ZT_EISEN, { parent: M, p: [x, yo - 0.14, 0] });
    b.add(ztStumpf(0.006, 0.006, 0.075, 0.075, 0.16), '#8b939e', { parent: M, p: [x, yo - 0.45, 0] });
  }
  // Schild über dem Schlussstein
  if (st >= 3) for (const F of vh) {
    const [c, zeichen] = ZT_WAPPEN[st];
    const z = Db / 2 + 0.05;
    b.add(ztFase(0.36, 0.4, 0.07, 0.03), st === 5 ? ZT_GOLD : metall ? '#c3cdd9' : S.h, { parent: F, p: [0, 2.6, z] });
    b.add(ztFase(0.27, 0.31, 0.03, 0.012), c, { parent: F, p: [0, 2.6, z + 0.04], mat: 'detail' });
    b.add(ztRaute(0.085, 0.125, 0.045), zeichen, { parent: F, p: [0, 2.6, z + 0.056], mat: st === 8 ? 'glow' : 'detail' });
  }
  // Schwelle aus sechs Platten
  for (let i = 0; i < 6; i++) b.add(ztKante(0.575, 0.05, 0.52), i % 2 ? S.h : S.s, ztQ(BAU3_STONE, { parent: M, p: [((i % 3) - 1) * 0.59, 0.002, i < 3 ? -0.27 : 0.27] }));
  if (dmg) {
    ztBrocken(b, M, S, [[1.0, 0.09, 0.78, 0.24, 0.5], [1.34, 0.07, 0.86, 0.17, 1.6], [0.74, 0.05, 0.7, 0.13, 2.7], [-1.08, 0.08, 0.76, 0.2, 0.9], [-1.42, 0.06, 0.7, 0.14, 2.2], [1.12, 0.07, -0.78, 0.18, 1.2]]);
    for (const F of vh) for (const [x, y, r, l] of [[-1.3, 0.9, 0.5, 0.5], [-1.24, 0.5, -0.5, 0.36], [-1.16, 1.24, -0.2, 0.3], [1.28, 1.7, 0.6, 0.5], [1.2, 1.32, -0.4, 0.34], [1.12, 0.66, 0.5, 0.4]]) b.add(tinyBox(0.035, l, 0.02), '#221e1b', { parent: F, p: [x, y, 0.512], r: [0, 0, r], mat: 'detail' });
  }
  return undefined;
}
// eingeschlagen: niedrige Stümpfe der Türme, Schutt daneben, ein Torblatt am Boden; die Mitte bleibt frei
function ztTorhausRuine(b, M, st, k) {
  const S = ztStufe(st);
  if (st === 1) {
    for (const s of [-1, 1]) {
      for (const [x, z, h, i] of [[1.02, 0.25, 0.46, 0], [1.02, -0.25, 0.3, 1], [1.35, 0.25, 0.24, 2], [1.35, -0.25, 0.5, 3]]) b.add(cyl3(0.11, 0.145, h, 7), ZT_HOLZ[i], ztQ(BAU3_HOLZ, { parent: M, p: [s * x, h / 2, z], top: ZT_HOLZ_HELL, topK: 0.8 }));
      b.add(ztStumpf(0.72, 0.98, 0.5, 0.7, 0.14), '#7a6242', { parent: M, p: [s * 1.19, 0, 0], mat: 'detail' });
    }
    for (const [x, z, l, r, y] of [[0.98, 0.62, 1.1, 0.35, 0.12], [-1.1, -0.58, 1.0, -0.6, 0.12], [-1.12, 0.5, 0.8, 1.2, 0.28], [1.24, -0.5, 0.8, -1.2, 0.26]]) b.add(cyl3(0.1, 0.12, l, 7), ZT_HOLZ[(l * 10 | 0) % 4], ztQ(BAU3_BALKEN, { parent: M, p: [x, y, z], r: [0, r, Math.PI / 2] }));
    b.add(ztStumpf(0.9, 0.6, 0.4, 0.2, 0.26), '#c9a85a', ztQ(BAU3_STROH, { parent: M, p: [-1.2, 0.08, 0.1], r: [0, 0.4, 0] }));
  } else {
    for (const s of [-1, 1]) {
      const x = s * ZT_TH.x;
      b.add(ztStumpf(0.76, 1.14, 0.69, 1.07, 0.22), S.d, ztQ(BAU3_QUADER, { parent: M, p: [x, 0, 0], shade: 0.15 }));
      for (const [ex, ez, h] of s > 0 ? [[-0.16, -0.26, 0.62], [0.16, -0.26, 0.5], [-0.16, 0.26, 0.34], [0.16, 0.26, 0.46]] : [[-0.16, -0.26, 0.44], [0.16, -0.26, 0.58], [-0.16, 0.26, 0.5], [0.16, 0.26, 0.3]]) b.add(ztStumpf(0.33, 0.52, 0.3, 0.47, h), S.s, ztQ(S.t, { parent: M, p: [x + ex, 0, ez], shade: 0.14, top: S.d, topK: 0.4 }));
    }
    const L = [];
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1;
      const a = i * 2.39 + k;
      const r = 0.34 + (i % 5) * 0.09;
      L.push([s * 1.18 + Math.cos(a) * r, 0.5 - r * 0.78 + (i % 3) * 0.04, Math.sin(a) * r * 1.25, 0.15 + (i % 4) * 0.045, i * 0.73 + 0.2]);
    }
    ztBrocken(b, M, S, L.map(([x, y, z, g, r]) => [x, Math.max(0.05, y), z, g, r]));
  }
  // zerbrochenes Torblatt
  const B = ztLage(M, [0.5, 0.09, -0.62], [0, 0.5, 0.05]);
  const metall = st >= 6;
  for (let i = 0; i < 4; i++) b.add(ztKante(0.15, 0.06, +(1.05 - (i % 3) * 0.17).toFixed(3)), metall ? (i % 2 ? S.s : S.h) : ZT_HOLZ[i], ztQ(metall ? S.t : BAU3_HOLZ, { parent: B, p: [(i - 1.5) * 0.165, 0, (i % 2) * 0.05] }));
  for (const z of [-0.24, 0.24]) b.add(ztKante(0.66, 0.085, 0.09), st === 5 ? ZT_GOLD : ZT_EISEN, { parent: B, p: [0, 0, z] });
}

// --- Türme in 3D -----------------------------------------------------------------------------------------------------
// Tür mit Rahmen, Bogenstein und Stufe (Blick nach +z, f Vorderkante)
function ztTuer(b, M, f, C) {
  b.add(ztKante(0.34, 0.09, 0.2), C.d, ztQ(C.tb || BAU3_STONE, { parent: M, p: [0, 0.045, f + 0.08] }));
  b.add(ztKante(0.26, 0.5, 0.05), C.tuer || ZT_HOLZ[1], ztQ(C.tuerQ || BAU3_BRETTER, { parent: M, p: [0, 0.34, f] }));
  for (const y of [0.22, 0.46]) b.add(tinyBox(0.25, 0.035, 0.07), ZT_EISEN, { parent: M, p: [0, y, f], mat: 'detail' });
  b.add(sphere3(0.022, 6, 5), ZT_GOLD, { parent: M, p: [0.08, 0.34, f + 0.035], mat: 'detail' });
  for (const s of [-1, 1]) for (const [y, h] of [[0.16, 0.2], [0.36, 0.17], [0.53, 0.15]]) b.add(ztFase(0.09, h, 0.1, 0.012), (y * 100 | 0) % 2 ? C.s : C.h, ztQ(C.tb || BAU3_STONE, { parent: M, p: [s * 0.17, y, f] }));
  for (const [x, y, r] of [[-0.12, 0.65, 0.6], [0.12, 0.65, -0.6]]) b.add(ztFase(0.17, 0.09, 0.1, 0.012), C.h, ztQ(C.tb || BAU3_STONE, { parent: M, p: [x, y, f], r: [0, 0, r] }));
  b.add(ztFase(0.1, 0.14, 0.12, 0.014), C.h, ztQ(C.tb || BAU3_STONE, { parent: M, p: [0, 0.71, f] }));
}
// Schießscharte mit hellem Rahmen; licht: Farbe des Scheins von innen
function ztScharte(b, M, y, f, C, licht, g = 1) {
  b.add(ztFase(+(0.19 * g).toFixed(3), +(0.4 * g).toFixed(3), 0.07, 0.015), C.h, ztQ(C.tb || BAU3_STONE, { parent: M, p: [0, y, f] }));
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
    fwZinne(b, A, 0, y + 0.165, W - 0.068, C, s * 7 + 3 + (W * 100 | 0), { w: 0.29, h: 0.26, kappe: o.kappe, ganz: !!o.kappe });
  }
  b.add(ztKante(2 * W, 0.12, 2 * W), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, y - 0.05, 0] }));
  b.add(ztKante(R(2 * W - 0.24), 0.03, R(2 * W - 0.24)), '#8a6846', ztQ(BAU3_BRETTER, { parent: M, p: [0, y + 0.02, 0] }));
  ztEcken(W - 0.13).forEach(([x, z], i) => {
    if ((o.ecken && o.ecken.includes(i)) || (o.dmg && i === 0)) return;
    fwZinne(b, M, x, y + 0.16, z, C, i * 5 + 2, { w: 0.28, h: 0.31, d: 0.28, kappe: o.kappe, ganz: true, dorn: o.dorn });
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
    // offen zur Kanzel (Osten)
    if (o.kanzel && Math.abs(a - Math.PI / 2) < 0.5) return;
    fwZinne(b, M, x, y + 0.165, z, C, i * 3 + n, { w: 0.25, h: 0.24, d: 0.16, a, schnee: o.stein });
  });
}
// Kanzel an der Ostseite (seit 16.60): dort steht die Besatzung von Frost- und Feuerturm (zuhause-turmwache.js), damit
// weder Kristall noch Flammen sie verdecken. Zwei Kragsteine, Platte mit Dielen, niedriges Geländer; y Höhe der Dielen
const ZT_KANZEL = { x: 0.76, z: 0.04 };
function ztKanzel(b, M, C, y, metall, knauf, glut) {
  const A = ztDreh(M, Math.PI / 2);
  for (const s of [-1, 1]) b.add(ztKeil(0.12, 0.4, 0.04, 0.5), C.d, ztQ(BAU3_STONE, { parent: A, p: [s * 0.2, y - 0.5, 0.4] }));
  b.add(ztKante(0.68, 0.09, 0.56), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, y - 0.055, 0.74] }));
  b.add(ztKante(0.58, 0.02, 0.5), '#8a6846', ztQ(BAU3_BRETTER, { parent: A, p: [0, y - 0.004, 0.73] }));
  const P = [[-0.3, 0.6], [-0.3, 0.98], [0.3, 0.98], [0.3, 0.6]];
  P.forEach(([x, z], i) => {
    b.add(ztKante(0.05, 0.25, 0.05), metall, { parent: A, p: [x, y + 0.115, z] });
    b.add(sphere3(0.038, 7, 5), knauf, glut ? { parent: A, p: [x, y + 0.27, z], mat: 'glow' } : { parent: A, p: [x, y + 0.27, z] });
    if (i < 3) for (const h of [0.1, 0.2]) ztStab(b, A, [x, y + h, z], [P[i + 1][0], y + h, P[i + 1][1]], 0.014, metall, { kant: true, o: { mat: 'detail' } });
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
    if (st === 1) return [[-0.55, y + 2.3, -0.62, 0.56, 0.28, '#c8452f', '#f1d48a']];
    if (st === 2) return [[-0.36, y + 2.05, -0.36, 0.6, 0.32, '#c8452f', '#f1d48a']];
    if (st === 3) return [[-0.49, y + 2.15, -0.49, 0.7, 0.36, '#c8452f', '#f1d48a']];
    if (st === 4) return [[-0.12, y + 2.4, -0.56, 0.78, 0.42, '#8a2730', '#c9ced6']];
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
    ztMast(b, M, [-0.36, H, -0.36], 2.05, ZT_HOLZ[1], ZT_GOLD);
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
    ztMast(b, M, [-0.49, H + 0.45, -0.49], 1.7, ZT_HOLZ[1], ZT_GOLD);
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
    ztMast(b, M, [-0.12, H, -0.56], 2.4, ZT_EISEN, '#aab2bd');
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
  // Schutzdach aus Stroh über der hinteren Hälfte (seit 16.60; vorher über der ganzen Plattform, es verdeckte den Schützen
  // von schräg oben): vorn hoch, nach hinten geneigt, auf vier Stützen mit Streben
  const yv = H + 1.62;
  const yh = H + 1.3;
  const zv = -0.12;
  const zh = -0.62;
  const nei = Math.atan2(yv - yh, zv - zh);
  for (const [i, sx] of [-1, 1, -1, 1].entries()) {
    const vorn = i < 2;
    const hy = (vorn ? yv : yh) - H - 0.02;
    b.add(cyl3(0.04, 0.048, +hy.toFixed(3), 7), ZT_HOLZ[i], ztQ(BAU3_HOLZ, { parent: M, p: [sx * 0.55, H + 0.06 + hy / 2, vorn ? zv - 0.04 : zh + 0.06] }));
    if (vorn) ztStab(b, M, [sx * 0.55, yv - 0.4, zv - 0.04], [sx * 0.28, yv - 0.04, zv - 0.03], 0.024, ZT_HOLZ[3], { kant: true, o: BK });
  }
  // Eckpfosten der vorderen Brüstung mit Knäufen
  for (const sx of [-1, 1]) {
    b.add(cyl3(0.042, 0.048, 0.62, 7), ZT_HOLZ[2], ztQ(BAU3_HOLZ, { parent: M, p: [sx * 0.56, H + 0.38, 0.56] }));
    b.add(sphere3(0.06, 8, 6), ZT_HOLZ_HELL, { parent: M, p: [sx * 0.56, H + 0.72, 0.56] });
  }
  const D = ztLage(M, [0, yv, zv], [-nei, 0, 0]);
  const tief = Math.hypot(yv - yh, zv - zh) + 0.12;
  b.add(ztKante(1.24, 0.07, 0.07), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: D, p: [0, -0.02, -0.03] }));
  b.add(ztKante(1.24, 0.06, 0.06), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: D, p: [0, -0.02, -tief + 0.16] }));
  for (const x of [-0.5, -0.17, 0.17, 0.5]) b.add(ztKante(0.05, 0.05, +(tief + 0.06).toFixed(3)), ZT_HOLZ[1], ztQ(BAU3_BALKEN, { parent: D, p: [x, 0.03, -tief / 2 + 0.04] }));
  // drei Lagen Stroh, jede steht etwas über; vorn hängen Halme herab
  const stroh = ['#c39a48', '#d3ae58', '#e2c272'];
  for (let k = 0; k < 3; k++) {
    const l = tief + 0.1 - k * 0.2;
    b.add(ztKante(+(1.42 - k * 0.05).toFixed(3), 0.075, +l.toFixed(3)), stroh[k], ztQ(BAU3_STROH, { parent: D, p: [0, 0.095 + k * 0.06, 0.08 - l / 2], shade: 0.12 }));
  }
  for (let k = 0; k < 17; k++) {
    const x = -0.68 + k * 0.085;
    b.add(ztStumpf(0.075, 0.035, 0.03, 0.02, 0.13 + (k % 3) * 0.03), stroh[k % 3], { parent: M, p: [x, yv + 0.12, zv + 0.09], r: [Math.PI - 0.2, 0, ((k * 7) % 5 - 2) * 0.05], mat: 'detail' });
  }
  for (const x of [-0.42, 0.42]) b.add(ztKante(0.05, 0.03, +(tief + 0.02).toFixed(3)), ZT_HOLZ[3], ztQ(BAU3_BALKEN, { parent: D, p: [x, 0.265, -tief / 2 + 0.02] }));
  ztMast(b, M, [-0.55, yh + 0.05, -0.62], 0.95, ZT_HOLZ[1], ZT_GOLD);
  if (dmg) {
    b.add(tinyBox(0.42, 0.04, 0.3), '#241b12', { parent: D, p: [0.26, 0.262, -0.2], r: [0, 0.3, 0], mat: 'detail' });
    for (const [x, z, r] of [[-0.3, 0.6, 0.4], [0.36, 0.54, 1.3], [0.05, 0.7, 2.2]]) b.add(ztKante(0.34, 0.04, 0.09), ZT_HOLZ[2], ztQ(BAU3_BALKEN, { parent: M, p: [x, 0.03, z], r: [0, r, 0] }));
  }
}
// === Frost- und Feuerturm: fünf Bauwerke je Art (seit 16.70) ===========================================================
// Form 1–5 (ab Stufe 1, 5, 10, 15 und 20) sind eigene Bauten, nicht mehr ein Turm mit etwas mehr Schmuck:
//   Frost  1 grauer Feldsteinturm im Schnee, eine Astgabel hält den Kristall · 2 bereifter Rundturm mit Eisenklauen
//          3 Schaft aus blauem Eis, Kristalle brechen heraus, oben eine Eisblüte · 4 Schieferturm, den ein Gletscher sprengt,
//          darüber eine gefrorene Welle · 5 Eispalast: weißer Marmor, vier Ecktürme mit Eisspitzen, Silber und Gold
//   Feuer  1 rußiger Feldsteinturm mit Eisenkorb · 2 Basalt mit Glut in den Fugen, Hörner, Schale · 3 Basaltsäulen, Lava läuft
//          in Rinnen herab, vier Feuerbecken · 4 Klauen aus Obsidian um einen glühenden Kern, Gitter, Ketten, Kessel
//          5 Schwarz und Gold: Krater mit Lavasee, vier goldene Drachenköpfe speien Feuer
// Damit das auch in der 2D-Ansicht zu sehen ist (der Zeichner kennt nur Formen und Eckenfarben, zuhause-bauleute2d.js), sind
// Steine, Lava, Eisadern und Ketten echte Formen. Bis Höhe 2 bleibt der Schaft auf allen Seiten breiter als 0,36: Dort stoßen
// die Mauern an und haben selbst kein Ende.

// --- Formen dafür -----------------------------------------------------------------------------------------------------
// Haut über Punktgitter mit Farbe je Ecke: L = [[P, F, rund], …], P[i][j] = [x, y, z], F[i][j] = Farbe. Die Außenseite liegt
// links herum: i läuft um die Achse (von +z nach +x), j nach oben; bei Bächen läuft i bergab und j von links nach rechts
function ztHaut(L) {
  const pos = [];
  const col = [];
  const idx = [];
  const c = new THREE.Color();
  for (const [P, F, rund] of L) {
    const [n, m, o] = [P.length, P[0].length, pos.length / 3];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { pos.push(...P[i][j]); c.set(F[i][j]); col.push(c.r, c.g, c.b); }
    for (let i = 0; i < (rund ? n : n - 1); i++) for (let j = 0; j < m - 1; j++) {
      const [a, d] = [o + i * m + j, o + ((i + 1) % n) * m + j];
      idx.push(a, d, d + 1, a, d + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
// Säule mit n Seiten und gefasten Kanten (Basalt, Marmor), Fuß bei 0, unten offen: unten r0, oben r1 (bis zur Ecke gemessen).
// v: Spielart mit ungleichen Seiten (0 = gleichmäßig), kipp: so schräg ist der Kopf abgebrochen. Seite 0 zeigt nach +z
const ztPrisma = (n, r0, r1, h, c, v = 0, kipp = 0) => geo3(`ztpr${n},${r0},${r1},${h},${c},${v},${kipp}`, () => {
  const rnd = mulberry32(911 + v * 31);
  const W = Array.from({ length: n }, (_, i) => ((i - 0.5 + (v ? (rnd() - 0.5) * 0.3 : 0)) / n) * Math.PI * 2);
  const K = W.map(() => (v ? 0.92 + rnd() * 0.15 : 1));
  const kw = rnd() * 6.28;
  const eck = (i, oben) => { const r = (oben ? r1 : r0) * K[i]; return [Math.sin(W[i]) * r, oben ? h + kipp * r1 * Math.cos(W[i] - kw) : 0, Math.cos(W[i]) * r]; };
  const nach = (p, q, l) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1; return p.map((x, k) => x + ((q[k] - x) / d) * l); };
  const N = W.map((_, i) => {
    const [p, q, o] = [eck(i, 0), eck((i + 1) % n, 0), eck(i, 1)];
    const [u, w] = [q.map((x, k) => x - p[k]), o.map((x, k) => x - p[k])];
    return fwN(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
  });
  const O = [0, 1, 0];
  const T = [];
  // je Seite i (Ecke i bis i + 1): Fläche, Fase zur nächsten Seite, Fase und Zwickel zum Kopf
  const S = W.map((_, i) => {
    const j = (i + 1) % n;
    const [a, d, A, D] = [eck(i, 0), eck(j, 0), eck(i, 1), eck(j, 1)];
    return [nach(a, d, c), nach(d, a, c), nach(nach(D, A, c), d, c), nach(nach(A, D, c), a, c)];
  });
  const Kopf = W.map((_, i) => { const p = eck(i, 1); return nach(p, [0, p[1], 0], c * 1.25); });
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [q, r] = [S[i], S[j]];
    T.push([q[0], q[1], q[2], N[i], N[i], N[i]], [q[0], q[2], q[3], N[i], N[i], N[i]]);
    T.push([q[1], r[0], r[3], N[i], N[j], N[j]], [q[1], r[3], q[2], N[i], N[j], N[i]]);
    T.push([q[3], q[2], Kopf[j], N[i], N[i], O], [q[3], Kopf[j], Kopf[i], N[i], O, O]);
    T.push([q[2], r[3], Kopf[j], N[i], N[j], O]);
    if (i > 1) T.push([Kopf[0], Kopf[i - 1], Kopf[i], O, O, O]);
  }
  return fwNetz(T);
});
// Bach, der an einer Wand herabläuft: W = [[x, y, z, Breite], …] von oben nach unten im Rahmen der Wand (z nach außen).
// Ränder dunkel, in der Mitte helle Stellen; art 0 Lava, 1 Eis
const ZT_BACH = [['#a3260a', '#ff6a18', '#ffb032', '#ffe48a'], ['#2f80c4', '#7ccdf5', '#bfeeff', '#ffffff']];
const ztBach = (W, v = 0, art = 0) => geo3(`ztbach${art},${v}:${W.map((w) => w.map((q) => +q.toFixed(3)).join()).join(';')}`, () => {
  const rnd = mulberry32(601 + v * 43);
  const [rand, warm, hell, weiss] = ZT_BACH[art];
  const Q = [];
  for (let i = 0; i + 1 < W.length; i++) {
    const [a, c] = [W[i], W[i + 1]];
    const n = Math.max(1, Math.round(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / 0.13));
    for (let k = 0; k < n; k++) Q.push(a.map((q, j) => q + (c[j] - q) * (k / n)));
  }
  Q.push(W[W.length - 1]);
  const [P, F] = [[], []];
  Q.forEach(([x, y, z, w], i) => {
    const [a, c] = [Q[Math.max(0, i - 1)], Q[Math.min(Q.length - 1, i + 1)]];
    const d = fwN(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    // quer zum Lauf (nach rechts) und aus der Wand heraus
    const l = Math.hypot(d[0], d[1]);
    const q = l > 0.3 ? [-d[1] / l, d[0] / l, 0] : [1, 0, 0];
    const o = [d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]];
    const m = i && i < Q.length - 1 ? (rnd() - 0.5) * w * 0.3 : 0;
    const [li, re] = [w * (0.4 + rnd() * 0.18), w * (0.4 + rnd() * 0.18)];
    const at = (s, h) => [x + q[0] * (s + m) + o[0] * h, y + q[1] * (s + m) + o[1] * h, z + q[2] * (s + m) + o[2] * h];
    const r = rnd();
    P.push([at(-li, 0), at(-li * 0.45, 0.022), at(re * 0.45, 0.022), at(re, 0)]);
    F.push([rand, r > 0.62 ? hell : warm, r < 0.3 ? hell : r > 0.8 ? weiss : warm, rand]);
  });
  return ztHaut([[P, F]]);
});
// flache Lache mit ausgefranstem Rand (Halbmesser 1), Lava oder Eis
const ztLache = (v, art = 0) => geo3(`ztlache${v},${art}`, () => {
  const rnd = mulberry32(227 + v * 19);
  const [rand, warm, hell, weiss] = ZT_BACH[art];
  const [P, F] = [[], []];
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2;
    const r = 0.8 + rnd() * 0.32;
    const at = (k, y) => [Math.sin(a) * r * k, y, Math.cos(a) * r * k];
    P.push([at(1, 0), at(0.78, 0.012), at(0.4, 0.016), [0, 0.018, 0]]);
    F.push([rand, rnd() < 0.3 ? hell : warm, rnd() < 0.4 ? weiss : hell, hell]);
  }
  return ztHaut([[P, F, true]]);
});
// glühender Fels als Wand nach +z (Breite und Höhe 1, Mitte unten bei 0): dunkle Kruste, helle Adern
const ztGlutwand = (v) => geo3('ztglw' + v, () => {
  const [P, F] = [[], []];
  for (let i = 0; i < 7; i++) {
    const [Z, C] = [[], []];
    for (let j = 0; j < 11; j++) {
      const [x, y] = [i / 6, j / 10];
      const k = 1 - Math.abs(Math.sin(x * 6.2 + 1.7 * Math.sin(y * 9 + v * 2.1) + v) * Math.cos(y * 11 - 1.3 * Math.sin(x * 5 + v)));
      Z.push([x - 0.5, y, 0.014 * Math.sin(i * 2.3 + j * 1.7 + v)]);
      C.push(k > 0.86 ? '#ffd766' : k > 0.62 ? '#ff8a24' : k > 0.36 ? '#d6400f' : '#6a1a0a');
    }
    P.push(Z);
    F.push(C);
  }
  return ztHaut([[P, F]]);
});
// Lavasee (Halbmesser 1): dunkle Schollen treiben auf der Glut
const ztLavasee = () => geo3('ztlavasee', () => {
  const rnd = mulberry32(1290);
  const [P, F] = [[], []];
  const n = 22;
  const [mx, mz] = [0.13, -0.09];
  for (let i = 0; i < n; i++) {
    const [Z, C] = [[], []];
    for (const [j, r] of [1, 0.84, 0.66, 0.46, 0.25, 0].entries()) {
      const a = ((i + (j && j < 5 ? (rnd() - 0.5) * 0.8 : 0)) / n) * Math.PI * 2;
      const q = j && j < 5 ? r + (rnd() - 0.5) * 0.1 : r;
      const [x, z] = [Math.sin(a) * q + mx * (1 - r), Math.cos(a) * q + mz * (1 - r)];
      const k = Math.sin(6.3 * x + 1.3) + Math.sin(5.7 * z - 0.8) + Math.sin(4.6 * (x + z) + 2.2) + Math.sin(9.1 * (x - z) + 0.6) * 0.8;
      Z.push([x, k > 0.75 ? 0.022 : 0, z]);
      C.push(!j ? '#8f260c' : k > 1.1 ? '#4a1810' : k > 0.6 ? '#a8330e' : k > -0.45 ? '#ff7a1e' : k > -1.3 ? '#ffb43c' : '#ffe08a');
    }
    P.push(Z);
    F.push(C);
  }
  return ztHaut([[P, F, true]]);
});
// Flamme aus vier Zungen, unten weißgelb, an den Spitzen rot; Höhe 1, Breite rund 0,8, Fuß bei 0
const ztLohe = (v) => geo3('ztlohe' + v, () => {
  const rnd = mulberry32(83 + v * 17);
  const L = [];
  for (const [x, z, h, r] of [[0, 0, 1, 0.3], [0.21, 0.07, 0.66, 0.2], [-0.2, 0.08, 0.74, 0.19], [0.02, -0.19, 0.6, 0.19]]) {
    const hh = h * (0.9 + rnd() * 0.2);
    const [nx, nz] = [(rnd() - 0.5) * 0.34 + x * 0.4, (rnd() - 0.5) * 0.24];
    const w = rnd() * 6;
    const [P, F] = [[], []];
    for (let i = 0; i < 4; i++) {
      const Z = [];
      for (const [y, k] of [[0, 0.7], [0.2, 1], [0.56, 0.6], [1, 0]]) { const a = w + (i / 4) * Math.PI * 2 + y * 0.9; Z.push([x + nx * y * y + Math.sin(a) * r * k, hh * y, z + nz * y * y + Math.cos(a) * r * k]); }
      P.push(Z);
      F.push(['#fff1b8', '#ffcb52', '#ff8a26', '#e2461a']);
    }
    L.push([P, F, true]);
  }
  return ztHaut(L);
});
const ztFeuerchen = (b, M, p, g, v = 0) => b.add(ztLohe(v & 3), null, { parent: M, p, s: [g * 0.86, g, g * 0.86], r: [0, v * 1.3, 0], mat: 'glow' });
// Eiszapfen: hängt von y = 0 bis −1, Halbmesser 1, leicht krumm
const ztZapfenGeo = (v) => geo3('ztzapf' + v, () => {
  const [P, F] = [[], []];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + v;
    const at = (r, y, k) => [Math.sin(a) * r + 0.3 * k * Math.sin(v * 2.1), y, Math.cos(a) * r + 0.3 * k * Math.cos(v * 1.7)];
    P.push([at(0.05, -1, 1.3), at(0.5, -0.5, 0.6), at(0.86, -0.16, 0), at(1, 0, 0)]);
    F.push(['#6fc4ee', '#a5def8', '#d8f3ff', '#ffffff']);
  }
  return ztHaut([[P, F, true]]);
});
const ztZapfen = (b, M, x, y, z, l, r, v = 0) => b.add(ztZapfenGeo(v & 3), null, { parent: M, p: [x, y, z], s: [r, l, r], r: [0, v * 1.9, 0], mat: 'detail' });
// dicker Schnee auf einem Ring: innen r0, außen Halbmesser 1, Dicke 1 (mit s strecken); außen hängt er in Zungen über
const ztSchneering = (v, r0) => geo3(`ztsring${v},${r0}`, () => {
  const rnd = mulberry32(331 + v * 41);
  const n = 26;
  const [P, F] = [[], []];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.97 + rnd() * 0.08;
    const h = 0.72 + rnd() * 0.5;
    const t = i % 3 ? -0.1 - rnd() * 0.5 : -0.7 - rnd() * 1.1;
    const at = (q, y) => [Math.sin(a) * q, y, Math.cos(a) * q];
    P.push([at(r * 0.97, t), at(r, t * 0.4 + 0.1), at(r * 0.95, h * 0.72), at((r + r0) / 2, h), at(r0, 0)]);
    F.push(['#b4d2ec', '#dcebf8', '#ffffff', '#ffffff', '#dceaf6']);
  }
  return ztHaut([[P, F, true]]);
});
// Kette von a nach z, in der Mitte um hang durchgehängt; g Länge eines Glieds
const ztGlied = () => geo3('ztglied', () => new THREE.TorusGeometry(0.3, 0.12, 3, 6).scale(0.95, 1.5, 1));
function ztKette(b, M, a, z, hang, g, farbe) {
  const at = (k) => [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k - hang * 4 * k * (1 - k), a[2] + (z[2] - a[2]) * k];
  const n = Math.max(3, Math.round((Math.hypot(z[0] - a[0], z[1] - a[1], z[2] - a[2]) + hang) / (g * 0.86)));
  for (let i = 0; i < n; i++) {
    const [p, q] = [at(i / n), at((i + 1) / n)];
    const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize();
    const dreh = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i % 2) * 1.57 + 0.4));
    b.add(ztGlied(), farbe, { parent: M, m: new THREE.Matrix4().compose(new THREE.Vector3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2), dreh, new THREE.Vector3(g, g, g)), mat: 'detail', shine: 0.5 });
  }
}
// Feldsteine in ungleichen Reihen auf einem runden Schaft: R(y) Halbmesser, farbe(y, Zufall), frei(Winkel, y): Lücke (Tür)
function ztFeldsteine(b, M, y0, y1, R, farbe, v, frei) {
  const rnd = mulberry32(577 + v);
  let y = y0;
  let k = v;
  while (y < y1 - 0.05) {
    const h = Math.min(0.13 + rnd() * 0.085, y1 - y);
    const r = R(y + h / 2);
    const B = Array.from({ length: Math.round((Math.PI * 2 * r) / (0.23 + rnd() * 0.05)) }, () => 0.65 + rnd() * 0.7);
    const sum = B.reduce((s, q) => s + q, 0);
    let a = rnd() * 6.28;
    for (const q of B) {
      const da = (q / sum) * Math.PI * 2;
      const m = a + da / 2;
      a += da;
      const zuf = rnd();
      if (frei && frei(Math.atan2(Math.sin(m), Math.cos(m)), y + h / 2)) continue;
      b.add(fwBuckel(k++ % 6), farbe(y + h / 2, zuf), ztQ(BAU3_STATUE, { parent: M, p: [Math.sin(m) * (r - 0.014), y + h / 2, Math.cos(m) * (r - 0.014)], r: [0, m, 0], s: [da * r * 1.02, h * 1.03, 0.045 + zuf * 0.03] }));
    }
    y += h;
  }
}
// Boden aus Dielen in einem Kreis; y Oberkante, R Halbmesser
function ztDielen(b, M, y, R, n, farbe) {
  const d = (2 * R) / n;
  for (let i = 0; i < n; i++) {
    const z = (i - (n - 1) / 2) * d;
    const l = 2 * Math.sqrt(Math.max(0.02, R * R - z * z * 0.92)) + ((i * 7) % 3) * 0.025;
    b.add(ztKante(+l.toFixed(3), 0.05, +(d - 0.008).toFixed(3)), farbe(i), ztQ(BAU3_HOLZ, { parent: M, p: [((i * 5) % 3 - 1) * 0.012, y - 0.026, z] }));
  }
}
// hölzerne Kanzel der ersten Form: Tragbalken mit Streben, vier Dielen, Pfosten mit Seil (Maße wie ztKanzel)
function ztHolzkanzel(b, M, y, farbe) {
  const A = ztDreh(M, Math.PI / 2);
  for (const s of [-1, 1]) {
    ztStab(b, A, [s * 0.2, y - 0.62, 0.38], [s * 0.2, y - 0.1, 0.88], 0.036, farbe(3), { kant: true, o: ztQ(BAU3_BALKEN) });
    b.add(ztKante(0.085, 0.085, 0.7), farbe(1), ztQ(BAU3_BALKEN, { parent: A, p: [s * 0.2, y - 0.092, 0.68] }));
  }
  for (let i = 0; i < 4; i++) b.add(ztKante(0.64 + ((i * 3) % 4) * 0.02, 0.045, 0.138), farbe(i), ztQ(BAU3_HOLZ, { parent: A, p: [((i * 5) % 3 - 1) * 0.014, y - 0.026, 0.53 + i * 0.146] }));
  const P = [[-0.3, 0.56], [-0.3, 0.98], [0.3, 0.98], [0.3, 0.56]];
  P.forEach(([x, z], i) => {
    b.add(ztStumpf(0.065, 0.065, 0.05, 0.05, 0.31), farbe(i + 1), ztQ(BAU3_HOLZ, { parent: A, p: [x, y - 0.03, z], r: [((i * 7) % 3 - 1) * 0.05, 0, ((i * 5) % 3 - 1) * 0.05] }));
    if (i > 2) return;
    // Seil, leicht durchhängend
    const q = P[i + 1];
    const m = [(x + q[0]) / 2, y + 0.16, (z + q[1]) / 2];
    ztStab(b, A, [x, y + 0.23, z], m, 0.016, ZT_SEIL, { kant: true, o: { mat: 'detail' } });
    ztStab(b, A, m, [q[0], y + 0.23, q[1]], 0.016, ZT_SEIL, { kant: true, o: { mat: 'detail' } });
  });
}
// Spitzbogenfenster mit Licht und Rahmen, Wand nach +z bei f, Unterkante y
const ztLanzette = (w, h) => geo3(`ztlanz${w},${h}`, () => {
  const [x, k] = [w / 2, h * 0.68];
  const O = [0, 0, 1];
  return fwNetz([[[-x, 0, 0], [x, 0, 0], [x, k, 0], O, O, O], [[-x, 0, 0], [x, k, 0], [-x, k, 0], O, O, O], [[-x, k, 0], [x, k, 0], [0, h, 0], O, O, O]]);
});
function ztSpitzfenster(b, F, y, f, w, h, licht, rahmen, o) {
  const q = Object.assign({ parent: F, mat: 'detail' }, o);
  b.add(ztLanzette(w, h), licht, { parent: F, p: [0, y, f + 0.022], mat: 'glow' });
  const k = h * 0.68;
  for (const s of [-1, 1]) {
    b.add(gmQ(0.036, k + 0.03, 0.06), rahmen, Object.assign({}, q, { p: [s * (w / 2 + 0.012), y + k / 2, f + 0.012] }));
    const l = Math.hypot(w / 2 + 0.014, h - k);
    b.add(gmQ(0.036, l + 0.035, 0.06), rahmen, Object.assign({}, q, { p: [s * (w / 4 + 0.008), y + (k + h) / 2 + 0.008, f + 0.012], r: [0, 0, s * Math.atan2(w / 2 + 0.014, h - k)] }));
  }
  b.add(gmQ(w + 0.1, 0.04, 0.09), rahmen, Object.assign({}, q, { p: [0, y - 0.015, f + 0.02] }));
  b.add(gmQ(0.018, h * 0.82, 0.03), rahmen, Object.assign({}, q, { p: [0, y + h * 0.42, f + 0.022] }));
}
// Kristall wie kristall3, aber mit rundum gemittelten Normalen: Die Facetten kommen aus den Eckenfarben, die Umrisshülle bleibt
// geschlossen (kristall3 mit „lit“ hat harte Kanten, dort reißt der Umriss großer Kristalle auf)
const ztKriGeo = (part, pal, v, lod, tp) => geo3(`ztkri${part}${lod}:${v & 3}:${tp}:${pal.key}`, () => {
  const g = kristallGeo3(part, pal, v, lod, tp).clone();
  const [p, n] = [g.attributes.position.array, g.attributes.normal.array];
  const S = new Map();
  const key = (i) => p[i].toFixed(3) + ',' + p[i + 1].toFixed(3) + ',' + p[i + 2].toFixed(3);
  for (let i = 0; i < p.length; i += 3) { const s = S.get(key(i)) || [0, 0, 0]; for (let k = 0; k < 3; k++) s[k] += n[i + k]; S.set(key(i), s); }
  for (let i = 0; i < p.length; i += 3) {
    const s = S.get(key(i));
    // am Rand zwischen Körper und Spitze beide gleich, damit kein Spalt bleibt
    const q = part === 'k' || p[i + 1] < 0.01 ? fwN(p[i], 0, p[i + 2]) : fwN(s[0], s[1], s[2]);
    for (let k = 0; k < 3; k++) n[i + k] = q[k];
  }
  return g;
});
function ztKristall(b, M, r, h, pal, o = {}) {
  const [v, lod, tp] = [o.v || 0, o.lod || 0, o.taper || 0.88];
  const q = { parent: M, mat: o.mat || 'lit' };
  b.add(ztKriGeo('k', pal, v, lod, tp), null, Object.assign({ s: [r, h, r] }, q));
  b.add(ztKriGeo('s', pal, v, lod, tp), null, Object.assign({ p: [0, h, 0], s: [r, r * (o.tip || 1), r] }, q));
}
// unregelmäßig gebrochene Säule aus Eis oder Obsidian: Y = [[Höhe, Halbmesser, x, z], …] von unten nach oben, Halbmesser 0 = Spitze.
// Jede Facette hat ihren eigenen Ton (Licht von vorn links, dazu Zufall), die Normalen sind rund
const ztSchliff = (key, n, Y, pal, v) => geo3(`ztschliff${key}:${pal.key}`, () => {
  const rnd = mulberry32(v);
  const L = fwN(-0.42, 0.5, 0.76);
  const [pos, nor, col] = [[], [], []];
  const [y0, y1] = [Y[0][0], Y[Y.length - 1][0]];
  const c = new THREE.Color();
  const ton = (t) => { t = Math.max(0, Math.min(1, t)) * 3; return t < 1 ? c.copy(pal.deep).lerp(pal.base, t) : t < 2 ? c.copy(pal.base).lerp(pal.light, t - 1) : c.copy(pal.light).lerp(pal.glint, t - 2); };
  const P = Y.map(([y, r, x = 0, z = 0], j) => (r ? Array.from({ length: n }, (_, i) => {
    const a = ((i + (j & 1) * 0.5 + (rnd() - 0.5) * 0.45) / n) * Math.PI * 2;
    const q = r * (0.92 + rnd() * 0.16);
    const p = [x + Math.sin(a) * q, y + (j && j < Y.length - 1 ? (rnd() - 0.5) * 0.3 * Math.min(y - Y[j - 1][0], Y[j + 1][0] - y) : 0), z + Math.cos(a) * q];
    return { p, n: fwN(Math.sin(a), j && j < Y.length - 1 ? ((Y[j - 1][1] - Y[j + 1][1]) / (Y[j + 1][0] - Y[j - 1][0])) * 0.8 : 0, Math.cos(a)) };
  }) : [{ p: [x, y, z], n: [0, 1, 0] }]));
  const tri = (a, b, d) => {
    const [u, w] = [b.p.map((q, k) => q - a.p[k]), d.p.map((q, k) => q - a.p[k])];
    const f = fwN(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]);
    const t = 0.1 - (pal.dunkler || 0) + 0.55 * Math.max(0, f[0] * L[0] + f[1] * L[1] + f[2] * L[2]) + (rnd() - 0.35) * 0.4;
    for (const q of [a, b, d]) { pos.push(...q.p); nor.push(...q.n); ton(t + 0.22 * ((q.p[1] - y0) / (y1 - y0)) - 0.05); col.push(c.r, c.g, c.b); }
  };
  for (let j = 0; j + 1 < P.length; j++) for (let i = 0; i < n; i++) {
    const [u, o, k] = [P[j], P[j + 1], (i + 1) % n];
    if (o.length < 2) tri(u[i], u[k], o[0]);
    else if (j & 1) { tri(u[i], o[k], o[i]); tri(u[i], u[k], o[k]); } else { tri(u[i], u[k], o[i]); tri(u[k], o[k], o[i]); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
});
const ztPalette = (key, deep, base, light, glint, dunkler = 0) => ({ key, dunkler, deep: new THREE.Color(deep), base: new THREE.Color(base), light: new THREE.Color(light), glint: new THREE.Color(glint) });
// Obsidian: schwarzes Glas mit hellen Bruchkanten · tiefes Gletschereis
const ztObsidian = () => ztObsidian.pal || (ztObsidian.pal = ztPalette('ztobsidian', '#0a080c', '#1f1a24', '#4a4152', '#b7a9bd', 0.16));
const ztBlaueis = () => ztBlaueis.pal || (ztBlaueis.pal = ztPalette('ztblaueis', '#1a68bd', '#3f9fe6', '#97daf8', '#ffffff'));
// Splitter aus einem Stück, unten dick, zur Spitze hin etwas geneigt
function ztZacken(b, M, r, h, pal, v, n = 6) {
  const q = +(h / r).toFixed(1);
  b.add(ztSchliff(`z${v},${n},${q}`, n, [[0, 1], [q * 0.3, 0.98, 0.03, 0.02], [q * 0.58, 0.8, -0.03, 0.05], [q * 0.8, 0.5, 0.04, 0.02], [q, 0, 0.1, -0.05]], pal, 61 + v * 13), null, { parent: M, s: r });
}
// goldener Drachenkopf als Wasserspeier: schaut nach +z, der Hals steckt bei 0 in der Wand; g Größe (das Feuer: ztZier3)
function ztDrachenkopf(b, M, g, gold, dunkel) {
  const G = (geo, p, r, c = gold, o) => b.add(geo, c, Object.assign({ parent: ztLage(M, p.map((q) => q * g), r), s: g, shine: 0.75 }, o));
  const V = Math.PI / 2;
  const alt = darker(gold, 0.26);
  b.add(tube3([[0, -0.24, -0.1], [0, -0.17, 0.1], [0, -0.02, 0.24], [0, 0.07, 0.34]], 0.15, 0.105, 5, 7), alt, { parent: M, s: g, shine: 0.75 });
  // Kamm auf dem Hals
  for (const [y, z, h] of [[0.0, 0.06, 0.13], [0.12, 0.17, 0.15]]) G(ztStumpf(0.035, 0.1, 0.008, 0.02, h), [0, y, z], [-0.5, 0, 0], dunkel, { mat: 'detail' });
  G(ztKlotz(0.2, 0.2, 0.25, 0.22, 0.17, 0.035), [0, 0.08, 0.27], [V, 0, 0]);
  G(ztKlotz(0.21, 0.13, 0.12, 0.075, 0.26, 0.022), [0, 0.12, 0.42], [V + 0.1, 0, 0]);
  G(ztKlotz(0.17, 0.065, 0.09, 0.04, 0.24, 0.014), [0, 0, 0.4], [V + 0.52, 0, 0], alt);
  b.add(sphere3(1, 7, 5), '#ff7a1e', { parent: M, p: [0, 0.045 * g, 0.45 * g], s: [0.07 * g, 0.045 * g, 0.1 * g], mat: 'glow' });
  for (const s of [-1, 1]) {
    // Brauen, Augen, Nüstern, Zähne, Hörner, Backendornen
    G(ztStumpf(0.05, 0.16, 0.03, 0.05, 0.05), [s * 0.085, 0.175, 0.4], [0.25, 0, -s * 0.3]);
    b.add(sphere3(0.028, 6, 4), '#ff4a1c', { parent: M, p: [s * 0.115 * g, 0.155 * g, 0.435 * g], s: g, mat: 'glow' });
    G(sphere3(0.027, 6, 4), [s * 0.04, 0.13, 0.665], [0, 0, 0], gold, { mat: 'detail' });
    for (const z of [0.52, 0.62]) G(ztSpitze(0.03, 0.03, 0.06), [s * (0.075 - (z - 0.52) * 0.25), 0.055, z], [Math.PI, 0, 0], '#fff4dc', { mat: 'detail' });
    b.add(tube3([[s * 0.08, 0.17, 0.33], [s * 0.14, 0.27, 0.22], [s * 0.17, 0.34, 0.07], [s * 0.13, 0.43, -0.04]], 0.04, 0.007, 5, 5), dunkel, { parent: M, s: g });
    G(ztStumpf(0.03, 0.06, 0.006, 0.01, 0.14), [s * 0.12, 0.05, 0.33], [-1.2, 0, -s * 0.5], gold, { mat: 'detail' });
  }
}
// Einschlag mit Rissen: kantiges Loch, durch das ein gezackter, spitz auslaufender Riss geht; heller Rand = frische Bruchkante,
// glut: Der Riss leuchtet und hat einen dunklen Saum.
// R: Halbmesser des Schafts (0 = gerade Wand), dann liegt der Riss auf der Rundung an
const ztRiss = (v, R, tief, rand, glut = false) => geo3(`ztriss${v},${R}${tief}${rand}${glut ? 'g' : ''}`, () => {
  const rnd = mulberry32(881 + v * 17);
  const [P, F] = [[], []];
  const [ct, cr] = [new THREE.Color(tief), new THREE.Color(rand)];
  const tri = (h, c, ...Q) => {
    for (const [x, y] of Q) {
      const a = R ? x / R : 0;
      P.push(R ? Math.sin(a) * (R + h) : x, y, R ? Math.cos(a) * (R + h) - R : h);
      F.push(c.r, c.g, c.b);
    }
  };
  // Band aus Zickzackstücken: L = [[x, y, halbe Breite], …], quer dazu verbreitert, gegen den Uhrzeigersinn
  const band = (L, h, c, dx, dy, mehr) => {
    for (let i = 0; i + 1 < L.length; i++) {
      const [[ax, ay, aw], [bx, by, bw]] = [L[i], L[i + 1]];
      const l = Math.hypot(bx - ax, by - ay) || 1;
      const [nx, ny] = [-(by - ay) / l, (bx - ax) / l];
      const [a, b] = [aw ? aw + mehr : 0, bw ? bw + mehr : 0];
      const [p, q, r, s] = [[ax + dx - nx * a, ay + dy - ny * a], [bx + dx - nx * b, by + dy - ny * b], [bx + dx + nx * b, by + dy + ny * b], [ax + dx + nx * a, ay + dy + ny * a]];
      tri(h, c, p, q, r);
      if (a) tri(h, c, p, r, s);
    }
  };
  const zug = (x, y, a, n, w) => {
    const L = [[x, y, w]];
    for (let i = 1; i <= n; i++) {
      const b = a + (i % 2 ? 0.55 : -0.55) + (rnd() - 0.5) * 0.4;
      const l = 0.075 + rnd() * 0.05;
      x += Math.sin(b) * l;
      y += Math.cos(b) * l;
      L.push([x, y, i === n ? 0 : w * (1 - i / (n + 0.6))]);
    }
    return L;
  };
  const Z = [];
  // ein langer Riss quer durch das Loch, davon zweigen wenige kurze ab (gleich lange Arme sähen aus wie ein Männchen)
  for (const [i, a] of [0.4, 3.75].entries()) {
    const w = a + (rnd() - 0.5) * 0.3;
    const L = zug(Math.sin(w) * 0.03, Math.cos(w) * 0.03, w, i ? 4 : 6, 0.026);
    Z.push(L);
    const [x, y] = L[i ? 1 : 3];
    Z.push(zug(x, y, w + (v & 1 ? 1.1 : -1.1), i ? 1 : 2, 0.012));
  }
  const [mehr, ox, oy] = glut ? [0.013, 0, 0] : [0.004, 0.007, -0.009];
  for (const L of Z) band(L, 0.004, cr, ox, oy, mehr);
  for (const L of Z) band(L, 0.009, ct, 0, 0, 0);
  const n = 8;
  const W = Array.from({ length: n }, (_, i) => (0.045 + rnd() * 0.03) * (1 + 0.55 * Math.abs(Math.cos(-(i / n) * Math.PI * 2 - 0.45))));
  const ecke = (i, m) => { const a = -((i % n) / n) * Math.PI * 2; return [Math.sin(a) * (W[i % n] + m), Math.cos(a) * (W[i % n] + m)]; };
  for (let i = 0; i < n; i++) {
    tri(0.006, cr, [0, 0], ecke(i, 0.024), ecke(i + 1, 0.024));
    tri(0.012, ct, [0, 0], ecke(i, 0), ecke(i + 1, 0));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(F, 3));
  g.computeVertexNormals();
  return g;
});
// Schaden: Einschläge L = [[Winkel, Höhe, Abstand, Fassung, Größe], …] und Steine der Form C davor
function ztTreffer(b, M, C, L, R, tief, rand, mat = 'detail') {
  for (const [a, y, z, v, g] of L) b.add(ztRiss(v, R, tief, rand, mat === 'glow'), null, { parent: ztLage(ztDreh(M, a), [0, y, z], [0, 0, v * 1.7]), s: [g, g, 1], mat });
  ztBrocken(b, M, C, [[0.52, 0.09, 0.44, 0.24, 0.3], [-0.46, 0.08, 0.5, 0.2, 1.2], [0.12, 0.07, 0.62, 0.17, 2.1], [-0.16, 0.05, 0.68, 0.12, 2.7], [0.6, 0.06, 0.1, 0.15, 3.4]]);
}
// Nur für die 2D-Ansicht: Ihr Zeichner kennt die Muster der Baustoffe nicht. Dort liegen Fugen und einzelne hellere oder dunklere
// Steine als dünne Formen auf dem Mauerwerk (ein Bildpunkt ist 1/32). ZT_2D.an schaltet zt2wRoh ein (zuhause-tuerme2d.js)
const ZT_2D = { an: false };
// n: 4 viereckig, 8 achteckig, 0 rund; R(y): Abstand der Wand von der Mitte; F: Farbe der Fugen, L: Farben einzelner Steine;
// o.reihe, o.breit: Größe der Steine, o.glut: Anteil der Fugen, in denen es glüht, o.v: Spielart
function ztFugen(b, M, n, R, y0, y1, F, L, o = {}) {
  if (!ZT_2D.an) return;
  const rnd = mulberry32(3301 + (o.v || 0) * 37);
  const m = n || 24;
  const tg = Math.tan(Math.PI / m);
  // Punkt der Wand: u läuft außen herum (0 … m, ganze Zahlen sind die Kanten), h davor
  const at = (u, y, h) => {
    const [i, r] = [Math.floor(u), R(y) + h];
    const a = (i / m) * Math.PI * 2;
    const x = ((u - i) * 2 - 1) * tg * r;
    return [Math.sin(a) * r + Math.cos(a) * x, y, Math.cos(a) * r - Math.sin(a) * x];
  };
  const T = [[], []];
  const feld = (g, u0, u1, a, z, h, farbe) => {
    for (let i = Math.floor(u0 + 1e-6); i < u1 - 1e-6; i++) {
      const [p, q] = [Math.max(u0, i), Math.min(u1, i + 1) - 1e-5];
      const [A, B, C, D] = [at(p, a, h), at(q, a, h), at(q, z, h), at(p, z, h)];
      T[g].push([A, B, C, farbe], [A, C, D, farbe]);
    }
  };
  const d = 0.017;
  const um = m * 2 * tg;
  const zahl = Math.max(1, Math.round((y1 - y0) / (o.reihe || 0.2)));
  const hr = (y1 - y0) / zahl;
  const glut = (u0, u1, a, z) => { const heiss = rnd() < (o.glut || 0); feld(heiss ? 1 : 0, u0, u1, a, z, 0.006, heiss ? ['#ff8a2c', '#e2571a', '#ffb347'][Math.floor(rnd() * 3)] : F); };
  for (let k = 0; k < zahl; k++) {
    const y = y0 + k * hr;
    const zs = Math.max(n || 8, Math.round((um * R(y + hr / 2)) / (o.breit || 0.27)));
    const st = m / zs;
    const vor = (k & 1) * st * 0.5;
    for (let i = 0; i < zs; i++) {
      const [u0, u1] = [i * st + vor, (i + 1) * st + vor];
      const w = (d / (R(y) * 2 * tg));
      const zuf = rnd();
      const stueck = (a, z, h0, h1, g) => { if (a >= m) { a -= m; z -= m; } if (z > m) { g(a, m, h0, h1); g(0, z - m, h0, h1); } else g(a, z, h0, h1); };
      if (zuf < 0.46) stueck(u0 + w, u1 - w, y + d, y + hr - d, (p, q, a, z) => feld(0, p, q, a, z, 0.004, L[Math.floor(zuf * 97) % L.length]));
      if (k) stueck(u0, u1, y - d, y + d, glut);
      const s = u0 % m;
      if (n && Math.abs(s - Math.round(s)) < 1e-3) continue; // an der Kante stößt ohnehin die nächste Wand an
      glut(s - w, s + w, y, y + hr);
    }
  }
  T.forEach((D, i) => ztFugenNetz(b, M, D, i));
}
// Dreiecke [Ecke, Ecke, Ecke, Farbe]; glut: leuchtet
function ztFugenNetz(b, M, D, glut) {
  if (!D.length) return;
  const c = new THREE.Color();
  const [P, C] = [[], []];
  for (const [p, q, r, farbe] of D) { c.set(farbe); for (const e of [p, q, r]) { P.push(...e); C.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  b.add(g, null, { parent: M, mat: glut ? 'glow' : 'detail' });
}
// ebenso der Boden einer Plattform: y Oberkante, r halbe Breite, rund: Kreis statt Quadrat
function ztPlatten(b, M, y, r, rund, F, L, v = 0) {
  if (!ZT_2D.an) return;
  const rnd = mulberry32(4409 + v * 29);
  const D = [];
  const feld = (x0, x1, z0, z1, h, farbe) => { const [A, B, C, E] = [[x0, y + h, z1], [x1, y + h, z1], [x1, y + h, z0], [x0, y + h, z0]]; D.push([A, B, C, farbe], [A, C, E, farbe]); };
  const n = Math.round((2 * r) / 0.24);
  const t = (2 * r) / n;
  for (let i = 0; i < n; i++) {
    const [z0, z1] = [-r + i * t, -r + (i + 1) * t];
    const l = rund ? Math.sqrt(Math.max(0, r * r - Math.max(z0 * z0, z1 * z1))) : r;
    if (l < 0.1) continue;
    if (i) feld(-l, l, z0 - 0.022, z0 + 0.022, 0.006, F);
    for (let x = -l + (i & 1 ? 0.14 : 0.27); x < l - 0.08; x += 0.22 + rnd() * 0.12) feld(x - 0.015, x + 0.015, z0, z1, 0.006, F);
    for (let k = 0; k < 2; k++) { const x = -l + 0.05 + rnd() * (2 * l - 0.35); feld(x, x + 0.16 + rnd() * 0.08, z0 + 0.03, z1 - 0.03, 0.004, L[(i + k) % L.length]); }
  }
  ztFugenNetz(b, M, D, 0);
}
// --- Frosttürme ----------------------------------------------------------------------------------------------------------
// Oben schwebt und dreht sich der große Kristall (ztTuerme3, zuhause-turmkraft.js)
const ZT_EIS = ['#8fdcff', '#0d3a6e'];
const ZT_TIEF = ['#58b4f4', '#0a2a66']; // klares, tiefes Eis
const ZT_GRAU = { b: BAU3_RUND, s: '#97a0ab', h: '#bbc4cd', d: '#6a7380' };
const ZT_SCHIEFERBLAU = { b: BAU3_QUADER, tb: BAU3_MARMOR, s: '#566680', h: '#8296b2', d: '#37445a' };
const ZT_MARMOR = { b: BAU3_MARMOR, tb: BAU3_MARMOR, s: '#dfe8f4', h: '#f6faff', d: '#a9bbd3', tuer: '#2f5f9e' };
// Schneewehen am Fuß: [x, z, Breite, Höhe, Tiefe]
const ztWehen = (b, M, L) => L.forEach(([x, z, a, h, c]) => b.add(sphere3(1, 9, 5), '#f3f9fe', { parent: M, p: [x, 0.01, z], s: [a, h, c], mat: 'detail' }));
// Schneepolster: gewölbt, der Rand hängt in Zungen über
const ztPolster = (b, M, x, y, z, rx, h, rz, k = 0) => b.add(gmNarbe(k & 3), '#f8fcff', { parent: M, p: [x, y, z], s: [rx, h, rz], r: [0, k * 1.3, 0], mat: 'detail', shade: 0.12 });
// 1: kleiner Turm aus grauen Feldsteinen unter dickem Schnee; drei Äste, mit Seil gebunden, halten den Kristall
function ztFrost1(b, M, H, dmg) {
  const C = ZT_GRAU;
  const rnd = mulberry32(21);
  const R = (y) => 0.455 - 0.05 * (y / H);
  const steine = [C.s, C.h, '#8795a8', '#a9a8a0', '#7d8794'];
  const farbe = (y, r) => mixColor(steine[Math.floor(r * 4.99)], '#eef6fd', y < 0.4 ? 0.5 - y : r > 0.86 ? 0.4 : 0);
  const holz = (i) => mixColor(ZT_HOLZ[i & 3], '#5a6470', 0.22);
  ztWehen(b, M, [[0.38, 0.38, 0.3, 0.13, 0.24], [-0.42, 0.34, 0.28, 0.11, 0.24], [-0.34, -0.38, 0.32, 0.14, 0.26], [0.42, -0.3, 0.26, 0.11, 0.28]]);
  b.add(lathe3('ztfeld' + H, [[0.46, 0], [0.44, 0.4], [0.395, H - 0.08]], 14), '#56606c', ztQ(BAU3_STATUE, { parent: M }));
  ztFeldsteine(b, M, 0.03, H - 0.08, R, farbe, 8, (a, y) => y < 0.8 && Math.abs(a) < 0.5);
  ztTuer(b, M, 0.465, C);
  ztPolster(b, M, 0, 0.77, 0.5, 0.24, 0.08, 0.11, 1);
  for (const [a, y] of [[Math.PI / 2, 0.84], [-Math.PI / 2, 0.8], [Math.PI, 1.06], [-0.1, 1.2]]) {
    const A = ztDreh(M, a);
    ztScharte(b, A, y, R(y) + 0.03, C, '#a4e6ff', 0.82);
    ztPolster(b, A, 0, y + 0.165, R(y) + 0.035, 0.12, 0.05, 0.06, 2);
  }
  // Krone: schlichter Ring mit sechs groben Blöcken, alles dick verschneit, kurze Zapfen
  ztKreis(9, 0.43, 0.2).forEach(([x, z, a], i) => b.add(ztKante(0.11, 0.12, 0.3), i % 2 ? C.s : C.d, ztQ(BAU3_STATUE, { parent: M, p: [x, H - 0.11, z], r: [0, a, 0] })));
  b.add(lathe3('ztfk1', [[0.4, -0.05], [0.565, -0.05], [0.575, 0.0], [0.56, 0.13], [0.45, 0.13], [0.45, 0]], 16), C.s, ztQ(BAU3_RUND, { parent: M, p: [0, H, 0] }));
  b.add(cyl3(0.46, 0.46, 0.04, 14), '#e9f3fb', { parent: M, p: [0, H + 0.02, 0], mat: 'detail' });
  b.add(ztSchneering(1, 0.68), null, { parent: M, p: [0, H + 0.115, 0], s: [0.6, 0.085, 0.6], mat: 'detail' });
  [[0.35, 0.2], [1.05 + Math.PI / 2, 0.17], [3.3, 0.22], [4.05, 0.18], [4.85, 0.21], [5.6, 0.19]].forEach(([a, h], i) => {
    if (dmg && (!i || i === 5)) return;
    const p = [Math.sin(a) * 0.5, H + 0.13, Math.cos(a) * 0.5];
    b.add(fwStein(i, true), i % 2 ? C.h : C.s, ztQ(BAU3_STATUE, { parent: M, p: [p[0], p[1] + h / 2, p[2]], s: [0.24, h, 0.17], r: [0, a + (rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.1] }));
    ztPolster(b, M, p[0], p[1] + h, p[2], 0.165, 0.11, 0.13, i);
  });
  for (let i = 0; i < 15; i++) { const a = i * 0.42 + rnd() * 0.12; ztZapfen(b, M, Math.sin(a) * 0.572, H + 0.05, Math.cos(a) * 0.572, 0.12 + rnd() * 0.16, 0.028, i); }
  // Astgabel mit Seil
  const y = H + 0.03;
  b.add(cyl3(0.1, 0.13, 0.2, 7), holz(1), ztQ(BAU3_HOLZ, { parent: M, p: [0, y + 0.1, 0] }));
  for (const [i, a] of [0.55, 2.65, 4.7].entries()) b.add(tube3([[0, y + 0.02, 0.05], [0, y + 0.2, 0.2], [0.02, y + 0.42, 0.27], [-0.01, y + 0.66 + 0.05 * i, 0.24]], 0.052, 0.02, 6, 5), holz(i), ztQ(BAU3_HOLZ, { parent: ztDreh(M, a) }));
  for (const h of [0.14, 0.175]) b.add(torus3(0.125, 0.018, Math.PI * 2, 4, 10), ZT_SEIL, { parent: M, p: [0, y + h, 0], r: [Math.PI / 2, 0, h * 3], mat: 'detail' });
  ztHolzkanzel(b, M, H + 0.035, holz);
  ztPolster(b, ztDreh(M, Math.PI / 2), 0, H + 0.075, 0.99, 0.3, 0.05, 0.05, 3);
  for (const [z, l] of [[-0.24, 0.16], [-0.08, 0.24], [0.1, 0.13], [0.25, 0.2]]) ztZapfen(b, M, 1.02, H - 0.01, z, l, 0.026, l * 40 | 0);
  if (dmg) ztTreffer(b, M, C, [[-0.5, 1.06, R(1.06) + 0.035, 0, 0.95], [0.72, 0.62, R(0.62) + 0.035, 1, 0.7]], 0.42, '#2b323b', '#eef2f5');
}
// 2: runder, bereifter Schaft mit Band und Schneekrone, Kristalle am Fuß, vier Eisenklauen um den Kristall
function ztFrost2(b, M, H, dmg) {
  const C = Object.assign({ b: BAU3_FROST }, ZT_FROST);
  const R = 0.416;
  const E = kristallPal3(...ZT_EIS);
  const metall = '#6d8096';
  ztWehen(b, M, [[0.36, 0.34, 0.34, 0.12, 0.28], [-0.4, 0.28, 0.3, 0.1, 0.26], [-0.3, -0.38, 0.34, 0.12, 0.28], [0.42, -0.24, 0.28, 0.1, 0.3]]);
  b.add(lathe3('ztfrost' + H, [[R + 0.13, 0], [R + 0.13, 0.12], [R + 0.06, 0.2], [R + 0.02, 0.7], [R - 0.02, 1.3], [R - 0.03, H - 0.1]], 18), C.s, ztQ(BAU3_FROST, { parent: M, shade: 0.1 }));
  ztFugen(b, M, 0, (y) => (y < 0.7 ? R + 0.06 - 0.04 * ((y - 0.2) / 0.5) : R + 0.02 - 0.04 * Math.min(1, (y - 0.7) / 0.6)), 0.22, H - 0.32, '#7389a3', ['#c4d5e6', '#8ca5c0', '#dbe8f4'], { breit: 0.29 });
  b.add(lathe3('ztfband', [[R - 0.02, 0], [R + 0.055, 0.02], [R + 0.055, 0.09], [R - 0.02, 0.11]], 18), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, 1.12, 0] }));
  ztTuer(b, M, R + 0.055, C);
  for (const [a, y] of [[Math.PI / 2, 0.8], [-Math.PI / 2, 0.8], [Math.PI, 0.86], [0, H * 0.7], [Math.PI, H * 0.7], [Math.PI / 2, H * 0.68], [-Math.PI / 2, H * 0.68]]) ztScharte(b, ztDreh(M, a), y, R, C, '#8fe3ff');
  // Kristalle wachsen aus dem Fuß
  [[0.62, 0.05, 0.5, 0.11, 0.42, 0.34], [0.95, 0.03, 0.52, 0.07, 0.26, 0.6], [-0.7, 0.05, 0.5, 0.1, 0.36, 0.4], [-2.5, 0.05, 0.5, 0.12, 0.46, 0.35], [2.4, 0.05, 0.52, 0.09, 0.3, 0.45], [1.5, 0.05, 0.5, 0.08, 0.3, 0.5]]
    .forEach(([a, y, r, kr, kh, n], i) => kristall3(b, ztLage(ztDreh(M, a), [0, y, r], [n, i, 0]), kr, kh, E, { v: i & 3, tip: 1.7, lod: kr < 0.095 ? 1 : 0 }));
  ztRundkrone(b, M, C, H, 0.6, R - 0.02, 8, { dmg, kappe: '#f6fbff', stein: true, kanzel: true });
  ztKanzel(b, M, C, H + 0.035, metall, '#bfeaff', true);
  b.add(cyl3(0.47, 0.47, 0.03, 18), '#eef7fd', { parent: M, p: [0, H + 0.02, 0], mat: 'detail' });
  ztKreis(16, 0.59, 0.2).forEach(([x, z], i) => ztZapfen(b, M, x, H - 0.06, z, 0.16 + ((i * 5) % 4) * 0.06, 0.032, i));
  // Sockel und Klauen
  b.add(lathe3('ztfsockel', [[0.3, 0], [0.3, 0.07], [0.2, 0.12], [0.16, 0.22], [0.2, 0.27], [0.12, 0.3]], 12), metall, { parent: M, p: [0, H + 0.03, 0] });
  b.add(cyl3(0.13, 0.13, 0.02, 12), '#d9f6ff', { parent: M, p: [0, H + 0.335, 0], mat: 'glow' });
  const L = ZT_KRISTALL[2];
  for (const [, , a] of ztKreis(4, 1, Math.PI / 4)) b.add(tube3([[0, H + 0.08, 0.24], [0, H + 0.2, 0.36], [0, H + 0.5 + L * 0.3, 0.38], [0, H + 0.62 + L * 0.8, 0.27]], 0.055, 0.012, 8, 6), metall, { parent: ztDreh(M, a) });
  if (dmg) {
    ztTreffer(b, M, C, [[-0.42, 1.5, R + 0.012, 0, 1.1], [0.62, 0.88, R + 0.02, 1, 0.75]], R, '#2c3a4c', '#f6fbff');
    for (const [x, z, r] of [[0.3, 0.62, 0.4], [-0.32, 0.6, 1.9]]) kristall3(b, ztLage(M, [x, 0.05, z], [1.3, r, 0]), 0.06, 0.18, E, { lod: 1, tip: 1.6 });
  }
}
// 3: der Schaft ist klares blaues Eis aus drei Trommeln, große Kristalle brechen schräg heraus, die Krone öffnet sich wie eine Blüte
function ztFrost3(b, M, H, dmg) {
  const C = Object.assign({ b: BAU3_FROST, tb: BAU3_MARMOR }, ZT_FROST, { s: '#a9c3dc', h: '#d6e7f5' });
  const E = kristallPal3(...ZT_EIS);
  const T = kristallPal3(...ZT_TIEF);
  ztWehen(b, M, [[0.4, 0.42, 0.34, 0.13, 0.26], [-0.46, 0.36, 0.3, 0.12, 0.28], [-0.36, -0.44, 0.36, 0.14, 0.26], [0.46, -0.32, 0.3, 0.12, 0.3]]);
  b.add(lathe3('ztfr3', [[0.58, 0], [0.57, 0.13], [0.51, 0.2], [0.5, 0.4], [0.42, 0.45]], 16), C.s, ztQ(BAU3_RUNDMARMOR, { parent: M }));
  b.add(ztSchneering(2, 0.72), null, { parent: M, p: [0, 0.4, 0], s: [0.53, 0.07, 0.53], mat: 'detail' });
  b.add(ztSchliff('f3', 9, [[0.34, 0.5], [0.72, 0.5], [1.08, 0.455], [1.42, 0.49], [1.76, 0.45], [2.08, 0.47], [H - 0.2, 0.44]], ztBlaueis(), 5), null, { parent: M });
  // Tür in einem Vorbau aus Stein, rautenförmige Fenster im Eis
  b.add(ztKlotz(0.52, 0.26, 0.46, 0.22, 0.84, 0.02), C.s, ztQ(BAU3_MARMOR, { parent: M, p: [0, 0, 0.42] }));
  ztPolster(b, M, 0, 0.85, 0.45, 0.28, 0.1, 0.17, 0);
  ztTuer(b, M, 0.545, C);
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const A = ztDreh(M, a);
    b.add(ztRaute(0.13, 0.24, 0.05), ZT_SILBER, { parent: A, p: [0, 1.5, 0.455] });
    b.add(ztRaute(0.085, 0.175, 0.05), '#d6f8ff', { parent: A, p: [0, 1.5, 0.475], mat: 'glow' });
  }
  // schräge Kristalle: große aus dem Fuß an den Ecken, kleinere aus dem Schaft
  const K = [[0.78, 0.0, 0.5, 0.15, 0.78, 0.3], [1.15, 0.0, 0.56, 0.08, 0.36, 0.62], [-0.8, 0.0, 0.5, 0.135, 0.62, 0.36], [-1.2, 0.0, 0.56, 0.075, 0.3, 0.7], [-2.35, 0.0, 0.5, 0.16, 0.86, 0.28], [-2.75, 0.0, 0.55, 0.08, 0.4, 0.55], [2.3, 0.0, 0.5, 0.13, 0.6, 0.38],
    [0.62, 1.0, 0.4, 0.085, 0.3, 0.85], [-0.55, 1.3, 0.4, 0.075, 0.26, 0.9], [-2.2, 1.42, 0.4, 0.09, 0.32, 0.8], [2.6, 1.08, 0.4, 0.085, 0.3, 0.85], [-1.05, 0.96, 0.42, 0.065, 0.2, 0.95], [0.85, 1.72, 0.38, 0.065, 0.22, 0.85]];
  K.forEach(([a, y, r, kr, kh, n], i) => ztKristall(b, ztLage(ztDreh(M, a), [0, y, r], [n, i, 0]), kr, kh, E, { v: i & 3, mat: i < 7 ? 'lit' : 'glow', tip: 2, lod: kr < 0.1 ? 1 : 0 }));
  // Krone: silberner Ring, darüber neun große und acht kleine Blätter aus Eis, offen zur Kanzel
  b.add(ztPrisma(10, 0.44, 0.56, 0.24, 0.02), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.28, 0] }));
  b.add(ztPrisma(10, 0.61, 0.61, 0.09, 0.018), ZT_SILBER, { parent: M, p: [0, H - 0.06, 0], shine: 0.7 });
  b.add(cyl3(0.5, 0.5, 0.03, 16), '#d7effb', { parent: M, p: [0, H + 0.025, 0], mat: 'detail' });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    if (Math.abs(a - Math.PI / 2) < 0.62 || (dmg && (i < 2 || i === 17))) continue;
    const gross = i % 2 === 0;
    ztKristall(b, ztLage(ztDreh(M, a), [0, H - 0.02, gross ? 0.54 : 0.5], [gross ? 0.52 : 0.2, i, 0]), gross ? 0.1 : 0.065, gross ? 0.34 + 0.07 * ((i * 3) % 4) : 0.22, gross ? E : T, { v: i & 3, tip: gross ? 2.6 : 2.2, lod: gross ? 0 : 1 });
  }
  ztKreis(18, 0.575, 0.15).forEach(([x, z], i) => ztZapfen(b, M, x, H - 0.05, z, 0.18 + ((i * 5) % 4) * 0.07, 0.034, i));
  ztKanzel(b, M, C, H + 0.035, ZT_SILBER, '#bfeaff', true);
  // schlanke Klauen aus Silber mit blauen Steinen
  b.add(lathe3('ztfsockel3', [[0.32, 0], [0.3, 0.08], [0.18, 0.13], [0.14, 0.24], [0.2, 0.3], [0.1, 0.34]], 12), ZT_SILBER, { parent: M, p: [0, H + 0.03, 0], shine: 0.7 });
  b.add(cyl3(0.14, 0.14, 0.02, 10), '#d9f6ff', { parent: M, p: [0, H + 0.375, 0], mat: 'glow' });
  const L = ZT_KRISTALL[3];
  for (const [, , a] of ztKreis(4, 1, Math.PI / 4)) {
    const A = ztDreh(M, a);
    b.add(tube3([[0, H + 0.1, 0.22], [0, H + 0.22, 0.38], [0, H + 0.5 + L * 0.35, 0.4], [0, H + 0.6 + L * 0.95, 0.26]], 0.05, 0.012, 7, 5), ZT_SILBER, { parent: A, shine: 0.7 });
    b.add(ztRaute(0.075, 0.11, 0.05), '#4fb8ff', { parent: A, p: [0, H + 0.27, 0.42], mat: 'glow' });
  }
  if (dmg) {
    ztTreffer(b, M, C, [[-0.35, 1.5, 0.475, 2, 1.45], [0.72, 1.0, 0.475, 1, 1]], 0.46, '#0c4c9c', '#f4feff');
    for (const [x, z, r] of [[0.34, 0.68, 0.4], [-0.32, 0.66, 1.9], [0.05, 0.76, 2.6]]) ztKristall(b, ztLage(M, [x, 0.05, z], [1.3, r, 0]), 0.07, 0.22, E, { lod: 1, tip: 1.8 });
  }
}
// gefrorene Welle: steigt im Westen und Norden aus der Krone, rollt nach innen ein und läuft an beiden Enden flach aus. Blaue und
// weiße Streifen folgen dem Wasser, der Kamm ist weiße Gischt
const ZT_WELLE = [[0.58, -0.2], [0.69, 0.04], [0.76, 0.3], [0.785, 0.58], [0.75, 0.84], [0.66, 1.03], [0.545, 1.12], [0.43, 1.1], [0.35, 0.99], [0.34, 0.86], [0.42, 0.9], [0.52, 0.84], [0.595, 0.66], [0.61, 0.42], [0.585, 0.16], [0.53, -0.02]];
const ztWelleHoch = (u) => { const s = Math.sin(Math.PI * Math.pow(u, 0.88)); return 0.1 + 1.12 * Math.pow(Math.max(0, s), 0.72); };
const ztWelleWinkel = (u) => Math.PI * (1.93 - u * 1.18);
const ztWelle = () => geo3('ztwelle', () => {
  const rnd = mulberry32(77);
  const n = 40;
  const [P, F] = [[], []];
  // Streifen verschieden breit, auf dem Rücken mit Wülsten und Schaumflecken
  const streif = ['#2b7fd0', '#1d5fae', '#8fd2f6', '#3f97de', '#256fc0', '#c9eefd', '#3489d6', '#4aa6e6'];
  let [farbe, rest] = [0, 0];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const hoch = ztWelleHoch(u);
    // unten steht das Wasser schräg, der Kamm eilt voraus
    const roll = Math.min(1, hoch / 0.95);
    const kamm = 0.94 + 0.12 * rnd();
    if (rest-- < 1) { farbe = (farbe + 1 + Math.floor(rnd() * 6)) % 8; rest = Math.floor(rnd() * 2.6); }
    const wulst = (rnd() - 0.45) * 0.05;
    const [Z, C] = [[], []];
    ZT_WELLE.forEach(([r, h], j) => {
      const oben = Math.max(0, h) / 1.12;
      const a = ztWelleWinkel(u) - 0.2 * oben * roll;
      const rr = 0.64 + (r - 0.64) * (0.35 + 0.65 * roll) + (j && j < 6 ? wulst * roll : 0);
      const schaum = j && j < 5 && rnd() > 0.8 ? 0.3 + 0.5 * rnd() : 0;
      const y = h <= 0.05 ? h : h * hoch * (j > 4 && j < 11 ? kamm : 1);
      Z.push([Math.sin(a) * rr, y, Math.cos(a) * rr]);
      const weiss = j > 4 && j < 11 ? 1 : j === 4 || j === 11 ? 0.55 : 0;
      C.push(mixColor(mixColor(streif[farbe], '#bfe9ff', j > 11 ? 0.35 : 0.1 * oben), '#ffffff', Math.max(schaum, weiss * (roll > 0.35 ? 1 : 0.6))));
    });
    P.unshift(Z);
    F.unshift(C);
  }
  return ztHaut([[P, F]]);
});
// Gischt auf dem Kamm: weiße Klumpen, dazwischen Zacken, die nach innen greifen
function ztGischt(b, M) {
  for (let i = 0; i < 15; i++) {
    const u = 0.17 + i * 0.047;
    const h = ztWelleHoch(u);
    const roll = Math.min(1, h / 0.95);
    const A = ztDreh(M, ztWelleWinkel(u) - 0.2 * roll);
    const r = 0.64 - 0.29 * (0.35 + 0.65 * roll);
    b.add(rockGeo(i % 5, 0), '#ffffff', { parent: A, p: [0, 1.04 * h, r + 0.02 + 0.07 * (i % 3)], s: (0.045 + 0.018 * ((i * 2) % 3)) * (0.6 + 0.5 * roll), r: [i, i * 2, 0], mat: 'detail' });
    if (i % 2) b.add(ztZapfenGeo(i & 3), null, { parent: ztLage(A, [0, 0.95 * h, r + 0.03], [0.75, 0, ((i * 3) % 5 - 2) * 0.12]), s: [0.036, 0.17 * h + 0.03 * (i % 3), 0.036], mat: 'detail' });
    else ztZapfen(b, A, 0, 0.88 * h, r + 0.015, 0.1 + 0.05 * (i % 3), 0.024, i);
  }
}
// 4: Turm aus dunklem Schiefer; ein Gletscher ist durchgebrochen und hat ihn in drei verrückte Blöcke gesprengt
function ztFrost4(b, M, H, dmg) {
  const C = ZT_SCHIEFERBLAU;
  const E = kristallPal3(...ZT_EIS);
  const T = kristallPal3(...ZT_TIEF);
  ztWehen(b, M, [[0.46, 0.46, 0.36, 0.16, 0.28], [-0.5, 0.44, 0.34, 0.15, 0.3], [-0.42, -0.5, 0.36, 0.16, 0.28], [0.5, -0.42, 0.32, 0.14, 0.32]]);
  b.add(ztStumpf(1.1, 1.1, 1.0, 1.0, 0.16), C.d, ztQ(BAU3_QUADER, { parent: M }));
  // Blöcke: Höhe des Fußes, Breite unten und oben, Höhe, Versatz, Drehung, Neigung; dazwischen quillt das Eis heraus
  const h3 = +(H - 0.3 - 1.86).toFixed(3);
  const B = [[0.1, 0.92, 0.86, 0.86, 0, 0, 0.03, 0, 0], [1.02, 0.86, 0.82, 0.74, 0.05, -0.02, -0.09, 0.025, -0.045], [1.86, 0.82, 0.78, h3, -0.045, 0.02, 0.07, -0.02, 0.035]];
  b.add(ztSchliff('f4', 8, [[0.6, 0.45], [1.0, 0.485], [1.3, 0.44], [1.6, 0.45], [1.84, 0.475], [2.1, 0.43], [H - 0.25, 0.42]], ztBlaueis(), 8), null, { parent: M });
  B.forEach(([y, w0, w1, h, x, z, ry, rx, rz], i) => {
    const A = ztLage(M, [x, y, z], [rx, ry, rz]);
    b.add(ztStumpf(w0, w0, w1, w1, h), [C.s, '#4c5b74', '#5f7190'][i], ztQ(BAU3_QUADER, { parent: A, shade: 0.12 }));
    ztFugen(b, A, 4, (q) => (w0 - (w0 - w1) * (q / h)) / 2, 0.03, h - 0.03, '#2f3b50', ['#7185a3', '#42506a', '#64789a'], { breit: 0.26, reihe: 0.19, v: i });
    // ausgebrochene Kanten, einzelne helle Quader
    for (const [sx, sz, k] of [[-1, 1, 0], [1, 1, 1], [1, -1, 2], [-1, -1, 3]]) if ((i + k) % 3) b.add(fwStein(k + i, false), k % 2 ? C.h : C.d, ztQ(BAU3_STATUE, { parent: A, p: [sx * (w0 * 0.5 - 0.05), h * (0.3 + 0.17 * ((k * 2 + i) % 4)), sz * (w0 * 0.5 - 0.05)], s: [0.21, 0.17, 0.21], r: [0, k, 0] }));
  });
  // Eis in den Spalten
  for (const [y, a0] of [[0.97, 0.3], [1.8, 1.0]]) for (let i = 0; i < 9; i++) {
    const a = a0 + i * 0.698;
    if (Math.abs(Math.sin(a)) > 0.93 && y < 1.4) continue;
    const e = 0.44 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) * 0.94;
    ztKristall(b, ztLage(ztDreh(M, a), [0, y, Math.min(0.53, e) - 0.07], [1.05 + 0.3 * (i % 3), i, 0]), 0.075 + 0.02 * (i % 3), 0.1 + 0.05 * ((i * 2) % 3), E, { v: i & 3, tip: 1.5, lod: 1 });
  }
  // Gletscher: Massen aus Eis an zwei Ecken, kleinere an den anderen
  [[-0.47, 0.45, 0.2, 1.32, -0.035, 0], [-0.6, 0.26, 0.13, 0.72, 0.08, 1], [-0.26, 0.62, 0.115, 0.5, 0.12, 2], [0.47, -0.47, 0.22, 1.7, -0.03, 3], [0.62, -0.28, 0.13, 0.9, 0.07, 0], [0.26, -0.63, 0.12, 0.66, 0.1, 1], [0.52, 0.5, 0.13, 0.52, 0.12, 2], [-0.52, -0.5, 0.14, 0.74, 0.09, 3]]
    .forEach(([x, z, r, h, n, v]) => ztKristall(b, ztLage(M, [x, 0, z], [Math.sign(z) * n, v * 1.4, -Math.sign(x) * n]), r, h, v % 2 ? T : E, { v, tip: 1.5, taper: 0.78, lod: r < 0.125 ? 1 : 0 }));
  ztTuer(b, M, 0.475, C);
  // blaue Adern im Schiefer, Scharten
  for (const [a, x, y, l, k] of [[0, 0.24, 1.72, 0.6, 0], [0, -0.2, 2.42, 0.5, 1], [Math.PI / 2, -0.2, 1.7, 0.6, 2], [-Math.PI / 2, 0.22, 1.66, 0.6, 3], [Math.PI, -0.22, 1.7, 0.7, 4], [-Math.PI / 2, -0.18, 2.4, 0.46, 5]]) b.add(ztBach([[x, y, 0.455, 0.02], [x + 0.07, y - l * 0.3, 0.46, 0.055], [x - 0.02, y - l * 0.6, 0.465, 0.045], [x + 0.05, y - l, 0.47, 0.014]], k, 1), null, { parent: ztDreh(M, a), mat: 'glow' });
  for (const [a, y] of [[0, 1.42], [Math.PI / 2, 1.38], [-Math.PI / 2, 1.44], [Math.PI, 1.4], [0, 2.18], [-Math.PI / 2, 2.2], [Math.PI, 2.2]]) ztScharte(b, ztDreh(M, a), y, y < 2 ? 0.445 : 0.43, C, '#7fe0ff', 0.9);
  // Krone: Platte, Welle, langer Vorhang aus Zapfen
  b.add(ztPrisma(8, 0.47, 0.66, 0.26, 0.02), C.d, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.31, 0] }));
  b.add(ztPrisma(8, 0.69, 0.69, 0.11, 0.02), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.08, 0] }));
  b.add(ztSchneering(3, 0.6), null, { parent: M, p: [0, H + 0.02, 0], s: [0.68, 0.055, 0.68], mat: 'detail' });
  b.add(cyl3(0.44, 0.44, 0.03, 16), '#e4f2fb', { parent: M, p: [0, H + 0.025, 0], mat: 'detail' });
  b.add(ztWelle(), null, { parent: M, p: [0, H - 0.02, 0] });
  ztGischt(b, ztLage(M, [0, H - 0.02, 0]));
  ztKreis(30, 0.655, 0.1).forEach(([x, z, a], i) => { const k = Math.abs(a - Math.PI / 2) < 0.5; ztZapfen(b, M, x, H - 0.05, z, (k ? 0.14 : 0.24) + ((i * 7) % 5) * (k ? 0.03 : 0.1), 0.04 + 0.008 * (i % 3), i); });
  if (!dmg) for (const [a, h] of [[0.12, 0.26], [0.72, 0.34], [2.62, 0.3]]) ztKristall(b, ztLage(ztDreh(M, a), [0, H, 0.56], [0.24, a, 0]), 0.075, h, E, { v: 1, tip: 2.4, lod: 1 });
  // Kanzel wie eine Brücke aus Eis, darunter gefrorenes Schmelzwasser
  ztKanzel(b, M, { d: '#5fa9dc', h: '#bfe8fb' }, H + 0.035, '#c4d6e6', '#bfeaff', true);
  [[0.94, -0.2, 0.62], [0.98, -0.04, 0.86], [0.95, 0.14, 0.7], [0.99, 0.28, 0.46], [0.8, 0.3, 0.5], [0.8, -0.26, 0.42]].forEach(([x, z, l], i) => ztZapfen(b, M, x, H - 0.05, z, l, 0.06, i));
  // Sockel und schwere Klauen
  b.add(ztPrisma(6, 0.3, 0.17, 0.24, 0.02, 3), C.s, ztQ(BAU3_STATUE, { parent: M, p: [0, H + 0.03, 0] }));
  b.add(cyl3(0.13, 0.13, 0.03, 10), '#d9f6ff', { parent: M, p: [0, H + 0.28, 0], mat: 'glow' });
  const L = ZT_KRISTALL[4];
  for (const [, , a] of ztKreis(4, 1, Math.PI / 4)) b.add(tube3([[0, H + 0.06, 0.2], [0, H + 0.2, 0.37], [0, H + 0.5 + L * 0.3, 0.41], [0, H + 0.62 + L * 0.85, 0.27]], 0.065, 0.012, 7, 5), '#4a5b74', { parent: ztDreh(M, a) });
  if (dmg) {
    ztTreffer(b, M, C, [[0, 1.3, 0.485, 0, 1.15], [-Math.PI / 2, 1.7, 0.485, 1, 1.1]], 0, '#141c2a', '#8fd8ff');
    for (const [x, z, r] of [[0.34, 0.72, 0.4], [-0.3, 0.7, 1.9]]) ztKristall(b, ztLage(M, [x, 0.05, z], [1.3, r, 0]), 0.08, 0.24, E, { lod: 1, tip: 1.8 });
  }
}
// schlankes Türmchen an der Ecke des Eispalasts: Kragstein, runder Schaft, goldener Ring, hohe Spitze aus Eis
function ztEistuermchen(b, M, x, z, y, h, spitze, v) {
  const A = ztLage(M, [x, y, z], [0, Math.atan2(x, z), 0]);
  const C = ZT_MARMOR;
  b.add(lathe3('zteisk', [[0.01, -0.42], [0.05, -0.36], [0.075, -0.28], [0.145, -0.1], [0.155, 0]], 10), C.d, ztQ(BAU3_STONE, { parent: A }));
  b.add(sphere3(0.045, 7, 5), ZT_GOLD, { parent: A, p: [0, -0.43, 0], shine: 0.8 });
  b.add(cyl3(0.132, 0.14, h, 10), C.s, ztQ(BAU3_STONE, { parent: A, p: [0, h / 2, 0] }));
  for (const [t, r] of [[0, 0.158], [h - 0.03, 0.155]]) b.add(cyl3(r, r, 0.045, 10), t ? ZT_GOLD : ZT_SILBER, { parent: A, p: [0, t + 0.01, 0], shine: 0.75 });
  for (const a of [0, 1.9, -1.9]) b.add(ztLanzette(0.06, 0.22), '#8fe8ff', { parent: ztDreh(A, a), p: [0, h * 0.42, 0.139], mat: 'glow' });
  ztKristall(b, ztLage(A, [0, h, 0], [0, v, 0]), 0.165, 0.05, kristallPal3(...ZT_TIEF), { v: v & 3, taper: 0.97, tip: spitze / 0.165 });
  b.add(sphere3(0.034, 6, 5), ZT_GOLD, { parent: A, p: [0, h + 0.06 + spitze, 0], shine: 0.8 });
  b.add(ztStumpf(0.024, 0.024, 0.004, 0.004, 0.16), ZT_GOLD, { parent: A, p: [0, h + 0.08 + spitze, 0], mat: 'detail' });
}
// 5: Eispalast aus weißem Marmor mit Silber und Gold, vier Ecktürme (hinten höher), goldene Klauen
function ztFrost5(b, M, H, dmg) {
  const C = ZT_MARMOR;
  const E = kristallPal3(...ZT_EIS);
  const silber = { shine: 0.7 };
  const acht = (r, h, y, c, o) => b.add(ztPrisma(8, r, r, h, 0.012), c, Object.assign({ parent: M, p: [0, y, 0] }, o));
  ztWehen(b, M, [[0.5, 0.46, 0.3, 0.13, 0.24], [-0.52, 0.42, 0.28, 0.12, 0.26], [-0.44, -0.5, 0.3, 0.13, 0.24]]);
  b.add(ztPrisma(8, 0.68, 0.66, 0.12, 0.02), C.d, ztQ(BAU3_STONE, { parent: M }));
  b.add(ztPrisma(8, 0.6, 0.58, 0.12, 0.02), C.s, ztQ(BAU3_STONE, { parent: M, p: [0, 0.12, 0] }));
  acht(0.595, 0.04, 0.225, ZT_GOLD, silber);
  const yk = H - 0.42;
  const r0 = 0.5;
  const r1 = 0.43;
  const ra = (y) => r0 - (r0 - r1) * ((y - 0.24) / (yk - 0.24));
  b.add(ztPrisma(8, r0, r1, +(yk - 0.24).toFixed(3), 0.02), C.s, ztQ(BAU3_MARMOR, { parent: M, p: [0, 0.24, 0] }));
  ztFugen(b, M, 8, (y) => ra(y) * 0.924, 0.26, yk, '#c2cfe0', ['#f4f8fd', '#cfdbea'], { breit: 0.2, reihe: 0.2 });
  // Eisrippen an den acht Kanten, silberne und goldene Bänder
  for (const [i, [x, z]] of ztKreis(8, 1, Math.PI / 8).entries()) ztStab(b, M, [x * (r0 + 0.01), 0.26, z * (r0 + 0.01)], [x * (r1 + 0.01), yk, z * (r1 + 0.01)], 0.032, i % 2 ? '#9fd4f4' : ZT_SILBER, { seg: 5, o: silber });
  for (const [y, c] of [[0.98, ZT_SILBER], [1.05, ZT_GOLD], [yk - 0.12, ZT_GOLD]]) acht(+(ra(y) + 0.036).toFixed(3), 0.065, y, c, silber);
  ztTuer(b, M, 0.505, C);
  const wand = (y) => ra(y) * 0.924;
  for (let i = 0; i < 4; i++) ztSpitzfenster(b, ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2), 1.26, wand(1.5), 0.15, 0.74, '#8fe8ff', ZT_GOLD);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztSpitzfenster(b, ztDreh(M, a), 1.26, wand(1.5), 0.15, 0.74, '#8fe8ff', ZT_GOLD);
  ztBanner(b, M, yk - 0.18, wand(yk - 0.6) + 0.045, '#23509e', ZT_GOLD, 1, 0.3, 1.02);
  // Kristalle am Fuß, sauber gefasst
  for (const [a, h] of [[0.72, 0.42], [-0.72, 0.36], [-2.4, 0.5], [2.4, 0.44]]) for (const [q, k, n] of [[0, 1, 0.16], [0.22, 0.55, 0.4], [-0.22, 0.6, 0.36]]) ztKristall(b, ztLage(ztDreh(M, a + q), [0, 0.04, 0.6], [n, k * 9, 0]), 0.1 * (0.5 + k * 0.5), h * k, E, { v: (k * 10) & 3, tip: 2.2, lod: k < 1 ? 1 : 0 });
  // Krone: weit ausladend, Brüstung mit Bögen aus Silber, darunter hängen Kristalle wie an einem Leuchter
  b.add(ztPrisma(8, 0.44, 0.67, 0.36, 0.02), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.42, 0] }));
  acht(0.71, 0.05, H - 0.085, ZT_GOLD, silber);
  b.add(ztPrisma(8, 0.7, 0.7, 0.09, 0.02), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.055, 0] }));
  b.add(cyl3(0.56, 0.56, 0.03, 16), '#cfe6f7', { parent: M, p: [0, H + 0.03, 0], mat: 'detail' });
  for (const s of [0, 2, 3]) {
    if (dmg && !s) continue;
    const A = ztDreh(M, (s * Math.PI) / 2);
    for (const x of [-0.19, 0, 0.19]) {
      b.add(ztStumpf(0.15, 0.07, 0.13, 0.055, x ? 0.2 : 0.26), C.h, ztQ(BAU3_STONE, { parent: A, p: [x, H + 0.03, 0.61] }));
      b.add(ztSpitze(0.14, 0.07, 0.13), ZT_SILBER, { parent: A, p: [x, H + (x ? 0.23 : 0.29), 0.61], shine: 0.7 });
      b.add(ztRaute(0.05, 0.09, 0.03), '#6fd0ff', { parent: A, p: [x, H + (x ? 0.13 : 0.17), 0.65], mat: 'glow' });
    }
  }
  ztKreis(16, 0.63, 0.2).forEach(([x, z], i) => { if (i % 2) ztZapfen(b, M, x, H - 0.08, z, 0.26 + ((i * 3) % 5) * 0.05, 0.04, i); else ztKristall(b, ztLage(M, [x * 0.98, H - 0.08, z * 0.98], [Math.PI, i, 0]), 0.045, 0.08, E, { tip: 3.4, lod: 1, v: i & 3 }); });
  // vier Ecktürme
  ztEcken(0.5).forEach(([x, z], i) => { if (!dmg || i) ztEistuermchen(b, M, x, z, H - 0.36, z > 0 ? 0.6 : 0.92, z > 0 ? 0.62 : 0.86, i); });
  ztKanzel(b, M, { d: C.d, h: C.h }, H + 0.035, ZT_SILBER, ZT_GOLD, false);
  // goldener Fuß und Klauen mit Saphiren
  b.add(lathe3('ztfsockel5', [[0.33, 0], [0.33, 0.05], [0.22, 0.1], [0.13, 0.2], [0.13, 0.26], [0.21, 0.33], [0.1, 0.36]], 12), ZT_GOLD, { parent: M, p: [0, H + 0.03, 0], shine: 0.8 });
  b.add(cyl3(0.15, 0.15, 0.02, 10), '#d9f6ff', { parent: M, p: [0, H + 0.4, 0], mat: 'glow' });
  const L = ZT_KRISTALL[5];
  for (const [, , a] of ztKreis(4, 1, 0)) {
    const A = ztDreh(M, a);
    b.add(tube3([[0, H + 0.1, 0.24], [0, H + 0.22, 0.38], [0, H + 0.5 + L * 0.3, 0.39], [0, H + 0.58 + L * 0.8, 0.27]], 0.05, 0.012, 7, 5), ZT_GOLD, { parent: A, shine: 0.8 });
    b.add(ztRaute(0.08, 0.12, 0.05), '#3f8cff', { parent: A, p: [0, H + 0.3, 0.42], mat: 'glow' });
  }
  if (dmg) {
    ztTreffer(b, M, { s: C.s, h: C.h, d: C.d }, [[Math.PI / 4, 2.0, 0.432, 0, 0.95], [-Math.PI / 4, 0.76, 0.472, 2, 0.8]], 0, '#39424f', '#c4d0e0');
    ztKristall(b, ztLage(M, [0.42, 0.1, 0.66], [1.35, 0.7, 0]), 0.12, 0.3, E, { v: 1, tip: 3 });
  }
}
function ztFrostturm(b, M, st, dmg) {
  [ztFrost1, ztFrost2, ztFrost3, ztFrost4, ztFrost5][st - 1](b, M, ZT_PH[1][st], dmg);
}
// --- Feuertürme ----------------------------------------------------------------------------------------------------------
const ZT_FELD = { b: BAU3_STONE, s: '#8f8474', h: '#afa28e', d: '#5e564b' };
const ZT_BASALT = { b: BAU3_QUADER, s: '#4b4340', h: '#6d615b', d: '#2e2927' };
const ZT_OBSI = { b: BAU3_STONE, s: '#373240', h: '#544d60', d: '#201d26', tuer: '#3a3a42', tuerQ: BAU3_EISEN };
const ZT_SCHWARZ = { b: BAU3_STONE, s: '#2f2a31', h: ZT_GOLD, d: '#1d1a20', tuer: '#3a2f22', tuerQ: BAU3_EISEN };
// Feuerschale mit Kohlen und Glut, ys Fuß, R Halbmesser; die Flammen kommen dazu (ztTuerme3, zuhause-turmkraft.js)
function ztKohlen(b, M, y, R) {
  b.add(sphere3(1, 12, 6), '#ff6a20', { parent: M, p: [0, y - 0.03, 0], s: [R * 0.86, 0.1, R * 0.86], mat: 'glow' });
  b.add(sphere3(1, 10, 5), '#ffd27a', { parent: M, p: [0, y, 0], s: [R * 0.5, 0.1, R * 0.5], mat: 'glow' });
  ztKreis(7, R * 0.6).forEach(([x, z, a], i) => b.add(ztFase(0.12, 0.08, 0.1, 0.025), i % 2 ? '#2a1d18' : '#3b231a', { parent: M, p: [x, y + 0.04, z], r: [0.3, a, 0.2 * (i % 3)], mat: 'detail' }));
}
// 1: rußiger Feldsteinturm mit Holzbühne, darauf ein Eisenkorb voller Glut
function ztFeuer1(b, M, H, dmg) {
  const C = ZT_FELD;
  const rnd = mulberry32(9);
  const R = (y) => 0.465 - 0.06 * (y / H);
  const steine = [C.s, C.h, '#9a8468', '#7c766c', '#a5937a'];
  const farbe = (y, r) => mixColor(steine[Math.floor(r * 4.99)], '#262120', Math.max(0, Math.min(0.78, (y / H - 0.4 + (r - 0.5) * 0.22) * 1.35)));
  const holz = (i) => mixColor(ZT_HOLZ[i & 3], '#2a211b', 0.16 + 0.1 * (i % 3));
  b.add(lathe3('ztfeld' + H, [[0.47, 0], [0.45, 0.4], [0.4, H - 0.08]], 14), '#4b443c', ztQ(BAU3_STATUE, { parent: M }));
  ztFeldsteine(b, M, 0.03, H - 0.12, R, farbe, 3, (a, y) => y < 0.8 && Math.abs(a) < 0.5);
  // Findlinge am Fuß
  [[0.78, 0.17], [1.45, 0.13], [2.15, 0.19], [2.9, 0.14], [3.75, 0.18], [4.6, 0.13], [5.45, 0.17]].forEach(([a, g], i) => b.add(rockGeo(i % 5, 0), i % 2 ? C.s : C.d, ztQ(BAU3_STATUE, { parent: M, p: [Math.sin(a) * 0.52, g * 0.4, Math.cos(a) * 0.52], s: [g, g * 0.8, g], r: [i, i * 2, 0], top: C.h, topK: 0.4 })));
  ztTuer(b, M, 0.475, C);
  for (const [a, y] of [[Math.PI / 2, 0.8], [-Math.PI / 2, 0.86], [Math.PI, 1.05], [0.12, 1.24]]) ztScharte(b, ztDreh(M, a), y, R(y) + 0.03, C, '#ffa63a', 0.82);
  // Bühne aus Balken und Dielen, Brüstung aus aufgestellten Bohlen mit Eisenband (Lücke zur Kanzel im Osten)
  const y = H + 0.06;
  ztKreis(8, 0.46, Math.PI / 8).forEach(([x, z, a], i) => b.add(ztKante(0.1, 0.1, 0.36), holz(i), ztQ(BAU3_BALKEN, { parent: M, p: [x, y - 0.1, z], r: [0, a + (rnd() - 0.5) * 0.12, 0] })));
  ztDielen(b, M, y, 0.6, 7, (i) => holz(i * 3 + 1));
  for (let i = 0; i < 19; i++) {
    const a = (i / 19) * Math.PI * 2 + 0.05;
    const h = 0.23 + rnd() * 0.13;
    if (Math.abs(a - Math.PI / 2) < 0.52 || (dmg && (i < 2 || i === 18))) continue;
    b.add(ztStumpf(0.175, 0.05, 0.15, 0.04, +h.toFixed(3)), holz(i * 5), ztQ(BAU3_HOLZ, { parent: M, p: [Math.sin(a) * 0.585, y - 0.04, Math.cos(a) * 0.585], r: [(rnd() - 0.2) * 0.12, a, (rnd() - 0.5) * 0.12] }));
  }
  if (!dmg) b.add(torus3(0.618, 0.017, Math.PI * 2 - 1.1, 4, 22), ZT_EISEN, { parent: M, p: [0, y + 0.1, 0], r: [-Math.PI / 2, 0, 0.55] });
  // Eisenkorb auf drei Beinen: Boden, gebogene Stäbe, zwei Reifen, Scheite und Glut
  const g = ZT_SCHALE[1];
  for (const [x, z] of ztKreis(3, 1, 0.5)) ztStab(b, M, [x * 0.25, y - 0.01, z * 0.25], [x * 0.09, y + 0.27, z * 0.09], 0.024, ZT_EISEN, { seg: 5, o: {} });
  b.add(cyl3(0.14, 0.1, 0.05, 9), ZT_EISEN, { parent: M, p: [0, y + 0.27, 0] });
  for (const [, , a] of ztKreis(9, 1, 0.2)) b.add(tube3([[0, y + 0.26, 0.09], [0, y + 0.32, g * 0.8], [0, y + 0.46, g], [0, y + 0.6, g * 0.97]], 0.019, 0.013, 4, 4), '#33363c', { parent: ztDreh(M, a) });
  for (const [h, r] of [[0.38, g * 0.93], [0.53, g * 1.0]]) b.add(torus3(+r.toFixed(3), 0.018, Math.PI * 2, 4, 14), ZT_EISEN, { parent: M, p: [0, y + h, 0], r: [Math.PI / 2, 0, 0] });
  for (const [a, n] of [[0.3, 0.5], [1.5, 0.62], [2.6, 0.45], [3.9, 0.58], [5.1, 0.5]]) ztStab(b, M, [Math.sin(a) * -0.13, y + 0.33, Math.cos(a) * -0.13], [Math.sin(a) * 0.2, y + n, Math.cos(a) * 0.2], 0.036, a > 2 ? '#3a271c' : '#5a3b26', { seg: 5, o: { mat: 'detail' } });
  b.add(sphere3(1, 9, 5), '#ff7424', { parent: M, p: [0, y + 0.36, 0], s: [g * 0.78, 0.09, g * 0.78], mat: 'glow' });
  b.add(sphere3(1, 8, 4), '#ffd27a', { parent: M, p: [0, y + 0.4, 0], s: [g * 0.45, 0.08, g * 0.45], mat: 'glow' });
  ztHolzkanzel(b, M, y, holz);
  if (dmg) ztTreffer(b, M, C, [[-0.5, 1.02, R(1.02) + 0.035, 0, 0.95], [0.72, 0.6, R(0.6) + 0.035, 1, 0.7]], 0.42, '#1d1815', '#e0d3bb');
}
// 2: wuchtiger Basalt mit Glut in den Fugen, Strebepfeiler, gebogene Hörner und eine große Feuerschale
function ztFeuer2(b, M, H, dmg) {
  const C = Object.assign({ b: BAU3_QUADER }, ZT_GLUT);
  const w0 = 0.46;
  const w1 = 0.36;
  const hb = (y) => w0 - (w0 - w1) * (y / H);
  b.add(ztStumpf(1.16, 1.16, 1.06, 1.06, 0.22), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(w0 * 2, w0 * 2, w1 * 2, w1 * 2, H - 0.1), C.s, ztQ(BAU3_GLUT, { parent: M, shade: 0.12 }));
  ztFugen(b, M, 4, (y) => w0 - (w0 - w1) * (y / (H - 0.1)), 0.24, H - 0.38, '#2a211d', ['#6d5f56', '#4a3f39', '#7a6a5f'], { glut: 0.3, breit: 0.25 });
  // Strebepfeiler an den Ecken, oben abgeschrägt
  for (const [sx, sz] of ztEcken(1)) {
    const hs = H * 0.62;
    const P = ztLage(M, [sx * 0.42, 0.1, sz * 0.42], [-sz * 0.045, 0, sx * 0.045]);
    b.add(ztStumpf(0.26, 0.26, 0.17, 0.17, +hs.toFixed(3)), C.d, ztQ(BAU3_QUADER, { parent: P }));
    ztFugen(b, P, 4, (y) => 0.13 - 0.045 * (y / hs), 0.14, hs, '#1c1613', ['#4f443c', '#5b4e45', '#2c2421'], { breit: 0.16, reihe: 0.17, v: 3 + sx + sz * 3 });
    b.add(ztStumpf(0.21, 0.21, 0.04, 0.04, 0.2), C.h, ztQ(BAU3_STONE, { parent: M, p: [sx * (0.42 - hs * 0.045), hs + 0.09, sz * (0.42 - hs * 0.045)] }));
  }
  ztTuer(b, M, hb(0.3) + 0.005, C);
  for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const A = ztDreh(M, a);
    if (a) ztScharte(b, A, 0.9, hb(0.9) + 0.005, C, '#ff9a3a');
    ztScharte(b, A, H * 0.7, hb(H * 0.7) + 0.005, C, '#ff9a3a');
  }
  // Glutadern im Mauerwerk
  for (const [a, x, y, l, k] of [[0, -0.27, 1.56, 0.52, 0], [0, 0.26, 1.34, 0.4, 1], [Math.PI / 2, 0.24, 1.5, 0.5, 2], [-Math.PI / 2, -0.24, 1.44, 0.55, 3], [Math.PI, 0.22, 1.5, 0.5, 4]]) {
    const z = (h) => hb(h) + 0.006;
    b.add(ztBach([[x, y, z(y), 0.02], [x + 0.06, y - l * 0.3, z(y - l * 0.3), 0.05], [x - 0.02, y - l * 0.62, z(y - l * 0.62), 0.042], [x + 0.04, y - l, z(y - l), 0.014]], k), null, { parent: ztDreh(M, a), mat: 'glow' });
  }
  const w = +(hb(H - 0.36) * 2 + 0.05).toFixed(3);
  b.add(ztKante(w, 0.09, w), ZT_EISEN, { parent: M, p: [0, H - 0.36, 0] });
  // ausladende Plattform und Hörner ringsum
  b.add(ztStumpf(w1 * 2, w1 * 2, 1.12, 1.12, 0.26), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.3, 0] }));
  ztFugen(b, M, 4, (y) => w1 + (0.56 - w1) * ((y - H + 0.3) / 0.26), H - 0.29, H - 0.05, '#1f1916', ['#4c413a', '#2f2723'], { reihe: 0.13, breit: 0.24, v: 1 });
  b.add(ztKante(1.2, 0.12, 1.2), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, H + 0.0, 0] }));
  ztPlatten(b, M, H + 0.06, 0.58, false, '#54483f', ['#8a7a6d', '#6c5e54']);
  ztEcken(0.5).forEach(([x, z], i) => {
    if (dmg && i === 0) return;
    const A = ztDreh(M, Math.atan2(x, z));
    b.add(ztFase(0.25, 0.2, 0.25, 0.03), C.s, ztQ(BAU3_STONE, { parent: M, p: [x, H + 0.14, z] }));
    b.add(tube3([[0, H + 0.2, 0.7], [0, H + 0.43, 0.82], [0, H + 0.64, 0.76], [0, H + 0.8, 0.6]], 0.085, 0.01, 8, 7), '#2f2a28', { parent: A });
    b.add(tinyBox(0.14, 0.05, 0.14), ZT_EISEN, { parent: ztLage(A, [0, H + 0.27, 0.715], [0.3, 0, 0]), mat: 'detail' });
  });
  for (const s of [0, 2, 3]) if (!dmg || s) b.add(tube3([[0, H + 0.04, 0.54], [0, H + 0.16, 0.68], [0, H + 0.32, 0.7], [0, H + 0.46, 0.62]], 0.06, 0.008, 6, 6), '#2f2a28', { parent: ztDreh(M, (s * Math.PI) / 2) });
  ztKanzel(b, M, C, H + 0.06, ZT_EISEN, '#ff8a3a', true);
  // Feuerschale auf einem Fuß, Rand mit Zacken
  const R = ZT_SCHALE[2];
  const ys = H + 0.06;
  b.add(cyl3(0.12, 0.2, 0.2, 10), ZT_EISEN, { parent: M, p: [0, ys + 0.1, 0] });
  b.add(lathe3('ztschale' + R, [[0.1, 0.16], [R * 0.62, 0.2], [R * 0.92, 0.32], [R, 0.46], [R * 0.88, 0.46], [R * 0.78, 0.36]], 16), '#2f3036', { parent: M, p: [0, ys, 0] });
  b.add(torus3(R * 0.97, 0.03, Math.PI * 2, 5, 18), ZT_EISEN, { parent: M, p: [0, ys + 0.46, 0], r: [Math.PI / 2, 0, 0] });
  for (const [x, z, a] of ztKreis(8, R)) b.add(ztStumpf(0.06, 0.05, 0.006, 0.006, 0.13), ZT_EISEN, { parent: M, p: [x, ys + 0.46, z], r: [0, a, 0], mat: 'detail' });
  ztKohlen(b, M, ys + 0.41, R);
  if (dmg) ztTreffer(b, M, C, [[0.04, 1.28, hb(1.28) + 0.016, 0, 1.05], [Math.PI / 2, 1.1, hb(1.1) + 0.016, 1, 1.1]], 0, '#ff8a2c', '#2a120b', 'glow');
}
// 3: Basaltsäulen, verschieden hoch gebrochen; aus Speiern unter der Plattform läuft Lava zwischen ihnen herab
function ztFeuer3(b, M, H, dmg) {
  const C = ZT_BASALT;
  const farben = ['#4f4440', '#64564e', '#3f3633', '#5a4a40'];
  const hb = (y) => 0.42 - 0.05 * (y / H);
  b.add(ztStumpf(1.12, 1.12, 1.02, 1.02, 0.17), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(0.84, 0.84, 0.74, 0.74, H - 0.2), C.s, ztQ(BAU3_GLUT, { parent: M }));
  let k = 0;
  const saeule = (x, z, r, h, nei = 0) => { k++; b.add(ztPrisma(6, r, +(r * 0.94).toFixed(3), +h.toFixed(3), 0.014, 1 + (k % 5), 0.22), farben[k & 3], ztQ(BAU3_STONE, { parent: ztLage(M, [x, 0, z], [nei * Math.sign(z), k * 1.05, -nei * Math.sign(x)]), top: '#8f7a6c', topK: 0.8, shade: 0.16 })); };
  ztEcken(1).forEach(([sx, sz], i) => {
    if (dmg && !i) {
      // vorn ist eine Säule abgebrochen, das Stück liegt davor
      saeule(sx * 0.42, sz * 0.42, 0.17, H * 0.36);
      b.add(ztPrisma(6, 0.15, 0.14, 0.74, 0.014, 3, 0.5), farben[1], ztQ(BAU3_STONE, { parent: ztLage(M, [0.34, 0.14, 0.98], [1.5, 1.25, 0]), top: '#8f7a6c' }));
    } else saeule(sx * 0.42, sz * 0.42, 0.17, H * [0.8, 0.72, 0.84, 0.76][i]);
    saeule(sx * 0.6, sz * 0.36, 0.115, H * [0.42, 0.5, 0.3, 0.38][i], 0.03);
    saeule(sx * 0.37, sz * 0.61, 0.11, H * [0.34, 0.27, 0.48, 0.46][i], 0.03);
    saeule(sx * 0.6, sz * 0.6, 0.095, H * [0.16, 0.2, 0.17, 0.12][i]);
  });
  for (let s = 0; s < 4; s++) for (const q of [-1, 1]) {
    const [x, z] = zuUm(q * 0.225, 0.42, s);
    saeule(x, z, 0.1, H * (0.6 + 0.09 * ((s * 2 + (q > 0 ? 1 : 0)) % 3)) - (s ? 0 : 0.1));
  }
  ztTuer(b, M, 0.5, C);
  // Speier und Lava: vorn teilt ein Keil über der Tür den Bach, links und rechts der Schwelle steht je eine Lache
  const ya = H - 0.52;
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    if (s === 1) { ztScharte(b, A, ya - 0.2, 0.42, C, '#ff9a3a'); continue; }
    b.add(ztKlotz(0.34, 0.2, 0.28, 0.24, 0.13, 0.02), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, ya + 0.09, 0.42] }));
    for (const q of [-1, 1]) b.add(ztFase(0.085, 0.2, 0.18, 0.018), C.h, ztQ(BAU3_STONE, { parent: A, p: [q * 0.135, ya + 0.0, 0.42] }));
    b.add(tinyBox(0.19, 0.17, 0.05), '#ffc24a', { parent: A, p: [0, ya + 0.02, 0.42], mat: 'glow' });
    if (s) {
      b.add(ztBach([[0, ya + 0.02, 0.455, 0.19], [0.015, ya - 0.3, 0.44, 0.15], [-0.02, 0.9, 0.45, 0.17], [0.02, 0.4, 0.47, 0.19], [0, 0.17, 0.53, 0.22], [0, 0.05, 0.62, 0.3]], s), null, { parent: A, mat: 'glow' });
      b.add(ztLache(s), null, { parent: A, p: [0, 0.035, 0.68], s: [0.26, 1, 0.15], mat: 'glow' });
    } else {
      b.add(ztBach([[0, ya + 0.02, 0.455, 0.19], [0.012, ya - 0.3, 0.44, 0.15], [0, 1.0, 0.48, 0.2]], 5), null, { parent: A, mat: 'glow' });
      for (const q of [-1, 1]) {
        b.add(ztFase(0.4, 0.075, 0.2, 0.018), C.h, ztQ(BAU3_STONE, { parent: A, p: [q * 0.165, 0.9, 0.5], r: [0, 0, -q * 0.42] }));
        b.add(ztBach([[q * 0.03, 1.01, 0.535, 0.12], [q * 0.17, 0.955, 0.575, 0.12], [q * 0.335, 0.87, 0.575, 0.12], [q * 0.35, 0.6, 0.56, 0.12], [q * 0.335, 0.3, 0.58, 0.14], [q * 0.35, 0.05, 0.66, 0.18]], 6 + q), null, { parent: A, mat: 'glow' });
        b.add(ztLache(5 + q), null, { parent: A, p: [q * 0.38, 0.035, 0.72], s: [0.2, 1, 0.13], mat: 'glow' });
      }
    }
  }
  // Plattform und Hörner
  b.add(ztPrisma(8, 0.47, 0.68, 0.3, 0.02), C.d, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.34, 0] }));
  b.add(ztPrisma(8, 0.7, 0.7, 0.13, 0.02), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.07, 0] }));
  ztPlatten(b, M, H + 0.06, 0.66, true, '#4a403a', ['#7d6f67', '#5c514b'], 1);
  const y = H + 0.06;
  for (const s of [0, 2, 3]) for (const q of [-1, 1]) if (!dmg || s || q < 0) {
    const A = ztLage(ztDreh(M, (s * Math.PI) / 2), [q * 0.19, 0, 0], [0, q * 0.28, 0]);
    b.add(tube3([[0, y - 0.06, 0.54], [0, y + 0.12, 0.74], [0, y + 0.42, 0.8], [0, y + 0.72, 0.64]], 0.08, 0.008, 8, 6), '#2b2523', { parent: A });
    b.add(ztKante(0.15, 0.06, 0.14), ZT_EISEN, { parent: ztLage(A, [0, y + 0.05, 0.67], [0.7, 0, 0]), mat: 'detail' });
  }
  // vier kleine Feuerbecken auf Säulenstümpfen
  ztEcken(0.46).forEach(([x, z], i) => {
    if (dmg && !i) return;
    b.add(ztPrisma(6, 0.115, 0.1, 0.2, 0.014, 2 + i), farben[i], ztQ(BAU3_STATUE, { parent: M, p: [x, y - 0.01, z] }));
    b.add(lathe3('ztbeck', [[0.05, 0], [0.12, 0.05], [0.15, 0.13], [0.125, 0.13], [0.1, 0.07]], 9), '#2f3036', { parent: M, p: [x, y + 0.18, z] });
    b.add(cyl3(0.12, 0.12, 0.02, 9), '#ff8a26', { parent: M, p: [x, y + 0.28, z], mat: 'glow' });
  });
  ztKanzel(b, M, C, y, ZT_EISEN, '#ff8a3a', true);
  // große Schale, von eisernen Krallen gehalten; über den Rand läuft Lava
  const R = ZT_SCHALE[3];
  b.add(ztPrisma(6, 0.26, 0.17, 0.2, 0.02, 4), C.s, ztQ(BAU3_STATUE, { parent: M, p: [0, y, 0] }));
  b.add(lathe3('ztschale' + R, [[0.12, 0.16], [R * 0.7, 0.2], [R * 0.96, 0.32], [R, 0.45], [R * 0.86, 0.46], [R * 0.76, 0.36]], 14), '#2a2b31', { parent: M, p: [0, y, 0] });
  for (const [, , a] of ztKreis(6, 1, 0.5)) b.add(tube3([[0, y + 0.12, 0.16], [0, y + 0.2, R * 0.86], [0, y + 0.4, R * 1.1], [0, y + 0.6, R * 1.0]], 0.045, 0.01, 5, 5), ZT_EISEN, { parent: ztDreh(M, a) });
  for (const [i, a] of [0, 2.1, 4.2].entries()) b.add(ztBach([[0, y + 0.45, R * 0.82, 0.13], [0, y + 0.465, R + 0.005, 0.12], [0, y + 0.34, R + 0.015, 0.1], [0, y + 0.24, R * 0.84, 0.05]], 9 + i), null, { parent: ztDreh(M, a), mat: 'glow' });
  ztKohlen(b, M, y + 0.41, R);
  if (dmg) ztTreffer(b, M, C, [[Math.PI / 4, 1.5, 0.545, 0, 0.8]], 0.2, '#ff8a2c', '#2a120b', 'glow');
}
// 4: vier Bündel aus Obsidian halten einen glühenden Kern hinter Gittern; oben ein Kranz aus Klingen, der Kessel hängt an Ketten
function ztFeuer4(b, M, H, dmg) {
  const C = ZT_OBSI;
  const O = ztObsidian();
  b.add(ztPrisma(8, 0.66, 0.6, 0.17, 0.02), C.d, ztQ(BAU3_STONE, { parent: M }));
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    b.add(ztGlutwand(s), null, { parent: A, p: [0, 0.12, 0.385], s: [0.8, H - 0.36, 1], mat: 'glow' });
    const auf = dmg && !s; // beschädigt: vorn ist das Gitter aufgebrochen, die Stäbe stehen verbogen heraus
    for (const x of [-0.19, 0, 0.19]) {
      if (auf && x >= 0) {
        ztStab(b, A, [x, 0.8, 0.43], [x, 1.2 + x, 0.43], 0.024, '#2b2c33', { seg: 5, o: {} });
        ztStab(b, A, [x, 1.2 + x, 0.43], [x + 0.07, 1.52 + x * 0.6, 0.62 + x * 0.3], 0.022, '#2b2c33', { seg: 5, o: {} });
        ztStab(b, A, [x, 1.95, 0.43], [x, H - 0.26, 0.43], 0.024, '#2b2c33', { seg: 5, o: {} });
        ztStab(b, A, [x, 1.95, 0.43], [x - 0.05, 1.74, 0.56], 0.022, '#2b2c33', { seg: 5, o: {} });
      } else ztStab(b, A, [x, s ? 0.14 : 0.8, 0.43], [x, H - 0.26, 0.43], 0.024, '#2b2c33', { seg: 5, o: {} });
    }
    for (const y of s ? [0.5, 1.12, 1.74, H - 0.5] : auf ? [0.98, H - 0.5] : [0.98, 1.62, H - 0.5]) b.add(ztKante(0.72, 0.07, 0.06), '#33353d', ztQ(BAU3_EISEN, { parent: A, p: [0, y, 0.435] }));
  }
  b.add(ztKante(0.5, 0.9, 0.12), C.s, ztQ(BAU3_STONE, { parent: M, p: [0, 0.45, 0.4] }));
  ztTuer(b, M, 0.47, C);
  // Bündel an den Ecken: ein großer Splitter lehnt am Kern, kleinere wachsen aus dem Fuß nach außen
  ztEcken(1).forEach(([sx, sz], i) => {
    const T = (x, z, n, d) => ztLage(M, [sx * x, 0, sz * z], [sz * n, d, -sx * n]);
    b.add(ztSchliff('p' + i, 7, [[0, 0.2], [0.55, 0.185], [1.1, 0.19], [1.6, 0.165], [H - 0.55, 0.15], [H - 0.2, 0.1], [H + 0.02, 0, 0.03 * sx, 0.03 * sz]], O, 41 + i), null, { parent: T(0.475, 0.475, -0.025, 0) });
    ztZacken(b, T(0.6, 0.38, 0.07, i + 1), 0.125, H * [0.56, 0.5, 0.62, 0.46][i], O, i);
    ztZacken(b, T(0.38, 0.6, 0.08, i + 2), 0.11, H * [0.36, 0.45, 0.38, 0.54][i], O, i + 1);
    ztZacken(b, T(0.64, 0.64, 0.3, i + 2), 0.09, 0.42, O, (i + 2) & 3, 5);
  });
  // Plattform: Kruste mit Glut, ringsum Klingen nach außen, die an den Ecken am höchsten
  b.add(ztPrisma(8, 0.44, 0.67, 0.3, 0.02), C.d, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.34, 0] }));
  b.add(ztPrisma(8, 0.7, 0.7, 0.12, 0.02), C.s, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.07, 0] }));
  const y = H + 0.06;
  b.add(ztLavasee(), null, { parent: M, p: [0, y + 0.006, 0], s: [0.5, 1, 0.5], mat: 'glow' });
  const klingen = [[0, 0.5, 0.07], [0.4, 0.34, 0.06], [Math.PI / 4, 0.92, 0.105], [Math.PI * 0.75, 1.05, 0.105], [2.72, 0.44, 0.065], [Math.PI, 0.62, 0.075], [3.56, 0.4, 0.06], [Math.PI * 1.25, 1.12, 0.11], [4.32, 0.42, 0.065], [Math.PI * 1.5, 0.6, 0.075], [5.1, 0.36, 0.06], [Math.PI * 1.75, 0.98, 0.105], [5.88, 0.4, 0.06]];
  klingen.forEach(([a, h, r], i) => {
    if (dmg && (i === 2 || i === 1)) return;
    const gross = r > 0.1;
    ztZacken(b, ztLage(ztDreh(M, a), [0, y - 0.06, gross ? 0.62 : 0.6], [gross ? 0.2 : 0.36, i, 0]), r * 1.12, h, O, i & 3, gross ? 6 : 5);
  });
  ztKanzel(b, M, C, y, '#34353d', '#ff8a3a', true);
  // Kessel an vier Ketten
  const R = ZT_SCHALE[4];
  b.add(lathe3('ztkessel', [[0, 0.1], [R * 0.6, 0.12], [R * 0.95, 0.24], [R * 1.04, 0.38], [R * 0.98, 0.46], [R * 1.08, 0.5], [R * 1.08, 0.55], [R * 0.9, 0.55], [R * 0.84, 0.42]], 14), '#232329', { parent: M, p: [0, y, 0], shine: 0.35 });
  for (const [, , a] of ztKreis(4, 1, Math.PI / 4)) {
    const A = ztDreh(M, a);
    b.add(torus3(0.05, 0.016, Math.PI * 2, 4, 8), '#4a4c56', { parent: A, p: [0, y + 0.46, R * 1.09], mat: 'detail' });
    if (!dmg || a > 1) ztKette(b, A, [0, y + 0.5, R * 1.1], [0, y + 0.74, 0.68], 0.03, 0.075, '#565863');
  }
  ztKohlen(b, M, y + 0.45, R);
  // Ketten hängen zwischen den Bündeln durch
  for (const s of [0, 2, 3]) if (!dmg || s) ztKette(b, ztDreh(M, (s * Math.PI) / 2), [-0.44, H - 0.32, 0.62], [0.44, H - 0.32, 0.62], 0.17, 0.095, '#4a4c56');
  if (dmg) {
    ztTreffer(b, M, C, [], 0, '#000000', '#000000');
    ztZacken(b, ztLage(M, [0.4, 0.1, 0.86], [1.45, 0.9, 0]), 0.11, 0.6, O, 2);
    ztZacken(b, ztLage(M, [-0.36, 0.06, 0.88], [1.4, -0.7, 0]), 0.07, 0.34, O, 1, 5);
  }
}
// 5: Schwarz und Gold. Der Schaft trägt einen Krater, aus dem Lava überläuft; Drachenköpfe speien Feuer nach allen Seiten
const ztKrater = () => geo3('ztkrater', () => {
  const rnd = mulberry32(4711);
  const n = 28;
  const [P, F] = [[], []];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const ost = Math.abs(a - Math.PI / 2) < 0.62; // Lücke zur Kanzel
    const lauf = [0, Math.PI, Math.PI * 1.5].some((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q))) < 0.2); // hier läuft Lava über
    const zack = ost ? 0 : lauf ? 0.1 : 0.17 + rnd() * 0.17;
    const q = () => (rnd() - 0.5) * 0.05;
    const at = (r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
    P.push([at(0.42, -0.62), at(0.49 + q(), -0.42), at(0.6 + q(), -0.2), at((ost ? 0.62 : 0.71) + q(), 0.0), at((ost ? 0.6 : 0.72) + q(), 0.05 + zack), at(0.61 + q(), 0.05 + zack * 0.9), at(0.54, ost ? 0.06 : 0.12)]);
    const h = rnd() > 0.5;
    F.push(['#2a2529', h ? '#3a3336' : '#2d282c', h ? '#2f2a2e' : '#443b3b', h ? '#51453f' : '#383133', lauf ? '#8a4a2a' : '#6a5a50', '#7a3a22', '#ff8a2a']);
  }
  return ztHaut([[P, F, true]]);
});
function ztFeuer5(b, M, H, dmg) {
  const C = ZT_SCHWARZ;
  const O = ztObsidian();
  const gold = { shine: 0.75 };
  const acht = (r, h, y, c, o) => b.add(ztPrisma(8, r, r, h, 0.012), c, Object.assign({ parent: M, p: [0, y, 0] }, o));
  // zwei Stufen, achteckiger Schaft mit goldenen Rippen und Bändern
  b.add(ztPrisma(8, 0.68, 0.66, 0.13, 0.02), C.d, ztQ(BAU3_STONE, { parent: M }));
  acht(0.61, 0.05, 0.125, ZT_GOLD, gold);
  b.add(ztPrisma(8, 0.59, 0.56, 0.12, 0.02), C.s, ztQ(BAU3_STONE, { parent: M, p: [0, 0.17, 0] }));
  const yk = H - 0.56;
  const r0 = 0.5;
  const r1 = 0.435;
  const ra = (y) => r0 - (r0 - r1) * ((y - 0.2) / (yk - 0.2));
  b.add(ztPrisma(8, r0, r1, +(yk - 0.2).toFixed(3), 0.02), C.s, ztQ(BAU3_GLUT, { parent: M, p: [0, 0.2, 0] }));
  ztFugen(b, M, 8, (y) => ra(y) * 0.924, 0.24, yk, '#141116', ['#3b343d', '#453c44'], { glut: 0.16, breit: 0.19, reihe: 0.17 });
  for (const [x, z] of ztKreis(8, 1, Math.PI / 8)) ztStab(b, M, [x * (r0 + 0.012), 0.24, z * (r0 + 0.012)], [x * (r1 + 0.012), yk, z * (r1 + 0.012)], 0.03, ZT_GOLD, { seg: 5, o: gold });
  for (const y of [0.29, 1.04, yk - 0.1]) acht(+(ra(y) + 0.035).toFixed(3), 0.075, y, ZT_GOLD, gold);
  ztTuer(b, M, 0.51, C);
  const wand = (y) => ra(y) * 0.924;
  for (let i = 0; i < 4; i++) ztSpitzfenster(b, ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2), 1.24, wand(1.4), 0.15, 0.62, '#ff9a34', ZT_GOLD);
  ztSpitzfenster(b, ztDreh(M, Math.PI / 2), 1.24, wand(1.4), 0.15, 0.6, '#ff9a34', ZT_GOLD);
  ztBanner(b, M, yk - 0.16, wand(yk - 0.6) + 0.045, '#a3271d', ZT_GOLD, 2, 0.3, 0.92);
  // Krater mit Lavasee; nach Westen und Norden läuft er bis zum Boden über, vorn tropft es über den Rand
  const y = H + 0.06;
  b.add(ztKrater(), null, ztQ(BAU3_STATUE, { parent: M, p: [0, H, 0] }));
  b.add(ztLavasee(), null, { parent: M, p: [0, H + 0.13, 0], s: [0.55, 1, 0.55], mat: 'glow' });
  const rand = [[0, H + 0.14, 0.5, 0.2], [0, H + 0.165, 0.64, 0.2], [0, H + 0.12, 0.745, 0.19], [0.01, H - 0.06, 0.715, 0.17]];
  for (const s of [2, 3]) {
    b.add(ztBach([...rand, [-0.015, H - 0.24, 0.6, 0.16], [0.01, H - 0.45, 0.5, 0.16], [0, yk - 0.1, 0.475, 0.15], [0.02, 1.3, 0.47, 0.16], [-0.01, 0.7, 0.505, 0.18], [0, 0.32, 0.545, 0.2], [0, 0.14, 0.62, 0.24], [0, 0.05, 0.69, 0.3]], s), null, { parent: ztDreh(M, (s * Math.PI) / 2), mat: 'glow' });
    b.add(ztLache(s + 2), null, { parent: ztDreh(M, (s * Math.PI) / 2), p: [0, 0.035, 0.74], s: [0.26, 1, 0.14], mat: 'glow' });
  }
  b.add(ztBach([...rand, [-0.02, H - 0.22, 0.615, 0.12], [0.01, H - 0.38, 0.53, 0.05]], 1), null, { parent: M, mat: 'glow' });
  // Goldklumpen im Kraterrand
  for (const [i, a] of [0.42, 1.0 + Math.PI / 2, 2.72, 3.6, 4.3, 5.15, 5.85].entries()) b.add(rockGeo(i % 5, 0), i % 2 ? '#ffd873' : ZT_GOLD, { parent: M, p: [Math.sin(a) * 0.72, H + 0.06 - (i % 3) * 0.07, Math.cos(a) * 0.72], s: 0.055 + (i % 3) * 0.014, r: [i, i, 0], shine: 1 });
  // Ecken: Drachenköpfe, darüber schwarze Türmchen mit goldenen Spitzen (hinten höher, damit das Feuer frei steht)
  ztEcken(1).forEach(([sx, sz], i) => {
    if (dmg && !i) return;
    const A = ztDreh(M, Math.atan2(sx, sz));
    ztDrachenkopf(b, ztLage(A, [0, H - 0.36, 0.47]), 0.86, ZT_GOLD, '#3a2c1c');
    const h = sz > 0 ? 0.5 : 0.78;
    const N = ztLage(A, [0, H - 0.04, 0.66], [0.07, 0.3 * i, 0]);
    b.add(ztSchliff('sp' + (sz > 0 ? 'v' : 'h'), 6, [[0, 0.11], [h * 0.5, 0.1], [h - 0.02, 0.09], [h + 0.34, 0]], O, 23 + (sz > 0 ? 0 : 5)), null, { parent: N, r: [0, i, 0] });
    for (const [t, r] of [[0.08, 0.128], [h - 0.04, 0.112]]) b.add(ztPrisma(6, r, r, 0.055, 0.01), ZT_GOLD, { parent: N, p: [0, t, 0], shine: 0.75 });
    b.add(ztStumpf(0.075, 0.075, 0.006, 0.006, 0.2), '#ffe08a', { parent: N, p: [0, h + 0.22, 0], shine: 1 });
  });
  ztKanzel(b, M, { d: C.d, h: C.s }, y, ZT_GOLD, '#fff0c0', false);
  if (dmg) ztTreffer(b, M, { s: '#4a434a', h: '#6a606a', d: C.d }, [[Math.PI / 4, 2.18, wand(2.18) + 0.014, 0, 0.95], [-Math.PI / 4, 0.68, wand(0.68) + 0.014, 2, 0.7]], 0, '#ff8a2c', '#120c0c', 'glow');
}
function ztFeuerturm(b, M, st, dmg) {
  [ztFeuer1, ztFeuer2, ztFeuer3, ztFeuer4, ztFeuer5][st - 1](b, M, ZT_PH[2][st], dmg);
}
// --- Bewegtes an den höheren Formen ----------------------------------------------------------------------------------------
// Kleine Flammen in den Feuerbecken (3), unter dem Kessel (4), im Krater und in den Drachenmäulern (5); um den Kristall des
// Eispalasts fliegen Splitter. Höhe 0 ist die Plattform. Im Spiel ein Stück je Turm (ztZierLauf, aufgerufen in twKanzel3,
// zuhause-turmwache.js) mit drei Flammenbildern im Wechsel; ztStill3 (zuhause-turmkraft.js) legt es still in die Karte
const ztHatZier = (ai, st) => (ai === 2 ? st > 2 : ai === 1 && st > 4);
// kleine Flammen des Feuerturms: [x, y über der Plattform, z, Größe]
const ztZierOrte = (st, dmg) => (st === 3 ? ztEcken(0.46).slice(dmg ? 1 : 0).map(([x, z]) => [x, 0.33, z, 0.36])
  : st === 4 ? [[0.15, 0.3], [0.95, 0.22], [2.35, 0.3], [3.3, 0.36], [4.15, 0.27], [5.0, 0.34], [5.75, 0.25]].map(([a, g]) => [Math.sin(a) * 0.42, 0.06, Math.cos(a) * 0.42, g])
    : st === 5 ? [[0.45, 0.3], [2.55, 0.4], [3.55, 0.36], [4.5, 0.42], [5.55, 0.33]].map(([a, g]) => [Math.sin(a) * 0.44, 0.13, Math.cos(a) * 0.44, g]) : []);
// der Feuerstrahl der Drachen (Form 5), leicht nach unten
function ztDrachenfeuer(b, M, f, dmg) {
  ztEcken(1).forEach(([sx, sz], i) => {
    if (dmg && !i) return;
    const A = ztLage(ztDreh(M, Math.atan2(sx, sz)), [0, -0.335, 0.93], [1.12, 0, 0]);
    b.add(ztLohe((i + f) & 3), null, { parent: A, s: [0.21, 0.36 + 0.07 * ((i + f) % 3), 0.21], r: [0, (i + f) * 2.1, 0], mat: 'glow' });
  });
}
function ztZier3(b, M, ai, st, f = 0, dmg = false) {
  if (!ztHatZier(ai, st)) return;
  if (ai === 1) {
    const E = kristallPal3(...ZT_EIS);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const r = 0.36 + 0.05 * (i % 4);
      const g = 0.03 + 0.009 * ((i * 3) % 4);
      kristall3(b, ztLage(M, [Math.sin(a) * r, 0.72 + i * 0.075, Math.cos(a) * r], [0.3 * ((i % 3) - 1), a, 0.35 * ((i % 4) - 1.5)]), g, g * 2.2, E, { v: i & 3, both: true, tip: 2.4, tipLow: 1.8, lod: 1 });
    }
    return;
  }
  ztZierOrte(st, dmg).forEach(([x, y, z, g], i) => ztFeuerchen(b, M, [x, y, z], g * (0.86 + 0.14 * ((i + f) % 3)), i + f));
  if (st > 4) ztDrachenfeuer(b, M, f, dmg);
}
// rq Drehung des Turms, alt Zeit seit dem letzten Schuss: Dann lodert alles auf, die Drachen speien weiter, die Splitter eilen
function ztZierLauf(h, t, low, R, alt, x, z, sd, rq) {
  if (!ztHatZier(R.ai, R.st)) return;
  const auf = Math.exp(-alt * 5);
  const d = R.dmg ? 'd' : '';
  const f = R.ai === 1 || low ? 0 : Math.floor(t * 8 + sd * 3) % 3;
  const o = ztTeil(h, `zier${R.ai}${R.st}${f}${d}`, (b) => ztZier3(b, new THREE.Matrix4(), R.ai, R.st, f, R.dmg));
  const H = ZT_PH[R.ai][R.st];
  if (R.ai === 1) {
    o.position.set(x, H + 0.05 * Math.sin(t * 1.3 + sd), z);
    o.rotation.set(0, sd + t * 0.45 + auf * 0.9, 0);
    o.scale.set(1 + 0.12 * auf, 1, 1 + 0.12 * auf);
  } else {
    o.position.set(x, H, z);
    o.rotation.set(0, (rq * Math.PI) / 2, 0);
    o.scale.set(1 + 0.1 * auf, 1 + 0.06 * Math.sin(t * 15 + sd) + 0.35 * auf, 1 + 0.1 * auf);
  }
}
// --- Trümmer von Frost- und Feuerturm (seit 16.70 je Form, vorher für alle dieselben) --------------------------------------
// Mauerrest als Ring mit gezackter Bruchkante, hinten hoch und vorn niedrig: n Ecken, R Halbmesser, D Dicke, lo … hi Höhe
const ztRest = (n, R, D, lo, hi, v) => geo3(`ztrest${n},${R},${D},${lo},${hi},${v}`, () => {
  const rnd = mulberry32(401 + v * 13);
  const m = n * 3;
  const [P, F] = [[], []];
  let z = 0;
  for (let i = 0; i < m; i++) {
    const a = ((i / m) * n - 0.5) / n * Math.PI * 2;
    // Abstand einer geraden Seite des Vielecks, bei vielen Ecken praktisch rund
    const w = (((i % 3) / 3) - 0.5) * ((Math.PI * 2) / n);
    const r = (R * Math.cos(Math.PI / n)) / Math.cos(i % 3 ? w : Math.PI / n);
    const aw = a + 0;
    if (i % 2 === 0) z = (rnd() - 0.5) * 0.36;
    const h = lo + (hi - lo) * Math.max(0, Math.min(1, 0.5 - 0.5 * Math.cos(aw) + z));
    const at = (q, y) => [Math.sin(aw) * q, y, Math.cos(aw) * q];
    P.push([at(r, 0), at(r - 0.01, h - 0.04), at(r - 0.04, h), at(r - D + 0.03, h - 0.01), at(r - D, h - 0.05), at(r - D, 0.02)]);
    F.push(['#ffffff', '#ffffff', '#ffffff', '#f2f2f2', '#9a9a9a', '#4c4c4c']);
  }
  return ztHaut([[P, F, true]]);
});
// Ring in Steinfarbe (die Grautöne der Form dunkeln die Innenseite ab): eigene Kopie je Farbe
const ztFarbig = (geo, key, farbe) => geo3(`ztfb${key}:${farbe}`, () => {
  const g = geo.clone();
  const [a, c] = [g.attributes.color.array, new THREE.Color(farbe)];
  for (let i = 0; i < a.length; i += 3) { a[i] *= c.r; a[i + 1] *= c.g; a[i + 2] *= c.b; }
  return g;
});
function ztRestring(b, M, n, R, D, lo, hi, v, farbe, o) {
  b.add(ztFarbig(ztRest(n, R, D, lo, hi, v), `${n},${R},${D},${lo},${hi},${v}`, farbe), null, Object.assign({ parent: M }, o));
}
function ztRuine12(b, M, ai, st, k) {
  const C = ai === 1 ? [ZT_GRAU, ZT_FROST, Object.assign({}, ZT_FROST, { s: '#a9c3dc', h: '#d6e7f5' }), ZT_SCHIEFERBLAU, ZT_MARMOR][st - 1] : [ZT_FELD, ZT_GLUT, ZT_BASALT, ZT_OBSI, { s: '#3a343c', h: '#5a505a', d: '#1d1a20' }][st - 1];
  const E = kristallPal3(...ZT_EIS);
  const O = ztObsidian();
  const B = ztBlaueis();
  // Schutt ringsum
  const L = [];
  for (let i = 0; i < 13; i++) {
    const a = i * 2.39 + k * 0.7;
    const r = 0.52 + (i % 4) * 0.08;
    const g = 0.1 + (i % 5) * 0.034;
    L.push([Math.cos(a) * r, g * 0.36, Math.sin(a) * r, +g.toFixed(3), i * 0.71]);
  }
  ztBrocken(b, M, C, [...L, [0.06, 0.24, 0.04, 0.22, 1.1], [-0.12, 0.22, -0.1, 0.18, 2.3], [0.15, 0.2, -0.12, 0.15, 0.4]]);
  b.add(cyl3(0.42, 0.42, 0.03, 12), ai === 1 ? '#3c4654' : '#231c1a', { parent: M, p: [0, st > 4 ? 0.19 : 0.16, 0], mat: 'detail' });
  const glut = (Q) => { for (const [x, z, r] of Q) b.add(sphere3(r, 7, 5), '#ff7a2a', { parent: M, p: [x, 0.2, z], mat: 'glow' }); };
  const balken = (Q, f) => Q.forEach(([x, y, z, l, a, n], i) => b.add(ztKante(l, 0.075, 0.1), f(i), ztQ(BAU3_BALKEN, { parent: M, p: [x, y, z], r: [0, a, n] })));
  if (ai === 2) {
    if (st === 1) {
      ztRestring(b, M, 12, 0.46, 0.13, 0.2, 0.78, 1, C.s, ztQ(BAU3_RUND));
      balken([[0.3, 0.3, 0.42, 0.7, 0.5, 0.34], [-0.34, 0.34, 0.3, 0.6, 2.2, 0.5], [0.05, 0.5, -0.2, 0.62, 1.2, 0.7], [-0.5, 0.06, 0.62, 0.5, 0.3, 0]], (i) => (i % 2 ? '#2c211b' : '#4a3426'));
      // der Eisenkorb liegt umgestürzt davor
      const A = ztLage(M, [0.36, 0.2, 0.52], [1.5, 0.5, 0.2]);
      for (const [h, r] of [[0, 0.12], [0.14, 0.24], [0.28, 0.27]]) b.add(torus3(r, 0.018, Math.PI * 2, 4, 14), ZT_EISEN, { parent: A, p: [0, h, 0], r: [Math.PI / 2, 0, 0] });
      for (const [x, z] of ztKreis(8, 1)) b.add(tube3([[x * 0.12, 0, z * 0.12], [x * 0.24, 0.14, z * 0.24], [x * 0.27, 0.32, z * 0.27]], 0.016, 0.012, 3, 4), '#33363c', { parent: A });
      glut([[0.36, 0.72, 0.05], [0.56, 0.7, 0.04], [0.1, 0.06, 0.07], [-0.1, -0.08, 0.05]]);
    } else if (st === 2) {
      b.add(ztStumpf(1.14, 1.14, 1.04, 1.04, 0.2), C.d, ztQ(BAU3_QUADER, { parent: M }));
      for (const [x, z, w, d, h] of [[0.36, 0.38, 0.28, 0.2, 0.42], [0.02, 0.4, 0.4, 0.17, 0.2], [-0.36, 0.38, 0.28, 0.2, 0.62], [-0.4, 0.05, 0.17, 0.46, 0.84], [-0.36, -0.36, 0.28, 0.24, 1.28], [0, -0.4, 0.46, 0.17, 1.02], [0.36, -0.36, 0.28, 0.24, 0.78], [0.4, 0.02, 0.17, 0.46, 0.56]]) b.add(ztStumpf(w, d, w * 0.86, d * 0.8, h), C.s, ztQ(BAU3_GLUT, { parent: M, p: [x, 0.16, z] }));
      b.add(tube3([[0, 0, 0], [0.1, 0.05, 0.24], [0.06, 0.08, 0.44], [-0.1, 0.06, 0.58]], 0.085, 0.01, 7, 7), '#2f2a28', { parent: ztLage(M, [-0.5, 0.1, 0.42], [0, 0.6, 0]) });
      b.add(lathe3('ztschale0.3', [[0.1, 0.16], [0.186, 0.2], [0.276, 0.32], [0.3, 0.46], [0.264, 0.46], [0.234, 0.36]], 16), '#2f3036', { parent: ztLage(M, [0.5, 0.34, 0.5], [1.9, 0.7, 0]) });
      glut([[0.1, 0.06, 0.09], [-0.14, -0.08, 0.075], [0.02, -0.18, 0.06], [0.56, 0.78, 0.05]]);
    } else if (st === 3) {
      [[-0.42, -0.42, 0.18, 1.15], [0.42, -0.42, 0.17, 0.8], [-0.44, 0.4, 0.17, 0.5], [0.44, 0.42, 0.16, 0.3], [-0.2, -0.46, 0.12, 0.92], [0.12, -0.47, 0.12, 1.02], [-0.5, -0.06, 0.13, 0.66], [0.52, 0, 0.12, 0.44], [-0.16, 0.5, 0.11, 0.2], [0.16, 0.52, 0.1, 0.26], [-0.62, 0.2, 0.09, 0.3]]
        .forEach(([x, z, r, h], i) => b.add(ztPrisma(6, r, +(r * 0.95).toFixed(3), h, 0.014, 1 + (i % 5), 0.4), ['#4f4440', '#64564e', '#3f3633'][i % 3], ztQ(BAU3_STONE, { parent: M, p: [x, 0, z], r: [0, i, 0], top: '#8f7a6c', topK: 0.8 })));
      // eine Säule liegt quer, in der Mitte steht noch Lava
      b.add(ztPrisma(6, 0.12, 0.115, 0.85, 0.014, 3, 0.3), '#5a4a40', ztQ(BAU3_STONE, { parent: ztLage(M, [0.62, 0.12, 0.62], [1.5, -1.1, 0]) }));
      b.add(ztLavasee(), null, { parent: M, p: [0, 0.2, 0], s: [0.4, 1, 0.4], mat: 'glow' });
      b.add(ztBach([[0.02, 0.2, 0.36, 0.2], [0, 0.14, 0.5, 0.18], [0.02, 0.05, 0.62, 0.24]], 3), null, { parent: M, mat: 'glow' });
      b.add(ztLache(1), null, { parent: M, p: [0.02, 0.035, 0.74], s: [0.24, 1, 0.13], mat: 'glow' });
    } else if (st === 4) {
      [[-0.45, -0.45, 0.19, 1.5, -0.12, 0.1], [0.46, -0.44, 0.18, 1.05, -0.08, -0.2], [-0.47, 0.42, 0.17, 0.62, 0.14, 0.2], [0.46, 0.44, 0.16, 0.4, 0.2, -0.1], [-0.6, -0.1, 0.1, 0.6, 0, 0.3], [0.1, -0.58, 0.1, 0.72, -0.24, 0]].forEach(([x, z, r, h, rx, rz], i) => ztZacken(b, ztLage(M, [x, 0, z], [rx, i, rz]), r, h, O, i & 3));
      ztZacken(b, ztLage(M, [0.7, 0.1, 0.3], [1.45, 0.5, 0]), 0.12, 0.62, O, 2);
      for (const [a, h] of [[0, 0.3], [Math.PI / 2, 0.55], [Math.PI, 0.9], [-Math.PI / 2, 0.7]]) {
        const A = ztDreh(M, a);
        b.add(ztGlutwand(2), null, { parent: A, p: [0, 0.1, 0.3], s: [0.6, h * 0.8, 1], mat: 'glow' });
        for (const [x, q] of [[-0.18, 0.12], [0, -0.1], [0.18, 0.2]]) ztStab(b, A, [x, 0.06, 0.4], [x + q, h, 0.4 + q * 0.5], 0.022, '#2b2c33', { seg: 5, o: {} });
      }
      b.add(lathe3('ztkessel', [[0, 0.1], [0.246, 0.12], [0.39, 0.24], [0.426, 0.38], [0.402, 0.46], [0.443, 0.5], [0.443, 0.55], [0.369, 0.55], [0.344, 0.42]], 14), '#232329', { parent: ztLage(M, [0.32, 0.36, 0.6], [1.75, 0.5, 0]), s: 0.82, shine: 0.35 });
      ztKette(b, M, [-0.62, 0.06, 0.64], [0.02, 0.07, 0.86], -0.01, 0.095, '#565863');
    } else {
      b.add(ztPrisma(8, 0.68, 0.66, 0.13, 0.02), C.d, ztQ(BAU3_STONE, { parent: M }));
      ztRestring(b, M, 8, 0.52, 0.13, 0.24, 1.15, 5, C.s, ztQ(BAU3_GLUT));
      b.add(ztPrisma(8, 0.56, 0.56, 0.07, 0.012), ZT_GOLD, { parent: M, p: [0, 0.13, 0], shine: 0.75 });
      for (const [i, h] of [0.5, 0.9, 1.0, 0.6].entries()) { const [x, z] = ztKreis(8, 0.54, Math.PI / 8)[i + 2]; ztStab(b, M, [x, 0.2, z], [x * 0.98, h, z * 0.98], 0.03, ZT_GOLD, { seg: 5, o: { shine: 0.75 } }); }
      b.add(ztLavasee(), null, { parent: M, p: [0, 0.22, 0], s: [0.4, 1, 0.4], mat: 'glow' });
      // ein Drachenkopf und eine Turmspitze liegen im Schutt
      ztDrachenkopf(b, ztLage(M, [0.3, 0.2, 0.52], [0.25, 0.5, 0.5]), 0.86, ZT_GOLD, '#3a2c1c');
      b.add(ztSchliff('spv', 6, [[0, 0.11], [0.25, 0.1], [0.48, 0.09], [0.84, 0]], O, 23), null, { parent: ztLage(M, [-0.66, 0.1, 0.36], [1.5, 0.9, 0]) });
      for (const [i, a] of [0.4, 1.9, 3.1, 4.4, 5.3].entries()) b.add(rockGeo(i, 0), i % 2 ? '#ffd873' : ZT_GOLD, { parent: M, p: [Math.sin(a) * 0.68, 0.05, Math.cos(a) * 0.68], s: 0.06, r: [i, i, 0], shine: 1 });
    }
    return;
  }
  ztWehen(b, M, [[0.4, 0.5, 0.3, 0.1, 0.22], [-0.52, 0.42, 0.28, 0.09, 0.24], [-0.42, -0.5, 0.3, 0.12, 0.24]]);
  const splitter = (Q) => Q.forEach(([x, y, z, n, a, r, h], i) => ztKristall(b, ztLage(M, [x, y, z], [n, a, 0]), r, h, E, { v: i & 3, tip: 1.8, lod: r < 0.09 ? 1 : 0 }));
  if (st === 1) {
    ztRestring(b, M, 12, 0.45, 0.13, 0.2, 0.8, 2, C.s, ztQ(BAU3_RUND));
    balken([[0.32, 0.26, 0.46, 0.62, 0.5, 0.3], [-0.3, 0.34, 0.34, 0.56, 2.2, 0.5], [-0.52, 0.06, 0.62, 0.46, 0.3, 0]], (i) => mixColor(ZT_HOLZ[i], '#5a6470', 0.22));
    ztPolster(b, M, -0.1, 0.62, -0.4, 0.26, 0.09, 0.12, 1);
    splitter([[0.12, 0.2, 0.12, 1.2, 0.4, 0.1, 0.26], [0.5, 0.05, 0.6, 1.35, 1.9, 0.06, 0.16]]);
  } else if (st === 2) {
    ztRestring(b, M, 12, 0.5, 0.14, 0.24, 1.15, 3, C.s, ztQ(BAU3_FROST));
    ztPolster(b, M, 0.05, 1.0, -0.4, 0.26, 0.09, 0.12, 2);
    splitter([[0.12, 0.26, 0.18, 1.2, 0.4, 0.12, 0.34], [-0.44, 0.06, 0.6, 1.35, 2, 0.08, 0.24], [0.54, 0.05, 0.48, 1.3, 1, 0.07, 0.2], [-0.1, 0.24, -0.08, 0.5, 3, 0.08, 0.22]]);
  } else if (st === 3) {
    b.add(lathe3('ztfr3', [[0.58, 0], [0.57, 0.13], [0.51, 0.2], [0.5, 0.4], [0.42, 0.45]], 16), C.s, ztQ(BAU3_RUNDMARMOR, { parent: M }));
    // abgebrochene Eisschäfte, davor liegt ein ganzes Stück
    [[-0.16, -0.24, 0.24, 1.35, -0.1, 0.06], [0.2, -0.2, 0.2, 0.95, -0.06, -0.12], [-0.24, 0.16, 0.18, 0.75, 0.1, 0.12], [0.2, 0.16, 0.16, 0.62, 0.12, -0.16]].forEach(([x, z, r, h, rx, rz], i) => ztZacken(b, ztLage(M, [x, 0.3, z], [rx, i, rz]), r, h - 0.3, B, i & 3));
    ztZacken(b, ztLage(M, [0.72, 0.16, 0.34], [1.5, -0.6, 0]), 0.2, 0.9, B, 1);
    splitter([[-0.5, 0.06, 0.62, 1.35, 2, 0.1, 0.3], [0.3, 0.05, 0.74, 1.2, 0.4, 0.07, 0.2], [-0.62, 0.02, -0.3, 0.5, 4.2, 0.1, 0.3]]);
  } else if (st === 4) {
    b.add(ztStumpf(1.1, 1.1, 1.0, 1.0, 0.16), C.d, ztQ(BAU3_QUADER, { parent: M }));
    ztRestring(b, M, 4, 0.62, 0.17, 0.3, 0.95, 6, C.s, ztQ(BAU3_QUADER));
    b.add(ztStumpf(0.5, 0.42, 0.44, 0.38, 0.4), '#4c5b74', ztQ(BAU3_QUADER, { parent: ztLage(M, [0.42, 0.16, 0.6], [0.5, 0.5, 0.4]) }));
    [[-0.45, -0.45, 0.2, 1.4, -0.05, 0.05], [0.5, -0.4, 0.17, 1.0, -0.08, -0.12], [-0.55, 0.3, 0.15, 0.8, 0.05, 0.2]].forEach(([x, z, r, h, rx, rz], i) => ztKristall(b, ztLage(M, [x, 0, z], [rx, i, rz]), r, h - r * 1.5, i & 1 ? E : kristallPal3(...ZT_TIEF), { v: i, tip: 1.5, taper: 0.78 }));
    ztZacken(b, ztLage(M, [-0.3, 0.1, 0.72], [1.45, 1.7, 0]), 0.13, 0.6, B, 0);
    splitter([[0.05, 0.24, 0.05, 0.9, 0.4, 0.1, 0.3], [0.66, 0.05, 0.1, 1.3, 1, 0.07, 0.2]]);
  } else {
    b.add(ztPrisma(8, 0.68, 0.66, 0.12, 0.02), C.d, ztQ(BAU3_STONE, { parent: M }));
    ztRestring(b, M, 8, 0.52, 0.13, 0.24, 1.2, 7, C.s, ztQ(BAU3_MARMOR));
    b.add(ztPrisma(8, 0.57, 0.57, 0.06, 0.012), ZT_GOLD, { parent: M, p: [0, 0.12, 0], shine: 0.7 });
    // ein Ecktürmchen ist heruntergefallen, das Banner liegt im Schnee
    ztEistuermchen(b, ztLage(M, [0.62, 0.17, 0.5], [1.5, -0.7, 0]), 0, 0, 0, 0.4, 0.62, 1);
    b.add(ztTuch(0.28, 0.6, 0.1), '#23509e', { parent: ztLage(M, [-0.36, 0.1, 0.5], [-1.38, -0.5, 0]), mat: 'detail' });
    b.add(ztTuch(0.22, 0.52, 0.08), '#2f62b4', { parent: ztLage(M, [-0.36, 0.106, 0.51], [-1.38, -0.5, 0]), mat: 'detail' });
    splitter([[0.1, 0.24, 0.1, 0.9, 0.4, 0.13, 0.4], [-0.56, 0.05, 0.42, 1.3, 2, 0.08, 0.24], [0, 0.2, -0.1, 0.3, 3, 0.1, 0.36]]);
  }
}
// eingeschlagener Turm: Stumpf mit gezackter Bruchkante, innen dunkel, Schutt ringsum, dazu Reste der Art
// C: Steinfarben (neue Turmarten, seit 16.67 in zuhause-turmneu.js)
function ztTurmRuine(b, M, ai, st, k, C = ztStufe(st)) {
  if (ai === 1 || ai === 2) return ztRuine12(b, M, ai, st, k);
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
  b.add(ztStumpf(1.12, 1.12, 1.04, 1.04, 0.2), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tinyBox(0.7, 0.03, 0.7), '#231f1c', { parent: M, p: [0, 0.22, 0], mat: 'detail' });
  // Mauerreste ringsum, verschieden hoch (hinten höher)
  for (const [x, z, w, d, h] of [[0.36, 0.38, 0.28, 0.2, 0.42], [0.02, 0.4, 0.4, 0.17, 0.2], [-0.36, 0.38, 0.28, 0.2, 0.62], [-0.4, 0.05, 0.17, 0.46, 0.84], [-0.36, -0.36, 0.28, 0.24, 1.28], [0.0, -0.4, 0.46, 0.17, 1.02], [0.36, -0.36, 0.28, 0.24, 0.78], [0.4, 0.02, 0.17, 0.46, 0.56]]) b.add(ztStumpf(w, d, +(w * 0.86).toFixed(3), +(d * 0.86).toFixed(3), h), C.s, ztQ(BAU3_QUADER, { parent: M, p: [x, 0.18, z], top: C.d, topK: 0.6 }));
  const L = [];
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39 + k * 0.7;
    const r = 0.5 + (i % 4) * 0.09;
    const sz = 0.1 + (i % 5) * 0.035;
    L.push([Math.cos(a) * r, sz * 0.36, Math.sin(a) * r, +sz.toFixed(3), i * 0.71]);
  }
  ztBrocken(b, M, C, [...L, [0.05, 0.3, 0.05, 0.24, 1.1], [-0.12, 0.28, -0.12, 0.2, 2.3], [0.16, 0.27, -0.1, 0.17, 0.4]]);
  if (!ai) {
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
// --- Ausgang des Landes (seit 16.58) -----------------------------------------------------------------------------------
// Bis 16.57 stand hier der Wegstein aus der Stadt, er reichte der Figur bis zum Knie. Jetzt ist es ein Hoftor, durch das
// man aufrecht hindurchgeht: zwei gemauerte Pfeiler, Rundbogen, Ziegeldach, Laternen und Rosen. Im Bogen hängt ein
// Schleier aus Licht (ztAusgang3, zuhause-turmkraft.js), dort geht es hinaus (zhTick, zuhause.js). Durchgang Nord–Süd.
// b halbe Breite innen, auf Kämpfer (darüber ein Halbkreis), x Mitte der Pfeiler, W Unterkante des Dachs
const ZT_AG = { b: 0.78, auf: 1.44, x: 1.02, W: 2.68, s: '#a1977f', h: '#bdb39b', d: '#776e5b' };
function ztAusgang(b, M) {
  const A = ZT_AG;
  const stein = (p, r) => ztQ(BAU3_STONE, { parent: M, p, r: r || [0, 0, 0] });
  const quader = (p) => ztQ(BAU3_QUADER, { parent: M, p, shade: 0.16 });
  for (const s of [-1, 1]) {
    const x = s * A.x;
    b.add(ztStumpf(0.62, 0.72, 0.57, 0.67, 0.3), A.d, quader([x, 0, 0]));
    b.add(ztStumpf(0.48, 0.54, 0.46, 0.52, A.W), A.s, quader([x, 0, 0]));
    b.add(ztKante(0.56, 0.1, 0.62), A.h, stein([x, A.auf - 0.02, 0]));
    // Ecksteine, abwechselnd breit und schmal
    for (const c of [-1, 1]) for (let j = 0; j < 6; j++) {
      const w = j % 2 ? 0.085 : 0.135;
      b.add(tinyBox(w, 0.17, 0.03), A.h, { parent: M, p: [x + c * (0.243 - w / 2 - j * 0.0016), 0.44 + j * 0.34, 0.266 - j * 0.0014], mat: 'detail' });
    }
    // Laterne an einem Eisenarm
    ztStab(b, M, [x, 1.98, 0.22], [x, 1.98, 0.64], 0.022, ZT_EISEN, { kant: true, o: { mat: 'detail' } });
    ztStab(b, M, [x, 1.76, 0.25], [x, 1.97, 0.46], 0.017, ZT_EISEN, { kant: true, o: { mat: 'detail' } });
    b.add(tinyBox(0.02, 0.09, 0.02), ZT_EISEN, { parent: M, p: [x, 1.93, 0.58], mat: 'detail' });
    b.add(ztStumpf(0.26, 0.26, 0.05, 0.05, 0.11), ZT_EISEN, { parent: M, p: [x, 1.8, 0.58] });
    b.add(ztStumpf(0.17, 0.17, 0.22, 0.22, 0.34), '#ffd27a', { parent: M, p: [x, 1.46, 0.58], mat: 'glow' });
    b.add(ztFlamme(0.2, 0.05), '#fff6d8', { parent: M, p: [x, 1.5, 0.675], mat: 'glow' });
    for (const [ex, ez] of ztEcken(0.1)) b.add(tinyBox(0.022, 0.35, 0.022), ZT_EISEN, { parent: M, p: [x + ex, 1.63, 0.58 + ez], mat: 'detail' });
    b.add(ztKante(0.23, 0.04, 0.23), ZT_EISEN, { parent: M, p: [x, 1.45, 0.58] });
    // Wand neben dem Bogen, ihre Unterkante liegt in den Keilsteinen
    b.add(ztKante(0.46, 0.17, 0.4), A.s, ztQ(BAU3_QUADER, { parent: M, p: [s * 0.59, A.auf + 0.835, 0] }));
    b.add(ztKante(0.2, 0.26, 0.4), A.s, ztQ(BAU3_QUADER, { parent: M, p: [s * 0.72, A.auf + 0.66, 0] }));
  }
  b.add(ztKante(1.62, +(A.W - A.auf - 0.87).toFixed(3), 0.4), A.s, ztQ(BAU3_QUADER, { parent: M, p: [0, (A.auf + 0.87 + A.W) / 2, 0] }));
  ztBogen(11, A.b + 0.1, A.b + 0.1).forEach(([x, y, a], i) => {
    const m = i === 5;
    b.add(ztKante(m ? 0.28 : 0.258, m ? 0.3 : 0.2, m ? 0.56 : 0.48), m || i % 2 ? A.h : A.s, stein([x, A.auf + y + (m ? 0.05 : 0), 0], [0, 0, a - Math.PI / 2]));
  });
  b.add(ztRaute(0.085, 0.13, 0.05), '#9fd8ff', { parent: M, p: [0, A.auf + 0.93, 0.278], mat: 'glow' });
  // Gesims, Balken und Ziegeldach: vorn nur wenig über der Wand, sonst verdeckte die Traufe den Kopf im Durchgang
  b.add(ztKante(2.62, 0.09, 0.66), A.h, stein([0, A.W + 0.02, 0]));
  b.add(ztKante(2.96, 0.09, 0.84), ZT_DUNKEL, ztQ(BAU3_HOLZ, { parent: M, p: [0, A.W + 0.1, 0] }));
  b.add(ztStumpf(3.12, 1.1, 3.04, 1.02, 0.06), '#7d3626', bauRoof3({ parent: M, p: [0, A.W + 0.14, 0] }));
  b.add(ztStumpf(3.04, 1.02, 2.5, 0.14, 0.48), ZT_ZIEGEL, bauRoof3({ parent: M, p: [0, A.W + 0.19, 0] }));
  b.add(ztKante(2.52, 0.09, 0.18), '#7d3626', { parent: M, p: [0, A.W + 0.69, 0] });
  for (const s of [-1, 1]) b.add(ztStumpf(0.16, 0.24, 0.09, 0.12, 0.17), '#7d3626', { parent: M, p: [s * 1.24, A.W + 0.64, 0] });
  // Schwelle und Trittplatten davor und dahinter
  for (let i = 0; i < 6; i++) b.add(ztKante(0.5, 0.05, 0.4), i % 2 ? A.h : A.s, stein([((i % 3) - 1) * 0.515, 0.002, i < 3 ? -0.21 : 0.21]));
  for (const [x, z, w, d, r, k] of [[-0.36, 0.68, 0.6, 0.42, 0.06, 0], [0.34, 0.7, 0.62, 0.4, -0.08, 1], [-0.3, -0.68, 0.64, 0.42, -0.05, 1], [0.38, -0.7, 0.56, 0.4, 0.07, 0]]) b.add(ztKante(w, 0.05, d), k ? A.h : A.s, { parent: M, p: [x, 0.002, z], r: [0, r, 0], mat: 'detail' });
  // Rosen: links den Pfeiler hinauf und ein Stück über den Bogen, rechts nur am Fuß
  const ranke = [];
  for (let k = 0; k < 9; k++) ranke.push([-A.x - 0.04 + 0.13 * Math.sin(k * 1.9), 0.14 + k * 0.235]);
  for (let k = 0; k < 4; k++) ranke.push([Math.cos(2.5 - k * 0.2) * 0.97, A.auf + Math.sin(2.5 - k * 0.2) * 0.97]);
  for (let k = 0; k < 4; k++) ranke.push([A.x + 0.05 + 0.12 * Math.sin(k * 2.3 + 1), 0.13 + k * 0.17]);
  ranke.forEach(([x, y], k) => {
    const z = y < 0.32 ? 0.37 : 0.3;
    for (let i = 0; i < 5; i++) {
      const a = k * 1.3 + i * 1.257;
      b.add(ztRaute(0.055, 0.09, 0.025), ['#3f7a30', '#4f8f3a', '#356a28'][(k + i) % 3], { parent: M, p: [x + Math.cos(a) * 0.085, y + Math.sin(a) * 0.085, z + 0.008 * (i % 3)], r: [-0.4, 0, a - Math.PI / 2], mat: 'detail' });
    }
    if (k % 2 === 0) b.add(sphere3(1, 6, 4), k % 4 ? '#f06a8a' : '#d8283a', { parent: M, p: [x + 0.02, y + 0.02, z + 0.045], s: [0.058, 0.055, 0.045], mat: 'detail' });
  });
}
if (typeof PROP3 !== 'undefined') {
  const wo = (pr) => ((pr && pr.x) / TILE) | 0;
  PROP3.zhausgang = function (b, M) { ztAusgang(b, M || new THREE.Matrix4()); };
  PROP3.zhmauer = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const va = (pr && pr.va) | 0; // Spielart der Kachel (seit 16.62, fwSpielart)
    const MM = M || new THREE.Matrix4();
    if (R.kap) ztSchutt(b, MM, R.st, R.mask, wo(pr) % 7);
    else if (R.st === 1) ztPalisade(b, MM, R.mask, R.dmg, R.pf, va & 7);
    else ztSteinmauer(b, MM, R.mask, R.st, R.dmg, R.pf, va & 7);
    fwMauer(b, MM, R, va);
  };
  PROP3.zhtor = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    const A = R.quer ? MM : ztDreh(MM, Math.PI / 2);
    (R.gross ? ztTorhaus : ztTor)(b, A, R.st, R.kap, R.dmg, wo(pr) % 7);
    fwTor(b, A, R, (pr && pr.va) | 0);
  };
  PROP3.zhturm = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    if (R.ai === 3) ztWasser(b, MM, R.st, R.dmg, R.kap, wo(pr) % 7);
    else if (R.ai > 3) tnTurm3(b, MM, R, wo(pr) % 7);
    else if (R.kap) ztTurmRuine(b, MM, R.ai, R.st, wo(pr) % 7);
    else [ztPfeilturm, ztFrostturm, ztFeuerturm][R.ai](b, MM, R.st, R.dmg);
    fwTurm(b, MM, R, (pr && pr.va) | 0);
  };
}

// --- Schatten am Boden (seit 16.54) ------------------------------------------------------------------------------------
// Formen für das Schattenbild des Blocks (shadeCasters3, drei-kern.js): Kästen und Spitzen zwischen zwei Höhen, dazu der
// dunkle Saum am Fuß. Wird umgebaut, malt ztSchattenTick die betroffenen Blöcke in kleinen Schritten neu – nur das
// Schattenbild, nicht den ganzen Boden. „Niedrig“ hat keine Schattenbilder.
const ztViereck = (x, z, a, c = a) => [[x - a, z - c], [x + a, z - c], [x + a, z + c], [x - a, z + c]];
const ztVieleck = (x, z, r, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, z + Math.sin((i / n) * Math.PI * 2) * r]);
const ztHoch = (pts, h) => pts.map(([x, z]) => [x + SUN_DX * h, z + SUN_DZ * h]);
// Schatten von Frost- und Feuerturm je Form (seit 16.70): Schaft, Krone und was oben herausragt. T: Werkzeuge aus ztWirft3
function ztWirft12(ai, st, x, z, T) {
  const { wurf, spitze, stab, saum, V4, P2 } = T;
  const H = ZT_PH[ai][st];
  const rund = (r, n = 10) => ztVieleck(x, z, r, n);
  // Spitze an einem Ort des Modells: Halbmesser, Fuß, Höhe
  const dorn = (px, pz, r, h0, h1) => { const [ox, oz] = P2(px, pz); spitze(ztVieleck(x + ox, z + oz, r, 6), x + ox, z + oz, h0, h1); };
  const kreis = (n, r, a0, f) => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2; if (Math.abs(a - Math.PI / 2) > 0.6) f(Math.sin(a), Math.cos(a), i); } };
  const ecken = (r, f) => { for (const [sx, sz] of ztEcken(r)) f(sx, sz); };
  if (ai === 1) {
    const [W, F, K] = [[0.45, 0.45, 0.5, 0.5, 0.5], [0.5, 0.52, 0.62, 0.66, 0.66], [0.58, 0.62, 0.6, 0.68, 0.7]].map((L) => L[st - 1]);
    wurf(rund(W), 0, H);
    saum(rund(F));
    wurf(rund(K), H - 0.26, H + (st < 3 ? 0.36 : 0.16));
    if (st === 3) kreis(9, 0.72, 0, (sx, sz) => dorn(sx * 0.72, sz * 0.72, 0.09, H, H + 0.6));
    else if (st === 4) {
      // die Welle im Westen und Norden
      wurf(V4(-0.56, -0.1, 0.16, 0.4), H, H + 1.05);
      wurf(V4(-0.1, -0.58, 0.4, 0.14), H, H + 0.7);
    } else if (st === 5) ecken(0.5, (px, pz) => {
      const [h, s] = pz > 0 ? [0.6, 0.62] : [0.92, 0.86];
      const [ox, oz] = P2(px, pz);
      wurf(ztVieleck(x + ox, z + oz, 0.15, 8), H - 0.6, H - 0.36 + h);
      dorn(px, pz, 0.165, H - 0.36 + h, H - 0.26 + h + s);
    });
    const KL = ZT_KRISTALL[st];
    const y = H + 0.42 + KL;
    const r = 0.8 + st * 0.05;
    T.huelle([...ztHoch(rund(0.3 * r), y - KL), ...ztHoch(rund(0.2 * r), y + KL * 0.4), ...ztHoch([[x, z]], y + KL * 1.15)]);
    return;
  }
  const W = [0.46, 0.46, 0.54, 0.56, 0.5][st - 1];
  wurf(st === 1 ? rund(W) : st === 5 ? rund(W, 8) : ztViereck(x, z, W), 0, H);
  saum(st === 1 ? rund(0.52) : st === 5 ? rund(0.66, 8) : ztViereck(x, z, st === 2 ? 0.56 : 0.6));
  if (st === 2) wurf(ztViereck(x, z, 0.6), H - 0.28, H + 0.08);
  else wurf(rund([0.6, 0, 0.7, 0.7, 0.72][st - 1], st === 1 ? 10 : 8), H - 0.28, H + [0.3, 0, 0.08, 0.08, 0.26][st - 1]);
  if (st === 2) ecken(1, (sx, sz) => { stab(...P2(sx * 0.56, sz * 0.56), H + 0.1, ...P2(sx * 0.58, sz * 0.58), H + 0.5, 0.08); stab(...P2(sx * 0.58, sz * 0.58), H + 0.5, ...P2(sx * 0.42, sz * 0.42), H + 0.8, 0.05); });
  else if (st === 3) for (const s of [0, 2, 3]) for (const q of [-1, 1]) {
    const [ax, az] = zuUm(q * 0.36, 0.72, s);
    stab(...P2(ax, az), H + 0.05, ...P2(ax * 0.98, az * 0.98), H + 0.78, 0.07);
  } else if (st === 4) for (const [a, h, r] of [[Math.PI / 4, 0.92, 0.12], [Math.PI * 0.75, 1.05, 0.12], [Math.PI, 0.6, 0.08], [Math.PI * 1.25, 1.12, 0.12], [Math.PI * 1.5, 0.6, 0.08], [Math.PI * 1.75, 0.98, 0.12], [0, 0.5, 0.08]]) dorn(Math.sin(a) * 0.72, Math.cos(a) * 0.72, r, H, H + h);
  else if (st === 5) ecken(0.49, (px, pz) => { dorn(px, pz, 0.12, H, H + (pz > 0 ? 1.0 : 1.28)); stab(...P2(px * 0.8, pz * 0.8), H - 0.4, ...P2(px * 1.75, pz * 1.75), H - 0.26, 0.11); });
  if (st < 5) wurf(rund(ZT_SCHALE[st]), H, H + 0.54);
}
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
    if (R.gross) {
      // Torhaus (seit 16.58): zwei Türme und der Sturz dazwischen; unter dem Bogen fällt Licht durch
      const V = (a, r, t) => (R.quer ? ztViereck(x + a, z, r, t) : ztViereck(x, z - a, t, r));
      for (const s of [-1, 1]) {
        const F = V(s * ZT_TH.x, 0.33, 0.52);
        if (R.kap) wurf(F, 0, 0.42, 0.36);
        else {
          wurf(F, 0, R.st === 1 ? 2.4 : ZT_TH.H + 0.1);
          if (R.st === 2 || R.st >= 5) spitze(F, x + (R.quer ? s * ZT_TH.x : 0), z - (R.quer ? 0 : s * ZT_TH.x), ZT_TH.H, ZT_TH.H + 0.72);
        }
        saum(V(s * ZT_TH.x, 0.38, 0.57));
      }
      if (!R.kap) {
        wurf(V(0, 0.92, c + 0.04), 2.24, ZT_TH.W + 0.3);
        if (R.st === 1) wurf(V(0, 0.94, 0.5), 2.76, 3.2);
      }
      return undefined;
    }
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
  // gedreht (seit 16.66): Ort im Modell → Welt, halbe Breite und Tiefe tauschen bei jeder ungeraden Vierteldrehung
  const rq = Math.round((pr.rot || 0) / (Math.PI / 2)) & 3;
  const V4 = (px, pz, a, c = a) => { const [ox, oz] = zuUm(px, pz, rq); return ztViereck(x + ox, z + oz, rq & 1 ? c : a, rq & 1 ? a : c); };
  const P2 = (px, pz) => zuUm(px, pz, rq);
  if (ai === 3) {
    if (R.kap) return saum(ztViereck(x, z, 0.4));
    if (st === 1) {
      wurf(ztVieleck(x, z - 0.03, 0.3), 0, 0.82);
      stab(...P2(-0.35, -0.35), 0, ...P2(-0.35, -0.35), 1.6, 0.05);
      return saum(ztViereck(x, z, 0.43));
    }
    if (st === 2) {
      wurf(V4(0, 0.13, 0.46, 0.33), 0, 0.46);
      stab(...P2(0, -0.36), 0, ...P2(0, -0.36), 1.12, 0.09);
      return saum(V4(0, 0.13, 0.48, 0.36));
    }
    wurf(ztVieleck(x, z, 0.53), 0, 0.45);
    wurf(ztVieleck(x, z, 0.29), 0.78, 1.0);
    stab(0, 0, 0.4, 0, 0, 1.18, 0.08);
    return saum(ztVieleck(x, z, 0.56));
  }
  if (R.kap) {
    const V = ztViereck(x, z, 0.52);
    wurf(V, 0, 0.42);
    if (ai || st > 1) wurf(V4(-0.2, -0.32, 0.3, 0.14), 0, 1.16);
    return saum(V);
  }
  if (ai > 3) return tnWirft3(ai, st, x, z, rq, { wurf, spitze, stab, saum, out });
  if (ai) return ztWirft12(ai, st, x, z, { wurf, spitze, stab, saum, V4, P2, huelle: (pts) => shdBox3(out, pts, 0, K) });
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
  const fuss = st === 2 ? ztVieleck(x, z, 0.5) : ztViereck(x, z, 0.5);
  wurf(st === 2 ? ztVieleck(x, z, 0.46) : ztViereck(x, z, 0.46), 0, H);
  saum(fuss);
  wurf(st === 2 ? ztVieleck(x, z, 0.62) : ztViereck(x, z, 0.65), H - 0.28, H + 0.42);
  // Erker mit Spitzdach
  const E = st === 3 ? [[0.5, -0.5]] : st === 4 ? [[-0.52, -0.52], [0.52, -0.52]] : st === 5 ? ztEcken(0.53) : [];
  for (const [ax, az] of E) {
    const [ex, ez] = P2(ax, az);
    wurf(ztVieleck(x + ex, z + ez, 0.2, 8), H - 0.3, H + 0.64);
    spitze(ztVieleck(x + ex, z + ez, 0.27, 8), x + ex, z + ez, H + 0.63, H + 1.45);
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
    if (pr.type === 'zhtorh' || pr.type === 'zhtorv') continue;
    const x = pr.x * U3;
    const z = pr.y * U3 - 0.25;
    // das Torhaus (seit 16.58) ist drei Felder breit und höher
    const g = pr.type === 'zhtor' ? 1.4 : 0;
    for (const dx of [0.8 + g, -2 - g]) for (const dz of [0.8 + g, -2.9 - g]) ZT_SNEU.add(Math.floor((x + dx) / CHUNK3) + ':' + Math.floor((z + dz) / CHUNK3));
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
function ztWirftAusgang3(out, x, z) {
  const A = ZT_AG;
  const K = 0.42;
  for (const s of [-1, 1]) {
    shdBox3(out, ztViereck(x + s * A.x, z, 0.23, 0.26), A.W, K);
    shdBox3(out, ztViereck(x + s * A.x, z, 0.3, 0.35), 0, 0.32, 0.06);
  }
  shdBox3(out, ztHoch(ztViereck(x, z, 0.82, 0.2), A.auf + 0.86), A.W - A.auf - 0.86, K);
  shdBox3(out, [...ztHoch(ztViereck(x, z, 1.54, 0.54), A.W + 0.17), ...ztHoch(ztViereck(x, z, 1.27, 0.08), A.W + 0.7)], 0, K);
}
if (typeof shadeCasters3 === 'function' && typeof shdBox3 === 'function') {
  const _ztWerfer = shadeCasters3;
  // eslint-disable-next-line no-global-assign
  shadeCasters3 = function (x0, y0, x1, y1) {
    const out = _ztWerfer(x0, y0, x1, y1);
    const w = game.world;
    if (w && w.zg) {
      for (const g of w.zg) {
        const pr = g && g.props.find((q) => q.type === 'zhausgang');
        if (!pr) continue;
        const x = pr.x * U3;
        const z = pr.y * U3 - 0.25;
        if (x > x0 - 1.6 && x < x1 + 1.6 && z > y0 - 1.6 && z < y1 + 1.6) ztWirftAusgang3(out, x, z);
      }
    }
    if (w && w.zuProps) {
      for (const L of w.zuProps) {
        if (!L) continue;
        for (const pr of L) {
          const x = pr.x * U3;
          const z = pr.y * U3 - 0.25;
          if (x < x0 - 1.6 || x > x1 + 1.6 || z < y0 - 1.6 || z > y1 + 1.6 || pr.type === 'zhtruemmer' || pr.type === 'zhtorh' || pr.type === 'zhtorv') continue;
          ztWirft3(out, pr, x, z);
        }
      }
    }
    return out;
  };
  if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhtruemmer = [0.2, 0.42, 0.28];
  if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: ztSchattenTick });
}
