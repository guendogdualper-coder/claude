'use strict';
// =====================================================================
// Zuhause, Teil 18: Gerüst und Bauhof (seit 16.63)
//
//   zhgeruest  Gerüst an einer Baustelle, roof 'Breite,Tiefe,Höhe,Tür,Baustoff,Seite' (Tür: Lücke für die Haustür, −1 keine;
//              Baustoff: BH_STOFF; Seite: 1 Kran links, −1 rechts). Zwei Reihen Stangen mit einer Bühne, auf der gearbeitet wird.
//   zhbau      ein Arbeitsplatz davor, roof 'Art,Baustoff': saege, mauer, rahmen, amboss, holz, moertel, tisch, stein
// Der Bauhof sucht sich freie Kacheln vor der Baustelle (bhBauhof, Hülle um zgZiel); wird dort etwas gebaut, rückt er weiter.
// Wer daran arbeitet, steht in zuhause-bauleute.js. Kran, Seil, Eimer und alles, was sich bewegt, ebenfalls dort.
// =====================================================================

// Baustoff je Ziel: 0 Holz, 1 Feldstein, 2 Backstein, 3 Eisen, 4 Marmor und Gold, 5 Seelenstein
const BH_STOFF = [
  { f: ['#c39a62', '#b0854e', '#d4ad76'], fuge: '#7a5634' },
  { f: ['#aaa496', '#938d80', '#bfb9aa', '#9d968a'], fuge: '#d8d0bc' },
  { f: ['#b4553c', '#a0462f', '#c4654a', '#983f2c'], fuge: '#dccfb8' },
  { f: ['#7f8894', '#69717d', '#98a2ae'], fuge: '#3f444c' },
  { f: ['#ece6d8', '#ddd5c2', '#f6f1e6'], fuge: '#e2b84a' },
  { f: ['#8a70c8', '#7258b0', '#a48ae0'], fuge: '#d8c4ff' }
];
const BHF = {
  mb: [0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5], t: [0, 0, 1, 1, 3, 4], gm: [0, 0, 1, 1, 3, 4], hf: [0, 0, 0, 0, 1, 1], ms: [0, 0, 1, 1, 1, 4, 3, 3, 5],
  // Platzbedarf der Arbeitsplätze in Kacheln
  mass: { saege: [2, 1], mauer: [2, 1], rahmen: [2, 1], amboss: [2, 1], holz: [2, 1], moertel: [1, 1], tisch: [1, 1], stein: [1, 1] }
};
const bhStoff = (J) => { const L = BHF[J.a] || BHF.t; return L[Math.max(0, Math.min(L.length - 1, J.a === 'gm' && typeof zwForm === 'function' ? zwForm(J.z) : J.a === 'hf' && typeof hoForm === 'function' ? hoForm(J.z) : J.a === 't' ? zuFormBei(J.z) : J.z | 0))]; };
const bhWerk = (st) => (st === 0 ? 'rahmen' : st === 3 ? 'amboss' : 'mauer');

// Wo gearbeitet wird (vom Ursprung des Stücks): Sägeschnitt, Nagel, Werkstück, Mörtelkübel, Mitte der Mörtelwanne
const BH_ORT = { saege: [0.17, 0.323, 0.12], rahmen: [0.24, 0.34, 0], amboss: [-0.02, 0.34, 0.2], kuebel: [-0.6, 0.18, -0.12], wanne: [-0.06, 0.12, 0.14] };

// Der Sägebock steht schräg, damit man die Säge von der Seite sieht: um BH_SAEGE gedreht um den Schnitt
const BH_SAEGE = 1.12;
const bhSaegeOrt = (x, z) => { const c = Math.cos(BH_SAEGE); const s = Math.sin(BH_SAEGE); const [dx, dz] = [x - 0.17, z - 0.12]; return [0.24 + dx * c + dz * s, 0.06 + dz * c - dx * s]; };

// === 3D: Holz, Seil, Steine ================================================================================================
const BH_HOLZ = ['#b88f5a', '#a87f4c', '#c49c66', '#9c7444'];
const BH_BRETT = ['#d6b17c', '#c79d66', '#e0be8c', '#bb9058', '#cfa870'];
const bhZ = (n) => bzZufall(n * 1.7 + 3);
// Rundholz mit heller Schnittfläche an den Enden (kopf: 0 keine, 1 am zweiten, 2 an beiden)
function bhStange(b, M, a, c, r, v = 0, kopf = 1) {
  const f = BH_HOLZ[v & 3];
  zwStab(b, M, a, c, r, f);
  const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
  const enden = kopf === 2 ? [[a, -1], [c, 1]] : kopf ? [[c, 1]] : [];
  for (const [p, s] of enden) b.add(cyl3(r * 0.88, r * 0.88, 0.02, 6), '#ecd6aa', { parent: M, m: new THREE.Matrix4().compose(new THREE.Vector3(p[0] + d.x * 0.004 * s, p[1] + d.y * 0.004 * s, p[2] + d.z * 0.004 * s), q, new THREE.Vector3(1, 1, 1)), mat: 'detail' });
}
// Seilbund: zwei gekreuzte Wicklungen und ein Ende, das herunterhängt
function bhBund(b, M, x, y, z, r, v = 0) {
  for (const w of [0.55, -0.55]) b.add(torus3(+(r * 1.4).toFixed(3), 0.018, Math.PI * 2, 3, 7), w > 0 ? '#f2e6c2' : '#d9c693', { parent: M, p: [x, y, z], r: [Math.PI / 2 + w, 0, w * 0.7], mat: 'detail' });
  if (v % 2) zwStab(b, M, [x + r * 1.1, y - 0.01, z + r * 0.9], [x + r * 1.5, y - 0.12 - 0.04 * bhZ(v), z + r * 1.1], 0.009, '#d3c08e', { mat: 'detail' });
}
// Brett: Lage, Länge, Breite, Drehung um y; v Farbe
const bhBrett = (b, M, x, y, z, l, t, v, r = 0, rz = 0) => b.add(gmQ(+l.toFixed(2), 0.034, +t.toFixed(3)), BH_BRETT[v % 5], ztQ(BAU3_BALKEN, { parent: M, p: [x, y, z], r: [0, r, rz] }));
// Steine eines Baustoffs: Würfel mit leicht verschobenen Ecken (v 0–3)
const bhQuader = (v) => geo3('bhquader' + v, () => {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const k = (P.getX(i) > 0 ? 1 : 0) + (P.getY(i) > 0 ? 2 : 0) + (P.getZ(i) > 0 ? 4 : 0);
    P.setXYZ(i, P.getX(i) * (0.9 + 0.12 * bhZ(k * 3 + v * 11)), P.getY(i) * (0.9 + 0.14 * bhZ(k * 5 + v * 7)), P.getZ(i) * (0.9 + 0.12 * bhZ(k * 7 + v * 5)));
  }
  g.computeVertexNormals();
  return g;
});
const BH_STEIN = [[0.3, 0.1, 0.12], [0.26, 0.135, 0.21], [0.2, 0.09, 0.15], [0.3, 0.07, 0.11], [0.28, 0.14, 0.2], [0.24, 0.13, 0.19]];
function bhBlock(b, M, st, x, y, z, v, g = 1, r = 0) {
  const S = BH_STOFF[st];
  const [w, h, t] = BH_STEIN[st];
  const glatt = st === 2 || st === 3;
  const o = { parent: M, p: [x, y + (h * g) / 2, z], r: [0, r, 0], s: [w * g, h * g, t * g] };
  b.add(glatt ? gmQ(1, 1, 1) : bhQuader(v & 3), S.f[v % S.f.length], st === 3 ? Object.assign(o, { shine: 0.8 }) : st === 1 || st === 4 ? ztQ(BAU3_STATUE, o) : o);
  if (st === 5) b.add(gmQ(1, 1, 1), '#c8a6ff', { parent: M, p: [x, y + (h * g) / 2, z + (t * g) / 2], r: [0, r, 0.6], s: [w * g * 0.34, 0.016, 0.02], mat: 'glow' });
  if (st === 4) b.add(gmQ(1, 1, 1), '#e2b84a', { parent: M, p: [x, y + h * g * 0.93, z + (t * g) / 2 - 0.004], r: [0, r, 0], s: [w * g * 0.8, 0.018, 0.02], mat: 'detail', shine: 1 });
}
// kleiner Stapel Baustoff (Bühne, Palette)
function bhStapel(b, M, st, x, y, z, g = 1) {
  const [w, h] = BH_STEIN[st];
  if (st === 0) { for (let i = 0; i < 4; i++) bhBrett(b, M, x + 0.03 * (i % 2), y + 0.02 + i * 0.036, z + 0.02 * (i - 1.5), 0.62 * g, 0.12, i, 0.08 * (i % 2 ? 1 : -1)); return; }
  for (const [i, dx, e] of [[0, -0.52, 0], [1, 0.52, 0], [2, 0.02, 1]]) bhBlock(b, M, st, x + dx * w * g, y + e * h * g, z + 0.01 * (i - 1), i + st, g, 0.12 * (i - 1));
}
function bhEimer(b, M, x, y, z, g = 1, inhalt) {
  b.add(cyl3(0.1, 0.074, 0.15, 9), '#8b95a1', { parent: M, p: [x, y + 0.075 * g, z], s: g, shine: 0.6 });
  b.add(torus3(0.1, 0.012, Math.PI * 2, 3, 9), '#b9c3ce', { parent: M, p: [x, y + 0.15 * g, z], r: [Math.PI / 2, 0, 0], s: g, mat: 'detail', shine: 1 });
  b.add(cyl3(0.09, 0.09, 0.012, 9), inhalt || '#3d434c', { parent: M, p: [x, y + 0.142 * g, z], s: g, mat: 'detail' });
  b.add(torus3(0.095, 0.009, Math.PI, 3, 8), '#6d7682', { parent: M, p: [x, y + 0.15 * g, z], r: [0, 0.6, 0], s: g, mat: 'detail' });
}
// Späne und Splitter am Boden
function bhSpaene(b, M, x, z, n, R, F, v) {
  for (let i = 0; i < n; i++) {
    const a = bhZ(i * 3.1 + v) * 6.283;
    const r = R * Math.sqrt(bhZ(i * 5.7 + v * 3));
    b.add(gmQ(0.075, 0.012, 0.022), F[i % F.length], { parent: M, p: [x + Math.cos(a) * r, 0.012 + 0.006 * (i % 3), z + Math.sin(a) * r * 0.7], r: [0.2 * (i % 2), a * 2.3, 0.15], mat: 'grass' });
  }
}
// flacher Haufen (Sägemehl, Sand): unregelmäßiger Kegel
const bhHaufenGeo = (v) => geo3('bhhaufen' + v, () => bzFlaeche(11, 3, (u, w) => { const a = u * 6.283; const r = w * (0.86 + 0.28 * bhZ(Math.round(u * 11) % 11 + v * 13)); return [Math.cos(a) * r, 0.3 * (1 - w) ** 1.4, Math.sin(a) * r]; }, { zu: true, kante: 0.3, ton: 0.06 }));

// === 3D: das Gerüst (Ursprung Mitte der Vorderkante, nach hinten −z) =======================================================
// Maße, die auch die Bauleute brauchen: halbe Breite, innere und äußere Reihe, Höhe der Bühnen, Kran
function bhMass(w, h, hoch, d, st, sp) {
  const eng = w < 1.6;
  const zi = eng ? 0.08 : w > 3.5 ? 0.44 : 0.2;
  const da = d >= 0 ? -w / 2 + d : null;
  const rand = eng ? 0.64 : w / 2 + 0.06;
  // X: äußere Pfosten links und rechts; neben der Haustür ist die Bühne mindestens 1,15 breit
  const X = da == null ? [-rand, rand] : [Math.min(-rand, da - 1.45), Math.max(rand, da + 3.45)];
  const V = da == null ? [X] : [[X[0], da - 0.3], [da + 2.3, X[1]]];
  const q = sp < 0 ? -1 : 1;
  const kp = q > 0 ? X[0] : X[1];
  const y1 = eng ? hoch * 0.46 : Math.min(1.04, hoch * 0.45);
  // der obere Riegel liegt so hoch, dass er von der Spielkamera aus nie vor den Gesichtern auf der Bühne liegt
  const y2 = hoch < 2 ? hoch * 0.93 : Math.max(hoch * 0.96, y1 + 1.44);
  const ho = Math.max(hoch, y2 + 0.02);
  return { eng, X, zi, za: zi + 0.52, y1, y2, ho, da, V, sp: q, kp, lp: q > 0 ? X[1] : X[0], kx: kp - q * 0.42, ky: ho + 0.42 };
}
const bhLaterne = (G) => [G.kp - G.sp * 0.2, Math.min(1.5, G.y1 + 0.34), G.za + 0.12];
// vorn: nur die Vorderseite (2D-Ansicht)
function bhGeruest3(b, M, w, h, hoch, d, st = 0, sp = 1, vorn = false) {
  const G = bhMass(w, h, hoch, d, st, sp);
  const { eng, X, zi, za, y1, y2, da, V } = G;
  const fein = opts.graphics !== 'niedrig';
  const z0 = -h - 0.04;
  // --- Pfosten: außen und innen, die Haustür bleibt frei
  const F = [];
  for (const [a, c] of V) {
    const n = Math.max(1, Math.round((c - a) / 1.75));
    for (let k = 0; k <= n; k++) F.push(a + ((c - a) * k) / n);
  }
  F.forEach((x, k) => {
    const oben = G.ho + (k % 3 === 0 ? 0.3 : k % 3 === 1 ? 0.12 : 0.22) * (eng ? 0.7 : 1);
    const nei = 0.012 * (k % 2 ? 1 : -1);
    bhStange(b, M, [x, 0.03, za], [x + nei, oben, za], 0.044, k);
    bhStange(b, M, [x, 0, zi], [x - nei, y1 + 0.1 + (eng ? 0 : 0.05 * (k % 2)), zi], 0.036, k + 1);
    b.add(gmQ(0.18, 0.05, 0.16), k % 2 ? '#8d8779' : '#9e978a', { parent: M, p: [x, 0.025, za], r: [0, 0.3 * k, 0] });
    // Querriegel tragen die Bühne
    bhStange(b, M, [x, y1 - 0.02, zi - 0.13], [x, y1 - 0.02, za + 0.15], 0.032, k + 2, 2);
    if (fein) bhBund(b, M, x, y1 - 0.055, za, 0.046, k);
    bhStange(b, M, [x, y2, za + 0.12], [x, y2, zi - (eng ? 0.1 : 0.16)], 0.028, k + 3, 2);
    if (fein) bhBund(b, M, x, y2 - 0.03, za, 0.044, k + 1);
  });
  // --- Längsriegel, Bühne aus einzelnen Brettern, Geländer, Streben
  V.forEach(([a, c], q) => {
    const l = c - a;
    const m = (a + c) / 2;
    for (const z of [zi, za]) bhStange(b, M, [a - 0.16, y1 - 0.075, z + 0.046], [c + 0.16, y1 - 0.075, z + 0.046], 0.034, q + (z > 0.3 ? 1 : 0), 2);
    for (let k = 0; k < 4; k++) {
      const z = zi - 0.02 + k * 0.152;
      const lang = l + 0.16 + 0.16 * bhZ(k + q * 5);
      if (l < 2.4) bhBrett(b, M, m + 0.05 * (bhZ(k * 3 + q) - 0.5), y1 + 0.03, z, lang, 0.138, k + q * 2, 0.008 * (k - 1.5));
      else {
        // lange Bühnen sind gestoßen: zwei Bretter, das eine liegt am Stoß auf dem anderen
        const s = m + (bhZ(k * 7 + q) - 0.5) * l * 0.4;
        const l1 = s - (m - lang / 2) + 0.1;
        const l2 = m + lang / 2 - s + 0.1;
        bhBrett(b, M, m - lang / 2 + l1 / 2, y1 + 0.03, z, l1, 0.138, k + q * 2, 0.004);
        bhBrett(b, M, m + lang / 2 - l2 / 2, y1 + 0.052, z, l2, 0.134, k + q * 2 + 2, -0.004, -0.012);
      }
    }
    // Geländer: eine Stange in Hüfthöhe, bei der Leiter offen
    bhStange(b, M, [a - 0.1, y1 + 0.46, za + 0.04], [c + 0.1, y1 + 0.44, za + 0.04], 0.026, q + 2, 2);
    bhStange(b, M, [a - 0.14, y2 - 0.05, za + 0.045], [c + 0.14, y2 - 0.05, za + 0.045], 0.032, q, 2);
    if (!eng) bhStange(b, M, [a - 0.12, y2 - 0.05, zi - 0.1], [c + 0.12, y2 - 0.05, zi - 0.1], 0.03, q + 1, 2);
    // Streben: gekreuzt unter der Bühne
    if (l > 1) {
      const n = Math.max(1, Math.round(l / 1.75));
      const dx = l / n;
      for (let k = 0; k < n; k += 2) {
        bhStange(b, M, [a + k * dx - 0.02, 0.1, za - 0.05], [a + (k + 1) * dx + 0.02, y1 - 0.14, za - 0.05], 0.024, k, 2);
        if (!eng) bhStange(b, M, [a + (k + 1) * dx + 0.02, 0.1, za - 0.09], [a + k * dx - 0.02, y1 - 0.14, za - 0.09], 0.024, k + 1, 2);
      }
    }
  });
  // über der Haustür: nur ein Balken als Sturz mit einem Tuchfähnchen
  if (da != null && V.length === 2) bhStange(b, M, [V[0][1] - 0.16, y2 - 0.05, za + 0.045], [V[1][0] + 0.16, y2 - 0.05, za + 0.045], 0.032, 1, 0);
  // --- Seiten und Rückseite: einreihig, mit zwei Brettern als Gang
  const m = Math.max(1, Math.round(h / 2.1));
  for (const s of vorn ? [] : [-1, 1]) {
    const x = eng ? s * 0.52 : (s < 0 ? X[0] : X[1]) + s * 0.28;
    if (!eng) for (let k = 0; k < m; k++) {
      const z = z0 + ((zi - 0.25 - z0) * k) / m;
      bhStange(b, M, [x, 0, z], [x + 0.01 * s, hoch + 0.1 + (k % 2) * 0.16, z], 0.04, k);
      bhStange(b, M, [x + s * 0.12, y1 - 0.02, z], [x - s * 0.36, y1 - 0.02, z], 0.028, k + 1, 1);
      if (fein) bhBund(b, M, x, y1 - 0.05, z, 0.042, k);
    }
    if (eng) { bhStange(b, M, [x, 0, z0], [x, hoch + 0.1, z0], 0.04, 1); bhStange(b, M, [x, y2, z0 - 0.12], [x, y2, za - 0.1], 0.028, 2, 2); continue; }
    for (const y of [y1 - 0.075, y2 - 0.05]) bhStange(b, M, [x, y, z0 - 0.14], [x, y, zi + 0.05], 0.03, 1, 2);
    for (let k = 0; k < 2; k++) bhBrett(b, M, x - s * (0.07 + k * 0.15), y1 + 0.03, (z0 + zi) / 2, h + 0.1 + 0.1 * bhZ(k + s), 0.138, k + 1, Math.PI / 2 + 0.005 * k);
    bhStange(b, M, [x + s * 0.03, 0.1, z0 + 0.05], [x + s * 0.03, y1 - 0.12, Math.min(zi - 0.3, z0 + 1.7)], 0.024, 3, 2);
  }
  if (!vorn) bhStange(b, M, [eng ? -0.62 : X[0] - 0.38, y2 - 0.05, z0], [eng ? 0.62 : X[1] + 0.38, y2 - 0.05, z0], 0.03, 2, 2);
  // --- Leiter: lehnt von vorn an der Bühne, auf der Seite ohne Kran
  const lx = G.lp - G.sp * (eng ? 0.2 : 0.38);
  const L = Math.hypot(y1 + 0.42, 0.42);
  const Le = ztLage(M, [lx, 0, za + 0.52], [-Math.atan2(0.42, y1 + 0.42), 0, 0]);
  for (const s of [-1, 1]) b.add(gmQ(0.042, +L.toFixed(3), 0.04), s > 0 ? '#93693e' : '#86603a', ztQ(BAU3_HOLZ, { parent: Le, p: [s * 0.135, L / 2, 0] }));
  const ns = Math.max(5, Math.round(L / 0.21));
  for (let k = 0; k < ns; k++) b.add(gmQ(0.33, 0.03, 0.03), k === 3 ? '#e4c794' : '#c2965e', { parent: Le, p: [0.006 * (k % 2), 0.12 + (k * (L - 0.24)) / (ns - 1), 0.02], r: [0, 0, 0.03 * (k % 3 - 1)], mat: 'detail' });
  // --- Kran: Ausleger mit Strebe und Rolle (Seil und Eimer bewegen sich, zuhause-bauleute.js)
  const kp = G.kp;
  const ks = -G.sp;
  bhStange(b, M, [kp, G.ho - 0.1, za + 0.02], [kp, G.ky + 0.14, za + 0.02], 0.046, 2);
  bhStange(b, M, [kp - ks * 0.16, G.ky + 0.03, za + 0.06], [G.kx + ks * 0.14, G.ky + 0.09, za + 0.06], 0.038, 0, 2);
  bhStange(b, M, [kp, G.ky - 0.34, za + 0.06], [kp + ks * 0.3, G.ky + 0.03, za + 0.06], 0.026, 3, 0);
  bhBund(b, M, kp, G.ky + 0.04, za + 0.04, 0.052, 1);
  b.add(gmQ(0.03, 0.17, 0.03), '#4a4f58', { parent: M, p: [G.kx, G.ky - 0.02, za + 0.1], mat: 'detail' });
  b.add(cyl3(0.085, 0.085, 0.05, 10), '#6a4a2c', { parent: M, p: [G.kx, G.ky - 0.08, za + 0.1], r: [Math.PI / 2, 0, 0] });
  b.add(cyl3(0.03, 0.03, 0.07, 6), '#b9c3ce', { parent: M, p: [G.kx, G.ky - 0.08, za + 0.1], r: [Math.PI / 2, 0, 0], mat: 'detail', shine: 1 });
  // --- Laterne am Haken neben dem Kran
  const [ax, ay, az] = bhLaterne(G);
  bhStange(b, M, [kp - ks * 0.02, ay + 0.2, za + 0.02], [ax + ks * 0.03, ay + 0.2, az], 0.016, 1, 0);
  b.add(torus3(0.03, 0.006, Math.PI * 2, 3, 6), '#3a3430', { parent: M, p: [ax, ay + 0.155, az], mat: 'detail' });
  b.add(cyl3(0.02, 0.06, 0.05, 6), '#4a4038', { parent: M, p: [ax, ay + 0.1, az] });
  b.add(cyl3(0.042, 0.042, 0.11, 6), '#ffd27a', { parent: M, p: [ax, ay + 0.02, az], mat: 'glow' });
  for (let k = 0; k < 3; k++) b.add(gmQ(0.012, 0.12, 0.012), '#4a4038', { parent: M, p: [ax + Math.cos(k * 2.09 + 0.5) * 0.047, ay + 0.02, az + Math.sin(k * 2.09 + 0.5) * 0.047], mat: 'detail' });
  b.add(cyl3(0.058, 0.058, 0.025, 6), '#4a4038', { parent: M, p: [ax, ay - 0.045, az], mat: 'detail' });
  // --- auf der Bühne: Baustoff, Eimer; oben ein Wimpel; bei großen Baustellen Plane und Richtbäumchen
  {
    const [a, c] = V[G.sp > 0 ? 0 : V.length - 1];
    const xs = G.sp > 0 ? a + (eng ? 0.2 : 0.42) : c - (eng ? 0.2 : 0.42);
    if (!eng) bhStapel(b, M, st, xs, y1 + 0.05, zi + 0.1, 0.8);
    bhEimer(b, M, eng ? xs - G.sp * 0.02 : xs + G.sp * 0.42, y1 + 0.05, zi + (eng ? 0.12 : 0.14), 0.8, '#cfc8ba');
  }
  const wx = G.lp;
  b.add(bzFlaeche(5, 2, (u, v) => [G.sp * u * 0.36, -v * 0.2 * (1 - u * 0.86) - 0.05 * u - 0.03 * Math.sin(u * 5), 0.035 * Math.sin(u * 7)], { kante: 0.4, innen: '#a83428', f: (u, v, i) => (i % 2 ? '#c8452f' : '#f2e8d2') }), null, { parent: M, p: [wx, G.ho + (eng ? 0.14 : 0.2), za + 0.05] });
  if (!eng) bhPlane(b, M, V[V.length - 1], y1, y2, za);
  if (w >= 6) bhRichtbaum(b, M, G.kp - G.sp * 0.28, hoch + 0.2, vorn ? zi : z0 + (zi - 0.25 - z0) / m);
}
// Plane: Segeltuch über dem oberen Riegel, unten hängt sie in Falten
function bhPlane(b, M, [a, c], y1, y2, za) {
  const l = Math.min(1.5, (c - a) * 0.5);
  const x0 = c - l - 0.12;
  const unten = y1 + 0.82;
  if (y2 - unten < 0.25) return;
  b.add(bzFlaeche(10, 5, (u, v) => { const t = v * v; return [x0 + u * l + 0.03 * Math.sin(v * 4 + u * 3), y2 - 0.02 - v * (y2 - unten) - 0.07 * Math.sin(u * Math.PI) * v - 0.05 * Math.abs(Math.sin(u * 9.4)) * t, za + 0.085 + 0.035 * Math.sin(u * 14) * v]; }, { kante: 0.3, ton: 0.03, innen: '#a89a7c', f: (u, v, i, j) => (j === 4 ? '#c2b190' : i % 5 === 2 ? '#c4553c' : '#eadfc4') }), null, { parent: M });
  for (const u of [0.02, 0.5, 0.98]) b.add(torus3(0.045, 0.01, Math.PI * 2, 3, 6), '#e8dab0', { parent: M, p: [x0 + u * l, y2 - 0.03, za + 0.05], r: [0, Math.PI / 2, 0], mat: 'detail' });
}
// Richtbäumchen mit Bändern an der höchsten Stange
function bhRichtbaum(b, M, x, y, z) {
  zwStab(b, M, [x, y - 0.3, z], [x, y + 0.34, z], 0.018, '#7a5634');
  for (const [dy, r, h] of [[0.02, 0.2, 0.2], [0.14, 0.15, 0.18], [0.25, 0.095, 0.17]]) b.add(bzFlaeche(9, 2, (u, v, i) => { const a = u * 6.283; const q = v * r * (i % 2 ? 1 : 0.72); return [Math.sin(a) * q, h * (1 - v) - (i % 2 ? 0.03 : 0) * v, Math.cos(a) * q]; }, { zu: true, kante: 0.5, ton: 0.05, f: (u, v, i, j) => (j ? '#2f7a3c' : '#46994e') }), null, { parent: M, p: [x, y + dy, z] });
  [['#d8432f', 0.2], ['#f4c84a', 2.4], ['#f6f0e0', 4.4]].forEach(([f, a], i) => zwStab(b, M, [x + Math.sin(a) * 0.12, y + 0.12, z + Math.cos(a) * 0.12], [x + Math.sin(a) * 0.2, y - 0.16 - i * 0.03, z + Math.cos(a) * 0.2], 0.016, f, { mat: 'detail' }));
}

// === 3D: die Arbeitsplätze (Ursprung Mitte, z = 0 ist die Mitte der Kachelreihe) ============================================
function bhBock(b, M, x, z, h, r = 0) {
  const Q = ztLage(M, [x, 0, z], [0, r, 0]);
  for (const s of [-1, 1]) for (const q of [-1, 1]) bhStange(b, Q, [q * 0.03, 0, s * 0.23], [q * 0.03, h + 0.1, -s * 0.1], 0.024, s + q + 2, 1);
  bhStange(b, Q, [0, h * 0.42, -0.13], [0, h * 0.42, 0.13], 0.018, 1, 0);
  bhBund(b, Q, 0, h * 0.68, 0.0, 0.05, 2);
}
const BH_PLATZ = {
  // Sägebock mit Balken: vorn liegen die Abschnitte, darunter das Sägemehl
  saege(b, M0, st) {
    const M = ztLage(M0, [...bhSaegeOrt(0, 0), 0].map((q, i, L) => (i === 1 ? 0 : i === 2 ? L[1] : q)), [0, BH_SAEGE, 0]);
    for (const x of [-0.36, 0.5]) bhBock(b, M, x, BH_ORT.saege[2], 0.17, 0.05 * x);
    b.add(gmQ(1.3, 0.115, 0.13), '#c99f66', ztQ(BAU3_BALKEN, { parent: M, p: [0.05, 0.265, 0.12], r: [0, 0.03, 0] }));
    for (const x of [-0.602, 0.702]) b.add(gmQ(0.012, 0.1, 0.112), '#efd9ae', { parent: M, p: [x, 0.265, 0.12 - x * 0.03], r: [0, 0.03, 0], mat: 'detail' });
    b.add(gmQ(0.012, 0.118, 0.134), '#6b4826', { parent: M, p: [BH_ORT.saege[0], 0.267, 0.115], mat: 'detail' });
    b.add(bhHaufenGeo(1), '#ecca84', { parent: M, p: [0.16, 0.0, 0.2], s: [0.24, 0.26, 0.17] });
    for (const [x, z, r, l] of [[0.42, 0.5, 0.7, 0.24], [0.62, 0.42, -0.4, 0.2], [0.5, 0.45, 1.9, 0.18]]) b.add(gmQ(l, 0.1, 0.12), '#d4ab72', ztQ(BAU3_BALKEN, { parent: M, p: [x, l === 0.18 ? 0.15 : 0.05, z], r: [0, r, 0] }));
    bhSpaene(b, M, 0.14, 0.24, 16, 0.42, ['#f2dba6', '#e2be7c', '#d2a868'], 3);
    if (st === 3 || st === 4) b.add(gmQ(0.3, 0.02, 0.03), '#e2b84a', { parent: M, p: [-0.32, 0.333, 0.12], r: [0, 0.2, 0], mat: 'detail' });
  },
  // Mauerstück: zwei Lagen stehen, die dritte setzt der Maurer (Steine aus zuhause-bauleute.js)
  mauer(b, M, st) {
    const [w, h, t] = BH_STEIN[st];
    const n = Math.max(3, Math.round(1.12 / w));
    b.add(gmQ(+(n * w + 0.1).toFixed(2), 0.05, +(t + 0.12).toFixed(3)), '#8a7a60', { parent: M, p: [-0.14, 0.02, 0.2] });
    const lagen = bhLagen(st);
    for (let r = 0; r < lagen; r++) for (let k = 0; k < n; k++) bhBlock(b, M, st, -0.14 + (k - (n - 1) / 2 + (r % 2 ? 0.22 : 0)) * w, 0.045 + r * h, 0.2 + 0.008 * ((k + r) % 3 - 1), k * 2 + r, 0.97, 0.03 * ((k * 3 + r) % 3 - 1));
    for (let k = 0; k < n; k++) b.add(gmQ(1, 1, 1), BH_STOFF[st].fuge, { parent: M, p: [-0.14 + (k - (n - 1) / 2 + (lagen % 2 ? 0 : 0.22)) * w, 0.05 + lagen * h, 0.2 + 0.012 * (k % 2)], r: [0, 0.12 * (k % 3 - 1), 0], s: [w * (0.62 + 0.2 * bhZ(k)), 0.018, t * (0.5 + 0.2 * bhZ(k + 4))], mat: 'detail', shine: st === 4 ? 1 : 0 });
    // Schnur zum Fluchten an zwei Pflöcken
    for (const s of [-1, 1]) zwStab(b, M, [-0.12 + s * (n * w / 2 + 0.13), 0, 0.33], [-0.12 + s * (n * w / 2 + 0.13), 0.1 + (lagen + 1) * h, 0.33], 0.017, '#8a6238');
    zwStab(b, M, [-0.12 - (n * w / 2 + 0.13), 0.07 + (lagen + 1) * h, 0.335], [-0.12 + (n * w / 2 + 0.13), 0.07 + (lagen + 1) * h, 0.335], 0.0075, '#e8542f', { mat: 'detail' });
    // Vorrat rechts, Mörtelkübel links hinten: beides in Reichweite des Maurers
    for (const [x, y, z, v, r] of [[0.76, 0, 0.1, 0, 0.3], [0.8, 0, -0.16, 1, -0.4], [0.58, 0, -0.14, 2, 0.5], [0.68, h, -0.06, 3, 0.1]]) bhBlock(b, M, st, x, y, z, v, 0.94, r);
    bhEimer(b, M, BH_ORT.kuebel[0], 0, BH_ORT.kuebel[2], 1.25, '#cfc8ba');
    bhSpaene(b, M, 0.1, 0.34, 9, 0.5, [BH_STOFF[st].f[0], BH_STOFF[st].f[1], '#d8d0bc'], 5);
  },
  // Holzrahmen auf Klötzen: hier wird genagelt
  rahmen(b, M) {
    for (const x of [-0.6, 0.0, 0.58]) b.add(gmQ(0.16, 0.11, 0.42), x ? '#8f6a42' : '#9c7650', ztQ(BAU3_BALKEN, { parent: M, p: [x, 0.055, 0.14], r: [0, 0.08 * x, 0] }));
    for (const [z, v] of [[0.0, 0], [0.3, 1]]) b.add(gmQ(1.56, 0.1, 0.1), v ? '#cfa268' : '#bd8f56', ztQ(BAU3_BALKEN, { parent: M, p: [0, 0.16, z] }));
    for (const [x, r] of [[-0.68, 0], [-0.2, 0.02], [BH_ORT.rahmen[0], -0.02], [0.68, 0.03]]) b.add(gmQ(0.1, 0.09, 0.42), '#d8b07a', ztQ(BAU3_BALKEN, { parent: M, p: [x, 0.25, 0.15], r: [0, r, 0] }));
    for (const [x, z] of [[-0.68, 0], [-0.68, 0.3], [-0.2, 0], [-0.2, 0.3], [0.68, 0], [0.68, 0.3], [BH_ORT.rahmen[0], 0.3]]) b.add(cyl3(0.016, 0.016, 0.02, 6), '#5b626d', { parent: M, p: [x, 0.3, z], mat: 'detail', shine: 1 });
    // der nächste Nagel steckt schon
    b.add(cyl3(0.012, 0.009, 0.05, 5), '#aab4c0', { parent: M, p: [BH_ORT.rahmen[0], 0.315, 0.0], mat: 'detail', shine: 1 });
    // Kiste mit Nägeln, Winkel, Zollstock
    fwKiste(b, M, 0.62, 0.52, 0.2, 0.4);
    for (let k = 0; k < 7; k++) b.add(gmQ(0.012, 0.09, 0.012), '#aab4c0', { parent: M, p: [0.62 + 0.05 * Math.cos(k * 2.3), 0.2, 0.52 + 0.05 * Math.sin(k * 1.7)], r: [0.5 * Math.sin(k), 0, 0.6 * Math.cos(k * 1.3)], mat: 'detail', shine: 1 });
    b.add(gmQ(0.26, 0.016, 0.035), '#f0c33c', { parent: M, p: [-0.45, 0.02, 0.5], r: [0, 0.4, 0], mat: 'detail' });
    b.add(gmQ(0.2, 0.016, 0.035), '#f0c33c', { parent: M, p: [-0.27, 0.022, 0.4], r: [0, -0.7, 0], mat: 'detail' });
    bhSpaene(b, M, 0, 0.44, 14, 0.62, ['#f2dba6', '#d2a868', '#e2be7c'], 8);
  },
  // Schmiede unter freiem Himmel: Amboss auf dem Klotz, Kohlenbecken, Löschkübel, Eisenstangen
  amboss(b, M) {
    b.add(cyl3(0.2, 0.22, 0.14, 10), '#7a5634', ztQ(BAU3_HOLZ, { parent: M, p: [0, 0.07, 0.2] }));
    b.add(cyl3(0.185, 0.185, 0.012, 10), '#dcb985', { parent: M, p: [0, 0.143, 0.2], mat: 'detail' });
    b.add(torus3(0.215, 0.018, Math.PI * 2, 4, 10), '#5a616c', { parent: M, p: [0, 0.09, 0.2], r: [Math.PI / 2, 0, 0], mat: 'detail', shine: 1 });
    b.add(gmQ(0.24, 0.05, 0.15), '#525a66', { parent: M, p: [0, 0.17, 0.2], shine: 0.7 });
    b.add(gmQ(0.12, 0.05, 0.1), '#4a515c', { parent: M, p: [0, 0.215, 0.2], shine: 0.7 });
    b.add(gmQ(0.32, 0.075, 0.13), '#6b7481', { parent: M, p: [0.02, 0.27, 0.2], shine: 1, top: '#c3ccd6', topK: 0.7 });
    b.add(cyl3(0.012, 0.055, 0.2, 7), '#5e6673', { parent: M, p: [-0.23, 0.277, 0.2], r: [0, 0, Math.PI / 2 - 0.12], shine: 1 });
    // glühendes Werkstück
    b.add(gmQ(0.3, 0.03, 0.035), '#ff8a2c', { parent: M, p: [0.05, 0.323, 0.2], r: [0, 0.18, 0], mat: 'glow' });
    b.add(gmQ(0.12, 0.034, 0.038), '#ffd878', { parent: M, p: [-0.03, 0.324, 0.214], r: [0, 0.18, 0], mat: 'glow' });
    // Kohlenbecken auf drei Beinen
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5; zwStab(b, M, [0.66 + Math.cos(a) * 0.19, 0, 0.12 + Math.sin(a) * 0.19], [0.66 + Math.cos(a) * 0.1, 0.24, 0.12 + Math.sin(a) * 0.1], 0.02, '#3c4048'); }
    b.add(lathe3('bhbecken', [[0.08, 0], [0.19, 0.05], [0.235, 0.14], [0.2, 0.14], [0.17, 0.07], [0, 0.05]], 10), '#4a4f59', { parent: M, p: [0.66, 0.2, 0.12], shine: 0.5 });
    for (let k = 0; k < 8; k++) { const a = k * 2.4; const r = 0.13 * Math.sqrt((k + 0.4) / 8); b.add(bzKohle(k % 3), null, { parent: M, p: [0.66 + Math.cos(a) * r, 0.33 + 0.02 * (k % 2), 0.12 + Math.sin(a) * r], s: 0.05, r: [k, k * 2, 0], mat: 'glow' }); }
    fwFass(b, M, -0.66, 0.2, 0.62);
    b.add(cyl3(0.092, 0.092, 0.012, 9), '#6fb8d8', { parent: M, p: [-0.66, 0.318, 0.2], mat: 'detail' });
    for (const [x, z, r, v] of [[-0.5, 0.5, 0.1, 0], [-0.44, 0.56, 0.02, 1], [-0.52, 0.6, 0.16, 2]]) b.add(gmQ(0.62, 0.035, 0.04), BH_STOFF[3].f[v], { parent: M, p: [x + 0.1, 0.018 + (v === 1 ? 0.03 : 0), z], r: [0, r, 0], shine: 1 });
  },
  // Holzstapel: Bretter auf Lagerhölzern, daneben Stangen am Pflock
  holz(b, M) {
    for (const x of [-0.5, 0.42]) b.add(gmQ(0.1, 0.08, 0.62), '#86603a', ztQ(BAU3_BALKEN, { parent: M, p: [x, 0.04, 0.06] }));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4 - (r > 1 ? 1 : 0) - (r > 2 ? 1 : 0); k++) {
      const z = 0.29 - k * 0.15 - (r > 1 ? 0.05 : 0);
      bhBrett(b, M, 0.05 * (bhZ(r * 5 + k) - 0.5) - 0.02, 0.1 + r * 0.044, z, 1.42 - 0.12 * bhZ(k * 3 + r), 0.138, r * 2 + k, 0.02 * (bhZ(k + r * 7) - 0.5) * (r === 3 ? 6 : 1));
    }
    for (const x of [-0.24, 0.3]) for (const z of [-0.29, 0.4]) zwStab(b, M, [x, 0, z], [x, 0.36, z], 0.02, '#8a6238');
    for (const [y, z, v] of [[0.045, 0.52, 0], [0.045, 0.61, 1], [0.12, 0.565, 2]]) bhStange(b, M, [-0.78 + 0.05 * v, y, z], [0.72 - 0.08 * v, y, z + 0.02 * v], 0.045, v, 2);
    bhSpaene(b, M, 0.1, 0.5, 6, 0.7, ['#e2be7c', '#d2a868'], 6);
  },
  // Mörtelwanne mit Sack, Sand und Wassereimer
  moertel(b, M) {
    b.add(bhHaufenGeo(2), '#dcc48c', { parent: M, p: [0.3, 0, -0.26], s: [0.28, 0.7, 0.22] });
    const W = (y, k) => [[-0.34 * k, y, -0.17 * k], [0.34 * k, y, -0.17 * k], [0.34 * k, y, 0.17 * k], [-0.34 * k, y, 0.17 * k]];
    b.add(bzFlaeche(4, 3, (u, v, i, j) => { const P = [W(0.0, 0.84), W(0.17, 1.06), W(0.17, 0.98), W(0.1, 0.9)][j]; return P[i % 4]; }, { zu: true, kante: 0.8, f: (u, v, i, j) => (j === 1 ? '#c79d66' : i % 2 ? '#8f6a42' : '#a0784c') }), null, { parent: M, p: [-0.06, 0, 0.14] });
    b.add(gmQ(0.6, 0.02, 0.3), '#cfc8ba', { parent: M, p: [-0.06, 0.115, 0.14], mat: 'detail' });
    fwSack(b, M, 0.36, 0.2, 0.62, 0.4, '#d8ccb0');
    b.add(gmQ(0.12, 0.09, 0.012), '#8a5c3a', { parent: M, p: [0.37, 0.1, 0.315], r: [-0.1, 0.2, 0], mat: 'detail' });
    bhEimer(b, M, -0.42, 0, -0.2, 1.05, '#6fb8d8');
    bhSpaene(b, M, -0.05, 0.36, 6, 0.4, ['#cfc8ba', '#e2dccc'], 9);
  },
  // Plantisch: Brett über zwei Fässern, Pläne, Krug und Laterne
  tisch(b, M) {
    for (const x of [-0.24, 0.24]) fwFass(b, M, x, 0.12, 0.56);
    for (const [z, v] of [[0.0, 0], [0.14, 2], [0.27, 1]]) bhBrett(b, M, 0.01 * v, 0.325, z, 0.86, 0.132, v, 0.01 * (v - 1));
    b.add(bzFlaeche(5, 3, (u, v) => [-0.3 + u * 0.36, 0.347 + 0.02 * (u > 0.85 || u < 0.1 ? 1 : 0), 0.02 + v * 0.22], { um: true, f: (u, v, i, j) => (i === 0 || i === 4 ? '#d9c48e' : '#f2e6c4'), innen: '#d9c48e' }), null, { parent: M, r: [0, 0.12, 0], mat: 'detail' });
    for (const [a, c] of [[[-0.2, 0.06], [-0.2, 0.18]], [[-0.2, 0.18], [-0.06, 0.18]], [[-0.06, 0.18], [-0.06, 0.06]], [[-0.2, 0.06], [-0.13, 0.03]], [[-0.13, 0.03], [-0.06, 0.06]]]) zwStab(b, M, [a[0], 0.352, a[1]], [c[0], 0.352, c[1]], 0.005, '#2f5f9a', { mat: 'detail' });
    b.add(cyl3(0.03, 0.03, 0.34, 7), '#efe0b8', { parent: M, p: [0.16, 0.375, 0.24], r: [0, 0.3, Math.PI / 2] });
    b.add(torus3(0.032, 0.008, Math.PI * 2, 3, 7), '#c4362c', { parent: M, p: [0.16, 0.375, 0.24], r: [0, 0.3 + Math.PI / 2, 0], mat: 'detail' });
    b.add(cyl3(0.045, 0.052, 0.1, 8), '#b8794a', { parent: M, p: [0.3, 0.39, 0.03] });
    b.add(cyl3(0.04, 0.04, 0.01, 8), '#f6f0dc', { parent: M, p: [0.3, 0.443, 0.03], mat: 'detail' });
    b.add(torus3(0.03, 0.01, Math.PI, 3, 6), '#a0683e', { parent: M, p: [0.35, 0.39, 0.03], r: [0, 0, -Math.PI / 2], mat: 'detail' });
    // Laterne
    b.add(gmQ(0.075, 0.02, 0.075), '#4a4038', { parent: M, p: [0.08, 0.352, 0.02], mat: 'detail' });
    b.add(gmQ(0.055, 0.085, 0.055), '#ffd27a', { parent: M, p: [0.08, 0.405, 0.02], mat: 'glow' });
    b.add(cyl3(0.012, 0.055, 0.045, 4), '#4a4038', { parent: M, p: [0.08, 0.47, 0.02], r: [0, 0.785, 0] });
  },
  // Palette mit Baustoff
  stein(b, M, st) {
    for (const x of [-0.26, 0, 0.26]) b.add(gmQ(0.08, 0.06, 0.6), '#86603a', ztQ(BAU3_BALKEN, { parent: M, p: [x, 0.03, 0.05] }));
    for (const z of [-0.18, 0.05, 0.28]) bhBrett(b, M, 0, 0.075, z, 0.74, 0.16, Math.round(z * 10 + 5));
    if (st === 0) { for (let k = 0; k < 5; k++) bhStange(b, M, [-0.36, 0.14 + (k > 2 ? 0.085 : 0), -0.14 + (k % 3) * 0.17 + (k > 2 ? 0.085 : 0)], [0.36, 0.14 + (k > 2 ? 0.085 : 0), -0.14 + (k % 3) * 0.17 + (k > 2 ? 0.085 : 0)], 0.052, k, 2); return; }
    const [w, h, t] = BH_STEIN[st];
    const nx = Math.max(2, Math.floor(0.7 / w));
    const nz = Math.max(2, Math.floor(0.56 / t));
    for (let r = 0; r < 3; r++) for (let k = 0; k < nx; k++) for (let q = 0; q < nz; q++) {
      if (r === 2 && (k + q) % 2) continue;
      if (r < 2 && q > 0 && q < nz - 1 && k > 0 && k < nx - 1) continue;
      bhBlock(b, M, st, (k - (nx - 1) / 2) * w * 1.03, 0.092 + r * h, 0.05 + (q - (nz - 1) / 2) * t * 1.05, k + q * 2 + r, 0.96, 0.05 * ((k + q + r) % 3 - 1));
    }
  }
};
const bhLagen = (st) => (BH_STEIN[st][1] < 0.1 ? 3 : 2);
const bhBauRoof = (roof) => { const [k, st] = String(roof || 'holz,0').split(','); return [BH_PLATZ[k] ? k : 'holz', Math.max(0, Math.min(5, st | 0))]; };
if (typeof PROP3 !== 'undefined') {
  PROP3.zhgeruest = (b, M, pr) => bhGeruest3(b, zwM(M), ...zwGeruestRoof(pr && pr.roof));
  PROP3.zhbau = (b, M, pr) => { const [k, st] = bhBauRoof(pr && pr.roof); BH_PLATZ[k](b, zwM(M), st); };
}

// === Wo ist Platz? =========================================================================================================
// Arbeitsplätze je Baustelle, das Wichtigste zuerst; W: Werkplatz nach Baustoff (bhWerk)
const BH_LISTE = { mb: ['W', 'saege', 'holz', 'tisch', 'moertel', 'stein'], gm: ['saege', 'W', 'holz'], hf: ['saege', 'W', 'holz', 'tisch'], t: ['W', 'stein'], ms: ['W', 'moertel', 'holz'] };
// T: Ziel aus zgZiel (Kacheln O mit Hindernissen, G Boden), Q: Stand, s: Grundstück. Setzt zhgeruest-Seiten und zhbau-Stücke
function bhBauhof(s, Q, weg, T) {
  const J0 = Q.jobs || [];
  if (!J0.length || !Q.land) return;
  const R = zhRect(s);
  const [W, H] = [T.W, T.H];
  const zu = new Set();
  const steht = new Set();
  const nass = [GROUND[ZG.boden.f.ground], GROUND[ZG.boden.g.ground]];
  const offen = (x, y) => {
    if (Math.abs(x) >= ZG.hw - 1 || Math.abs(y) >= ZG.hh - 1 || !zgImLand(Q.land, x, y)) return false;
    const k = (y + ZG.hh) * W + x + ZG.hw;
    return k >= 0 && k < W * H && T.O[k] === OBJ.NONE && !nass.includes(T.G[k]);
  };
  const frei = (x, y) => !zu.has(x + ',' + y) && offen(x, y);
  const geht = (x, y) => !steht.has(x + ',' + y) && offen(x, y);
  const nimm = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) zu.add(x + i + ',' + (y + j)); };
  // Sachen ohne Sperre (Lichter, Kochstelle, Ausgang) und die Wege davor bleiben frei
  for (const p of T.props) if (p.type !== 'zhgeruest') nimm(Math.floor(p.x / TILE - R.cx - 0.5), Math.floor(p.y / TILE - R.cy - 0.75), 2, 2);
  for (const p of T.herde) nimm(Math.floor(p.x / TILE - R.cx - 0.5), Math.floor(p.y / TILE - R.cy - 0.5), 2, 2);
  if (T.haus && Q.hs) nimm(Q.hs[0] + T.haus.enter.door, Q.hs[1] + Q.hs[3], 2, 4);
  // zuerst alle Gerüste, dann der Bauhof der Reihe nach
  const orte = [];
  for (const J of J0) {
    const B = J.a === 'ms' ? bhMauerOrt(s, Q, frei) : zaGeruest(Q, J, weg);
    if (!B) continue;
    const job = [J.a, J.x, J.y, J.z].join();
    const ort = { J, B, job, x: B.x + B.w / 2, y: B.y + B.h + 0.85 };
    orte.push(ort);
    if (J.a === 'ms') continue;
    nimm(B.x, B.y + B.h, B.w, 1);
    for (let i = 0; i < B.w; i++) if (B.w > 1) steht.add(B.x + i + ',' + (B.y + B.h));
    const pr = T.props.find((p) => p.type === 'zhgeruest' && p.bh === undefined && Math.abs(p.x - (R.cx + B.x + B.w / 2) * TILE) < 2 && Math.abs(p.y - (R.cy + B.y + B.h + 0.25) * TILE) < 2);
    if (!pr) continue;
    pr.job = job;
    // Kran auf die Seite, auf der zwei Kacheln für den Seilzieher frei sind
    const y = B.y + B.h;
    const li = frei(B.x - 1, y) && frei(B.x - 2, y);
    const re = frei(B.x + B.w, y) && frei(B.x + B.w + 1, y);
    pr.bh = li ? 1 : re ? -1 : 0;
    pr.roof += ',' + (pr.bh || 1);
    if (pr.bh) nimm(pr.bh > 0 ? B.x - 2 : B.x + B.w, y, 2, 1);
    // vor der Leiter bleibt frei; dorthin bringt der Träger seine Bretter
    const G = bhMass(...zwGeruestRoof(pr.roof));
    const lx = B.x + B.w / 2 + G.lp - G.sp * (G.eng ? 0.2 : 0.38);
    nimm(Math.floor(lx), y + 1, 1, 1);
    ort.x = lx - G.sp * 0.42;
    ort.y = y + G.za + 0.62;
  }
  const traeger = [];
  for (const { J, B, job, x: zx, y: zy } of orte) {
    const st = bhStoff(J);
    const n = J.a === 'mb' ? (B.w > 4 ? 6 : 4) : J.a === 'gm' ? 3 : J.a === 'hf' ? 4 : J.a === 'ms' ? 3 : zuFormBei(J.z) > 2 ? 2 : 1;
    for (const k0 of BH_LISTE[J.a].slice(0, n)) {
      const k = k0 === 'W' ? bhWerk(st) : k0;
      const [w, h] = BHF.mass[k];
      let best = null;
      // Reihen vor der Baustelle, sonst daneben, zuletzt dahinter; nahe an ihrer Mitte
      for (let y = B.y - 2; y <= B.y + B.h + 3; y++) for (let x = B.x - 4; x <= B.x + B.w + 4 - w; x++) {
        const vor = y >= B.y + B.h;
        if (!vor && x + w > B.x - 0.5 && x < B.x + B.w + 0.5 && y + h > B.y) continue;
        let ok = true;
        for (let j = 0; ok && j < h; j++) for (let i = 0; ok && i < w; i++) ok = frei(x + i, y + j);
        if (!ok) continue;
        const dx = Math.abs(x + w / 2 - (B.x + B.w / 2));
        const dy = vor ? Math.abs(y - (B.y + B.h) - 1) : 3 + (B.y + B.h - y) * 1.4;
        // dicht hinter einer Mauer sähe man die Leute nicht (die Kamera schaut von Süden)
        let verdeckt = 0;
        for (let i = 0; i < w; i++) for (let j = 0; j < 2; j++) if (!offen(x + i, y + h + j)) verdeckt = Math.max(verdeckt, j ? 1.1 : 3.4);
        const c = dx * (vor ? 0.8 : 0.5) + dy * 1.1 + verdeckt + ((x * 7 + y * 13) % 5) * 0.04;
        if (!best || c < best[0]) best = [c, x, y];
      }
      if (!best) continue;
      const [, x, y] = best;
      nimm(x, y, w, h);
      // nebeneinander bleibt Platz zum Gehen
      const pr = { type: 'zhbau', roof: k + ',' + st, x: (R.cx + x + w / 2) * TILE, y: (R.cy + y + h / 2 + 0.25) * TILE, job, bhX: (R.cx + B.x + B.w / 2) * TILE };
      T.props.push(pr);
      for (let i = 0; i < w; i++) steht.add(x + i + ',' + y);
      if (k === 'holz') traeger.push([pr, x, y, zx, zy]);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const q = (y + j + ZG.hh) * W + x + i + ZG.hw;
        if (T.D[q] !== DECO.BRIDGE) T.D[q] = DECO.NONE;
      }
    }
  }
  for (const [pr, x, y, zx, zy] of traeger) {
    // er hebt die Bretter von hinten auf (Gesicht zur Kamera), ist dort kein Platz, von vorn
    const hinten = geht(x, y - 1) || geht(x + 1, y - 1);
    const ax = geht(x, y + (hinten ? -1 : 1)) && !(geht(x + 1, y + (hinten ? -1 : 1)) && zx > x + 1) ? x + 0.7 : x + 1.3;
    const W0 = bhWeg(geht, ax, y + 0.5 + (hinten ? -0.5 : 0.78), zx, zy);
    if (W0) pr.weg = W0.map(([a, c]) => [R.cx + a, R.cy + c]);
  }
}
// Kürzester Weg über freie Kacheln (Breitensuche), danach werden Ecken abgekürzt. Punkte in Kacheln
function bhWeg(geht, ax, ay, bx, by) {
  const A = [Math.floor(ax), Math.floor(ay)];
  const E = [Math.floor(bx), Math.floor(by)];
  const von = new Map([[A.join(), null]]);
  const Q = [A];
  while (Q.length && !von.has(E.join()) && von.size < 500) {
    const [x, y] = Q.shift();
    for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]]) {
      const [nx, ny] = [x + dx, y + dy];
      const key = nx + ',' + ny;
      if (von.has(key) || (!geht(nx, ny) && key !== E.join()) || (dx && dy && !(geht(x + dx, y) && geht(x, y + dy)))) continue;
      von.set(key, x + ',' + y);
      Q.push([nx, ny]);
    }
  }
  if (!von.has(E.join())) return null;
  const P = [[bx, by]];
  for (let k = von.get(E.join()); k && k !== A.join(); k = von.get(k)) { const [x, y] = k.split(',').map(Number); P.unshift([x + 0.5, y + 0.5]); }
  P.unshift([ax, ay]);
  // gerade Linie, wo nichts im Weg steht
  const klar = ([x1, y1], [x2, y2]) => { const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.2); for (let i = 1; i < n; i++) for (const q of [-0.22, 0.22]) { const x = x1 + ((x2 - x1) * i) / n + q; const y = y1 + ((y2 - y1) * i) / n; const [a, c] = [Math.floor(x), Math.floor(y)]; if (!geht(a, c) && !(a === E[0] && c === E[1]) && !(a === A[0] && c === A[1])) return false; } return true; };
  const O = [P[0]];
  for (let i = 0; i < P.length - 1;) { let j = P.length - 1; while (j > i + 1 && !klar(P[i], P[j])) j--; O.push(P[j]); i = j; }
  return O;
}
// Baustelle für die Mauern: ein Mauerstück mit freiem Platz davor, möglichst im Süden und nahe der Mitte
function bhMauerOrt(s, Q, frei) {
  const M = (typeof zuQuelle === 'function' ? zuQuelle(s).m : null) || [];
  let best = null;
  for (const e of M) {
    if (e[2]) continue;
    const [x, y] = e;
    const platz = (a) => frei(a, y + 1) && frei(a, y + 2);
    const c = Math.abs(x) * 0.5 - y * 0.6 + (platz(x) ? 0 : 6) + (platz(x + 1) ? 0 : 5) + (platz(x - 1) ? 0 : 3);
    if (!best || c < best[0]) best = [c, x, y];
  }
  return best && best[0] < 12 ? { x: best[1], y: best[2], w: 1, h: 1 } : null;
}
if (typeof zgZiel === 'function') {
  const _bhZiel = zgZiel;
  // eslint-disable-next-line no-global-assign
  zgZiel = function (s, Q, weg) {
    const T = _bhZiel.apply(this, arguments);
    try { bhBauhof(s, Q, weg, T); } catch (err) { console.warn('Bauhof:', err); }
    return T;
  };
}
