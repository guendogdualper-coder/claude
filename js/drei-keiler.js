'use strict';
// Keiler in 3D (seit 16.27, Plan in docs/mobs-neu-plan.md): Wildschwein, Dornenkeiler, Schattenkeiler und Glutkeiler.
// Bis 16.26 stand das Wildschwein auf dem alten Gerüst aus zwölf Knochen: steife Beine ohne Gelenke, ein Kopf aus
// Kugeln, Hauer und Augen als lose Teile vor dem Gesicht. Jetzt: ein Körper aus Blender (tools/blender/keiler.py,
// Modell eber) mit demselben Skelett aus 27 Knochen wie Wolf, Katze und Bär – Keilform mit hohem Widerrist und
// Borstenkamm, kaum Hals, langer Keilkopf mit gerader Stirn und Rüsselscheibe, kleine Augen hoch am Kopf, spitze
// Stehohren, helle Borsten an den Backen, dünne Läufe mit je zwei Hufen und den Afterklauen dahinter, dünner Schwanz
// mit Quaste. Die Hauer wachsen aus dem Unterkiefer nach oben (beim Angriff geht der Kiefer mit), kurze obere Hauer
// stehen aus der Oberlippe. Der Gang kommt aus drei-wolf.js mit dem Keilerprofil: kurzer, trippelnder Schritt, viel
// Trab (so reisen Wildschweine), ein kurzer, schneller Galopp; im Stand wühlt der Keiler mit der Scheibe im Boden und
// schlägt mit dem Schwanz; als Angriff senkt er den Kopf, wetzt die Hauer, stürmt vor und reißt den Kopf hoch.

// Gangprofil (Bedeutung der Werte bei WOLF3_PR und BAER3_PR; dazu keiler: Wühlen im Stand, Schwanzschlagen und
// Angriff mit gesenktem Kopf und Hauerschlag)
const KEILER3_PR = {
  keiler: true, gang: [1.12, 0.62, 3.6, 1.0], folge: [[0.25, 0.75, 0.5, 0], [0, 0.5, 0.5, 0], [0.45, 0.55, 0.9, 0]], sk: 0.8,
  duty: [0.66, 0.46, 0.34], tief: [0.006, 0.012, 0.024], bob: [0.005, 0.012, 0.012, 0.026],
  roll: [0.03, 0.018, 0.008], gier: [0.02, 0.012, 0], huefte: [0.045, 0.03, 0], beuge: [0.05, 0.07],
  hals: [0.04, 0.08, 0.12], kopf: [0.02, 0.03, 0.06], hecheln: 0, schnueffeln: 1, lift: [0.045, 0.065, 0.085],
  schulter: 0, blinzeln: 0.15, pause: [2.5, 3.5], nicken: [0.06, 0.035, 0],
  angriff: { duck: 0, zurueck: 0, vor: 0, hoch: 0, neigA: 0, neigS: 0, pz: 0, py: 0, pa: 0 }
};
// Stellen für den Gebietsschmuck (wolfFlair3): Zackenreihe auf dem Rücken, Glut im Maul, Kopf, Zapfen unter dem Bauch
const KEILER3_FL = { rz: [0.2, 0.5], glut: [[0, 0.4, 0.68], [0.018, 0.005, 0.045]], kopf: [0.03, 0.55], bauch: [[0.05, 0.12, 0.75], [-0.05, -0.12, 0.65]] };

function keiler3(b, o, P) {
  const name = 'eber';
  const W = wolfDaten3(name);
  const an = W.an;
  const A = adder(b, P);
  const fur = o.fur;
  const belly = o.belly || lighter(fur, 0.15);
  const bristle = o.bristle || darker(fur, 0.45);
  // Farben der Masken (Mischfolge aus dem Modell): dunkler Rücken, fast schwarzer Kamm, Bauch, schwarze Läufe, graue
  // Backenborsten, dunkle Schnauze, Rüsselscheibe, Ohren, Maul, Schwarz (Nasenlöcher, Lippen, Lidrand, Hufe)
  const farben = {
    fell: fur, ruecken: darker(fur, 0.18), kamm: bristle, bauch: mixColor(fur, belly, 0.6), dunkel: darker(fur, 0.55),
    backe: o.cheek || mixColor(fur, '#b4aa98', 0.42), schnauze: darker(fur, 0.32), scheibe: o.snout || '#b88a7a',
    ohr: darker(fur, 0.35), maul: '#6a2624', schwarz: '#120c0a'
  };
  A(blenderGeo3(name, farben), null, { bone: BQ.body, noShadow: true, ao: 0.12 });
  A(blenderGeo3(name + 'kiefer', { fell: mixColor(fur, belly, 0.3), bauch: belly, maul: '#7a3432', schwarz: '#120c0a' }), null, { bone: BQ_JAW, noShadow: true });
  A(blenderGeo3(name + 'schatten', { fell: '#000000' }), null, { bone: BQ.body, mat: 'shadow' });
  // Augen: klein und dunkel beim Wildschwein (iris), die Zauberkeiler leuchten in ihrer Farbe; immer grimmig
  const glow = !o.iris;
  const eye = glow ? o.eye || '#ff6a2a' : o.iris;
  const ag = blenderGeo3(name + 'auge', { fell: '#0c0806', iris: eye, dunkel: darker(eye, 0.5), schwarz: '#0a0705', lid: '#0a0705' });
  A(ag, null, { bone: 25, mat: glow ? 'glow' : 'face', ao: 0 });
  const [E, AN, AU, AV, ea, eb] = an.auge;
  if (!glow) for (const sx of [-1, 1]) {
    const q = (k) => E[k] * (k ? 1 : sx) + (AU[k] * -0.28 * ea + AV[k] * 0.38 * eb + AN[k] * 0.0036) * (k ? 1 : sx);
    A(sphere3(0.0018, 6, 4), '#ffffff', { bone: 25, p: [q(0), q(1), q(2)], mat: 'glow', ao: 0 });
  }
  // Hauer: unten lang, aus dem Unterkiefer nach außen, oben und hinten gebogen (gehen mit dem Kiefer), oben kurz aus
  // der Oberlippe nach außen und oben; Zunge im Maul
  const tusk = o.tusk || '#f2ead6';
  const hu = an.hauerUnten, ho = an.hauerOben;
  for (const sx of [-1, 1]) {
    const x = (v) => v * sx;
    A(tubeProfile3([[x(hu[0] - 0.004), hu[1] - 0.014, hu[2] + 0.004], [x(hu[0] + 0.022), hu[1] + 0.008, hu[2] + 0.004], [x(hu[0] + 0.044), hu[1] + 0.04, hu[2] - 0.008],
      [x(hu[0] + 0.05), hu[1] + 0.076, hu[2] - 0.036]], [0.0105, 0.0095, 0.0068, 0.001], 8, 6), tusk, { bone: BQ_JAW, mat: 'face', shine: 0.6 });
    A(tubeProfile3([[x(ho[0] - 0.012), ho[1] + 0.006, ho[2] + 0.004], [x(ho[0] + 0.016), ho[1] - 0.002, ho[2]], [x(ho[0] + 0.036), ho[1] + 0.014, ho[2] - 0.012],
      [x(ho[0] + 0.042), ho[1] + 0.034, ho[2] - 0.024]], [0.0085, 0.0075, 0.005, 0.001], 6, 6), tusk, { bone: BQ.head, mat: 'face', shine: 0.5 });
  }
  const zg = an.zunge;
  A(sphere3(1, 8, 6), '#a84a4a', { bone: BQ_JAW, p: [zg[0], zg[1] - 0.006, zg[2]], s: [0.024, 0.006, 0.055], mat: 'face' });
  // Borstenkamm: dunkle Borsten vom Genick bis zur Rückenmitte, am Widerrist am längsten, nach hinten gelegt; beim
  // Dornen- und Glutkeiler Dornen statt Borsten, dazu Moos auf dem Rücken
  const r = blRoh3(BLENDER3[name]);
  const oben = (x, z) => blHoehe3(r, x, z);
  const hz = W.R[12][2];
  const kn = (z) => (z < hz ? 12 : z > 0.34 ? BQ.neck : BQ.body);
  const n = o.thorns ? 9 : 26;
  for (let k = 0; k < n; k++) {
    const z = 0.46 - (k / (n - 1)) * 0.7;
    const h = 1 - Math.min(1, Math.abs(z - 0.17) / 0.5);
    if (o.thorns) {
      const y = oben(0, z);
      if (isFinite(y)) A(horn3(0.05 + 0.08 * h, 0.022 + 0.008 * h, 6), k % 2 ? o.thorns : darker(o.thorns, 0.2), { bone: kn(z), p: [0, y - 0.012, z], r: [-0.5, 0, (k % 3 - 1) * 0.22], shine: 0.3 });
      continue;
    }
    // Borsten in zwei versetzten Reihen, unregelmäßig lang und gespreizt (feste Werte je Borste)
    const sx = k % 2 ? 1 : -1;
    const q = Math.sin(k * 12.9898) * 43758.5453;
    const rnd = q - Math.floor(q);
    const x = sx * (0.004 + 0.008 * rnd);
    const y = oben(x, z);
    if (!isFinite(y)) continue;
    A(horn3((0.022 + 0.04 * h) * (0.75 + 0.5 * rnd), 0.007 + 0.004 * h, 4), k % 3 ? bristle : darker(bristle, 0.3),
      { bone: kn(z), p: [x, y - 0.006, z], r: [-0.7 - 0.25 * rnd, 0, -sx * (0.12 + 0.25 * rnd)], mat: 'face', noShadow: true });
  }
  if (o.thorns) {
    for (const [x, z, s] of [[0.09, -0.04, 0.085], [-0.1, -0.2, 0.08], [0.06, -0.33, 0.07], [-0.07, 0.08, 0.075]]) {
      const y = oben(x, z);
      if (isFinite(y)) A(ball(10), o.moss || '#5a7a3a', { bone: kn(z), p: [x, y - 0.012, z], s: [s, s * 0.4, s * 1.2] });
    }
  }
  const sattel = (x, z) => [kn(z) === BQ.neck ? BQ.body : kn(z), [x, oben(x, z), z]];
  const kr = an.krone;
  return {
    rig: W.rig, height: 0.84, family: 'beast', bodyY: 0.5, jaw: true, len: 0.5, bw: 1.0, hp: [0, 0.52, 0.64], legLen: 0.3,
    topY: oben(0, 0.15), accTops: blenderTops3(name, [[0.06, 0.08, 0.85], [-0.05, -0.18, 0.8]]), crownAt: [0, kr[1] + 0.03, kr[2]],
    wolf: { beine: W.beine, an, pr: KEILER3_PR, modell: name, hz, fl: KEILER3_FL, sattel, halsNeig: 0.1 }
  };
}
