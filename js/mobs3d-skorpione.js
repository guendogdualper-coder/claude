'use strict';
// ============================================================================================================
// Skorpione und Krabben in 3D (seit 16.84): Wüstenskorpion, Bleichskorpion, Nachtskorpion, Riffscherer, Krabbenkrieger und
// der Weltboss Morvath.
//
// Körper nach echten Skorpionen: Kopfschild mit Mittelfurche und Augenhügel, sieben überlappende Rückenplatten mit
// Längskielen, fünf Schwanzglieder mit Kielen, die nach hinten länger und schlanker werden, eine Giftblase mit gebogenem
// Stachel, Scheren aus Oberarm, Unterarm, Hand mit festem Finger und einem beweglichen Finger außen, kleine Kieferklauen.
// Bis 16.83: Kugeln, Röhren und Reifen. Beine und ihr Gang: wie die Spinnen (spnBein3, spnStand3 in mobs3d-spinnen.js).
//
// Plan C (skoReg3): hoch, bein, knie, dick (Beine), breit (Rumpf), schwanz (Länge), schwanzR (Dicke), arm (Länge), hand,
// handB (Breite), finger (Länge), scherL/scherR (Größe je Seite), Farben panz/panzTop/panzD/rand/fleck/bauch/naht,
// schere/schereTop/schereD/spitze, bein1/beinTop/beinD/ring, gift/giftTop, stachel, eye, stiel (Augen auf Stielen), zusatz(Q)
// ============================================================================================================
const SKO_TAU = Math.PI * 2;
// Beinpaare 1 … 4: Richtung (0 = nach vorn), Weite Hüfte → Fuß, Höhe des Knies über der Hüfte, Hüfte x und z
const SKO_PAAR3 = [[0.92, 0.7, 0.2, 0.16, 0.41], [1.28, 0.82, 0.23, 0.2, 0.31], [1.74, 0.9, 0.24, 0.21, 0.2], [2.3, 1.08, 0.26, 0.17, 0.09]];
// Zusatzknochen hinter dem Skelett der Spinnen (0–34): Schwanzglieder 4, 5 und Giftblase; je Seite Unterarm, Hand, Finger;
// mit C.stiel dazu die Augenstiele. Die Schultern der Scheren sind die Ohrknochen, Schwanzglieder 1–3 die Schwanzknochen
const SKO_KN3 = { s4: 35, s5: 36, blase: 37, unterL: 38, unterR: 39, handL: 40, handR: 41, fingerL: 42, fingerR: 43, stielL: 44, stielR: 45 };
const SKO_SCHWANZKN3 = [BQ3.t1, BQ3.t2, BQ3.t3, SKO_KN3.s4, SKO_KN3.s5, SKO_KN3.blase];
// Schwanz in Ruhe: Winkel jedes Glieds (0 = waagerecht nach hinten, π/2 = nach oben, π = nach vorn) und Länge
const SKO_BOGEN3 = [0.38, 0.92, 1.55, 2.2, 2.78, 3.62], SKO_LANG3 = [0.2, 0.225, 0.262, 0.31, 0.39, 0.205], SKO_DICK3 = [0.098, 0.092, 0.088, 0.085, 0.082];
// Umriss des Rumpfs von hinten nach vorn: [z, halbe Breite, Rücken, Bauch] über der Mitte y
const SKO_RUMPF3 = [[-0.585, 0.1, 0.085, 0.066], [-0.55, 0.19, 0.112, 0.074], [-0.45, 0.254, 0.13, 0.08], [-0.35, 0.292, 0.144, 0.084], [-0.245, 0.31, 0.154, 0.088], [-0.14, 0.312, 0.158, 0.09], [-0.04, 0.304, 0.156, 0.09], [0.05, 0.29, 0.15, 0.088], [0.13, 0.276, 0.148, 0.086], [0.22, 0.262, 0.144, 0.084], [0.32, 0.24, 0.134, 0.08], [0.42, 0.215, 0.118, 0.072], [0.5, 0.19, 0.09, 0.06], [0.54, 0.15, 0.05, 0.04]];
// Hinterkanten: Kopfschild, dann die sieben Rückenplatten
// Halbmesser der Beine von der Hüfte bis zur Kralle (wie SPN_BEIN3): kräftiger Schenkel, schlanke Schiene, dünner Fuß
const SKO_BEIN3 = [0.05, 0.062, 0.05, 0.066, 0.05, 0.046, 0.034, 0.04, 0.026, 0.024, 0.017, 0.006];
const SKO_KANTEN3 = [0.13, 0.05, -0.04, -0.14, -0.245, -0.35, -0.45, -0.55];

function skoMass3(C) {
  const y = C.hoch || 0.36, L = C.bein || 1, K = C.knie || 1, an = C.knoechel || 0.18, B = C.breit || 1;
  const beine = SKO_PAAR3.map(([w, r, k, hx, hz]) => {
    const s = Math.sin(w) * r * L, c = Math.cos(w) * r * L, at = (q, h) => [hx * B + s * q, h, hz + c * q];
    return [[hx * B, y - 0.04, hz], at(0.36, y + k * K), at(0.74, an), at(1, 0.03)];
  });
  // Gelenke des Schwanzes
  const S = [[0, y + 0.03, -0.56]], f = C.schwanz || 1;
  SKO_BOGEN3.forEach((w, i) => { const p = S[i], l = SKO_LANG3[i] * f; S.push([0, p[1] + Math.sin(w) * l, p[2] - Math.cos(w) * l]); });
  // Schere links: Schulter, Ellbogen, Handgelenk; Richtung der Hand in der Ebene (0 = nach vorn, + = nach außen)
  const a = C.arm || 1, schulter = [0.155 * B, y, 0.44], ell = [schulter[0] + 0.265 * a, y + 0.05, 0.44 + 0.16 * a], hand = [ell[0] + 0.03 * a, y + 0.035, ell[2] + 0.27 * a];
  return {
    body: [0, y, 0.05], chest: [0, y, 0.2], neck: [0, y + 0.02, 0.36], head: [0, y + 0.02, 0.46], jaw: [0, y - 0.02, 0.5],
    tail: [S[0], S[1], S[2]], fl: beine[0], l2: beine[1], l3: beine[2], bl: beine[3], ear: schulter, beine, y, S, ell, hand, handW: -0.34, sk: SKO_KN3, stiel: [0.07, y + 0.09, 0.46]
  };
}
// Punkt der Hand: f nach vorn, o nach außen (mit Größe k der Schere), h Höhe
function skoHandPunkt3(J, sx, k, f, o, h = 0) {
  const s = Math.sin(J.handW), c = Math.cos(J.handW), r = J.rolle || 0, a = o * Math.cos(r) - h * Math.sin(r), b = o * Math.sin(r) + h * Math.cos(r);
  return [sx * (J.hand[0] + (s * f + c * a) * k), J.hand[1] + b * k, J.hand[2] + (c * f - s * a) * k];
}
// Achse, um die sich der bewegliche Finger nach außen öffnet
function skoFingerachse3(J, sx) {
  const r = J.rolle || 0;
  return new THREE.Vector3(-Math.sin(r) * Math.cos(J.handW), sx * Math.cos(r), sx * Math.sin(r) * Math.sin(J.handW)).normalize();
}
// Drehpunkt des beweglichen Fingers
const SKO_GELENK3 = [0.285, 0.05];
function skoGestell3(J, C) {
  const rig = bsSpiderRig3(J), k = (sx) => (C.hand || 1) * (sx > 0 ? C.scherL || 1 : C.scherR || 1);
  rig.push({ pos: J.S[3], parent: BQ3.t3 }, { pos: J.S[4], parent: SKO_KN3.s4 }, { pos: J.S[5], parent: SKO_KN3.s5 });
  for (const sx of [1, -1]) rig.push({ pos: [sx * J.ell[0], J.ell[1], J.ell[2]], parent: sx > 0 ? BQ3.earL : BQ3.earR });
  for (const sx of [1, -1]) rig.push({ pos: [sx * J.hand[0], J.hand[1], J.hand[2]], parent: sx > 0 ? SKO_KN3.unterL : SKO_KN3.unterR });
  for (const sx of [1, -1]) rig.push({ pos: skoHandPunkt3(J, sx, k(sx), SKO_GELENK3[0], SKO_GELENK3[1]), parent: sx > 0 ? SKO_KN3.handL : SKO_KN3.handR });
  if (C.stiel) for (const sx of [1, -1]) rig.push({ pos: [sx * J.stiel[0], J.stiel[1], J.stiel[2]], parent: BQ3.head });
  return rig;
}

// --- Netz um eine Reihe von Ringen ------------------------------------------------------------------------------
// Q: je Ring p (Mitte), t (Richtung), u (oben), b (halbe Breite), h (halbe Höhe), g (Stelle), G (Gewichte). kiel: wie weit die
// Längskiele vorstehen (sechs Stück), farbe(c, e, s, a): e = Ring, s = −1 unten … 1 oben, a = Winkel
function skoNetz3(A, key, Q, m, farbe, o = {}) {
  const n = Q.length - 1, kiel = o.kiel || 0;
  if (!Q[0].S) for (const e of Q) {
    const t = new THREE.Vector3(...e.t).normalize(), S = t.clone().cross(new THREE.Vector3(...e.u)).normalize(), H = S.clone().cross(t).normalize();
    e.S = [S.x, S.y, S.z];
    e.H = [H.x, H.y, H.z];
  }
  const pt = (v, k) => { const e = Q[Math.round(v * n)], a = k * SKO_TAU, f = 1 + (e.kiel == null ? kiel : e.kiel) * Math.cos(a * 6), c = Math.cos(a) * e.b * f, s = Math.sin(a) * e.h * f; return [0, 1, 2].map((i) => e.p[i] + e.S[i] * c + e.H[i] * s); };
  A(mkrRinge3('sko:' + key, n, m, pt, o.schatten ? (c) => c.set('#000000') : (c, v, k) => farbe(c, Q[Math.round(v * n)], Math.sin(k * SKO_TAU), k * SKO_TAU), (v) => Q[Math.round(v * n)].G, () => (o.schatten ? 0 : o.haut == null ? 0.5 : o.haut), o.schatten ? 0 : o.glanz || 0.35), o.schatten ? '#000000' : null, o.schatten ? { mat: 'shadow', ao: 0 } : { ao: 0, noShadow: true, mat: o.mat });
}
// Ringe an den Stellen g einer Kurve durch die Stützpunkte P mit Halbmessern R ([breit, hoch])
function skoRinge3(P, R, stellen, gew, auf = [0, 1, 0]) {
  const k = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  return stellen.map((g) => {
    const i = Math.min(P.length - 2, Math.floor(g)), f = g - i, e = f * f * (3 - 2 * f), t = g / (P.length - 1), p = k.getPoint(t), v = k.getTangent(t), a = R[i], b = R[i + 1];
    return { p: [p.x, p.y, p.z], t: [v.x, v.y, v.z], u: auf, b: a[0] + (b[0] - a[0]) * e, h: a[1] + (b[1] - a[1]) * e, g, G: gew(g) };
  });
}

// --- Rumpf ------------------------------------------------------------------------------------------------------
const skoQuer3 = (a, b, o, u) => { const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), 0.82) * b, s > 0 ? o * Math.pow(s, 0.8) : -u * Math.pow(-s, 0.6)]; };
// v 0 Stirn … 1 Schwanzansatz, w Winkel vom Rücken aus (+ nach links)
function skoLeib3(J, C) {
  const B = C.breit || 1, H = C.dickR || 1, z = (v) => 0.54 - v * 1.12;
  const L = {
    z, breit: (z) => mkrTab3(SKO_RUMPF3, z, 1) * B, oben: (z) => mkrTab3(SKO_RUMPF3, z, 2) * H,
    ort: (v, w) => { const q = skoQuer3(Math.PI / 2 - w, L.breit(z(v)), L.oben(z(v)), mkrTab3(SKO_RUMPF3, z(v), 3)); return [q[0], J.y + q[1], z(v)]; },
    auf: (v, w, ab = 0) => {
      const e = 0.012, a = L.ort(v, w), p = L.ort(Math.min(0.995, v + e), w), q = L.ort(Math.max(0.005, v - e), w), r = L.ort(v, w + e), s = L.ort(v, w - e);
      const n = new THREE.Vector3(r[0] - s[0], r[1] - s[1], r[2] - s[2]).cross(new THREE.Vector3(p[0] - q[0], p[1] - q[1], p[2] - q[2])).normalize();
      if (n.x * Math.sin(w) + n.y * Math.cos(w) < 0) n.negate();
      return { p: [a[0] + n.x * ab, a[1] + n.y * ab, a[2] + n.z * ab], n: [n.x, n.y, n.z] };
    },
    knochen: (v) => (z(v) > 0.13 ? BQ3.chest : BQ3.body)
  };
  L.gew = (x, y, z) => { const k = hautStufe3(0.08, 0.17, z); return [[BQ3.body, 1 - k], [BQ3.chest, k]]; };
  return L;
}
function skoRumpf3(A, id, J, C, L) {
  const fern = GEO3_LOD < 1, m = fern ? (C.fein ? 18 : 12) : C.fein ? 40 : 24, R = [], H = C.dickR || 1;
  // Ringe: [z, Breite ×, Höhe ×, Platte, Stelle in der Platte 0 … 1]
  if (fern) {
    R.push([0.545, 0.75, 0.7, 0, 0], [0.5, 1, 1, 0, 0.1], [0.37, 1, 1, 0, 0.4], [0.2, 1, 1, 0, 0.8]);
    SKO_KANTEN3.forEach((z, i) => { if (i) R.push([SKO_KANTEN3[i - 1] - 0.02, 0.96, 0.93, i, 0.08]); R.push([z + 0.004, 1.015, 1.02, i, 0.95]); });
    R.push([-0.58, 1, 1, 7, 1]);
  } else {
    R.push([0.55, 0.62, 0.55, 0, 0], [0.545, 0.95, 0.95, 0, 0.02], [0.522, 1, 1, 0, 0.06], [0.48, 1, 1, 0, 0.16], [0.42, 1, 1, 0, 0.3], [0.37, 1, 1, 0, 0.42], [0.32, 1, 1, 0, 0.54], [0.24, 1, 1, 0, 0.72], [0.165, 1, 1, 0, 0.9]);
    let z0 = null;
    SKO_KANTEN3.forEach((z, i) => {
      if (i) { const d = z0 - z; R.push([z0 - 0.007, 0.955, 0.88, i, 0], [z0 - d * 0.42, 0.985, 0.955, i, 0.42], [z + d * 0.16, 1.012, 1.02, i, 0.86]); }
      R.push([z + 0.003, 1.018, 1.025, i, 1]);
      z0 = z;
    });
    R.push([-0.558, 0.9, 0.86, 7, 1.1], [-0.585, 1, 1, 7, 1.2]);
  }
  const n = R.length - 1, grund = new THREE.Color(C.panz), hell = new THREE.Color(C.panzTop), dunkel = new THREE.Color(C.panzD), rand = new THREE.Color(C.rand || C.panzTop), bauch = new THREE.Color(C.bauch || C.panzD), naht = new THREE.Color(C.naht || C.bauch || C.panzD), fleck = C.fleck ? new THREE.Color(C.fleck) : null;
  const pt = (v, k) => {
    const [z, fb, fo, pl] = R[Math.round(v * n)], a = k * SKO_TAU, q = skoQuer3(a, L.breit(z) * fb, L.oben(z) * fo, mkrTab3(SKO_RUMPF3, z, 3) * (fb > 1 ? 1 : fb)), s = Math.sin(a);
    let [x, y] = q, zz = z;
    // Naht zwischen Rücken- und Bauchplatten: eine Rinne an der Flanke
    if (Math.abs(s) < 0.2) x *= 0.965;
    if (!fern && s > 0) {
      if (pl === 0) {
        // Kopfschild: Mittelfurche, Augenhügel, vorn eine Kerbe
        y += -0.02 * mkrGlocke3(x / 0.026) * hautStufe3(0.145, 0.2, z) * hautStufe3(0.36, 0.3, z) + 0.026 * Math.exp(-(x * x) / 0.0022 - Math.pow(z - 0.385, 2) / 0.0022) - 0.012 * mkrGlocke3((Math.abs(x) - 0.11 - 0.25 * (0.4 - z)) / 0.022) * hautStufe3(0.15, 0.24, z) * hautStufe3(0.5, 0.4, z);
        zz -= 0.026 * mkrGlocke3(x / 0.05) * hautStufe3(0.5, 0.54, z);
      } else y += 0.0085 * (mkrGlocke3((Math.abs(x) / L.breit(z) - 0.565) / 0.09) + 1.1 * mkrGlocke3(x / 0.018)); // drei Kiele je Platte
    }
    return [x, J.y + y, zz];
  };
  A(mkrRinge3('sko:rumpf:' + id, n, m, pt, (c, v, k) => {
    const [z, , , pl, q] = R[Math.round(v * n)], s = Math.sin(k * SKO_TAU), p = pt(v, k), x = p[0] / L.breit(z), r = gdrRausch3(p[0] * 9 + 4, 2.1, p[2] * 9);
    c.copy(grund).lerp(hell, (0.12 + 0.55 * hautStufe3(0.35, 0.75, r)) * hautStufe3(0.15, 0.95, s)).lerp(dunkel, 0.3 * hautStufe3(0.5, 0.2, r));
    if (fleck && s > 0) c.lerp(fleck, 0.85 * hautStufe3(0.2, 0.5, s) * (pl ? mkrGlocke3((Math.abs(x) - 0.3) / 0.17) * hautStufe3(1.05, 0.6, q) : mkrGlocke3((Math.abs(x) - 0.42 + 0.3 * q) / 0.2)));
    if (pl && s > 0) c.lerp(dunkel, 0.92 * mkrGlocke3(q / 0.3)).lerp(rand, 0.8 * mkrGlocke3((q - 1) / 0.1) * hautStufe3(0, 0.3, s));
    if (!pl && s > 0) c.lerp(rand, 0.55 * mkrGlocke3((q - 1) / 0.06)).lerp(dunkel, 0.6 * mkrGlocke3(p[0] / 0.022) * hautStufe3(0.5, 0.7, q) + 0.35 * mkrGlocke3((Math.abs(p[0]) - 0.11 - 0.25 * (0.4 - z)) / 0.024) * hautStufe3(0.05, 0.3, q));
    c.lerp(naht, 0.6 * mkrGlocke3((s + 0.02) / 0.17)).lerp(bauch, hautStufe3(-0.12, -0.4, s)).multiplyScalar(0.78 + 0.28 * hautStufe3(-0.8, 0.75, s));
  }, (v, k) => L.gew(0, 0, R[Math.round(v * n)][0]), (v, k) => (Math.sin(k * SKO_TAU) > 0 ? (C.panzHaut == null ? 0.7 : C.panzHaut) : 0.3), C.glanz || 0.4), null, { ao: 0, noShadow: true });
  if (!fern) A(mkrRinge3('sko:rumpfschatten:' + id, 6, 9, (v, k) => { const q = L.ort(0.02 + 0.96 * v, Math.PI / 2 - k * SKO_TAU); return q; }, (c) => c.set('#000000'), (v) => L.gew(0, 0, L.z(v)), () => 0, 0), '#000000', { mat: 'shadow', ao: 0 });
}

// --- Schwanz mit Giftblase und Stachel -------------------------------------------------------------------------------
const skoOben3 = (w) => [0, Math.cos(w), Math.sin(w)], skoHin3 = (w) => [0, Math.sin(w), -Math.cos(w)];
// Stachel: Verlauf ab der Giftblase, immer weiter gekrümmt
function skoStachelweg3(J, C) {
  const f = (C.schwanz || 1) * (C.stachelL || 1), P = [J.S[6]], w0 = SKO_BOGEN3[5];
  let p = J.S[6];
  for (let k = 0; k < 5; k++) { const d = skoHin3(w0 + 0.12 + k * 0.24), l = 0.042 * f; p = [0, p[1] + d[1] * l, p[2] + d[2] * l]; P.push(p); }
  return P;
}
function skoSchwanz3(A, id, J, C) {
  const fern = GEO3_LOD < 1, m = fern ? 6 : C.fein ? 24 : 12, dick = (C.schwanzR || 1), S = J.S, Q = [], grund = new THREE.Color(C.schwanzF || C.panz), hell = new THREE.Color(C.panzTop), dunkel = new THREE.Color(C.panzD), rand = new THREE.Color(C.rand || C.panzTop), bauch = new THREE.Color(C.bauch || C.panzD);
  // je Glied: schmal am Gelenk, nach hinten etwas dicker, dann wieder schmal
  const T = fern ? [[0.12, 0.92], [0.84, 1.05], [0.985, 0.76]] : [[0.03, 0.7], [0.14, 0.93], [0.45, 1.0], [0.8, 1.08], [0.92, 1.02], [0.985, 0.72]];
  Q.push({ p: bsLerp3(S[0], S[1], -0.22), t: skoHin3(SKO_BOGEN3[0]), u: skoOben3(SKO_BOGEN3[0]), b: 0.1 * dick, h: 0.075 * dick, g: 0, q: 0, kiel: 0, G: [[BQ3.body, 1]] });
  for (let i = 0; i < 5; i++) for (const [q, r] of T) {
    // zum Gelenk hin dreht sich der Querschnitt schon in die Richtung des Nachbarn
    const w = SKO_BOGEN3[i] + (q > 0.9 ? 0.4 * (SKO_BOGEN3[i + 1] - SKO_BOGEN3[i]) : q < 0.1 && i ? -0.4 * (SKO_BOGEN3[i] - SKO_BOGEN3[i - 1]) : 0), R = SKO_DICK3[i] * dick * r;
    Q.push({ p: bsLerp3(S[i], S[i + 1], q), t: skoHin3(w), u: skoOben3(w), b: R, h: R * 0.95, g: i, q, kiel: q > 0.1 && q < 0.9 ? 0.075 : 0.01, G: [[SKO_SCHWANZKN3[i], 1]] });
  }
  skoNetz3(A, 'schwanz:' + id, Q, m, (c, e, s, a) => {
    const k = Math.cos(a * 6), x = Math.abs(Math.cos(a));
    c.copy(grund).lerp(hell, 0.6 * hautStufe3(0.0, 1, s)).lerp(bauch, 0.6 * hautStufe3(-0.3, -0.9, s)).lerp(dunkel, 0.45 * hautStufe3(-0.2, -1, k) * hautStufe3(0.1, 0.4, e.q) * hautStufe3(0.95, 0.6, e.q));
    c.lerp(rand, 0.6 * hautStufe3(0.35, 1, k) * (s > -0.2 ? 1 : 0.3) * hautStufe3(0.05, 0.2, e.q)).lerp(dunkel, 0.7 * Math.max(mkrGlocke3(e.q / 0.07), mkrGlocke3((e.q - 1) / 0.05)) + 0.3 * (e.g / 5)).multiplyScalar(0.8 + 0.26 * hautStufe3(-0.9, 0.8, s) - 0.04 * x);
  }, { haut: C.panzHaut == null ? 0.6 : C.panzHaut, glanz: C.glanz || 0.4 });
  if (!fern) skoNetz3(A, 'schwanzschatten:' + id, Q.filter((e, i) => !i || e.q === 0.14 || e.q === 0.8 || i === Q.length - 1), 5, null, { schatten: 1 });
  // Giftblase: leuchtet, oben ein Deckel aus Panzer
  const w = SKO_BOGEN3[5], bl = [[0, 0.5], [0.1, 0.72], [0.28, 0.98], [0.5, 1.08], [0.72, 0.94], [0.9, 0.62], [1, 0.4]].filter((x, i) => !fern || i % 2 === 0), rb = 0.088 * dick * (C.blase || 1), g0 = new THREE.Color(C.gift), g1 = new THREE.Color(C.giftTop), gd = new THREE.Color(darker(C.gift, 0.55)), BL = bl.map(([q, r]) => ({ p: bsAdd3(bsLerp3(S[5], S[6], q), skoOben3(w), -0.012 * Math.sin(Math.PI * q)), t: skoHin3(w), u: skoOben3(w), b: rb * r, h: rb * r * 1.04, g: 5, q, G: [[SKO_KN3.blase, 1]] }));
  skoNetz3(A, 'blase:' + id, BL, fern ? 7 : 14, (c, e, s, a) => {
    c.copy(g0).lerp(g1, 0.85 * mkrGlocke3((s + 0.25) / 0.45) * mkrGlocke3((e.q - 0.5) / 0.34)).lerp(gd, 0.7 * hautStufe3(-0.45, -1, s) + 0.5 * hautStufe3(0.75, 1, e.q)).lerp(dunkel, hautStufe3(0.3, 0.55, s) * 0.95 + 0.8 * hautStufe3(0.2, 0.0, e.q));
    if (s > 0.55) c.lerp(hell, 0.35);
  }, { haut: 0, mat: 'glow' });
  // Stachel
  const P = skoStachelweg3(J, C), sd = C.stachel || '#2a1c14';
  bkoZug3(A, id + ':stachel', P, [0.034 * dick, 0.031 * dick, 0.026 * dick, 0.02 * dick, 0.013 * dick, 0.002], fern ? 6 : 10, fern ? 5 : 8, { col: (v) => (v < 0.45 ? sd : mixColor(sd, C.stachelTop || C.gift, (v - 0.45) / 0.55)), gew: () => [[SKO_KN3.blase, 1]], haut: 0, shine: 0.8, noShadow: true, zu: 1, mat: 'face' });
  if (!fern) {
    A(ball(8), '#000000', { mat: 'shadow', bone: SKO_KN3.blase, p: bsLerp3(S[5], S[6], 0.5), s: [0.08 * dick, 0.105 * dick, 0.08 * dick], ao: 0 });
  }
}

// --- Scheren ----------------------------------------------------------------------------------------------------------
// Hand mit festem Finger (innen) und beweglicher Finger (außen): [nach vorn, nach außen, halbe Breite, halbe Höhe]
const SKO_HAND3 = [[0, 0, 0.044, 0.044], [0.045, 0.002, 0.07, 0.062], [0.13, 0.008, 0.1, 0.084], [0.215, 0.002, 0.107, 0.09], [0.295, -0.022, 0.085, 0.076], [0.355, -0.05, 0.056, 0.055], [0.44, -0.066, 0.04, 0.041], [0.54, -0.062, 0.031, 0.032], [0.63, -0.042, 0.02, 0.022], [0.69, -0.012, 0.005, 0.006]];
const SKO_FINGER3 = [[0.245, 0.05, 0.036, 0.04], [0.33, 0.078, 0.046, 0.043], [0.42, 0.092, 0.039, 0.037], [0.52, 0.086, 0.031, 0.031], [0.61, 0.06, 0.02, 0.021], [0.68, 0.02, 0.005, 0.006]];
function skoSchere3(A, id, sx, J, C) {
  const fern = GEO3_LOD < 1, k = (C.hand || 1) * (sx > 0 ? C.scherL || 1 : C.scherR || 1), hb = C.handB || 1, fl = C.finger || 1, da = C.armR || 1, se = sx > 0 ? 'l' : 'r';
  const [KO, KU, KH, KF] = sx > 0 ? [BQ3.earL, J.sk.unterL, J.sk.handL, J.sk.fingerL] : [BQ3.earR, J.sk.unterR, J.sk.handR, J.sk.fingerR];
  const grund = new THREE.Color(C.schere || C.panz), hell = new THREE.Color(C.schereTop || C.panzTop), dunkel = new THREE.Color(C.schereD || C.panzD), spitze = new THREE.Color(C.spitze || C.panzD), rand = new THREE.Color(C.rand || C.panzTop);
  const farbe = (ende) => (c, e, s, a) => {
    const q = Math.cos(a * 6);
    c.copy(grund).lerp(hell, 0.7 * hautStufe3(-0.05, 1, s) * (0.75 + 0.5 * gdrRausch3(e.p[0] * 11, e.p[1] * 11 + 3, e.p[2] * 11))).lerp(dunkel, 0.45 * hautStufe3(0, -1, s) + 0.55 * (e.dunkel || 0)).lerp(rand, 0.25 * hautStufe3(0.5, 1, q) * hautStufe3(-0.3, 0.2, s)).lerp(spitze, ende ? hautStufe3(ende[0], ende[1], e.g) : 0);
  };
  const o = { kiel: 0.035, haut: C.schereHaut == null ? (C.panzHaut == null ? 0.6 : C.panzHaut) : C.schereHaut, glanz: C.glanz || 0.4 };
  // Oberarm und Unterarm: zwei kantige Glieder, am Ellbogen schmal
  const s0 = J.ear, e0 = J.ell, h0 = J.hand, P = [[s0[0] - 0.07, s0[1] - 0.01, s0[2] - 0.05], s0, bsAdd3(bsLerp3(s0, e0, 0.55), [0, 0.02, -0.012]), e0, bsAdd3(bsLerp3(e0, h0, 0.45), [0.018, 0.012, 0]), h0].map((p) => [sx * p[0], p[1], p[2]]);
  const R = [[0.05, 0.05], [0.05, 0.052], [0.056, 0.06], [0.04, 0.042], [0.062, 0.062], [0.042, 0.044]].map((r) => r.map((x) => x * da)), Q = skoRinge3(P, R, fern ? [0, 1, 2, 2.95, 3.4, 4.2, 5] : [0, 0.6, 1.1, 1.6, 2.1, 2.55, 2.8, 2.97, 3.12, 3.35, 3.8, 4.3, 4.7, 5], (g) => (g < 2.96 ? [[KO, 1]] : [[KU, 1]]));
  for (const e of Q) e.dunkel = Math.max(mkrGlocke3((e.g - 3) / 0.2), mkrGlocke3((e.g - 5) / 0.3), hautStufe3(1, 0.3, e.g));
  const mr = fern ? 6 : C.fein ? 24 : 12;
  skoNetz3(A, 'arm:' + id + se, Q, fern ? 5 : mr, farbe(null), o);
  // Hand mit festem Finger
  const hoch = [-sx * Math.sin(J.rolle || 0), Math.cos(J.rolle || 0), 0];
  const HP = (T, nr) => T.map(([f, q]) => { const lang = f > 0.3 ? 0.3 + (f - 0.3) * fl : f; return skoHandPunkt3(J, sx, k, lang, q * (f < 0.3 ? 1 : hb * 0.5 + 0.5)); });
  const HR = (T) => T.map(([f, , b, h]) => [b * k * (f < 0.32 ? hb : 1), h * k * (f < 0.32 ? 0.5 + 0.5 * hb : 1)]);
  const H = skoRinge3(HP(SKO_HAND3), HR(SKO_HAND3), fern ? [0, 1, 2.4, 3.6, 5, 7, 9] : [0, 0.5, 1, 1.5, 2, 2.6, 3.2, 3.7, 4.2, 4.7, 5.2, 6, 7, 8, 8.6, 9], () => [[KH, 1]], hoch);
  for (const e of H) e.dunkel = hautStufe3(0.6, 0, e.g);
  skoNetz3(A, 'hand:' + id + se, H, mr, farbe([5.4, 8]), o);
  const F = skoRinge3(HP(SKO_FINGER3), HR(SKO_FINGER3), fern ? [0, 1, 3, 5] : [0, 0.5, 1, 1.6, 2.3, 3, 3.8, 4.5, 5], () => [[KF, 1]], hoch);
  for (const e of F) e.dunkel = hautStufe3(0.7, 0, e.g) * 0.8;
  skoNetz3(A, 'finger:' + id + se, F, fern ? 5 : mr, farbe([1.6, 4.2]), Object.assign({}, o, { kiel: 0.02 }));
  if (!fern) {
    skoNetz3(A, 'armschatten:' + id + se, [Q[1], Q[4], Q[8], Q[10], Q[13]], 4, null, { schatten: 1 });
    skoNetz3(A, 'handschatten:' + id + se, [H[0], H[3], H[6], H[9], H[12], H[15]], 5, null, { schatten: 1 });
    skoNetz3(A, 'fingerschatten:' + id + se, [F[0], F[4], F[8]], 4, null, { schatten: 1 });
    // Zähnchen an den Innenkanten beider Finger
    spnDorn3(A, id + ':zahn' + se, (neu) => {
      for (const [T, bone, r, ri] of [[H, KH, [5.4, 6.0, 6.6, 7.2, 7.8, 8.4], 1], [F, KF, [1.3, 1.9, 2.5, 3.1, 3.7, 4.3], -1]]) r.forEach((g, i) => {
        const P1 = T === H ? HP(SKO_HAND3) : HP(SKO_FINGER3), R1 = T === H ? HR(SKO_HAND3) : HR(SKO_FINGER3), [q] = skoRinge3(P1, R1, [g], () => null), aus = skoHandPunkt3(J, sx, 1, 0, ri), d = [aus[0] - sx * J.hand[0], aus[1] - J.hand[1], aus[2] - J.hand[2]], gr = i % 2 ? 0.7 : 1;
        neu([0, 1, 2].map((j) => q.p[j] + d[j] * q.b * 0.75), [d[0], d[1] + 0.1, d[2]], 0.032 * k * gr, 0.0125 * k * gr, [[bone, 1]], 0.7);
      });
    }, C.zahn || mixColor(C.spitze || C.panzD, '#e8d8b8', 0.5), C.zahnTop || '#f4e8cc', { glanz: 0.6 });
  }
  return { H, F, HP, HR, k };
}

// --- Kopf: Augen, Kieferklauen --------------------------------------------------------------------------------------------
function skoKopf3(A, id, J, C, L) {
  const fern = GEO3_LOD < 1, y = J.y;
  if (C.stiel) {
    // Augen auf beweglichen Stielen
    for (const sx of [1, -1]) {
      const bone = sx > 0 ? J.sk.stielL : J.sk.stielR, l = C.stiel, E = J.stiel, p0 = [sx * E[0], E[1] - 0.01, E[2] - 0.005], p1 = [sx * (E[0] + 0.05 * l), E[1] + 0.12 * l, E[2] + 0.05 * l], r = 0.043 * (C.augK || 1);
      bkoZug3(A, id + ':stiel' + sx, [p0, bsAdd3(bsLerp3(p0, p1, 0.5), [sx * 0.008, 0, 0.004]), p1], [0.036, 0.026, 0.034], 5, 8, { col: (v) => (v < 0.75 ? mixColor(C.panz, C.panzTop, v) : C.panzD), gew: () => [[bone, 1]], haut: 0.3, noShadow: true, zu: 1 });
      spnAuge3(A, C.eye, { p: bsAdd3(p1, [sx * 0.008, 0.02, 0.012]), n: [sx * 0.55, 0.45, 0] }, 1, r, bone, { dunkel: C.eyeD, wulst: C.panzD });
    }
  } else {
    // zwei große Mittelaugen auf dem Augenhügel
    for (const sx of [1, -1]) spnAuge3(A, C.eye, { p: [sx * 0.031, y + L.oben(0.385) + 0.024, 0.395], n: [sx * 0.75, 0.75, 0] }, 0.75, 0.0285 * (C.augK || 1), BQ3.head, { dunkel: C.eyeD, wulst: C.panzD });
  }
  // je drei kleine Seitenaugen am Rand der Stirn
  if (!fern && !C.ohneKiefer) for (const sx of [1, -1]) for (const [w, v, r] of [[0.95, 0.052, 0.0135], [1.1, 0.078, 0.012], [1.22, 0.105, 0.0105]]) { const P = L.auf(v, sx * w, 0.007); A(sphere3(1, 7, 5), '#120c0a', { bone: BQ3.head, p: P.p, s: r * 1.15, shine: 0.95, haut: 0, noShadow: true, mat: 'face' }); }
  // Kieferklauen: zwei kurze Scheren unter der Stirn
  if (C.ohneKiefer) return;
  for (const sx of [1, -1]) {
    const g = C.schereTop || C.panzTop, p = (x, h, z) => [sx * x, y + h, z];
    bkoZug3(A, id + ':kiefer' + sx, [p(0.05, 0.0, 0.47), p(0.058, 0.004, 0.545), p(0.056, -0.006, 0.6), p(0.044, -0.022, 0.64)], [0.04, 0.05, 0.038, 0.006], fern ? 8 : 8, fern ? 9 : 9, { col: (v) => (v < 0.55 ? g : mixColor(g, C.spitze || C.panzD, Math.min(1, (v - 0.55) / 0.3))), gew: () => [[BQ3.jaw, 1]], haut: 0.3, shine: 0.5, noShadow: true, zu: 1 });
    if (!fern) bkoZug3(A, id + ':kiefer2' + sx, [p(0.082, -0.01, 0.55), p(0.09, -0.018, 0.6), p(0.07, -0.03, 0.645)], [0.022, 0.019, 0.004], 5, 7, { col: (v) => (v < 0.4 ? g : C.spitze || C.panzD), gew: () => [[BQ3.jaw, 1]], haut: 0, shine: 0.6, noShadow: true, zu: 1 });
  }
}

// --- Der ganze Skorpion ---------------------------------------------------------------------------------------------------
function skoSkorpion3(b, id, C) {
  const A = adder(b, null), J = skoMass3(C), rig = skoGestell3(J, C), L = skoLeib3(J, C), fern = GEO3_LOD < 1;
  bkoHaut3(b, { C: Object.assign({ hautArt: 'haut', hautMass: 2.4, hautKraft: 0.5, hautDunkel: 0.45, hautGlanz: 0.3 }, C), hautStd: 0 });
  skoRumpf3(A, id, J, C, L);
  if (!C.beinR) C.beinR = SKO_BEIN3;
  const beine = BS_SPI_LEGS3.map(([ub, lb, pb, sx, i]) => spnBein3(A, id, i, sx, J, C, [ub, lb, pb]));
  skoSchwanz3(A, id, J, C);
  const scheren = [1, -1].map((sx) => skoSchere3(A, id, sx, J, C));
  skoKopf3(A, id, J, C, L);
  const Q = { b, A, id, C, J, L, beine, scheren, fern };
  if (C.haare && !fern) {
    // einzelne steife Borsten an Beinen, Händen und Schwanz
    spnBeinhaare3(A, id, beine, C);
    spnHaare3(A, id + ':borsten', (neu) => {
      scheren.forEach(({ H }, i) => { for (let e = 0; e < 34 * C.haare; e++) { const z = (q) => bkoZufall3(i * 71 + e * 9 + q), R = H[3 + Math.floor(z(1) * 9)], a = z(2) * SKO_TAU, n = [0, 1, 2].map((q) => R.S[q] * Math.cos(a) + R.H[q] * Math.sin(a)), p = [0, 1, 2].map((q) => R.p[q] + R.S[q] * Math.cos(a) * R.b * 0.96 + R.H[q] * Math.sin(a) * R.h * 0.96); neu(p, n, [0, 1, 2].map((q) => n[q] + R.t[q] * 0.5), 0.045 + 0.05 * z(3), 0.0055, R.G, z(4)); } });
      for (let e = 0; e < 40 * C.haare; e++) { const z = (q) => bkoZufall3(e * 13 + q + 5), i = Math.floor(z(1) * 5), w = SKO_BOGEN3[i], u = skoOben3(w), a = z(2) * SKO_TAU, r = SKO_DICK3[i] * (C.schwanzR || 1), n = [Math.cos(a), u[1] * Math.sin(a), u[2] * Math.sin(a)], p = bsAdd3(bsLerp3(J.S[i], J.S[i + 1], 0.2 + 0.65 * z(3)), n, r * 0.97); neu(p, n, n, 0.04 + 0.05 * z(4), 0.0055, [[SKO_SCHWANZKN3[i], 1]], z(5)); }
    }, C.haar || C.panzD, C.haarTop || C.panzTop);
  }
  if (C.zusatz) for (const f of [].concat(C.zusatz)) f(Q);
  return { rig, J, height: Math.max(J.S[4][1], J.S[5][1]) + 0.09 * (C.schwanzR || 1), noFlair: true, sko: { C } };
}

// --- Bewegung ---------------------------------------------------------------------------------------------------------
// Winkel der Schwanzglieder (wie SKO_BOGEN3): gespannt vor dem Stich, im Stich über den Kopf, tot am Boden
const SKO_SPANN3 = [0.8, 1.34, 1.94, 2.64, 3.46, 4.6], SKO_STICH3 = [1.25, 1.85, 2.4, 2.85, 3.15, 3.35], SKO_TOT3 = [-0.04, -0.02, 0, 0.02, 0.05, 0.1], SKO_TOTS3 = [0.12, 0.22, 0.3, 0.36, 0.36, 0.4];
// Nahkampf. Kanäle: curl Schwanz (−1 gespannt … 1 Stich), splay Scheren auseinander, neckFwd vorstrecken, neckUp heben,
// jaw Finger auf, clawUp/clawS nur die linke Schere
const SKO_HIEB3 = {
  // Stich: der Leib geht zurück, der Schwanz spannt sich, dann schnellt der Stachel über den Kopf
  stich: {
    A: { curl: -1, crouch: 0.35, vor: -0.2, neckUp: 0.3, splay: 0.5, jaw: 0.8, glow: 0.5, rear: 0.06 },
    B: { curl: 1.28, crouch: -0.2, vor: 0.5, rear: -0.34, neckUp: 0.1, splay: 0.55, neckFwd: 0.2, jaw: 0.4 },
    C: { curl: 0.92, vor: 0.36, rear: -0.24, jaw: 0.1 }
  },
  // Zange: beide Scheren weit auf, vorschnellen und zupacken; gleich darauf sticht der Schwanz nach
  zange: {
    A: { splay: 1, jaw: 1, neckFwd: -0.4, neckUp: 0.35, vor: -0.18, crouch: 0.2, rear: 0.12, curl: -0.45 },
    B: { splay: -0.5, jaw: 0.05, neckFwd: 1, neckUp: 0.08, vor: 0.36, rear: -0.05, curl: -0.7 },
    C: { curl: 1, splay: -0.4, neckFwd: 0.8, vor: 0.36, rear: -0.26 }
  },
  // Scherenhieb: die linke Schere holt seitlich aus, schwingt nach innen und schnappt zu
  hieb: {
    A: { clawUp: 1.25, clawS: 0.42, twist: 0.2, vor: -0.14, rear: 0.16, crouch: 0.12, gew: -0.6, curl: -0.35, neckUp: 0.05, neckFwd: 0.1, jaw: 0.25 },
    B: { clawUp: 0.02, clawS: -0.5, twist: -0.22, neckFwd: 0.7, vor: 0.32, rear: -0.08, crouch: 0.12, gew: 0.3, jaw: 0 },
    C: { clawUp: 0, clawS: -0.8, twist: -0.3, neckFwd: 0.4, vor: 0.2 }
  }
};
const SKO_GESTEN3 = [
  [2.8, (T, k, u) => { T.neckUp += 0.55 * k; T.splay += 0.5 * k; T.jaw += (0.4 + 0.4 * Math.sin(u * 26)) * k; }], // drohen, die Finger klappern
  [2.4, (T, k, u, s) => { T.twist += 0.26 * s * k; T.look *= 1 - k; T.curl -= 0.3 * k; }],
  [3.0, (T, k, u) => { T.curl += (0.45 * Math.sin(u * 5.2) - 0.25) * k; T.crouch += 0.2 * k; }], // der Schwanz streckt sich
  [2.6, (T, k, u) => { T.clawS -= 0.8 * k; T.clawUp += 0.12 * k * (1 + Math.sin(u * 22)); T.neckFwd -= 0.6 * k; }], // eine Schere putzen
  [2.0, (T, k) => { T.crouch += 0.7 * k; T.splay += 0.25 * k; }]
];
const _skU = SKO_BOGEN3.map((w) => new THREE.Vector3(0, Math.cos(w), Math.sin(w))), _skX = new THREE.Vector3(1, 0, 0), _skQ = new THREE.Quaternion();
// Nach dem Teil des Vierbeiners (def.anim): der Leib bleibt niedrig und ruhig, der Schwanz führt vom Ansatz zur Spitze (jedes
// Glied folgt dem davor etwas später), die Scheren tasten für sich. Tod: der Leib sackt flach auf den Boden, Schwanz und
// Scheren sinken nach, die Beine zucken
function skoPost3(P, c, e, stage, B, a) {
  if (stage !== 'post') return;
  const S = c.S, t = c.zt, m = a.model, J = m.J, C = m.sko.C, G = spnBeine3(m), def = m.def3 || BOSS3[m.boss3], gw = S.gw || 0, gg = gw * (0.2 + 0.8 * (S.gv || 0)), ruhe = 1 - gw, cyc = S.cyc * SKO_TAU, body = B[BQ3.body], chest = B[BQ3.chest];
  chest.rotation.set(0, 0, 0);
  chest.scale.set(1, 1, 1);
  const u = c.corpse ? c.now - e.start - def.tod.at : -1, k = u <= 0 ? 0 : Math.min(1, u / def.tod.dur), rk = k * k * (3 - 2 * k), wk = 1 - rk, seite = e.flip ? -1 : 1, nach = u - def.tod.dur, hop = Math.min(1, Math.max(0, P.hover) * 5);
  const zuck = c.corpse && u > 0 ? Math.exp(-2.4 * Math.max(0, nach)) * bwStufe(0, 0.1, u) : 0, leb = c.corpse ? Math.exp(-13 * Math.max(0, c.now - e.start)) : 1;
  body.rotation.y += (0.14 * S.lookY + gg * 0.03 * Math.sin(cyc)) * wk;
  body.rotation.z = (0.05 * P.gew + 0.018 * bwWehen(t * 0.6, 3)) * ruhe * wk + gg * 0.02 * Math.sin(cyc + 0.8) - 0.04 * bwKlemm(S.hvW.x, -1.5, 1.5) * gg + 0.1 * seite * rk;
  body.position.y += 0.009 * bwWehen(t * 0.8, 2) * ruhe * wk - gg * (0.012 + 0.01 * S.gRun) * Math.cos(cyc * 2) - (J.y - 0.105) * rk + (nach > 0 ? 0.012 * Math.exp(-7 * nach) * Math.abs(Math.sin(nach * 15)) : 0);
  body.position.x += 0.014 * bwWehen(t * 0.5, 8) * ruhe * wk;
  // Beine
  for (let n = 0; n < 8; n++) {
    const { ub, lb, pb, sx, i, n0 } = G[n], v = i === 0 ? 1 : 0, fr = Math.min(1, Math.max(0, P.legsUp)) * v;
    let hu = 0.4 * P.legsUp * v, hm = 0.35 * P.legsUp * v, se = -0.12 * sx * fr;
    if (hop > 0) { hu += (i < 2 ? 0.1 : -0.35) * hop; hm += 0.45 * hop; se += (i > 1 ? sx * 0.2 : -sx * 0.1) * hop; }
    _spFest[n] = (1 - hop) * (1 - 0.9 * fr);
    _spAus[n] = 1 + 0.14 * rk;
    // ab und zu setzt ein Bein neu auf; nach dem Tod zucken einzelne nach
    _spHeb[n] = 0.1 * leb * ruhe * bwStufe(0.74, 0.98, bwWehen(t * 0.8, 20 + n * 7)) + (c.corpse ? zuck * (n % 3 ? 0.05 : 0.12) * Math.max(0, Math.sin(u * (21 + n * 1.7) + n * 2)) : 0);
    B[ub].quaternion.setFromAxisAngle(_b3Y, se).multiply(_spQ.setFromAxisAngle(n0, hu));
    B[lb].quaternion.setFromAxisAngle(n0, hm);
    B[pb].quaternion.set(0, 0, 0, 1);
  }
  spnStand3(a, B, S, gw);
  _spAus.fill(1);
  // Schwanz
  const hi = Math.max(0, P.curl), wach = Math.min(1, Math.max(0, P.ears)), sp = (Math.max(0, -P.curl) + 0.24 * wach + 0.45 * Math.max(0, P.glow)) * (1 - Math.min(1, hi)), V = S.skV = (S.skV || 0) + (bwKlemm(S.V.curl || 0, -15, 15) - (S.skV || 0)) * (1 - Math.exp(-c.dt * 24));
  // Ist sie wachsam, pendelt der Schwanz schneller. Der Takt zählt mit (Zeit mal Tempo spränge, sobald sich das Tempo ändert)
  S.skT = (S.skT == null ? t * 0.62 : S.skT) + c.dt * (0.62 + 0.5 * wach);
  S.skU = (S.skU == null ? t * 0.5 : S.skU) + c.dt * (0.5 + 0.4 * wach);
  let v0 = 0, r0 = 0;
  for (let n = 0; n < 6; n++) {
    const R = SKO_BOGEN3[n], q = n + 1;
    let w = R + (SKO_SPANN3[n] - R) * sp + (SKO_STICH3[n] - R) * hi;
    w += (0.05 + 0.016 * n) * bwWehen(S.skT - n * 0.3, 44) * ruhe + gg * (0.05 + 0.018 * n) * Math.cos(cyc * 2 - 0.55 * q) - 0.3 * S.lehn.x - 0.009 * n * V + 0.02 * c.atem;
    if (rk > 0) w += (SKO_TOT3[n] - w) * rk + 0.16 * zuck * Math.sin(u * 17 - n * 0.6) * (n / 5) * wk;
    const quer = ((0.055 + 0.02 * n) * bwWehen(S.skU - n * 0.27, 31) * ruhe + gg * (0.085 + 0.024 * n) * Math.sin(cyc - 0.7 * q) - 0.05 * S.sw[Math.min(2, n >> 1)].x + 0.03 * wach * Math.sin(t * 10.5) * (n > 3 ? 1 : 0) * Math.max(0, bwWehen(t * 0.9, 52)) + 0.09 * S.lookY * hi - 0.1 * P.twist) * wk + seite * SKO_TOTS3[n] * rk;
    B[SKO_SCHWANZKN3[n]].quaternion.setFromAxisAngle(_skX, w - v0 - R + r0).multiply(_skQ.setFromAxisAngle(_skU[n], quer));
    v0 = w;
    r0 = R;
  }
  // Giftblase pumpt vor dem Stich
  const pu = 1 + Math.max(0, P.glow) * (0.07 + 0.05 * Math.sin(c.t * 19)) * wk;
  B[SKO_KN3.blase].scale.set(pu, pu, 1);
  // Kopf sitzt fest; Kieferklauen mahlen
  B[BQ3.neck].rotation.set(0, 0, 0);
  B[BQ3.head].rotation.set(0, 0, 0);
  B[BQ3.jaw].rotation.set(0.07 * Math.sin(t * 5.5) * Math.max(0, bwWehen(t * 0.6, 40)) * wk - 0.16 * Math.max(0, P.jaw), 0, 0);
  skoArme3(P, c, B, m, { t, ruhe, gg, cyc, wk, rk, zuck, u });
  if (C.stiel) skoStiele3(P, c, e, B, J.sk, t, wk);
  if (def.nachSko) def.nachSko(P, c, e, B, a, { k, rk, u, gg, ruhe, cyc });
}
// Scheren: Schulter, Ellbogen, Hand und Finger; jede tastet für sich
function skoArme3(P, c, B, m, o) {
  const { t, ruhe, gg, cyc, wk, rk } = o, sk = m.J.sk, ACH = m.skoAchse || (m.skoAchse = [skoFingerachse3(m.J, 1), skoFingerachse3(m.J, -1)]), hk = m.J.hebK || 1;
  for (const sx of [1, -1]) {
    const li = sx > 0, i = li ? 0 : 1, frei = ruhe * wk, KO = li ? BQ3.earL : BQ3.earR, KU = li ? sk.unterL : sk.unterR, KH = li ? sk.handL : sk.handR, KF = li ? sk.fingerL : sk.fingerR;
    const up = ((li ? 1.05 * P.clawUp : 0.2 * P.clawUp) + 0.85 * P.neckUp + 0.13 * bwWehen(t * 0.55, 60 + i * 9) * ruhe + gg * 0.22 * Math.sin(cyc + i * Math.PI)) * wk + (o.tot == null ? -0.1 : o.tot) * rk + (o.heb ? o.heb[i] : 0);
    const aus = (P.splay + (li ? P.clawS : -0.12 * P.clawS) + 0.12 * bwWehen(t * 0.45, 70 + i * 9) * ruhe + 0.12 * gg * Math.sin(cyc + 1 + i * Math.PI)) * wk + 0.3 * rk;
    const vor = (P.neckFwd + 0.16 * bwWehen(t * 0.6, 80 + i * 9) * ruhe - 0.2 * gg) * wk - 0.1 * rk;
    B[KO].rotation.set(-0.42 * hk * up, sx * (0.52 * aus - 0.42 * vor), sx * 0.2 * hk * up);
    B[KU].rotation.set(-0.3 * hk * up, sx * (0.38 * aus + 0.34 * vor), 0);
    B[KH].rotation.set(0.16 * up + 0.05 * bwWehen(t * 0.7, 90 + i * 5) * frei, sx * (0.12 * aus + 0.1 * vor + 0.06 * bwWehen(t * 0.8, 95 + i * 5) * frei), sx * (0.22 * up - 0.25 * Math.max(0, aus)));
    // Finger: öffnen sich langsam und schließen schnell, nicht beide zugleich
    const ruf = Math.pow(Math.max(0, bwWehen(t * 0.7, 100 + i * 13)), 2) * 0.5 * frei, auf = Math.max(0, Math.min(1.1, Math.max(P.jaw, li ? 0.95 * P.clawUp : 0) + ruf)) * wk + rk * 0.34 + 0.25 * o.zuck * Math.max(0, Math.sin(o.u * 23 + i * 2));
    B[KF].quaternion.setFromAxisAngle(ACH[i], 0.05 + 0.62 * auf);
  }
}
// Augenstiele: jeder schaut für sich umher, bei Treffern klappen sie weg
function skoStiele3(P, c, e, B, sk, t, wk) {
  const wz = Math.min(1, 3 * (c.corpse ? 0 : e.hitFlash || 0)) + (1 - wk) * 0.8 + 0.5 * Math.max(0, c.hit), weg = c.S.stW = (c.S.stW || 0) + (wz - (c.S.stW || 0)) * (1 - Math.exp(-c.dt * 26));
  for (const sx of [1, -1]) B[sx > 0 ? sk.stielL : sk.stielR].rotation.set(-0.75 * weg + 0.24 * bwWehen(t * 0.7, 110 + sx * 4) * wk + 0.2 * c.S.lookX, 0, sx * (0.1 * bwWehen(t * 0.8, 120 + sx * 4) * wk - 0.35 * weg) - 0.25 * c.S.lookY * wk);
}

// --- Krabben --------------------------------------------------------------------------------------------------------------
// Körper nach echten Krabben: breiter, flacher Panzer mit gezahntem Rand, Furchen und Buckeln, Augen auf Stielen, vier Paar
// Laufbeine zur Seite, zwei ungleiche Scheren (links die dicke zum Knacken, rechts die schlanke zum Schneiden), der
// bewegliche Finger liegt oben. Sie laufen seitwärts, drohen mit erhobenen Scheren und fallen im Tod auf den Rücken.
const KRB_PAAR3 = [[1.08, 0.86, 0.17, 0.42, 0.13], [1.42, 0.98, 0.2, 0.47, 0.0], [1.8, 0.96, 0.2, 0.46, -0.13], [2.22, 0.8, 0.16, 0.37, -0.25]];
const KRB_SK3 = { unterL: 35, unterR: 36, handL: 37, handR: 38, fingerL: 39, fingerR: 40, stielL: 41, stielR: 42 };
const KRB_BEIN3 = [0.05, 0.066, 0.058, 0.078, 0.05, 0.056, 0.038, 0.047, 0.029, 0.034, 0.02, 0.004];
// Rand des Panzers von vorn (Mitte) über die linke Seite nach hinten: [x, z]
const KRB_RAND3 = [[0, 0.335], [0.1, 0.35], [0.2, 0.345], [0.32, 0.33], [0.44, 0.28], [0.54, 0.19], [0.59, 0.07], [0.575, -0.06], [0.505, -0.19], [0.4, -0.3], [0.28, -0.37], [0.14, -0.395], [0, -0.4]];
function krbMass3(C) {
  const y = C.hoch || 0.37, L = C.bein || 1, B = C.breit || 1;
  const beine = KRB_PAAR3.map(([w, r, k, hx, hz]) => { const s = Math.sin(w) * r * L, c = Math.cos(w) * r * L, at = (q, h) => [hx * B + s * q, h, hz + c * q]; return [[hx * B, y - 0.06, hz], at(0.4, y + k * (C.knie || 1)), at(0.77, 0.19), at(1, 0.02)]; });
  return {
    body: [0, y, 0], chest: [0, y, 0.1], neck: [0, y, 0.2], head: [0, y, 0.25], jaw: [0, y - 0.07, 0.32], tail: [[0, y - 0.04, -0.36], [0, y - 0.05, -0.4], [0, y - 0.06, -0.44]],
    fl: beine[0], l2: beine[1], l3: beine[2], bl: beine[3], ear: [0.32 * B, y - 0.05, 0.25], beine, y, ell: [0.57 * B, y + 0.03, 0.4], hand: [0.6 * B, y + 0.03, 0.6], handW: -0.62, rolle: 0.95, hebK: 1.75, sk: KRB_SK3, stiel: [0.115, y + 0.09, 0.3]
  };
}
function krbGestell3(J, C) {
  const rig = bsSpiderRig3(J), k = (sx) => (C.hand || 1) * (sx > 0 ? C.scherL || 1 : C.scherR || 1);
  for (const sx of [1, -1]) rig.push({ pos: [sx * J.ell[0], J.ell[1], J.ell[2]], parent: sx > 0 ? BQ3.earL : BQ3.earR });
  for (const sx of [1, -1]) rig.push({ pos: [sx * J.hand[0], J.hand[1], J.hand[2]], parent: sx > 0 ? KRB_SK3.unterL : KRB_SK3.unterR });
  for (const sx of [1, -1]) rig.push({ pos: skoHandPunkt3(J, sx, k(sx), SKO_GELENK3[0], SKO_GELENK3[1]), parent: sx > 0 ? KRB_SK3.handL : KRB_SK3.handR });
  for (const sx of [1, -1]) rig.push({ pos: [sx * J.stiel[0], J.stiel[1], J.stiel[2]], parent: BQ3.head });
  J.ruecken = krbOben3(0, 0, 0)[0] + 0.012;
  return rig;
}
let _krbKurve = null;
function krbRand3(u) {
  if (!_krbKurve) _krbKurve = new THREE.CatmullRomCurve3([...KRB_RAND3, ...KRB_RAND3.slice(1, -1).reverse().map(([x, z]) => [-x, z])].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const p = _krbKurve.getPoint(((u % 1) + 1) % 1);
  return [p.x, p.z];
}
// Oberseite über der Mitte y: Kuppel, Buckel (Magen, Herz, Kiemen), Furchen dazwischen; dazu, wie tief die Furche ist
function krbOben3(x, z, rho) {
  const g = mkrGlocke3, q = Math.abs(x);
  const f = Math.max(g((z - 0.015 - 0.5 * Math.pow(q, 1.6)) / 0.028) * hautStufe3(0.03, 0.1, q) * hautStufe3(0.47, 0.36, q), g((q - 0.13 - 0.12 * (z + 0.15) * (z + 0.15)) / 0.022) * hautStufe3(-0.33, -0.27, z) * hautStufe3(0.03, -0.03, z), 0.7 * g(x / 0.016) * hautStufe3(0.12, 0.2, z) * hautStufe3(0.31, 0.24, z));
  const h = 0.024 + 0.205 * Math.pow(Math.max(0, 1 - Math.pow(rho, 2.4)), 0.72) + 0.02 * Math.exp(-(x * x) / 0.026 - Math.pow(z - 0.14, 2) / 0.012) + 0.016 * Math.exp(-(x * x) / 0.012 - Math.pow(z + 0.17, 2) / 0.012) + 0.022 * Math.exp(-Math.pow(q - 0.33, 2) / 0.02 - Math.pow(z + 0.03, 2) / 0.022) * hautStufe3(1, 0.85, rho);
  return [h - 0.02 * f, f];
}
function krbLeib3(J, C) {
  const B = C.breit || 1;
  // v 0 vorn … 1 hinten, w −1 … 1 quer (Bogenmaß wie beim Skorpion: Winkel vom Rücken)
  const L = {
    ort: (v, w) => { const z = 0.33 - 0.7 * v, x = 0.56 * Math.sin(w), rho = L.rho(x, z); return [x * B, J.y + krbOben3(x, z, Math.min(1, rho))[0], z]; },
    rho: (x, z) => { const a = Math.atan2(x, z); let lo = 0, hi = 0.5; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, p = krbRand3(a >= 0 ? m : 1 - m); if (Math.abs(Math.atan2(p[0], p[1])) < Math.abs(a)) lo = m; else hi = m; } const p = krbRand3(a >= 0 ? lo : 1 - lo); return Math.hypot(x, z) / Math.hypot(p[0], p[1]); },
    auf: (v, w, ab = 0) => { const e = 0.015, a = L.ort(v, w), p = L.ort(v + e, w), q = L.ort(v - e, w), r = L.ort(v, w + e), s = L.ort(v, w - e), n = new THREE.Vector3(r[0] - s[0], r[1] - s[1], r[2] - s[2]).cross(new THREE.Vector3(p[0] - q[0], p[1] - q[1], p[2] - q[2])).normalize(); if (n.y < 0) n.negate(); return { p: [a[0] + n.x * ab, a[1] + n.y * ab, a[2] + n.z * ab], n: [n.x, n.y, n.z] }; },
    knochen: () => BQ3.body, gew: () => [[BQ3.body, 1]]
  };
  return L;
}
const KRB_RINGE3 = [[1, 0.09], [1, 0.22], [1, 0.34], [1, 0.46], [1, 0.57], [1, 0.68], [1, 0.78], [1, 0.87], [1, 0.94], [1, 0.98], [1, 1], [-1, 0.98], [-1, 0.86], [-1, 0.6], [-1, 0.25]], KRB_RINGE_F3 = [[1, 0.2], [1, 0.52], [1, 0.8], [1, 1], [-1, 0.9], [-1, 0.4]];
function krbPanzer3(A, id, J, C) {
  const fern = GEO3_LOD < 1, B = C.breit || 1, R = fern ? KRB_RINGE_F3 : KRB_RINGE3, n = R.length - 1, m = fern ? 16 : 44, grund = new THREE.Color(C.panz), hell = new THREE.Color(C.panzTop), dunkel = new THREE.Color(C.panzD), rand = new THREE.Color(C.rand), bauch = new THREE.Color(C.bauch), fleck = new THREE.Color(C.fleck || C.panzTop);
  const punkt = (v, k) => {
    const [ob, rho] = R[Math.round(v * n)], [rx, rz] = krbRand3(k), x = rx * rho, z = rz * rho - 0.02 * (1 - rho);
    return ob > 0 ? [x * B, J.y + krbOben3(x, z, rho)[0], z] : [x * B, J.y + 0.012 - 0.17 * Math.pow(Math.max(0, 1 - Math.pow(rho, 2.6)), 0.6), z];
  };
  A(mkrRinge3('krb:panzer:' + id, n, m, punkt, (c, v, k) => {
    const [ob, rho] = R[Math.round(v * n)], p = punkt(v, k), x = p[0] / B, z = p[2], r = gdrRausch3(x * 7 + 2, 1.3, z * 7 + 5), q = gdrRausch3(x * 17 + 8, 4.1, z * 17);
    if (ob < 0) { c.copy(bauch).lerp(grund, 0.7 * hautStufe3(0.72, 0.98, rho)).multiplyScalar(0.72 + 0.2 * rho); return; }
    c.copy(grund).lerp(hell, 0.75 * hautStufe3(0.95, 0.2, rho) * (0.4 + 0.6 * r)).lerp(fleck, 0.65 * hautStufe3(0.6, 0.74, q)).lerp(dunkel, 0.35 * hautStufe3(0.42, 0.24, r)).lerp(dunkel, 0.8 * krbOben3(x, z, rho)[1]).lerp(rand, 0.7 * hautStufe3(0.9, 1, rho));
  }, () => [[BQ3.body, 1]], (v) => (R[Math.round(v * n)][0] > 0 ? 0.75 : 0.2), C.glanz || 0.5), null, { ao: 0, noShadow: true });
  if (!fern) A(mkrRinge3('krb:schatten', 3, 12, (v, k) => { const p = krbRand3(k), q = [0.5, 1, 1, 0.5][Math.round(v * 3)]; return [p[0] * q * B, J.y + [0.2, 0.02, -0.02, -0.12][Math.round(v * 3)], p[1] * q]; }, (c) => c.set('#000000'), () => [[BQ3.body, 1]], () => 0, 0), '#000000', { mat: 'shadow', ao: 0 });
  // Zähne am Rand: vorn zwischen den Augen klein, an den Seiten groß
  spnDorn3(A, 'krb:rand' + id, (neu) => {
    for (const sx of [1, -1]) for (const [u, l, r] of fern ? [[0.13, 0.1, 0.045], [0.19, 0.13, 0.05], [0.245, 0.12, 0.05]] : [[0.012, 0.035, 0.026], [0.034, 0.04, 0.026], [0.095, 0.06, 0.03], [0.122, 0.08, 0.034], [0.15, 0.1, 0.038], [0.18, 0.115, 0.042], [0.212, 0.13, 0.044], [0.246, 0.15, 0.046]]) { const p = krbRand3(sx > 0 ? u : 1 - u), q = krbRand3(sx > 0 ? u + 0.01 : 1 - u - 0.01), d = [(q[1] - p[1]) * -sx, 0, (q[0] - p[0]) * sx], le = Math.hypot(d[0], d[2]); neu([p[0] * B * 0.985, J.y + 0.03, p[1] * 0.985], [d[0] / le, 0.22, d[2] / le + 0.35], l * (C.zack || 1), r * (C.zack || 1), [[BQ3.body, 1]], 0.7); }
  }, C.rand, C.zackTop || '#fff0dc', { glanz: 0.5 });
}
// Mundfeld: zwei Paar Kieferplatten, kurze Fühler
function krbMund3(A, id, J, C) {
  const fern = GEO3_LOD < 1, y = J.y;
  for (const sx of [1, -1]) {
    bkoZug3(A, id + ':mund' + sx, [[sx * 0.05, y - 0.13, 0.27], [sx * 0.062, y - 0.075, 0.325], [sx * 0.05, y - 0.01, 0.345]], [0.03, 0.05, 0.028], fern ? 4 : 6, fern ? 5 : 8, { col: (v) => mixColor(C.bauch, C.panz, 0.2 + 0.6 * v), gew: () => [[BQ3.jaw, 1]], platt: 0.55, haut: 0.3, shine: 0.4, noShadow: true, zu: 1 });
    if (!fern) for (const [x, w, l] of [[0.05, 0.25, 0.2], [0.16, 0.8, 0.3]]) bkoZug3(A, id + ':fuehler' + sx + x, [[sx * x, y + 0.03, 0.34], [sx * (x + 0.05 * w), y + 0.07 + 0.1 * l, 0.36 + 0.4 * l], [sx * (x + 0.6 * w * l), y + 0.05 + 0.3 * l, 0.36 + 0.9 * l]], [0.011, 0.008, 0.002], 5, 4, { col: () => C.panzD, gew: () => [[BQ3.head, 1]], haut: 0, noShadow: true, mat: 'face', zu: 1 });
  }
}
function krbKrabbe3(b, id, C) {
  const A = adder(b, null), J = krbMass3(C), rig = krbGestell3(J, C), L = krbLeib3(J, C), fern = GEO3_LOD < 1;
  bkoHaut3(b, { C: Object.assign({ hautArt: 'fels', hautMass: 2.6, hautKraft: 0.4, hautDunkel: 0.4, hautGlanz: 0.3 }, C), hautStd: 0 });
  if (!C.beinR) C.beinR = KRB_BEIN3;
  if (!C.beinPlatt) C.beinPlatt = 0.6;
  krbPanzer3(A, id, J, C);
  const beine = BS_SPI_LEGS3.map(([ub, lb, pb, sx, i]) => spnBein3(A, id, i, sx, J, C, [ub, lb, pb]));
  const scheren = [1, -1].map((sx) => skoSchere3(A, id, sx, J, C));
  krbMund3(A, id, J, C);
  skoKopf3(A, id, J, Object.assign({ ohneKiefer: 1 }, C), L);
  const Q = { b, A, id, C, J, L, beine, scheren, fern };
  if (C.zusatz) for (const f of [].concat(C.zusatz)) f(Q);
  return { rig, J, height: J.stiel[1] + 0.12 * (C.stiel || 1) + 0.06, noFlair: true, sko: { C } };
}
// Tod der Krabbe: kippt auf den Rücken und schaukelt auf dem runden Panzer aus
const KRB_TOD3 = { at: 0.2, dur: 0.6 };
function krbPost3(P, c, e, stage, B, a) {
  if (stage !== 'post') return;
  const S = c.S, t = c.zt, m = a.model, J = m.J, C = m.sko.C, G = spnBeine3(m), def = m.def3 || BOSS3[m.boss3], gw = S.gw || 0, gg = gw * (0.2 + 0.8 * (S.gv || 0)), ruhe = 1 - gw, cyc = S.cyc * SKO_TAU, body = B[BQ3.body], chest = B[BQ3.chest];
  chest.rotation.set(0, 0, 0);
  chest.scale.set(1, 1, 1);
  const u = c.corpse ? c.now - e.start - def.tod.at : -1, k = u <= 0 ? 0 : Math.min(1, u / def.tod.dur), rk = bwStufe(0.12, 1, k), wk = 1 - rk, seite = e.flip ? -1 : 1, nach = u - def.tod.dur, hop = Math.min(1, Math.max(0, P.hover) * 5);
  const zuck = c.corpse && u > 0 ? Math.exp(-1.9 * Math.max(0, nach)) * bwStufe(0, 0.1, u) : 0, leb = c.corpse ? Math.exp(-13 * Math.max(0, c.now - e.start)) : 1;
  // seitwärts laufen: der Panzer stellt sich quer zum Weg; vor dem Angriff dreht er sich wieder nach vorn
  if (!S.quer) { S.quer = bwWert(0); S.querS = Math.random() < 0.5 ? 1 : -1; }
  if (Math.abs(S.quer.x) < 0.06 && gw < 0.1 && !c.moving) S.querS = bwWehen(t * 0.9, 77) > 0 ? 1 : -1;
  if (c.dt > 0) bwZieh(S.quer, c.moving && !c.cast && !c.stagger && S.gv > 0.25 && c.wind <= 0 && c.hit <= 0 ? 1.2 * S.querS : 0, bwFeder(6.4, 0.95).takt(c.dt));
  const psi = S.quer.x * wk;
  B[0].rotation.y = psi;
  _spRicht[0] = -Math.sin(psi);
  _spRicht[1] = Math.cos(psi);
  body.rotation.y += (0.1 * S.lookY * (1 - Math.min(1, Math.abs(psi))) + gg * 0.03 * Math.sin(cyc)) * wk;
  body.rotation.z = ((0.05 * P.gew + 0.02 * bwWehen(t * 0.6, 3)) * ruhe + gg * 0.035 * Math.sin(cyc + 0.8) + 0.07 * gg * Math.sin(psi)) * wk;
  body.position.y += (0.012 * bwWehen(t * 0.8, 2) * ruhe + 0.015 * gg * Math.cos(cyc * 2)) * wk;
  body.position.x += 0.02 * bwWehen(t * 0.5, 8) * ruhe * wk;
  if (k > 0) {
    const wieg = nach > 0 ? Math.exp(-2.6 * nach) * Math.sin(nach * 8.5) : 0;
    body.rotation.x += (0.1 + 0.07 * wieg - body.rotation.x) * rk;
    body.rotation.y *= wk;
    body.rotation.z += (seite * (3.02 + 0.2 * wieg) - body.rotation.z) * rk;
    body.position.y += (J.ruecken - body.position.y) * rk + 0.34 * Math.sin(Math.PI * k);
    body.position.x -= 0.3 * seite * rk;
  }
  for (let n = 0; n < 8; n++) {
    const { ub, lb, pb, sx, i, n0 } = G[n], v = i === 0 ? 1 : 0, fr = Math.min(1, Math.max(0, P.legsUp)) * v;
    let hu = 0.4 * P.legsUp * v, hm = 0.3 * P.legsUp * v, hp = 0, se = 0, f = (1 - hop) * (1 - 0.9 * fr);
    if (hop > 0) { hu -= 0.25 * hop; hm += 0.45 * hop; }
    if (c.corpse) {
      const q = bwStufe(0.15, sx === -seite ? 0.6 : 0.9, k - 0.03 * ((n * 5) % 4)), z = zuck * Math.sin(u * (15 + n) + n * 2) * (n % 3 ? 0.18 : 0.34);
      hu += (-0.72 - 0.1 * ((n * 3) % 4) - hu) * q + z;
      hm += (-0.42 - hm) * q + z;
      hp += (-0.7 + 0.14 * ((n * 7) % 3) - hp) * q + 0.7 * z;
      f *= 1 - bwStufe(0.16, 0.5, k);
    }
    _spFest[n] = Math.max(0, f);
    _spAus[n] = 1 - 0.3 * bwStufe(0, 0.4, k);
    _spHeb[n] = 0.1 * leb * ruhe * bwStufe(0.72, 0.98, bwWehen(t * 0.8, 20 + n * 7));
    B[ub].quaternion.setFromAxisAngle(_b3Y, se).multiply(_spQ.setFromAxisAngle(n0, hu));
    B[lb].quaternion.setFromAxisAngle(n0, hm);
    B[pb].quaternion.setFromAxisAngle(n0, hp);
  }
  if (k > 0 && k < 1) body.position.y += Math.min(0.3, spnHoch3(a, B)) * (1 - bwStufe(0.8, 1, k));
  // die Drehung des Panzers gehört zum Tritt (sonst rutschen die Füße)
  const d0 = S.gDr;
  if (S.gFr > 0.3) S.gDr += bwKlemm((S.quer.v * S.gDuty) / S.gFr, -0.7, 0.7) * bwStufe(0.3, 1.3, S.gFr);
  spnStand3(a, B, S, gw);
  S.gDr = d0;
  _spAus.fill(1);
  _spRicht[0] = 0;
  _spRicht[1] = 1;
  for (const n of [BQ3.t1, BQ3.t2, BQ3.t3, BQ3.neck, BQ3.head]) B[n].rotation.set(0, 0, 0);
  // Mundwerkzeuge gehen auf und ab; in Ruhe pickt eine Schere abwechselnd Futter auf und führt es zum Mund
  B[BQ3.jaw].rotation.set(0.12 * Math.sin(t * 6) * (0.4 + 0.6 * Math.max(0, bwWehen(t * 0.5, 41))) * wk, 0, 0);
  const pz = c.foe || c.corpse ? 0 : ruhe * bwStufe(0.1, 0.6, bwWehen(t * 0.35, 33)), pick = S.pick = (S.pick || 0) + (pz - (S.pick || 0)) * (1 - Math.exp(-c.dt * 9)), ph = t * 1.5;
  skoArme3(P, c, B, m, { t, ruhe, gg: gg * 0.6, cyc, wk, rk, zuck, u, tot: -0.42, heb: [0.34 * pick * Math.sin(ph) - 0.1 * pick, 0.34 * pick * Math.sin(ph + Math.PI) - 0.1 * pick] });
  if (C.stiel) skoStiele3(P, c, e, B, J.sk, t, wk);
}
const KRB_HIEB3 = {
  // Knacken: die dicke Schere hebt sich weit geöffnet über den Panzer, schlägt nach vorn herab und schließt sich
  knack: {
    A: { clawUp: 1.15, clawS: 0.55, rear: 0.22, twist: 0.26, vor: -0.14, crouch: 0.1, gew: -0.6, jaw: 0.3 },
    B: { clawUp: -0.1, clawS: -0.3, rear: -0.1, twist: -0.24, neckFwd: 0.7, vor: 0.36, crouch: 0.2, gew: 0.3, jaw: 0 },
    C: { clawUp: 0.05, clawS: -0.4, twist: -0.26, vor: 0.24 }
  },
  zange: {
    A: { splay: 1, jaw: 1, neckUp: 0.55, neckFwd: -0.4, vor: -0.16, rear: 0.24, crouch: 0.15 },
    B: { splay: -0.18, jaw: 0, neckUp: 0, neckFwd: 0.95, vor: 0.4, rear: -0.08 },
    C: { splay: -0.1, neckFwd: 0.7, vor: 0.26 }
  },
  // Rempler: duckt sich hinter die Scheren und stößt mit dem ganzen Panzer
  ramme: {
    A: { crouch: 0.7, vor: -0.3, splay: -0.12, neckFwd: 0.1, jaw: 0.1, rear: -0.08 },
    B: { crouch: -0.1, vor: 0.7, splay: 0.1, neckFwd: 0.7, neckUp: 0.35, rear: 0.12, jaw: 0.6 },
    C: { vor: 0.5, neckUp: 0.2, jaw: 0.1 }
  }
};
const KRB_GESTEN3 = [
  [2.6, (T, k, u) => { T.neckUp += 0.75 * k; T.splay += 0.6 * k; T.rear += 0.22 * k; T.jaw += (0.4 + 0.4 * Math.sin(u * 24)) * k; }], // drohen: beide Scheren hoch
  [2.4, (T, k, u) => { T.clawUp += 0.7 * k * (0.5 + 0.5 * Math.sin(u * 13)); T.clawS += 0.4 * k; }], // mit der dicken Schere winken
  [2.2, (T, k, u, s) => { T.twist += 0.3 * s * k; T.look *= 1 - k; T.crouch += 0.2 * k; }],
  [2.4, (T, k) => { T.crouch += 0.9 * k; T.splay -= 0.3 * k; T.neckFwd -= 0.4 * k; }] // macht sich klein
];
function krbPunkte3(C) {
  const J = krbMass3(C), h = skoHandPunkt3(J, 1, (C.hand || 1) * (C.scherL || 1), 0.5, 0.02);
  return {
    mouth: [BQ3.head, [0, J.y - 0.06, 0.38]], emit: [BQ3.head, [0, J.y + 0.02, 0.4]], core: [BQ3.body, [0, J.y + 0.12, 0]], back: [BQ3.body, [0, J.y + 0.24, -0.1]],
    weapon: [KRB_SK3.handL, h], sky: [BQ3.body, [0, J.y + 0.3, 0]], tail: [BQ3.body, [0, J.y, -0.4]], crown: [BQ3.body, [0, J.y + 0.3, 0.1]]
  };
}

// --- Schmuck ------------------------------------------------------------------------------------------------------------
// Leuchtpunkt auf dem Panzer
function skoLicht3(A, P, r, bone, col) {
  pointAt3(A, lathe3('krk:fleck', [[1, 0], [0.92, 0.22], [0.6, 0.38], [0.02, 0.44]], 12), col, P.p, P.n, { bone, s: GEO3_LOD < 1 ? r * 1.2 : r, mat: 'glow', noShadow: true, haut: 0 });
}
// Punkt auf der Hand einer Schere: g Stelle (0 Handgelenk … 9 Fingerspitze), a Winkel um die Hand (0 = außen, π/2 = oben)
function skoHandAuf3(H, sx, g, a, ab = 0) {
  const R = H.reduce((x, r) => (Math.abs(r.g - g) < Math.abs(x.g - g) ? r : x), H[0]), c = -sx * Math.cos(a), s = Math.sin(a), n = [0, 1, 2].map((i) => (R.S[i] * c) / R.b + (R.H[i] * s) / R.h), l = Math.hypot(...n);
  return { p: [0, 1, 2].map((i) => R.p[i] + R.S[i] * c * R.b + R.H[i] * s * R.h + (n[i] / l) * ab), n: n.map((x) => x / l) };
}
// Dornen: Reihen auf den Hinterkanten der Rückenplatten und Paare auf den Schwanzgliedern
function skoDornen3(Q, col, hell, o) {
  const { A, L, J, C } = Q, l = o.l || 1;
  spnDorn3(A, Q.id + ':dorn', (neu) => {
    SKO_KANTEN3.forEach((z, i) => { if (Q.fern && i % 2) return; const v = (0.54 - z) / 1.12; for (const w of o.quer || [-0.95, 0.95]) { const P = L.auf(v, w, -0.012); neu(P.p, [P.n[0] * 1.1, P.n[1], P.n[2] - 0.7], (0.1 - 0.02 * Math.abs(i - 3) * 0.6) * l, 0.021 * l, L.gew(0, 0, z), 0.8); } });
    for (let i = Q.fern ? 2 : 0; i < 5; i++) { const w = SKO_BOGEN3[i], u = skoOben3(w), h = skoHin3(w), r = SKO_DICK3[i] * (C.schwanzR || 1); for (const sx of [1, -1]) neu([0, 1, 2].map((q) => J.S[i][q] + (J.S[i + 1][q] - J.S[i][q]) * 0.86 + r * 0.8 * ((q ? 0 : sx * 0.75) + u[q] * 0.66)), [sx * 0.7, u[1] * 0.8 + h[1] * 0.45, u[2] * 0.8 + h[2] * 0.45], 0.11 * l * (o.schwanz || 1), 0.022 * l, [[SKO_SCHWANZKN3[i], 1]], 0.8); }
  }, col, hell);
}
// Bewuchs des Riffs: Seepocken, Muscheln und Korallen; Listen [v, w, Größe] auf dem Rumpf, [Seite, g, a, Größe] auf den Händen
function skoRiff3(Q, o) {
  const { A, L, C, fern, scheren } = Q, po = o.pocken.map(([v, w, r]) => [L.auf(v, w, -0.004), r, L.knochen(v)]);
  for (const [i, g, a, r] of o.handpocken || []) po.push([skoHandAuf3(scheren[i].H, i ? -1 : 1, g, a, -0.004), r, i ? SKO_KN3.handR : SKO_KN3.handL]);
  spnPocken3(A, fern ? po.filter((x, i) => i % 3 === 0) : po, C);
  (o.muscheln || []).forEach(([v, w, s], i) => { const P = L.auf(v, w, 0); gmoMuschel3(A, P.p, P.n, s, C, L.knochen(v), i + 1); });
  (o.korallen || []).forEach(([v, w, s, hinten = 0, auf = 0], i) => { const P = L.auf(v, w, -0.02); spnKoralle3(A, Q.id, { p: P.p, n: [P.n[0], P.n[1] + auf, P.n[2] - hinten] }, s, C, L.knochen(v), i); });
}

// --- Anmeldung ----------------------------------------------------------------------------------------------------------
function skoPunkte3(C) {
  const J = skoMass3(C), P = skoStachelweg3(J, C), h = skoHandPunkt3(J, 1, (C.hand || 1) * (C.scherL || 1), 0.5, 0.02);
  return {
    mouth: [BQ3.head, [0, J.y - 0.02, 0.62]], emit: [BQ3.head, [0, J.y + 0.08, 0.6]], core: [BQ3.body, [0, J.y + 0.1, 0]], back: [BQ3.body, [0, J.y + 0.16, -0.25]],
    weapon: [SKO_KN3.handL, h], sky: [SKO_KN3.s5, J.S[4]], tail: [SKO_KN3.blase, P[5]], crown: [BQ3.chest, [0, J.y + 0.25, 0.35]]
  };
}
const SKO_TOD3 = { at: 0.22, dur: 0.5 };
const SKO_DEF3 = { kind: 'quad', spider: true, beinL: 0.62, hieb: SKO_HIEB3, gesten: SKO_GESTEN3, anim: skoPost3, gait: 1.1 };
function skoReg3(id, C, D) {
  C.id = id;
  C.bau = C.bau || skoSkorpion3;
  C.def = Object.assign({}, SKO_DEF3, { mob: 1, tod: SKO_TOD3, bruell: 0.55, blob: 1.5, melee: ['stich', 'zange', 'stich', 'hieb'], pts: (C.bau === krbKrabbe3 ? krbPunkte3 : skoPunkte3)(C), C }, D);
  GMO3[id] = C;
}
// Wüstenskorpion: sandfarben mit dunkler Fleckenreihe, grünes Gift
skoReg3('skorpion', {
  h: 1.3, haare: 0.7,
  panz: '#8a5626', panzTop: '#c8904c', panzD: '#3a1f0c', rand: '#e8bc78', fleck: '#4a2a10', bauch: '#c89a5c', naht: '#d8ac70',
  schwanzF: '#a06a30', schere: '#a86a2e', schereTop: '#dca45c', schereD: '#5a3314', spitze: '#3a1a0a', bein1: '#c08a46', beinTop: '#ecc480', beinD: '#6a411a', ring: '#5c3818', ringK: 0.45, beinHaut: 0.4,
  gift: '#7ccc4c', giftTop: '#eaffc0', stachel: '#32180a', eye: '#ffb84a', haar: '#7a5026', haarTop: '#f2d8a4'
});
// Bleichskorpion (Schattenseite): knochenbleich, schlanke lange Scheren, dafür ein dicker Schwanz mit violettem Gift
skoReg3('bleichskorpion', {
  h: 1.38, haare: 0.4, hand: 0.92, handB: 0.78, finger: 1.22, arm: 1.08, armR: 0.86, schwanzR: 1.24, schwanz: 1.04, blase: 1.12, stachelL: 1.15, breit: 0.96, bein: 1.05,
  panz: '#8f8468', panzTop: '#d8cda8', panzD: '#3e3548', rand: '#f0e8cc', fleck: '#6c6078', bauch: '#c8bc9c', naht: '#a89cb0',
  schwanzF: '#a89a7a', schere: '#a89a78', schereTop: '#e4dabb', schereD: '#5c5068', spitze: '#4a3a5e', bein1: '#b4a888', beinTop: '#ece4c8', beinD: '#5c5264', ring: '#5a4c6c', ringK: 0.45, beinHaut: 0.4,
  gift: '#8a7aff', giftTop: '#ece6ff', stachel: '#3a2c50', eye: '#a894ff', eyeD: '#1a1030', haar: '#8c8068', haarTop: '#f4eed8'
});
// Nachtskorpion: schwarz mit blauviolettem Glanz, mächtige Scheren, schlanker Schwanz; im Dunkeln leuchten Punkte auf den
// Plattenkanten (echte Skorpione leuchten unter ultraviolettem Licht)
skoReg3('nachtskorpion', {
  h: 1.36, haare: 0.45, hand: 1.16, handB: 1.3, finger: 0.92, armR: 1.14, schwanzR: 0.9, breit: 1.08, dickR: 1.08, glanz: 0.75,
  panz: '#2a2136', panzTop: '#5e5084', panzD: '#0e0a16', rand: '#8672c0', fleck: '#1a1426', bauch: '#5a4c70', naht: '#6a5a90',
  schwanzF: '#342848', schere: '#2e243e', schereTop: '#6c5c98', schereD: '#120c1c', spitze: '#120a1c', zahn: '#9a86c8', zahnTop: '#e8dcff', bein1: '#3a2f4e', beinTop: '#7a6ca6', beinD: '#150f20', ring: '#8a70cc', ringK: 0.3, beinHaut: 0.4, beinGlanz: 0.5,
  gift: '#b45cf4', giftTop: '#f4dcff', stachel: '#1c1028', eye: '#d89aff', eyeD: '#1c0a2c', haar: '#4a3e66', haarTop: '#b8a4e8', licht: '#c98cff',
  zusatz: (Q) => {
    const { A, L, J, C } = Q;
    for (const sx of [1, -1]) {
      [1, 2, 3, 4, 5, 6].forEach((i) => { const v = (0.54 - SKO_KANTEN3[i] - 0.012) / 1.12; skoLicht3(A, L.auf(v, sx * (0.72 - 0.025 * i), 0.002), 0.016 + 0.003 * (3 - Math.abs(i - 3)), L.knochen(v), C.licht); });
      for (let i = 1; i < 5; i++) { const w = SKO_BOGEN3[i], u = skoOben3(w), r = SKO_DICK3[i] * C.schwanzR; skoLicht3(A, { p: [0, 1, 2].map((q) => J.S[i][q] + (J.S[i + 1][q] - J.S[i][q]) * 0.5 + r * 1.02 * ((q ? 0 : sx * 0.76) + u[q] * 0.65)), n: [sx * 0.76, u[1] * 0.65, u[2] * 0.65] }, 0.016, SKO_SCHWANZKN3[i], C.licht); }
    }
  }
}, { melee: ['zange', 'stich', 'zange', 'hieb'] });
// Riffscherer (Nebelküste): schieferblau wie nasser Fels, Augen auf Stielen, links eine dicke Knackschere, korallenroter
// Stachel und rote Scherenspitzen, bewachsen mit Seepocken, Muscheln und einer Koralle
const SKO_RIFFFARBEN3 = {
  panz: '#36505e', panzTop: '#7898a6', panzD: '#121e26', rand: '#a4c2c8', fleck: '#22343f', bauch: '#7c9494', naht: '#5e7a84', hautArt: 'fels', hautMass: 2, hautKraft: 0.55, hautGlanz: 0.4, glanz: 0.65,
  schwanzF: '#3c5866', schere: '#3e5c6b', schereTop: '#86a8b4', schereD: '#16242c', spitze: '#c04a2a', zahn: '#f0d8c0', zahnTop: '#ffffff', bein1: '#4a6876', beinTop: '#94b4bc', beinD: '#1a2830', ring: '#d87a54', ringK: 0.4, beinHaut: 0.55, beinGlanz: 0.45,
  gift: '#e2603a', giftTop: '#ffd8b0', stachel: '#8e2812', stachelTop: '#ffa078', eye: '#ffb060', eyeD: '#2a0e06',
  pocke: '#b8b4a4', pockeTop: '#ece8d8', pockeD: '#3a3a38', koralle: '#d85a48', koralleTop: '#ffc0a4', schale: '#8a7a9a', schaleTop: '#f4e8f0', tang: '#22483a', tangTop: '#5a9a68'
};
skoReg3('riffscherer', Object.assign({}, SKO_RIFFFARBEN3, {
  h: 1.62, stiel: 0.85, hand: 1.14, handB: 1.28, scherL: 1.24, scherR: 0.98, finger: 0.95, armR: 1.15, breit: 1.14, dickR: 1.1, dick: 1.14, schwanzR: 1.08,
  zusatz: (Q) => {
    skoDornen3(Q, '#4c6875', '#c4dade', { l: 0.85 });
    skoRiff3(Q, {
      pocken: [[0.42, 0.42, 0.034], [0.56, -0.62, 0.042], [0.47, 0.6, 0.026], [0.6, -0.42, 0.028], [0.74, 0.5, 0.034], [0.24, -0.62, 0.03], [0.8, 0.28, 0.024]],
      handpocken: [[0, 1.6, 0.9, 0.034], [0, 2.4, 1.25, 0.026], [1, 1.6, 1.2, 0.028]],
      muscheln: [[0.62, 0.3, 0.085]], korallen: [[0.5, -0.12, 0.17, 0.5, 0.4]]
    });
  }
}));
// Weltboss Riffkönig Morvath: der größte Riffscherer. Korallen wachsen als Krone auf dem Kopfschild, in ihrer Mitte klafft
// eine Muschel mit einer leuchtenden Perle; Dornen an Platten und Schwanz, Tang und Seepocken auf Rücken und Scheren
skoReg3('wb_riff', Object.assign({}, SKO_RIFFFARBEN3, {
  h: 1.6, fein: 1, stiel: 1.15, augK: 1.1, hand: 1.26, handB: 1.32, scherL: 1.26, scherR: 1.04, finger: 0.98, arm: 1.05, armR: 1.3, breit: 1.24, dickR: 1.2, dick: 1.3, schwanzR: 1.26, schwanz: 1.05, blase: 1.12, stachelL: 1.35,
  licht: '#74ecdc', perle: '#e8fffa', koralleDick: 1.5, koralleHoch: 0.86, schale: '#a88cc0', schaleTop: '#fff0f8',
  zusatz: (Q) => {
    const { A, L, C, fern } = Q;
    skoDornen3(Q, '#4c6875', '#d4e6e8', { l: 1.35, quer: [-1.05, -0.5, 0.5, 1.05], schwanz: 1.25 });
    skoRiff3(Q, {
      pocken: [[0.42, 0.62, 0.04], [0.56, -0.66, 0.05], [0.49, 0.75, 0.03], [0.62, -0.45, 0.034], [0.74, 0.55, 0.044], [0.2, -0.86, 0.034], [0.82, 0.3, 0.03], [0.7, -0.75, 0.036], [0.86, -0.4, 0.04], [0.52, 0.24, 0.03], [0.14, 0.8, 0.028], [0.66, 0.08, 0.034]],
      handpocken: [[0, 1.6, 0.9, 0.044], [0, 2.4, 1.25, 0.034], [0, 1.2, 1.5, 0.03], [0, 3, 0.6, 0.028], [1, 1.6, 1.2, 0.036], [1, 2.4, 0.7, 0.03], [1, 1, 0.8, 0.026]],
      muscheln: [[0.6, 0.36, 0.1], [0.78, -0.2, 0.085], [0.46, -0.42, 0.08]],
      korallen: [[0.32, 0.72, 0.31, 0.3, 0.5], [0.32, -0.74, 0.3, 0.3, 0.5], [0.25, 1.02, 0.24, 0.1, 0.3], [0.25, -1.02, 0.25, 0.1, 0.3], [0.4, 0.5, 0.38, 0.45, 0.7], [0.4, -0.52, 0.36, 0.45, 0.7], [0.7, 0.75, 0.16, 0.2, 0.2], [0.58, -0.95, 0.17, 0.1, 0.2]]
    });
    // Muschel mit Perle: Scharnier hinten, die obere Schale steht offen. Dahinter bleibt die Mitte frei: dort fährt der
    // Schwanz beim Stich nach vorn
    const P = L.auf(0.27, 0, 0.03), p = P.p, b = BQ3.chest;
    gmoMuschel3(A, [p[0], p[1] + 0.045, p[2]], [0, -0.92, 0.39], 0.15, C, b, 0);
    gmoMuschel3(A, [p[0], p[1] + 0.13, p[2] - 0.1], [0, 0.42, -0.9], 0.16, C, b, 0);
    A(sphere3(1, fern ? 9 : 16, fern ? 6 : 10), C.perle, { bone: b, p: [p[0], p[1] + 0.085, p[2] + 0.005], s: 0.056, mat: 'glow', haut: 0, noShadow: true });
    for (const sx of [1, -1]) [2, 3, 4, 5, 6].forEach((i) => { const v = (0.54 - (SKO_KANTEN3[i] + SKO_KANTEN3[i - 1]) / 2) / 1.12; skoLicht3(A, L.auf(v, sx * 0.86, 0.003), 0.017, L.knochen(v), C.licht); });
    for (const [i, a, e, w0, w1, br] of [[0, 0.45, 0.86, 0.3, 0.62, 0.03], [1, 0.5, 0.92, -0.1, -0.5, 0.026], [2, 0.42, 0.7, -0.7, -1.05, 0.024], [3, 0.6, 0.9, 0.85, 1.1, 0.024]]) krkTang3(Q, i, a, e, w0, w1, br);
  }
}), { melee: ['stich', 'zange', 'hieb', 'stich', 'zange'] });
// Krabbenkrieger (Gezeitengrotte): korallenrot, links die dicke Knackschere, rechts eine Muschel als Schild; Seepocken auf
// dem Panzer, türkise Leuchtpunkte
skoReg3('i_krabbenkrieger', {
  h: 0.86, bau: krbKrabbe3, stiel: 1, hand: 1.08, handB: 1.42, scherL: 1.42, scherR: 0.98, finger: 0.92, armR: 1.18,
  panz: '#b8442a', panzTop: '#ea8a58', panzD: '#4e160c', rand: '#f2b088', fleck: '#ffc49a', bauch: '#ecc8a4', glanz: 0.55,
  schere: '#c4492c', schereTop: '#f09a68', schereD: '#7a2413', spitze: '#3a1210', zahn: '#f4e2c8', zahnTop: '#ffffff', bein1: '#c4532f', beinTop: '#f2a478', beinD: '#6e2412', ring: '#f6d0ac', ringK: 0.55, beinHaut: 0.5, beinGlanz: 0.4,
  eye: '#5fe8d8', eyeD: '#062a2c', pocke: '#c8c0b0', pockeTop: '#f4eee0', pockeD: '#4a4038', schale: '#4aa8a8', schaleTop: '#e8fff8', licht: '#7ff4e6',
  zusatz: (Q) => {
    const { A, L, J, C, fern, scheren } = Q;
    // Muschelschild auf dem Handrücken der rechten Schere
    const H = scheren[1].H, R = H.reduce((a, r) => (Math.abs(r.g - 1.8) < Math.abs(a.g - 1.8) ? r : a), H[0]), d = [0, 1, 2].map((i) => R.S[i] * 0.85 - R.H[i] * 0.5), q = Math.hypot(...d), n = d.map((x) => x / q);
    gmoMuschel3(A, [0, 1, 2].map((i) => R.p[i] + n[i] * R.b * 0.66), n, 0.25, C, KRB_SK3.handR, 0);
    const po = [[0.62, 0.42, 0.046], [0.7, 0.62, 0.036], [0.52, 0.58, 0.032], [0.72, -0.3, 0.05], [0.8, -0.12, 0.034], [0.3, -0.62, 0.036]];
    spnPocken3(A, po.slice(0, fern ? 3 : 6).map(([v, w, r]) => [L.auf(v, w, -0.004), r, BQ3.body]), C);
    for (const sx of [1, -1]) for (const [v, w, r] of [[0.27, 0.27, 0.021], [0.4, 0.46, 0.018], [0.5, 0.72, 0.016], [0.6, 0.27, 0.019]]) skoLicht3(A, L.auf(v, sx * w, fern ? 0.01 : 0.002), r, BQ3.body, C.licht);
  }
}, { anim: krbPost3, hieb: KRB_HIEB3, gesten: KRB_GESTEN3, melee: ['knack', 'zange', 'knack', 'ramme'], tod: KRB_TOD3, blob: 1.6, beinL: 0.7 });
