'use strict';
// Mammuts in 3D (seit 16.29, Plan in docs/mobs-neu-plan.md): Wollmammut und Nachtmammut (Modell wollmammut). Bis
// 16.28 standen sie auf dem alten Gerüst aus zwölf Knochen: steife Säulen ohne Gelenke, der Rüssel ein starrer
// Schlauch am Kiefer, Kugelaugen vor dem Gesicht. Jetzt: ein Körper aus Blender (tools/blender/mammut.py) mit demselben
// Skelett aus 27 Knochen wie Wolf, Katze, Bär, Keiler und Hirsch. Vorbild ist das echte Wollmammut: hoher Schädeldom,
// dahinter der Nackensattel und der Fetthöcker über den Schultern, der Rücken fällt zum niedrigen Hinterteil ab;
// Säulenbeine mit tiefen Ellbogen und Knien, runde Füße mit vier bzw. drei Zehennägeln; kleine Fellohren, kleine
// Augen, ein kurzer Schwanz mit Quaste und ein langer Zottelrock an Flanken, Bauch, Kehle und Beinen. Der Rüssel hat
// vier eigene Knochen (8, 9, 21, 22): er pendelt, rupft Gras, rollt sich zum Maul ein, wittert und hebt sich zum
// Trompeten. Die Stoßzähne wachsen aus den Zahnfächern erst nach unten und vorn, dann in einem weiten Bogen nach außen,
// oben und innen. Der Gang kommt aus drei-wolf.js mit eigenem Profil: Schritt in lateraler Folge (hinten rechts, vorn
// rechts, hinten links, vorn links), schnell ein Passgang mit derselben Folge, nie ein Galopp. Als Angriff hebt das
// Mammut Kopf und Rüssel, stellt die Ohren ab, stürmt dann mit gesenkten Stoßzähnen vor und reißt den Kopf zur Seite.

// Gangprofil (Bedeutung der Werte bei WOLF3_PR; dazu mammut: Rüssel, Ohren, Schwanz und Angriff; knick: wie weit der
// Fuß beim Abrollen und im Schwung einknickt, beim Mammut weniger als beim Hund)
const MAMMUT3_PR = {
  mammut: true, gang: [0.55, 0.5, 99, 1], folge: [[0.25, 0.75, 0.5, 0], [0.25, 0.75, 0.5, 0], [0.25, 0.75, 0.5, 0]], sk: 1.2,
  duty: [0.68, 0.56, 0.5], tief: [0.004, 0.012, 0.012], bob: [0.008, 0.016, 0.016, 0.02],
  roll: [0.03, 0.022, 0.022], gier: [0.012, 0.008, 0.008], huefte: [0.03, 0.02, 0.02], beuge: [0, 0],
  hals: [0.03, 0.06, 0.06], kopf: [0, 0.02, 0.02], hecheln: 0, schnueffeln: 0, lift: [0.05, 0.075, 0.075],
  schulter: 0, blinzeln: 0.22, pause: [3, 4], nicken: [0.05, 0.035, 0.035], knick: 0.6,
  angriff: { duck: 0, zurueck: 0, vor: 0, hoch: 0, neigA: 0, neigS: 0, pz: 0, py: 0, pa: 0 }
};
// Stellen für den Gebietsschmuck (wolfFlair3): Zackenreihe auf dem Rücken, Glut im Maul, Kopf, Zapfen unter dem Bauch
const MAMMUT3_FL = { rz: [0.3, 0.72], glut: [[0, 0.79, 0.63], [0.022, 0.006, 0.04]], kopf: [0.05, 0.55], bauch: [[0.09, 0.12, 1.15], [-0.09, -0.24, 1.05]] };
// Stoßzahn (linke Seite, vom Zahnfach aus): nach unten und vorn, dann nach außen, oben und innen
const MAMMUT3_ZAHN = [[0, 0, 0], [0.03, -0.1, 0.07], [0.08, -0.2, 0.17], [0.15, -0.24, 0.3], [0.22, -0.18, 0.42], [0.25, -0.05, 0.5], [0.22, 0.08, 0.53], [0.15, 0.16, 0.5]];

function mammut3(b, o, P) {
  const name = 'wollmammut';
  const W = wolfDaten3(name);
  const an = W.an;
  const A = adder(b, P);
  const fur = o.fur;
  const shag = o.shag || darker(fur, 0.25);
  // Farben der Masken (Mischfolge aus dem Modell): Zottelhaar, dunkle Unterbeine, Haut (Sohlen, Rüsselspitze), Nägel,
  // Maul, Schwarz (Lidrand)
  const farben = {
    fell: fur, zottel: shag, dunkel: darker(shag, 0.25), haut: mixColor(darker(fur, 0.45), '#4a3c38', 0.5),
    naegel: o.nails || '#cfc3a6', maul: '#5a2a26', schwarz: '#141010'
  };
  A(blenderGeo3(name, farben), null, { bone: BQ.body, noShadow: true, ao: 0.12 });
  A(blenderGeo3(name + 'kiefer', { fell: darker(fur, 0.1), haut: darker(fur, 0.35), maul: '#7a3432' }), null, { bone: BQ_JAW, noShadow: true });
  A(blenderGeo3(name + 'schatten', { fell: '#000000' }), null, { bone: BQ.body, mat: 'shadow' });
  // Augen: klein und dunkelbraun beim Wollmammut (iris), das Nachtmammut leuchtet in seiner Farbe
  const glow = !o.iris;
  const eye = glow ? o.eye || '#9fe8ff' : o.iris;
  A(blenderGeo3(name + 'auge', { fell: '#0c0806', iris: eye, dunkel: darker(eye, 0.5), schwarz: '#0a0705', lid: null }), null, { bone: 25, mat: glow ? 'glow' : 'face', ao: 0 });
  const [E, AN, AU, AV, ea, eb] = an.auge;
  if (!glow) for (const sx of [-1, 1]) {
    const q = (k) => E[k] * (k ? 1 : sx) + (AU[k] * -0.28 * ea + AV[k] * 0.38 * eb + AN[k] * 0.0036) * (k ? 1 : sx);
    A(sphere3(0.0022, 6, 4), '#ffffff', { bone: 25, p: [q(0), q(1), q(2)], mat: 'glow', ao: 0 });
  }
  // Stoßzähne: am Zahnfach dick, zur Spitze schlank; gehen mit dem Kopf
  const st = an.stoss;
  const zahn = o.tusk || '#ece0c4';
  const rr = [];
  for (let k = 0; k <= 14; k++) rr.push(0.048 - 0.042 * Math.pow(k / 14, 1.6));
  for (const sx of [-1, 1]) {
    const pts = MAMMUT3_ZAHN.map(([x, y, z]) => [(st[0] + x) * sx, st[1] + y, st[2] + z]);
    A(tubeProfile3(pts, rr, 40, 10), zahn, { bone: BQ.head, shine: 0.45 });
  }
  const r = blRoh3(BLENDER3[name]);
  const oben = (x, z) => blHoehe3(r, x, z);
  const hz = W.R[12][2];
  const kn = (z) => (z < hz ? 12 : BQ.body);
  const sattel = (x, z) => [kn(z), [x, oben(x, z), z]];
  const kr = an.krone;
  return {
    rig: W.rig, height: kr[1] + 0.02, family: 'beast', bodyY: 0.82, jaw: true, len: 0.62, bw: 1.0, hp: [0, kr[1] - 0.1, kr[2] + 0.1], legLen: 0.78,
    topY: oben(0, 0.12), accTops: blenderTops3(name, [[0.07, 0.12, 1.1], [-0.06, -0.27, 1.1]]), crownAt: [0, kr[1] + 0.02, kr[2]],
    wolf: { beine: W.beine, an, pr: MAMMUT3_PR, modell: name, hz, fl: MAMMUT3_FL, sattel, halsNeig: -0.82 }
  };
}
