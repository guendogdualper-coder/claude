'use strict';
// Flugdrachen in 3D (seit 16.30, Plan in docs/mobs-neu-plan.md): Feuerdrache, Drachenbrut, Kristallwyrm und
// Sonnenwyrm, dazu ihre Formen aus Instanzen und Rissen (Aschebrut, Aschedrache, Leerenwyrmling, Herr des Kristalls).
// Bis 16.29 standen sie auf dem alten Vierbeiner-Gerüst: ein hundeartiger Leib mit schwarzer Hundenase, dazu zwei
// flache Platten als Flügel, die nur auf und ab wippten. Jetzt: ein Körper aus Blender (tools/blender/drache.py,
// Modell flugdrache) mit dem Skelett der anderen Vierbeiner – schlanker Echsenleib mit tiefer Brust, langer Hals,
// keilförmiger Kopf mit Augenwülsten, Nüstern oben auf der Schnauze und Ohrfächern, Rückenkamm bis zur
// Schwanzspitze, Bauchplatten, Schlitzpupillen – und echten Flügeln: Oberarm, Unterarm, Daumenkralle und drei lange
// Finger je Seite (Knochen 8, 27, 29–31 links, 9, 28, 32–34 rechts), dazwischen die Flughaut. In Ruhe liegen die
// Flügel angelegt auf dem Rücken (ihre Faltstellung ist die Ruhelage der Knochen, resetBones); im Stand strecken sie
// sich ab und zu, im schnellen Lauf öffnen sie sich halb und schlagen mit, beim Angriff steigt der Drache auf, breitet
// sie ganz aus und schlägt beim Feuerstoß bzw. Biss kräftig nach unten (drei-wolf.js, Profil FLUGDRACHE3_PR).
// Je Art: Feuerdrache mit langen, nach hinten geschwungenen Hörnern und Nasenhorn, die Brut mit kurzen Hornstummeln,
// der Kristallwyrm mit Kristallen auf Kopf und Rücken, der Sonnenwyrm mit goldener Strahlenkrone; die Wyrme tragen
// eine Schwanzklinge, Feuerdrache und Brut eine Schwanzspitze wie ein Spaten.

// Gangprofil (Bedeutung der Werte bei WOLF3_PR): Schritt in lateraler Folge, Trab, schneller ein Galopp
const FLUGDRACHE3_PR = {
  drache: true, gang: [0.8, 0.6, 3.2, 0.9], folge: [[0.25, 0.75, 0.5, 0], [0, 0.5, 0.5, 0], WOLF3_FOLGE[2]], sk: 1.1,
  duty: [0.66, 0.5, 0.36], tief: [0.016, 0.03, 0.04], bob: [0.006, 0.012, 0.012, 0.03],
  roll: [0.03, 0.018, 0.006], gier: [0.035, 0.02, 0.008], huefte: [0.07, 0.04, 0.01], beuge: [0.06, 0.1],
  hals: [0.04, 0.1, 0.16], kopf: [0.02, 0.06, 0.1], hecheln: 0, schnueffeln: 0, lift: [0.05, 0.08, 0.1],
  schulter: 0.01, blinzeln: 0.2, pause: [3, 4], knick: 0.9,
  angriff: { duck: 0, zurueck: 0, vor: 0, hoch: 0, neigA: 0, neigS: 0, pz: 0, py: 0, pa: 0 }
};
// Stellen für den Gebietsschmuck (wolfFlair3): Zackenreihe auf dem Rücken, Glut im Maul, Kopf, Zapfen unter dem Bauch
const FLUGDRACHE3_FL = { rz: [0.2, 0.55], glut: [[0, 0.935, 0.84], [0.018, 0.005, 0.05]], kopf: [0.03, 0.66], bauch: [[0.05, 0.12, 0.9], [-0.05, -0.12, 0.8]], kinn: [0, 0.905, 0.9] };
// Flügelknochen je Seite: Oberarm, Unterarm, drei Finger
const FLUGDRACHE3_FK = [[8, 27, 29, 30, 31], [9, 28, 32, 33, 34]];

function flugdrache3(b, o, P) {
  const name = 'flugdrache';
  const W = wolfDaten3(name);
  const an = W.an;
  const A = adder(b, P);
  const art = o.drache || (o.glow ? 'feuer' : 'brut');
  const fur = o.fur;
  const belly = o.belly || lighter(fur, 0.3);
  const wing = o.wings || darker(fur, 0.3);
  // Farbe von Hörnern, Kamm und Klauen je Art
  const horn = art === 'kristall' ? mixColor(belly, '#ffffff', 0.35) : art === 'sonne' ? '#e8c060' : o.horns || '#e8dcc0';
  const farben = {
    fell: fur, flecken: darker(fur, 0.18), ruecken: darker(fur, 0.24), bauch: belly, fuge: darker(belly, 0.32), kamm: horn,
    krallen: '#2a2420', maul: '#5a1a14', schwarz: '#120c0a'
  };
  A(blenderGeo3(name, farben), null, { bone: BQ.body, noShadow: true, ao: 0.12 });
  A(blenderGeo3(name + 'kiefer', { fell: fur, bauch: belly, maul: '#7a2a22' }), null, { bone: BQ_JAW, noShadow: true });
  A(blenderGeo3(name + 'schatten', { fell: '#000000' }), null, { bone: BQ.body, mat: 'shadow' });
  // Flügel: Haut in der Flügelfarbe, unten etwas heller, Adern und Saum dunkler, Armknochen in der Körperfarbe
  A(blenderGeo3(name + 'fluegel', {
    fell: wing, unten: mixColor(wing, belly, 0.18), adern: darker(wing, 0.3), saum: darker(wing, 0.38), arm: darker(fur, 0.12), kralle: horn
  }), null, { bone: BQ.body, noShadow: true, ao: 0.1 });
  // Augen: Schlitzpupille; Feuerdrache und Wyrme leuchten, die Brut nicht
  const glow = !!o.glow;
  const eye = o.eye || '#ffd34d';
  A(blenderGeo3(name + 'auge', { fell: '#120a06', iris: eye, dunkel: darker(eye, 0.45), schwarz: '#080404', lid: null }), null, { bone: 25, mat: glow ? 'glow' : 'face', ao: 0 });
  const [E, , AU, AV, ea, eb] = an.auge;
  if (!glow) for (const sx of [-1, 1]) {
    const q = (k) => E[k] * (k ? 1 : sx) + (AU[k] * -0.3 * ea + AV[k] * 0.4 * eb + an.auge[1][k] * 0.003) * (k ? 1 : sx);
    A(sphere3(0.0022, 6, 4), '#ffffff', { bone: 25, p: [q(0), q(1), q(2)], mat: 'glow', ao: 0 });
  }
  // Glut im Rachen: sichtbar, wenn der Drache das Maul zum Feuerstoß aufreißt
  const atem = { feuer: '#ff8a3a', kristall: '#9fd8ff', sonne: '#ffd86a' }[art];
  if (atem) A(sphere3(1, 8, 6), atem, { bone: BQ.head, p: [0, 0.932, 0.79], s: [0.026, 0.008, 0.09], mat: 'glow' });
  // Hörner am Hinterkopf: lang und nach hinten geschwungen (Feuer), kurze Stummel (Brut), gerade Kristalle
  // (Kristall), weit gebogen (Sonne)
  const [hb, hd] = an.horn;
  const hl = { feuer: 1, brut: 0.45, kristall: 0.85, sonne: 1.15 }[art] || 1;
  const bieg = art === 'sonne' ? 0.06 : art === 'kristall' ? 0 : 0.03;
  for (const sx of [-1, 1]) {
    const pts = [0, 0.33, 0.66, 1].map((u) => [
      (hb[0] + hd[0] * 0.24 * hl * u + 0.012 * u) * sx,
      hb[1] + hd[1] * 0.24 * hl * u + bieg * Math.sin(Math.PI * u) - (art === 'sonne' ? 0.05 * u * u : 0),
      hb[2] + hd[2] * 0.24 * hl * u
    ]);
    const r0 = art === 'brut' ? 0.02 : 0.022;
    A(tubeProfile3(pts, [r0, r0 * 0.72, r0 * 0.42, 0.003], 12, art === 'kristall' ? 5 : 8), horn, { bone: BQ.head, shine: art === 'kristall' ? 1 : 0.4, mat: art === 'kristall' ? 'glow' : undefined });
  }
  if (o.tusk) pointAt3(A, horn3(0.045, 0.012, 6), horn, [0, 0.985, 0.875], [0, 0.85, 0.5], { bone: BQ.head, shine: 0.4 });
  // Zähne: zwei Fänge vorn im Oberkiefer, dahinter eine Reihe kleiner Zähne
  if (o.fangs) for (const sx of [-1, 1]) {
    pointAt3(A, horn3(0.03, 0.0065, 5), '#f4eedc', [0.026 * sx, 0.942, 0.895], [0, -1, 0.12], { bone: BQ.head, noShadow: true });
    for (const [x, z] of [[0.04, 0.84], [0.048, 0.79], [0.054, 0.74], [0.058, 0.7]]) {
      pointAt3(A, horn3(0.014, 0.0045, 4), '#f4eedc', [x * sx, 0.93, z], [0, -1, 0.05], { bone: BQ.head, noShadow: true });
    }
  }
  // Schwanzspitze: Spaten (Feuerdrache, Brut) oder Klinge (Wyrme)
  const sp = an.spitze, r3 = an.rute[3];
  const sd = [sp[0] - r3[0], sp[1] - r3[1], sp[2] - r3[2]];
  if (o.tailBlade) {
    pointAt3(A, horn3(0.17, 0.034, 4), o.tailBlade, [sp[0], sp[1] + 0.005, sp[2] + 0.04], sd, { bone: 22, s: [1.5, 1, 0.3], shine: 0.7 });
  } else {
    pointAt3(A, sphere3(1, 4, 3), darker(fur, 0.25), [sp[0], sp[1] - 0.01, sp[2] - 0.02], sd, { bone: 22, s: [0.055, 0.075, 0.012] });
  }
  if (art === 'kristall') {
    // Kristalle: auf den Schultern und dem Rücken, nach außen geneigt, und zwei auf der Stirn
    const kr = mixColor(belly, '#ffffff', 0.2);
    const r = blRoh3(BLENDER3[name]);
    for (const [x, z, h, sx] of [[0.05, 0.16, 0.1, 1], [0.05, 0.16, 0.08, -1], [0.04, -0.02, 0.09, 1], [0.045, -0.1, 0.07, -1], [0.04, -0.26, 0.08, 1], [0.035, -0.34, 0.06, -1]]) {
      const y = blHoehe3(r, x, z);
      pointAt3(A, horn3(h, 0.02, 4), kr, [x * sx, y - 0.01, z], [0.45 * sx, 1, -0.2], { bone: z < W.R[12][2] ? 12 : BQ.body, mat: 'glow', noShadow: true });
    }
    for (const sx of [-1, 1]) pointAt3(A, horn3(0.05, 0.012, 4), kr, [0.03 * sx, 1.055, 0.74], [0.3 * sx, 1, -0.4], { bone: BQ.head, mat: 'glow', noShadow: true });
  }
  if (art === 'sonne') {
    // Strahlenkrone: ein Fächer goldener Strahlen hinter jedem Ohrfächer (geht mit den Ohrknochen)
    const [o0, o1] = an.ohr;
    for (const [sx, bone] of [[1, 23], [-1, 24]]) {
      for (let k = 0; k < 4; k++) {
        const w = -0.5 + k * 0.38;
        pointAt3(A, horn3(0.08 - k * 0.008, 0.011, 4), '#f0c850', [o0[0] * sx, o0[1] + 0.02, o0[2] - 0.02], [0.55 * sx, Math.cos(w) * 0.8, -Math.sin(w) - 0.5], { bone, shine: 0.8, noShadow: true });
      }
    }
  }
  const r = blRoh3(BLENDER3[name]);
  const oben = (x, z) => blHoehe3(r, x, z);
  const hz = W.R[12][2];
  const kn = (z) => (z < hz ? 12 : BQ.body);
  const sattel = (x, z) => [kn(z), [x, oben(x, z), z]];
  const kr = an.krone;
  // Faltstellung der Flügel als Ruhelage (resetBones setzt sie jedes Bild)
  const FQ = BLENDER3[name].x.falten;
  const restQ = Object.keys(FQ).map((k) => [+k, new THREE.Quaternion(FQ[k][0], FQ[k][1], FQ[k][2], FQ[k][3])]);
  return {
    rig: W.rig, height: kr[1] + 0.03, family: 'beast', bodyY: 0.62, jaw: true, len: 0.6, bw: 1.0, hp: [0, kr[1] - 0.1, kr[2] + 0.1], legLen: 0.52,
    topY: oben(0, 0.1), accTops: blenderTops3(name, [[0.07, 0.1, 1.0], [-0.06, -0.25, 1.0]]), crownAt: [0, kr[1] + 0.02, kr[2]],
    restQ, scaleK: 0.88,
    wolf: { beine: W.beine, an, pr: FLUGDRACHE3_PR, modell: name, hz, fl: FLUGDRACHE3_FL, sattel, halsNeig: -0.95 }
  };
}

// Flügel je Bild (aus wolfAnim3): auf 0 angelegt bis 1 ganz offen, hoch hebt die Oberarme, schlag schlägt nach unten
// (Bogenmaß), nach: die Finger folgen dem Schlag etwas später (die Spitzen schleifen nach)
const _fdQ3 = new THREE.Quaternion();
const _fdA3 = new THREE.Vector3(0, 0, 1);
const _fdY3 = new THREE.Vector3(0, 1, 0);
const _fdI3 = new THREE.Quaternion();
function flugdracheFluegel3(a, B, auf, hoch, schlag, nach, vor) {
  const RQ = a.model.restQ;
  if (!RQ) return;
  const q = {};
  for (const [i, rq] of RQ) q[i] = rq;
  const cl = (v) => Math.max(0, Math.min(1, v));
  for (let s = 0; s < 2; s++) {
    const sx = s ? -1 : 1;
    const K = FLUGDRACHE3_FK[s];
    // Oberarm zuerst, der Unterarm etwas schneller, die Finger spreizen zuletzt
    const ka = [cl(auf), cl(auf * 1.2), cl((auf - 0.12) / 0.88), cl((auf - 0.12) / 0.88), cl((auf - 0.12) / 0.88)];
    for (let j = 0; j < 5; j++) {
      const bn = B[K[j]];
      if (!bn || !q[K[j]]) continue;
      bn.quaternion.copy(q[K[j]]).slerp(_fdI3, ka[j]);
    }
    const arm = B[K[0]];
    arm.quaternion.premultiply(_fdQ3.setFromAxisAngle(_fdA3, sx * (hoch - schlag)));
    if (vor) arm.quaternion.premultiply(_fdQ3.setFromAxisAngle(_fdY3, -sx * vor));
    B[K[1]].quaternion.premultiply(_fdQ3.setFromAxisAngle(_fdA3, sx * nach * 0.5));
    for (let j = 2; j < 5; j++) B[K[j]].quaternion.premultiply(_fdQ3.setFromAxisAngle(_fdA3, sx * nach * (0.6 + 0.2 * (j - 2))));
  }
}
