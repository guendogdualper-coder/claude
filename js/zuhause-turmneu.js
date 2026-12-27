'use strict';
// =====================================================================
// Vier neue Türme (seit 16.67, docs/zuhause.md Teil 21): Gewitterturm, Golemturm, Drachenturm und Seelenturm.
// Es gibt sie erst ab höheren Stufen der Mainbase, und von jeder Art nur wenige (ZU.arten[…].je).
//
// - Gewitterturm (Art 4): Kupferspule mit kreisenden Reifen. Der Blitz springt von Plünderer zu Plünderer.
// - Golemturm (Art 5): Ein Steinriese sitzt bis zur Hüfte im Turm und wirft Felsen.
// - Drachenturm (Art 6): Auf dem Horst sitzt ein echter Drache (derselbe Körper wie die Flugdrachen, drei-flugdrache.js), je Stufe
//   ein anderer. Er speit Feuer über alle, die vor ihm stehen.
// - Seelenturm (Art 7): Zwischen vier steinernen Krallen schwebt eine Seele. Ihr Strahl wird stärker, je länger er trifft.
//
// Aufbau: Der feste Turm steckt wie bei den anderen Arten in PROP3.zhturm (tnTurm3). Was sich bewegt, ist je Turm eine einzige Figur mit
// Knochen (tnModell3, tnHaltung3) – ein Zeichenaufruf statt vieler Teile. Die 2D-Ansicht malt Turm und Figur mit demselben
// Zeichner aus denselben Modellen (zuhause-bauleute2d.js), so sehen beide Ansichten gleich aus.
// Keine Bodenringe, Runen oder Sterne als Effekt – nur Blitze, Feuer, Steine, Funken.
// =====================================================================

// --- Werte -------------------------------------------------------------------------------------------------------------------------
// je: so viele dieser Art gleichzeitig · kette: auf so viele weitere springt der Blitz · flaeche: Umkreis des Felsens (Kacheln) ·
// atem: so lange (s) speit der Drache, dmg gilt für den ganzen Atem · strahl: so viel stärker wird der Strahl höchstens
ZU.arten.push(
  { id: 'blitz', name: 'Gewitterturm', kurz: 'Blitz', text: 'Blitze springen von einem zum nächsten', je: 4, stufen: [
    { name: 'Funkenturm', preis: 15000, hp: 40, ws: 8, dmg: 0.11, reich: 6, cd: 1.7, kette: 2 },
    { name: 'Blitzturm', preis: 40000, hp: 58, ws: 10, dmg: 0.14, reich: 6.4, cd: 1.6, kette: 2 },
    { name: 'Gewitterturm', preis: 95000, hp: 80, ws: 13, dmg: 0.18, reich: 6.8, cd: 1.5, kette: 3 },
    { name: 'Sturmturm', preis: 190000, hp: 108, ws: 16, dmg: 0.22, reich: 7.2, cd: 1.4, kette: 4 },
    { name: 'Donnerzitadelle', preis: 350000, hp: 140, ws: 19, dmg: 0.27, reich: 7.6, cd: 1.3, kette: 5 }
  ] },
  { id: 'golem', name: 'Golemturm', kurz: 'Golem', text: 'ein Steinriese wirft Felsen auf ganze Gruppen', je: 3, stufen: [
    { name: 'Steinwerfer', preis: 25000, hp: 60, ws: 10, dmg: 0.24, reich: 6.5, cd: 3.4, flaeche: 1.4 },
    { name: 'Felsenwerfer', preis: 60000, hp: 85, ws: 12, dmg: 0.3, reich: 7, cd: 3.2, flaeche: 1.5 },
    { name: 'Golemturm', preis: 125000, hp: 115, ws: 14, dmg: 0.37, reich: 7.5, cd: 3.0, flaeche: 1.65 },
    { name: 'Eisengolem', preis: 230000, hp: 150, ws: 17, dmg: 0.45, reich: 8, cd: 2.8, flaeche: 1.8 },
    { name: 'Bergkönig', preis: 400000, hp: 190, ws: 19, dmg: 0.54, reich: 8.5, cd: 2.6, flaeche: 2 }
  ] },
  { id: 'drache', name: 'Drachenturm', kurz: 'Drache', text: 'ein Drache speit Feuer über alle vor ihm', je: 2, stufen: [
    { name: 'Drachennest', preis: 45000, hp: 60, ws: 12, dmg: 0.24, reich: 5, cd: 3.2, atem: 1.2 },
    { name: 'Drachenhorst', preis: 95000, hp: 85, ws: 14, dmg: 0.3, reich: 5.4, cd: 3.1, atem: 1.3 },
    { name: 'Drachenturm', preis: 175000, hp: 115, ws: 16, dmg: 0.37, reich: 5.8, cd: 3.0, atem: 1.4 },
    { name: 'Drachenfeste', preis: 290000, hp: 150, ws: 18, dmg: 0.45, reich: 6.2, cd: 2.9, atem: 1.5 },
    { name: 'Drachenthron', preis: 480000, hp: 190, ws: 20, dmg: 0.54, reich: 6.6, cd: 2.8, atem: 1.6 }
  ] },
  { id: 'seele', name: 'Seelenturm', kurz: 'Seele', text: 'sein Strahl wird stärker, je länger er trifft', je: 2, stufen: [
    { name: 'Seelenstein', preis: 80000, hp: 55, ws: 15, dmg: 0.05, reich: 6, cd: 0.4, strahl: 2.5 },
    { name: 'Seelenwächter', preis: 150000, hp: 78, ws: 16, dmg: 0.062, reich: 6.4, cd: 0.4, strahl: 2.75 },
    { name: 'Seelenturm', preis: 240000, hp: 105, ws: 17, dmg: 0.076, reich: 6.8, cd: 0.4, strahl: 3 },
    { name: 'Seelenfeste', preis: 380000, hp: 135, ws: 18, dmg: 0.092, reich: 7.2, cd: 0.4, strahl: 3.25 },
    { name: 'Seelenzitadelle', preis: 600000, hp: 170, ws: 20, dmg: 0.11, reich: 7.6, cd: 0.4, strahl: 3.5 }
  ] }
);
ZT_EIGEN.push(
  [{ name: 'Weitsprung', text: 'der Blitz springt auf 2 Plünderer mehr' }, { name: 'Lähmung', text: 'jeder 3. Blitz lähmt alle Getroffenen kurz' },
    { name: 'Gewitter', text: 'jeder 6. Schuss ruft ein Gewitter über die ganze Gruppe' }],
  [{ name: 'Splitter', text: 'der Felsen trifft auch Plünderer weiter außen' }, { name: 'Erschütterung', text: 'Getroffene taumeln kurz' },
    { name: 'Steinhagel', text: 'jeder 6. Wurf sind fünf Felsen auf einmal' }],
  [{ name: 'Langer Atem', text: 'das Feuer reicht 1 Kachel weiter' }, { name: 'Drachenglut', text: 'Getroffene brennen 4 Sekunden weiter' },
    { name: 'Sturzflug', text: 'jeder 6. Angriff: Der Drache fliegt los und brennt die ganze Gruppe nieder' }],
  [{ name: 'Seelenband', text: 'der Strahl trifft 2 Plünderer' }, { name: 'Seelenfessel', text: 'Getroffene laufen viel langsamer' },
    { name: 'Seelenkraft', text: 'jeder, den er besiegt, repariert die am stärksten beschädigte Stelle' }]
);
ZT_PREIS_ART.push(1.6, 1.7, 1.9, 2.1);
ZT_SYMBOL[3].push(
  '<path d="M13 2 5 13h6l-2 9 10-13h-7z"/>',
  '<path d="M4 15l3-7 6-3 6 4 1 7-5 5H8zM7 8l5 4 7-3M12 12l-2 9"/>',
  '<path d="M3 9c4 0 5-4 9-4 5 0 9 4 9 8-2-2-4-2-5 0 1 3-1 6-4 6 1-3-1-4-3-4-3 0-5-2-6-6zM15 9h.01"/>',
  '<path d="M12 2l5 8-5 12-5-12zM7 10h10M3 5l2 3M21 5l-2 3M3 17l2-2M21 17l-2-2"/>'
);
// Höhe der Plattform je Stufe (Kacheln), Turmhöhe wächst mit
ZT_PH.push([0], [0, 1.9, 2.1, 2.3, 2.5, 2.75], [0, 1.45, 1.6, 1.75, 1.95, 2.15], [0, 1.6, 1.8, 2.0, 2.2, 2.45], [0, 1.85, 2.1, 2.3, 2.5, 2.8]);
const TN = {
  farben: { 4: ['#bfe4ff', '#ffffff', '#c9a8ff'], 5: ['#b9ad95', '#8e8270', '#e8dcc0'], 6: ['#ff8a3a', '#ffd36a', '#ffffff'], 7: ['#c9a0ff', '#efe0ff', '#8f5cf0'] },
  // Figur: Größe je Stufe
  gr: { 5: [0, 0.86, 0.94, 1.02, 1.1, 1.2], 6: [0, 0.6, 0.74, 0.88, 0.98, 1.08] },
  modelle: new Map(), gen: -1
};
// eine der neuen Arten?
const tnNeu = (ai) => ai > 3;
// Steinfarben: s Seite, h hell, d dunkel
const TN_STEIN = {
  4: { b: BAU3_RUND, s: '#5f6b89', h: '#8d99b8', d: '#3f4863' },
  5: { b: BAU3_QUADER, s: '#8a7f6b', h: '#b0a48b', d: '#625947' },
  6: { b: BAU3_QUADER, s: '#63534d', h: '#8d7a70', d: '#403431' },
  7: { b: BAU3_QUADER, s: '#53466f', h: '#7f6ea8', d: '#30274a' }
};
const TN_KUPFER = ['#c47f45', '#a8652f', '#e2a867'];
// Höhe der Kupferkugel über der Plattform, Windungen der Spule
const tnSpule = (st) => 4 + st;
const tnKugelH = (st) => 0.34 + tnSpule(st) * 0.074 + 0.2;
const tnSeelenH = (st) => 0.72 + st * 0.045;

// --- Formen --------------------------------------------------------------------------------------------------------------------------
// achteckiger Schaft (r0 unten, r1 oben), Deckel oben; die Normalen laufen an den Kanten leicht zusammen (Umriss bleibt geschlossen)
const tnAcht = (r0, r1, h, n = 8) => geo3(`tnacht${r0},${r1},${h},${n}`, () => {
  const pos = [];
  const nor = [];
  const P = (i, r, y) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
  const ny = (r0 - r1) / h;
  for (let i = 0; i < n; i++) {
    const [A, B, C, D] = [P(i - 1, r0, 0), P(i, r0, 0), P(i, r1, h), P(i - 1, r1, h)];
    const m = (i / n) * Math.PI * 2;
    const N = (p) => {
      const l = Math.hypot(p[0], p[2]) || 1;
      const v = new THREE.Vector3(Math.sin(m) * 0.78 + (p[0] / l) * 0.22, ny, Math.cos(m) * 0.78 + (p[2] / l) * 0.22).normalize();
      return [v.x, v.y, v.z];
    };
    for (const p of [A, B, C, A, C, D]) { pos.push(...p); nor.push(...N(p)); }
    pos.push(0, h, 0, ...D, ...C);
    nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
});
// gezackter Blitz als flache Platte (Banner, Wetterfahne)
const tnZacke = (h, t) => geo3(`tnzacke${h},${t}`, () => {
  const s = new THREE.Shape([[0.08, 0.5], [-0.24, -0.04], [-0.02, -0.02], [-0.12, -0.5], [0.24, 0.1], [0.03, 0.08], [0.2, 0.5]].map(([x, y]) => new THREE.Vector2(x * h, y * h)));
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
});
// Banner wie an den anderen Türmen, mit dem Zeichen der Art
function tnBanner(b, M, y, f, farbe, rand, ai, w = 0.34, h = 0.86) {
  b.add(ztKante(w + 0.1, 0.045, 0.06), rand, { parent: M, p: [0, y, f + 0.03] });
  for (const s of [-1, 1]) b.add(sphere3(0.034, 6, 5), rand, { parent: M, p: [s * (w / 2 + 0.05), y, f + 0.03], mat: 'detail' });
  b.add(ztTuch(w, h, 0.14), rand, { parent: M, p: [0, y - 0.01, f + 0.03], mat: 'detail' });
  b.add(ztTuch(w - 0.07, h - 0.05, 0.14), farbe, { parent: M, p: [0, y - 0.01, f + 0.036], mat: 'detail', shade: 0.25 });
  const F = ztLage(M, [0, y - h * 0.44, f + 0.045]);
  if (ai === 4) b.add(tnZacke(0.32, 0.012), '#fff3b0', { parent: F, mat: 'glow' });
  else if (ai === 5) {
    for (const [x, q, s] of [[0, 0.02, 0.15], [-0.07, -0.08, 0.1], [0.07, -0.08, 0.1]]) b.add(ztFase(s, s * 0.86, 0.02, 0.008), rand, { parent: F, p: [x, q, 0], r: [0, 0, x * 2], mat: 'detail' });
  } else if (ai === 6) {
    b.add(horn3(0.24, 0.05, 5), '#ffb347', { parent: F, p: [0, -0.12, 0], s: [1, 1, 0.2], mat: 'glow' });
    for (const s of [-1, 1]) for (const k of [0, 1]) b.add(horn3(0.15 - k * 0.04, 0.026, 4), rand, { parent: F, p: [s * (0.03 + k * 0.035), -0.1 + k * 0.02, 0.002], r: [0, 0, -s * (0.55 + k * 0.4)], s: [1, 1, 0.3], mat: 'detail' });
  } else {
    b.add(ztRaute(0.13, 0.24, 0.02), '#d9b8ff', { parent: F, mat: 'glow' });
    for (const s of [-1, 1]) b.add(ztRaute(0.05, 0.1, 0.014), '#a878f0', { parent: F, p: [s * 0.1, -0.02, 0], mat: 'glow' });
  }
}
// Kette aus n Gliedern zwischen zwei Punkten, hängt um d durch
function tnKette(b, M, a, z, n, d, r, farbe) {
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    const q = [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k - d * 4 * k * (1 - k), a[2] + (z[2] - a[2]) * k];
    b.add(torus3(r, r * 0.34, Math.PI * 2, 4, 7), farbe, { parent: M, p: q, r: [i % 2 ? Math.PI / 2 : 0, Math.atan2(z[0] - a[0], z[2] - a[2]) + Math.PI / 2, 0], s: [1.25, 0.9, 1], mat: 'detail' });
  }
}

// --- Gewitterturm ----------------------------------------------------------------------------------------------------------------------
// Achteckiger Turm aus blauem Schiefer. Vier Kupferleiter laufen auf weißen Isolatoren den Schaft hinauf, oben steht die Spule mit
// der Kugel zwischen gebogenen Fangarmen. Ab Stufe 3 Gläser voller Blitz, Stufe 4 Eisen und Nebenspulen, Stufe 5 Gold
function tnBlitzturm(b, M, st, dmg) {
  const H = ZT_PH[4][st];
  const C = TN_STEIN[4];
  const metall = st >= 5 ? ZT_GOLD : TN_KUPFER[0];
  const licht = '#a6dcff';
  const r0 = 0.5;
  const r1 = 0.41;
  const rad = (y) => r0 - (r0 - r1) * (y / H);
  const f = Math.cos(Math.PI / 8);
  b.add(tnAcht(0.62, 0.57, 0.18), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(r0, r1, +(H - 0.08).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.12 }));
  // Metallbänder mit Nieten
  for (const y of st >= 4 ? [0.24, 0.98, H - 0.5] : [0.98, H - 0.5]) {
    const r = rad(y) + 0.035;
    b.add(tnAcht(+r.toFixed(3), +r.toFixed(3), 0.09), st >= 4 && y < 0.5 ? ZT_EISEN : metall, { parent: M, p: [0, y, 0], shine: 0.8 });
    for (let i = 0; i < 8; i++) b.add(sphere3(0.02, 5, 3), '#ffe7bd', { parent: ztDreh(M, (i * Math.PI) / 4), p: [0, y + 0.045, r * f + 0.004], mat: 'detail' });
  }
  ztTuer(b, M, rad(0.3) * f + 0.005, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const A = ztDreh(M, a);
    ztScharte(b, A, 0.68, rad(0.68) * f + 0.004, C, licht, 0.9);
    ztScharte(b, A, H * 0.66, rad(H * 0.66) * f + 0.004, C, licht);
  }
  if (st >= 4) tnBanner(b, M, H - 0.56, rad(H - 0.9) * f + 0.03, '#33417a', st >= 5 ? ZT_GOLD : '#c9d3ea', 4);
  else ztScharte(b, M, H * 0.66, rad(H * 0.66) * f + 0.004, C, licht);
  // Leiter: Kupferrohre über den Schrägkanten, gehalten von weißen Isolatoren
  for (let i = 0; i < 4; i++) {
    if (dmg && i === 0) continue;
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const z = (y) => rad(y) * f + 0.085;
    b.add(tube3([[0, 0.16, z(0.1) + 0.05], [0, 0.4, z(0.4)], [0, H * 0.6, z(H * 0.6)], [0, H - 0.34, z(H - 0.34) + 0.02], [0, H - 0.08, z(H) + 0.16], [0, H + 0.16, 0.6]], 0.026, 0.026, 12, 6), metall, { parent: A, shine: 0.9 });
    for (const y of [0.52, H * 0.52, H - 0.44]) {
      b.add(cyl3(0.05, 0.058, 0.07, 9), '#f3ecdc', { parent: A, p: [0, y, z(y)] });
      b.add(cyl3(0.038, 0.038, 0.11, 8), '#cfc4ad', { parent: A, p: [0, y, z(y)], mat: 'detail' });
    }
    b.add(cyl3(0.075, 0.095, 0.1, 9), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, 0.05, z(0.1) + 0.05] }));
  }
  // Krone, darauf die Spule: Isolator aus drei Tellern, Kern, Windungen
  ztRundkrone(b, M, C, H, 0.62, 0.41, 8, { dmg });
  const y0 = H + 0.03;
  b.add(cyl3(0.3, 0.33, 0.06, 14), ZT_EISEN, { parent: M, p: [0, y0 + 0.03, 0] });
  b.add(lathe3('tniso', [[0.12, 0], [0.24, 0.03], [0.25, 0.06], [0.13, 0.09], [0.21, 0.12], [0.22, 0.15], [0.12, 0.18], [0.18, 0.21], [0.19, 0.24], [0.1, 0.27]], 14), '#f6f0e2', { parent: M, p: [0, y0 + 0.05, 0], shine: 0.35 });
  const n = tnSpule(st);
  const ys = y0 + 0.33;
  b.add(cyl3(0.09, 0.13, +(n * 0.074 + 0.04).toFixed(3), 9), '#2f2b36', { parent: M, p: [0, ys + n * 0.037, 0], mat: 'detail' });
  for (let i = 0; i < n; i++) b.add(torus3(+(0.2 - (0.075 * i) / (n - 1)).toFixed(4), 0.034, Math.PI * 2, 6, 14), TN_KUPFER[i % 2 ? 0 : 2], { parent: M, p: [0, ys + 0.02 + i * 0.074, 0], r: [Math.PI / 2 + 0.05, 0, 0], shine: 1 });
  b.add(cyl3(0.05, 0.07, 0.1, 8), metall, { parent: M, p: [0, ys + n * 0.074 + 0.03, 0], shine: 0.8 });
  // Fangarme rings um die Kugel
  const yk = H + tnKugelH(st);
  const arme = [2, 3, 4, 4, 4][st - 1];
  for (const [i, [, , a]] of ztKreis(arme, 1, st === 1 ? Math.PI / 2 : Math.PI / 4).entries()) {
    if (dmg && i === 0) continue;
    const A = ztDreh(M, a);
    b.add(cyl3(0.07, 0.085, 0.1, 9), '#f3ecdc', { parent: A, p: [0, H + 0.2, 0.52] });
    b.add(tube3([[0, H + 0.2, 0.52], [0, H + 0.42, 0.64], [0, yk - 0.14, 0.62], [0, yk + 0.12, 0.5], [0, yk + 0.24, 0.42]], 0.046, 0.02, 12, 7), st >= 5 ? ZT_GOLD : st >= 4 ? '#5a6172' : TN_KUPFER[1], { parent: A, shine: 0.8 });
    b.add(sphere3(0.05, 9, 7), st >= 5 ? '#fff0c0' : TN_KUPFER[2], { parent: A, p: [0, yk + 0.26, 0.41], shine: 1 });
    if (st >= 4) b.add(ztKante(0.1, 0.12, 0.1), metall, { parent: ztLage(A, [0, H + 0.43, 0.638], [0.16, 0, 0]) });
  }
  // Gläser voller Blitz
  if (st >= 3) for (const [i, [x, z]] of ztKreis(4, 0.47).entries()) {
    if (dmg && i === 0) continue;
    b.add(cyl3(0.075, 0.075, 0.03, 10), ZT_EISEN, { parent: M, p: [x, H + 0.05, z], mat: 'detail' });
    b.add(cyl3(0.062, 0.062, 0.2, 10), '#8fd4ff', { parent: M, p: [x, H + 0.15, z], mat: 'glow' });
    b.add(cyl3(0.07, 0.07, 0.03, 10), metall, { parent: M, p: [x, H + 0.26, z], shine: 0.8 });
    b.add(sphere3(0.03, 7, 5), metall, { parent: M, p: [x, H + 0.3, z], shine: 1 });
  }
  // Nebenspulen auf Konsolen am Schaft
  if (st >= 4) for (const s of [-1, 1]) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    b.add(ztKeil(0.2, 0.26, 0.05, 0.3), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, H * 0.4 - 0.13, rad(H * 0.4) * f - 0.02] }));
    const Q = ztLage(A, [0, H * 0.4 + 0.13, rad(H * 0.4) * f + 0.17]);
    b.add(cyl3(0.1, 0.11, 0.05, 10), '#f3ecdc', { parent: Q, p: [0, 0.025, 0] });
    for (let i = 0; i < 5; i++) b.add(torus3(+(0.08 - i * 0.009).toFixed(3), 0.019, Math.PI * 2, 5, 10), TN_KUPFER[i % 2 ? 0 : 2], { parent: Q, p: [0, 0.07 + i * 0.042, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
    b.add(cyl3(0.04, 0.05, 0.22, 7), '#2f2b36', { parent: Q, p: [0, 0.15, 0], mat: 'detail' });
    b.add(sphere3(0.062, 9, 7), metall, { parent: Q, p: [0, 0.31, 0], shine: 1 });
  }
  if (dmg) ztTurmSchaden(b, M, C, H, 0.44);
}

// --- Golemturm --------------------------------------------------------------------------------------------------------------------------
// Breiter Turm aus groben Blöcken; oben ein Kranz aus Felsen, in dem der Steinriese sitzt, daneben liegen seine Wurfsteine.
// Stufe 1 bemooster Feldstein, 2 mit Balken verstärkt, 3 Eisenbänder, 4 Eisenplatten und Ketten, 5 Marmor mit Gold
const TN_GOLEM = [null,
  { s: '#66705a', h: '#87917a', d: '#434a3b', auge: '#ffe27a', moos: '#7fae3e' },
  { s: '#6e6056', h: '#90816f', d: '#463c35', auge: '#ffd25a', moos: '#6a9a44' },
  { s: '#4f4844', h: '#706762', d: '#302b29', auge: '#ffa63a', eisen: '#5c626c' },
  { s: '#46505e', h: '#66738a', d: '#2b323c', auge: '#8fe0ff', eisen: '#a9b5c5' },
  { s: '#3b3644', h: '#585166', d: '#24202b', auge: '#ffe27a', eisen: '#dcb75c', fels: '#a08552', fels2: '#735c37' } // fels, fels2: Wurfstein (sonst h, s)
];
function tnGolemturm(b, M, st, dmg) {
  const H = ZT_PH[5][st];
  const G = TN_GOLEM[st];
  const C = st === 5 ? { b: BAU3_QUADER, s: '#cdc2a6', h: '#e6ddc6', d: '#a1977c' } : st === 4 ? { b: BAU3_QUADER, s: '#939ca9', h: '#b7c0cc', d: '#6b7480' } : TN_STEIN[5];
  const w0 = 0.56;
  const w1 = 0.5;
  const hb = (y) => w0 - (w0 - w1) * (y / H);
  b.add(ztStumpf(1.3, 1.3, 1.2, 1.2, 0.16), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(w0 * 2, w0 * 2, w1 * 2, w1 * 2, +(H - 0.06).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.16 }));
  // grobe Ecken aus großen Blöcken, jeder etwas anders gedreht
  let k = 0;
  for (const [sx, sz] of ztEcken(1)) for (let y = 0.24; y < H - 0.16; y += 0.27, k++) {
    if (dmg && sx > 0 && sz > 0 && y > H * 0.55) continue;
    const r = mulberry32(k * 31 + 5);
    const g = 0.27 + r() * 0.07;
    b.add(fwStein(k % 6), [C.h, C.s, C.d, mixColor(C.s, C.h, 0.5)][k % 4], ztQ(BAU3_STATUE, { parent: M, p: [sx * (hb(y) - 0.06), y, sz * (hb(y) - 0.06)], s: [g, 0.25, g], r: [(r() - 0.5) * 0.1, r() * 0.5 - 0.25, (r() - 0.5) * 0.1] }));
  }
  ztTuer(b, M, hb(0.3) + 0.005, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), H * 0.6, hb(H * 0.6) + 0.005, C, st >= 3 ? '#ffc46a' : null);
  if (st >= 3) for (const y of [0.92, H - 0.2]) {
    const w = +(hb(y) * 2 + 0.12).toFixed(3);
    b.add(ztKante(w, 0.1, w), G.eisen, { parent: M, p: [0, y, 0], shine: 0.5 });
    for (let s = 0; s < 4; s++) for (const x of [-0.36, -0.12, 0.12, 0.36]) b.add(tinyBox(0.06, 0.06, 0.04), st === 5 ? '#fff0c0' : '#c5cdd8', { parent: ztDreh(M, (s * Math.PI) / 2), p: [x, y, w / 2 + 0.01], mat: 'detail' });
  }
  if (st === 2) {
    // Balkengerüst: Eckpfosten und ein Kranz oben
    for (const [sx, sz] of ztEcken(1)) ztStab(b, M, [sx * 0.63, 0.05, sz * 0.63], [sx * 0.57, H + 0.02, sz * 0.57], 0.055, ZT_HOLZ[1], { kant: true });
    for (let s = 0; s < 4; s++) b.add(ztKante(1.3, 0.12, 0.12), ZT_HOLZ[s], ztQ(BAU3_BALKEN, { parent: ztDreh(M, (s * Math.PI) / 2), p: [0, H - 0.16, 0.6] }));
  }
  if (st >= 4) tnBanner(b, M, H - 0.42, hb(H - 0.7) + 0.03, st === 5 ? '#8a5a1c' : '#39506e', G.eisen, 5, 0.34, 0.74);
  // Kranz: dicke, krumme Steine, vorn etwas niedriger, damit man den Riesen sieht
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.14;
    const vorn = Math.cos(a);
    if (dmg && (i === 1 || i === 2)) continue;
    const r = mulberry32(i * 17 + st * 7);
    const g = 0.32 + r() * 0.08;
    const h = (vorn > 0.4 ? 0.16 : 0.24) + r() * 0.08;
    b.add(fwStein(i % 6), [C.s, C.h, mixColor(C.s, C.d, 0.4)][i % 3], ztQ(BAU3_STATUE, { parent: M, p: [Math.sin(a) * 0.53, H + h * 0.3, vorn * 0.53], s: [g, h + 0.1, 0.24], r: [0, a, (r() - 0.5) * 0.2] }));
    if (G.moos && i % 3 !== 1) b.add(gmNarbe(i & 3), G.moos, { parent: M, p: [Math.sin(a) * 0.54, H + h * 0.82, vorn * 0.54], s: [g * 0.5, 0.09, 0.14], r: [0, a, 0], mat: 'detail' });
  }
  b.add(tinyBox(0.86, 0.05, 0.86), '#4a4238', { parent: M, p: [0, H - 0.02, 0], mat: 'detail' });
  // Wurfsteine hinten rechts auf einer Konsole
  const K = ztLage(M, [-0.56, H - 0.1, -0.5]);
  b.add(ztKante(0.5, 0.09, 0.5), C.h, ztQ(BAU3_STONE, { parent: K }));
  for (const [x, y, z, g, v] of [[-0.1, 0.13, 0.08, 0.13, 0], [0.12, 0.13, 0.1, 0.12, 1], [0, 0.13, -0.12, 0.14, 2], [0.02, 0.3, 0.02, 0.12, 3]]) b.add(rockGeo(v, 1), v % 2 ? G.h : G.s, { parent: K, p: [x, y, z], s: g, r: [v, v * 2, 0] });
  if (st >= 4) for (const s of [-1, 1]) {
    // Ketten vom Kranz zu Ringen in der Wand
    b.add(torus3(0.06, 0.02, Math.PI * 2, 5, 9), G.eisen, { parent: M, p: [s * 0.34, 0.74, hb(0.74) + 0.04] });
    tnKette(b, M, [s * 0.36, H + 0.08, 0.6], [s * 0.34, 0.78, hb(0.74) + 0.05], 9, 0, 0.042, G.eisen);
  }
  if (dmg) ztTurmSchaden(b, M, C, H, hb(H * 0.5) + 0.02);
}

// --- Drachenturm ------------------------------------------------------------------------------------------------------------------------
// Schroffer Fels, um den ein Turm gemauert ist; oben der Horst aus Ästen und Knochen. Mit der Stufe kommen Rippen, Fackeln und ein Goldschatz
const TN_DRACHE = [null,
  // Stufe 1 junger Moosdrache, 2 Kupferdrache, 3 Feuerdrache, 4 schwarzer Glutdrache, 5 goldener Sonnenwyrm
  { drache: 'brut', fur: '#5f8f3e', belly: '#d8dc9a', wings: '#3f6a34', horns: '#e6dcb8', eye: '#ffd34d', fangs: 1 },
  { drache: 'feuer', fur: '#b0713a', belly: '#f0d6a0', wings: '#7c4524', horns: '#efe2c0', eye: '#ffe06a', fangs: 1, glow: 1 },
  { drache: 'feuer', fur: '#b8322a', belly: '#f2c088', wings: '#7a1c1c', horns: '#f0e2c4', eye: '#ffd34d', fangs: 1, tusk: 1, glow: 1 },
  { drache: 'feuer', fur: '#3a3440', belly: '#8a4a34', wings: '#231d2c', horns: '#c9bda8', eye: '#ff7a2a', fangs: 1, tusk: 1, glow: 1 },
  { drache: 'sonne', fur: '#d9a236', belly: '#fff0c4', wings: '#b06a1c', horns: '#fff3cc', eye: '#ffffff', fangs: 1, tusk: 1, glow: 1, tailBlade: '#ffe9a8' }
];
function tnDrachenturm(b, M, st, dmg) {
  const H = ZT_PH[6][st];
  const C = st === 5 ? { b: BAU3_QUADER, s: '#8d7a63', h: '#c2ab86', d: '#5c4c3c' } : TN_STEIN[6];
  const metall = st >= 5 ? ZT_GOLD : ZT_EISEN;
  // Felsen am Fuß, nach oben kleiner werdend, der Turm wächst daraus
  b.add(tnAcht(0.6, 0.56, 0.2), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(0.5, 0.4, +(H - 0.1).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.16 }));
  const F = [[0, 0.52, 0.27, 0.22, 0.44], [1, -0.54, 0.2, 0.2, 0.36], [2, 0.42, -0.42, 0.27, 0.92], [3, -0.4, -0.43, 0.29, 1.12], [4, -0.54, -0.1, 0.19, 0.66], [0, 0.53, -0.1, 0.18, 0.6], [1, -0.18, -0.5, 0.21, 1.42], [2, 0.16, -0.52, 0.18, 1.2]];
  F.slice(0, st >= 2 ? 8 : 6).forEach(([v, x, z, r, h], i) => b.add(gmKlotz(v), [mixColor(C.s, C.d, 0.55), mixColor(C.s, C.d, 0.25), C.s][i % 3], ztQ(BAU3_STONE, { parent: M, p: [x, -0.02, z], s: [r, h, r], r: [z * 0.12, i * 1.3, -x * 0.16], top: C.h, topK: 0.5 })));
  ztTuer(b, M, 0.47, C);
  const licht = st >= 2 ? '#ff9a3a' : null;
  for (const a of [Math.PI / 2, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), H * 0.66, 0.41, C, licht);
  if (st >= 4) tnBanner(b, M, H - 0.5, 0.42, st === 5 ? '#9c2f1e' : '#5a1f1c', st === 5 ? ZT_GOLD : '#c9bda8', 6, 0.32, 0.8);
  else ztScharte(b, M, H * 0.66, 0.41, C, licht);
  // Kratzspuren der Krallen
  for (const [x, y] of [[-0.17, H * 0.78], [0.2, H * 0.44]]) for (const d of [-0.05, 0, 0.05]) b.add(tinyBox(0.016, 0.2, 0.02), '#241c1a', { parent: M, p: [x + d, y + d * 0.6, 0.42 + (H - y) * 0.02], r: [0, 0, 0.3], mat: 'detail' });
  if (st >= 3) for (const y of [0.86, H - 0.34]) b.add(tnAcht(0.48 - y * 0.03, 0.48 - y * 0.03, 0.08), metall, { parent: M, p: [0, y, 0], shine: 0.7 });
  // Plattform: ausladender Fels mit Horst aus Ästen
  b.add(tnAcht(0.4, 0.66, 0.26), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.28, 0] }));
  b.add(tnAcht(0.69, 0.66, 0.1), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.03, 0] }));
  b.add(gmFleck(1), '#6b5236', { parent: M, p: [0, H + 0.075, 0], s: [0.6, 1, 0.6], mat: 'detail' });
  const aeste = ['#7a5a38', '#8f6d46', '#604529', '#a58457'];
  for (let i = 0; i < 18; i++) {
    if (dmg && (i === 0 || i === 1 || i === 17)) continue;
    const a = (i / 18) * Math.PI * 2;
    const r = 0.56 + 0.035 * Math.sin(i * 2.7);
    const l = 0.34 + 0.07 * Math.sin(i * 1.7);
    const y = H + 0.1 + (i % 3) * 0.05;
    const q = a + Math.PI / 2 + 0.28 * Math.sin(i * 3.1);
    const p = [Math.sin(a) * r, y, Math.cos(a) * r];
    ztStab(b, M, [p[0] - Math.sin(q) * l, p[1] - 0.03 * Math.sin(i), p[2] - Math.cos(q) * l], [p[0] + Math.sin(q) * l, p[1] + 0.05 * Math.cos(i * 2), p[2] + Math.cos(q) * l], 0.03 + 0.012 * (i % 2), aeste[i % 4], { seg: 6 });
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.2;
    b.add(ztStumpf(0.05, 0.02, 0.01, 0.01, 0.2), i % 2 ? '#cdb36a' : '#b89a52', { parent: M, p: [Math.sin(a) * 0.42, H + 0.09, Math.cos(a) * 0.42], r: [1.35, a * 2, 0], mat: 'detail' });
  }
  // Eier (Stufe 1 und 2) bzw. Goldschatz am Rand
  if (st <= 2) for (const [x, z, g, c] of [[0.36, 0.34, 0.11, '#e6e0c0'], [0.46, 0.2, 0.095, '#b8cf9a']]) {
    b.add(sphere3(1, 10, 8), c, { parent: M, p: [x, H + 0.17, z], s: [g * 0.8, g, g * 0.8], r: [0.2, 0, -0.25], shine: 0.4 });
    for (const [u, v] of [[0.6, 0.5], [-0.3, 0.8], [0.1, 0.2]]) b.add(sphere3(0.014, 5, 3), '#7a8a52', { parent: M, p: [x + u * g * 0.6, H + 0.17 + (v - 0.4) * g, z + g * 0.66], mat: 'detail' });
  } else for (let i = 0; i < (st - 2) * 9; i++) {
    const a = i * 2.39;
    const r = 0.36 + 0.03 * (i % 6);
    b.add(cyl3(0.045, 0.045, 0.016, 7), i % 3 ? '#f2c545' : '#d99c2a', { parent: M, p: [Math.sin(a) * r, H + 0.1 + 0.018 * (i % 4), Math.cos(a) * r], r: [0.5 * Math.sin(i), 0, 0.5 * Math.cos(i * 2)], shine: 1, mat: i % 2 ? 'detail' : undefined });
  }
  // Rippen eines alten Drachen ragen um den Horst
  if (st >= 3) for (const [i, [, , a]] of ztKreis(6, 1, Math.PI / 6).entries()) {
    if ((dmg && i === 0) || i === 0 || i === 5) continue;
    const A = ztDreh(M, a);
    const h = 0.56 + st * 0.05;
    b.add(tubeProfile3([[0, H - 0.04, 0.62], [0, H + h * 0.4, 0.82], [0, H + h * 0.8, 0.78], [0, H + h * 1.1, 0.6]], [0.055, 0.05, 0.036, 0.008], 10, 7), st === 5 ? '#fff3d8' : '#e2d6ba', { parent: A });
    b.add(ztKante(0.15, 0.12, 0.14), metall, { parent: A, p: [0, H + 0.02, 0.68], shine: 0.6 });
  }
  if (st >= 2) for (const s of [-1, 1]) ztFackel(b, M, s * 0.29, 0.62, 0.45, 3);
  if (dmg) ztTurmSchaden(b, M, C, H, 0.44);
}

// --- Seelenturm --------------------------------------------------------------------------------------------------------------------------
// Schlanker Turm aus Seelenstein: Vier Rippen wachsen aus dem Sockel, laufen am Schaft hinauf und greifen oben als Krallen um die
// schwebende Seele. In den Fugen glimmt es violett; mit der Stufe kommen Kristalle, Laternen an Ketten, Silber und Gold
function tnSeelenturm(b, M, st, dmg) {
  const H = ZT_PH[7][st];
  const C = TN_STEIN[7];
  const metall = st >= 5 ? ZT_GOLD : st >= 3 ? ZT_SILBER : '#8a7ab8';
  const K = kristallPal3('#b98cff', '#1e1250');
  b.add(ztStumpf(1.24, 1.24, 1.16, 1.16, 0.14), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(1.0, 1.0, 0.92, 0.92, 0.18), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.14, 0] }));
  const hb = (y) => 0.36 - 0.1 * (y / H);
  b.add(ztStumpf(0.72, 0.72, 0.52, 0.52, +(H - 0.3).toFixed(3)), C.s, ztQ(BAU3_SEELE, { parent: M, p: [0, 0.3, 0], shade: 0.12 }));
  // glühende Risse auf jeder Seite, oben heller
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    const Z = [[0, 0.98], [0.05, 1.2], [-0.03, 1.4], [0.02, H - 0.34]];
    if (s) Z.unshift([0.03, 0.5], [-0.05, 0.74]);
    for (let i = 0; i + 1 < Z.length; i++) {
      const [x, y] = Z[i];
      const [u, v] = Z[i + 1];
      if (v <= y) continue;
      const m = [(x + u) / 2, (y + v) / 2];
      b.add(tinyBox(0.028, +(Math.hypot(u - x, v - y) + 0.02).toFixed(3), 0.02), i % 2 ? '#c9a0ff' : '#a878f0', { parent: A, p: [m[0], m[1], hb(m[1] - 0.3) + 0.006], r: [-0.05, 0, -Math.atan2(u - x, v - y)], mat: 'glow' });
    }
  }
  ztTuer(b, M, 0.395, C);
  // Rippen: vom Sockel am Schaft hinauf, oben als Krallen nach innen
  const ys = H + tnSeelenH(st);
  const weit = 0.5 + st * 0.012;
  ztKreis(4, 1, Math.PI / 4).forEach(([, , a], i) => {
    const A = ztDreh(M, a);
    const bruch = dmg && i === 0;
    const P = [[0, 0.1, 0.72], [0, 0.5, 0.58], [0, H * 0.62, 0.46], [0, H - 0.06, 0.5], [0, H + 0.34, weit + 0.1], [0, ys + 0.06, weit + 0.06], [0, ys + 0.36, weit - 0.2]];
    const Rr = [0.1, 0.085, 0.07, 0.075, 0.066, 0.045, 0.008];
    b.add(tubeProfile3(bruch ? P.slice(0, 5) : P, bruch ? [0.1, 0.085, 0.07, 0.075, 0.05] : Rr, 20, 6), C.d, { parent: A, shade: 0.1 });
    // Grate auf dem Rücken der Rippe
    for (const [y, z, g] of [[0.46, 0.67, 0.13], [0.86, 0.6, 0.12], [H * 0.72, 0.55, 0.11], [H + 0.16, weit + 0.12, 0.12]]) b.add(horn3(g, 0.034, 5), C.h, { parent: A, p: [0, y, z], r: [1.15, 0, 0], mat: 'detail' });
    if (!bruch) b.add(horn3(0.17, 0.03, 6), '#d9b8ff', { parent: A, p: [0, ys + 0.28, weit - 0.13], r: [-0.75, 0, 0], mat: 'glow' });
    if (st >= 3) b.add(ztKante(0.17, 0.09, 0.17), metall, { parent: ztLage(A, [0, H - 0.04, 0.5], [0.1, 0, 0]), shine: 0.8 });
    // Kristalle am Fuß
    kristall3(b, ztLage(A, [0.12, 0.1, 0.64], [0.42, i, -0.3]), 0.06 + st * 0.006, 0.18 + 0.03 * st, K, { v: i & 3, tip: 1.8, lod: 1 });
    if (st >= 2) kristall3(b, ztLage(A, [-0.13, 0.1, 0.6], [0.3, i, 0.35]), 0.045, 0.14 + 0.02 * st, K, { v: (i + 1) & 3, tip: 1.8, lod: 1 });
    // Laternen an Ketten
    if (st >= 4 && !bruch) {
      const z = weit + 0.13;
      tnKette(b, A, [0, H + 0.3, z], [0, H - 0.06, z + 0.03], 4, 0, 0.026, metall);
      b.add(cyl3(0.05, 0.06, 0.03, 8), metall, { parent: A, p: [0, H - 0.08, z + 0.03], mat: 'detail' });
      b.add(sphere3(0.05, 8, 6), '#d9b8ff', { parent: A, p: [0, H - 0.15, z + 0.03], s: [1, 1.2, 1], mat: 'glow' });
      b.add(cyl3(0.055, 0.03, 0.03, 8), metall, { parent: A, p: [0, H - 0.22, z + 0.03], mat: 'detail' });
    }
  });
  // Kapitell mit Schale, darin glimmt es
  b.add(ztStumpf(0.5, 0.5, 0.86, 0.86, 0.2), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.2, 0] }));
  b.add(ztKante(0.94, 0.1, 0.94), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, H + 0.04, 0] }));
  if (st >= 3) b.add(ztKante(0.98, 0.035, 0.98), metall, { parent: M, p: [0, H + 0.02, 0], shine: 0.8 });
  b.add(lathe3('tnschale', [[0.12, 0], [0.24, 0.03], [0.32, 0.12], [0.34, 0.18], [0.29, 0.18], [0.22, 0.1]], 14), metall, { parent: M, p: [0, H + 0.08, 0], shine: 0.7 });
  b.add(sphere3(1, 12, 6), '#c9a0ff', { parent: M, p: [0, H + 0.2, 0], s: [0.26, 0.07, 0.26], mat: 'glow' });
  if (st >= 4) tnBanner(b, M, H - 0.32, 0.31, '#3b2468', metall, 7, 0.3, 0.76);
  if (dmg) ztTurmSchaden(b, M, C, H, 0.36);
}
// Ruine: Stumpf wie bei den anderen Türmen, dazu Reste der Art
function tnRuine(b, M, ai, st, k) {
  const G = TN_GOLEM[st];
  const C = ai === 5 ? { b: BAU3_QUADER, s: G.s, h: G.h, d: G.d } : TN_STEIN[ai];
  ztTurmRuine(b, M, ai, st, k, C);
  if (ai === 4) {
    for (const [x, y, z, r, a, e] of [[0.1, 0.32, 0.1, 0.17, 1.2, 0.4], [0.18, 0.28, 0.2, 0.15, 1.9, 1.0], [-0.42, 0.06, 0.6, 0.16, 1.5, 0.2]]) b.add(torus3(r, 0.034, Math.PI * 1.7, 6, 12), TN_KUPFER[0], { parent: M, p: [x, y, z], r: [a, e, 0], shine: 0.9 });
    b.add(sphere3(0.15, 10, 8), TN_KUPFER[2], { parent: M, p: [0.52, 0.13, 0.5], shine: 1 });
    b.add(tube3([[-0.1, 0.24, 0.2], [0.05, 0.5, 0.32], [0.26, 0.42, 0.52], [0.4, 0.14, 0.64]], 0.03, 0.02, 8, 6), TN_KUPFER[1], { parent: M });
  } else if (ai === 5) {
    // der Riese liegt in Stücken davor, die Augen sind aus
    b.add(fwStein(1), G.h, ztQ(BAU3_STATUE, { parent: M, p: [0.42, 0.19, 0.56], s: [0.36, 0.32, 0.34], r: [0.3, 0.5, 0.35] }));
    for (const s of [-1, 1]) b.add(sphere3(0.03, 6, 5), '#2a241e', { parent: ztLage(M, [0.42, 0.19, 0.56], [0.3, 0.5, 0.35]), p: [s * 0.08, 0.02, 0.19], mat: 'detail' });
    for (const [x, y, z, g, r] of [[-0.46, 0.14, 0.5, 0.26, 0.4], [0.02, 0.34, 0.1, 0.3, 1.2], [-0.14, 0.12, 0.66, 0.2, 2.2]]) b.add(fwStein((g * 20) | 0), G.s, ztQ(BAU3_STATUE, { parent: M, p: [x, y, z], s: g, r: [r * 0.3, r, 0.2] }));
  } else if (ai === 6) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.39 + k;
      const r = 0.2 + (i % 3) * 0.17;
      ztStab(b, M, [Math.cos(a) * r - 0.2, 0.3 + (i % 3) * 0.05, Math.sin(a) * r], [Math.cos(a) * r + 0.22, 0.26 + (i % 2) * 0.1, Math.sin(a) * r + 0.14], 0.03, ['#7a5a38', '#8f6d46', '#604529'][i % 3], { seg: 6 });
    }
    b.add(tubeProfile3([[0.4, 0.05, 0.4], [0.62, 0.3, 0.44], [0.6, 0.62, 0.36], [0.4, 0.8, 0.28]], [0.05, 0.045, 0.03, 0.008], 8, 6), '#e2d6ba', { parent: M });
  } else {
    const K = kristallPal3('#b98cff', '#1e1250');
    [[0.1, 0.28, 0.14, 1.1, 0.5, 0.11, 0.34], [-0.44, 0.06, 0.56, 1.3, 2, 0.08, 0.26], [0.5, 0.06, 0.46, 1.25, 1, 0.075, 0.24]].forEach(([x, y, z, n, a, r, h], i) => kristall3(b, ztLage(M, [x, y, z], [n, a, 0]), r, h, K, { v: i, both: true, tip: 1.8, tipLow: 1, lod: 1 }));
    b.add(tubeProfile3([[-0.3, 0.1, 0.5], [-0.1, 0.5, 0.6], [0.24, 0.56, 0.58], [0.5, 0.2, 0.66]], [0.07, 0.06, 0.045, 0.01], 10, 6), TN_STEIN[7].d, { parent: M });
  }
}
// fester Turm in 3D (PROP3.zhturm)
function tnTurm3(b, M, R, k) {
  if (R.kap) return tnRuine(b, M, R.ai, R.st, k);
  return [tnBlitzturm, tnGolemturm, tnDrachenturm, tnSeelenturm][R.ai - 4](b, M, R.st, R.dmg);
}
// Höhe, aus der der Turm trifft (zuSpitzeH): Kupferkugel, Wurfhand, Maul des Drachen, Seele
function tnSpitzeH(ai, st) {
  const H = ZT_PH[ai][st];
  if (ai === 4) return H + tnKugelH(st);
  if (ai === 5) return H + 1.05 * TN.gr[5][st];
  if (ai === 6) return H + 0.1 + 0.95 * TN.gr[6][st];
  return H + tnSeelenH(st);
}
// Schatten am Boden (ztWirft3, zuhause-tuerme.js)
function tnWirft3(ai, st, x, z, rq, { wurf, spitze, stab, saum }) {
  const H = ZT_PH[ai][st];
  if (ai === 4) {
    const V = ztVieleck(x, z, 0.5, 8);
    wurf(ztVieleck(x, z, 0.46, 8), 0, H);
    wurf(ztVieleck(x, z, 0.62, 8), H - 0.1, H + 0.3);
    wurf(ztVieleck(x, z, 0.2, 8), H + 0.3, H + tnKugelH(st) - 0.1);
    wurf(ztVieleck(x, z, 0.19, 8), H + tnKugelH(st) - 0.12, H + tnKugelH(st) + 0.14);
    for (const [px, pz] of ztEcken(0.42)) stab(px, pz, H + 0.2, px * 0.8, pz * 0.8, H + tnKugelH(st) + 0.24, 0.05);
    return saum(V);
  }
  if (ai === 5) {
    const g = TN.gr[5][st];
    wurf(ztViereck(x, z, 0.56), 0, H + 0.12);
    wurf(ztVieleck(x, z, 0.42 * g, 8), H, H + 0.95 * g);
    for (const s of [-1, 1]) { const [px, pz] = zuUm(s * 0.56 * g, 0.1, rq); wurf(ztVieleck(x + px, z + pz, 0.17 * g, 6), H + 0.1, H + 0.9 * g); }
    return saum(ztViereck(x, z, 0.62));
  }
  if (ai === 6) {
    wurf(ztVieleck(x, z, 0.54, 8), 0, H * 0.5);
    wurf(ztVieleck(x, z, 0.42, 8), 0, H);
    wurf(ztVieleck(x, z, 0.68, 8), H - 0.1, H + 0.16);
    const g = TN.gr[6][st];
    const [bx, bz] = zuUm(0, -0.05, rq);
    wurf(ztVieleck(x + bx, z + bz, 0.27 * g, 8), H + 0.35 * g, H + 0.8 * g);
    const [kx, kz] = zuUm(0, 0.62 * g, rq);
    stab(...zuUm(0, 0.3 * g, rq), H + 0.7 * g, kx, kz, H + 1.0 * g, 0.12 * g);
    for (const s of [-1, 1]) { const [px, pz] = zuUm(s * 0.5 * g, -0.12 * g, rq); stab(bx, bz, H + 0.75 * g, px, pz, H + 1.05 * g, 0.16 * g); }
    return saum(ztVieleck(x, z, 0.6, 8));
  }
  const h = tnSeelenH(st);
  wurf(ztViereck(x, z, 0.5), 0, 0.32);
  wurf(ztViereck(x, z, 0.3), 0, H);
  wurf(ztViereck(x, z, 0.44), H - 0.1, H + 0.12);
  spitze(ztViereck(x, z, 0.17), x, z, H + h, H + h + 0.42);
  for (const [px, pz] of ztEcken(0.4)) {
    stab(px * 1.2, pz * 1.2, 0.1, px * 0.9, pz * 0.9, H, 0.08);
    stab(px * 0.9, pz * 0.9, H, px * 1.05, pz * 1.05, H + h, 0.06);
    stab(px * 1.05, pz * 1.05, H + h, px * 0.5, pz * 0.5, H + h + 0.34, 0.04);
  }
  return saum(ztViereck(x, z, 0.6));
}
// Kram am Fuß (fwTurm, zuhause-feinwerk.js): E sind die vier Ecken neben dem Turm
function tnFein(b, M, ai, st, v, E) {
  const [[x0, z0], [x1, z1], [x2, z2], [x3, z3]] = E;
  if (ai === 4) {
    // Kupferdrahtrolle, Glaskolben in einer Kiste, Erdspieß mit Kabel
    const R = ztLage(M, [x0, 0.15, z0], [0, 0.5, Math.PI / 2]);
    for (const s of [-1, 1]) b.add(cyl3(0.15, 0.15, 0.03, 12), '#a5753f', ztQ(BAU3_HOLZ, { parent: R, p: [0, s * 0.1, 0] }));
    for (let i = 0; i < 4; i++) b.add(torus3(0.095, 0.024, Math.PI * 2, 5, 12), TN_KUPFER[i % 3], { parent: R, p: [0, -0.066 + i * 0.044, 0], r: [Math.PI / 2, 0, 0], shine: 0.8 });
    b.add(tube3([[x0 + 0.1, 0.05, z0 + 0.08], [x0 + 0.34, 0.025, z0 + 0.1], [x0 + 0.5, 0.03, z0 - 0.02], [x0 + 0.62, 0.05, z0 - 0.12]], 0.014, 0.014, 10, 5), TN_KUPFER[0], { parent: M, mat: 'detail' });
    fwKiste(b, M, x1, z1, 0.32, 0.3);
    for (const [dx, dz, h] of [[-0.07, 0.04, 0.17], [0.07, 0.05, 0.13], [0, -0.07, 0.2]]) {
      b.add(cyl3(0.045, 0.045, h, 8), '#9fdcff', { parent: M, p: [x1 + dx, 0.29 + h / 2, z1 + dz], mat: 'glow' });
      b.add(cyl3(0.05, 0.05, 0.03, 8), TN_KUPFER[1], { parent: M, p: [x1 + dx, 0.3 + h, z1 + dz], mat: 'detail' });
    }
    ztStab(b, M, [x2, 0, z2], [x2 + 0.03, 1.1, z2], 0.026, '#5a6172', { seg: 6 });
    b.add(horn3(0.2, 0.034, 6), TN_KUPFER[2], { parent: M, p: [x2 + 0.03, 1.08, z2], shine: 1 });
    b.add(tube3([[x2 + 0.02, 0.9, z2], [x2 - 0.12, 0.6, z2 + 0.06], [x2 - 0.24, 0.5, z2 + 0.2]], 0.014, 0.014, 8, 5), TN_KUPFER[0], { parent: M, mat: 'detail' });
    fwFass(b, M, x3, z3, 0.6);
    fwLaterne(b, M, 0.31, 0.72, 0.47, '#35322f', '#a6dcff');
  } else if (ai === 5) {
    const G = TN_GOLEM[st];
    // herabgefallene Felsen, Spitzhacke, Gras und Pilze
    for (const [x, y, z, g, k] of [[x0, 0.09, z0, 0.2, 0], [x0 + 0.24, 0.05, z0 + 0.08, 0.12, 1], [x2, 0.1, z2, 0.21, 2], [x2 - 0.2, 0.06, z2 + 0.2, 0.13, 3], [x3 + 0.05, 0.08, z3, 0.17, 4]]) b.add(rockGeo(k, 1), k % 2 ? G.h : G.s, { parent: M, p: [x, y, z], s: g, r: [k, k * 2 + v, 0] });
    ztStab(b, M, [x1 + 0.12, 0.02, z1 + 0.04], [x1 - 0.1, 0.66, z1 - 0.22], 0.022, '#8a6440', { kant: true, o: { mat: 'detail' } });
    b.add(tubeProfile3([[-0.2, -0.05, 0], [-0.08, 0.03, 0], [0.08, 0.03, 0], [0.2, -0.05, 0]], [0.008, 0.026, 0.026, 0.008], 8, 5), '#8d959f', { parent: ztLage(M, [x1 - 0.1, 0.66, z1 - 0.22], [0, 0.8, 0]), shine: 0.6 });
    for (const [dx, dz, g] of [[0.02, 0.02, 0.13], [0.16, -0.1, 0.09]]) b.add(rockGeo(3, 0), G.d, { parent: M, p: [x1 + dx, 0.05, z1 + dz], s: g });
    if (st < 4) { fwPilze(b, M, x3 + 0.18, z3 + 0.2, 1.2); fwBlumen(b, M, x2 + 0.05, z2 + 0.36, 4, v, 0.8, 0.12); } else fwKiste(b, M, x3 - 0.02, z3 + 0.02, 0.28, 0.4);
  } else if (ai === 6) {
    // abgenagte Knochen, ein Schädel, verbeulter Schild; ab Stufe 3 eine Truhe voller Gold
    const kn = '#e8dfc6';
    for (const [x, z, r, l] of [[x0, z0, 0.5, 0.3], [x0 + 0.14, z0 + 0.1, 1.7, 0.26], [x2, z2, 2.4, 0.32]]) {
      const Q = ztLage(M, [x, 0.04, z], [0, r, 0]);
      b.add(gmQ(+l.toFixed(3), 0.035, 0.035), kn, { parent: Q, mat: 'detail' });
      for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(sphere3(0.027, 6, 4), kn, { parent: Q, p: [s * l * 0.5, 0, q * 0.02], mat: 'detail' });
    }
    const S = ztLage(M, [x1, 0.1, z1], [0.1, -0.5, 0.06]);
    b.add(sphere3(1, 9, 7), kn, { parent: S, s: [0.1, 0.095, 0.12] });
    b.add(gmQ(0.11, 0.05, 0.12), '#d8cdae', { parent: S, p: [0, -0.05, 0.07] });
    for (const s of [-1, 1]) {
      b.add(sphere3(0.026, 6, 5), '#2a211c', { parent: S, p: [s * 0.042, 0.01, 0.1], mat: 'detail' });
      ztStab(b, S, [s * 0.08, 0.05, -0.02], [s * 0.2, 0.14, 0.04], 0.022, '#cbbd97', { seg: 5 });
    }
    const D = ztLage(M, [x3 + 0.14, 0.2, z3 + 0.2], [-0.5, Math.PI * 1.25, 0]);
    b.add(cyl3(0.2, 0.2, 0.035, 12), '#7a5a3a', ztQ(BAU3_HOLZ, { parent: D, r: [Math.PI / 2, 0, 0] }));
    b.add(torus3(0.2, 0.022, Math.PI * 2, 5, 14), ZT_EISEN, { parent: D, mat: 'detail' });
    b.add(sphere3(0.05, 8, 5), ZT_EISEN, { parent: D, p: [0, 0, 0.02], mat: 'detail' });
    if (st >= 3) {
      const K = ztLage(M, [x2, 0, z2 + 0.02], [0, 0.4, 0]);
      b.add(gmQ(0.36, 0.2, 0.26), '#7d4f2a', ztQ(BAU3_BRETTER, { parent: K, p: [0, 0.1, 0] }));
      for (const s of [-0.14, 0, 0.14]) b.add(gmQ(0.03, 0.21, 0.275), st >= 5 ? ZT_GOLD : ZT_EISEN, { parent: K, p: [s, 0.1, 0], mat: 'detail' });
      b.add(gmQ(0.36, 0.05, 0.26), '#8f5e34', ztQ(BAU3_BRETTER, { parent: K, p: [0, 0.3, -0.13], r: [-1.1, 0, 0] }));
      for (let i = 0; i < 12; i++) b.add(cyl3(0.04, 0.04, 0.014, 7), i % 3 ? '#f2c545' : '#d99c2a', { parent: K, p: [Math.sin(i * 2.4) * 0.12, 0.21 + 0.014 * (i % 4), Math.cos(i * 2.4) * 0.08], r: [0.4 * Math.sin(i), 0, 0.4 * Math.cos(i)], mat: 'detail' });
    }
  } else {
    // Kerzen, kleine Seelenkristalle, leuchtende Blumen, eine Urne
    const K = kristallPal3('#b98cff', '#1e1250');
    for (const [dx, dz, h] of [[0, 0, 0.2], [0.1, 0.05, 0.13], [-0.09, 0.06, 0.15]]) {
      b.add(cyl3(0.032, 0.036, h, 7), '#efe4d2', { parent: M, p: [x0 + dx, h / 2 + 0.01, z0 + dz] });
      b.add(horn3(0.085, 0.024, 6), '#d9a8ff', { parent: M, p: [x0 + dx, h + 0.012, z0 + dz], mat: 'glow' });
    }
    [[x1, z1, 0.1, 0.3, 0.1], [x1 + 0.13, z1 + 0.06, 0.05, 0.16, 0.5], [x1 - 0.12, z1 + 0.07, 0.055, 0.18, -0.45], [x3, z3, 0.08, 0.22, 0.2]].forEach(([x, z, r, h, n], i) => kristall3(b, ztLage(M, [x, 0, z], [0.1, i * 1.3, -n]), r, h, K, { v: i & 3, tip: 1.8, lod: 1 }));
    b.add(lathe3('tnurne', [[0.05, 0], [0.12, 0.05], [0.14, 0.16], [0.08, 0.28], [0.1, 0.32], [0.075, 0.32], [0, 0.28]], 11), '#6a5a92', { parent: M, p: [x2, 0, z2], shine: 0.4 });
    b.add(torus3(0.135, 0.012, Math.PI * 2, 4, 12), st >= 5 ? ZT_GOLD : ZT_SILBER, { parent: M, p: [x2, 0.15, z2], r: [Math.PI / 2, 0, 0], mat: 'detail' });
    for (let i = 0; i < 5; i++) {
      const a = i * 1.7 + v;
      const [x, z, h] = [x3 + 0.3 + Math.cos(a) * 0.12, z3 + 0.1 + Math.sin(a) * 0.12, 0.13 + 0.03 * (i % 3)];
      b.add(gmQ(0.012, h, 0.012), '#5a7a4a', { parent: M, p: [x, h / 2, z], mat: 'detail' });
      b.add(sphere3(0.032, 6, 4), i % 2 ? '#d9b8ff' : '#b48cff', { parent: M, p: [x, h + 0.01, z], s: [1, 0.7, 1], mat: 'glow' });
    }
    fwLaterne(b, M, 0.31, 0.72, 0.4, st >= 5 ? '#c79a3c' : '#4a4060', '#d9b8ff');
  }
}
