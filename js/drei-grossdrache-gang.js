'use strict';
// Bewegung der Großdrachen (seit 16.77), Körper aus drei-grossdrache.js, Werkzeuge aus drei-bewegung.js.
// Vorbild sind schwere Echsen und Greifvögel, nicht eine Maschine:
//   – Die Füße stehen fest am Boden. Erst wenn der Leib weit genug weg ist, wird einer nach dem anderen weitergesetzt; auch
//     beim Drehen auf der Stelle. Das Gewicht wandert dabei auf die stehenden Beine (Becken und Brust schieben sich hin).
//   – Der Kopf schaut voraus, der Hals folgt Glied für Glied, der Schwanz schwingt aus der Drehung nach wie eine Peitsche.
//   – Flügel: am Boden angelegt. Beim Schlag geht der Oberarm voran, Hand und Finger folgen; nach oben wird der Flügel
//     schmal, nach unten breit, und die Haut bauscht sich gegen die Luft.
//   – Angriffe: ausholen (Gewicht zurück), zuschlagen genau zum Schaden, nachklingen. Kein Körperteil springt.
// Zeiten, Reichweiten und Schaden der Angriffe bleiben unverändert – hier geht es nur ums Aussehen.

// Posenwerte: hover Höhe über dem Boden, rear aufbäumen, crouch ducken, twist Brust drehen, roll neigen, vor Leib vor/zurück,
// legsUp beide Pranken heben, clawUp eine Pranke heben, neckUp/neckFwd Hals heben/vorstrecken, kopfX/kopfZ Kopf neigen,
// jaw Maul, look Blick aufs Ziel, wing Flügel (0 angelegt … 1 offen), wingH Höhe, wingS nach vorn, flapAmp/flapHz Schlag,
// tailUp/curl Schwanz heben/biegen, glow Leuchten, lie liegen, splay Beine spreizen, droop schlaff, dreh Leib seitlich stellen
const GDR_DEF3 = { hover: 0, rear: 0, crouch: 0, twist: 0, roll: 0, vor: 0, legsUp: 0, clawUp: 0, neckUp: 0, neckFwd: 0, kopfX: 0, kopfZ: 0, jaw: 0.02, look: 1, wing: 0.02, wingH: 0, wingS: 0, flapAmp: 0, flapHz: 0.9, tailUp: 0, curl: 0, glow: 0, lie: 0, splay: 0, droop: 0, dreh: 0 };
const GDR_F3 = bwTafel({
  hover: [4.4, 0.86], rear: [6.2, 0.74], crouch: [8.5, 0.72], twist: [8, 0.7], roll: [7, 0.7], vor: [8, 0.72], legsUp: [8.5, 0.85], clawUp: [9, 0.8],
  neckUp: [6.4, 0.72], neckFwd: [8.6, 0.7], kopfX: [8, 0.75], kopfZ: [8, 0.65], jaw: [13, 0.95], look: [5, 1], wing: [6.4, 0.8], wingH: [6.5, 0.66], wingS: [7, 0.7],
  flapAmp: [5, 1], flapHz: [4, 1], tailUp: [5, 0.65], curl: [6, 0.6], glow: [4, 1], lie: [3.6, 0.92], splay: [5, 0.9], droop: [3.2, 1], dreh: [8.5, 0.8]
});
const GDR_F0 = bwFeder(7, 0.8);
// Schnelle Schicht für Hiebe, Halsglieder (jedes folgt dem vorigen) und Schwanzglieder
const GDR_FS = bwFeder(30, 0.82), GDR_FH = bwFeder(36, 0.78), GDR_FK = bwFeder(9.5, 0.82), GDR_FN = bwFeder(5, 0.86), GDR_FL = bwFeder(9, 0.8), GDR_FB = bwFeder(12.5, 0.6);
const GDR_SWZ_W = [10.5, 9.2, 8.1, 7.2, 6.5, 6];
const GDR_SWZ3 = GDR_SWZ_W.map((w) => bwFeder(w, 0.46)), GDR_SWZ3S = GDR_SWZ_W.map((w) => bwFeder(w * 1.9, 0.5)), GDR_SWZ3P = GDR_SWZ_W.map((w) => bwFeder(w * 0.95, 0.62));
const GDR_BEINE = [
  { v: true, s: 1, u: GDR.upFL, l: GDR.loFL, f: GDR.pwFL, z: GDR.toFL }, { v: true, s: -1, u: GDR.upFR, l: GDR.loFR, f: GDR.pwFR, z: GDR.toFR },
  { v: false, s: 1, u: GDR.upBL, l: GDR.loBL, f: GDR.pwBL, z: GDR.toBL }, { v: false, s: -1, u: GDR.upBR, l: GDR.loBR, f: GDR.pwBR, z: GDR.toBR }
];
const GDR_NAH3 = [[1, 2], [0, 3], [0, 3], [1, 2]];
const GDR_GANG3 = [[0.25, 0.75, 0, 0.5], [0.46, 0.96, 0, 0.5]];

// Ruhemaße: Gelenke, Beine, Flügelfaltung (einmal gerechnet, je Wuchs W aus gdrWuchs3)
function gdrMass3(W) {
  if (!W) W = gdrWuchs3(null);
  if (W.mass) return W.mass;
  const R = W.mass = {};
  const g = W.g, V = (p, s = 1) => new THREE.Vector3(p[0] * s, p[1], p[2]);
  R.sk = W.rig().map((b) => V(b.pos));
  R.spitze = W.spitze;
  // Beinlänge, Schnauze, Kopf und Bauch im Verhältnis zum Großdrachen
  const g0 = gdrPunkte3();
  R.lg = W.lang;
  R.nv = g.maul[2] / g0.maul[2];
  R.ky = g.kopf[1] - 0.23;
  R.kz = g.kopf[2] - 0.4;
  R.dick = W.kopf;
  R.fuss = W.fuss || 1;
  R.liegt = 0.62 + (gdrBauch3(W) - gdrBauch3(gdrWuchs3(null)));
  R.bein = GDR_BEINE.map((b) => bwBeinMass(...(b.v ? ['schulter', 'ellbogen', 'handgelenk', 'ballenV'] : ['huefte', 'knie', 'sprunggelenk', 'ballenH']).map((n) => V(g[n], b.s))));
  R.heim = R.bein.map((m) => [m.F.x, m.F.z]);
  R.ballen = [g.ballenV[1], g.ballenV[1], g.ballenH[1], g.ballenH[1]];
  const zv = g.zeheV[2] - g.ballenV[2] + 0.1 * (W.fuss || 1), zh = g.zeheH[2] - g.ballenH[2] + 0.1 * (W.fuss || 1);
  R.zeh = [zv, zv, zh, zh];
  // Angelegter Flügel: Oberarm nach hinten oben, Unterarm wieder vor, die Finger nach hinten. Finger 1 bis 3 liegen als
  // schmaler Fächer an der Flanke, Finger 4 bildet den First (nq: wohin die Haut dort zeigt), innen fällt sie auf den Rücken
  const F = g.fl, d = (a, b) => V(b).sub(V(a));
  const q = (u0, u1, n1, n0 = [0, 1, 0]) => {
    const U0 = u0.clone().normalize(), U1 = new THREE.Vector3(...u1).normalize(), N0 = new THREE.Vector3(...n0), N1 = new THREE.Vector3(...n1);
    N0.addScaledVector(U0, -N0.dot(U0)).normalize();
    N1.addScaledVector(U1, -N1.dot(U1)).normalize();
    return bwRahmen(U1, N1, new THREE.Quaternion()).multiply(bwRahmen(U0, N0, new THREE.Quaternion()).conjugate());
  };
  const f = [], h = [];
  // (W.falten: eigene Richtungen, damit die Schwingen schmaler Leiber enger anliegen)
  const Q = W.falten || {};
  const m1 = Q.m1 || [[0.02, -0.38, -0.92], [-0.01, -0.21, -0.98], [-0.05, -0.06, -1], [-0.09, 0.06, -0.99]], m2 = Q.m2 || [[-0.12, -0.2, -0.97], [-0.14, -0.16, -0.97], [-0.16, -0.13, -0.97], [-0.17, -0.1, -0.97]], nq = Q.nq || [[0.95, 0.3, 0], [0.9, 0.44, 0], [0.65, 0.76, 0], [-0.1, 0.99, 0]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = F['F' + (i + 1)];
    f.push(q(d(F.W, a), m1[i], nq[i]));
    h.push(q(d(a, b), m2[i], nq[i]));
  }
  const li = [q(d(F.S, F.E), Q.arm || [0.27, 0.47, -0.84], Q.armN || [0.6, 0.75, 0.3]), q(d(F.E, F.W), Q.unter || [0.14, 0.02, 0.99], Q.unterN || [0.75, 0.65, 0]), q(d(F.W, F.F2[0]), Q.hand || [0, -0.1, -0.99], [0.95, 0.3, 0]), ...f, ...h];
  R.falt = [li, li.map((k) => new THREE.Quaternion(k.x, -k.y, -k.z, k.w))];
  R.ell = Q.ell; // Federn statt Haut (Greife): Zusatzknochen am Ellbogen
  return R;
}

// --- Liegen (gefallen) --------------------------------------------------------------------------------------------
// Einmal je Wuchs aus dem fernen Netz gemessen: wie tief und wie schräg der Leib aufliegt (y, x), wie dick Hals (hals),
// Kinn und Rute unter ihrer Knochenlinie sind; dazu die Ruhelage der Schwinge (fl), um sie auf den Boden zu legen
const GDR_LIEGR3 = 0.17;
// Hals und Kopf im Liegen: Seitenschwung und Drehung um die eigene Achse je Glied, zuletzt der Kopf (er rollt auf die Wange)
const GDR_LIEGH3 = { g: [0.1, 0.28, 0.5, 0.72, 0.9, 1.05], r: [0.06, 0.18, 0.33, 0.48, 0.64, 0.8] };
function gdrLage3(a) {
  const W = a.model.gdrW || gdrWuchs3(null), R = gdrMass3(W);
  if (R.lage) return R.lage;
  const q = W.netz('grossdrache_fern'), sk = R.sk, K = R.lage = { y: 0, x: 0, hals: [], rute: [], kinn: 0.3 };
  const rolle = { [GDR.body]: 0.6, [GDR.lende]: 0.8, [GDR.chest]: 1, [GDR.rippen]: 1 }, P = [];
  const linie = (liste, ende, ziel) => liste.forEach((b, i) => {
    const p = sk[b], z = i < liste.length - 1 ? sk[liste[i + 1]] : ende, dy = z.y - p.y, dz = z.z - p.z, l = Math.hypot(dy, dz), v = dz > 0 ? 1 : -1;
    ziel.push({ b, p, ny: (-v * dz) / l, nz: (v * dy) / l, r: 0.06 });
  });
  linie(GDR.hals, sk[GDR.head], K.hals);
  linie(GDR.t, R.spitze, K.rute);
  const an = {};
  for (const o of K.hals.concat(K.rute)) an[o.b] = o;
  const kp = sk[GDR.head], kj = sk[GDR.jaw], cj = Math.cos(0.19), sj = Math.sin(0.19), cr = Math.cos(GDR_LIEGH3.r[5]), sr = Math.sin(GDR_LIEGH3.r[5]);
  let kinn = 0, z0 = 9, z1 = -9;
  for (let i = 0; i < q.n; i++) {
    const b = q.si[i * 4], x = q.pos[i * 3], y = q.pos[i * 3 + 1], z = q.pos[i * 3 + 2], o = an[b];
    if (o) o.r = Math.max(o.r, (y - o.p.y) * o.ny + (z - o.p.z) * o.nz);
    else if (W.liegt && (b === GDR.head || b === GDR.jaw)) continue;
    else if (b === GDR.head) kinn = Math.min(kinn, (y - kp.y) * cr - Math.abs(x) * sr);
    else if (b === GDR.jaw) kinn = Math.min(kinn, (kj.y - kp.y + (y - kj.y) * cj - (z - kj.z) * sj) * cr - Math.abs(x) * sr);
    else if (rolle[b] && q.mask[i * 5] !== 6 && q.mask[i * 5] !== 7) {
      const w = GDR_LIEGR3 * rolle[b];
      P.push([x * Math.sin(w) + (y - sk[1].y) * Math.cos(w), z - sk[1].z]);
      z0 = Math.min(z0, z - sk[1].z);
      z1 = Math.max(z1, z - sk[1].z);
    }
  }
  // (W.liegt: eigener Kopf und Hals statt des Drachenkopfs – Greife)
  if (W.liegt) for (const [x, y] of W.liegt.kopf) kinn = Math.min(kinn, (y - kp.y) * cr - Math.abs(x) * sr);
  K.kinn = -kinn - 0.02;
  K.hals = K.hals.map((o, i) => (W.liegt ? W.liegt.hals[i] : o.r));
  K.rute = K.rute.map((o) => o.r);
  // Neigung, bei der Brust und Becken gleich tief liegen
  const zm = (z0 + z1) / 2, tief = (x) => {
    const c = Math.cos(x), w = Math.sin(x);
    let v = 9, h = 9;
    for (const [y, z] of P) if (z > zm) v = Math.min(v, y * c - z * w); else h = Math.min(h, y * c - z * w);
    return [v, h];
  };
  let lo = -0.35, hi = 0.35;
  for (let i = 0; i < 18; i++) { const x = (lo + hi) / 2, [v, h] = tief(x); if (v > h) lo = x; else hi = x; }
  K.x = (lo + hi) / 2;
  K.y = sk[1].y + Math.min(...tief(K.x)) + 0.02;
  // Lage je Glied in der Figur, einmal nach links und einmal nach rechts
  const bogen = gdrHalsbogen3(R, K);
  K.halsQ = [1, -1].map((s) => GDR_LIEGH3.g.map((g, i) => {
    const u = i < 5 ? sk[i < 4 ? GDR.hals[i + 1] : GDR.head].clone().sub(sk[GDR.hals[i]]).normalize() : new THREE.Vector3(0, 0, 1);
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(i < 5 ? bogen[i] : 0.03, s * g, 0, 'YXZ')).multiply(_gdZ.setFromAxisAngle(u, s * GDR_LIEGH3.r[i]));
  }));
  // Schwinge: Richtungen in Ruhe, Haut nach oben
  const F = W.g.fl, V = (p) => new THREE.Vector3(p[0], p[1], p[2]), d = (p, z) => V(z).sub(V(p));
  const u = [d(F.S, F.E), d(F.E, F.W), d(F.W, F.F2[0])], n0 = d(F.W, F.F1[1]).cross(d(F.W, F.F4[1])).normalize();
  if (n0.y < 0) n0.negate();
  for (let i = 1; i < 5; i++) u.push(d(F.W, F['F' + i][0]));
  for (let i = 1; i < 5; i++) u.push(d(F['F' + i][0], F['F' + i][1]));
  K.fl = { S: V(F.S).sub(sk[2]), l1: u[0].length(), l2: u[1].length(), lang: u.map((k) => k.length()), ruh: u.map((k) => { const n = n0.clone().addScaledVector(k, -n0.dot(k) / k.lengthSq()).normalize(); return bwRahmen(k, n, new THREE.Quaternion()).conjugate(); }) };
  return K;
}
// Neigung der fünf Halsglieder im Liegen: ein weicher Bogen vom Leib hinab auf die Kehle und wieder hinauf zum Kinn,
// möglichst ohne Knick (sonst spreizen sich dort die Platten)
function gdrHalsbogen3(R, K) {
  const G = GDR.hals.map((b, i) => {
    const p = R.sk[b], z = i < 4 ? R.sk[GDR.hals[i + 1]] : R.sk[GDR.head];
    return { l: Math.hypot(z.y - p.y, z.z - p.z), ph: Math.atan2(z.y - p.y, z.z - p.z), min: i < 4 ? Math.max(K.hals[i], K.hals[i + 1]) : K.kinn };
  });
  const y0 = R.sk[1].y - K.y + (R.sk[3].y - R.sk[1].y) * Math.cos(K.x) - (R.sk[3].z - R.sk[1].z) * Math.sin(K.x);
  const wert = (w) => {
    let y = y0, x = K.x, s = 0;
    for (let i = 0; i < 5; i++) {
      const g = G[i];
      y += g.l * Math.sin(g.ph - w[i]);
      const u = y - g.min, k = w[i] - x;
      s += k * k + (i === 4 ? 60 * u * u : u < 0 ? 60 * u * u : 0.8 * u * u);
      x = w[i];
    }
    return s + 1.6 * (0.02 - x) * (0.02 - x);
  };
  const w = [0.4, 0.8, 0.9, 0.8, 0.5];
  let best = wert(w);
  for (let st = 0.2; st > 0.004; st *= 0.72) for (let n = 0; n < 12; n++) for (let i = 0; i < 5; i++) for (const d of [st, -st]) {
    w[i] += d;
    const v = wert(w);
    if (v < best) best = v; else w[i] -= d;
  }
  return w;
}
// Die Schwinge fällt halb offen auf den Boden: Oberarm und Unterarm zur Seite, Hand und Finger flach (q: Lage der elf
// Knochen im Brustraum, wird überblendet; gerechnet wird links, rechts gespiegelt)
const GDR_DECKE3 = { az: [-0.32, -0.78, -1.16, -1.48, -0.84, -1.08, -1.36, -1.66], up: new THREE.Vector3(0, 1, 0), u: new THREE.Vector3(), n: new THREE.Vector3(), p: new THREE.Vector3(), e: new THREE.Vector3(), h: new THREE.Vector3(), pol: new THREE.Vector3(), q: new THREE.Quaternion(), c: new THREE.Quaternion(), m: new THREE.Vector3() };
function gdrDecke3(K, s, q, k, vor) {
  const D = GDR_DECKE3, F = K.fl, { u, n, p, e, h, pol } = D, sx = s ? -1 : 1, hand = 0.1;
  p.copy(F.S);
  p.x *= sx;
  p.applyQuaternion(D.c).add(D.m);
  p.x *= sx;
  // Hand außen am Boden, der Ellbogen dahinter und darüber
  const rr = (F.l1 + F.l2) * 0.86, fall = Math.max(0, p.y - hand), weit = Math.sqrt(Math.max(0.2, rr * rr - fall * fall));
  h.set(Math.cos(vor) * weit, -fall, Math.sin(vor) * weit);
  const d = h.length();
  h.multiplyScalar(1 / d);
  const a = (F.l1 * F.l1 - F.l2 * F.l2 + d * d) / (2 * d);
  pol.set(0, 0.45, -0.9);
  pol.addScaledVector(h, -pol.dot(h)).normalize();
  e.copy(h).multiplyScalar(a).addScaledVector(pol, Math.sqrt(Math.max(0, F.l1 * F.l1 - a * a)));
  for (let i = 0; i < 11; i++) {
    if (i === 0) u.copy(e);
    else if (i === 1) u.copy(h).multiplyScalar(d).sub(e);
    else {
      const w = (i === 2 ? D.az[1] : D.az[i - 3]) + vor * 0.5, st = ((i < 7 ? 0.055 - hand : -0.035) / F.lang[i]);
      u.set(Math.cos(w), st, Math.sin(w));
    }
    n.copy(D.up).addScaledVector(u, -u.y / u.lengthSq()).normalize();
    bwRahmen(u, n, D.q).multiply(F.ruh[i]);
    if (s) D.q.set(D.q.x, -D.q.y, -D.q.z, D.q.w);
    q[i].slerp(D.q.premultiply(_gdI.copy(D.c).conjugate()), k);
  }
}
// Beine des Gefallenen: [außen, Höhe, vor, Fuß, Zehen, Gier, Knie nach außen] – je eins lang gestreckt, eins angewinkelt
const GDR_LIEGB3 = { vl: [0.34, 0.06, 0.86, 0.05, 0.05, 0.12, -0.6], vk: [0.52, 0.09, -0.42, 2.0, 2.7, -0.2, -0.9], hl: [0.42, 0.1, -1.25, 2.05, 2.75, -0.15, 0.9], hk: [0.62, 0.07, 0.28, 0, 0, 0.55, 1.1] };

// tiefste Stelle des Bauchs (Bauchplatten zwischen den Beinpaaren): so weit sinkt er beim Liegen
function gdrBauch3(W) {
  if (W.bauch != null) return W.bauch;
  const q = W.netz('grossdrache_fern');
  let y = 9;
  for (let i = 0; i < q.n; i++) {
    const b = q.si[i * 4];
    if (q.mask[i * 5] === 1 && (b === GDR.chest || b === GDR.lende || b === GDR.body || b === GDR.rippen)) y = Math.min(y, q.pos[i * 3 + 1]);
  }
  return (W.bauch = y > 8 ? 0.72 : y);
}

// Zustand einer Figur; beginnt neu, wenn die Figur ein anderes Tier wird oder springt (Teleport, Wiederkehr ins Bild)
function gdrZustand3(a, e, c, px, pz) {
  const now = game.time, sc = a.model.scale;
  let G = a.gd3;
  const weit = G ? Math.hypot(px - G.rx, pz - G.rz) : 0;
  if (!G || now - G.at > 0.7 || now < G.at || weit > 1.6 + 1.2 * sc || (G.e !== e && !c.corpse)) {
    G = a.gd3 = {
      e, x: bwWert(px), z: bwWert(pz), hv: 0, h0: a.heading, y: bwWert(), sv: bwWert(), sh: bwWert(), flug: bwWert(), fuss: null, cyc: 0, ging: false, atem: Math.random(), flap: Math.random(),
      hals: Array.from({ length: 5 }, () => [bwWert(), bwWert(), bwWert()]), kg: bwWert(), kp: bwWert(), ng: bwWert(), swz: Array.from({ length: 6 }, () => [bwWert(a.heading), bwWert()]),
      fl: Array.from({ length: 4 }, () => bwWert()), Q: {}, QV: {}, V: {}, bz: { g: 0, p: 0, bis: 0 }, ein: null, einAb: now + 2 + Math.random() * 5, saat: Math.random() * 99, zuckAb: 0, blitz: 0, lid: { next: now + 1 + Math.random() * 3, t0: -9 }, pranke: 1, neu: true, lagen: 0
    };
    c.S.V = G.V;
  }
  if (c.corpse) G.e = e;
  G.at = now;
  G.rx = px;
  G.rz = pz;
  return G;
}

// Kleine Einlagen in der Ruhe: [Name, Dauer]
const GDR_EINLAGEN = [['umsehen', 4.2], ['schnuppern', 3.4], ['strecken', 3.8], ['schuetteln', 1.7], ['umsehen', 3.6], ['schwanz', 2.6]];
// (def.einlagen: eigene Liste, dritter Wert = eigene Bewegung f(u, h, T, D, E, now))
function gdrRuhe3(G, T, now, D, liste = GDR_EINLAGEN) {
  if (!G.ein && now > G.einAb) {
    let k = Math.floor(Math.random() * liste.length);
    if (liste[k][0] === G.letzte) k = (k + 1) % liste.length;
    G.ein = { n: liste[k][0], d: liste[k][1], f: liste[k][2], t0: now, s: Math.random() < 0.5 ? 1 : -1 };
    G.letzte = G.ein.n;
  }
  if (!G.ein) return;
  const E = G.ein, u = (now - E.t0) / E.d;
  if (u >= 1) {
    G.ein = null;
    G.einAb = now + 3.5 + Math.random() * 5;
    return;
  }
  const h = bwStufe(0, 0.18, u) * (1 - bwStufe(0.8, 1, u));
  if (E.f) E.f(u, h, T, D, E, now);
  else if (E.n === 'umsehen') {
    D.blick = (u < 0.5 ? 1 : -1) * E.s * 1.05 * h;
    Object.assign(T, { neckUp: 0.4 * h, twist: D.blick * 0.12 });
  } else if (E.n === 'schnuppern') {
    D.blick = E.s * 0.35 * Math.sin(u * 9) * h;
    D.kopfTief = 0.35 * h;
    Object.assign(T, { neckUp: -1.0 * h, neckFwd: 0.55 * h, crouch: 0.16 * h, tailUp: 0.12 * h, jaw: 0.02 });
    D.kopfX += 0.05 * h * Math.sin((now - E.t0) * 19) * (Math.sin(u * 14) > 0 ? 1 : 0);
  } else if (E.n === 'strecken') {
    // Vorderleib tief, Flügel weit und hoch, langes Gähnen
    const g = bwStufe(0.22, 0.42, u) * (1 - bwStufe(0.6, 0.72, u));
    Object.assign(T, { crouch: 0.3 * h * (1 - g), vor: -0.1 * h, neckUp: 0.75 * h, neckFwd: -0.2 * h, wing: 0.02 + 0.98 * h, wingH: 0.42 * h, jaw: 0.95 * g, tailUp: 0.2 * h, twist: 0.08 * E.s * h });
    D.kopfX -= 0.22 * g;
    D.beben = 0.5 * g;
  } else if (E.n === 'schuetteln') {
    D.schuettel = h;
    Object.assign(T, { crouch: 0.12 * h, wing: 0.2 * h, wingH: 0.15 * h });
  } else if (E.n === 'schwanz') Object.assign(T, { curl: 0.24 * Math.sin(u * 13) * h * E.s, tailUp: 0.1 * h });
}
// Abstoß zum Sprung: Der Leib schiebt sich schon über die Vorderbeine nach vorn, bevor die Füße den Boden verlassen
const GDR_ABSTOSS3 = { vor: 0.3, crouch: 0.25 };

// Zauberposen (u = Zeit seit der Ankündigung, d = Dauer bis zum Einschlag). Jede holt gegenläufig aus: erst zurück und
// tief, dann gespannt halten, dann mit dem ganzen Leib hinein.
function gdrZauber3(kast, u, T, D) {
  const d = kast.d, nach = bsNach3(kast, u), k = bwKlemm(u / d, 0, 1);
  // gespannt: kurz vor dem Einschlag noch ein Stück weiter zurück
  const spann = bwStufe(0.55, 1, k), an = bwStufe(0, 0.35, k);
  switch (BS_KMAP3[kast.kind] || kast.kind) {
    case 'line':
      if (nach < 0) Object.assign(T, { crouch: 0.22 * an, rear: 0.16 * an, vor: -0.16 * spann, neckUp: 0.55 + 0.3 * spann, neckFwd: -0.75 * an, kopfX: 0.18 * spann, jaw: 0.12 + 0.35 * spann, wing: 0.55 + 0.3 * k, wingH: 0.3 * an, glow: 0.9 * k, look: 0, tailUp: 0.15 });
      else if (nach < 0.95) {
        Object.assign(T, { crouch: 0.42, rear: -0.04, vor: 0.16, neckUp: -0.42, neckFwd: 1.0, jaw: 1, wing: 0.95, wingH: 0.18, wingS: -0.25, glow: 1, look: 0, tailUp: 0.2 });
        D.beben = 0.9 * (1 - bwStufe(0.7, 0.95, nach));
        D.kopfG += 0.05 * Math.sin(nach * 11);
      }
      break;
    case 'meteor':
      if (nach < 0.4) Object.assign(T, { hover: 1.8 * bwStufe(0.05, 0.75, u), rear: 0.5, legsUp: 0.75, neckUp: 1.05, neckFwd: -0.1, kopfX: -0.4, jaw: nach < 0.25 ? 1 : 0.3, wing: 1.05, flapAmp: 0.85, flapHz: 1.25, glow: 1, look: 0 });
      break;
    case 'nova':
      if (nach < 0) Object.assign(T, { crouch: u < 0.16 ? 0.7 : 0, hover: 2.4 * bwStufe(0.12, 0.95, u), rear: 0.25, neckUp: 0.35, neckFwd: -0.35 * k, jaw: 0.3 + 0.3 * k, wing: 1.05, wingH: 0.35 * spann, flapAmp: 0.95 * (1 - 0.6 * spann), flapHz: 1.35, glow: 1.2 * k, look: 0.3 });
      else if (nach < 0.65) Object.assign(T, { hover: 0, crouch: 0.9, neckUp: 0.1, neckFwd: 0.45, jaw: 1, wing: 1.08, wingH: -0.3, wingS: -0.45, glow: 1.4 });
      break;
    case 'slam':
      if (nach < 0) Object.assign(T, { hover: 1.1 * bwStufe(0.15, 0.8, u), rear: 0.95 * an, legsUp: an, neckUp: 0.8, neckFwd: -0.5 * spann, jaw: 0.6, wing: 1, wingH: 0.5 * an, flapAmp: 0.55, flapHz: 1.6, look: 0.4, tailUp: -0.1 });
      else if (nach < 0.75) Object.assign(T, { hover: 0, rear: -0.1, crouch: 0.85, neckUp: -0.5, neckFwd: 0.55, jaw: 0.95, wing: 0.95, wingH: -0.12, glow: 0.7 });
      break;
    case 'buster':
      if (nach < 0) Object.assign(T, { rear: 0.4 * an, clawUp: an, twist: 0.3 * an, neckUp: 0.5, neckFwd: -0.35 * spann, jaw: 0.5, wing: 0.7, wingH: 0.3, glow: 0.6 * k, vor: -0.1 * spann });
      else if (nach < 0.65) Object.assign(T, { rear: -0.06, clawUp: -0.2, crouch: 0.5, twist: -0.32, neckUp: -0.2, neckFwd: 0.65, jaw: 0.9, wing: 0.6, vor: 0.2 });
      break;
    case 'leap':
      if (nach < 0) Object.assign(T, { crouch: 0.95 * an, vor: -0.2 * spann, neckUp: -0.35, neckFwd: -0.4 * spann, jaw: 0.35, wing: 0.55 * an + 0.45 * spann, wingH: 0.55 * spann, look: 0.6, tailUp: 0.25 * an }, nach > -0.13 ? GDR_ABSTOSS3 : null);
      else if (nach < 0.3) Object.assign(T, { crouch: 0, legsUp: 0.9, neckUp: 0.1, neckFwd: 0.55, jaw: 1, wing: 1.05, flapAmp: 0.7, flapHz: 2, wingH: 0.1 });
      else if (nach < 0.95) Object.assign(T, { crouch: 0.85, neckUp: -0.3, neckFwd: 0.3, jaw: 0.7, wing: 0.95, wingH: 0.25 });
      break;
    case 'charge':
      if (nach < 0) Object.assign(T, { crouch: 0.55 * an, vor: -0.18 * spann, neckUp: -0.55, neckFwd: -0.25 * spann, jaw: 0.4, wing: 0.3, wingH: 0.2, look: 0, tailUp: 0.2 });
      else if (nach < 0.5) Object.assign(T, { crouch: 0.3, vor: 0.15, neckUp: -0.8, neckFwd: 0.7, jaw: 0.75, wing: 0.35, look: 0, tailUp: 0.25 });
      break;
    case 'pull':
      if (nach < 0) Object.assign(T, { rear: 0.3 * an, crouch: 0.15, neckUp: 0.6, neckFwd: -0.7 * an, jaw: 0.9, wing: 1.05, flapAmp: 0.7, flapHz: 1.6, glow: k, look: 0.3 });
      else if (nach < 0.7) Object.assign(T, { rear: -0.05, crouch: 0.5, neckUp: -0.35, neckFwd: 0.85, jaw: 0.9, wing: 0.6, glow: 1 });
      break;
    case 'chain':
      if (nach < 0) Object.assign(T, { rear: 0.25 * an, neckUp: 1.0 * an, neckFwd: -0.35 * spann, jaw: 0.5, wing: 0.9, wingH: 0.35, glow: 0.4 + k, look: 0.2 });
      else if (nach < 0.7) Object.assign(T, { rear: 0.02, crouch: 0.32, neckUp: -0.25, neckFwd: 0.85, jaw: 1, wing: 0.95, glow: 1.2 });
      break;
    case 'volley':
      if (u < 0.85) Object.assign(T, { rear: 0.35, legsUp: 0.25, neckUp: 0.95, neckFwd: -0.2, kopfX: -0.3, jaw: 1, wing: 1, wingH: 0.3, glow: 1.2 });
      break;
    case 'doom':
      if (nach < 0) {
        const auf = bwStufe(0.1, 1.5, u);
        Object.assign(T, { crouch: u < 0.2 ? 0.8 : 0, hover: 4.4 * auf, rear: 0.3 * auf, neckUp: -0.2 + 0.7 * spann, neckFwd: -0.3 * k, jaw: 0.3 + 0.6 * k, wing: 1.05, flapAmp: 0.95 - 0.35 * spann, flapHz: 1.05, wingH: 0.3 * spann, glow: 0.4 + 1.2 * k, look: 0 });
        D.beben = 0.5 * spann;
      } else if (nach < 1.15) Object.assign(T, { hover: 0, crouch: 0.95, neckUp: 0.5, neckFwd: 0.2, kopfX: -0.25, jaw: 1, wing: 1.08, wingH: 0.1, wingS: -0.3, glow: 1.4 });
      break;
    default:
      Object.assign(T, { wing: 0.9, wingH: 0.2, neckUp: 0.4, jaw: 0.4, glow: 0.6 * k });
  }
}

// Nahkampf: schnelle Schicht Z über der Ruhepose. hol = ausgeholt, hieb = zugeschlagen, nach = Ausklang
function gdrNahkampf3(G, L, art, Z, D) {
  const w = L.hol, h = L.hieb, s = G.pranke;
  if (art === 'bite') {
    // Hals spannt sich zum S, stößt vor, die Kiefer schließen genau beim Treffer, dann reißt er
    Z.neckUp += 0.45 * w - 0.55 * h;
    Z.neckFwd += -0.85 * w + 1.15 * h;
    Z.vor += -0.13 * w + 0.24 * h;
    Z.crouch += 0.3 * w + 0.12 * h;
    Z.rear += 0.08 * w - 0.05 * h;
    Z.kopfX += 0.16 * w - 0.1 * h;
    const zu = L.nach > 0 ? 1 : bwStufe(0.72, 1, h);
    Z.jaw += 0.4 * w + 1.0 * bwStufe(0.05, 0.5, h) * (1 - zu);
    if (L.nach > 0 && L.nach < 0.8) {
      const r = Math.sin(L.nach * 24) * (1 - L.nach / 0.8);
      Z.kopfZ += 0.32 * r;
      D.kopfG += 0.2 * r;
    }
    Z.wing += 0.25 * w + 0.12 * h;
    Z.tailUp += 0.12 * h;
  } else if (art === 'claw') {
    Z.rear += 0.2 * w - 0.03 * h;
    Z.twist += s * (0.34 * w - 0.42 * h);
    Z.roll += s * (0.14 * w - 0.12 * h);
    Z.vor += -0.08 * w + 0.16 * h;
    Z.neckUp += 0.4 * w - 0.15 * h;
    Z.neckFwd += -0.25 * w + 0.3 * h;
    Z.jaw += 0.4 * w + 0.3 * h;
    Z.wing += 0.3 * w + 0.1 * h;
    Z.wingH += 0.2 * w;
    D.prankeH = w;
    D.prankeS = h;
  } else if (art === 'maul') {
    // mit beiden Pranken aufbäumen und niederstampfen
    Z.rear += 0.78 * w - 0.08 * h;
    Z.legsUp += 1.05 * w * (1 - h);
    Z.neckUp += 0.5 * w - 0.6 * h;
    Z.neckFwd += -0.3 * w + 0.7 * h;
    Z.jaw += 0.75 * w + 0.4 * h * (1 - L.nach);
    Z.crouch += 0.72 * h;
    Z.wing += 0.85 * w + 0.55 * h;
    Z.wingH += 0.45 * w - 0.1 * h;
    Z.tailUp += -0.1 * w + 0.2 * h;
  } else if (art === 'tail') {
    // Leib seitlich stellen, dann schleudert die Hüfte den Schwanz herum
    Z.dreh += s * (0.95 * w - 0.8 * h);
    Z.curl += s * (0.34 * w - 0.62 * h);
    Z.twist += s * (-0.22 * w + 0.25 * h);
    Z.crouch += 0.3 * w + 0.12 * h;
    Z.tailUp += 0.12 * w + 0.1 * h;
    Z.neckUp += 0.15 * w;
    Z.jaw += 0.2 * w + 0.45 * h;
    Z.wing += 0.3 * w + 0.45 * h;
    D.peitsche = Math.max(w, h);
  } else {
    // 'fluegel': beide Schwingen hoch, dann nach vorn unten – der Windstoß drückt
    Z.wing += 0.98 * Math.max(w, h);
    Z.wingH += 0.85 * w - 0.35 * h;
    Z.wingS += 0.25 * w - 0.75 * h;
    Z.rear += 0.36 * w - 0.08 * h;
    Z.legsUp += 0.35 * w;
    Z.crouch += 0.45 * h;
    Z.vor += -0.1 * w + 0.18 * h;
    Z.neckUp += 0.5 * w - 0.35 * h;
    Z.neckFwd += -0.25 * w + 0.55 * h;
    Z.jaw += 0.3 * w + 0.75 * h;
  }
}

const _gdP = new THREE.Quaternion(), _gdL = new THREE.Quaternion(), _gdC = new THREE.Quaternion(), _gdA = new THREE.Quaternion(), _gdB = new THREE.Quaternion(), _gdZ = new THREE.Quaternion(), _gdI = new THREE.Quaternion();
const _gdE = new THREE.Euler(), _gdV = new THREE.Vector3(), _gdW = new THREE.Vector3(), _gdH = new THREE.Vector3(), _gdF = new THREE.Vector3(), _gdM1 = new THREE.Vector3(), _gdM2 = new THREE.Vector3();
const _gdT = {}, _gdK = [], _gdOff = [0, 0, 0, 0];
const _gdWq = Array.from({ length: 11 }, () => new THREE.Quaternion());

function gdrAnim3(a, e, dt, corpse, def) {
  const c = bsPrelude3(a, e, dt, corpse, def, GDR_DEF3);
  const { S, now, t } = c;
  const P = S.P, T = S.T, B = a.bones, R = gdrMass3(a.model.gdrW), lg = R.lg;
  const mk = a.bsScale || 0, sc = mk || a.model.scale;
  dt = c.dt;
  const ex = e.x * U3, ez = c.fy * U3, foe = c.foe;
  // Steht das Ziel dicht vor ihm, rückt der Leib nach hinten – sonst stünde die Figur unter seinem Bauch und wäre nicht
  // zu sehen. Der Kopf bleibt vorn beim Gegner (nur das Bild, der Kampfkreis bleibt am Ort)
  const wd = foe ? hyp(foe.x - e.x, foe.y - c.fy) * U3 : 99;
  a.rueck = a.rueck == null ? 0 : a.rueck;
  // so weit, dass die Schnauze gerade vor dem Gegner steht (sonst verdeckt der Kopf die Figur); im Kristallschild mittig
  if (!corpse) a.rueck += ((mk || c.shield ? 0 : bwKlemm(2.2 * R.nv * sc + 0.4 - wd, 0, 1.45 * R.nv * sc)) - a.rueck) * (1 - Math.exp(-dt * 2.6));
  const px = ex - Math.sin(a.heading) * a.rueck, pz = ez - Math.cos(a.heading) * a.rueck, KL = corpse ? gdrLage3(a) : null;
  const G = gdrZustand3(a, e, c, px, pz);
  const V = S.V || (S.V = G.V);
  // Zusatzwerte neben den Posen
  const D = { blick: null, kopfTief: 0, kopfX: 0, kopfG: 0, halsG: 0, beben: 0, schuettel: 0, prankeH: 0, prankeS: 0, peitsche: 0 };

  // --- Lage: dem echten Ort weich nach (anlaufen und auslaufen statt sofort volles Tempo) ---
  // (im Sprung und beim Ansturm folgt er straff: Er nimmt in wenigen Bildern Fahrt auf, statt erst stehen zu bleiben und dann
  // auf einen Schlag loszuschießen)
  const kz = c.cast && (c.cast.kind === 'leap' || c.cast.kind === 'charge') ? now - c.cast.t0 - c.cast.d : -1;
  const jagt = !corpse && (e.dash || (kz > -0.05 && kz < 0.6));
  const FX = bwFeder(jagt ? 50 : 15 / Math.pow(Math.max(0.6, sc), 0.45), jagt ? 1 : 0.96).takt(dt);
  bwZieh(G.x, px, FX);
  bwZieh(G.z, pz, FX);
  const lag = jagt ? 3 : 0.32 + 0.12 * sc, ab = Math.hypot(G.x.x - px, G.z.x - pz);
  if (ab > lag) { G.x.x = px + (G.x.x - px) * (lag / ab); G.z.x = pz + (G.z.x - pz) * (lag / ab); }
  const tempo = corpse ? 0 : Math.hypot(G.x.v, G.z.v), vm = tempo / sc;

  // --- Ziele je Zustand ---
  const kast = c.cast;
  let zug = null;
  if (corpse) {
    const u = (now - e.start) * (def.todK || 1);
    if (u < 0.65) Object.assign(T, { rear: 0.5, legsUp: 0.35, neckUp: 1.05, neckFwd: -0.3, kopfX: -0.3, jaw: 1, wing: 0.95, wingH: 0.45, flapAmp: 0.25, flapHz: 2, glow: 0.8, look: 0 });
    else if (u < 1.15) Object.assign(T, { rear: -0.2, crouch: 0.7, neckUp: -0.3, neckFwd: 0.2, jaw: 0.7, wing: 0.9, wingH: 0.1, lie: 0.45, splay: 0.4, droop: 0.3, glow: 0.2, look: 0, roll: 0.05 });
    else {
      const z = G.pranke > 0 ? 1 : -1;
      Object.assign(T, { rear: -0.03, crouch: 0, neckUp: -0.9, neckFwd: 0.75, kopfX: 0, kopfZ: 0.3 * z, jaw: 0.3, wing: 0.66, wingH: -0.42, wingS: 0.1, lie: 1, splay: 1, droop: 1, curl: 0.14 * z, glow: -1, look: 0, roll: 0.17 * z, twist: 0.1 * z });
      D.blick = 0.75 * z;
    }
    if (u > 0.9 && !e.gdAuf) {
      e.gdAuf = true;
      G.y.v -= 1.2;
    }
  } else if (kast) {
    gdrZauber3(kast, now - kast.t0, T, D);
    // Strahl: der Hals biegt sich dorthin, wo er hingeht – der schwere Leib kommt langsamer nach
    if (kast.dir != null && (BS_KMAP3[kast.kind] || kast.kind) === 'line') D.blick = bwKlemm(bwWinkel(kast.dir - a.heading), -1.1, 1.1);
  }
  else if (c.stagger) {
    Object.assign(T, { crouch: 0.62, neckUp: -0.75, neckFwd: 0.25, jaw: 0.42, splay: 0.35, wing: 0.55, wingH: -0.25, droop: 0.35, look: 0.15, curl: 0.1 });
    D.blick = 0.35 * Math.sin(now * 2.1);
    T.kopfZ = 0.16 * Math.sin(now * 1.7);
    T.roll = 0.05 * Math.sin(now * 2.1 + 0.6);
  } else if (c.shield) Object.assign(T, { rear: 0.18, neckUp: 0.95, jaw: 0.55, glow: 0.9, crouch: 0.2, wing: 1, wingH: 0.3 + 0.08 * Math.sin(now * 2.2), look: 0.7 });
  else if (c.roar < 1.95) {
    // Brüllen: tief Luft holen (Hals zum S zurück, Brust weit), dann schnellt der Kopf zum Gegner vor und zieht brüllend
    // einen weiten Bogen: hinauf, zur einen und zur anderen Seite. Brust, Flügel und Schwanz gehen mit, nichts steht still
    const r = c.roar;
    if (r < 0.42) Object.assign(T, { crouch: 0.45, rear: 0.05, neckUp: 0.1, neckFwd: -0.95, kopfX: 0.3, jaw: 0.12, wing: 0.4, wingS: 0.12, look: 0.6, vor: -0.14, glow: 0.3 });
    else {
      const w = bwKlemm((r - 0.42) / 1.1, 0, 1), k = 1 - bwStufe(1.45, 1.95, r);
      const auf = bwStufe(0.06, 0.5, w) * (1 - 0.45 * bwStufe(0.6, 1, w)), q = G.pranke * Math.sin(Math.PI * 1.9 * w) * k;
      Object.assign(T, { rear: (0.2 + 0.27 * auf) * k, legsUp: 0.16 * auf * k, vor: 0.16 * (1 - auf) * k, neckUp: (0.42 + 0.78 * auf) * k, neckFwd: (0.8 - 0.55 * auf) * k + 0.2 * (1 - k), kopfX: (0.1 - 0.4 * auf) * k, kopfZ: 0.15 * q, jaw: r < 1.55 ? 0.94 + 0.1 * Math.sin(r * 12) : 0.15, wing: 0.35 + 0.7 * k, wingH: (0.62 - 0.4 * w) * k, wingS: (0.12 - 0.35 * w) * k, flapAmp: 0.12 * k, flapHz: 1.5, twist: 0.09 * q, roll: 0.03 * q, glow: 0.8 * k, look: 0.5, tailUp: 0.18 * k, curl: -0.28 * q });
      D.beben = 0.8 * bwStufe(0.42, 0.6, r) * (1 - bwStufe(1.35, 1.6, r));
      D.halsG = 0.46 * q;
      D.kopfG += 0.18 * q;
    }
  } else {
    const lauf = bwStufe(0.15, 0.8, vm);
    if (foe) {
      // Kampf: lauernd, Flügel halb gelüftet, atmet schwer
      const w = bwWehen(now * 0.8, G.saat);
      Object.assign(T, { crouch: 0.26 - 0.14 * lauf, neckUp: -0.12 + 0.12 * w, neckFwd: 0.05 + 0.1 * bwWehen(now * 0.9, G.saat + 5), jaw: 0.18 + 0.12 * Math.max(0, bwWehen(now * 0.6, G.saat + 9)), wing: bwMisch(0.2 + 0.06 * w, 0.12, lauf), wingH: 0.1 * (1 - lauf), glow: 0.15, curl: 0.16 * bwWehen(now * 1.5, G.saat + 2) * (1 - lauf), tailUp: 0.08 });
    } else if (lauf < 0.3 && !e.pet3) gdrRuhe3(G, T, now, D, def.einlagen);
    if (lauf > 0.3) {
      G.ein = null;
      G.einAb = Math.max(G.einAb, now + 1.5);
      T.neckUp += -0.12 * lauf;
      T.neckFwd += 0.12 * lauf;
      if (e.dash) Object.assign(T, { wing: 0.4, wingH: 0.25, neckUp: -0.5, neckFwd: 0.6, jaw: 0.5, crouch: 0.2 });
    }
  }
  // Haustier: fliegt hinter seiner Figur her, landet, wenn sie steht
  if (e.pet3) {
    const f = c.moving && tempo > 0.9 ? 1 : 0;
    G.petF = G.petF == null ? 0 : G.petF + (f - G.petF) * Math.min(1, dt * (f ? 5 : 2.2));
    if (G.petF > 0.02) Object.assign(T, { hover: G.petF * 0.42 * a.model.height * (a.model.scale || 1), wing: Math.max(T.wing, G.petF), flapAmp: 0.85 * G.petF, flapHz: 2.6, neckUp: 0.1, neckFwd: 0.35 * G.petF, tailUp: 0.15 });
    else if (!c.moving) gdrRuhe3(G, T, now, D, def.einlagen);
  }

  // Eigenheiten der kleinen Drachen (mobs3d-drachen.js): Tiefflug, Hopser, Sprung
  if (def.ziel3 && !corpse) def.ziel3(T, D, G, c, { vm, tempo, wd, now, sc, e, a });
  else if (corpse && G.kragen) {
    // Kragen der Sonnenwyrm: fällt im Tod halb zusammen
    bwZieh(G.kragen, 0.3, DRA_KRAGENF3.takt(dt));
    draKragenLage3(a, G.kragen.x, 0);
  }

  // --- Nahkampf ---
  const Z = _gdT;
  for (const k in GDR_DEF3) Z[k] = 0;
  const L = corpse ? null : c.sl;
  if (L && !kast && L.an) {
    if (L.neu) {
      G.pranke = -G.pranke;
      G.ein = null;
      G.einAb = now + 3;
    }
    if (!(def.hieb3 && def.hieb3(G, L, S.kind, Z, D, T, now, a, e))) gdrNahkampf3(G, L, S.kind, Z, D);
    if (L.treffer) {
      G.y.v -= S.kind === 'maul' ? 2.4 : S.kind === 'claw' ? 0.8 : 0.4;
      gdrTritt3(a, G, S.kind, sc);
    }
  }
  if (def.anim) def.anim(P, c, e, 'pre', B, a);
  if (G.neu) {
    G.neu = false;
    Object.assign(P, T);
    for (const k in GDR_DEF3) { G.Q[k] = 0; G.QV[k] = 0; V[k] = 0; }
    G.fl.forEach((o) => { o.x = T.wing; });
  }
  bwKanaele(P, V, T, def.tafel || GDR_F3, GDR_F0, dt);
  bwKanaele(G.Q, G.QV, Z, _gdK, GDR_FS, dt);
  const Q = G.Q, W = (k) => P[k] + Q[k];

  // --- Richtung: die Brust geht in die Drehung, das Becken kommt nach ---
  const hv = S.hv || 0;
  const dreh = W('dreh'), h = a.heading + dreh, sh = Math.sin(h), ch = Math.cos(h);

  // --- Schweben ---
  let hover = Math.max(0, P.hover) + (D.hoch || 0);
  if (kast && kast.kind === 'leap') {
    // Sprung: Abdruck kurz vorher, runder Bogen, tiefes Einfedern bei der Landung
    const nach = now - kast.t0 - kast.d, k = (nach + 0.02) / 0.35;
    if (k > 0 && k < 1) hover += Math.pow(Math.sin(Math.PI * k), 1.35) * 2.4;
    if (nach > -0.12 && !G.sprung) { G.y.v += 4; G.sprung = 1; }
    if (k >= 1 && G.sprung === 1) { G.y.v -= 4; G.sprung = 2; }
  } else G.sprung = 0;
  const luft = bwStufe(0.12, 0.7, hover / Math.max(0.6, sc));
  // Haltung folgt dem Abheben weich, die Füße sofort
  G.lw = (G.lw || 0) + (luft - (G.lw || 0)) * (1 - Math.exp(-dt * 14));
  // Landung: der Leib sackt durch und federt
  if (G.luft > 0.5 && luft < 0.5 && !corpse) {
    G.y.v -= 1.9;
    gdrTritt3(a, G, 'landung', sc);
  }
  G.luft = luft;

  // --- Füße ---
  const F0 = G.fuss;
  const lauf = bwStufe(1.6, 3.4, vm), duty = 0.66 - 0.24 * lauf;
  const geht = !corpse && vm > (G.ging ? 0.1 : 0.2) && luft < 0.4;
  const weg = (0.6 + 0.36 * Math.min(1, vm / 2.4) + 0.3 * lauf) * lg;
  const T0 = bwKlemm(weg / (duty * Math.max(0.05, vm)), 0.4, 1.9);
  G.T = G.T && geht && G.ging ? G.T + (T0 - G.T) * Math.min(1, dt * 5) : T0;
  for (let i = 0; i < 4; i++) _gdOff[i] = bwMisch(GDR_GANG3[0][i], GDR_GANG3[1][i], lauf);
  const hebV = Math.max(luft, bwKlemm(W('legsUp') * 1.5, 0, 1)), kl = P.clawUp;
  const klS = G.pranke > 0 ? 0 : 1;
  if (F0) {
    for (let i = 0; i < 4; i++) {
      let f = luft;
      if (i < 2) f = Math.max(f, hebV);
      if (i < 2 && i === klS) f = Math.max(f, bwKlemm(D.prankeH * 2.2, 0, 1), D.prankeS > 0.02 && L.nach < 0.55 ? 1 : 0, bwKlemm(Math.abs(kl) * 2, 0, 1));
      if (corpse) f = Math.max(f, bwStufe(0.25, 0.8, P.lie));
      if (D.pfote && D.pfote.i === i) f = Math.max(f, bwKlemm(D.pfote.k * 1.6, 0, 1));
      F0[i].frei += (f - F0[i].frei) * (1 - Math.exp(-dt * (f > F0[i].frei ? 26 : 13)));
      if (F0[i].frei < 0.015 && f <= 0) F0[i].frei = 0;
    }
  }
  const F = bwFuesse3(G, {
    x: G.x.x, z: G.z.x, h, vx: G.x.v, vz: G.z.v, hv, sc, heim: R.heim, off: _gdOff, T: G.T, duty, geht, hub: (0.2 + 0.1 * lauf) * sc * lg * R.fuss, nah: GDR_NAH3, reich: 0.78 * lg, dur: 0.36 + 0.05 * Math.min(3, sc), schwelle: 0.15, eilig: Math.abs(hv) > 1.1 || Math.abs(Q.dreh) > 0.12 || !!(L && L.an)
  }, dt, now);
  // Fußpunkte im Figurraum
  const fx = _gdFx, fz = _gdFz;
  for (let i = 0; i < 4; i++) {
    const dx = F[i].x - G.x.x, dz = F[i].z - G.z.x;
    fx[i] = (dx * ch - dz * sh) / sc;
    fz[i] = (dx * sh + dz * ch) / sc;
  }

  // --- Gewicht: Brust und Becken schieben sich über die Beine, die gerade tragen ---
  const tr = (i) => (F[i].sw ? 0.12 : 1) * (1 - 0.88 * F[i].frei) + 0.02;
  const w0 = tr(0), w1 = tr(1), w2 = tr(2), w3 = tr(3);
  const am = 1 - G.lw;
  const sv = bwZieh(G.sv, bwKlemm(((w0 * fx[0] + w1 * fx[1]) / (w0 + w1)) * 0.24, -0.16, 0.16) * am, GDR_FL.takt(dt));
  const shi = bwZieh(G.sh, bwKlemm(((w2 * fx[2] + w3 * fx[3]) / (w2 + w3)) * 0.24, -0.16, 0.16) * am, GDR_FL);
  const zv = [fz[0] - R.heim[0][1], fz[1] - R.heim[1][1], fz[2] - R.heim[2][1], fz[3] - R.heim[3][1]];
  // Beine weit auseinander: der Leib sinkt; ein Bein, das sonst nicht hinreicht, zieht ihn weiter herunter
  let reich = 0;
  for (let i = 0; i < 4; i++) {
    const f = F[i];
    if (f.sw || f.frei > 0.3) continue;
    const m = R.bein[i], L0 = (m.l1 + m.l2) * 0.985, dz = Math.max(0, Math.abs(zv[i]) - (zv[i] < 0 ? 0.12 : 0.02)), dx = fx[i] - R.heim[i][0];
    reich = Math.max(reich, m.H.y - m.A.y - Math.sqrt(Math.max(0.12, L0 * L0 - dz * dz - dx * dx)));
  }
  const absenk = (0.1 * (1 - Math.exp(-(zv[0] * zv[0] + zv[1] * zv[1] + zv[2] * zv[2] + zv[3] * zv[3]))) + Math.min(0.3, reich)) * am;
  // stehend verlagert er alle paar Sekunden das Gewicht
  G.ruh = (G.ruh || 0) + ((geht || corpse ? 0 : am) - (G.ruh || 0)) * Math.min(1, dt * 2.5);
  const ruh = G.ruh;
  const kipp = ruh * 0.05 * bwWehen(now * 0.55, G.saat + 3);
  const atemR = (foe ? 0.42 : 0.24) + 0.25 * Math.min(1, vm / 2) + (c.roar < 3 ? 0.25 : 0);
  if (!corpse) G.atem += (dt * atemR) / Math.pow(Math.max(0.4, sc), 0.35);
  const ap = G.atem - Math.floor(G.atem);
  // im Tod klingen Atem, Kopfhaltung und Schwanzwelle aus, statt in einem Bild abzureißen
  const leb = corpse ? Math.exp(-7 * Math.max(0, now - e.start)) : 1;
  const atem = leb * (ap < 0.4 ? bwStufe(0, 0.4, ap) : 1 - bwStufe(0.4, 1, ap));
  const hoehe = bwZieh(G.y, -absenk - 0.3 * lg * W('crouch') - (KL ? KL.y : R.liegt) * W('lie') + 0.012 * atem * am, GDR_FB.takt(dt));

  const rear = W('rear'), twist = W('twist'), roll = W('roll'), beb = D.beben * 0.012 * Math.sin(now * 63);
  const sch = D.schuettel, sp = now * 41;
  const beckG = -0.055 * hv - 0.13 * (zv[2] - zv[3]) * am - 0.2 * twist, brustG = 0.075 * hv - 0.1 * (zv[0] - zv[1]) * am + twist * 0.75;
  const beckR = (F[3].sw ? 0.035 : 0) - (F[2].sw ? 0.035 : 0), brustR = (F[1].sw ? 0.03 : 0) - (F[0].sw ? 0.03 : 0);
  G.rb = (G.rb || 0) + (beckR * am - (G.rb || 0)) * Math.min(1, dt * 9);
  G.rv = (G.rv || 0) + (brustR * am - (G.rv || 0)) * Math.min(1, dt * 9);
  // (Neigung im Flug folgt dem Tempo weich, sonst nickte er beim Landen in einem Bild)
  G.vn = (G.vn || 0) + (Math.min(1, vm / 3) - (G.vn || 0)) * (1 - Math.exp(-dt * 8));
  const flugX = G.lw * (0.3 - 0.45 * G.vn);

  // --- Flügelschlag: Phase, Leib hebt sich im Abschlag ---
  const amp = Math.max(0, P.flapAmp);
  G.flap += dt * P.flapHz * (0.92 + 0.16 * (G.flap - Math.floor(G.flap) < 0.46 ? 1 : 0));
  const fu = G.flap - Math.floor(G.flap);
  const hebe = G.lw * amp * 0.06 * Math.sin((fu - 0.34) * Math.PI * 2);

  // --- Rumpf ---
  const bb = B[GDR.body], bl = B[GDR.lende], bc = B[GDR.chest], liegX = KL ? KL.x * P.lie : 0;
  bb.position.x += shi + kipp * 1.4;
  bb.position.y += hoehe - 0.12 * Math.max(0, rear) * am + hebe;
  bb.position.z += W('vor') - 0.1 * Math.max(0, rear) * am;
  // Stöße (Landen, Hieb) wirken über einige Bilder, sonst kippte der Leib in einem einzigen Bild
  G.yv = (G.yv || 0) + (G.y.v - (G.yv || 0)) * (1 - Math.exp(-dt * 20));
  bb.quaternion.setFromEuler(_gdE.set(-0.6 * rear - flugX + liegX + 0.05 * W('crouch') - 0.25 * (G.yv * 0.05), beckG, G.rb + roll * 0.6 - 0.03 * hv * Math.min(1, vm) - kipp + sch * 0.05 * Math.sin(sp - 2.2), 'YXZ'));
  bl.quaternion.setFromEuler(_gdE.set(-0.16 * rear + 0.04 * W('crouch') + beb, (brustG - beckG) * 0.5 + (sv - shi) * 0.5, (G.rv - G.rb) * 0.5 + roll * 0.2, 'YXZ'));
  bc.quaternion.setFromEuler(_gdE.set(-0.14 * rear + 0.05 * W('crouch') - 0.02 * atem - beb, (brustG - beckG) * 0.5 + (sv - shi) * 0.5, (G.rv - G.rb) * 0.5 + roll * 0.2 + sch * 0.07 * Math.sin(sp - 1.2), 'YXZ'));
  // Brustkorb weitet sich beim Einatmen (eigener Knochen, sonst zöge er Hals und Beine mit)
  const br = 1 + (0.032 + 0.03 * (kast || c.roar < 0.45 ? 1 : 0)) * atem;
  B[GDR.rippen].scale.set(br, 1 + (br - 1) * 0.7, 1);

  // Raumlage von Becken, Lende, Brust (Figurraum)
  _gdP.copy(bb.quaternion);
  _gdM1.copy(bl.position).applyQuaternion(_gdP).add(bb.position);
  _gdL.copy(_gdP).multiply(bl.quaternion);
  _gdM2.copy(bc.position).applyQuaternion(_gdL).add(_gdM1);
  _gdC.copy(_gdL).multiply(bc.quaternion);
  if (KL) { GDR_DECKE3.c.copy(_gdC); GDR_DECKE3.m.copy(_gdM2); }

  // --- Beine ---
  const splay = W('splay'), liegt = W('lie'), hoch = W('legsUp');
  for (let i = 0; i < 4; i++) {
    const b = GDR_BEINE[i], m = R.bein[i], f = F[i], qE = b.v ? _gdC : _gdP;
    const el = b.v ? GDR.chest : GDR.body;
    // Schulterblatt gleitet mit dem Schritt
    const U = B[b.u];
    if (b.v) {
      U.position.z += bwKlemm(zv[i], -0.6, 0.6) * 0.09 * am;
      f.bh = (f.bh || 0) + ((f.sw ? -0.015 : 0.02) * am - (f.bh || 0)) * (1 - Math.exp(-dt * 11));
      U.position.y += f.bh;
    }
    _gdH.copy(U.position).applyQuaternion(qE).add(b.v ? _gdM2 : bb.position);
    void el;
    let y = R.ballen[i] + f.hub / sc - hover / sc, x = fx[i], z = fz[i];
    let gier = bwWinkel(f.gier - h), heb = 0, zeh = 0, fz2 = 0;
    // Ferse löst sich, wenn der Leib über den Fuß hinaus ist
    const ferse = bwKlemm((_gdH.z - m.H.z + m.F.z - z - 0.06) * 1.25, 0, 0.75) * am;
    if (f.sw) {
      const u = f.u;
      heb = 0.85 * bwStufe(0, 0.3, u) * (1 - bwStufe(0.45, 0.92, u)) - 0.16 * bwStufe(0.6, 0.85, u) * (1 - bwStufe(0.9, 1, u));
      zeh = 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.15));
      heb += (1 - bwStufe(0, 0.35, u)) * (f.ab || 0) + bwStufe(0.75, 1, u) * ferse;
    } else { heb = ferse; f.ab = heb; }
    let aussen = b.s * splay * (b.v ? -0.55 : 0.6);
    if (f.frei > 0.002) {
      // Fuß frei: hängen (Flug), angehobene Pranken, Hieb oder liegen
      const k = f.frei, zeh0 = zeh;
      let lh = 0.7, lg = 0;
      // im Sturz gleiten die Beine weich aus der freien Haltung in die Lage am Boden (kein Umschalten mitten in der Bewegung)
      const wL = corpse ? bwStufe(0.04, 0.62, liegt) * (1 - bwStufe(0.1, 0.5, luft)) : 0;
      if (wL < 1) {
        const pend = 0.05 * Math.sin(now * 2.6 + i * 1.9) + 0.04 * Math.sin((fu + i * 0.13) * Math.PI * 2) * amp;
        if (b.v) _gdV.set(b.s * 0.05, -0.6 + 0.2 * hoch, 0.1 + 0.42 * hoch + pend).multiplyScalar(R.lg); else _gdV.set(b.s * 0.1, -0.74, -0.36 + pend).multiplyScalar(R.lg);
        lh = b.v ? 0.75 + 0.35 * hoch : 1.15;
        zeh = 0.45;
        if (b.v && i === klS && (D.prankeH > 0.01 || D.prankeS > 0.01)) {
          // Prankenhieb: weit außen hoch, im Bogen nach vorn innen
          const w = D.prankeH, hh = L.nach > 0 ? 1 : D.prankeS, nn = L.nach;
          const q1 = 1 - hh;
          _gdW.set(b.s * (0.42 * q1 * q1 + 2 * q1 * hh * 0.2 - 0.5 * hh * hh), 0.3 * q1 * q1 + 2 * q1 * hh * 0.12 - 0.5 * hh * hh, 0.42 * q1 * q1 + 2 * q1 * hh * 1.0 + 1.0 * hh * hh);
          if (nn > 0) _gdW.y -= 0.35 * bwStufe(0, 0.5, nn);
          _gdW.multiplyScalar(R.lg);
          const mm = Math.max(bwStufe(0, 0.7, w), hh > 0 ? 1 : 0);
          _gdV.lerp(_gdW, mm);
          lh = bwMisch(lh, bwMisch(-0.55, 0.65, hh), mm);
          lg = b.s * mm * (0.35 * q1 - 0.55 * hh);
          fz2 = b.s * mm * (0.35 * q1 - 0.35 * hh);
          zeh = bwMisch(-0.35, 0.5, hh);
        } else if (b.v && i === klS && Math.abs(kl) > 0.02) {
          _gdW.set(b.s * 0.3, 0.12 * kl, 0.62).multiplyScalar(R.lg);
          _gdV.lerp(_gdW, bwKlemm(kl, 0, 1));
          lh = bwMisch(lh, -0.3, bwKlemm(kl, 0, 1));
        }
        if (D.pfote && D.pfote.i === i) {
          // eine Pfote mit eigenem Ziel (kratzen, putzen, tasten), vom Schulter- oder Hüftgelenk aus
          const q = D.pfote;
          _gdV.lerp(_gdW.set(b.s * q.p[0], q.p[1], q.p[2]).multiplyScalar(R.lg), q.k);
          lh = bwMisch(lh, q.h, q.k);
          zeh = bwMisch(zeh, q.z, q.k);
          aussen += b.s * (q.a || 0) * q.k;
        }
        _gdV.applyQuaternion(qE).add(_gdH);
        // nie tiefer als der Boden (liegt beim Schweben um hover unter der Figur)
        const bod = R.ballen[i] - hover / sc;
        if (_gdV.y < bod) _gdV.y = bod;
      }
      if (wL > 0) {
        // die Beine rutschen weg: je Paar eins lang gestreckt (vorn nach vorn, hinten nach hinten), das andere angewinkelt
        const lang = b.s * (G.pranke > 0 ? 1 : -1) < 0, Q = b.v ? (lang ? GDR_LIEGB3.vl : GDR_LIEGB3.vk) : lang ? GDR_LIEGB3.hl : GDR_LIEGB3.hk;
        _gdW.set(b.s * (Math.abs(m.H.x) + Q[0] * R.lg), Q[1], m.H.z + Q[2] * R.lg);
        if (wL < 1) _gdV.lerp(_gdW, wL); else _gdV.copy(_gdW);
        lh = bwMisch(lh, Q[3], wL); zeh = bwMisch(zeh, Q[4], wL); lg = bwMisch(lg, b.s * Q[5], wL);
        aussen = bwMisch(aussen, b.s * Q[6], k * wL);
      }
      x = bwMisch(x, _gdV.x, k); y = bwMisch(y, _gdV.y, k); z = bwMisch(z, _gdV.z, k);
      if (b.v && wL < 1) {
        // Hebt er die Pranke, führt der Weg vorn um die Schulter herum, nicht durch sie hindurch (sonst schlägt der Ellbogen um)
        const nah = 1 - Math.hypot(x - _gdH.x, y - _gdH.y, z - _gdH.z) / (0.62 * R.lg);
        if (nah > 0) { z += 0.8 * nah * R.lg * k * (1 - wL); x += b.s * 0.25 * nah * R.lg * k * (1 - wL); }
      }
      heb = bwMisch(heb, lh, k);
      gier = bwMisch(gier, lg + (beckG + brustG) * 0.5, k);
      zeh = bwMisch(zeh0, zeh, k);
    }
    _gdF.set(x, y, z);
    _gdA.setFromEuler(_gdE.set(heb, gier, fz2, 'YXZ'));
    if (f.sw || f.frei > 0) {
      // Ein hoch angezogener Fuß bleibt unter dem Schulter- oder Hüftgelenk: Bei kurzen Beinen käme er sonst mitten hindurch, und
      // das ganze Bein schlüge um
      _gdV.copy(m.fuss).applyQuaternion(_gdA).add(_gdF).sub(_gdH);
      const nah = 0.5 * (m.l1 + m.l2) - _gdV.length();
      if (nah > 0) _gdF.y = y = Math.max(R.ballen[i] - hover / sc, y - 1.5 * nah * (1 - bwStufe(0, 0.3, liegt)));
    }
    // Zehen bleiben flach, solange der Fuß steht
    // (und hängen beim Heben nur so weit herab, dass die Krallen nicht in den Boden tauchen)
    const hz = Math.max(f.sw ? bwStufe(0, 0.2, f.u) * (1 - bwStufe(0.7, 1, f.u)) : 0, bwStufe(0.12, 0.45, f.frei)), zg3 = zeh + 0.65 * heb * hz, zk = Math.min(zg3, Math.asin(bwKlemm((y + hover / sc - 0.03) / R.zeh[i], 0, 1)) + 0.02);
    zeh = KL ? bwMisch(zk, zeh, bwStufe(0.1, 0.5, f.frei)) : zk;
    _gdB.setFromEuler(_gdE.set(zeh, gier, 0, 'YXZ'));
    bwBein3(m, U, B[b.l], B[b.f], B[b.z], _gdH, qE, _gdF, _gdA, _gdB, aussen);
  }

  // --- Blick: Kopf springt voraus, Hals folgt langsam ---
  let zg = 0, zp = 0, nahK = 0;
  const look = W('look');
  if (D.blick != null) { zg = D.blick; zp = D.kopfTief; }
  else if (foe && look > 0.05) {
    zg = bwKlemm(bwWinkel(Math.atan2(foe.x - e.x, foe.y - e.y) - h), -1.3, 1.3) * look;
    // Abstand vom Leib: weit weg nur leicht nach unten, dicht davor zieht er den Hals zum S zurück und schaut herab
    const wl = wd + a.rueck;
    zp = bwKlemm(Math.atan2((R.ky + hover / sc) * sc - 0.9, Math.max(0.6, wl - R.kz * sc)) - 0.2, 0, 0.95) * look * 0.62;
    nahK = bwKlemm((2.75 * R.nv * sc - wl) / (1.6 * R.nv * sc), 0, 1) * look * am;
  } else if (!corpse) {
    const z = G.bz;
    if (now > z.bis) {
      z.bis = now + 1.1 + Math.random() * 2.8;
      z.g = (Math.random() * 2 - 1) * (geht ? 0.35 : 0.85);
      z.p = Math.random() * 0.4 - 0.12;
    }
    zg = z.g * look + (geht ? bwKlemm(hv * 0.35, -0.5, 0.5) : 0);
    zp = z.p * look;
  }
  zg += D.halsG - brustG * 0.8;
  const ng = bwZieh(G.ng, zg * 0.66, GDR_FN.takt(dt));
  // Zucken bei harten Treffern (höchstens alle 1,1 s)
  const bz = e.hitFlash || 0;
  if (bz > G.blitz + 0.05 && now > G.zuckAb && !corpse) {
    G.zuckAb = now + 1.1;
    const s = Math.random() < 0.5 ? 1 : -1;
    G.hals[0][2].v += s * 1.1;
    G.hals[0][0].v += 0.8;
  }
  G.blitz = bz;

  // --- Hals: jedes Glied folgt dem vorigen ---
  const nahH = bwZieh(G.nh || (G.nh = bwWert(0)), nahK, GDR_FN);
  const upZ = W('neckUp') + 0.3 * nahH, vorZ = W('neckFwd') - 0.62 * nahH * (1 - 0.5 * bwKlemm(Q.neckFwd, 0, 1));
  const Fh = GDR_FH.takt(dt);
  let vu = upZ + 0.05 * atem + 0.05 * bwWehen(now, G.saat + 7) * ruh, vv = vorZ, vg = ng;
  // Haltung des Rumpfs ausgleichen, damit der Kopf nicht mitkippt
  const brX = -0.6 * rear - 0.16 * rear - 0.14 * rear - flugX + 0.14 * W('crouch');
  let sumX = brX, sumY = 0;
  const NU = [-0.17, -0.17, -0.1, -0.01, 0.07], NV = [0.37, 0.3, 0.1, -0.12, -0.24], NR = [-0.34, -0.3, 0.04, 0.27, 0.22], NG = [0.16, 0.2, 0.24, 0.22, 0.18], NA = [0.28, 0.24, 0.16, 0.1, 0.05];
  const droop = P.droop;
  // Nicken im Gang: der Kopf hält still, der Hals gleicht aus
  G.nk = (G.nk || 0) + ((geht ? 0.03 : 0) - (G.nk || 0)) * (1 - Math.exp(-dt * 8));
  const nick = G.nk * Math.sin(G.cyc * Math.PI * 4 + 0.8);
  for (let i = 0; i < 5; i++) {
    const [ou, ov, og] = G.hals[i];
    vu = bwZieh(ou, vu, Fh);
    vv = bwZieh(ov, vv, Fh);
    vg = bwZieh(og, vg, Fh);
    const N = B[GDR.hals[i]];
    let x = NU[i] * vu + (vv > 0 ? NV[i] : -NR[i]) * vv - brX * NA[i] + nick * (i < 2 ? 1 : -0.6) + beb * (i & 1 ? 1.6 : -1.6);
    const y = NG[i] * vg * 1.0 + sch * 0.13 * Math.sin(sp - 0.7 * (5 - i) * 0.5) + 0.1 * droop * (i > 1 ? 1 : 0.3);
    x = bwKlemm(x, -0.7, 0.7);
    N.quaternion.setFromEuler(_gdE.set(x, y, sch * 0.16 * Math.sin(sp - 0.55 * (4 - i)) - 0.12 * y, 'YXZ'));
    sumX += x;
    sumY += y;
  }
  // tot: Hals und Kopf sinken auf den Boden, der Kopf kommt auf der Wange zu liegen
  const kLieg = corpse ? bwStufe(0.2, 0.85, P.lie) : 0, HL = kLieg ? KL.halsQ[G.pranke > 0 ? 0 : 1] : null;
  if (HL) {
    _gdI.copy(_gdC);
    for (let i = 0; i < 5; i++) _gdI.multiply(B[GDR.hals[i]].quaternion.slerp(_gdZ.copy(_gdI).conjugate().multiply(HL[i]), kLieg));
  }
  const kg = bwZieh(G.kg, bwKlemm(zg - sumY * 0.9 + D.kopfG, -0.75, 0.75), (def.kopfF || GDR_FK).takt(dt));
  const kp = bwZieh(G.kp, zp + D.kopfX, def.kopfF || GDR_FK);
  const KB = B[GDR.head];
  KB.quaternion.setFromEuler(_gdE.set(bwKlemm(W('kopfX') + kp - leb * sumX * 0.86 - 0.04 * atem + beb * 2.2, -1.35, 1.35), kg + sch * 0.2 * Math.sin(sp), W('kopfZ') - 0.18 * kg + sch * 0.3 * Math.sin(sp + 0.5), 'YXZ'));
  if (HL) KB.quaternion.slerp(_gdZ.copy(_gdI).conjugate().multiply(HL[5]), kLieg);
  B[GDR.jaw].rotation.x = 0.6 * bwKlemm(W('jaw') + 0.035 * (1 - atem), 0, 1.12) + (D.beben > 0.2 ? 0.02 * Math.sin(now * 47) : 0);

  // --- Schwanz: Kette in Weltrichtungen, jedes Glied zieht das nächste nach ---
  const curl = W('curl'), tu = W('tailUp');
  const FG = D.peitsche > 0.25 ? GDR_SWZ3S : GDR_SWZ3;
  let vorG = h + beckG, vorP = 0, ty = bb.position.y + hover / sc;
  let lastP = _gdBeckX(bb.quaternion);
  const wA = G.wA = (G.wA || 0) + ((geht ? 0.085 + 0.03 * lauf : corpse ? 0 : 0.05) - (G.wA || 0)) * (1 - Math.exp(-dt * 10));
  const wP = geht ? G.cyc * Math.PI * 2 : now * 1.15 + G.saat;
  for (let i = 0; i < 6; i++) {
    const [og, op] = G.swz[i];
    if (G.lagen < 1) { og.x = vorG; og.v = 0; }
    const pose = curl * (0.55 + 0.13 * i) + wA * (0.55 + 0.16 * i) * Math.sin(wP - i * 0.75) + (geht ? 0 : 0.04 * bwWehen(now * 0.7 - i * 0.3, G.saat + 11)) + sch * 0.18 * Math.sin(sp - 3 - i * 0.7) + 0.07 * droop;
    let g = bwZiehWinkel(og, vorG + pose, FG[i].takt(dt));
    // je Glied höchstens gut 40°, weich begrenzt
    const y = 0.75 * Math.tanh(bwWinkel(g - vorG) / 0.75);
    g = vorG + y;
    // Höhe: hängt an der Welt, nicht am Becken; nie durch den Boden
    let p = bwZieh(op, tu * (i < 3 ? 0.5 : 0.18) - 0.06 * G.yv * (i + 1) * 0.12 - G.lw * 0.1 * (i < 2 ? 1 : 0.3) - (corpse ? P.lie * [0.16, 0.1, 0.04, 0, 0, 0][i] : 0) + vorP * 0.35, GDR_SWZ3P[i].takt(dt));
    const s0 = R.sk[GDR.t[i]], s1 = i < 5 ? R.sk[GDR.t[i + 1]] : R.spitze;
    const dy = s1.y - s0.y, dz = s0.z - s1.z, min = KL ? Math.max(KL.rute[i], KL.rute[Math.min(5, i + 1)]) : 0.1 + 0.02 * (5 - i);
    if (i === 0) ty += (s0.y - R.sk[1].y) * Math.cos(lastP) - (s0.z - R.sk[1].z) * Math.sin(lastP);
    if (kLieg) p = bwMisch(p, bwKlemm(Math.asin(bwKlemm((min - ty) / Math.hypot(dy, dz), -0.8, 0.6)) - Math.atan2(dy, dz), lastP - 0.5, lastP + 0.5), kLieg);
    if (ty + dy * Math.cos(p) + dz * Math.sin(p) < min) p = Math.max(p, Math.asin(bwKlemm((min - ty - dy) / Math.max(0.2, dz), -0.9, 0.9)));
    ty += dy * Math.cos(p) + dz * Math.sin(p);
    B[GDR.t[i]].quaternion.setFromEuler(_gdE.set(p - lastP, y, -0.25 * y, 'YXZ'));
    lastP = p;
    vorP = p;
    vorG = g;
  }
  G.lagen++;

  // --- Flügel ---
  gdrFluegel3(B, R, G, W, dt, amp, fu, atem, sch * Math.sin(sp * 1.1), hv, droop, KL, KL ? bwStufe(0.35, 0.95, P.lie) : 0);

  // --- Augen ---
  gdrAugen3(a, G, e, now, corpse, zg);

  if (def.anim) def.anim(P, c, e, 'post', B, a);
  if (typeof HAUT_ZEIT3 !== 'undefined') HAUT_ZEIT3.value = t % 3600;
  const HU = a.mats.lit && a.mats.lit.userData.haut;
  if (HU) HU.uGlutK.value = Math.max(0, (corpse ? 1 - bwStufe(0.8, 2.4, now - e.start) : 1) * (1 + 0.9 * Math.max(0, P.glow) + 0.35 * atem));
  c.wind = L ? Math.max(L.hol, L.hieb * (L.nach > 0 ? 0 : 1)) : 0;
  bsPlace3(a, e, c, def, hover, P.glow, corpse ? px : G.x.x, corpse ? pz : G.z.x, h);
  return S;
}
const _gdFx = [0, 0, 0, 0], _gdFz = [0, 0, 0, 0];
// Neigung des Beckens (Drehung um die Querachse) aus der Drehung
const _gdBeckX = (q) => Math.atan2(2 * (q.w * q.x + q.y * q.z), 1 - 2 * (q.x * q.x + q.y * q.y));

const GDR_Z = new THREE.Vector3(0, 0, 1), GDR_Y = new THREE.Vector3(0, 1, 0), GDR_X = new THREE.Vector3(1, 0, 0);
const GDR_FLF = [bwFeder(17, 0.85), bwFeder(14, 0.8), bwFeder(12, 0.75), bwFeder(10.5, 0.7)];
// Stellung im Schlag: 1 oben … −1 unten (Abschlag 46 % der Zeit)
function gdrSchlagPos(u) {
  u -= Math.floor(u);
  return u < 0.46 ? Math.cos((Math.PI * u) / 0.46) : -Math.cos((Math.PI * (u - 0.46)) / 0.54);
}
// Aufschlag 0…1…0 (Flügel schmal)
function gdrAufschlag(u) {
  u -= Math.floor(u);
  return u < 0.46 ? 0 : Math.sin((Math.PI * (u - 0.46)) / 0.54);
}
function gdrFluegel3(B, R, G, W, dt, amp, u, atem, sch, hv, droop, KL, liegt) {
  // Öffnung wandert von der Schulter zu den Fingerspitzen
  let o = W('wing');
  const oo = _gdOo;
  for (let i = 0; i < 4; i++) oo[i] = o = bwZieh(G.fl[i], o, GDR_FLF[i].takt(dt));
  const auf = W('wingH') + (0.42 * amp + 0.35 * Math.max(0, W('rear'))) * (1 - G.luft), vorn = W('wingS');
  const offen = bwKlemm(oo[1], 0, 1);
  // angelegt wippen die Schwingen mit dem Leib
  const wipp = -0.045 * G.yv * (1 - 0.5 * offen) + 0.012 * atem + 0.05 * sch;
  const p0 = gdrSchlagPos(u), p1 = gdrSchlagPos(u - 0.07), p2 = gdrSchlagPos(u - 0.14), p3 = gdrSchlagPos(u - 0.21);
  const A = amp * 0.6;
  const t0 = auf + 0.14 * amp + A * p0 + wipp, t1 = t0 * 0.35 + A * 0.75 * p1 + auf * 0.45 + 0.08 * amp + wipp, t2 = t1 * 0.4 + A * 0.75 * p2 + auf * 0.4, t3 = t2 * 0.55 + A * 0.62 * p3 + auf * 0.2 - 0.22 * droop * offen;
  const bausch = amp * 0.3 * (p2 - p0) + 0.05 * bwWehen(G.at * 1.4, G.saat + 4) * offen - 0.12 * vorn * offen;
  const s0 = vorn * 0.55 - amp * 0.16 * Math.sin(u * Math.PI * 2), s1 = vorn * 0.75 - amp * 0.2 * Math.sin((u - 0.08) * Math.PI * 2);
  const kn = [oo[0] - amp * 0.12 * gdrAufschlag(u - 0.02), oo[1] - amp * 0.2 * gdrAufschlag(u - 0.05), oo[2] - amp * 0.3 * gdrAufschlag(u - 0.08), oo[3] - amp * 0.34 * gdrAufschlag(u - 0.11)];
  for (let s = 0; s < 2; s++) {
    const sx = s ? -1 : 1, Fa = R.falt[s], q = _gdWq;
    const dre = sx * 0.05 * hv, zus = G.eins ? G.eins[s] : 0, off = zus ? bwKlemm(offen + zus, 0, 1) : offen;
    for (let i = 0; i < 11; i++) {
      const st = i === 0 ? 0 : i === 1 ? 1 : i === 2 ? 2 : i < 7 ? 2 : 3;
      const f = i < 3 ? 0 : (i - 3) & 3;
      // kleine Unterschiede je Finger, damit der Fächer nicht wie eine Platte wirkt
      const k = kn[st === 3 ? 3 : st] - (i >= 3 ? 0.03 * f * (1 - offen) : 0);
      q[i].set(0, 0, 0, 1).slerp(Fa[i], bwKlemm(1 - k - zus, -0.1, 1));
      const th = (i === 0 ? t0 : i === 1 ? t1 : i < 7 ? t2 : t3) * (0.25 + 0.75 * off) + dre;
      const sw = i === 0 ? s0 : s1;
      if (sw) q[i].premultiply(_gdA.setFromAxisAngle(GDR_Y, sx * sw * offen));
      if (i >= 3 && f > 0) q[i].premultiply(_gdA.setFromAxisAngle(GDR_X, bausch * (0.35 + 0.3 * f) * (i > 6 ? 1.6 : 1) * offen));
      q[i].premultiply(_gdA.setFromAxisAngle(GDR_Z, sx * th));
    }
    if (liegt) gdrDecke3(KL, s, q, liegt, sx * G.pranke > 0 ? 0.32 : -0.12);
    const arm = B[GDR.arm[s]], unt = B[GDR.unter[s]], hand = B[GDR.hand[s]];
    arm.quaternion.copy(q[0]);
    unt.quaternion.copy(q[0]).conjugate().multiply(q[1]);
    hand.quaternion.copy(q[1]).conjugate().multiply(q[2]);
    // Schwungfedern am Ellbogen: halb wie der Leib, halb wie die letzte Handschwinge gerichtet
    if (R.ell) B[R.ell[s]].quaternion.copy(q[1]).conjugate().multiply(_gdA.identity().slerp(q[6], 0.5).premultiply(_gdB.setFromAxisAngle(GDR_X, -0.42 * liegt)));
    _gdI.copy(q[2]).conjugate();
    for (let i = 0; i < 4; i++) {
      B[GDR.f[s][i]].quaternion.copy(_gdI).multiply(q[3 + i]);
      B[GDR.g[s][i]].quaternion.copy(q[3 + i]).conjugate().multiply(q[7 + i]);
    }
  }
}
const _gdOo = [0, 0, 0, 0];

// Staub: bei Landung unter allen Füßen, beim Stampfen vorn, beim Prankenhieb unter der Pranke
function gdrTritt3(a, G, art, sc) {
  if (!G.fuss || a.bsScale) return;
  const gr = 0.75 * Math.pow(sc, 0.8);
  if (art === 'landung') for (let i = 0; i < 4; i++) bwStaub3(G.fuss[i].x, G.fuss[i].z, gr, 3, 1.1);
  else if (art === 'maul') for (let i = 0; i < 2; i++) bwStaub3(G.fuss[i].x, G.fuss[i].z, gr * 1.15, 4, 1.3);
  else if (art === 'claw') { const f = G.fuss[G.pranke > 0 ? 0 : 1]; bwStaub3(f.x, f.z, gr * 0.8, 3); }
}
// Lider: blinzeln alle paar Sekunden, beim Ausholen schmal, beim Brüllen weit; das Auge folgt dem Ziel
function gdrAugen3(a, G, e, now, corpse, zg) {
  const L = G.lid;
  let auf = 0;
  if (corpse) auf = -bwStufe(0.7, 1.5, now - (e.start || now));
  else if (!(e.frozen > now)) {
    if (now >= L.next) {
      L.t0 = now;
      L.next = now + (Math.random() < 0.18 ? 0.32 : 2.4 + Math.random() * 3.8);
    }
    const u = (now - L.t0) / 0.2;
    if (u >= 0 && u < 1) auf = -Math.sin(Math.PI * u);
    if (e.windup > 0) auf = Math.min(auf, -0.18);
    if ((e.hitFlash || 0) > 0.25) auf = Math.min(auf, -0.55);
    if (e.stun > 0) auf = Math.min(auf, -0.4);
    if (now - (e.bsRoar || e.aelRoar || -99) < 1.5) auf = Math.max(auf, 0.5);
  }
  L.w = L.w == null ? auf : L.w + (auf - L.w) * 0.6;
  // Drehung um die Längsachse des Auges: links nach außen unten = −z
  const X = a.model.auge || GDR_AUGE3, w = L.w < 0 ? L.w * (X[2] + 0.72) : L.w * 0.45;
  for (let s = 0; s < 2; s++) {
    const sx = s ? -1 : 1, b = a.bones[s ? GDR.lidR : GDR.lidL];
    b.quaternion.setFromAxisAngle(_gdV.set(sx * X[0], 0, X[1]), sx * (w + X[2]));
  }
  if (a.model.eyeB) {
    const g = bwKlemm(zg - G.kg.x - G.ng.x, -0.4, 0.4) * 0.45;
    for (const i of a.model.eyeB) if (a.bones[i]) a.bones[i].rotation.y = g;
  }
}
// Maul (Welt) und Blickrichtung, für Atem und Brüllen
function gdrMaul3(a, out, dir) {
  const p = (a.model.gdPts || GDR_PTS3).mouth, r = a.model.rig[p[0]].pos;
  out.set(p[1][0] - r[0], p[1][1] - r[1], p[1][2] - r[2]);
  a.bones[p[0]].localToWorld(out);
  if (dir) dir.set(0, -0.24, 0.97).transformDirection(a.bones[GDR.head].matrixWorld);
  return out;
}
// Drehachse der Lider und ihre Ruhestellung; Köpfe mit anders sitzenden Augen bringen eigene Werte mit (model.auge)
const GDR_AUGE3 = [Math.sin(0.36), Math.cos(0.36), 0.3];
