'use strict';
// Geister (seit 16.42)
//
// Gestalt: schlanker Leib mit abfallenden Schultern, schmaler Taille und Hüfte, der unten in einen langen Nebelschweif
// ausläuft. Leib und Schweif sind ein weicher Schlauch (softTube3), der sich über vier Schweifglieder biegt; darüber
// ein durchscheinender Schleier. Um die Hüfte hängen flache Stofffetzen an vier Saumknochen, die flattern und beim
// Schweben nach hinten wehen. Auf den Schultern ein Kragen mit ausgefranstem Rand, darüber eine tiefe Kapuze, vorn über
// das Gesicht gezogen und hinten mit einem weichen Zipfel. Im schwarzen Gesicht schmale, schräge Glutaugen mit
// hellem Kern und Schein (eigener Knochen: sie blinzeln und flammen beim Ausholen auf). Lange dünne Arme mit Ellbogen
// und Handgelenk, zerfetzte Ärmel und gebogene Krallen. Vorher (seit 13.8): breiter gepolsterter Rumpf, kantige
// Schultern, ein Rock aus Stacheln, Glockenärmel und runde Kulleraugen.
//
// Bewegung (geistAnim3): Schweben mit zwei überlagerten Wellen, der Schweif schwingt verzögert nach; beim Gleiten
// neigt sich der Geist nach vorn, Arme, Fetzen und Schweif wehen nach hinten, in Kurven legt er sich in den Bogen und
// der Schweif schwingt nach außen. Im Stand treiben die Arme, der Kopf schaut sich langsam um und neigt sich. Angriff:
// hebt sich, reißt die Arme weit auseinander, legt den Kopf zurück und lässt die Augen aufflammen – dann stößt er
// nach vorn und fährt mit beiden Krallen herab.

const GEIST3 = {
  kern: 1, brust: 2, kopf: 3, armR: 4, armL: 5, ellR: 6, ellL: 7, handR: 8, handL: 9,
  schweif: [10, 11, 12, 13], saum: [14, 15, 16, 17], kiefer: 18, augen: 19, lichter: 20
};

// Punkt auf der Kapuze (Ellipsoid, nach vorn gekippt): th vom Scheitel, ph von vorn zur Seite (+x); k < 1 liegt innen
const GEIST3_HAUBE = { c: [0, 1.17, -0.005], r: [0.19, 0.209, 0.213], kipp: 0.22 };
function geistHaube3(th, ph, k = 1) {
  const H = GEIST3_HAUBE;
  const x = H.r[0] * Math.sin(th) * Math.sin(ph) * k;
  const y = H.r[1] * Math.cos(th) * k;
  const z = H.r[2] * Math.sin(th) * Math.cos(ph) * k;
  const c = Math.cos(H.kipp), s = Math.sin(H.kipp);
  return [H.c[0] + x, H.c[1] + y * c - z * s, H.c[2] + y * s + z * c];
}

function ghost3(b, o) {
  const A = adder(b, null);
  const G = GEIST3;
  const rig = rigOf([
    [[0, 0, 0], -1], [[0, 0.5, 0], 0], [[0, 0.78, 0], 1], [[0, 1.02, 0.02], 2],
    [[0.16, 0.96, 0], 2], [[-0.16, 0.96, 0], 2], [[0.25, 0.75, 0.04], 4], [[-0.25, 0.75, 0.04], 5],
    [[0.29, 0.55, 0.1], 6], [[-0.29, 0.55, 0.1], 7],
    [[0, 0.45, -0.03], 1], [[0, 0.33, -0.13], 10], [[0, 0.24, -0.26], 11], [[0, 0.19, -0.4], 12],
    [[0, 0.56, 0.11], 1], [[0.13, 0.56, 0], 1], [[-0.13, 0.56, 0], 1], [[0, 0.56, -0.11], 1],
    [[0, 1.09, 0.1], 3], [[0, 1.15, 0.15], 3], [[0, 0.85, 0], 1]
  ]);
  const pale = lighter(o.body, 0.28);
  const mid = lighter(o.body, 0.12);
  const deep = darker(o.body, 0.22);
  // Leib und Schweif: y, z, halbe Breite, Tiefe vorn/hinten, Knochen, Farbe (nach hinten heller, wie verwehender Nebel)
  const LEIB = [
    [1.05, 0.01, 0.065, 0.06, 0.06, [2, 3, 0.5], o.body],
    [0.975, -0.005, 0.17, 0.1, 0.11, [2], o.body],
    [0.86, 0, 0.16, 0.115, 0.115, [2], o.body],
    [0.72, 0, 0.12, 0.095, 0.1, [1, 2, 0.5], o.body],
    [0.6, -0.01, 0.135, 0.105, 0.115, [1], o.body],
    [0.48, -0.035, 0.12, 0.095, 0.105, [1, 10, 0.5], o.body],
    [0.37, -0.1, 0.09, 0.072, 0.076, [10, 11, 0.6], o.body],
    [0.28, -0.2, 0.058, 0.048, 0.05, [11, 12, 0.5], mid],
    [0.225, -0.32, 0.034, 0.028, 0.03, [12, 13, 0.6], mid],
    [0.2, -0.44, 0.014, 0.012, 0.013, [13], pale],
    [0.21, -0.52, 0.004, 0.004, 0.004, [13], pale]
  ];
  A(softTube3(LEIB.map(([y, z, rx, rf, rb, w, c]) => ({ p: [0, y, z], rx, rf, rb, w, c })), { rad: 14, sub: 3 }), null, { bone: 1, shade: 0.1, top: pale, topK: 0.3, shine: 0.1 });
  // durchscheinender Schleier um Hüfte und Schweif
  A(softTube3(LEIB.slice(6).map(([y, z, rx, rf, rb, w]) => ({ p: [0, y, z], rx: rx * 1.25 + 0.01, rf: rf * 1.25 + 0.01, rb: rb * 1.25 + 0.01, w })), { rad: 12, sub: 2 }), mid, { bone: 1, mat: 'aura' });
  // Kragen über den Schultern mit ausgefranstem Rand
  A(lathe3('geistkragen', [[0.215, 0.855], [0.228, 0.885], [0.212, 0.94], [0.17, 0.99], [0.11, 1.03], [0.07, 1.05]], 16), deep, { bone: 2, shade: 0.2, top: o.body, topK: 0.25 });
  for (let k = 0; k < 9; k++) {
    const an = (k / 9) * Math.PI * 2 + 0.2;
    A(horn3(0.07 + ((k * 5) % 3) * 0.02, 0.045, 4), deep, { bone: 2, p: [Math.sin(an) * 0.205, 0.875, Math.cos(an) * 0.205], r: [Math.PI - 0.35, an, 0], order: 'YXZ', s: [1, 1, 0.3], noShadow: true });
  }
  // zerfetzter Saum: flache Fetzen rund um die Hüfte (hinten flacher, sie liegen auf dem Schweif), außen ein heller Schein
  for (let k = 0; k < 12; k++) {
    const an = (k / 12) * Math.PI * 2 + 0.13;
    const sx = Math.sin(an), cz = Math.cos(an);
    const bone = cz > 0.7 ? G.saum[0] : cz < -0.7 ? G.saum[3] : sx > 0 ? G.saum[1] : G.saum[2];
    const back = cz < -0.3;
    const len = (back ? 0.2 : 0.3) + ((k * 7) % 4) * 0.03;
    A(horn3(len, 0.052, 4), k % 3 === 1 ? deep : o.body, { bone, p: [sx * 0.118, 0.66, cz * 0.11 - (back ? 0.02 : 0)], r: [Math.PI - (back ? 0.62 : 0.1), an, 0], order: 'YXZ', s: [1, 1, 0.26], shade: 0.18, noShadow: true });
    if (k % 3 === 0) A(horn3(len * 0.9, 0.06, 4), pale, { bone, p: [Math.sin(an + 0.26) * 0.13, 0.6, Math.cos(an + 0.26) * 0.125], r: [Math.PI - (back ? 0.7 : 0.16), an + 0.26, 0], order: 'YXZ', s: [1, 1, 0.22], mat: 'aura' });
  }
  // Kapuze: tiefe Haube, vorn über das schwarze Gesicht gezogen, hinten ein weicher Zipfel
  const H = GEIST3_HAUBE;
  A(cap3(0.19, Math.PI * 0.66, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44), o.body, { bone: G.kopf, p: H.c, r: [H.kipp, 0, 0], s: [1, H.r[1] / 0.19, H.r[2] / 0.19], shade: 0.15, top: pale, topK: 0.35, noShadow: true });
  const z0 = geistHaube3(0.5, Math.PI, 0.9), z1 = geistHaube3(0.95, Math.PI, 0.98);
  A(tube3([z0, [0, z0[1] - 0.015, z0[2] - 0.085], [0, z1[1] - 0.07, z1[2] - 0.09], [0, z1[1] - 0.16, z1[2] - 0.08]], 0.068, 0.012, 12, 8), o.body, { bone: G.kopf, shade: 0.15, noShadow: true });
  A(ball(14), '#05080e', { bone: G.kopf, p: [0, 1.15, 0.045], s: [0.135, o.maw ? 0.175 : 0.155, 0.13], noShadow: true });
  // Augen: schmale, schräge Glutschlitze mit hellem Kern und Schein
  for (const sx of [-1, 1]) {
    const er = [0, sx * 0.3, sx * 0.26];
    A(ball(10), o.eye, { bone: G.augen, p: [sx * 0.05, 1.155, 0.172], s: [0.036, 0.0125, 0.012], r: er, mat: 'glow' });
    A(ball(8), lighter(o.eye, 0.55), { bone: G.augen, p: [sx * 0.05, 1.155, 0.181], s: [0.018, 0.0055, 0.006], r: er, mat: 'glow' });
    A(ball(8), o.eye, { bone: G.augen, p: [sx * 0.05, 1.155, 0.164], s: [0.048, 0.02, 0.012], r: er, mat: 'aura' });
  }
  if (o.maw) {
    // Seelenfresser: weit offenes Schlundmaul am Unterkiefer, darin kreisen Seelenlichter
    A(ball(10), '#1a0820', { bone: G.kiefer, p: [0, 1.065, 0.135], s: [0.075, 0.085, 0.05] });
    for (let k = 0; k < 3; k++) A(sphere3(0.016, 6, 4), k % 2 ? '#ffffff' : o.eye, { bone: G.kiefer, p: [Math.cos(k * 2.1) * 0.03, 1.065 + Math.sin(k * 2.1) * 0.03, 0.172], mat: 'glow' });
    for (let k = -2; k <= 2; k++) A(horn3(0.032, 0.009, 3), '#e8e0f0', { bone: G.kopf, p: [k * 0.024, 1.11, 0.166], r: [Math.PI, 0, 0], noShadow: true });
    for (let k = -1; k <= 1; k++) A(horn3(0.028, 0.008, 3), '#e8e0f0', { bone: G.kiefer, p: [k * 0.026, 1.022, 0.165], noShadow: true });
  }
  // Arme: Oberarm, Ellbogen, Unterarm, Handgelenk als ein weicher Schlauch; zerfetzte Ärmel und gebogene Krallen
  const fl = o.longFingers ? 1.4 : 1;
  for (const sx of [-1, 1]) {
    const up = sx > 0 ? G.armR : G.armL, el = sx > 0 ? G.ellR : G.ellL, ha = sx > 0 ? G.handR : G.handL;
    A(softTube3([
      { p: [sx * 0.12, 0.98, 0], rx: 0.052, rf: 0.05, w: [up] },
      { p: [sx * 0.19, 0.865, 0.02], rx: 0.044, rf: 0.042, w: [up] },
      { p: [sx * 0.25, 0.75, 0.04], rx: 0.038, rf: 0.036, w: [up, el, 0.5] },
      { p: [sx * 0.272, 0.65, 0.07], rx: 0.033, rf: 0.031, w: [el] },
      { p: [sx * 0.29, 0.56, 0.1], rx: 0.027, rf: 0.026, w: [el, ha, 0.5] },
      { p: [sx * 0.298, 0.52, 0.11], rx: 0.024, rf: 0.022, w: [ha] }
    ], { rad: 10, sub: 3 }), o.body, { bone: up, shade: 0.1, top: pale, topK: 0.3 });
    for (let k = 0; k < 3; k++) {
      const f = 0.2 + k * 0.3;
      A(horn3(0.17 + (k % 2) * 0.07, 0.05, 4), k % 2 ? o.body : deep, { bone: el, p: [sx * (0.25 + 0.04 * f), 0.75 - 0.19 * f, 0.04 + 0.06 * f - 0.025], r: [Math.PI - 0.15, sx * Math.PI / 2, 0], order: 'YXZ', s: [1, 1, 0.3], shade: 0.15, noShadow: true });
    }
    A(horn3(0.24, 0.06, 4), pale, { bone: el, p: [sx * 0.272, 0.66, 0.05], r: [Math.PI - 0.25, sx * Math.PI / 2, 0], order: 'YXZ', s: [1, 1, 0.25], mat: 'aura' });
    const hx = sx * 0.302, hy = 0.515, hz = 0.115;
    A(ball(8), pale, { bone: ha, p: [hx, hy, hz], s: [0.03, 0.038, 0.022] });
    for (let k = 0; k < 4; k++) {
      const ox = (k - 1.5) * 0.013;
      A(tube3([[hx + ox, hy - 0.02, hz + 0.005], [hx + ox * 1.6 + sx * 0.008, hy - 0.02 - 0.07 * fl, hz + 0.03], [hx + ox * 2 + sx * 0.012, hy - 0.02 - 0.125 * fl, hz + 0.075 * fl]], 0.0105, 0.0025, 6, 4),
        o.iceFingers || pale, { bone: ha, shine: o.iceFingers ? 1 : 0.3, noShadow: true });
    }
  }
  if (o.beard) {
    // Eiskönig: langer, wehender Bart aus Frostnebel
    for (let k = -1; k <= 1; k++) A(horn3(0.38 - Math.abs(k) * 0.1, 0.06, 5), k ? o.beard : lighter(o.beard, 0.3), { bone: G.kiefer, p: [k * 0.05, 1.09, 0.16], r: [Math.PI - 0.35, 0, k * 0.25], mat: 'aura' });
  }
  if (o.snow) for (let k = 0; k < 4; k++) {
    // Schneeflocken kreisen um den Leib (am Knochen der Seelenlichter)
    const an = (k / 4) * Math.PI * 2 + 0.8;
    for (let j = 0; j < 3; j++) A(box3(), '#ffffff', { bone: G.lichter, p: [Math.cos(an) * 0.45, 0.55 + (k % 2) * 0.25, Math.sin(an) * 0.45], r: [0, an, j * Math.PI / 3], mat: 'glow', s: [0.06, 0.012, 0.012] });
  }
  if (o.crown) {
    const glow = o.crown === '#ffffff' ? 'lit' : 'glow';
    if (o.crownRing) {
      // Eiskönig: Reif um den Scheitel mit Zacken und Eissplittern
      const c = geistHaube3(0.42, 0, 0.97);
      A(torus3(0.155, 0.03, Math.PI * 2, 4, 14), o.crown, { bone: G.kopf, p: [0, c[1] - 0.025, c[2] - 0.075], r: [Math.PI / 2 + H.kipp, 0, 0], mat: glow, shine: 1 });
      for (let k = -2; k <= 2; k++) {
        const q = geistHaube3(0.5, k * 0.36, 0.97);
        pointAt3(A, horn3(0.15 - Math.abs(k) * 0.025, 0.033, 6), o.crown, q, [k * 0.12, 1, 0.18], { bone: G.kopf, mat: glow, shine: 1 });
      }
      for (let k = 0; k < 4; k++) {
        const q = geistHaube3(0.6, Math.PI * 0.62 + k * 0.4, 0.97);
        pointAt3(A, horn3(0.1, 0.022, 4), '#bfe8ff', q, [q[0] * 2, 1, (q[2] + 0.005) * 2], { bone: G.kopf, shine: 1 });
      }
    } else {
      // Stirnreif: kleine Zacken auf der Kapuze (vorher eine hohe Krone, die wie Haarbüschel wirkte)
      for (let k = -2; k <= 2; k++) {
        const q = geistHaube3(0.58, k * 0.34, 0.96);
        pointAt3(A, horn3(0.085 - Math.abs(k) * 0.014, 0.024, 5), o.crown, q, [Math.sin(k * 0.34) * 0.6, 1, 0.5], { bone: G.kopf, mat: glow, shine: 1, noShadow: true });
      }
    }
  }
  return { rig, height: 1.55, family: 'ghost', bodyY: 0.45, geist: G, kopfKnochen: G.kopf, crownAt: [0, 1.37, 0.05], lichtKnochen: G.lichter };
}

// --- Bewegung ---------------------------------------------------------------------------------------------------
function geistAnim3(a, e, B, t, dt, moving, frozen, atk, wind, flash) {
  const G = a.model.geist;
  const s = a.gst3 || (a.gst3 = { v: 0, m: 0, kf: 0, h: null, dreh: 0, c: Math.random() * 40, bT: 1 + Math.random() * 3, bU: -1 });
  const step = frozen ? 0 : dt;
  const sc = a.group.scale.x || 1;
  s.c += step;
  const c = s.c;
  // Tempo in Modellmaßen je Sekunde (aus dem tatsächlich zurückgelegten Weg)
  const vNow = moving && step > 0 ? (a.wd3 || 0) / step / sc : 0;
  s.v += (vNow - s.v) * Math.min(1, step * 5);
  s.m += ((moving ? 1 : 0) - s.m) * Math.min(1, step * 3);
  const m = s.m;
  const ruhe = 1 - m;
  const vk = m * Math.min(1, s.v / 1.4);
  // Drehung: in Kurven legt er sich in den Bogen (positiv = Drehung nach +x)
  const h = a.heading || 0;
  if (s.h == null) s.h = h;
  let dh = h - s.h;
  if (dh > Math.PI) dh -= Math.PI * 2;
  else if (dh < -Math.PI) dh += Math.PI * 2;
  s.h = h;
  const wz = step > 0 ? Math.max(-1, Math.min(1, dh / step / 4)) : 0;
  s.dreh += (wz - s.dreh) * Math.min(1, step * 4);
  const dreh = s.dreh;
  // Kampf (verfolgt, holt aus, greift an): Arme halb erhoben, kein Umschauen
  const kz = e.state === 'chase' || atk > 0 || wind > 0 ? 1 : 0;
  s.kf += (kz - s.kf) * Math.min(1, step * (kz > s.kf ? 5 : 0.8));
  const kf = s.kf;
  const frei = 1 - kf;
  // Angriff wie creatureAttackPose: wind 0…1 ausholen, atk 1…0 zustoßen
  const p = atk > 0 ? 1 - atk : 0;
  const hit = atk > 0 ? (p < 0.25 ? easeOut(p / 0.25) : 1 - (p - 0.25) / 0.75) : 0;
  const w = wind > 0 ? easeOut(Math.min(1, wind)) : 0;
  const rise = w > 0 ? w : atk > 0 ? Math.max(0, 1 - p * 4) : 0;
  const nrm = Math.max(1, rise + hit);
  const aW = rise / nrm, aS = hit / nrm, a0 = 1 - aW - aS;

  // ---- Schweben: zwei überlagerte Wellen; der Schweif schwingt verzögert nach ----
  const bob = 0.03 * Math.sin(c * 1.9) + 0.01 * Math.sin(c * 4.1 + 1.3);
  const bobV = 0.057 * Math.cos(c * 1.9) + 0.041 * Math.cos(c * 4.1 + 1.3);
  const K = B[G.kern];
  K.position.y += bob + 0.07 * rise - 0.05 * hit;
  K.position.z += 0.17 * hit - 0.05 * rise;
  const lean = 0.3 * vk + 0.08 * kf - 0.24 * rise + 0.42 * hit;
  K.rotation.x += lean + 0.025 * Math.sin(c * 1.9 - 0.9);
  K.rotation.z += -0.32 * dreh * m + 0.035 * Math.sin(c * 1.3) * ruhe;
  K.rotation.y += 0.05 * Math.sin(c * 0.9) * ruhe;
  const brust = 0.05 * Math.sin(c * 1.9 - 0.6) + 0.06 * kf - 0.14 * rise + 0.18 * hit;
  B[G.brust].rotation.x += brust;
  B[G.brust].rotation.z += 0.03 * Math.sin(c * 1.1 + 0.5) * ruhe;
  // Kopf: hält den Blick trotz Neigung, schaut sich im Stand langsam um und legt sich schief
  const look = (0.38 * Math.sin(c * 0.31) + 0.16 * Math.sin(c * 0.73 + 1)) * frei * ruhe;
  const Kp = B[G.kopf];
  Kp.rotation.y += look + 0.25 * dreh * m;
  Kp.rotation.x += -0.8 * (lean + brust) + 0.05 * Math.sin(c * 1.9 - 1.4) - 0.3 * rise + 0.12 * hit + 0.1 * kf;
  Kp.rotation.z += 0.12 * Math.sin(c * 0.47 + 2) * ruhe * frei - 0.15 * dreh * m;
  B[G.kiefer].rotation.x += 0.3 * rise + 0.45 * hit;
  // Augen: blinzeln ab und zu, flammen beim Ausholen auf
  s.bT -= step;
  if (s.bT <= 0) {
    s.bU = 0;
    s.bT = 2.5 + Math.random() * 4;
  }
  let lid = 1;
  if (s.bU >= 0) {
    s.bU += step;
    const u = s.bU / 0.2;
    if (u >= 1) s.bU = -1;
    else lid = 1 - 0.85 * Math.sin(u * Math.PI);
  }
  const auf = 1 + 0.35 * rise + 0.25 * hit + 0.08 * kf;
  B[G.augen].scale.set(auf, (1 + 0.5 * rise + 0.35 * hit + 0.12 * kf) * Math.max(lid, rise), 1);
  if (a.mats.glow) a.mats.glow.color.setScalar(0.82 + 0.12 * Math.sin(c * 2.3) + 0.3 * rise + 0.2 * hit);

  // ---- Arme: hängen locker und treiben; beim Gleiten wehen sie nach hinten ----
  for (const sx of [1, -1]) {
    const up = B[sx > 0 ? G.armR : G.armL], el = B[sx > 0 ? G.ellR : G.ellL], ha = B[sx > 0 ? G.handR : G.handL];
    const ph = sx > 0 ? 0 : 1.7;
    const zR = 0.1 + 0.05 * Math.sin(c * 1.3 + ph) + 0.08 * vk + 0.06 * kf;
    const xR = -0.12 + 0.07 * Math.sin(c * 1.1 + ph) + 0.6 * vk - 0.35 * kf * (1 - 0.5 * m);
    up.rotation.z += sx * (zR * a0 + 1.55 * aW + 0.85 * aS);
    up.rotation.y += sx * (0.35 * aW - 1.15 * aS);
    up.rotation.x += xR * a0 - 0.2 * aW + 0.15 * aS;
    el.rotation.x += (-0.32 + 0.08 * Math.sin(c * 1.5 + ph) - 0.18 * vk - 0.3 * kf) * a0 - 0.9 * aW - 0.15 * aS;
    ha.rotation.x += (0.22 + 0.1 * Math.sin(c * 1.7 + ph + 0.6) + 0.3 * vk) * a0 - 0.6 * aW + 0.45 * aS;
    ha.rotation.z += sx * 0.08 * Math.sin(c * 1.2 + ph);
  }

  // ---- Schweif: Welle von vorn nach hinten, beim Gleiten gestreckt nach hinten, in Kurven nach außen ----
  const wf = 2.2 + 1.6 * m;
  const wa = 0.12 + 0.1 * m;
  for (let k = 0; k < G.schweif.length; k++) {
    const sb = B[G.schweif[k]];
    sb.rotation.y += wa * Math.sin(c * wf - k * 0.9) - 0.22 * dreh * m;
    sb.rotation.x += 0.06 * Math.sin(c * 1.9 - 0.8 - k * 0.7) - bobV * 0.9 + (k ? 0.06 : 0.1) * vk - 0.12 * rise + 0.22 * hit;
  }
  // ---- Saumfetzen: flattern, wehen beim Gleiten nach hinten und spreizen sich beim Ausholen ----
  const [sv, sr, sl, sh] = G.saum.map((i) => B[i]);
  sv.rotation.x += 0.14 * Math.sin(c * 3.1) + 0.4 * vk + 0.3 * hit - 0.25 * rise;
  sr.rotation.z += 0.1 + 0.08 * Math.sin(c * 2.7 + 1) + 0.25 * rise;
  sr.rotation.x += 0.28 * vk + 0.06 * Math.sin(c * 2.3);
  sl.rotation.z -= 0.1 + 0.08 * Math.sin(c * 2.9 + 2) + 0.25 * rise;
  sl.rotation.x += 0.28 * vk + 0.06 * Math.sin(c * 2.1 + 1);
  sh.rotation.x += 0.1 * Math.sin(c * 2.9 + 2) + 0.35 * vk + 0.15 * rise;
  // Seelenlichter (und Schneeflocken) kreisen um den Leib
  const L = B[G.lichter];
  L.rotation.y += c * 0.7;
  L.position.y += 0.03 * Math.sin(c * 1.7);
}
