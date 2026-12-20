'use strict';
// Hirsche in 3D (seit 16.28, Plan in docs/mobs-neu-plan.md): Hirsch und Nachthirsch (Rothirsch, Modell rothirsch) und
// der Donnerbock (Alpensteinbock, Modell alpenbock). Bis 16.27 standen sie auf dem alten Gerüst aus zwölf Knochen:
// steife Stelzenläufe ohne Gelenke, ein Kopf aus Kugeln mit großen, runden Comic-Augen, eine Mähne aus Zacken. Jetzt:
// ein Körper aus Blender (tools/blender/hirsch.py) mit demselben Skelett aus 27 Knochen wie Wolf, Katze, Bär und
// Keiler. Der Rothirsch: lange, dünne Läufe auf je zwei spitzen Hufen, tiefe, schmale Brust, aufgezogener Bauch, langer
// Hals mit dunkler Brunftmähne, langer Kopf mit großen, dunklen Augen und Voraugendrüse, große ovale Ohren, kurzer
// Wedel im hellen Spiegel. Das Geweih wächst aus den Rosenstöcken: Stange nach hinten und oben, vorn Augsprosse,
// Eissprosse und Mittelsprosse, oben die Krone. Der Steinbock: gedrungen, kurze, kräftige Läufe, dicker Hals, kurzer
// Kopf mit Kinnbart (geht mit dem Kiefer), kleine Ohren, waagerechte Pupillen; die großen Hörner biegen sich in einem
// Bogen nach hinten, vorn mit Knoten. Der Gang kommt aus drei-wolf.js mit eigenem Profil: der Hirsch schreitet mit
// nickendem Kopf, trabt mit hohen Tritten und flieht im Galopp mit gestrecktem Hals; im Stand äst er, kaut und
// spielt mit den Ohren; als Angriff senkt er das Geweih, scharrt und stößt zu. Der Steinbock steigt beim Angriff auf
// die Hinterläufe und lässt sich mit den Hörnern voran fallen.

// Gangprofile (Bedeutung der Werte bei WOLF3_PR und BAER3_PR; dazu hirsch bzw. steinbock: Äsen im Stand, Wedelschlagen
// und der eigene Angriff)
const HIRSCH3_PR = {
  hirsch: true, gang: [1.0, 0.65, 2.6, 0.7], folge: [[0.25, 0.75, 0.5, 0], [0, 0.5, 0.5, 0], [0.45, 0.55, 0.9, 0]], sk: 1.2,
  duty: [0.64, 0.44, 0.3], tief: [0.004, 0.01, 0.03], bob: [0.006, 0.014, 0.014, 0.04],
  roll: [0.02, 0.012, 0.006], gier: [0.016, 0.01, 0], huefte: [0.04, 0.025, 0], beuge: [0.09, 0.14],
  hals: [0.02, 0.08, 0.24], kopf: [0.0, 0.03, 0.08], hecheln: 0, schnueffeln: 0, lift: [0.06, 0.11, 0.14],
  schulter: 0, blinzeln: 0.16, pause: [3, 4], nicken: [0.09, 0.03, 0.03],
  angriff: { duck: 0, zurueck: 0, vor: 0, hoch: 0, neigA: 0, neigS: 0, pz: 0, py: 0, pa: 0 }
};
const STEINBOCK3_PR = Object.assign({}, HIRSCH3_PR, {
  hirsch: false, steinbock: true, gang: [1.0, 0.65, 3.0, 0.9], sk: 0.98, duty: [0.66, 0.46, 0.32], tief: [0.006, 0.012, 0.026],
  bob: [0.006, 0.012, 0.012, 0.034], roll: [0.026, 0.016, 0.008], beuge: [0.08, 0.12], hals: [0.02, 0.06, 0.16],
  lift: [0.05, 0.08, 0.12], nicken: [0.07, 0.03, 0.02], pause: [2.5, 3.5]
});
// Stellen für den Gebietsschmuck (wolfFlair3): Zackenreihe auf dem Rücken, Glut im Maul, Kopf, Zapfen unter dem Bauch
const HIRSCH3_FL = {
  rothirsch: { rz: [0.25, 0.66], glut: [[0, 0.966, 0.83], [0.02, 0.006, 0.045]], kopf: [0.035, 0.635], bauch: [[0.06, 0.12, 0.8], [-0.06, -0.16, 0.7]] },
  alpenbock: { rz: [0.22, 0.56], glut: [[0, 0.8, 0.69], [0.018, 0.005, 0.04]], kopf: [0.03, 0.57], bauch: [[0.07, 0.08, 0.85], [-0.07, -0.15, 0.75]] }
};

function hirsch3(b, o, P) {
  const ibex = !!o.ibex;
  const name = ibex ? 'alpenbock' : 'rothirsch';
  const W = wolfDaten3(name);
  const an = W.an;
  const A = adder(b, P);
  const fur = o.fur;
  const belly = o.belly || (ibex ? '#e6dfd2' : '#d6c6a6');
  const mane = o.mane || darker(fur, 0.35);
  // Farben der Masken (Mischfolge aus dem Modell): Rücken, Mähne (Steinbock: dunkle Brust), Bauch, Spiegel mit Rand,
  // dunkle Läufe, Streifen vorn an den Läufen (Steinbock), Gesicht, Oberlippe, Ohren innen, Maul, Schwarz (Nase,
  // Lidrand, Voraugendrüse, Hufe)
  const farben = {
    fell: fur, ruecken: darker(fur, 0.2), maehne: mane, bauch: mixColor(fur, belly, 0.75),
    spiegel: o.rump || (ibex ? mixColor(fur, belly, 0.6) : '#eadcc0'), rand: darker(fur, 0.45), dunkel: darker(fur, ibex ? 0.5 : 0.4),
    streifen: ibex ? darker(fur, 0.62) : null, gesicht: darker(fur, 0.18), kinn: mixColor(fur, belly, 0.55),
    ohr: mixColor(fur, belly, 0.7), maul: '#5a2a26', schwarz: ibex ? '#2a2624' : '#141010'
  };
  A(blenderGeo3(name, farben), null, { bone: BQ.body, noShadow: true, ao: 0.12 });
  A(blenderGeo3(name + 'kiefer', { fell: darker(fur, 0.05), kinn: mixColor(fur, belly, 0.7), bauch: mixColor(fur, belly, 0.5), maehne: o.beard || darker(fur, 0.4),
    maul: '#7a3432', schwarz: '#1a1210' }), null, { bone: BQ_JAW, noShadow: true });
  A(blenderGeo3(name + 'schatten', { fell: '#000000' }), null, { bone: BQ.body, mat: 'shadow' });
  // Augen: groß und dunkelbraun beim Hirsch (iris), sonst leuchtend in der Farbe des Tiers; Pupille waagerecht oval,
  // beim Steinbock ein breiter, waagerechter Balken
  const glow = !o.iris;
  const eye = glow ? o.eye || '#c8822e' : o.iris;
  let ag = blenderGeo3(name + 'auge', { fell: '#0c0806', iris: eye, dunkel: darker(eye, 0.5), schwarz: '#0a0705', lid: null });
  ag = wolfSchlitz3(ag, name, ibex ? 0.45 : 0.25, ibex ? -0.55 : -0.3);
  A(ag, null, { bone: 25, mat: glow ? 'glow' : 'face', ao: 0 });
  const [E, , AU, AV, ea, eb] = an.auge;
  const AN = an.auge[1];
  if (!glow) for (const sx of [-1, 1]) {
    const q = (k) => E[k] * (k ? 1 : sx) + (AU[k] * -0.28 * ea + AV[k] * 0.38 * eb + AN[k] * 0.0036) * (k ? 1 : sx);
    A(sphere3(0.0022, 6, 4), '#ffffff', { bone: 25, p: [q(0), q(1), q(2)], mat: 'glow', ao: 0 });
  }
  const zg = an.zunge;
  A(sphere3(1, 8, 6), '#9a4446', { bone: BQ_JAW, p: [zg[0], zg[1] - 0.004, zg[2]], s: [0.02, 0.005, 0.04], mat: 'face' });
  const ro = an.rose;
  if (ibex) {
    // Hörner: ein Bogen nach hinten und etwas nach außen, vorn breit (flach gedrückt), mit Knoten (Ringe im Radius)
    const horn = o.horn || '#8a7a60';
    const bogen = [[0, -0.01, 0.004], [0.008, 0.06, -0.012], [0.018, 0.12, -0.045], [0.03, 0.165, -0.1], [0.045, 0.19, -0.165], [0.06, 0.19, -0.235], [0.072, 0.165, -0.3], [0.08, 0.12, -0.35]];
    const rr = [];
    for (let k = 0; k <= 22; k++) rr.push((0.031 - 0.026 * Math.pow(k / 22, 1.3)) * (k < 19 && k % 2 ? 1.13 : 1));
    for (const sx of [-1, 1]) {
      const pts = bogen.map(([x, y, z]) => [(ro[0] + x) * sx, ro[1] + y, ro[2] + z]);
      A(tubeProfile3(pts, rr, 44, 8, 0, 1, 1.25), horn, { bone: BQ.head, shine: 0.35 });
      if (o.spark) {
        const p = pts[pts.length - 1];
        A(sphere3(0.014, 6, 5), o.spark, { bone: BQ.head, p, mat: 'glow', noShadow: true });
        A(horn3(0.07, 0.012, 4), o.spark, { bone: BQ.head, p, r: [2.4, 0, sx * 0.3], mat: 'glow', noShadow: true });
      }
    }
  } else {
    // Geweih: Rose (Kranz am Rosenstock), Stange schräg nach hinten und oben (von der Seite rund 30 Grad hinter der
    // Senkrechten), die Krone kommt oben wieder etwas vor; Augsprosse und Eissprosse
    // tief vorn, Mittelsprosse auf halber Höhe, drei Enden der Krone. Die Stange dunkel, die Enden hell gefegt
    const ant = o.antler || '#e0d0b0';
    const stange = mixColor(ant, '#4a3424', 0.6);
    const spitze = lighter(ant, 0.1);
    const st = [[0, -0.006, 0], [0.05, 0.08, -0.06], [0.12, 0.19, -0.13], [0.185, 0.3, -0.17], [0.222, 0.39, -0.17], [0.232, 0.45, -0.15]];
    const S = (k) => st[k];
    const add = (p, v, f = 1) => [p[0] + v[0] * f, p[1] + v[1] * f, p[2] + v[2] * f];
    const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    // Sprossen: (Ansatz, Mitte, Spitze, Radius)
    const sprossen = [
      [mid(S(0), S(1), 0.3), [0.014, 0.022, 0.075], [0.026, 0.07, 0.14], 0.012],
      [mid(S(1), S(2), 0.15), [0.016, 0.018, 0.07], [0.03, 0.055, 0.12], 0.011],
      [mid(S(2), S(3), 0.35), [0.02, 0.018, 0.072], [0.036, 0.06, 0.125], 0.011],
      [S(5), [-0.02, 0.055, 0.04], [-0.03, 0.1, 0.07], 0.0095],
      [S(5), [0.012, 0.065, -0.02], [0.02, 0.112, -0.03], 0.0095],
      [S(5), [0.04, 0.04, 0.026], [0.066, 0.078, 0.05], 0.009]
    ];
    for (const sx of [-1, 1]) {
      const w = (p) => [(ro[0] + p[0]) * sx, ro[1] + p[1], ro[2] + p[2]];
      A(tubeProfile3(st.map(w), [0.02, 0.018, 0.0155, 0.0135, 0.0115, 0.0095], 20, 7), stange, { bone: BQ.head, shine: 0.25 });
      A(sphere3(1, 9, 5), darker(stange, 0.15), { bone: BQ.head, p: w(S(0)), s: [0.027, 0.011, 0.027], shine: 0.2 });
      for (const [a, m, tip, r] of sprossen) {
        const pa = w(a), pm = w(add(a, m)), pt = w(add(a, tip));
        A(tubeProfile3([pa, pm], [r, r * 0.72], 4, 6), stange, { bone: BQ.head, shine: 0.25 });
        A(tubeProfile3([pm, mid(pm, pt, 0.5), pt], [r * 0.72, r * 0.45, 0.0015], 5, 6), spitze, { bone: BQ.head, shine: 0.45 });
        if (o.glowTips) A(sphere3(0.011, 6, 5), o.glowTips, { bone: BQ.head, p: pt, mat: 'glow', noShadow: true });
      }
    }
  }
  const r = blRoh3(BLENDER3[name]);
  const oben = (x, z) => blHoehe3(r, x, z);
  const hz = W.R[12][2];
  const kn = (z) => (z < hz ? 12 : BQ.body);
  const sattel = (x, z) => [kn(z), [x, oben(x, z), z]];
  const kr = an.krone;
  const top = ibex ? ro[1] + 0.2 : ro[1] + 0.58;
  return {
    rig: W.rig, height: top, family: 'beast', bodyY: ibex ? 0.6 : 0.72, jaw: true, len: ibex ? 0.46 : 0.5, bw: ibex ? 1.12 : 1.0,
    hp: [0, kr[1] - 0.06, kr[2] + 0.08], legLen: ibex ? 0.4 : 0.5, topY: oben(0, 0.12),
    accTops: blenderTops3(name, ibex ? [[0.06, 0.06, 0.85], [-0.06, -0.18, 0.8]] : [[0.05, 0.05, 0.85], [-0.05, -0.2, 0.8]]),
    crownAt: ibex ? [0, kr[1] + 0.03, kr[2] + 0.02] : [0, kr[1] + 0.02, kr[2] + 0.03],
    wolf: { beine: W.beine, an, pr: ibex ? STEINBOCK3_PR : HIRSCH3_PR, modell: name, hz, fl: HIRSCH3_FL[name], sattel, halsNeig: ibex ? -0.88 : -1.0 }
  };
}
