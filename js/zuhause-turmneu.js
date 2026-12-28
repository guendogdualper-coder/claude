'use strict';
// =====================================================================
// Vier neue Türme (seit 16.67, docs/zuhause.md Teil 21): Gewitterturm, Golemturm, Drachenturm und Seelenturm.
// Es gibt sie erst ab höheren Stufen der Mainbase, und von jeder Art nur wenige (ZU.arten[…].je).
//
// - Gewitterturm (Art 4): Spule mit kreisenden Reifen. Der Blitz springt von Plünderer zu Plünderer.
// - Golemturm (Art 5): Ein Steinriese sitzt bis zur Hüfte im Turm und wirft Felsen.
// - Drachenturm (Art 6): Auf dem Horst sitzt ein echter Drache (derselbe Körper wie die Flugdrachen, drei-flugdrache.js), je Stufe
//   ein anderer. Er speit Feuer über alle, die vor ihm stehen.
// - Seelenturm (Art 7): Zwischen vier steinernen Krallen schwebt eine Seele. Ihr Strahl wird stärker, je länger er trifft.
//
// Jede Art hat fünf Formen (seit 16.70 mit eigenem Umriss, Baustoff und Licht je Form). Die Baustoffe stehen in TN_BLITZ, TN_FELS und
// TN_SEELST, die Höhen in ZT_PH, die Schatten in tnWirft3, die Reste eines eingeschlagenen Turms in tnRuine.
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
ZT_PH.push([0], [0, 1.85, 2.1, 2.4, 2.65, 2.95], [0, 1.45, 1.6, 1.75, 1.95, 2.15], [0, 1.55, 1.8, 2.1, 2.4, 2.75], [0, 1.75, 2.05, 2.35, 2.65, 3.0]);
const TN = {
  farben: { 4: ['#bfe4ff', '#ffffff', '#c9a8ff'], 5: ['#b9ad95', '#8e8270', '#e8dcc0'], 6: ['#ff8a3a', '#ffd36a', '#ffffff'], 7: ['#c9a0ff', '#efe0ff', '#8f5cf0'] },
  // Figur: Größe je Stufe
  gr: { 5: [0, 0.86, 0.94, 1.02, 1.1, 1.2], 6: [0, 0.6, 0.74, 0.88, 0.98, 1.08] },
  modelle: new Map(), gen: -1
};
// eine der neuen Arten?
const tnNeu = (ai) => ai > 3;
// Steinfarben des Golemturms (Form 1 und 2, die anderen in TN_GBAU): s Seite, h hell, d dunkel. Die anderen haben je Form eigene (TN_BLITZ, TN_FELS, TN_SEELST)
const TN_STEIN = { b: BAU3_QUADER, s: '#8a7f6b', h: '#b0a48b', d: '#625947' };
const TN_KUPFER = ['#c47f45', '#a8652f', '#e2a867'];
// Höhe der Kupferkugel über der Plattform, Windungen der Spule
const tnSpule = (st) => 4 + st;
const tnKugelH = (st) => 0.34 + tnSpule(st) * 0.074 + 0.2;
// Fangarme des Gewitterturms je Form: Zahl, erster Winkel, Abstand der Spitzen von der Mitte, Höhe über der Kugel. Auch die kleinen
// Blitze springen dorthin (tnGewitter3, zuhause-turmzauber.js; tn2Wesen, zuhause-turmneu2d.js)
const TN_ARM = [null,
  { n: 2, a: Math.PI / 2, r: 0.42, h: 0.26 },
  { n: 3, a: Math.PI / 3, r: 0.44, h: 0.28 },
  { n: 4, a: Math.PI / 4, r: 0.52, h: 0.28 },
  { n: 4, a: 0, r: 0.52, h: 0.32 },
  { n: 4, a: Math.PI / 4, r: 0.58, h: 0.44 }
];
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
// Fünf Formen (seit 16.70 sehr verschieden): 1 Funkenturm – gemauerter Fuß, Fachwerk, eine Drahtspule · 2 Blitzturm – blauer Schiefer,
// Kupferbänder, Leiter auf Isolatoren, Nebenspulen · 3 Gewitterturm – dunkler Schiefer, grünes Kupferdach, leuchtende Blitzröhren und ein
// großer Fangreif · 4 Sturmturm – genieteter Stahl mit vier Masten · 5 Donnerzitadelle – Marmor und Gold, Türmchen und eine Zackenkrone
const TN_BLITZ = [null,
  { b: BAU3_QUADER, s: '#8b867a', h: '#b8b2a2', d: '#605c54' },
  { b: BAU3_RUND, s: '#5f6b89', h: '#8d99b8', d: '#3f4863' },
  { b: BAU3_RUND, s: '#434d7d', h: '#7c89c0', d: '#2a3055' },
  { b: BAU3_STAHL, s: '#5b6780', h: '#8c9ab2', d: '#343b4a' },
  { b: BAU3_MARMOR, s: '#ece4d3', h: '#fbf6ea', d: '#b7ac95' }
];
const TN_PATINA = ['#4d8f7e', '#356b60', '#74b6a0'];
// Spule: Sockel, Isolator, Kern und n Windungen; o: metall, kern (leuchtet), holz (einfacher Klotz statt Porzellan)
function tnWicklung(b, M, y0, n, o) {
  if (o.holz) {
    b.add(cyl3(0.17, 0.2, 0.12, 9), ZT_HOLZ[1], ztQ(BAU3_HOLZ, { parent: M, p: [0, y0 + 0.06, 0] }));
    for (const [y, r] of [[0.15, 0.15], [0.21, 0.13], [0.27, 0.11]]) b.add(cyl3(r - 0.02, r, 0.045, 10), '#f3ecdc', { parent: M, p: [0, y0 + y, 0] });
  } else {
    b.add(cyl3(0.3, 0.33, 0.06, 12), o.fuss || ZT_EISEN, { parent: M, p: [0, y0 + 0.03, 0], shine: o.fuss ? 0.8 : 0 });
    b.add(lathe3('tniso', [[0.12, 0], [0.24, 0.03], [0.25, 0.06], [0.13, 0.09], [0.21, 0.12], [0.22, 0.15], [0.12, 0.18], [0.18, 0.21], [0.19, 0.24], [0.1, 0.27]], 12), '#f6f0e2', { parent: M, p: [0, y0 + 0.05, 0], shine: 0.35 });
  }
  const ys = y0 + 0.33;
  const F = o.farben || [TN_KUPFER[2], TN_KUPFER[0]];
  b.add(cyl3(0.09, 0.13, +(n * 0.074 + 0.04).toFixed(3), 9), o.kern || '#2f2b36', { parent: M, p: [0, ys + n * 0.037, 0], mat: o.kern ? 'glow' : 'detail' });
  for (let i = 0; i < n; i++) b.add(torus3(+(0.2 - (0.075 * i) / (n - 1)).toFixed(4), o.kern ? 0.027 : 0.034, Math.PI * 2, 5, 14), F[i % 2], { parent: M, p: [0, ys + 0.02 + i * 0.074, 0], r: [Math.PI / 2 + 0.05 * (i % 3 ? 1 : -0.6), 0, 0], shine: 1 });
  b.add(cyl3(0.05, 0.07, 0.1, 8), o.metall, { parent: M, p: [0, ys + n * 0.074 + 0.03, 0], shine: 0.8 });
}
// kleine Spule mit Kugel (Fuß bei 0), g Größe
function tnNebenspule(b, Q, g, n, metall, licht) {
  b.add(cyl3(0.1 * g, 0.11 * g, 0.05 * g, 9), '#f3ecdc', { parent: Q, p: [0, 0.025 * g, 0] });
  b.add(cyl3(0.04 * g, 0.05 * g, (n * 0.042 + 0.03) * g, 6), '#2f2b36', { parent: Q, p: [0, (0.05 + n * 0.021) * g, 0], mat: 'detail' });
  for (let i = 0; i < n; i++) b.add(torus3(+((0.08 - i * 0.009) * g).toFixed(4), +(0.019 * g).toFixed(4), Math.PI * 2, 4, 9), TN_KUPFER[i % 2 ? 0 : 2], { parent: Q, p: [0, (0.07 + i * 0.042) * g, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
  b.add(sphere3(0.066 * g, 9, 7), licht || metall, licht ? { parent: Q, p: [0, (0.11 + n * 0.042) * g, 0], mat: 'glow' } : { parent: Q, p: [0, (0.11 + n * 0.042) * g, 0], shine: 1 });
}
// Fangarme rings um die Kugel; Zahl und Lage der Spitzen stehen in TN_ARM (dorthin springen auch die Blitze)
function tnFangarme(b, M, H, st, dmg, P, farbe, spitze, r0, o = {}) {
  const T = TN_ARM[st];
  const yk = H + tnKugelH(st);
  ztKreis(T.n, 1, T.a).forEach(([, , a], i) => {
    if (dmg && i === 0) return;
    const A = ztDreh(M, a);
    b.add(tube3([...P(yk), [0, yk + T.h - 0.02, T.r + 0.01]], r0, r0 * 0.42, o.seg || 11, 6), farbe, { parent: A, shine: 0.8 });
    b.add(sphere3(o.kugel || 0.05, 8, 6), spitze, o.licht ? { parent: A, p: [0, yk + T.h, T.r], mat: 'glow' } : { parent: A, p: [0, yk + T.h, T.r], shine: 1 });
  });
}
function tnBlitzturm(b, M, st, dmg) {
  const H = ZT_PH[4][st];
  const C = TN_BLITZ[st];
  const licht = '#a6dcff';
  [null, tnFunken1, tnBlitz2, tnSchiefer3, tnSturm4, tnDonner5][st](b, M, H, C, dmg, licht);
  if (dmg) ztTurmSchaden(b, M, C, H, [0, 0.47, 0.44, 0.45, 0.44, 0.44][st]);
}
// 1: Der Fuß ist aus Feldstein gemauert, darüber Pfosten mit Brettern. Ein Draht läuft außen hinab zum Erdspieß
function tnFunken1(b, M, H, C, dmg, licht) {
  const y1 = 0.78;
  const hb = (y) => 0.42 - 0.05 * ((y - y1) / (H - y1));
  const BK = ztQ(BAU3_BALKEN);
  b.add(ztStumpf(1.14, 1.14, 1.06, 1.06, 0.12), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(1.0, 1.0, 0.92, 0.92, y1), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.14 }));
  ztEcken(1).forEach(([sx, sz], e) => {
    for (let k = 0; k < 3; k++) {
      const r = mulberry32(e * 13 + k * 5 + 3);
      const g = 0.25 + r() * 0.08;
      b.add(fwStein((e * 2 + k) % 6), [C.h, C.s, mixColor(C.s, C.d, 0.4), C.h][(e + k) % 4], ztQ(BAU3_STATUE, { parent: M, p: [sx * (0.45 - k * 0.012), 0.2 + k * 0.24, sz * (0.45 - k * 0.012)], s: [g, 0.21 + r() * 0.03, g + 0.02], r: [0, (r() - 0.5) * 0.36, (r() - 0.5) * 0.08] }));
    }
  });
  ztTuer(b, M, 0.485, C);
  // Fachwerk: Bretter zwischen vier Pfosten, unten und oben ein Balkenkranz, an den Seiten Kreuzstreben
  b.add(ztStumpf(0.84, 0.84, 0.74, 0.74, +(H - y1 - 0.02).toFixed(3)), '#a98459', ztQ(BAU3_BRETTER, { parent: M, p: [0, y1, 0], shade: 0.1 }));
  ztEcken(1).forEach(([sx, sz], i) => ztStab(b, M, [sx * 0.435, y1 - 0.06, sz * 0.435], [sx * 0.375, H + 0.02, sz * 0.375], 0.058, ZT_HOLZ[i], { kant: true, o: BK }));
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    for (const [y, w, d] of [[y1 + 0.02, 1.02, 0.1], [H - 0.13, 0.86, 0.08]]) b.add(ztKante(w + 0.05 * (s % 2), d, 0.08), s % 2 ? ZT_HOLZ[3] : ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: A, p: [0.02 * (s - 1.5), y, hb(y) + 0.045], r: [0, 0, 0.012 * (s - 1)] }));
    const [y0, y2] = [y1 + 0.08, H - 0.18];
    if (s) for (const q of s === 2 ? [-1, 1] : [s - 2]) ztStab(b, A, [-q * 0.34, y0, hb(y0) + 0.02], [q * 0.3, y2, hb(y2) + 0.02], 0.028, ZT_HOLZ[2], { kant: true, o: BK });
    if (s !== 2) ztScharte(b, A, s ? 0.46 : (y0 + y2) / 2, s ? 0.485 : hb((y0 + y2) / 2) + 0.012, C, licht, s ? 0.85 : 0.95);
  }
  // Plattform: drei Träger, Bohlen, ein Geländer aus Latten – jede etwas anders
  for (const x of [-0.36, 0.02, 0.35]) b.add(gmQ(0.09, 0.1, 1.24 + 0.08 * x), ZT_DUNKEL, ztQ(BAU3_BALKEN, { parent: M, p: [x, H - 0.02, 0] }));
  b.add(ztKante(1.14, 0.06, 1.12), '#a07c54', ztQ(BAU3_BRETTER, { parent: M, p: [0, H + 0.055, 0] }));
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    b.add(gmQ(0.085, 0.44, 0.085), ZT_HOLZ[s], ztQ(BAU3_HOLZ, { parent: A, p: [0.51, H + 0.29, 0.51], r: [0, 0.2 * s, 0.03 * (s - 1.5)], top: ZT_HOLZ_HELL, topK: 0.7 }));
    if (dmg && s === 0) { b.add(gmQ(0.6, 0.07, 0.04), ZT_HOLZ[3], ztQ(BAU3_BALKEN, { parent: A, p: [0.24, H + 0.2, 0.53], r: [0, 0, -0.62] })); continue; }
    b.add(gmQ(1.06, 0.085, 0.045), ZT_HOLZ[(s + 2) % 4], ztQ(BAU3_BALKEN, { parent: A, p: [0, H + 0.43, 0.52], r: [0, 0, 0.022 * (s % 2 ? 1 : -1)] }));
    b.add(gmQ(1.02, 0.07, 0.035), ZT_HOLZ[(s + 1) % 4], ztQ(BAU3_BALKEN, { parent: A, p: [0, H + 0.24, 0.52], r: [0, 0, -0.03 * (s % 2 ? 1 : -1)] }));
    b.add(gmQ(0.06, 0.4, 0.05), ZT_HOLZ[1], ztQ(BAU3_HOLZ, { parent: A, p: [0.03 * s, H + 0.27, 0.5] }));
  }
  tnWicklung(b, M, H + 0.08, tnSpule(1), { metall: TN_KUPFER[0], holz: true });
  for (const s of [-1, 1]) b.add(cyl3(0.06, 0.075, 0.09, 8), '#f3ecdc', { parent: ztDreh(M, (s * Math.PI) / 2), p: [0, H + 0.12, 0.44] });
  tnFangarme(b, M, H, 1, dmg, (yk) => [[0, H + 0.14, 0.44], [0, H + 0.42, 0.53], [0, yk - 0.12, 0.54]], TN_KUPFER[1], TN_KUPFER[2], 0.036);
  // Ableiter an der rechten Ecke
  const D = ztDreh(M, Math.PI / 4);
  b.add(tube3([[0, H + 0.16, 0.66], [0, H - 0.12, 0.7], [0, 1.2, 0.68], [0, 0.6, 0.74], [0, 0.04, 0.84]], 0.017, 0.017, 10, 5), TN_KUPFER[0], { parent: D, shine: 0.9 });
  for (const [y, z] of [[H - 0.2, 0.66], [1.16, 0.65]]) b.add(cyl3(0.045, 0.052, 0.07, 8), '#f3ecdc', { parent: D, p: [0, y, z] });
}
// Metallband um einen achteckigen Schaft, mit Nieten
function tnBand(b, M, y, r, h, farbe, niete) {
  b.add(tnAcht(+r.toFixed(3), +r.toFixed(3), h), farbe, { parent: M, p: [0, y, 0], shine: 0.8 });
  if (niete) for (let i = 0; i < 8; i++) b.add(sphere3(0.022, 5, 3), niete, { parent: ztDreh(M, (i * Math.PI) / 4), p: [0, y + h / 2, r * 0.924 + 0.004], mat: 'detail' });
}
// 2: runder Turm aus blauem Schiefer, vier Kupferleiter auf weißen Isolatoren, links und rechts eine Nebenspule
function tnBlitz2(b, M, H, C, dmg, licht) {
  const metall = TN_KUPFER[0];
  const f = 0.924;
  const rad = (y) => 0.5 - 0.09 * (y / H);
  b.add(tnAcht(0.62, 0.57, 0.18), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(0.5, 0.41, +(H - 0.08).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.12 }));
  for (const y of [0.94, H - 0.5]) tnBand(b, M, y, rad(y) + 0.035, 0.09, metall, '#ffe7bd');
  ztTuer(b, M, rad(0.3) * f + 0.005, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), 0.62, rad(0.62) * f + 0.004, C, licht, 0.9);
  for (const a of [0, Math.PI]) ztScharte(b, ztDreh(M, a), H * 0.64, rad(H * 0.64) * f + 0.004, C, licht);
  for (let i = 0; i < 4; i++) {
    if (dmg && i === 0) continue;
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const z = (y) => rad(y) * f + 0.085;
    b.add(tube3([[0, 0.16, z(0.1) + 0.05], [0, 0.4, z(0.4)], [0, H * 0.6, z(H * 0.6)], [0, H - 0.34, z(H - 0.34) + 0.02], [0, H - 0.08, z(H) + 0.16], [0, H + 0.16, 0.6]], 0.026, 0.026, 11, 5), metall, { parent: A, shine: 0.9 });
    for (const y of [0.52, H * 0.52, H - 0.44]) b.add(cyl3(0.05, 0.058, 0.075, 8), '#f3ecdc', { parent: A, p: [0, y, z(y)] });
    b.add(cyl3(0.075, 0.095, 0.1, 8), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, 0.05, z(0.1) + 0.05] }));
  }
  ztRundkrone(b, M, C, H, 0.62, 0.41, 8, { dmg });
  tnWicklung(b, M, H + 0.03, tnSpule(2), { metall });
  for (const [, , a] of ztKreis(TN_ARM[2].n, 1, TN_ARM[2].a)) b.add(cyl3(0.07, 0.085, 0.1, 8), '#f3ecdc', { parent: ztDreh(M, a), p: [0, H + 0.2, 0.52] });
  tnFangarme(b, M, H, 2, dmg, (yk) => [[0, H + 0.2, 0.52], [0, H + 0.42, 0.64], [0, yk - 0.14, 0.62], [0, yk + 0.12, 0.5]], TN_KUPFER[1], TN_KUPFER[2], 0.046);
  for (const s of [-1, 1]) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    const y = H * 0.56;
    b.add(ztKeil(0.24, 0.3, 0.04, 0.32), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, y - 0.3, rad(y) * f - 0.02] }));
    tnNebenspule(b, ztLage(A, [0, y, rad(y) * f + 0.16]), 1.15, 5, metall);
  }
}
// 3: dunkler Schiefer, darum vier Röhren voller Blitz; unter der Krone ein Dach aus grün gewordenem Kupfer, oben ein großer Reif
function tnSchiefer3(b, M, H, C, dmg, licht) {
  const cu = TN_KUPFER[0];
  const f = 0.924;
  const rad = (y) => 0.52 - 0.1 * (y / H);
  b.add(tnAcht(0.68, 0.62, 0.14), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(0.6, 0.55, 0.16), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.14, 0] }));
  b.add(tnAcht(0.52, 0.42, +(H - 0.08).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.12 }));
  ztTuer(b, M, rad(0.3) * f + 0.015, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), H * 0.42, rad(H * 0.42) * f + 0.004, C, licht, 1.1);
  // Röhren: stehen auf vier Sockeln vor den Ecken und reichen bis unter die Traufe
  const [y0, y1] = [0.36, H - 0.84];
  const kipp = -0.05;
  for (let i = 0; i < 4; i++) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const R = ztLage(A, [0, (y0 + y1) / 2, 0.66], [kipp, 0, 0]);
    const l = y1 - y0;
    const aus = dmg && i === 0;
    b.add(cyl3(0.064, 0.064, +l.toFixed(3), 9), aus ? '#4a5a72' : '#8fd8ff', aus ? { parent: R } : { parent: R, mat: 'glow' });
    b.add(cyl3(0.028, 0.028, +(l * 0.96).toFixed(3), 5), '#ffffff', { parent: R, p: [0.012, 0, 0.05], mat: aus ? 'detail' : 'glow' });
    for (const [k, h] of [[-0.5, 0.13], [0, 0.07], [0.5, 0.13]]) b.add(cyl3(0.088, 0.088, h, 9), k ? cu : TN_KUPFER[1], { parent: R, p: [0, k * l, 0], shine: 0.9 });
    b.add(ztFase(0.26, 0.3, 0.28, 0.03), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, 0.15, 0.68], r: [0, 0.06 * (i - 1.5), 0] }));
  }
  // Dach unter der Krone: acht Bahnen, darunter die Traufe
  b.add(tnAcht(0.86, 0.84, 0.035), TN_KUPFER[1], { parent: M, p: [0, H - 0.8, 0], shine: 0.6 });
  b.add(tnAcht(0.85, 0.62, 0.14), TN_PATINA[0], ztQ(BAU3_BLECH, { parent: M, p: [0, H - 0.77, 0], top: TN_PATINA[2], topK: 0.35 }));
  b.add(tnAcht(0.62, 0.44, 0.24), TN_PATINA[0], ztQ(BAU3_BLECH, { parent: M, p: [0, H - 0.63, 0], top: TN_PATINA[2], topK: 0.3 }));
  for (let i = 0; i < 8; i++) {
    const A = ztDreh(M, ((i + 0.5) * Math.PI) / 4);
    ztStab(b, A, [0, H - 0.75, 0.85], [0, H - 0.4, 0.45], 0.02, TN_PATINA[1], { seg: 5, o: { mat: 'detail' } });
    b.add(horn3(0.16, 0.034, 5), cu, { parent: A, p: [0, H - 0.77, 0.83], r: [1.0, 0, 0], shine: 0.9 });
  }
  ztRundkrone(b, M, C, H, 0.62, 0.42, 8, { dmg });
  tnWicklung(b, M, H + 0.03, tnSpule(3), { metall: cu, kern: '#7fcaff' });
  // Fangreif: liegt auf den vier Armen
  const yr = H + tnKugelH(3) - 0.3;
  b.add(torus3(0.74, 0.036, Math.PI * 2, 6, 28), cu, { parent: M, p: [0, yr, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
  for (let i = 0; i < 8; i++) {
    const [x, z] = ztKreis(8, 0.74)[i];
    if (i % 2 === 0) b.add(horn3(0.22, 0.03, 6), TN_KUPFER[2], { parent: M, p: [x, yr + 0.02, z], shine: 1 });
  }
  tnFangarme(b, M, H, 3, dmg, (yk) => [[0, H + 0.14, 0.56], [0, H + 0.42, 0.7], [0, yk - 0.3, 0.74], [0, yk + 0.08, 0.62]], TN_KUPFER[1], TN_KUPFER[2], 0.046);
  for (const [i, [x, z]] of ztKreis(4, 0.5).entries()) {
    if (dmg && i === 0) continue;
    b.add(cyl3(0.075, 0.08, 0.05, 9), cu, { parent: M, p: [x, H + 0.05, z], shine: 0.8 });
    b.add(cyl3(0.06, 0.066, 0.24, 9), '#8fd8ff', { parent: M, p: [x, H + 0.18, z], mat: 'glow' });
    b.add(cyl3(0.05, 0.072, 0.05, 9), cu, { parent: M, p: [x, H + 0.32, z], shine: 0.8 });
  }
}
// 4: genieteter Stahl. An den Ecken stehen vier Masten mit eigenen Spulen, dazwischen hängen dicke Kabel
function tnSturm4(b, M, H, C, dmg, licht) {
  const cu = TN_KUPFER[0];
  const hb = (y) => 0.45 - 0.07 * (y / H);
  const kabel = '#2a2e38';
  b.add(ztStumpf(1.22, 1.22, 1.1, 1.1, 0.16), C.d, ztQ(BAU3_STAHL, { parent: M }));
  b.add(ztStumpf(0.9, 0.9, 0.76, 0.76, +(H - 0.08).toFixed(3)), C.s, ztQ(BAU3_STAHL, { parent: M, shade: 0.12 }));
  ztTuer(b, M, hb(0.3) + 0.02, C);
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    // Panzerplatte mit drei leuchtenden Schlitzen, vorn das Banner
    const y = H * 0.56;
    if (s) {
      b.add(ztFase(0.56, 0.86, 0.07, 0.03), C.d, ztQ(BAU3_STAHL, { parent: A, p: [0, y, hb(y) + 0.012], r: [-0.027, 0, 0] }));
      for (const x of [-0.16, 0, 0.16]) b.add(ztFase(0.075, x ? 0.52 : 0.66, 0.05, 0.02), licht, { parent: A, p: [x, y, hb(y) + 0.032], r: [-0.027, 0, 0], mat: 'glow' });
    }
    for (const q of [0.2, H - 0.34]) b.add(ztKante(+(hb(q) * 2 + 0.08).toFixed(3), 0.13, 0.07), s % 2 ? C.h : mixColor(C.h, C.s, 0.4), { parent: A, p: [0, q + (s ? 0 : q < 1 ? 0.62 : 0), hb(q) + 0.02], shine: 0.7 });
  }
  tnBanner(b, M, H - 0.46, hb(H - 0.8) + 0.05, '#2f4fa8', '#d4deea', 4, 0.36, 0.84);
  // Plattform mit aufgestellten Blechen
  b.add(ztStumpf(0.8, 0.8, 1.12, 1.12, 0.22), C.d, ztQ(BAU3_STAHL, { parent: M, p: [0, H - 0.26, 0] }));
  b.add(ztKante(1.18, 0.1, 1.18), C.h, ztQ(BAU3_STAHL, { parent: M, p: [0, H, 0] }));
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    b.add(tinyBox(0.86, 0.045, 0.03), licht, { parent: A, p: [0, H - 0.07, 0.585], mat: 'glow' });
    for (const q of [-1, 1]) if (!(dmg && s === 0 && q > 0)) b.add(ztFase(0.28, 0.32, 0.07, 0.03), q > 0 ? C.s : C.h, ztQ(BAU3_STAHL, { parent: A, p: [q * 0.23, H + 0.18, 0.58], r: [0.16, 0, q * -0.03] }));
  }
  // Masten
  ztEcken(1).forEach(([sx, sz], i) => {
    const x = sx * 0.49;
    const z = sz * 0.49;
    const kurz = dmg && i === 0;
    const h = kurz ? H - 0.3 : H + 0.42;
    b.add(ztFase(0.34, 0.34, 0.34, 0.05), C.d, ztQ(BAU3_STAHL, { parent: M, p: [sx * 0.52, 0.15, sz * 0.52], r: [0, i * 0.05, 0] }));
    b.add(cyl3(0.088, 0.115, +(h - 0.1).toFixed(3), 9), C.h, ztQ(BAU3_RUNDSTAHL, { parent: M, p: [x, (h + 0.1) / 2, z], shade: 0.1 }));
    for (const y of [0.38, H * 0.5, H - 0.1]) b.add(cyl3(0.128, 0.128, 0.08, 9), y > H * 0.9 ? cu : C.d, { parent: M, p: [x, y, z], shine: 0.8 });
    if (kurz) return;
    tnNebenspule(b, ztLage(M, [x, h - 0.03, z]), 1.5, 4, cu, '#c8efff');
    // Kabel vom Mast zur Spule in der Mitte und außen hinab
    b.add(tube3([[x, H + 0.32, z], [x * 0.8, H + 0.14, z * 0.8], [x * 0.45, H + 0.1, z * 0.45], [x * 0.3, H + 0.22, z * 0.3]], 0.028, 0.028, 8, 5), kabel, { parent: M });
  });
  for (const s of [-1, 1]) b.add(tube3([[s * 0.36, H - 0.2, 0.46], [s * 0.4, H * 0.7, 0.49], [s * 0.37, H * 0.42, 0.52], [s * 0.4, 0.4, 0.55], [s * 0.34, 0.1, 0.62]], 0.026, 0.026, 11, 5), s > 0 ? kabel : cu, { parent: M, shine: s > 0 ? 0.2 : 0.8 });
  tnWicklung(b, M, H + 0.05, tnSpule(4), { metall: C.h, kern: '#8fd8ff', fuss: C.d });
  tnFangarme(b, M, H, 4, dmg, (yk) => [[0, H + 0.12, 0.5], [0, H + 0.5, 0.66], [0, yk - 0.12, 0.68], [0, yk + 0.16, 0.56]], '#5a6478', cu, 0.05, { kugel: 0.06 });
  for (const [, , a] of ztKreis(4, 1)) b.add(ztKante(0.13, 0.13, 0.13), cu, { parent: ztLage(ztDreh(M, a), [0, H + 0.5, 0.66], [0.1, 0, 0]), shine: 0.9 });
}
// 5: Marmor und Gold. Breiter Unterbau mit vier Lichtsäulen und blauem Ziegelkranz, darüber der schlanke Schaft mit Kristallfenstern;
// der Kelch trägt eine Zackenkrone und vier Türmchen, aus deren Spitzen goldene Arme zur Kugel greifen
function tnDonner5(b, M, H, C, dmg, licht) {
  const au = ZT_GOLD;
  const blau = '#2f55b8';
  const f = 0.924;
  const yu = 1.02;
  const rad = (y) => (y < yu ? 0.6 - 0.05 * (y / yu) : 0.47 - 0.07 * ((y - yu) / (H - yu)));
  b.add(tnAcht(0.76, 0.71, 0.13), C.d, ztQ(BAU3_MARMOR, { parent: M }));
  b.add(tnAcht(0.6, 0.55, yu - 0.12), C.s, ztQ(BAU3_MARMOR, { parent: M, p: [0, 0.12, 0], shade: 0.1 }));
  tnBand(b, M, 0.13, 0.625, 0.06, au);
  ztTuer(b, M, rad(0.3) * f + 0.012, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), 0.56, rad(0.56) * f + 0.004, C, licht);
  // Gesims und Ziegelkranz, darüber der obere Schaft
  tnBand(b, M, yu - 0.03, 0.65, 0.07, au);
  b.add(tnAcht(0.635, 0.455, 0.2), blau, bauRoof3({ parent: M, p: [0, yu + 0.04, 0], shade: 0.12 }));
  b.add(tnAcht(0.47, 0.4, +(H - yu - 0.26).toFixed(3)), C.s, ztQ(BAU3_MARMOR, { parent: M, p: [0, yu, 0], shade: 0.08 }));
  for (let i = 0; i < 8; i++) {
    const A = ztDreh(M, ((i + 0.5) * Math.PI) / 4);
    ztStab(b, A, [0, yu + 0.2, 0.47], [0, H - 0.28, 0.412], 0.026, au, { seg: 6, o: { shine: 0.9 } });
    if (!i) continue;
    // Fenster aus blauem Kristall in Gold, an den Schrägen länger
    const Q = ztDreh(M, (i * Math.PI) / 4);
    const y = (yu + H) / 2 + 0.02;
    const h = i % 2 ? 1.02 : 0.76;
    b.add(ztRaute(0.22, h, 0.05), au, { parent: Q, p: [0, y, rad(y) * f], r: [-0.035, 0, 0], shine: 0.9 });
    b.add(ztRaute(0.15, h - 0.14, 0.05), licht, { parent: Q, p: [0, y, rad(y) * f + 0.017], r: [-0.035, 0, 0], mat: 'glow' });
  }
  tnBanner(b, M, H - 0.44, rad(H - 0.8) * f + 0.03, '#2747a8', au, 4, 0.36, 0.94);
  // Lichtsäulen vor den Schrägen
  for (let i = 0; i < 4; i++) {
    const A = ztLage(ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2), [0, 0, 0.69]);
    b.add(ztKante(0.2, 0.2, 0.2), C.d, ztQ(BAU3_MARMOR, { parent: A, p: [0, 0.1, 0] }));
    b.add(cyl3(0.058, 0.07, dmg && i === 0 ? 0.5 : 0.98, 8), C.h, ztQ(BAU3_RUNDMARMOR, { parent: A, p: [0, dmg && i === 0 ? 0.42 : 0.66, 0] }));
    if (dmg && i === 0) continue;
    b.add(cyl3(0.105, 0.07, 0.09, 8), au, { parent: A, p: [0, 1.18, 0], shine: 0.9 });
    b.add(sphere3(0.088, 9, 7), licht, { parent: A, p: [0, 1.3, 0], mat: 'glow' });
    for (const [x, z, a] of ztKreis(4, 0.085, Math.PI / 4)) b.add(horn3(0.2, 0.022, 4), au, { parent: A, p: [x, 1.2, z], r: [-0.12, a, 0], shine: 0.9 });
  }
  // Kelch mit goldenem Rand und Zacken
  b.add(lathe3('tnkelch', [[0.39, 0], [0.42, 0.08], [0.56, 0.2], [0.7, 0.26], [0.72, 0.34]], 16), C.h, ztQ(BAU3_RUNDMARMOR, { parent: M, p: [0, H - 0.34, 0], shade: 0.2 }));
  b.add(cyl3(0.68, 0.68, 0.05, 16), '#d9cfba', ztQ(BAU3_MARMOR, { parent: M, p: [0, H - 0.01, 0] }));
  b.add(torus3(0.715, 0.036, Math.PI * 2, 6, 24), au, { parent: M, p: [0, H + 0.01, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
  for (let s = 0; s < 4; s++) for (const k of [-1, 0, 1]) {
    if (dmg && !s && k > 0) continue;
    const A = ztDreh(M, (s * Math.PI) / 2 + k * 0.32);
    b.add(ztStumpf(k ? 0.13 : 0.19, 0.05, 0.012, 0.012, k ? 0.26 : 0.42), au, { parent: A, p: [0, H + 0.02, 0.705], r: [0.12, 0, 0], shine: 0.9 });
    if (!k) b.add(ztRaute(0.09, 0.15, 0.04), licht, { parent: A, p: [0, H + 0.15, 0.735], r: [0.12, 0, 0], mat: 'glow' });
  }
  // Türmchen an den Schrägen, mit blauem Dach
  ztKreis(4, 0.62, Math.PI / 4).forEach(([x, z], i) => {
    if (dmg && i === 0) return;
    const A = ztLage(M, [x, H, z]);
    b.add(lathe3('tnkrag', [[0.02, -0.5], [0.09, -0.32], [0.15, -0.12], [0.16, 0]], 9), C.d, ztQ(BAU3_MARMOR, { parent: A }));
    b.add(cyl3(0.135, 0.145, 0.44, 9), C.h, ztQ(BAU3_MARMOR, { parent: A, p: [0, 0.2, 0] }));
    b.add(cyl3(0.165, 0.165, 0.045, 9), au, { parent: A, p: [0, 0.42, 0], shine: 0.9 });
    b.add(tinyBox(0.06, 0.2, 0.03), licht, { parent: ztDreh(A, Math.atan2(x, z)), p: [0, 0.22, 0.132], mat: 'glow' });
    b.add(lathe3('tnhut', [[0.21, 0], [0.18, 0.06], [0.09, 0.27], [0.02, 0.5]], 9), blau, bauRoof3({ parent: A, p: [0, 0.44, 0], shade: 0.15 }));
  });
  tnWicklung(b, M, H + 0.03, tnSpule(5), { metall: au, kern: '#a6e4ff', fuss: au, farben: ['#ffe9a8', au] });
  tnFangarme(b, M, H, 5, dmg, (yk) => [[0, H + 0.84, 0.63], [0, H + 1.06, 0.74], [0, yk + 0.12, 0.79], [0, yk + 0.32, 0.72]], au, '#dff5ff', 0.05, { licht: true, kugel: 0.06, seg: 9 });
}

// --- Golemturm --------------------------------------------------------------------------------------------------------------------------
// Fünf Formen (seit 16.70 sehr verschieden), oben sitzt immer der Steinriese bis zur Hüfte in seinem Turm: 1 Steinwerfer – bemooster
// Feldstein · 2 Felsenwerfer – Steinbruch mit Balkengerüst, Laufrad und Kran · 3 Golemturm – Stufenpyramide aus Sandstein, in den
// Steinköpfen leuchtet Jade · 4 Eisengolem – genietete Festung mit Zahnrädern und Schloten, an Ketten verankert · 5 Bergkönig – zwei
// riesige Steinhände tragen seinen Thron, dahinter Gipfel mit Gold und Kristall
const TN_GOLEM = [null,
  { s: '#66705a', h: '#87917a', d: '#434a3b', auge: '#ffe27a', moos: '#7fae3e' },
  { s: '#6e6056', h: '#90816f', d: '#463c35', auge: '#ffd25a', moos: '#6a9a44' },
  { s: '#5a5b50', h: '#7f8070', d: '#36382f', auge: '#a6ffd9', eisen: '#c28d42', glut: '#46e0a2' },
  { s: '#46505e', h: '#66738a', d: '#2b323c', auge: '#8fe0ff', eisen: '#a9b5c5', glut: '#7fd8ff' },
  { s: '#3b3644', h: '#585166', d: '#24202b', auge: '#ffe27a', eisen: '#dcb75c', glut: '#ffd86a', fels: '#a08552', fels2: '#735c37' } // fels, fels2: Wurfstein (sonst h, s)
];
// Mauerwerk des Turms je Form
const TN_GBAU = [null, TN_STEIN, TN_STEIN, { b: BAU3_QUADER, s: '#b59d6d', h: '#d0bb8a', d: '#87714a' }, { b: BAU3_STAHL, s: '#8792a1', h: '#aab5c3', d: '#59626f' }, { b: BAU3_QUADER, s: '#d3c9ae', h: '#ebe3cd', d: '#a1977c' }];
const TN_HAND = ['#8f86a6', '#aaa1bd', '#9b92b0', '#776e8d']; // Stein der Riesenhände (Form 5)
const TN_JADE = ['#3fae86', '#2c7d63', '#8fe8c4'];
// Zahnrad (Mitte bei 0, Achse z): Kranz mit n Zähnen, vier Speichen und Nabe; r Halbmesser samt Zähnen, t Dicke
const tnZahnkranz = (n, t) => geo3(`tnzahn${n},${t}`, () => {
  const s = new THREE.Shape();
  const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  for (let i = 0; i < n; i++) for (const [k, r] of [[0.0, 0.84], [0.26, 0.84], [0.36, 1], [0.64, 1], [0.74, 0.84]]) {
    const p = P(((i + k) / n) * Math.PI * 2, r);
    if (!i && !k) s.moveTo(...p); else s.lineTo(...p);
  }
  const l = new THREE.Path();
  for (let i = 0; i <= 12; i++) { const p = P((-i / 12) * Math.PI * 2, 0.62); if (!i) l.moveTo(...p); else l.lineTo(...p); }
  s.holes.push(l);
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2);
});
function tnZahnrad(b, M, p, r, n, t, farbe, nabe, dreh = 0) {
  const Q = ztLage(M, p, [0, 0, dreh]);
  b.add(tnZahnkranz(n, t), farbe, { parent: Q, s: [r, r, 1], shine: 0.7 });
  for (const a of [0, Math.PI / 2]) b.add(gmQ(1.3, 0.13, +(t * 0.7).toFixed(3)), farbe, { parent: Q, r: [0, 0, a], s: [r, r, 1], shine: 0.7 });
  b.add(cyl3(0.2, 0.2, +(t * 1.5).toFixed(3), 9), nabe, { parent: Q, r: [Math.PI / 2, 0, 0], s: [r, 1, r], shine: 0.9 });
}
// Steinkopf (Blick nach +z, Mitte bei 0, etwa 0,5 breit): Stirn, Brauen, Nase, Kiefer mit Zähnen; Augen leuchten
function tnSteinkopf(b, Q, g, F, auge) {
  const S = (p, s, f, r) => b.add(fwStein(Math.abs(Math.round(p[1] * 50 + s[0] * 40)) % 6), f, ztQ(BAU3_STATUE, { parent: Q, p: p.map((v) => v * g), s: s.map((v) => v * g), r: r || [0, 0, 0] }));
  S([0, 0.02, -0.02], [0.46, 0.44, 0.24], F[0]);
  S([0, 0.24, 0.02], [0.52, 0.12, 0.26], F[1]);
  for (const s of [-1, 1]) {
    S([s * 0.13, 0.135, 0.12], [0.21, 0.085, 0.1], F[1], [0.1, 0, s * 0.16]);
    b.add(ztRaute(0.12, 0.085, 0.03), auge, { parent: Q, p: [s * 0.12 * g, 0.055 * g, 0.112 * g], s: g, mat: 'glow' });
  }
  S([0, 0.0, 0.14], [0.11, 0.2, 0.12], F[1]);
  S([0, -0.17, 0.09], [0.36, 0.13, 0.16], F[2]);
  for (const x of [-0.1, 0, 0.1]) b.add(gmQ(0.06, 0.07, 0.04), F[1], { parent: Q, p: [x * g, -0.125 * g, 0.175 * g], s: g });
}
// runder Kranz aus dicken, krummen Steinen (Form 1 und 2), vorn etwas niedriger, damit man den Riesen sieht
function tnSteinkranz(b, M, H, st, C, G, dmg) {
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.14;
    const vorn = Math.cos(a);
    if (dmg && (i === 1 || i === 2)) continue;
    const r = mulberry32(i * 17 + st * 7);
    const g = 0.32 + r() * 0.08;
    const h = (vorn > 0.4 ? 0.16 : 0.24) + r() * 0.08;
    b.add(fwStein(i % 6), [C.s, C.h, mixColor(C.s, C.d, 0.4)][i % 3], ztQ(BAU3_STATUE, { parent: M, p: [Math.sin(a) * 0.53, H + h * 0.3, vorn * 0.53], s: [g, h + 0.1, 0.24], r: [0, a, (r() - 0.5) * 0.2] }));
    if (i % 3 !== 1) b.add(gmNarbe(i & 3), G.moos, { parent: M, p: [Math.sin(a) * 0.54, H + h * 0.82, vorn * 0.54], s: [g * 0.5, 0.09, 0.14], r: [0, a, 0], mat: 'detail' });
  }
}
// Turm aus groben Blöcken (Form 1 und 2) mit Wurfsteinen auf einer Konsole; unten: halbe Breite am Boden
function tnFeldturm(b, M, H, st, C, G, dmg) {
  const [w0, w1] = [0.56, 0.5];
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
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), H * 0.6, hb(H * 0.6) + 0.005, C, null);
  tnSteinkranz(b, M, H, st, C, G, dmg);
  b.add(tinyBox(0.86, 0.05, 0.86), '#4a4238', { parent: M, p: [0, H - 0.02, 0], mat: 'detail' });
  // Wurfsteine hinten rechts auf einer Konsole
  const K = ztLage(M, [st === 2 ? 0.56 : -0.56, H - 0.1, -0.5]);
  b.add(ztKante(0.5, 0.09, 0.5), C.h, ztQ(BAU3_STONE, { parent: K }));
  for (const [x, y, z, g, v] of [[-0.1, 0.13, 0.08, 0.13, 0], [0.12, 0.13, 0.1, 0.12, 1], [0, 0.13, -0.12, 0.14, 2], [0.02, 0.3, 0.02, 0.12, 3]]) b.add(rockGeo(v, 1), v % 2 ? G.h : G.s, { parent: K, p: [x, y, z], s: g, r: [v, v * 2, 0] });
}
// 2: Steinbruch. Balken rundum, links ein Laufrad, darüber der Kran mit einem Felsen im Seil
function tnKran2(b, M, H, C, G, dmg) {
  tnFeldturm(b, M, H, 2, C, G, dmg);
  const holz = (a, z, r, f = 1) => ztStab(b, M, a, z, r, ZT_HOLZ[f], { kant: true });
  for (const [sx, sz] of ztEcken(1)) holz([sx * 0.63, 0.05, sz * 0.63], [sx * 0.57, H + 0.02, sz * 0.57], 0.055);
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    b.add(ztKante(1.3, 0.12, 0.12), ZT_HOLZ[s], ztQ(BAU3_BALKEN, { parent: A, p: [0, H - 0.16, 0.6] }));
    if (s === 1 || s === 2) for (const q of [-1, 1]) ztStab(b, A, [q * 0.56, 0.3, 0.625], [-q * 0.52, H - 0.26, 0.58 + q * 0.018], 0.036, ZT_HOLZ[2 + (q > 0 ? 1 : 0)], { kant: true });
  }
  // Laufrad: zwei Reifen, Bretter dazwischen, Speichen, Achse auf zwei Böcken
  const R = ztLage(M, [-0.82, 0.5, 0.08]);
  const wr = 0.36;
  for (const s of [-1, 1]) {
    b.add(torus3(wr, 0.032, Math.PI * 2, 5, 16), ZT_HOLZ[s > 0 ? 2 : 0], ztQ(BAU3_HOLZ, { parent: R, p: [s * 0.12, 0, 0], r: [0, Math.PI / 2, 0] }));
    for (const a of [0.4, 0.4 + Math.PI / 3, 0.4 + (2 * Math.PI) / 3]) b.add(gmQ(0.035, wr * 2, 0.05), ZT_HOLZ[1], ztQ(BAU3_HOLZ, { parent: R, p: [s * 0.12, 0, 0], r: [a, 0, 0] }));
    ztStab(b, M, [-0.82 + s * 0.19, 0, 0.3], [-0.82 + s * 0.19, 0.52, 0.08], 0.034, ZT_HOLZ[3], { kant: true });
    ztStab(b, M, [-0.82 + s * 0.19, 0, -0.14], [-0.82 + s * 0.19, 0.52, 0.08], 0.034, ZT_HOLZ[3], { kant: true });
  }
  for (let i = 0; i < 12; i++) if (!(dmg && i > 8)) { const a = (i / 12) * Math.PI * 2; b.add(gmQ(0.23, 0.02, 0.12), ZT_HOLZ[i % 4], ztQ(BAU3_BRETTER, { parent: R, p: [0, Math.sin(a) * (wr - 0.01), Math.cos(a) * (wr - 0.01)], r: [Math.PI / 2 - a, 0, 0] })); }
  b.add(cyl3(0.045, 0.045, 0.48, 7), ZT_EISEN, { parent: R, r: [0, 0, Math.PI / 2], shine: 0.5 });
  // Kran: Mast hinten links, Ausleger nach vorn links, Strebe, Umlenkrolle
  const [mx, mz] = [-0.62, -0.42];
  const oben = H + 1.18;
  gmStamm(b, M, [mx, 0.02, mz - 0.1], [mx, oben, mz], 0.062, ZT_HOLZ[1], 2);
  for (const y of [H - 0.1, H + 0.5]) b.add(torus3(0.078, 0.018, Math.PI * 2, 5, 9), ZT_SEIL, { parent: M, p: [mx, y, mz - 0.03], r: [Math.PI / 2, 0, 0], mat: 'detail' });
  if (dmg) {
    // der Ausleger ist gebrochen und hängt am Seil
    gmStamm(b, M, [mx, oben - 0.16, mz], [mx - 0.16, H + 0.22, mz + 0.3], 0.045, ZT_HOLZ[2], 3);
    ztStab(b, M, [mx, oben - 0.04, mz], [mx - 0.17, H + 0.26, mz + 0.3], 0.012, ZT_SEIL, { seg: 5, o: { mat: 'detail' } });
    return;
  }
  const S = [-1.0, H + 1.36, 0.16];
  gmStamm(b, M, [mx + 0.07, oben - 0.2, mz - 0.2], S, 0.05, ZT_HOLZ[2], 3);
  ztStab(b, M, [mx, H + 0.62, mz], [-0.83, H + 1.14, -0.13], 0.034, ZT_HOLZ[3], { kant: true });
  b.add(cyl3(0.075, 0.075, 0.06, 10), ZT_EISEN, { parent: M, p: [S[0], S[1] - 0.09, S[2] - 0.04], r: [0, 0, Math.PI / 2 - 0.35], shine: 0.6 });
  const B = [S[0], H + 0.42, S[2] - 0.02];
  ztStab(b, M, [S[0], S[1] - 0.1, S[2] - 0.02], [B[0], B[1] + 0.3, B[2]], 0.014, ZT_SEIL, { seg: 5, o: { mat: 'detail' } });
  b.add(horn3(0.12, 0.04, 6), ZT_EISEN, { parent: M, p: [B[0], B[1] + 0.27, B[2]], shine: 0.6 });
  b.add(rockGeo(2, 1), G.h, ztQ(BAU3_STATUE, { parent: M, p: B, s: 0.21, r: [0.4, 0.8, 0.2] }));
  for (const a of [0.3, 0.3 + Math.PI / 2]) b.add(torus3(0.216, 0.014, Math.PI * 2, 4, 12), ZT_SEIL, { parent: M, p: [B[0], B[1] + 0.02, B[2]], r: [0, a, 0], mat: 'detail' });
  // Seil vom Laufrad hinauf zur Rolle
  ztStab(b, M, [-0.82, 0.84, 0.0], [mx - 0.02, oben - 0.1, mz + 0.03], 0.012, ZT_SEIL, { seg: 5, o: { mat: 'detail' } });
}
// 3: Stufenpyramide mit Treppe, Steinköpfe mit Augen aus Jade, hinten zwei Stelen
function tnPyramide3(b, M, H, C, G, dmg) {
  const gras = { top: '#8aa05a', topK: 0.34 };
  const T = [[0, 0.42, 0.75], [0.42, 0.38, 0.65], [0.8, 0.36, 0.56]];
  for (const [i, [y, h, w]] of T.entries()) {
    b.add(ztStumpf(w * 2, w * 2, +(w * 2 - 0.1).toFixed(2), +(w * 2 - 0.1).toFixed(2), h), i % 2 ? C.h : C.s, ztQ(BAU3_QUADER, Object.assign({ parent: M, p: [0, y, 0], shade: 0.12 }, gras)));
    b.add(ztKante(+(w * 2 - 0.02).toFixed(2), 0.075, +(w * 2 - 0.02).toFixed(2)), mixColor(C.h, '#fff2cf', 0.25), ztQ(BAU3_STONE, Object.assign({ parent: M, p: [0, y + h - 0.036, 0] }, gras)));
  }
  // Tempel unter der Plattform
  const y0 = 1.16;
  b.add(ztStumpf(0.92, 0.92, 0.88, 0.88, +(H - y0 - 0.1).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, y0, 0], shade: 0.1 }));
  b.add(gmQ(0.27, 0.36, 0.05), '#16211c', { parent: M, p: [0, y0 + 0.18, 0.45], mat: 'detail' });
  b.add(gmQ(0.17, 0.27, 0.05), G.glut, { parent: M, p: [0, y0 + 0.14, 0.458], mat: 'glow' });
  for (const s of [-1, 1]) b.add(ztFase(0.1, 0.4, 0.12, 0.014), C.h, ztQ(BAU3_STONE, { parent: M, p: [s * 0.18, y0 + 0.2, 0.46] }));
  b.add(ztFase(0.5, 0.11, 0.15, 0.016), TN_JADE[0], ztQ(BAU3_STONE, { parent: M, p: [0, y0 + 0.43, 0.46] }));
  // Treppe: neun Stufen, daneben schräge Wangen mit Bronzeband
  const n = 9;
  for (let i = 0; i < n; i++) { const h = +(((i + 1) * y0) / n).toFixed(3); b.add(gmQ(0.36, h, 0.075), i % 2 ? C.h : mixColor(C.h, C.s, 0.5), ztQ(BAU3_STONE, { parent: M, p: [0, h / 2, 0.98 - i * 0.057] })); }
  for (const s of [-1, 1]) {
    ztStab(b, M, [s * 0.235, 0.1, 1.0], [s * 0.235, y0 + 0.05, 0.5], 0.052, C.s, { kant: true, o: { mat: 'bau', shine: BAU3_STONE } });
    ztStab(b, M, [s * 0.235, 0.165, 1.012], [s * 0.235, y0 + 0.11, 0.512], 0.018, G.eisen, { kant: true, o: { shine: 0.8 } });
  }
  // Steinköpfe: zwei am Fuß der Treppe, je einer an den Seiten und hinten
  const F = [C.s, C.h, C.d];
  for (const s of [-1, 1]) if (!(dmg && s > 0)) tnSteinkopf(b, ztLage(M, [s * 0.53, 0.27, 0.77], [-0.06, s * 0.1, 0]), 0.98, F, G.glut);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) tnSteinkopf(b, ztLage(ztDreh(M, a), [0, 0.6, 0.64], [-0.1, 0, 0]), 0.95, F, G.glut);
  // Feuerschalen auf der ersten Stufe, darin brennt es grün
  for (const [x, z] of [[-0.58, 0.58], [0.58, 0.58]]) {
    b.add(ztStumpf(0.16, 0.16, 0.1, 0.1, 0.2), C.h, ztQ(BAU3_STONE, { parent: M, p: [x, 0.42, z] }));
    b.add(cyl3(0.11, 0.05, 0.09, 8), G.eisen, { parent: M, p: [x, 0.66, z], shine: 0.9 });
    for (const [q, g] of [[0, 0.26], [1, 0.17], [2, 0.15]]) b.add(ztFlamme(g, +(g * 0.27).toFixed(3)), q ? '#c8ffe6' : G.glut, { parent: M, p: [x + [0, 0.035, -0.035][q], 0.69, z + [0, 0.03, 0.01][q]], mat: 'glow' });
  }
  // Plattform: Kragplatte, Brüstung aus Blöcken (vorn niedriger), Bronzeband
  b.add(ztKante(1.12, 0.1, 1.12), mixColor(C.h, '#fff2cf', 0.25), ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.09, 0] }));
  b.add(ztKante(1.03, 0.05, 1.03), G.eisen, { parent: M, p: [0, H - 0.165, 0], shine: 0.7 });
  b.add(tinyBox(0.9, 0.04, 0.9), '#5a4c36', { parent: M, p: [0, H - 0.02, 0], mat: 'detail' });
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    const h = s ? 0.25 : 0.17;
    for (const [i, x] of [-0.27, 0.0, 0.27].entries()) if (!(dmg && !s && i === 2)) b.add(fwStein((s * 3 + i) % 6), [C.s, C.h, mixColor(C.s, C.d, 0.35)][i], ztQ(BAU3_STATUE, { parent: A, p: [x, H + h / 2 - 0.05, 0.5], s: [0.27, h + 0.04, 0.17] }));
  }
  ztEcken(0.5).forEach(([x, z], i) => {
    if (dmg && i === 0) return;
    if (z > 0) {
      b.add(ztFase(0.24, 0.32, 0.24, 0.024), C.h, ztQ(BAU3_STONE, { parent: M, p: [x, H + 0.1, z] }));
      b.add(ztStumpf(0.2, 0.2, 0.05, 0.05, 0.12), TN_JADE[0], { parent: M, p: [x, H + 0.26, z], shine: 0.6 });
      return;
    }
    // Stelen: hohe Steine mit Bronzeband, Auge und Spitze aus Jade
    const Q = ztLage(M, [x * 1.08, H - 0.1, z * 1.08], [0.05, 0, x * -0.1]);
    b.add(ztStumpf(0.27, 0.24, 0.2, 0.18, 1.32), C.s, ztQ(BAU3_QUADER, { parent: Q, shade: 0.12 }));
    for (const y of [0.42, 1.06]) b.add(ztKante(0.27, 0.06, 0.245), G.eisen, { parent: Q, p: [0, y, 0], shine: 0.8 });
    b.add(ztStumpf(0.25, 0.23, 0.05, 0.05, 0.24), TN_JADE[0], { parent: Q, p: [0, 1.32, 0], shine: 0.7 });
    b.add(ztRaute(0.12, 0.2, 0.03), G.glut, { parent: Q, p: [0, 0.76, 0.112], mat: 'glow' });
  });
  // Ranken
  b.add(fwRanke(3), null, { parent: ztLage(M, [0.5, 0.42, 0.655], [-0.12, 0, 0]), s: [0.36, 0.46, 1], mat: 'detail' });
  b.add(fwRanke(5, '#f2a03a'), null, { parent: ztLage(ztDreh(M, -Math.PI / 2), [0.42, 0, 0.745], [-0.1, 0, 0]), s: [0.44, 0.62, 1], mat: 'detail' });
  b.add(fwRanke(1, '', 0, true), null, { parent: ztLage(ztDreh(M, Math.PI / 2), [-0.3, H - 0.62, 0.46]), s: [0.5, 0.5, 1], mat: 'detail' });
}
// 4: Festung aus genietetem Stahl. Zwei Zahnräder treiben sie an, hinten rauchen zwei Schlote, Ketten halten sie am Boden
function tnFestung4(b, M, H, C, G, dmg) {
  const f = 0.924;
  const rad = (y) => 0.58 - 0.09 * (y / H);
  const dunkel = '#3a424e';
  const messing = '#c9983f';
  b.add(tnAcht(0.76, 0.7, 0.2), C.d, ztQ(BAU3_STAHL, { parent: M }));
  b.add(tnAcht(0.58, 0.49, +(H - 0.1).toFixed(3)), C.s, ztQ(BAU3_STAHL, { parent: M, shade: 0.12 }));
  for (const y of [0.98, H - 0.42]) tnBand(b, M, y, rad(y) + 0.035, 0.11, dunkel, '#e9eef5');
  ztTuer(b, M, rad(0.3) * f + 0.012, Object.assign({ tuer: dunkel, tuerQ: BAU3_EISEN, tb: BAU3_STAHL }, C));
  // Strebepfeiler an den Schrägen mit Dornen
  for (let i = 0; i < 4; i++) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    b.add(ztStumpf(0.24, 0.36, 0.14, 0.14, 1.24), dunkel, ztQ(BAU3_STAHL, { parent: A, p: [0, 0, 0.62], r: [-0.06, 0, 0] }));
    for (const y of [0.42, 0.8]) b.add(ztSpitze(0.1, 0.1, 0.26), '#d3dbe6', { parent: A, p: [0, y, 0.78 - y * 0.12], r: [1.0, 0, 0], shine: 0.9 });
  }
  // Ofenluke über der Tür: blaue Glut hinter Gitterstäben
  const yo = 1.28;
  b.add(cyl3(0.21, 0.21, 0.08, 12), messing, { parent: M, p: [0, yo, rad(yo) * f + 0.02], r: [Math.PI / 2, 0, 0], shine: 0.9 });
  b.add(cyl3(0.155, 0.155, 0.09, 12), G.glut, { parent: M, p: [0, yo, rad(yo) * f + 0.026], r: [Math.PI / 2, 0, 0], mat: 'glow' });
  for (const x of [-0.08, 0, 0.08]) b.add(gmQ(0.026, 0.32, 0.03), dunkel, { parent: M, p: [x, yo, rad(yo) * f + 0.08], shine: 0.5 });
  // Zahnräder: links das große, rechts zwei kleinere, die ineinandergreifen
  tnZahnrad(b, M, [-0.58, 0.72, 0.52], 0.36, 12, 0.1, messing, dunkel, 0.1);
  if (!dmg) tnZahnrad(b, M, [0.56, 0.98, 0.5], 0.26, 10, 0.1, messing, dunkel, 0.2);
  tnZahnrad(b, M, [0.7, 0.52, 0.5], 0.22, 9, 0.09, '#8d99a8', messing, dmg ? 0.5 : 0.05);
  tnZahnrad(b, M, [-0.33, 1.22, 0.47], 0.2, 8, 0.08, '#8d99a8', messing, 0.3);
  // Schlote hinten, oben glimmt es
  for (const s of [-1, 1]) {
    const h = dmg && s > 0 ? H - 0.1 : H + (s < 0 ? 0.98 : 0.78);
    b.add(cyl3(0.088, 0.115, +h.toFixed(3), 10), C.h, ztQ(BAU3_RUNDSTAHL, { parent: M, p: [s * 0.46, h / 2, -0.5] }));
    for (const y of [0.5, H - 0.24, h - 0.16]) b.add(cyl3(0.128, 0.128, 0.07, 10), y > H ? messing : dunkel, { parent: M, p: [s * 0.46, y, -0.5], shine: 0.8 });
    b.add(cyl3(0.075, 0.075, 0.02, 10), G.glut, { parent: M, p: [s * 0.46, h + 0.004, -0.5], mat: 'glow' });
  }
  // Kragen: acht Platten, dazwischen Dornen nach außen
  b.add(tnAcht(0.49, 0.66, 0.24), dunkel, ztQ(BAU3_STAHL, { parent: M, p: [0, H - 0.3, 0] }));
  b.add(tnAcht(0.68, 0.68, 0.06), messing, { parent: M, p: [0, H - 0.07, 0], shine: 0.9 });
  b.add(tnAcht(0.52, 0.52, 0.03), '#2b313b', { parent: M, p: [0, H - 0.01, 0], mat: 'detail' });
  for (let i = 0; i < 8; i++) {
    if (dmg && (i === 0 || i === 7)) continue;
    const A = ztDreh(M, (i * Math.PI) / 4);
    const h = i === 0 ? 0.2 : i === 1 || i === 7 ? 0.24 : 0.34;
    b.add(ztFase(0.46, h, 0.07, 0.02), i % 2 ? C.s : C.h, ztQ(BAU3_STAHL, { parent: A, p: [0, H + h / 2 - 0.02, 0.63], r: [0.2, 0, 0] }));
    b.add(ztSpitze(0.1, 0.1, 0.34), '#d3dbe6', { parent: ztDreh(A, Math.PI / 8), p: [0, H + 0.02, 0.68], r: [1.05, 0, 0], shine: 0.9 });
  }
  // Ketten zu vier Ankern im Boden
  for (const [i, s] of [[0, -1], [1, 1]]) for (const v of [1, -1]) {
    const [x, z] = [s * 0.98, v > 0 ? 0.3 : -0.52];
    b.add(ztStumpf(0.22, 0.22, 0.14, 0.14, 0.13), dunkel, ztQ(BAU3_STAHL, { parent: M, p: [x, 0, z], r: [0, 0.6 * s, 0] }));
    b.add(torus3(0.055, 0.02, Math.PI * 2, 5, 8), '#d3dbe6', { parent: M, p: [x, 0.16, z], r: [0, s * v * 0.8, 0], shine: 0.8 });
    if (dmg && !i && v > 0) ztKette(b, M, [x, 0.16, z], [x - 0.16, 0.03, z + 0.2], 0, 0.13, G.eisen);
    else ztKette(b, M, [s * 0.62, H - 0.12, v > 0 ? 0.24 : -0.34], [x, 0.18, z], 0.06, 0.15, G.eisen);
  }
}
// eine riesige Hand hält die Plattform: Unterarm mit Goldmanschette, Handfläche, vier Finger über den Rand, Daumen vorn (s: Seite)
function tnHand5(b, M, H, G, s, dmg) {
  const T = TN_HAND;
  M = ztDreh(M, -s * 0.3);
  let n = s > 0 ? 3 : 0;
  const S = (p, g, r = [0, 0, 0], F = M, f) => { b.add(fwStein(n % 6), f || T[n % 4], ztQ(BAU3_STATUE, { parent: F, p, s: g, r: [r[0], r[1] * s, r[2] * s] })); n++; };
  S([s * 0.72, 0.2, 0.06], [0.42, 0.42, 0.46], [0, 0.2, 0]);
  S([s * 0.71, 0.58, 0.06], [0.36, 0.4, 0.4], [0, -0.1, 0.04]);
  S([s * 0.7, 0.95, 0.06], [0.33, 0.4, 0.37], [0, 0.12, -0.04]);
  for (const y of [0.76, 1.12]) b.add(ztKante(0.42, 0.1, 0.46), G.eisen, { parent: M, p: [s * 0.705, y, 0.06], shine: 0.9 });
  for (const z of [-0.08, 0.06, 0.2]) b.add(ztRaute(0.07, 0.1, 0.03), '#fff0c0', { parent: ztDreh(M, (s * Math.PI) / 2), p: [-s * z, 1.12, 0.92], mat: 'detail' });
  // Handfläche unter dem Rand
  S([s * 0.72, H - 0.68, 0.06], [0.34, 0.34, 0.5], [0, 0, -0.16]);
  S([s * 0.76, H - 0.38, 0.06], [0.3, 0.34, 0.62], [0, 0, -0.3], M, T[0]);
  for (let i = 0; i < 4; i++) {
    if (dmg && s > 0 && i === 3) continue;
    const z = -0.24 + i * 0.185;
    const l = [0.86, 1, 0.98, 0.84][i];
    S([s * 0.86, H - 0.1, z], [0.17, 0.32 * l, 0.165], [0, 0, -0.1], M, i % 2 ? T[2] : T[0]);
    S([s * 0.8, H + 0.14 * l, z], [0.16, 0.25 * l, 0.155], [0, 0, 0.62], M, T[1]);
    S([s * 0.66, H + 0.22 * l, z], [0.2, 0.13, 0.145], [0, 0, 0.12], M, i % 2 ? T[0] : T[2]);
    if (i === 1) b.add(ztKante(0.2, 0.06, 0.19), G.eisen, { parent: M, p: [s * 0.862, H - 0.06, z], r: [0, 0, -0.1 * s], shine: 1 });
  }
  S([s * 0.66, H - 0.3, 0.46], [0.18, 0.32, 0.17], [0.3, 0, 0.42]);
  S([s * 0.54, H - 0.1, 0.56], [0.16, 0.24, 0.15], [0.2, 0, 0.72], M, T[1]);
}
// Goldader über einen Felsblock: dünner Zickzack aus Gold, darin sitzen Klumpen (Winkel a, Höhenanteile q0 bis q1)
function tnGoldader(b, M, B, a, q0, q1, n, s) {
  const P = Array.from({ length: n + 1 }, (_, i) => gmPunkt(B, a + (i % 2 ? 0.2 : -0.16) + Math.sin(i * 2.1) * 0.07, q0 + ((q1 - q0) * i) / n));
  P.forEach((p, i) => {
    if (i < n) zwStab(b, M, p, P[i + 1], 0.021 - i * 0.002, i % 2 ? '#c89a38' : '#e6b94e', { mat: 'detail' });
    if (i % 2) { const g = s * (0.8 + 0.35 * Math.abs(Math.sin(i * 3.1))); b.add(rockGeo(i % 5, 0), i % 4 > 2 ? '#f0c04a' : '#e2a52e', { parent: M, p, s: [g, g * 1.1, g * 0.8], r: [i, i * 1.7, 0], shine: 1, top: '#fff0b0', topK: 0.45 }); }
  });
}
// Gipfel hinter dem Thron. Auf der Rückseite ist das Gesicht des Bergkönigs in den Fels gehauen: Krone, glühende Augen, goldener Bart;
// daneben Simse mit Tannen und Goldadern (Türme lassen sich drehen, dann sieht man diese Seite)
function tnGipfel5(b, M, H, G, dmg) {
  const FELS = ['#5f5673', '#6f6585', '#534b65'];
  // Blöcke wie an der Goldmine: Form, x, z, Halbmesser x und z, Höhe, Drehung, Farbe
  const F = [[2, 0.02, -0.64, 0.46, 0.35, H + 1.6, 2.6, 0], [0, -0.45, -0.58, 0.37, 0.3, H + 1.36, 0, 1], [5, 0.48, -0.58, 0.36, 0.3, H + 1.16, 6.5, 2],
    [3, -0.78, -0.46, 0.27, 0.22, H + 0.54, 3.9, 2], [1, 0.79, -0.44, 0.27, 0.22, H + 0.34, 1.3, 1], [7, 0.62, -0.8, 0.28, 0.22, 1.62, 0.5, 1], [4, -0.6, -0.82, 0.3, 0.22, 1.06, 2.1, 0]];
  for (const [v, x, z, rx, rz, h, r, c] of F) {
    if (dmg && v === 5) continue;
    b.add(gmKlotz(v), FELS[c], ztQ(BAU3_STONE, { parent: M, p: [x, -0.04, z], s: [rx, h, rz], r: [0, r, 0], top: '#fff2cf', topK: 0.9 }));
  }
  for (const [i, x, z, g] of [[1, 0.2, -1.0, 0.17], [3, -0.08, -1.04, 0.12], [2, 0.36, -1.02, 0.09]]) b.add(rockGeo(i, 0), FELS[i % 3], ztQ(BAU3_STONE, { parent: M, p: [x, g * 0.42, z], s: [g * 1.2, g, g], r: [0, i * 1.4, 0] }));
  tnGoldader(b, M, F[1], -2.7, 0.42, 0.95, 6, 0.06);
  if (!dmg) tnGoldader(b, M, F[2], 2.7, 0.56, 0.95, 5, 0.06);
  tnGoldader(b, M, F[0], Math.PI, 0.82, 0.97, 3, 0.05);
  gmTanne(b, M, 0.64, 1.5, -0.82, 0.62);
  if (!dmg) gmTanne(b, M, -0.64, 0.94, -0.86, 0.74);
  // Gesicht: x nach rechts, z aus der Wand heraus; w Abstand der Wand in der Höhe y
  const B = ztDreh(M, Math.PI);
  const w = (y) => -gmPunkt(F[0], Math.PI, (y + 0.04) / F[0][5])[2];
  const y = H + 0.3;
  const T = TN_HAND;
  const S = (v, f, p, s, r) => b.add(fwStein(v), f, ztQ(BAU3_STATUE, { parent: B, p, s, r }));
  const z = w(y - 0.2);
  for (const s of [-1, 1]) {
    // Braue, darunter die Augenhöhle; das Auge schaut etwas nach oben, damit man es von der Kamera aus sieht
    S(s > 0 ? 1 : 4, T[1], [s * 0.21, y + 0.05, z + 0.01], [0.42, 0.14, 0.2], [0.1, 0, s * 0.24]);
    b.add(gmQ(0.3, 0.26, 0.05), '#17111f', { parent: B, p: [s * 0.2, y - 0.16, z + 0.02], r: [-0.3, 0, 0], mat: 'detail' });
    if (!(dmg && s > 0)) b.add(ztRaute(0.23, 0.13, 0.05), G.glut, { parent: B, p: [s * 0.195, y - 0.16, z + 0.055], r: [-0.42, 0, s * 0.2], mat: 'glow' });
    S(s > 0 ? 2 : 5, T[2], [s * 0.33, y - 0.38, z], [0.26, 0.24, 0.2], [0, s * 0.3, 0]);
    // Schnurrbart: zwei Schwünge nach außen
    b.add(ztSpitze(0.17, 0.16, 0.48), '#f0d383', ztQ(BAU3_STATUE, { parent: B, p: [s * 0.02, y - 0.5, z + 0.12], r: [0, 0, -s * 1.95] }));
  }
  S(3, T[1], [0, y - 0.24, z + 0.11], [0.18, 0.4, 0.22], [-0.22, 0, 0]);
  // Bart aus spitzen Strähnen, die mittlere ist die längste: x, Ansatz, Länge, Breite, Abstand, Farbe
  for (const [i, [x, dy, l, d, v, f]] of [[-0.35, 0.5, 0.66, 0.2, -0.03, 0], [0.35, 0.5, 0.66, 0.2, -0.03, 0], [-0.2, 0.54, 1.0, 0.24, 0.03, 1], [0.2, 0.54, 1.0, 0.24, 0.03, 1], [0, 0.56, 1.36, 0.28, 0.07, 2], [-0.1, 0.52, 0.7, 0.16, 0.12, 0], [0.1, 0.52, 0.7, 0.16, 0.12, 0]].entries()) {
    if (dmg && (i === 1 || i === 3)) continue;
    b.add(ztSpitze(d, d * 0.8, l), [G.eisen, '#c79a3e', '#e6c265'][f], ztQ(BAU3_STATUE, { parent: B, p: [x, y - dy, w(y - dy) + v], r: [Math.PI - 0.04, 0, -x * 0.35] }));
  }
  for (const [dy, d] of [[1.34, 0.17], [1.5, 0.13]]) b.add(ztKante(d, 0.05, d * 0.86), '#8e3420', { parent: B, p: [0, y - dy, w(y - dy) + 0.075], shine: 0.6 });
  // Krone auf der Stirn
  const zk = w(y + 0.24);
  b.add(ztKante(0.84, 0.13, 0.22), G.eisen, { parent: B, p: [0, y + 0.22, zk], shine: 1 });
  for (const [i, x] of [-0.34, -0.17, 0, 0.17, 0.34].entries()) {
    if (dmg && i > 2) continue;
    b.add(ztSpitze(0.17, 0.1, +(0.34 - Math.abs(x) * 0.36).toFixed(3)), i % 2 ? '#e9cb7a' : G.eisen, { parent: B, p: [x, y + 0.27, zk + 0.03], shine: 1 });
    b.add(ztRaute(0.08, 0.1, 0.03), ['#5ec8f2', '#e0484f', '#c58cff', '#e0484f', '#5ec8f2'][i], { parent: B, p: [x, y + 0.22, zk + 0.11], mat: 'glow' });
  }
}
// 5: Marmor und Gold zwischen zwei riesigen Händen, hinter dem Thron ragen Gipfel auf
function tnThron5b(b, M, H, C, G, dmg) {
  const gold = G.eisen;
  b.add(ztStumpf(1.36, 1.36, 1.24, 1.24, 0.14), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(1.1, 1.14, 1.04, 1.06, 0.12), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, 0.13, 0] }));
  b.add(ztStumpf(0.92, 0.92, 0.8, 0.8, +(H - 0.3).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.22, 0], shade: 0.12 }));
  const hb = (y) => 0.46 - 0.06 * ((y - 0.22) / (H - 0.3));
  for (const y of [0.98, H - 0.34]) b.add(ztKante(+(hb(y) * 2 + 0.07).toFixed(3), 0.08, +(hb(y) * 2 + 0.07).toFixed(3)), gold, { parent: M, p: [0, y, 0], shine: 0.9 });
  // goldenes Tor zwischen zwei Säulen, darüber drei Gipfel
  b.add(gmQ(0.34, 0.56, 0.06), '#1d1822', { parent: M, p: [0, 0.52, 0.465], mat: 'detail' });
  for (const s of [-1, 1]) {
    b.add(gmQ(0.145, 0.5, 0.05), gold, { parent: M, p: [s * 0.08, 0.5, 0.49], shine: 1 });
    for (const y of [0.38, 0.62]) b.add(gmQ(0.09, 0.14, 0.03), '#b98a34', { parent: M, p: [s * 0.08, y, 0.51], mat: 'detail' });
    b.add(cyl3(0.058, 0.064, 0.66, 10), '#f2ebd8', ztQ(BAU3_RUNDMARMOR, { parent: M, p: [s * 0.24, 0.58, 0.54] }));
    for (const y of [0.27, 0.9]) b.add(ztKante(0.16, 0.06, 0.16), gold, { parent: M, p: [s * 0.24, y, 0.54], shine: 1 });
  }
  b.add(ztKante(0.66, 0.08, 0.22), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, 0.97, 0.53] }));
  for (const [x, w, h] of [[0, 0.24, 0.24], [-0.16, 0.18, 0.15], [0.16, 0.18, 0.15]]) b.add(ztStumpf(w, 0.08, 0.012, 0.012, h), x ? '#e9cb7a' : gold, { parent: M, p: [x, 1.0, 0.56], shine: 1 });
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), H * 0.58, hb(H * 0.58) + 0.005, C, '#ffd98a');
  tnBanner(b, M, H - 0.36, hb(H - 0.6) + 0.05, '#7a2f1c', gold, 5, 0.34, 0.52);
  for (const s of [-1, 1]) tnHand5(b, M, H, G, s, dmg);
  // Plattform mit Goldrand; Brüstung vorn niedrig, dort brennen zwei Schalen
  b.add(ztKante(1.22, 0.13, 1.12), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, H - 0.09, 0] }));
  b.add(ztKante(1.26, 0.05, 1.16), gold, { parent: M, p: [0, H - 0.15, 0], shine: 1 });
  b.add(tinyBox(1.0, 0.04, 0.96), '#5b4d3c', { parent: M, p: [0, H - 0.015, 0], mat: 'detail' });
  for (const [i, x] of [-0.3, 0, 0.3].entries()) if (!(dmg && i === 2)) b.add(ztFase(0.29, 0.2, 0.15, 0.02), i === 1 ? C.h : C.s, ztQ(BAU3_STONE, { parent: M, p: [x, H + 0.07, 0.49] }));
  for (const s of [-1, 1]) {
    if (dmg && s > 0) continue;
    b.add(ztStumpf(0.2, 0.2, 0.14, 0.14, 0.3), C.h, ztQ(BAU3_STONE, { parent: M, p: [s * 0.52, H - 0.03, 0.5] }));
    b.add(cyl3(0.12, 0.06, 0.09, 9), gold, { parent: M, p: [s * 0.52, H + 0.32, 0.5], shine: 1 });
    fwFeuer(b, M, s * 0.52, H + 0.35, 0.5, 0.95);
  }
  tnGipfel5(b, M, H, G, dmg);
  const K = kristallPal3('#ffd86a', '#7a4a08');
  for (const [i, [x, y, z, r, h, n]] of [[-0.19, H + 0.1, -0.42, 0.075, 0.6, 0.18], [0.2, H + 0.08, -0.42, 0.07, 0.5, -0.2], [-0.5, H + 0.05, -0.36, 0.055, 0.34, 0.4], [0.52, H + 0.02, -0.34, 0.055, 0.32, -0.4]].entries()) kristall3(b, ztLage(M, [x, y, z], [-0.12, 0, n]), r, h, K, { v: i, tip: 1.9, lod: 1 });
  for (const [x, z, r, h, n] of [[-0.42, 0.66, 0.05, 0.22, 0.3], [0.44, 0.64, 0.055, 0.26, -0.3], [0.32, 0.72, 0.035, 0.15, 0.1]]) kristall3(b, ztLage(M, [x, 0.02, z], [0.14, 0, n]), r, h, K, { v: 1, tip: 1.6, lod: 1 });
}
function tnGolemturm(b, M, st, dmg) {
  const H = ZT_PH[5][st];
  const G = TN_GOLEM[st];
  const C = TN_GBAU[st];
  if (st === 1) tnFeldturm(b, M, H, 1, C, G, dmg);
  else [tnKran2, tnPyramide3, tnFestung4, tnThron5b][st - 2](b, M, H, C, G, dmg);
  if (dmg) ztTurmSchaden(b, M, C, H, [0, 0.55, 0.55, 0.48, 0.52, 0.44][st]);
}
// Schatten (tnWirft3): Umriss je Form, eck/rund um die Mitte, sonst Punkte neben ihr
function tnGolemSchatten(st, H, x, z, rq, { wurf, stab, saum, eck, rund }) {
  const um = (px, pz, r, y0, y1, n = 6) => { const [ox, oz] = zuUm(px, pz, rq); wurf(ztVieleck(x + ox, z + oz, r, n), y0, y1); };
  const S = (a, y0, c, y1, w) => stab(...zuUm(a[0], a[1], rq), y0, ...zuUm(c[0], c[1], rq), y1, w);
  const g = TN.gr[5][st];
  rund(0.42 * g, H, H + 0.95 * g);
  for (const s of [-1, 1]) um(s * 0.56 * g, 0.1, 0.17 * g, H + 0.1, H + 0.9 * g);
  if (st < 3) eck(0.56, 0, H + 0.12);
  if (st === 2) {
    S([-0.62, -0.42], 0, [-0.62, -0.42], H + 1.18, 0.06);
    S([-0.6, -0.5], H + 1.02, [-1.0, 0.16], H + 1.36, 0.05);
    um(-1.0, 0.14, 0.2, H + 0.24, H + 0.62);
    um(-0.82, 0.08, 0.3, 0.12, 0.86);
  } else if (st === 3) {
    eck(0.73, 0, 0.42);
    eck(0.63, 0.42, 0.8);
    eck(0.54, 0.8, H + 0.2);
    for (const s of [-1, 1]) S([s * 0.54, -0.54], H - 0.1, [s * 0.58, -0.52], H + 1.4, 0.11);
  } else if (st === 4) {
    rund(0.56, 0, H - 0.2);
    rund(0.7, H - 0.2, H + 0.26);
    for (const s of [-1, 1]) S([s * 0.46, -0.5], 0, [s * 0.46, -0.5], H + (s < 0 ? 0.98 : 0.78), 0.11);
  } else if (st === 5) {
    eck(0.56, 0, H + 0.16);
    for (const s of [-1, 1]) um(s * 0.74, 0.24, 0.26, 0, H + 0.24);
    for (const [px, r, h] of [[0.02, 0.3, 1.5], [-0.44, 0.25, 1.26], [0.47, 0.24, 1.06]]) um(px, -0.6, r, H - 0.5, H + h * 0.72);
  }
  return saum(ztViereck(x, z, [0, 0.62, 0.62, 0.76, 0.74, 0.72][st]));
}

// --- Drachenturm ------------------------------------------------------------------------------------------------------------------------
// Der Turm wächst mit seinem Drachen. Fünf Formen: 1 Felsnadeln mit einem wilden Nest, eine Höhle statt der Tür · 2 der Fels ist ummauert,
// darauf eine Holzbühne mit spitzen Pfählen · 3 roter Turm zwischen den Rippen eines toten Riesen, sein Schädel hängt über der Tür ·
// 4 schwarze Feste, in den Fugen steht die Glut, zwei steinerne Drachenköpfe und eine Krone aus Klauen · 5 Sandstein und Gold: Ein goldener
// Drache windet sich um den Schaft, oben Schatz und Lehne aus goldenen Hörnern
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
  const C = TN_FELS[st];
  [null, tnNest1, tnHorst2, tnRippen3, tnFeste4, tnThron5][st](b, M, H, C, dmg);
  if (dmg) ztTurmSchaden(b, M, C, H, [0, 0.5, 0.48, 0.47, 0.5, 0.46][st]);
}
// Baustoff je Form: 1 Felsnadeln, 2 Feldmauer auf Fels, 3 dunkelroter Stein mit Riesenrippen, 4 Basalt mit Glut in den Fugen, 5 Sandstein und Gold
const TN_FELS = [null,
  { b: BAU3_STONE, s: '#8b7b66', h: '#aa9b80', d: '#5e5245' },
  { b: BAU3_QUADER, s: '#846f5b', h: '#b19a7d', d: '#554739' },
  { b: BAU3_QUADER, s: '#8c4739', h: '#bb745c', d: '#4c2721' },
  { b: BAU3_GLUT, s: '#403a46', h: '#6a6171', d: '#25212a' },
  { b: BAU3_QUADER, s: '#e2c992', h: '#fae8bd', d: '#a38355' }
];
const TN_KNOCHEN = ['#e8dcbe', '#cfc09b', '#f4ecd6'];
const TN_AST = ['#7a5a38', '#8f6d46', '#604529', '#a58457'];
// Horst aus Ästen: n Äste im Kreis r auf Höhe y, l halbe Länge, wild: einzelne stehen heraus
function tnAeste(b, M, y, r, n, l, wild, dmg) {
  for (let i = 0; i < n; i++) {
    if (dmg && (i < 2 || i === n - 1)) continue;
    const a = (i / n) * Math.PI * 2;
    const q = a + Math.PI / 2 + (0.28 + 0.3 * wild) * Math.sin(i * 3.1);
    const R = r + 0.035 * Math.sin(i * 2.7);
    const L = l * (1 + 0.22 * Math.sin(i * 1.7) + (wild && i % 4 === 1 ? 0.5 : 0));
    const p = [Math.sin(a) * R, y + (i % 3) * 0.05, Math.cos(a) * R];
    ztStab(b, M, [p[0] - Math.sin(q) * L, p[1] - 0.03 * Math.sin(i), p[2] - Math.cos(q) * L], [p[0] + Math.sin(q) * L, p[1] + 0.05 * Math.cos(i * 2) + (wild && i % 5 === 2 ? 0.16 : 0), p[2] + Math.cos(q) * L], 0.03 + 0.012 * (i % 2), TN_AST[i % 4], { seg: 6 });
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.2;
    b.add(ztStumpf(0.05, 0.02, 0.01, 0.01, 0.2), i % 2 ? '#cdb36a' : '#b89a52', { parent: M, p: [Math.sin(a) * 0.42, y - 0.01, Math.cos(a) * 0.42], r: [1.35, a * 2, 0], mat: 'detail' });
  }
}
function tnEier(b, M, y, L) {
  for (const [x, z, g, c] of L) {
    b.add(sphere3(1, 10, 8), c, { parent: M, p: [x, y, z], s: [g * 0.8, g, g * 0.8], r: [0.2, 0, -0.25], shine: 0.4 });
    for (const [u, v] of [[0.6, 0.5], [-0.3, 0.8], [0.1, 0.2]]) b.add(sphere3(0.014, 5, 3), '#7a8a52', { parent: M, p: [x + u * g * 0.6, y + (v - 0.4) * g, z + g * 0.66], mat: 'detail' });
  }
}
// n Münzen rings um den Rand (jede liegt anders), g Größe
function tnMuenzen(b, M, y, n, r, g = 1) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.39;
    const R = r + 0.03 * (i % 6);
    b.add(cyl3(0.045 * g, 0.045 * g, 0.016, 7), i % 3 ? '#f2c545' : '#d99c2a', { parent: M, p: [Math.sin(a) * R, y + 0.018 * (i % 4), Math.cos(a) * R], r: [0.5 * Math.sin(i), 0, 0.5 * Math.cos(i * 2)], shine: 1, mat: i % 2 ? 'detail' : undefined });
  }
}
// Drachenschädel (Blick nach +z): g Größe, F [Farbe, dunkler, Hörner], auge Farbe des Scheins in den Augen (sonst leere Höhlen)
function tnSchaedel(b, Q, g, F, auge, maul) {
  const S = Q.clone().scale(new THREE.Vector3(g, g, g));
  b.add(ztFase(0.3, 0.2, 0.26, 0.05), F[0], { parent: S, p: [0, 0.02, -0.02] });
  b.add(ztStumpf(0.23, 0.17, 0.12, 0.09, 0.32), F[0], { parent: S, p: [0, -0.005, 0.1], r: [Math.PI / 2 + 0.05, 0, 0] });
  b.add(ztStumpf(0.21, 0.07, 0.1, 0.045, 0.34), F[1], { parent: S, p: [0, -0.13, 0.03], r: [Math.PI / 2 + 0.34, 0, 0] });
  if (maul) b.add(ztFase(0.15, 0.09, 0.16, 0.03), maul, { parent: S, p: [0, -0.1, 0.12], r: [0.2, 0, 0], mat: 'glow' });
  for (const s of [-1, 1]) {
    b.add(ztKante(0.13, 0.05, 0.14), F[0], { parent: S, p: [s * 0.1, 0.125, 0.08], r: [0.25, 0, s * 0.4] });
    b.add(sphere3(0.04, 6, 5), auge || '#1d1512', { parent: S, p: [s * 0.118, 0.05, 0.112], mat: auge ? 'glow' : 'detail' });
    b.add(tinyBox(0.022, 0.02, 0.03), '#241a16', { parent: S, p: [s * 0.036, 0.03, 0.41], mat: 'detail' });
    for (let k = 0; k < 3; k++) b.add(ztSpitze(0.04, 0.034, 0.085), TN_KNOCHEN[2], { parent: S, p: [s * (0.092 - 0.016 * k), -0.055 + 0.008 * k, 0.17 + 0.09 * k], r: [Math.PI, 0, 0], mat: 'detail' });
    b.add(tubeProfile3([[s * 0.1, 0.07, -0.08], [s * 0.24, 0.17, -0.22], [s * 0.36, 0.36, -0.2], [s * 0.35, 0.56, -0.06]], [0.056, 0.046, 0.03, 0.006], 8, 6), F[2], { parent: S });
    b.add(ztSpitze(0.07, 0.07, 0.2), F[2], { parent: S, p: [s * 0.13, -0.02, -0.08], r: [-0.5, 0, -s * 1.35] });
  }
}
// Feuerschale: Fuß bei p, h hoher Ständer, g Größe
function tnSchale(b, M, p, g, metall, h = 0) {
  const A = ztLage(M, p);
  if (h) b.add(cyl3(0.022, 0.032, h, 6), metall, { parent: A, p: [0, h / 2, 0], shine: 0.5 });
  b.add(lathe3('tnfeuer', [[0.03, 0], [0.1, 0.03], [0.14, 0.1], [0.12, 0.1], [0, 0.06]], 9), metall, { parent: A, p: [0, h, 0], s: g, shine: 0.6 });
  fwFeuer(b, A, 0, h + 0.07 * g, 0, 1.2 * g, 'feuer');
}
// 1: Felsnadeln, oben breiter Stein mit einem wilden Nest. Statt einer Tür führt eine Höhle hinein, eine Leiter lehnt daneben
function tnNest1(b, M, H, C, dmg) {
  const moos = '#7c9648';
  const F = [[0, 0, 0, 0.44, H - 0.04, 0], [3, 0.17, -0.06, 0.34, H - 0.2, 1], [5, -0.2, -0.12, 0.33, H - 0.1, 2],
    [1, 0.5, 0.3, 0.26, 0.6, 0], [2, -0.5, 0.33, 0.27, 0.78, 1], [4, 0.46, -0.36, 0.29, 1.0, 2], [6, -0.44, -0.42, 0.29, 1.22, 0], [7, 0.02, -0.55, 0.24, 0.84, 1], [8, 0.6, -0.04, 0.19, 0.4, 2], [2, -0.62, -0.08, 0.19, 0.52, 0], [1, 0.33, 0.55, 0.16, 0.26, 2], [0, -0.3, 0.58, 0.17, 0.3, 1]];
  F.forEach(([v, x, z, r, h, c], i) => b.add(gmKlotz(v), [C.s, mixColor(C.s, C.d, 0.4), mixColor(C.s, C.h, 0.5)][c], ztQ(BAU3_STONE, { parent: M, p: [x, -0.02, z], s: [r, h, r], r: [z * 0.12, i * 1.3, -x * 0.14], top: i > 2 ? moos : C.h, topK: i > 2 ? 0.72 : 0.5 })));
  // oben ragt der Fels nach allen Seiten hinaus
  b.add(gmKlotz(4), mixColor(C.s, C.d, 0.35), ztQ(BAU3_STONE, { parent: M, p: [0, H + 0.02, 0], s: [0.6, 0.42, 0.6], r: [Math.PI, 0.4, 0] }));
  for (const [x, z, r, v] of [[0.4, 0.3, 0.2, 1], [-0.42, 0.24, 0.22, 3], [0.1, -0.46, 0.24, 6], [-0.1, 0.5, 0.17, 8]]) b.add(gmKlotz(v), mixColor(C.s, C.h, 0.4), ztQ(BAU3_STONE, { parent: M, p: [x, H + 0.05, z], s: [r, 0.26, r], r: [Math.PI + z * 0.2, v, x * 0.2] }));
  // Höhle: zwei Findlinge, Sturz, dahinter dunkel
  b.add(ztFase(0.32, 0.52, 0.16, 0.05), '#17110d', { parent: M, p: [0, 0.24, 0.4], mat: 'detail' });
  for (const s of [-1, 1]) b.add(fwStein(s > 0 ? 2 : 4), s > 0 ? C.h : C.s, ztQ(BAU3_STATUE, { parent: M, p: [s * 0.23, 0.23, 0.46], s: [0.17, 0.54, 0.22], r: [0.05, s * 0.3, -s * 0.12] }));
  b.add(fwStein(1), C.h, ztQ(BAU3_STATUE, { parent: M, p: [0.02, 0.56, 0.46], s: [0.6, 0.2, 0.3], r: [0.1, 0.05, 0.05], top: moos, topK: 0.7 }));
  // Leiter, geflickt
  const [L0, L1] = [[0.62, 0, 0.62], [0.4, H - 0.02, 0.46]];
  for (const s of [-1, 1]) ztStab(b, M, [L0[0] + s * 0.09, L0[1], L0[2] - s * 0.1], [L1[0] + s * 0.08, L1[1] + 0.1, L1[2] - s * 0.09], 0.024, ZT_HOLZ[s > 0 ? 2 : 0], { kant: true });
  for (let k = 0; k < 8; k++) {
    if (k === 5 || (dmg && k > 2 && k < 6)) continue;
    const u = (k + 0.7) / 8;
    b.add(gmQ(0.27, 0.035, 0.035), ZT_HOLZ_HELL, ztQ(BAU3_BALKEN, { parent: M, p: [L0[0] + (L1[0] - L0[0]) * u, u * H, L0[2] + (L1[2] - L0[2]) * u], r: [0, 0.84, 0.06 * Math.sin(k * 2.3)] }));
  }
  // Farn in den Ritzen
  for (const [x, y, z, g] of [[-0.44, 0.76, 0.42, 1], [0.44, 0.98, -0.2, 1.1], [0.52, 0.56, 0.4, 0.9], [-0.5, 0.5, 0.0, 0.8]]) for (let k = 0; k < 5; k++) b.add(ztSpitze(0.05, 0.02, +(0.26 * g).toFixed(3)), ['#5f8a3a', '#7ba648', '#4c7430'][k % 3], { parent: M, p: [x, y, z], r: [0.75, k * 1.26 + x, 0], mat: 'detail' });
  b.add(gmFleck(1), '#6b5236', { parent: M, p: [0, H + 0.075, 0], s: [0.58, 1, 0.58], mat: 'detail' });
  tnAeste(b, M, H + 0.1, 0.56, 24, 0.36, 1, dmg);
  tnEier(b, M, H + 0.18, [[0.36, 0.34, 0.12, '#e6e0c0'], [0.47, 0.18, 0.1, '#b8cf9a'], [0.2, 0.46, 0.095, '#d8cfa2']]);
}
// 2: Der Fels ist eingefasst: gemauerter Turm, darauf eine Holzbühne auf Streben mit spitzen Pfählen
function tnHorst2(b, M, H, C, dmg) {
  const f = 0.924;
  const rad = (y) => 0.5 - 0.07 * (y / H);
  for (const [i, [v, x, z, r, h]] of [[0, 0.5, 0.3, 0.24, 0.42], [1, -0.52, 0.24, 0.22, 0.36], [2, 0.44, -0.4, 0.27, 0.86], [3, -0.42, -0.42, 0.29, 1.06], [4, -0.56, -0.1, 0.19, 0.6], [6, 0.56, -0.08, 0.18, 0.54], [7, 0.02, -0.52, 0.22, 0.74]].entries()) b.add(gmKlotz(v), [mixColor(C.s, C.d, 0.55), mixColor(C.s, C.d, 0.25), C.s][i % 3], ztQ(BAU3_STONE, { parent: M, p: [x, -0.02, z], s: [r, h, r], r: [z * 0.12, i * 1.3, -x * 0.16], top: C.h, topK: 0.5 }));
  b.add(tnAcht(0.62, 0.57, 0.16), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(0.5, 0.43, +(H - 0.06).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.14 }));
  ztTuer(b, M, rad(0.3) * f + 0.012, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), H * 0.5, rad(H * 0.5) * f, C, '#ff9a3a');
  for (const s of [-1, 1]) ztFackel(b, M, s * 0.29, 0.7, 0.46, 3);
  // Streben, Balkenkranz, Bohlen
  for (let i = 0; i < 8; i++) {
    const A = ztDreh(M, (i * Math.PI) / 4);
    ztStab(b, A, [0, H - 0.62, rad(H - 0.6) * f - 0.02], [0, H - 0.06, 0.7], 0.036, ZT_HOLZ[i % 4], { kant: true });
    b.add(gmQ(0.6, 0.11, 0.1), i % 2 ? ZT_DUNKEL : ZT_HOLZ[3], ztQ(BAU3_BALKEN, { parent: A, p: [0, H - 0.03, 0.69], r: [0, 0, 0.02 * Math.sin(i * 2)] }));
    if (dmg && (i === 0 || i === 1)) continue;
    // Pfähle, angespitzt
    for (const q of [-0.17, 0.02, 0.2]) {
      const h = 0.3 + 0.08 * Math.sin(i * 2.3 + q * 9);
      b.add(ztStumpf(0.1, 0.09, 0.085, 0.08, +h.toFixed(3)), ZT_HOLZ[(i + (q > 0 ? 1 : 0)) % 4], ztQ(BAU3_HOLZ, { parent: A, p: [q, H, 0.7], r: [0.14, 0, 0.05 * Math.sin(i + q * 20)] }));
      b.add(ztSpitze(0.09, 0.085, 0.12), ZT_HOLZ_HELL, { parent: ztLage(A, [q, H, 0.7], [0.14, 0, 0.05 * Math.sin(i + q * 20)]), p: [0, h, 0], mat: 'detail' });
    }
  }
  b.add(tnAcht(0.72, 0.72, 0.06), '#9a764e', ztQ(BAU3_BRETTER, { parent: M, p: [0, H, 0] }));
  tnBanner(b, M, H - 0.1, 0.75, '#a5321f', '#e0c178', 6, 0.4, 0.78);
  // Riesenknochen lehnen am Fels
  for (const [a, z, k] of [[0.62, 0.72, 1.3], [-0.74, 0.7, 1.05]]) {
    const A = ztDreh(M, a);
    b.add(tubeProfile3([[0, 0, z], [0.04, 0.5 * k, z - 0.04], [0, 1.0 * k, z - 0.22]], [0.045, 0.036, 0.045], 7, 6), TN_KNOCHEN[0], { parent: A });
    for (const q of [-1, 1]) b.add(sphere3(0.052, 7, 5), TN_KNOCHEN[2], { parent: A, p: [q * 0.035, 1.0 * k + 0.01, z - 0.22] });
  }
  tnAeste(b, M, H + 0.09, 0.5, 16, 0.32, 0, dmg);
  tnEier(b, M, H + 0.17, [[0.36, 0.32, 0.12, '#e8c89a'], [0.46, 0.14, 0.105, '#d09a6a']]);
}
// 3: Die Rippen eines toten Riesen wachsen aus dem Boden und schließen sich über dem Horst; über der Tür wacht sein Schädel
function tnRippen3(b, M, H, C, dmg) {
  const f = 0.924;
  const rad = (y) => 0.5 - 0.08 * (y / H);
  b.add(tnAcht(0.68, 0.63, 0.13), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(0.58, 0.54, 0.14), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.13, 0] }));
  b.add(tnAcht(0.5, 0.42, +(H - 0.1).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.16 }));
  for (const y of [0.92, H - 0.52]) tnBand(b, M, y, rad(y) + 0.03, 0.09, ZT_EISEN, '#8d959f');
  ztTuer(b, M, rad(0.3) * f + 0.02, C);
  for (const s of [-1, 1]) ztFackel(b, M, s * 0.29, 0.6, 0.48, 3);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), H * 0.56, rad(H * 0.56) * f + 0.004, C, '#ff9a3a', 1.1);
  tnSchaedel(b, ztLage(M, [0, H * 0.62, 0.5], [0.22, 0, 0]), 1.3, [TN_KNOCHEN[0], TN_KNOCHEN[1], '#8a7658'], '#ff8a2a');
  // Horst aus Fels, am Rand eiserne Dornen
  b.add(tnAcht(0.42, 0.7, 0.3), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.32, 0] }));
  b.add(tnAcht(0.73, 0.7, 0.1), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.03, 0] }));
  for (let i = 0; i < 8; i++) for (const q of [-0.16, 0.16]) if (!(dmg && !i)) b.add(ztSpitze(0.08, 0.08, 0.3), i % 2 ? '#565d68' : ZT_EISEN, { parent: ztDreh(M, (i * Math.PI) / 4), p: [q, H + 0.01, 0.66], r: [1.05, 0, 0], shine: 0.5 });
  b.add(gmFleck(1), '#5a3a2c', { parent: M, p: [0, H + 0.088, 0], s: [0.62, 1, 0.62], mat: 'detail' });
  tnAeste(b, M, H + 0.1, 0.52, 14, 0.32, 0, dmg);
  tnMuenzen(b, M, H + 0.1, 12, 0.36);
  // Rippen mit Eisenschellen, dazwischen Ketten
  for (let i = 0; i < 4; i++) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const vorn = i === 0 || i === 3;
    const h = H + (vorn ? 0.62 : 1.02);
    const kurz = dmg && i === 0;
    b.add(tubeProfile3(kurz ? [[0, 0, 0.7], [0, 0.5, 0.86], [0, 1.1, 0.92]] : [[0, 0, 0.7], [0, 0.6, 0.88], [0, H * 0.62, 0.93], [0, H, 0.93], [0, H + (h - H) * 0.6, 0.86], [0, h, vorn ? 0.66 : 0.5]], kurz ? [0.1, 0.09, 0.05] : [0.1, 0.092, 0.084, 0.072, 0.05, 0.008], kurz ? 7 : 15, 8), TN_KNOCHEN[i % 2], { parent: A, shade: 0.12 });
    b.add(fwStein(i), C.d, ztQ(BAU3_STATUE, { parent: A, p: [0, 0.1, 0.72], s: [0.3, 0.24, 0.28], r: [0, i, 0] }));
    for (const [y, z] of [[0.5, 0.85], [H - 0.06, 0.93]]) if (!(kurz && y > 1)) b.add(cyl3(0.115, 0.115, 0.07, 9), ZT_EISEN, { parent: A, p: [0, y, z], shine: 0.6 });
    if (!kurz) tnKette(b, A, [0, H - 0.08, 0.93], [0, H * 0.7, 0.44], 5, 0.16, 0.042, '#4a4f58');
  }
}
// 4: schwarzer Basalt, in den Fugen steht die Glut. Drachenköpfe speien Feuer, oben eine Krone aus eisernen Klauen
function tnFeste4(b, M, H, C, dmg) {
  const f = 0.924;
  const eisen = '#4a4550';
  const rad = (y) => 0.56 - 0.1 * (y / H);
  b.add(tnAcht(0.72, 0.66, 0.16), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(0.56, 0.46, +(H - 0.1).toFixed(3)), C.s, ztQ(BAU3_GLUT, { parent: M, shade: 0.1 }));
  ztTuer(b, M, rad(0.3) * f + 0.012, C);
  for (const s of [-1, 1]) ztFackel(b, M, s * 0.29, 0.62, 0.52, 3);
  // Strebepfeiler an den Schrägen, außen mit Dornen
  for (let i = 0; i < 4; i++) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const h = dmg && i === 0 ? 0.8 : H * 0.72;
    b.add(ztStumpf(0.26, 0.4, 0.14, 0.16, +h.toFixed(3)), C.d, ztQ(BAU3_QUADER, { parent: A, p: [0, 0, 0.6], r: [-0.05, 0, 0] }));
    for (const k of [0.34, 0.62, 0.9]) b.add(ztSpitze(0.1, 0.1, 0.34), eisen, { parent: A, p: [0, h * k, 0.78 - 0.16 * k], r: [0.95, 0, 0], shine: 0.6 });
  }
  // glühende Risse im Schaft
  for (const [a, y, l, r] of [[0.05, H * 0.46, 0.44, 0.35], [0.1, H * 0.6, 0.36, -0.4], [Math.PI / 2, H * 0.42, 0.5, 0.3], [Math.PI / 2 + 0.08, H * 0.58, 0.36, -0.42], [-Math.PI / 2, H * 0.5, 0.5, -0.3], [Math.PI, H * 0.5, 0.6, 0.25]]) b.add(ztRaute(0.075, l, 0.05), '#ff7a24', { parent: ztDreh(M, a), p: [0, y, rad(y) * f + 0.002], r: [-0.04, 0, r], mat: 'glow' });
  // Speier: links und rechts ein Drachenkopf, an der Kette darunter eine Feuerschale
  for (const s of [-1, 1]) {
    if (dmg && s > 0) continue;
    const A = ztDreh(M, s * 1.12);
    const y = H * 0.68;
    b.add(ztStumpf(0.34, 0.3, 0.24, 0.2, 0.36), C.d, ztQ(BAU3_QUADER, { parent: A, p: [0, y - 0.03, 0.34], r: [1.2, 0, 0] }));
    tnSchaedel(b, ztLage(A, [0, y + 0.1, 0.72], [0.12, 0, 0]), 1.05, [C.h, C.s, eisen], '#ffb03a', '#ff7a24');
    tnKette(b, A, [0, y - 0.08, 0.98], [0, y - 0.5, 0.98], 3, 0, 0.04, '#5a5f68');
    tnSchale(b, A, [0, y - 0.66, 0.98], 1, eisen);
  }
  tnBanner(b, M, H - 0.44, rad(H - 0.8) * f + 0.04, '#6b1a16', '#d8a44a', 6, 0.36, 0.8);
  // Horst: schwarzer Stein, darunter ein Band aus Glut
  b.add(tnAcht(0.46, 0.74, 0.32), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.36, 0] }));
  b.add(tnAcht(0.735, 0.735, 0.05), '#ff7a24', { parent: M, p: [0, H - 0.055, 0], mat: 'glow' });
  b.add(tnAcht(0.78, 0.74, 0.1), C.h, ztQ(BAU3_STAHL, { parent: M, p: [0, H - 0.015, 0] }));
  // Krone aus acht Klauen, hinten höher
  for (let i = 0; i < 8; i++) {
    if (dmg && (i === 0 || i === 7)) continue;
    const a = ((i + 0.5) * Math.PI) / 4;
    const h = 0.42 + 0.72 * Math.pow((1 - Math.cos(a)) / 2, 0.8);
    b.add(tubeProfile3([[0, H - 0.12, 0.68], [0, H + h * 0.3, 0.9], [0, H + h * 0.7, 0.93], [0, H + h, 0.76]], [0.085, 0.075, 0.05, 0.006], 9, 6), eisen, { parent: ztDreh(M, a), shine: 0.7 });
    b.add(ztKante(0.2, 0.13, 0.16), '#6d6674', { parent: ztDreh(M, a), p: [0, H + 0.03, 0.74], shine: 0.7 });
  }
  b.add(gmFleck(1), '#2a2023', { parent: M, p: [0, H + 0.104, 0], s: [0.66, 1, 0.66], mat: 'detail' });
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39;
    const r = 0.38 + 0.05 * (i % 5);
    b.add(ztKante(0.11, 0.08, 0.1), i % 3 === 0 ? '#ff8a2a' : '#2c2529', { parent: M, p: [Math.sin(a) * r, H + 0.11, Math.cos(a) * r], r: [i, i * 2, 0], mat: i % 3 === 0 ? 'glow' : 'detail' });
  }
  tnMuenzen(b, M, H + 0.1, 18, 0.4);
}
// 5: Sandstein und Gold. Ein goldener Drache windet sich um den Turm und bewacht die Tür; oben die Lehne aus goldenen Hörnern und der Schatz
function tnThron5(b, M, H, C, dmg) {
  const au = ZT_GOLD;
  const auD = '#c2913a';
  const f = 0.924;
  const rad = (y) => 0.51 - 0.1 * (y / H);
  b.add(tnAcht(0.76, 0.71, 0.12), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(tnAcht(0.64, 0.6, 0.14), C.h, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.12, 0] }));
  tnBand(b, M, 0.255, 0.57, 0.05, au);
  b.add(tnAcht(0.51, 0.41, +(H - 0.1).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, shade: 0.12 }));
  ztTuer(b, M, rad(0.3) * f + 0.03, C);
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) ztScharte(b, ztDreh(M, a), 0.72, rad(0.72) * f + 0.004, C, '#ffb03a', 1.1);
  // goldene Klauen halten den Fuß
  for (let i = 0; i < 4; i++) for (const q of [-0.3, 0, 0.3]) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2 + q);
    b.add(tubeProfile3([[0, 0.34, 0.5], [0, 0.36, 0.68], [0, 0.18, 0.84 - Math.abs(q) * 0.14], [0, 0.0, 0.86 - Math.abs(q) * 0.14]], [0.08, 0.075, 0.055, 0.008], 6, 6), q ? au : auD, { parent: A, shine: 0.9 });
  }
  // der goldene Drache: Kopf über der Tür, der Leib läuft einmal und noch ein Stück herum, der Schwanz ragt über den Rand
  const pt = (u) => {
    const w = -0.42 + u * Math.PI * 4.1;
    const y = 1.16 + (H - 1.58) * u;
    const r = rad(y) + 0.05;
    return [Math.sin(w) * r, y, Math.cos(w) * r];
  };
  const W = [[0.0, 1.3, 0.8], [-0.1, 1.16, 0.68]];
  for (let i = 0; i <= 19; i++) W.push(pt(i / 19));
  b.add(tubeProfile3(W, [0.105, 0.125, 0.15, 0.16, 0.155, 0.145, 0.13, 0.105, 0.075, 0.035], 54, 7), au, { parent: M, shine: 1 });
  for (let i = 1; i < 19; i++) {
    const u = (i + 0.5) / 19.5;
    const [x, y, z] = pt(u);
    const w = Math.atan2(x, z);
    b.add(ztSpitze(0.09, 0.05, +(0.2 - 0.1 * u).toFixed(3)), '#fff0b8', { parent: ztDreh(M, w), p: [0, y + 0.06, Math.hypot(x, z) + 0.09], r: [0.85, 0, 0], shine: 0.9 });
  }
  tnSchaedel(b, ztLage(M, [0.0, 1.36, 0.84], [0.16, 0, 0]), 1.2, [au, auD, '#fff3cc'], '#ff5a2a', '#ff8a2a');
  // Schale mit goldenem Rand
  b.add(lathe3('tnthron', [[0.4, 0], [0.45, 0.07], [0.62, 0.17], [0.76, 0.26], [0.79, 0.36], [0.7, 0.36]], 16), C.h, ztQ(BAU3_MARMOR, { parent: M, p: [0, H - 0.36, 0], shade: 0.2 }));
  b.add(torus3(0.77, 0.042, Math.PI * 2, 6, 26), au, { parent: M, p: [0, H, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
  b.add(tnAcht(0.74, 0.74, 0.06, 12), '#b8862f', { parent: M, p: [0, H - 0.03, 0], shine: 0.7 });
  for (let i = 0; i < 12; i++) b.add(sphere3(0.042, 6, 5), i % 2 ? '#ff6a4a' : '#fff0b8', i % 2 ? { parent: ztDreh(M, (i * Math.PI) / 6), p: [0, H - 0.12, 0.765], mat: 'glow' } : { parent: ztDreh(M, (i * Math.PI) / 6), p: [0, H - 0.12, 0.765], shine: 1 });
  // Lehne: sieben goldene Hörner wie eine Sonne
  for (let i = -3; i <= 3; i++) {
    if (dmg && i === 3) continue;
    const A = ztDreh(M, Math.PI + i * 0.36);
    const h = [1.42, 1.2, 0.92, 0.66][Math.abs(i)];
    b.add(tubeProfile3([[0, H - 0.06, 0.72], [0, H + h * 0.32, 0.86], [0, H + h * 0.7, 0.94], [0, H + h, 1.06 - 0.02 * Math.abs(i)]], [0.1, 0.085, 0.055, 0.006], 9, 7), i % 2 ? '#fff0c4' : au, { parent: A, shine: 0.9 });
    b.add(ztRaute(0.13, 0.2, 0.06), '#ff5a3a', { parent: A, p: [0, H + 0.12, 0.71], r: [0.1, Math.PI, 0], mat: 'glow' });
    b.add(ztFase(0.2, 0.16, 0.14, 0.03), auD, { parent: A, p: [0, H + 0.05, 0.75], shine: 0.9 });
  }
  // Schatz: Goldhaufen, Münzen, Edelsteine, Kelche
  for (const [x, z, r, h] of [[0.42, 0.36, 0.24, 0.2], [-0.44, 0.34, 0.26, 0.24], [0.54, -0.06, 0.18, 0.15], [-0.56, -0.04, 0.17, 0.14], [0.02, 0.56, 0.2, 0.13]]) b.add(lathe3('tnhauf', [[1, 0], [0.86, 0.3], [0.55, 0.7], [0.2, 0.96], [0, 1]], 9), '#e8b33c', { parent: M, p: [x, H + 0.02, z], s: [r, h, r], r: [0, x * 9, 0], shine: 1 });
  for (const [x, z, r, h] of [[0.42, 0.36, 0.24, 0.2], [-0.44, 0.34, 0.26, 0.24], [0.02, 0.56, 0.2, 0.13]]) for (let k = 0; k < 7; k++) {
    const u = 0.25 + 0.1 * k;
    b.add(cyl3(0.052, 0.052, 0.018, 7), k % 3 ? '#ffdf7a' : '#c98f24', { parent: M, p: [x + Math.sin(k * 2.4) * r * u, H + 0.035 + h * (1.02 - u * u), z + Math.cos(k * 2.4) * r * u], r: [Math.cos(k * 2.4) * u, 0, -Math.sin(k * 2.4) * u], shine: 1 });
  }
  tnMuenzen(b, M, H + 0.1, 20, 0.4, 1.15);
  for (const [i, [x, y, z]] of [[0.44, 0.22, 0.4], [-0.42, 0.25, 0.38], [0.24, 0.12, 0.6], [-0.2, 0.12, 0.62], [0.62, 0.16, 0.06]].entries()) b.add(ztFase(0.09, 0.09, 0.09, 0.028), ['#ff4a4a', '#4ad0ff', '#7dff8a', '#ff4a4a', '#d98aff'][i], { parent: M, p: [x, H + y, z], r: [0.6, i, 0.7], mat: 'glow' });
  for (const [x, z, r] of [[-0.56, 0.24, 0.5], [0.58, 0.2, -0.6]]) b.add(lathe3('tnkelchg', [[0.05, 0], [0.018, 0.03], [0.018, 0.1], [0.06, 0.14], [0.07, 0.22], [0.055, 0.22], [0, 0.15]], 9), au, { parent: M, p: [x, H + 0.14, z], r: [0.3, 0, r], shine: 1 });
  // Banner hängen seitlich vom Rand
  for (const s of [-1, 1]) if (!(dmg && s > 0)) tnBanner(b, ztDreh(M, s * 0.92), H - 0.2, 0.73, '#9c2f1e', au, 6, 0.34, 0.9);
}

// --- Seelenturm --------------------------------------------------------------------------------------------------------------------------
// Vier Krallen greifen oben um die schwebende Seele. Fünf Formen: 1 ein verwitterter Obelisk mit kleinem Kristall · 2 Rippen wachsen am
// Schaft hinauf, zwei steinerne Wächter stehen vor der Tür · 3 gotischer Turm mit leuchtenden Spitzbogenfenstern, Kristalle brechen aus der
// Wand · 4 dunkle Feste, vier Ecktürme tragen hohe Kristallspitzen · 5 Zitadelle aus Amethyst und Gold: In der offenen Mitte steht ein
// Riesenkristall, hinter der Seele spreizen sich zwei Kristallflügel
const TN_SEELST = [null,
  { b: BAU3_STATUE, s: '#837c95', h: '#aaa3b8', d: '#5b556c' },
  { b: BAU3_QUADER, s: '#665b84', h: '#9187b0', d: '#40375a' },
  { b: BAU3_QUADER, s: '#5d46a6', h: '#a08be0', d: '#33256a' },
  { b: BAU3_SEELE, s: '#332a55', h: '#5d5092', d: '#1b1532' },
  { b: BAU3_MARMOR, s: '#7a4fc4', h: '#c3a4f2', d: '#3a1f74' }
];
const TN_VIOLETT = ['#c9a0ff', '#a878f0', '#e6d3ff'];
function tnSeelenturm(b, M, st, dmg) {
  const H = ZT_PH[7][st];
  const C = TN_SEELST[st];
  const K = st === 5 ? kristallPal3('#c58cff', '#35117a') : kristallPal3('#b98cff', '#1e1250');
  [null, tnObelisk1, tnWacht2, tnGotik3, tnSeelfeste4, tnAmethyst5][st](b, M, H, C, dmg, K);
  if (dmg && st < 5) return ztTurmSchaden(b, M, C, H, [0, 0.33, 0.36, 0.37, 0.36][st]);
  if (!dmg) return;
  // Form 5 ist in der Mitte offen: Risse und Ruß neben dem Tor und am Rand der Plattform
  for (const [x, y, z, r, l] of [[-0.3, 0.8, 0.425, 0.5, 0.3], [-0.24, 0.6, 0.435, -0.4, 0.26], [0.3, 0.5, 0.44, 0.7, 0.3], [0.22, H - 0.22, 0.53, -0.6, 0.34], [0.12, H - 0.4, 0.48, 0.5, 0.22]]) b.add(tinyBox(0.035, l, 0.05), '#160f22', { parent: M, p: [x, y, z], r: [y > 1 ? 0.25 : -0.05, 0, r], mat: 'detail' });
  for (const [x, y, z, s] of [[0.32, 0.74, 0.43, 0.2], [0.24, 0.8, 0.425, 0.14], [-0.34, H - 0.2, 0.53, 0.2], [-0.24, H - 0.28, 0.51, 0.15]]) b.add(ztFase(s, s, 0.06, 0.03), '#160f22', { parent: M, p: [x, y, z], r: [y > 1 ? 0.25 : -0.05, 0, x * 5], mat: 'detail' });
  ztBrocken(b, M, C, [[0.6, 0.1, 0.66, 0.24, 0.3], [-0.52, 0.09, 0.72, 0.2, 1.2], [0.14, 0.07, 0.8, 0.17, 2.1], [0.76, 0.06, 0.2, 0.15, 3.4]]);
}
// Stein von [x, y] zu [u, v] zu … auf einer Wand: glühender Riss; f(y) Abstand der Wand
function tnRiss(b, A, Z, f, d = 0.028) {
  for (let i = 0; i + 1 < Z.length; i++) {
    const [x, y] = Z[i];
    const [u, v] = Z[i + 1];
    const m = [(x + u) / 2, (y + v) / 2];
    b.add(tinyBox(d, +(Math.hypot(u - x, v - y) + 0.02).toFixed(3), 0.02), TN_VIOLETT[i % 2], { parent: A, p: [m[0], m[1], f(m[1]) + 0.006], r: [-0.05, 0, -Math.atan2(u - x, v - y)], mat: 'glow' });
  }
}
// Spitzbogen (Fuß bei 0), für Fenster und ihre Rahmen
const tnSpitzbogen = (w, h, t) => geo3(`tnspb${w},${h},${t}`, () => {
  const s = new THREE.Shape([[-0.5, 0], [0.5, 0], [0.5, 0.64], [0.32, 0.85], [0, 1], [-0.32, 0.85], [-0.5, 0.64]].map(([x, y]) => new THREE.Vector2(x * w, y * h)));
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false });
});
// hohes Fenster: heller Rahmen, Scheibe, Pfosten; y Unterkante, f Wand, n Neigung der Wand
function tnBogenfenster(b, A, y, f, w, h, rahmen, licht, pfosten, n = -0.05) {
  const F = ztLage(A, [0, y, f], [n, 0, 0]);
  b.add(tnSpitzbogen(+(w + 0.1).toFixed(3), +(h + 0.1).toFixed(3), 0.05), rahmen, ztQ(BAU3_STONE, { parent: F, p: [0, -0.05, -0.02] }));
  b.add(tnSpitzbogen(w, h, 0.02), licht, { parent: F, p: [0, 0, 0.022], mat: 'glow' });
  b.add(tinyBox(0.022, +(h * 0.86).toFixed(3), 0.02), pfosten, { parent: F, p: [0, h * 0.43, 0.045], mat: 'detail' });
  for (const q of [0.3, 0.62]) b.add(tinyBox(w, 0.02, 0.02), pfosten, { parent: F, p: [0, h * q, 0.045], mat: 'detail' });
}
// Kralle: Rippe aus den Punkten P mit den Halbmessern R im gedrehten Rahmen A, leuchtende Spitze
function tnKralle(b, A, P, R, farbe, n, o = {}) {
  b.add(tubeProfile3(P, R, n, o.rad || 6), farbe, { parent: A, shade: o.shine ? 0 : 0.1, shine: o.shine || 0 });
  if (!o.spitze) return;
  const [p, q] = P.slice(-2);
  b.add(horn3(o.spitze, o.spitze * 0.2, 5), '#e2c8ff', { parent: A, p: [0, q[1] - 0.06, q[2] + 0.04], r: [Math.atan2(q[2] - p[2], q[1] - p[1]), 0, 0], mat: 'glow' });
}
// Schale unter der Seele, darin glimmt es
function tnSeelenschale(b, M, y, metall, g) {
  b.add(lathe3('tnschale', [[0.12, 0], [0.24, 0.03], [0.32, 0.12], [0.34, 0.18], [0.29, 0.18], [0.22, 0.1]], 14), metall, { parent: M, p: [0, y, 0], s: [g, 1, g], shine: 0.7 });
  b.add(sphere3(1, 12, 6), '#9a63f2', { parent: M, p: [0, y + 0.11, 0], s: [0.27 * g, 0.07, 0.27 * g], mat: 'glow' });
  b.add(sphere3(1, 9, 6), '#eadcff', { parent: M, p: [0.01, y + 0.145, 0.01], s: [0.14 * g, 0.06, 0.13 * g], mat: 'glow' });
}
// 1: Obelisk aus einem Stück, schief und verwittert, eine Nische mit einem kleinen Kristall
function tnObelisk1(b, M, H, C, dmg, K) {
  const moos = '#7c9155';
  const hb = (y) => 0.33 - 0.11 * ((y - 0.26) / (H - 0.36));
  b.add(ztStumpf(1.14, 1.14, 1.06, 1.06, 0.13), C.d, ztQ(BAU3_QUADER, { parent: M, top: moos, topK: 0.35 }));
  b.add(ztStumpf(0.88, 0.88, 0.82, 0.82, 0.14), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.12, 0], r: [0, 0.05, 0], top: moos, topK: 0.25 }));
  const S = ztLage(M, [0, 0.24, 0], [0, 0, 0.012]);
  b.add(ztStumpf(0.66, 0.66, 0.44, 0.44, +(H - 0.32).toFixed(3)), C.s, ztQ(BAU3_STATUE, { parent: S, shade: 0.2 }));
  // abgeplatzte Kanten und ein alter Eisenreif, der den Stein zusammenhält
  for (const [x, y, z, g, r] of [[0.3, 0.36, 0.3, 0.17, 0.5], [-0.31, 0.5, 0.28, 0.13, 1.4], [0.27, 0.95, -0.25, 0.14, 2.3], [-0.24, 1.22, 0.22, 0.11, 0.9]]) b.add(fwStein((g * 40) | 0), C.h, ztQ(BAU3_STATUE, { parent: S, p: [x, y - 0.24, z], s: g, r: [r * 0.3, r, 0.2] }));
  b.add(ztKante(+(hb(1.12) * 2 + 0.05).toFixed(3), 0.07, +(hb(1.12) * 2 + 0.05).toFixed(3)), '#5a5360', { parent: S, p: [0, 0.88, 0], shine: 0.4 });
  for (const s of [-1, 1]) b.add(sphere3(0.022, 5, 3), '#8a8494', { parent: S, p: [s * 0.13, 0.88, hb(1.12) + 0.03], mat: 'detail' });
  // Nische
  b.add(tnSpitzbogen(0.36, 0.56, 0.05), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, 0.25, 0.315], r: [-0.06, 0, 0] }));
  b.add(tnSpitzbogen(0.24, 0.45, 0.02), '#1d1630', { parent: M, p: [0, 0.29, 0.362], r: [-0.06, 0, 0], mat: 'detail' });
  kristall3(b, ztLage(M, [0.0, 0.28, 0.4], [0.05, 0.3, 0.08]), 0.05, 0.18, K, { v: 1, tip: 1.8, lod: 1 });
  // wenige Risse
  tnRiss(b, S, [[0.05, 0.98], [-0.02, 1.12], [0.05, 1.25], [0.02, H - 0.46]], (y) => hb(y + 0.24));
  tnRiss(b, ztDreh(S, Math.PI / 2), [[-0.04, 0.3], [0.04, 0.5], [-0.02, 0.68]], (y) => hb(y + 0.24));
  tnRiss(b, ztDreh(S, -Math.PI / 2), [[0.03, 0.62], [-0.05, 0.82], [0.02, 0.98], [-0.02, 1.16]], (y) => hb(y + 0.24));
  // Kopfplatte mit vier kurzen Hörnern
  b.add(ztStumpf(0.42, 0.42, 0.64, 0.64, 0.14), C.d, ztQ(BAU3_STATUE, { parent: M, p: [0, H - 0.13, 0] }));
  b.add(ztKante(0.72, 0.09, 0.72), C.h, ztQ(BAU3_STONE, { parent: M, p: [0, H + 0.04, 0], r: [0, 0.04, 0] }));
  for (let i = 0; i < 4; i++) {
    if (dmg && i === 0) continue;
    const h = [0.8, 0.92, 0.86, 0.96][i];
    tnKralle(b, ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2), [[0, H + 0.02, 0.42], [0, H + h * 0.42, 0.56], [0, H + h * 0.8, 0.53], [0, H + h, 0.38]], [0.06, 0.052, 0.034, 0.007], C.d, 9);
  }
  tnSeelenschale(b, M, H + 0.07, '#6d6480', 0.8);
  for (const [x, z, r, h, n] of [[0.5, 0.42, 0.06, 0.2, -0.3], [0.4, 0.5, 0.04, 0.12, 0.2], [-0.5, 0.36, 0.05, 0.15, 0.35]]) kristall3(b, ztLage(M, [x, 0.08, z], [0.25, x, n]), r, h, K, { v: 2, tip: 1.8, lod: 1 });
}
// Wächter: Steinfigur in Kutte und Kapuze, stützt sich auf ein Schwert; Fuß bei 0, Blick nach +z
function tnWaechter(b, Q, C, metall) {
  b.add(ztKante(0.32, 0.1, 0.3), C.d, ztQ(BAU3_STONE, { parent: Q, p: [0, 0.05, 0] }));
  b.add(ztStumpf(0.28, 0.24, 0.2, 0.17, 0.5), C.s, ztQ(BAU3_STATUE, { parent: Q, p: [0, 0.09, 0], shade: 0.2 }));
  b.add(ztFase(0.32, 0.13, 0.2, 0.04), C.h, ztQ(BAU3_STATUE, { parent: Q, p: [0, 0.6, 0] }));
  b.add(ztStumpf(0.21, 0.21, 0.05, 0.08, 0.26), C.s, ztQ(BAU3_STATUE, { parent: Q, p: [0, 0.64, -0.01], r: [0.08, 0, 0] }));
  b.add(ztFase(0.12, 0.13, 0.06, 0.02), '#150f24', { parent: Q, p: [0, 0.73, 0.085], mat: 'detail' });
  for (const s of [-1, 1]) {
    b.add(tinyBox(0.032, 0.018, 0.02), '#d9b0ff', { parent: Q, p: [s * 0.03, 0.745, 0.112], r: [0, 0, s * 0.3], mat: 'glow' });
    ztStab(b, Q, [s * 0.15, 0.58, 0.04], [s * 0.03, 0.42, 0.17], 0.042, C.h, { kant: true, o: ztQ(BAU3_STATUE, {}) });
  }
  b.add(ztKante(0.055, 0.42, 0.024), metall, { parent: Q, p: [0, 0.24, 0.18], shine: 0.7 });
  b.add(ztKante(0.18, 0.035, 0.04), metall, { parent: Q, p: [0, 0.45, 0.18], shine: 0.7 });
}
// 2: Rippen wachsen aus dem Sockel bis über die Seele, zwei Wächter vor der Tür
function tnWacht2(b, M, H, C, dmg, K) {
  const metall = '#8a7ab8';
  const hb = (y) => 0.36 - 0.1 * (y / H);
  b.add(ztStumpf(1.28, 1.28, 1.2, 1.2, 0.14), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(1.0, 1.0, 0.92, 0.92, 0.16), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.14, 0] }));
  b.add(ztStumpf(0.72, 0.72, 0.52, 0.52, +(H - 0.3).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.28, 0], shade: 0.12 }));
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    tnRiss(b, A, s ? [[0.03, 0.5], [-0.05, 0.74], [0, 0.98], [0.05, 1.2], [-0.03, 1.4], [0.02, H - 0.34]] : [[0, 1.02], [0.05, 1.24], [-0.03, 1.44], [0.02, H - 0.34]], (y) => hb(y - 0.3));
    b.add(ztKante(0.68 - 0.02 * s, 0.09, 0.07), C.h, ztQ(BAU3_STONE, { parent: A, p: [0, H - 0.3, hb(H - 0.3) + 0.01] }));
  }
  ztTuer(b, M, 0.395, C);
  const ys = H + tnSeelenH(2);
  for (let i = 0; i < 4; i++) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const bruch = dmg && i === 0;
    const P = [[0, 0.1, 0.74], [0, 0.5, 0.6], [0, H * 0.62, 0.48], [0, H - 0.06, 0.52], [0, H + 0.34, 0.63], [0, ys + 0.06, 0.6], [0, ys + 0.38, 0.32]];
    tnKralle(b, A, bruch ? P.slice(0, 5) : P, bruch ? [0.1, 0.085, 0.07, 0.075, 0.05] : [0.1, 0.085, 0.07, 0.075, 0.066, 0.045, 0.008], C.d, 18, { spitze: bruch ? 0 : 0.18 });
    for (const [y, z, g] of [[0.46, 0.69, 0.16], [0.86, 0.62, 0.15], [H * 0.72, 0.56, 0.14], [H + 0.16, 0.65, 0.15]]) b.add(ztSpitze(0.07, 0.07, g), C.h, { parent: A, p: [0, y, z], r: [1.15, 0, 0], mat: 'detail' });
    kristall3(b, ztLage(A, [0.13, 0.1, 0.62], [0.42, i, -0.3]), 0.075, 0.26, K, { v: i & 3, tip: 1.8, lod: 1 });
    kristall3(b, ztLage(A, [-0.14, 0.1, 0.58], [0.3, i, 0.35]), 0.05, 0.18, K, { v: (i + 1) & 3, tip: 1.8, lod: 1 });
  }
  for (const s of [-1, 1]) tnWaechter(b, ztLage(M, [s * 0.37, 0.13, 0.56], [0, s * 0.2, 0]).scale(new THREE.Vector3(1.12, 1.12, 1.12)), C, metall);
  b.add(ztStumpf(0.5, 0.5, 0.86, 0.86, 0.2), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.2, 0] }));
  b.add(ztKante(0.94, 0.1, 0.94), mixColor(C.s, C.h, 0.55), ztQ(BAU3_QUADER, { parent: M, p: [0, H + 0.04, 0] }));
  tnSeelenschale(b, M, H + 0.08, metall, 1);
}
// Laterne an einer Kette: hängt bei [0, y, z] im Rahmen A
function tnHaengelaterne(b, A, y, z, metall, g = 1) {
  tnKette(b, A, [0, y + 0.36 * g, z], [0, y, z], 4, 0, 0.028, metall);
  b.add(cyl3(0.03, 0.07, 0.05, 6), metall, { parent: A, p: [0, y - 0.02, z], shine: 0.7 });
  b.add(cyl3(0.058 * g, 0.05 * g, 0.13 * g, 6), '#dcb8ff', { parent: A, p: [0, y - 0.1 * g, z], mat: 'glow' });
  b.add(cyl3(0.065, 0.03, 0.035, 6), metall, { parent: A, p: [0, y - 0.18 * g, z], mat: 'detail' });
}
// 3: gotischer Turm mit Silber, leuchtenden Spitzbogenfenstern und Kristallen, die aus der Wand brechen
function tnGotik3(b, M, H, C, dmg, K) {
  const ag = ZT_SILBER;
  const licht = '#d6b0ff';
  const hb = (y) => 0.38 - 0.1 * (y / H);
  b.add(ztStumpf(1.3, 1.3, 1.22, 1.22, 0.14), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(1.04, 1.04, 0.94, 0.94, 0.18), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.14, 0] }));
  b.add(ztStumpf(0.76, 0.76, 0.56, 0.56, +(H - 0.3).toFixed(3)), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.3, 0], shade: 0.1 }));
  ztTuer(b, M, 0.41, C);
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    for (const y of [0.98, H - 0.34]) b.add(ztKante(+(hb(y) * 2 + 0.1).toFixed(3), 0.06, 0.06), ag, { parent: A, p: [0, y, hb(y) + 0.03], shine: 0.9 });
    tnBogenfenster(b, A, 1.08, hb(1.4) + 0.012, 0.24, 0.72, C.h, licht, ag);
    if (s) tnBogenfenster(b, A, 0.46, hb(0.6) + 0.01, 0.17, 0.38, C.h, licht, ag);
    // Eckpfeiler mit silberner Spitze
    const E = ztDreh(M, Math.PI / 4 + (s * Math.PI) / 2);
    b.add(ztStumpf(0.17, 0.17, 0.12, 0.12, 1.24), C.h, ztQ(BAU3_STONE, { parent: E, p: [0, 0.14, 0.62], r: [-0.06, 0, 0] }));
    b.add(ztSpitze(0.15, 0.15, 0.34), ag, { parent: E, p: [0, 1.36, 0.55], shine: 0.9 });
  }
  // Kristalle brechen aus dem Schaft
  for (const [a, y, n, L] of [[1.0, H * 0.66, 0.95, [[0, 0.095, 0.42], [0.12, 0.065, 0.28], [-0.1, 0.055, 0.22]]], [-0.92, H * 0.44, 0.9, [[0, 0.105, 0.46], [-0.13, 0.065, 0.3], [0.12, 0.06, 0.24]]], [2.6, H * 0.52, 1.0, [[0, 0.09, 0.4], [0.12, 0.06, 0.24]]]]) {
    L.forEach(([x, r, h], i) => kristall3(b, ztLage(ztDreh(M, a), [x, y - 0.03 * i, 0.3], [n - 0.18 * i, 0, -x * 2.6]), r, h, K, { v: i, tip: 2, lod: 1 }));
  }
  const ys = H + tnSeelenH(3);
  for (let i = 0; i < 4; i++) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const bruch = dmg && i === 0;
    const P = [[0, H - 0.5, 0.4], [0, H - 0.1, 0.56], [0, H + 0.36, 0.74], [0, ys + 0.1, 0.72], [0, ys + 0.5, 0.36]];
    tnKralle(b, A, bruch ? P.slice(0, 3) : P, bruch ? [0.05, 0.085, 0.05] : [0.05, 0.088, 0.08, 0.055, 0.008], '#b9c3d8', 15, { spitze: bruch ? 0 : 0.24, shine: 0.8 });
    b.add(ztKante(0.19, 0.1, 0.19), C.d, { parent: ztLage(A, [0, H - 0.02, 0.6], [0.3, 0, 0]), shine: 0.9 });
    if (bruch) continue;
    b.add(cyl3(0.075, 0.095, 0.1, 8), C.h, { parent: ztLage(A, [0, H + 0.52, 0.755]) });
    tnHaengelaterne(b, A, H - 0.1, 0.82, ag);
    kristall3(b, ztLage(A, [0.15, 0.1, 0.66], [0.42, i, -0.3]), 0.08, 0.28, K, { v: i & 3, tip: 1.8, lod: 1 });
  }
  b.add(ztStumpf(0.54, 0.54, 0.92, 0.92, 0.22), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.22, 0] }));
  b.add(ztKante(1.0, 0.1, 1.0), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, H + 0.04, 0] }));
  b.add(ztKante(1.04, 0.035, 1.04), ag, { parent: M, p: [0, H + 0.02, 0], shine: 0.9 });
  tnSeelenschale(b, M, H + 0.08, ag, 1.1);
}
// 4: dunkle Feste. In den Fugen glüht es, vier Ecktürme mit Strebebögen tragen Spitzen aus Kristall, davor brennt Seelenfeuer
function tnSeelfeste4(b, M, H, C, dmg, K) {
  const ag = '#a9b4c8';
  const licht = '#d6b0ff';
  const hb = (y) => 0.38 - 0.09 * (y / H);
  b.add(ztStumpf(1.36, 1.36, 1.28, 1.28, 0.16), C.d, ztQ(BAU3_QUADER, { parent: M }));
  b.add(ztStumpf(0.78, 0.78, 0.6, 0.6, +(H - 0.2).toFixed(3)), C.s, ztQ(BAU3_SEELE, { parent: M, p: [0, 0.14, 0], shade: 0.08 }));
  ztTuer(b, M, 0.405, C);
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    if (s) tnBogenfenster(b, A, 0.5, hb(0.8) + 0.012, 0.26, 0.9, C.h, licht, ag);
    b.add(ztKante(+(hb(H * 0.66) * 2 + 0.08).toFixed(3), 0.08, 0.07), ag, { parent: A, p: [0, H * 0.66, hb(H * 0.66) + 0.02], shine: 0.7 });
  }
  tnBanner(b, M, H - 0.46, hb(H - 0.8) + 0.03, '#4a2a8a', ag, 7, 0.36, 0.96);
  // Ecktürme mit Kristallspitze und Strebebogen
  ztEcken(0.485).forEach(([x, z], i) => {
    const h = dmg && i === 0 ? 0.9 : H * 0.62;
    const A = ztLage(M, [x, 0.1, z], [0, Math.atan2(x, z), 0]);
    b.add(tnAcht(0.215, 0.175, +h.toFixed(3)), mixColor(C.s, C.h, 0.35), ztQ(BAU3_QUADER, { parent: A, shade: 0.12 }));
    b.add(tnAcht(0.25, 0.23, 0.12), C.d, ztQ(BAU3_QUADER, { parent: A }));
    if (dmg && i === 0) return;
    b.add(tnBox4(0.09, 0.3), licht, { parent: A, p: [0, h * 0.6, 0.172], r: [-0.03, 0, 0], mat: 'glow' });
    b.add(tnAcht(0.18, 0.235, 0.1), C.d, ztQ(BAU3_QUADER, { parent: A, p: [0, h - 0.02, 0] }));
    b.add(tnAcht(0.24, 0.24, 0.05), ag, { parent: A, p: [0, h + 0.07, 0], shine: 0.8 });
    for (let k = 0; k < 4; k++) b.add(ztSpitze(0.09, 0.07, 0.24), ag, { parent: ztDreh(A, (k * Math.PI) / 2 + Math.PI / 4), p: [0, h + 0.1, 0.19], r: [0.12, 0, 0], shine: 0.8 });
    kristall3(b, ztLage(A, [0, h + 0.06, 0], [0, i, 0.03 * (i - 1.5)]), 0.135, 0.44, K, { v: i, tip: 3, lod: 0 });
    // Strebebogen zum Schaft
    b.add(tube3([[0, h * 0.86, -0.12], [0, h * 1.06, -0.26], [0, h * 1.2, -0.42]], 0.05, 0.04, 7, 5), C.h, { parent: A });
  });
  // Plattform mit silbernen Dornen
  b.add(ztStumpf(0.58, 0.58, 1.04, 1.04, 0.28), C.d, ztQ(BAU3_QUADER, { parent: M, p: [0, H - 0.28, 0] }));
  b.add(ztKante(1.12, 0.1, 1.12), C.s, ztQ(BAU3_SEELE, { parent: M, p: [0, H + 0.04, 0] }));
  b.add(ztKante(1.16, 0.035, 1.16), licht, { parent: M, p: [0, H + 0.01, 0], mat: 'glow' });
  for (let s = 0; s < 4; s++) for (const q of [-0.3, 0, 0.3]) if (!(dmg && !s && q > 0)) b.add(ztSpitze(0.12, 0.1, q ? 0.24 : 0.34), ag, { parent: ztDreh(M, (s * Math.PI) / 2), p: [q, H + 0.08, 0.5], r: [0.2, 0, 0], shine: 0.8 });
  const ys = H + tnSeelenH(4);
  for (let i = 0; i < 4; i++) {
    const A = ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2);
    const bruch = dmg && i === 0;
    const P = [[0, H - 0.3, 0.52], [0, H + 0.08, 0.76], [0, H + 0.56, 0.9], [0, ys + 0.26, 0.82], [0, ys + 0.74, 0.44]];
    tnKralle(b, A, bruch ? P.slice(0, 3) : P, bruch ? [0.07, 0.1, 0.05] : [0.07, 0.108, 0.094, 0.062, 0.008], C.d, 15, { spitze: bruch ? 0 : 0.3 });
    for (const [y, z, g] of [[H + 0.2, 0.86, 0.22], [H + 0.52, 0.96, 0.24], [ys + 0.18, 0.9, 0.2]]) if (!(bruch && y > H + 0.4)) b.add(ztSpitze(0.08, 0.08, g), C.h, { parent: A, p: [0, y, z], r: [1.0, 0, 0], mat: 'detail' });
  }
  tnSeelenschale(b, M, H + 0.08, ag, 1.2);
  // Feuerschalen vor der Tür
  for (const s of [-1, 1]) {
    const A = ztLage(M, [s * 0.34, 0.14, 0.62]);
    b.add(ztStumpf(0.16, 0.16, 0.1, 0.1, 0.34), C.h, ztQ(BAU3_STONE, { parent: A }));
    b.add(lathe3('tnfeuer', [[0.03, 0], [0.1, 0.03], [0.14, 0.1], [0.12, 0.1], [0, 0.06]], 9), ag, { parent: A, p: [0, 0.33, 0], shine: 0.7 });
    fwFeuer(b, A, 0, 0.4, 0, 1.1, 'seele');
  }
}
const tnBox4 = (w, h) => tnSpitzbogen(w, h, 0.02);
// 5: Amethyst und Gold. Unten der Bau mit dem Tor, in der offenen Mitte der Riesenkristall zwischen vier Säulen, oben Krone und Flügel
function tnAmethyst5(b, M, H, C, dmg, K) {
  const au = ZT_GOLD;
  const licht = '#e2c4ff';
  const G = (o) => Object.assign({ parent: M, shine: 0.9 }, o);
  const y1 = 0.98; // Boden der offenen Mitte
  const y2 = H - 0.62; // Decke
  b.add(ztStumpf(1.4, 1.4, 1.32, 1.32, 0.12), C.d, ztQ(BAU3_MARMOR, { parent: M }));
  b.add(ztStumpf(1.16, 1.16, 1.08, 1.08, 0.12), C.s, ztQ(BAU3_MARMOR, { parent: M, p: [0, 0.12, 0] }));
  b.add(ztKante(1.12, 0.035, 1.12), au, G({ p: [0, 0.24, 0] }));
  b.add(ztStumpf(0.9, 0.9, 0.8, 0.8, +(y1 - 0.26).toFixed(3)), C.s, ztQ(BAU3_MARMOR, { parent: M, p: [0, 0.24, 0], shade: 0.1 }));
  ztTuer(b, M, 0.455, C);
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    const E = ztDreh(M, Math.PI / 4 + (s * Math.PI) / 2);
    if (s) tnBogenfenster(b, A, 0.36, 0.43, 0.26, 0.5, au, licht, au, -0.06);
    // goldene Eckkante, davor eine Nadel mit Kristall
    ztStab(b, E, [0, 0.24, 0.635], [0, y1, 0.565], 0.036, au, { seg: 6, o: { shine: 0.9 } });
    b.add(ztStumpf(0.2, 0.2, 0.13, 0.13, 0.34), C.h, ztQ(BAU3_MARMOR, { parent: E, p: [0, 0.1, 0.8] }));
    b.add(ztKante(0.17, 0.04, 0.17), au, { parent: E, p: [0, 0.45, 0.8], shine: 0.9 });
    kristall3(b, ztLage(E, [0, 0.46, 0.8], [0, s, 0]), 0.075, 0.22, K, { v: s, tip: 2.6, lod: 1 });
  }
  b.add(ztKante(0.94, 0.07, 0.94), au, G({ p: [0, y1 + 0.01, 0] }));
  b.add(ztKante(0.86, 0.06, 0.86), C.h, ztQ(BAU3_MARMOR, { parent: M, p: [0, y1 + 0.06, 0] }));
  // Riesenkristall mit kleinen daneben
  kristall3(b, ztLage(M, [0, y1 + 0.08, 0], [0, 0.4, 0.03]), 0.27, y2 - y1 - 0.62, K, { v: 0, tip: 1.7, lod: 0 });
  for (const [x, z, r, h, n, m] of [[0.2, 0.2, 0.1, 0.3, 0.3, -0.35], [-0.24, 0.14, 0.09, 0.36, 0.2, 0.36], [0.1, -0.24, 0.1, 0.28, -0.4, -0.1], [-0.1, 0.26, 0.07, 0.18, 0.45, 0.2]]) kristall3(b, ztLage(M, [x, y1 + 0.08, z], [n, x * 5, m]), r, h, K, { v: 1, tip: 1.9, lod: 1 });
  // vier Säulen, oben Spitzbögen
  ztEcken(0.35).forEach(([x, z], i) => {
    const h = y2 - y1 - 0.06;
    const kurz = dmg && i === 0;
    b.add(cyl3(0.052, 0.062, +(kurz ? h * 0.4 : h).toFixed(3), 8), C.h, ztQ(BAU3_RUNDMARMOR, { parent: M, p: [x, y1 + 0.08 + (kurz ? h * 0.2 : h / 2), z] }));
    for (const q of kurz ? [0.03] : [0.03, 0.5, 0.95]) b.add(cyl3(0.082, 0.082, 0.06, 8), au, G({ p: [x, y1 + 0.08 + h * q, z] }));
  });
  for (let s = 0; s < 4; s++) for (const q of [-1, 1]) if (!(dmg && !s && q > 0)) ztStab(b, ztDreh(M, (s * Math.PI) / 2), [q * 0.33, y2 - 0.3, 0.35], [0, y2 + 0.02, 0.37], 0.03, au, { kant: true, o: { shine: 0.9 } });
  // Decke, Plattform
  b.add(ztStumpf(0.84, 0.84, 1.1, 1.1, 0.5), C.s, ztQ(BAU3_MARMOR, { parent: M, p: [0, y2, 0], shade: 0.15 }));
  b.add(ztKante(0.88, 0.07, 0.88), au, G({ p: [0, y2 + 0.02, 0] }));
  for (let s = 0; s < 4; s++) {
    const A = ztDreh(M, (s * Math.PI) / 2);
    b.add(ztRaute(0.2, 0.3, 0.07), au, { parent: A, p: [0, y2 + 0.27, 0.49], r: [0.25, 0, 0], shine: 0.9 });
    b.add(ztRaute(0.13, 0.21, 0.07), licht, { parent: A, p: [0, y2 + 0.27, 0.503], r: [0.25, 0, 0], mat: 'glow' });
    for (const q of [-0.36, -0.18, 0, 0.18, 0.36]) if (!(dmg && !s && q > 0.1)) b.add(ztSpitze(0.13, 0.09, q ? 0.2 + 0.05 * (Math.abs(q) < 0.2 ? 1 : 0) : 0.36), au, { parent: A, p: [q, H + 0.06, 0.54], r: [0.16, 0, 0], shine: 0.9 });
  }
  b.add(ztKante(1.18, 0.12, 1.18), C.h, ztQ(BAU3_MARMOR, { parent: M, p: [0, H - 0.05, 0] }));
  b.add(ztKante(1.22, 0.05, 1.22), au, G({ p: [0, H + 0.03, 0] }));
  b.add(ztKante(1.06, 0.04, 1.06), C.d, ztQ(BAU3_MARMOR, { parent: M, p: [0, H + 0.05, 0] }));
  // goldene Krallen
  const ys = H + tnSeelenH(5);
  for (let i = 0; i < 4; i++) {
    if (dmg && i === 0) continue;
    const vorn = i === 0 || i === 3;
    tnKralle(b, ztDreh(M, Math.PI / 4 + (i * Math.PI) / 2), [[0, y2 + 0.3, 0.66], [0, H + 0.08, 0.86], [0, H + 0.52, 0.98], [0, ys + (vorn ? 0.1 : 0.3), 0.9], [0, ys + (vorn ? 0.5 : 0.8), 0.54]], [0.06, 0.1, 0.09, 0.06, 0.008], au, 14, { spitze: 0.3, shine: 0.9 });
  }
  tnSeelenschale(b, M, H + 0.07, au, 1.25);
  // Flügel: goldener Bug, daran sechs lange Kristallfedern je Seite
  for (const s of [-1, 1]) {
    if (dmg && s > 0) continue;
    const z = -0.6;
    b.add(tubeProfile3([[s * 0.2, H - 0.2, z + 0.05], [s * 0.5, H + 0.5, z - 0.06], [s * 0.78, H + 1.05, z - 0.08], [s * 0.94, H + 1.5, z - 0.04]], [0.07, 0.066, 0.045, 0.01], 12, 6), au, { parent: M, shine: 0.9 });
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      const w = 0.42 + 1.18 * (1 - u); // Neigung nach außen, die unteren liegen flacher
      const l = 0.44 + 0.34 * Math.sin((0.3 + 0.62 * u) * Math.PI);
      kristall3(b, ztLage(M, [s * (0.36 + 0.46 * u), H + 0.16 + 1.0 * u, z - 0.05 - 0.012 * i], [-0.1, 0, -s * w]), 0.075 + 0.012 * Math.sin(u * 3), l, K, { v: i & 3, tip: 3.4, lod: 1 });
    }
  }
}
// Ruine: Stumpf wie bei den anderen Türmen (Felsennest und Obelisk haben ihren eigenen), davor liegen die Reste der Form
function tnRuine(b, M, ai, st, k) {
  const G = TN_GOLEM[st];
  const C = ai === 5 ? TN_GBAU[st] : [TN_BLITZ, 0, TN_FELS, TN_SEELST][ai - 4][st];
  // liegt am Boden und zeigt in Richtung a; n hebt das vordere Ende an
  const liegt = (x, y, z, a, n = 0) => ztLage(M, [x, y, z], [Math.PI / 2 - n, 0, a]);
  if (ai === 6 && st === 1) {
    for (const [v, x, z, r, h, c] of [[0, 0.06, -0.12, 0.4, 0.6, 0], [3, -0.4, -0.32, 0.3, 1.04, 1], [5, 0.42, -0.36, 0.3, 0.74, 2], [1, -0.5, 0.24, 0.26, 0.5, 0], [2, 0.5, 0.2, 0.26, 0.38, 1], [6, 0.02, 0.44, 0.27, 0.24, 2], [4, 0.04, -0.54, 0.26, 0.86, 0]]) b.add(gmKlotz(v), [C.s, mixColor(C.s, C.d, 0.4), mixColor(C.s, C.h, 0.5)][c], ztQ(BAU3_STONE, { parent: M, p: [x, -0.02, z], s: [r, h, r], r: [z * 0.2, v * 1.3, -x * 0.2], top: '#7c9648', topK: 0.5, shade: 0.16 }));
    ztBrocken(b, M, C, [[0.24, 0.1, 0.66, 0.24, 0.4], [-0.3, 0.08, 0.62, 0.2, 1.3], [0.68, 0.07, -0.06, 0.18, 2.2], [-0.7, 0.06, -0.04, 0.16, 0.8], [0.1, 0.34, 0.16, 0.26, 1.9]]);
  } else if (ai === 7 && st === 1) {
    b.add(ztStumpf(1.14, 1.14, 1.06, 1.06, 0.13), C.d, ztQ(BAU3_QUADER, { parent: M, top: '#7c9155', topK: 0.35 }));
    b.add(ztStumpf(0.88, 0.88, 0.82, 0.82, 0.14), C.s, ztQ(BAU3_QUADER, { parent: M, p: [0, 0.12, 0], r: [0, 0.05, 0] }));
    // der Obelisk ist schräg abgebrochen, seine Spitze liegt daneben
    b.add(ztStumpf(0.66, 0.66, 0.58, 0.58, 0.44), C.s, ztQ(BAU3_STATUE, { parent: M, p: [0, 0.24, 0], shade: 0.2 }));
    for (const [v, x, y, z, g] of [[1, -0.14, 0.72, -0.12, 0.34], [4, 0.14, 0.7, -0.14, 0.26], [2, -0.16, 0.68, 0.14, 0.24]]) b.add(fwStein(v), v === 2 ? C.h : C.s, ztQ(BAU3_STATUE, { parent: M, p: [x, y, z], s: g, r: [0.2, v, 0.15] }));
    b.add(ztStumpf(0.52, 0.52, 0.44, 0.44, 0.66), C.s, ztQ(BAU3_STATUE, { parent: ztLage(M, [0.5, 0.25, 0.36], [1.34, 0, -0.75]), p: [0, -0.33, 0], shade: 0.2 }));
    ztBrocken(b, M, C, [[-0.5, 0.18, 0.48, 0.2, 0.4], [-0.62, 0.08, 0.2, 0.17, 1.3], [0.2, 0.16, 0.62, 0.14, 2.2], [-0.2, 0.16, 0.56, 0.13, 0.7]]);
  } else ztTurmRuine(b, M, ai, st, k, C);
  if (ai === 4) {
    // Windungen der Spule, die Kugel, ein verbogener Fangarm
    const m = st === 5 ? [ZT_GOLD, '#c2913a', '#ffe9a8'] : TN_KUPFER;
    for (const [x, y, z, r, a, e] of [[0.1, 0.32, 0.1, 0.17, 1.2, 0.4], [0.18, 0.28, 0.2, 0.15, 1.9, 1.0], [-0.42, 0.06, 0.6, 0.16, 1.5, 0.2]]) b.add(torus3(r, 0.034, Math.PI * 1.7, 6, 12), m[0], { parent: M, p: [x, y, z], r: [a, e, 0], shine: 0.9 });
    b.add(sphere3(0.15, 10, 8), m[2], { parent: M, p: [0.52, 0.13, 0.5], shine: 1 });
    b.add(tube3([[-0.1, 0.24, 0.2], [0.05, 0.5, 0.32], [0.26, 0.42, 0.52], [0.4, 0.14, 0.64]], 0.03, 0.02, 8, 6), m[1], { parent: M });
    if (st === 1) for (let i = 0; i < 7; i++) b.add(ztKante(0.7 - (i % 3) * 0.12, 0.05, 0.12), ZT_HOLZ[i % 4], ztQ(BAU3_BALKEN, { parent: M, p: [Math.cos(i * 2.39) * (0.14 + (i % 3) * 0.16), 0.3 - (i % 3) * 0.1, Math.sin(i * 2.39) * (0.14 + (i % 3) * 0.16)], r: [0, i * 2.39 + k, i % 2 ? 0.2 : -0.14] }));
    else if (st === 2) tnNebenspule(b, liegt(-0.3, 0.13, 0.46, 0.9, 0.1), 1.2, 5, m[0]);
    else if (st === 3) {
      // erloschene Blitzröhren und ein Stück vom grünen Dach
      for (const [x, y, z, a, n] of [[-0.14, 0.1, 0.66, 1.3, 0.04], [0.24, 0.34, -0.04, 2.5, 0.3]]) {
        const R = liegt(x, y, z, a, n);
        b.add(cyl3(0.064, 0.064, 0.66, 9), '#4d6a86', { parent: R, shine: 0.6 });
        for (const q of [-0.33, 0.33]) b.add(cyl3(0.09, 0.09, 0.12, 9), m[0], { parent: R, p: [0, q, 0], shine: 0.9 });
      }
      b.add(ztStumpf(0.56, 0.4, 0.3, 0.34, 0.05), TN_PATINA[0], ztQ(BAU3_BLECH, { parent: M, p: [0.5, 0.18, -0.02], r: [0.3, 0.7, -0.62], top: TN_PATINA[2], topK: 0.5 }));
    } else if (st === 4) {
      const R = liegt(-0.06, 0.16, 0.64, 1.36, 0.06);
      b.add(cyl3(0.088, 0.115, 1.16, 9), C.h, ztQ(BAU3_RUNDSTAHL, { parent: R }));
      for (const q of [-0.4, 0.1, 0.5]) b.add(cyl3(0.128, 0.128, 0.08, 9), q > 0.3 ? m[0] : C.d, { parent: R, p: [0, q, 0], shine: 0.8 });
      b.add(ztFase(0.5, 0.7, 0.07, 0.03), C.d, ztQ(BAU3_STAHL, { parent: M, p: [0.56, 0.26, -0.12], r: [-0.4, 1.3, 0.3] }));
      b.add(tube3([[-0.4, 0.5, -0.2], [-0.1, 0.3, 0.1], [0.24, 0.36, 0.3], [0.5, 0.05, 0.3], [0.8, 0.03, 0.44]], 0.028, 0.028, 11, 5), '#2a2e38', { parent: M });
    } else if (st === 5) {
      // ein Türmchen ist herabgestürzt
      b.add(lathe3('tnhut', [[0.21, 0], [0.18, 0.06], [0.09, 0.27], [0.02, 0.5]], 9), '#2f55b8', bauRoof3({ parent: liegt(-0.28, 0.17, 0.58, -0.9, 0.05), shade: 0.15 }));
      b.add(cyl3(0.135, 0.145, 0.34, 9), C.h, ztQ(BAU3_RUNDMARMOR, { parent: liegt(-0.5, 0.14, 0.4, -0.9), p: [0, 0, 0] }));
      b.add(torus3(0.6, 0.036, Math.PI * 0.8, 6, 14), m[0], { parent: M, p: [0.1, 0.3, -0.04], r: [1.75, 0.2, 0.4], shine: 1 });
      for (const [x, z, a] of [[0.24, 0.7, 0.4], [0.7, 0.16, 2.2], [0.06, 0.62, 1.4]]) b.add(ztStumpf(0.16, 0.05, 0.012, 0.012, 0.36), m[0], { parent: liegt(x, 0.05, z, a), shine: 0.9 });
    }
  } else if (ai === 5) {
    // der Riese liegt in Stücken davor, die Augen sind aus
    b.add(fwStein(1), G.h, ztQ(BAU3_STATUE, { parent: M, p: [0.42, 0.19, 0.56], s: [0.36, 0.32, 0.34], r: [0.3, 0.5, 0.35] }));
    for (const s of [-1, 1]) b.add(sphere3(0.03, 6, 5), '#2a241e', { parent: ztLage(M, [0.42, 0.19, 0.56], [0.3, 0.5, 0.35]), p: [s * 0.08, 0.02, 0.19], mat: 'detail' });
    for (const [x, y, z, g, r] of [[-0.46, 0.14, 0.5, 0.26, 0.4], [0.02, 0.34, 0.1, 0.3, 1.2], [-0.14, 0.12, 0.66, 0.2, 2.2]]) b.add(fwStein((g * 20) | 0), G.s, ztQ(BAU3_STATUE, { parent: M, p: [x, y, z], s: g, r: [r * 0.3, r, 0.2] }));
    if (st === 2) {
      // Mast und Laufrad sind umgestürzt
      gmStamm(b, M, [-0.72, 0.1, -0.24], [0.12, 0.36, 0.42], 0.058, ZT_HOLZ[1], 3);
      gmStamm(b, M, [0.7, 0.06, -0.3], [0.52, 0.06, 0.34], 0.045, ZT_HOLZ[2], 3);
      const R = ztLage(M, [-0.62, 0.1, 0.3], [0.16, 0.4, 0.1]);
      for (const y of [0, 0.2]) b.add(torus3(0.32, 0.03, Math.PI * (y ? 1.2 : 2), 5, 14), ZT_HOLZ[y ? 0 : 2], ztQ(BAU3_HOLZ, { parent: R, p: [0, y, 0], r: [Math.PI / 2, 0, 0] }));
      for (let i = 0; i < 7; i++) { const a = i * 0.52; b.add(gmQ(0.12, 0.23, 0.02), ZT_HOLZ[i % 4], ztQ(BAU3_BRETTER, { parent: R, p: [Math.cos(a) * 0.32, 0.1, Math.sin(a) * 0.32], r: [0, Math.PI / 2 - a, 0] })); }
    } else if (st === 3) {
      // eine Stele ist umgestürzt, ein Steinkopf schaut aus dem Schutt, seine Augen sind aus
      const Q = liegt(-0.2, 0.14, 0.74, 1.35, 0.04);
      b.add(ztStumpf(0.27, 0.24, 0.2, 0.18, 0.86), C.s, ztQ(BAU3_QUADER, { parent: Q, p: [0, -0.2, 0] }));
      b.add(ztKante(0.27, 0.06, 0.245), G.eisen, { parent: Q, p: [0, 0.2, 0], shine: 0.8 });
      b.add(ztStumpf(0.24, 0.22, 0.05, 0.05, 0.24), TN_JADE[1], { parent: Q, p: [0, 0.68, 0], shine: 0.6 });
      tnSteinkopf(b, ztLage(M, [0.66, 0.26, 0.1], [-0.35, 0.9, 0.2]), 0.95, [C.s, C.h, C.d], '#23322b');
    } else if (st === 4) {
      // Zahnräder und ein Schlot im Schutt
      tnZahnrad(b, ztLage(M, [-0.44, 0.16, 0.62], [-1.2, 0.3, 0.1]), [0, 0, 0], 0.35, 12, 0.1, '#a87c30', '#3a424e', 0.3);
      tnZahnrad(b, M, [0.62, 0.24, 0.02], 0.25, 10, 0.1, '#7a8593', '#a87c30', 0.2);
      b.add(cyl3(0.09, 0.11, 0.8, 10), C.s, ztQ(BAU3_RUNDSTAHL, { parent: liegt(0.24, 0.4, -0.1, 2.3, 0.3) }));
      ztKette(b, M, [0.1, 0.05, 0.72], [0.8, 0.04, 0.5], -0.03, 0.15, G.eisen);
    } else if (st === 5) {
      // die große Hand liegt offen da, daneben Gold vom Tor
      const Q = ztLage(M, [-0.5, 0.12, 0.6], [0.1, 0.5, 0.12]);
      b.add(fwStein(2), TN_HAND[0], ztQ(BAU3_STATUE, { parent: Q, s: [0.42, 0.24, 0.4] }));
      for (let i = 0; i < 4; i++) for (const [k, z, y, l] of [[0, 0.28, 0.02, 0.22], [1, 0.42, 0.1, 0.17]]) b.add(fwStein((i + k) % 6), TN_HAND[(i + k) % 4], ztQ(BAU3_STATUE, { parent: Q, p: [-0.17 + i * 0.112, y, z], s: [0.1, 0.12, l], r: [k ? -0.9 : -0.25, 0, 0] }));
      b.add(ztKante(0.46, 0.27, 0.09), G.eisen, { parent: Q, p: [0, 0, -0.2], shine: 0.9 });
      for (const [x, y, z, r] of [[0.24, 0.3, 0.12, 0.6], [0.7, 0.07, 0.24, 1.9]]) b.add(gmQ(0.145, 0.5, 0.05), G.eisen, { parent: M, p: [x, y, z], r: [1.3, r, 0.2], shine: 1 });
      const K = kristallPal3('#ffd86a', '#7a4a08');
      for (const [x, z, n] of [[0.62, -0.3, -0.4], [-0.6, -0.34, 0.5]]) kristall3(b, ztLage(M, [x, 0.02, z], [0.2, 0, n]), 0.07, 0.4, K, { v: 2, tip: 1.8, lod: 1 });
    }
  } else if (ai === 6) {
    // Äste aus dem Horst
    for (let i = 0; i < (st < 4 ? 10 : 4); i++) {
      const a = i * 2.39 + k;
      const r = 0.2 + (i % 3) * 0.17;
      ztStab(b, M, [Math.cos(a) * r - 0.2, 0.3 + (i % 3) * 0.05, Math.sin(a) * r], [Math.cos(a) * r + 0.22, 0.26 + (i % 2) * 0.1, Math.sin(a) * r + 0.14], 0.03, TN_AST[i % 3], { seg: 6 });
    }
    if (st < 3) b.add(tubeProfile3([[0.4, 0.05, 0.4], [0.62, 0.3, 0.44], [0.6, 0.62, 0.36], [0.4, 0.8, 0.28]], [0.05, 0.045, 0.03, 0.008], 8, 6), TN_KNOCHEN[0], { parent: M });
    if (st === 1) for (const [x, z, g] of [[0.1, 0.62, 0.11], [-0.12, 0.6, 0.09]]) b.add(sphere3(1, 9, 5), '#e6e0c0', { parent: M, p: [x, 0.05, z], s: [g, g * 0.62, g], r: [0.5, x * 9, 0.4] });
    else if (st === 2) for (const [x, z, a, l] of [[-0.3, 0.62, 1.2, 0.62], [0.12, 0.7, 1.9, 0.5], [0.66, -0.1, 0.3, 0.56]]) b.add(ztStumpf(0.1, 0.09, 0.07, 0.07, l), ZT_HOLZ[(l * 10) & 3], ztQ(BAU3_HOLZ, { parent: liegt(x, 0.06, z, a), p: [0, -l / 2, 0], top: ZT_HOLZ_HELL, topK: 0.7 }));
    else if (st === 3) {
      // der Schädel des Riesen, seine Rippen stehen noch halb
      tnSchaedel(b, ztLage(M, [0.34, 0.2, 0.6], [0.16, 0.5, 0.35]), 1.15, [TN_KNOCHEN[0], TN_KNOCHEN[1], '#8a7658']);
      for (const [a, h] of [[Math.PI * 0.75, 1.3], [-Math.PI * 0.75, 0.86], [-Math.PI / 4, 0.5]]) b.add(tubeProfile3([[0, 0, 0.7], [0, h * 0.5, 0.86], [0, h, 0.92]], [0.1, 0.09, 0.045], 7, 6), TN_KNOCHEN[0], { parent: ztDreh(M, a) });
    } else if (st === 4) {
      // verbogene Klauen, im Schutt glimmt es noch
      for (const [x, z, a, n] of [[-0.3, 0.66, 1.1, 0.1], [0.62, 0.3, 0.2, 0.2], [0.1, 0.3, 2.4, 0.7]]) b.add(tubeProfile3([[0, -0.4, 0], [0, -0.1, 0.12], [0, 0.2, 0.1], [0, 0.44, -0.06]], [0.085, 0.075, 0.05, 0.006], 9, 6), '#4a4550', { parent: liegt(x, 0.09, z, a, n), shine: 0.7 });
      for (let i = 0; i < 8; i++) b.add(ztKante(0.11, 0.08, 0.1), i % 2 ? '#ff7a24' : '#2c2529', { parent: M, p: [Math.sin(i * 2.4) * 0.3, 0.26 + 0.02 * (i % 3), Math.cos(i * 2.4) * 0.28], r: [i, i * 2, 0], mat: i % 2 ? 'glow' : 'detail' });
      tnSchaedel(b, ztLage(M, [-0.52, 0.18, 0.44], [0.1, -0.5, -0.4]), 0.95, [C.h, C.s, '#4a4550']);
    } else if (st === 5) {
      // der goldene Kopf, Hörner der Lehne und verstreutes Gold
      tnSchaedel(b, ztLage(M, [0.3, 0.21, 0.62], [0.1, 0.45, 0.4]), 1.15, [ZT_GOLD, '#c2913a', '#fff3cc']);
      for (const [x, z, a, n] of [[-0.36, 0.62, 1.3, 0.06], [0.68, 0.0, 0.2, 0.14], [-0.1, 0.1, 2.6, 0.6]]) b.add(tubeProfile3([[0, -0.4, 0], [0, 0, 0.09], [0, 0.5, 0]], [0.09, 0.06, 0.006], 7, 6), n > 0.5 ? '#fff0c4' : ZT_GOLD, { parent: liegt(x, 0.09, z, a, n), shine: 0.9 });
      tnMuenzen(b, M, 0.24, 14, 0.14, 1.1);
      tnMuenzen(b, M, 0.02, 16, 0.6, 1.1);
    }
  } else {
    const K = kristallPal3(st === 5 ? '#c58cff' : '#b98cff', st === 5 ? '#35117a' : '#1e1250');
    const g = st === 5 ? 1.7 : 1;
    [[0.1, 0.28, 0.14, 1.1, 0.5, 0.11, 0.34], [-0.44, 0.06, 0.56, 1.3, 2, 0.08, 0.26], [0.5, 0.06, 0.46, 1.25, 1, 0.075, 0.24]].slice(st === 1 ? 1 : 0, st === 1 ? 2 : 3).forEach(([x, y, z, n, a, r, h], i) => kristall3(b, ztLage(M, [x, y + 0.03 * (g - 1), z], [n, a, 0]), r * g, h * g, K, { v: i, both: true, tip: 1.8, tipLow: 1, lod: 1 }));
    // abgebrochene Krallen
    const kr = [0, C.d, C.d, '#b9c3d8', C.d, ZT_GOLD][st];
    b.add(tubeProfile3([[-0.3, 0.1, 0.5], [-0.1, 0.5, 0.6], [0.24, 0.56, 0.58], [0.5, 0.2, 0.66]], [0.07, 0.06, 0.045, 0.01], 10, 6), kr, { parent: M, shine: st === 3 || st === 5 ? 0.9 : 0 });
    if (st > 2) b.add(tubeProfile3([[0, -0.4, 0], [0, -0.05, 0.13], [0, 0.26, 0.1], [0, 0.5, -0.06]], [0.09, 0.085, 0.055, 0.008], 9, 6), kr, { parent: liegt(0.6, 0.1, 0.0, 0.3, 0.1), shine: st === 4 ? 0 : 0.9 });
    if (st === 2) tnWaechter(b, ztLage(M, [0.22, 0.15, 0.36], [1.42, 0, 1.0]), C, '#8a7ab8');
    else if (st === 4) {
      // von den Ecktürmen steht noch einer
      const A = ztLage(M, [-0.485, 0.1, -0.485]);
      b.add(tnAcht(0.215, 0.185, 1.3), mixColor(C.s, C.h, 0.35), ztQ(BAU3_QUADER, { parent: A, shade: 0.12 }));
      kristall3(b, ztLage(A, [0, 1.28, 0], [0.12, 0, 0.1]), 0.13, 0.26, K, { v: 1, tip: 1.2, lod: 1 });
    } else if (st === 5) for (const [x, z, a, n] of [[-0.1, -0.5, 0.2, 0.3], [0.3, -0.52, -0.3, 0.5], [-0.62, -0.1, 0.4, -0.3]]) kristall3(b, ztLage(M, [x, 0.1, z], [n * 0.4, 0, a]), 0.09, 0.66, K, { v: 2, tip: 3.4, lod: 1 });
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
// Schatten am Boden (ztWirft3, zuhause-tuerme.js): je Form Fuß, Schaft, Plattform und alles, was oben oder seitlich herausragt
function tnWirft3(ai, st, x, z, rq, { wurf, spitze, stab, saum }) {
  const H = ZT_PH[ai][st];
  const rund = (r, y0, y1) => wurf(ztVieleck(x, z, r, 8), y0, y1);
  const eck = (a, y0, y1) => wurf(ztViereck(x, z, a), y0, y1);
  // P: Punkt im Abstand r in Richtung a (0 = vorn) · zug: Stab durch die Punkte [Abstand, Höhe], w halbe Breite · rings: n Stück davon
  const P = (a, r) => zuUm(Math.sin(a) * r, Math.cos(a) * r, rq);
  const zug = (a, w, L) => { for (let i = 1; i < L.length; i++) stab(...P(a, L[i - 1][0]), L[i - 1][1], ...P(a, L[i][0]), L[i][1], w); };
  const rings = (n, a, w, L) => { for (let i = 0; i < n; i++) zug(a + (i * Math.PI * 2) / n, w, L); };
  const Q = Math.PI / 4;
  if (ai === 4) {
    const K = H + tnKugelH(st);
    const T = TN_ARM[st];
    rund(0.2, H, K - 0.1);
    rund(0.19, K - 0.14, K + 0.14);
    rings(T.n, T.a, 0.05, [...[
      [[0.44, H + 0.14], [0.54, H + 0.42], [0.54, K - 0.12]],
      [[0.52, H + 0.2], [0.64, H + 0.42], [0.62, K - 0.14], [0.5, K + 0.12]],
      [[0.56, H + 0.14], [0.7, H + 0.42], [0.74, K - 0.3], [0.62, K + 0.08]],
      [[0.5, H + 0.12], [0.66, H + 0.5], [0.68, K - 0.12], [0.56, K + 0.16]],
      [[0.63, H + 0.84], [0.74, H + 1.06], [0.79, K + 0.12], [0.72, K + 0.32]]][st - 1], [T.r, K + T.h]]);
    if (st === 1) {
      eck(0.48, 0, 0.8);
      eck(0.41, 0.7, H);
      eck(0.57, H - 0.06, H + 0.09);
      rings(4, Q, 0.045, [[0.72, H], [0.72, H + 0.5]]);
      for (let i = 0; i < 4; i++) stab(...P(Q + i * 2 * Q, 0.72), H + 0.42, ...P(Q + (i + 1) * 2 * Q, 0.72), H + 0.42, 0.045);
      return saum(ztViereck(x, z, 0.56));
    }
    if (st === 2) {
      rund(0.46, 0, H);
      rund(0.62, H - 0.1, H + 0.3);
      rings(2, Q * 2, 0.1, [[0.4, H * 0.56 - 0.24], [0.58, H * 0.56], [0.58, H * 0.56 + 0.36]]);
      return saum(ztVieleck(x, z, 0.62, 8));
    }
    if (st === 3) {
      rund(0.5, 0, H);
      rings(4, Q, 0.09, [[0.7, 0], [0.64, H - 0.8]]);
      rund(0.86, H - 0.8, H - 0.64);
      rund(0.66, H - 0.66, H - 0.4);
      rund(0.62, H - 0.1, H + 0.3);
      for (let i = 0; i < 8; i++) stab(...P(i * Q, 0.74), K - 0.3, ...P((i + 1) * Q, 0.74), K - 0.3, 0.04);
      return saum(ztVieleck(x, z, 0.68, 8));
    }
    if (st === 4) {
      eck(0.43, 0, H);
      eck(0.58, H - 0.14, H + 0.32);
      rings(4, Q, 0.12, [[0.7, 0], [0.7, H + 0.84]]);
      return saum(ztViereck(x, z, 0.62));
    }
    rund(0.6, 0, 1.12);
    rund(0.45, 1, H);
    rund(0.72, H - 0.12, H + 0.04);
    rings(4, Q, 0.09, [[0.69, 0], [0.69, 1.36]]);
    rings(4, Q, 0.17, [[0.6, H - 0.24], [0.62, H + 0.56]]);
    rings(4, Q, 0.08, [[0.62, H + 0.5], [0.62, H + 0.9]]);
    return saum(ztVieleck(x, z, 0.76, 8));
  }
  if (ai === 5) {
    return tnGolemSchatten(st, H, x, z, rq, { wurf, stab, saum, eck, rund });
  }
  if (ai === 6) {
    if (st === 1) {
      rund(0.62, 0, 0.6);
      rund(0.46, 0, H);
      rund(0.62, H - 0.24, H + 0.22);
    } else if (st === 2) {
      rund(0.62, 0, 0.42);
      rund(0.47, 0, H);
      rund(0.74, H - 0.1, H + 0.38);
    } else if (st === 3) {
      rund(0.47, 0, H);
      rund(0.72, H - 0.14, H + 0.12);
      for (let i = 0; i < 4; i++) { const v = i === 0 || i === 3; const h = v ? 0.62 : 1.02; zug(Q + i * 2 * Q, 0.09, [[0.7, 0], [0.88, 0.6], [0.93, H], [0.86, H + h * 0.6], [v ? 0.66 : 0.5, H + h]]); }
    } else if (st === 4) {
      rund(0.52, 0, H);
      rund(0.77, H - 0.14, H + 0.09);
      rings(4, Q, 0.16, [[0.62, 0], [0.54, H * 0.72]]);
      for (const s of [-1, 1]) { zug(s * 1.12, 0.16, [[0.4, H * 0.68], [1.06, H * 0.68 + 0.1]]); zug(s * 1.12, 0.12, [[0.98, H * 0.68 - 0.66], [0.98, H * 0.68 - 0.4]]); }
      for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Q; const h = 0.42 + 0.72 * Math.pow((1 - Math.cos(a)) / 2, 0.8); zug(a, 0.065, [[0.68, H - 0.12], [0.9, H + h * 0.3], [0.93, H + h * 0.7], [0.78, H + h]]); }
    } else {
      rund(0.62, 0, 0.27);
      rund(0.48, 0, H);
      rund(0.6, 1.1, H - 0.42);
      zug(0, 0.17, [[0.5, 1.3], [1.24, 1.34]]);
      rund(0.79, H - 0.16, H + 0.03);
      for (let i = -3; i <= 3; i++) { const h = [1.42, 1.2, 0.92, 0.66][Math.abs(i)]; zug(4 * Q + i * 0.36, 0.075, [[0.72, H - 0.06], [0.86, H + h * 0.32], [0.94, H + h * 0.7], [1.05, H + h]]); }
    }
    // der Drache: Leib, Hals mit Kopf, angelegte Flügel
    const g = TN.gr[6][st];
    const [bx, bz] = zuUm(0, -0.05, rq);
    wurf(ztVieleck(x + bx, z + bz, 0.27 * g, 8), H + 0.35 * g, H + 0.8 * g);
    const [kx, kz] = zuUm(0, 0.62 * g, rq);
    stab(...zuUm(0, 0.3 * g, rq), H + 0.7 * g, kx, kz, H + 1.0 * g, 0.12 * g);
    for (const s of [-1, 1]) { const [px, pz] = zuUm(s * 0.5 * g, -0.12 * g, rq); stab(bx, bz, H + 0.75 * g, px, pz, H + 1.05 * g, 0.16 * g); }
    return saum(ztVieleck(x, z, [0, 0.64, 0.62, 0.68, 0.72, 0.76][st], 8));
  }
  // Seelenturm: S Seele, F halbe Breite von Sockel, Schaft und Platte
  const S = H + tnSeelenH(st);
  const F = [0, [0.56, 0.3, 0.36], [0.63, 0.32, 0.47], [0.64, 0.35, 0.51], [0.67, 0.37, 0.57], [0.68, 0.44, 0.6]][st];
  eck(F[0], 0, 0.15);
  eck(F[1], 0, st < 5 ? H : 1.05);
  eck(F[2], H - 0.1, H + 0.09);
  spitze(ztViereck(x, z, 0.17), x, z, S, S + 0.42);
  rings(4, Q, [0, 0.05, 0.075, 0.075, 0.095, 0.085][st], [0,
    [[0.42, H], [0.56, H + 0.38], [0.53, H + 0.72], [0.38, H + 0.9]],
    [[0.74, 0.1], [0.6, 0.5], [0.48, H * 0.62], [0.52, H - 0.06], [0.63, H + 0.34], [0.6, S + 0.06], [0.32, S + 0.38]],
    [[0.4, H - 0.5], [0.56, H - 0.1], [0.74, H + 0.36], [0.72, S + 0.1], [0.36, S + 0.5]],
    [[0.52, H - 0.3], [0.76, H + 0.08], [0.9, H + 0.56], [0.82, S + 0.26], [0.44, S + 0.74]],
    [[0.66, H - 0.32], [0.86, H + 0.08], [0.98, H + 0.52], [0.9, S + 0.2], [0.54, S + 0.65]]][st]);
  if (st === 2) for (const s of [-1, 1]) { const [px, pz] = zuUm(s * 0.37, 0.56, rq); wurf(ztViereck(x + px, z + pz, 0.15), 0.1, 0.92); }
  else if (st === 3) rings(4, Q, 0.085, [[0.62, 0.1], [0.55, 1.6]]);
  else if (st === 4) for (const [px, pz] of ztEcken(0.485)) { wurf(ztVieleck(x + px, z + pz, 0.21, 6), 0, H * 0.62 + 0.18); spitze(ztVieleck(x + px, z + pz, 0.13, 6), x + px, z + pz, H * 0.62 + 0.16, H * 0.62 + 0.6); }
  else if (st === 5) {
    // offene Mitte: zwischen den Säulen und am Kristall vorbei fällt Licht; hinter der Seele die Flügel
    rund(0.25, 1.05, H - 1.1);
    rings(4, Q, 0.065, [[0.495, 1], [0.495, H - 0.6]]);
    eck(0.48, H - 0.64, H - 0.1);
    for (const s of [-1, 1]) {
      const W = (u, w = 0) => zuUm(s * u, -0.62 + w, rq);
      stab(...W(0.2), H - 0.2, ...W(0.5), H + 0.5, 0.075);
      stab(...W(0.5), H + 0.5, ...W(0.94), H + 1.5, 0.06);
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        const n = 0.42 + 1.18 * (1 - u);
        const l = 0.42 + 0.34 * Math.sin((0.3 + 0.62 * u) * Math.PI);
        const a = 0.36 + 0.46 * u;
        stab(...W(a), H + 0.16 + u, ...W(a + Math.sin(n) * l), H + 0.16 + u + Math.cos(n) * l, 0.06);
      }
    }
  }
  return saum(ztViereck(x, z, F[0]));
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
    if (st < 4) fwFass(b, M, x3, z3, 0.6);
    else {
      // statt des Fasses ein Speicher: Glas voller Blitz zwischen zwei Deckeln
      const m = st === 5 ? ZT_GOLD : TN_KUPFER[0];
      b.add(cyl3(0.11, 0.11, 0.34, 10), '#8fd8ff', { parent: M, p: [x3, 0.23, z3], mat: 'glow' });
      for (const y of [0.04, 0.42]) b.add(cyl3(0.15, 0.15, 0.08, 10), m, { parent: M, p: [x3, y, z3], shine: 0.9 });
      for (const a of [0.4, 2.5, 4.6]) ztStab(b, M, [x3 + Math.sin(a) * 0.13, 0.04, z3 + Math.cos(a) * 0.13], [x3 + Math.sin(a) * 0.13, 0.42, z3 + Math.cos(a) * 0.13], 0.016, m, { seg: 5 });
      b.add(sphere3(0.07, 8, 6), m, { parent: M, p: [x3, 0.51, z3], shine: 1 });
    }
    fwLaterne(b, M, 0.31, 0.72, 0.47, '#35322f', '#a6dcff');
  } else if (ai === 5) {
    const G = TN_GOLEM[st];
    // herabgefallene Felsen, Spitzhacke, Gras und Pilze
    for (const [x, y, z, g, k] of (st < 3 ? [[x0, 0.09, z0, 0.2, 0], [x0 + 0.24, 0.05, z0 + 0.08, 0.12, 1]] : [[x0 - 0.12, 0.05, z0 + 0.16, 0.11, 1], [x0 + 0.04, 0.03, z0 + 0.26, 0.07, 0]]).concat([[x2, 0.1, z2, 0.21, 2], [x2 - 0.2, 0.06, z2 + 0.2, 0.13, 3], [x3 + 0.05, 0.08, z3, 0.17, 4]])) b.add(rockGeo(k, 1), k % 2 ? G.h : G.s, { parent: M, p: [x, y, z], s: g, r: [k, k * 2 + v, 0] });
    ztStab(b, M, [x1 + 0.12, 0.02, z1 + 0.04], [x1 - 0.1, 0.66, z1 - 0.22], 0.022, '#8a6440', { kant: true, o: { mat: 'detail' } });
    b.add(tubeProfile3([[-0.2, -0.05, 0], [-0.08, 0.03, 0], [0.08, 0.03, 0], [0.2, -0.05, 0]], [0.008, 0.026, 0.026, 0.008], 8, 5), '#8d959f', { parent: ztLage(M, [x1 - 0.1, 0.66, z1 - 0.22], [0, 0.8, 0]), shine: 0.6 });
    for (const [dx, dz, g] of [[0.02, 0.02, 0.13], [0.16, -0.1, 0.09]]) b.add(rockGeo(3, 0), G.d, { parent: M, p: [x1 + dx, 0.05, z1 + dz], s: g });
    if (st < 4) { fwPilze(b, M, x3 + 0.18, z3 + 0.2, 1.2); fwBlumen(b, M, x2 + 0.05, z2 + 0.36, 4, v, 0.8, 0.12); } else fwKiste(b, M, x3 - 0.02, z3 + 0.02, 0.28, 0.4);
  } else if (ai === 6) {
    // abgenagte Knochen, ein Schädel, verbeulter Schild; ab Stufe 3 eine Truhe voller Gold, in Stufe 5 liegt auch vorn ein Haufen
    const kn = '#e8dfc6';
    if (st === 5) {
      b.add(lathe3('tnhauf', [[1, 0], [0.86, 0.3], [0.55, 0.7], [0.2, 0.96], [0, 1]], 9), '#e8b43a', { parent: M, p: [x0 + 0.02, 0, z0], s: [0.2, 0.13, 0.18], shine: 0.9 });
      tnMuenzen(b, ztLage(M, [x0 + 0.02, 0, z0]), 0.03, 10, 0.12);
    }
    for (const [x, z, r, l] of [[x0, z0, 0.5, 0.3], [x0 + 0.14, z0 + 0.1, 1.7, 0.26], [x2, z2, 2.4, 0.32]].slice(st === 5 ? 2 : 0)) {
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
    const q = st === 4 ? 1 : 1.24; // der Schild lehnt außen an Fels, Rippe oder Klaue
    const D = ztLage(M, [(x3 + 0.14) * q, 0.2, (z3 + 0.2) * q], [-0.5, Math.PI * 1.25, 0]);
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
    const gr = 0.8 + st * 0.1; // die Kristalle am Fuß wachsen mit
    [[x1, z1, 0.1, 0.3, 0.1], [x1 + 0.13, z1 + 0.06, 0.05, 0.16, 0.5], [x1 - 0.12, z1 + 0.07, 0.055, 0.18, -0.45], [x3, z3, 0.08, 0.22, 0.2]].forEach(([x, z, r, h, n], i) => kristall3(b, ztLage(M, [x, 0, z], [0.1, i * 1.3, -n]), r * gr, h * gr * gr, K, { v: i & 3, tip: 1.8, lod: 1 }));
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
