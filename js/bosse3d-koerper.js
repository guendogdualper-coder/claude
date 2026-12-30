'use strict';
// Körper der zweibeinigen Bosse (seit 16.78): ein Leib aus einem Stück mit echten Muskeln (tools/blender/huene.py) statt
// Röhren und Kugeln. Ein einziges Modell („Hüne“) reicht für alle: bkoLeib3 rechnet es auf die Gelenke, Leibbreiten und
// Glieddicken jedes Bosses um. Der Rumpf wird je Höhe in Breite und Tiefe gestreckt, Arme und Beine laufen längs ihrer
// Knochen, dazwischen gehen beide nach den Knochengewichten ineinander über – Schulter und Hüfte sind so ohne Naht.
// Hände (Faust um einen Griff, offene Hand) und nackte Füße sind eigene Netze, die am Gelenk ansetzen.
// Gespeichert ist die linke Hälfte; die rechte entsteht hier durch Spiegeln.

const BKO_NETZ3 = new Map();
// Dreht v so, wie die Richtung a zur Richtung b gedreht werden muss (kürzester Weg); a, b Einheitsvektoren
function bkoDreh3(a, b, x, y, z, out) {
  const c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const wx = a[1] * b[2] - a[2] * b[1], wy = a[2] * b[0] - a[0] * b[2], wz = a[0] * b[1] - a[1] * b[0];
  const k = 1 / (1 + Math.max(-0.98, c)), d = wx * x + wy * y + wz * z;
  out[0] = x * c + (wy * z - wz * y) + wx * d * k;
  out[1] = y * c + (wz * x - wx * z) + wy * d * k;
  out[2] = z * c + (wx * y - wy * x) + wz * d * k;
}
// Normalen aus den Dreiecken (Ecken auf der Mitte ohne seitlichen Anteil)
function bkoFlaeche3(pos, idx, n) {
  const g = new Float32Array(n * 3);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const i of [a, b, c]) { g[i] += x; g[i + 1] += y; g[i + 2] += z; }
  }
  return g;
}
const bkoNorm3 = (g, i, mitte, out) => {
  const x = mitte ? 0 : g[i], y = g[i + 1], z = g[i + 2], l = Math.hypot(x, y, z) || 1;
  out[0] = x / l; out[1] = y / l; out[2] = z / l;
};
// Halbes Netz entpacken und einmal vorbereiten: Anteil an Arm und Bein, Flächennormalen der Vorlage
function bkoNetz3(name) {
  let q = BKO_NETZ3.get(name);
  if (q) return q;
  const d = BLENDER3[name], r = blRoh3(d), n = d.n, k = r.mask.length / n;
  q = { n, k, pos: r.pos, idx: r.idx, bi: r.bi, bw: r.bw, mask: r.mask, nor: null, ng: bkoFlaeche3(r.pos, r.idx, n), x: d.x, mitte: new Uint8Array(n) };
  if (r.nor) {
    q.nor = new Float32Array(n * 3);
    for (let i = 0; i < n * 3; i++) q.nor[i] = r.nor[i] / 127;
  }
  for (let i = 0; i < n; i++) q.mitte[i] = Math.abs(r.pos[i * 3]) < 1.5e-3 ? 1 : 0;
  BKO_NETZ3.set(name, q);
  return q;
}
const bkoStuetz3 = (T, v, c) => {
  // T = [[x, wert…]…] stückweise linear, außen gleichbleibend
  if (v <= T[0][0]) return T[0][c];
  for (let i = 1; i < T.length; i++) if (v <= T[i][0]) {
    const a = T[i - 1], b = T[i];
    return a[c] + ((b[c] - a[c]) * (v - a[0])) / (b[0] - a[0]);
  }
  return T[T.length - 1][c];
};

// Maße des Bosses für die Umrechnung. o: rows (Leibzeilen [y, Mitte z, halbe Breite, vorn, hinten]), arm/leg (Radien an
// Schulter, Mitte, Ellbogen, Mitte, Handgelenk bzw. Hüfte … Knöchel), hand (Faustgröße), fuss (Fußgröße)
const BKO_FAUST = 0.075;
function bkoMass3(J, P, o) {
  const m = BLENDER3.huene.x.mass;
  const Q = P[1];
  const hoch = (a, b, t) => a + (b - a) * t;
  // Höhen: Vorlage -> Boss, an den Gelenken festgemacht
  const yq = [[0.8, 0], [1.02, 0], [1.26, 0], [1.54, 0], [1.79, 0], [1.93, 0], [2.03, 0], [2.3, 0]];
  const yb = [J.hipY - (0.22 * (J.waistY - J.hipY)) / 0.24, J.hipY, J.waistY, J.chestY, J.shY, J.neckY, J.headY];
  yb.push(J.headY + (0.27 * (J.headY - J.neckY)) / 0.1);
  yq.forEach((q, i) => { q[1] = yb[i]; });
  // Breiten und Tiefen: Verhältnis Boss / Vorlage je Höhe; an den Schultern zählt der Abstand der Schultergelenke
  const Z = m.leib, R = o.rows, verh = [];
  const kl = (v) => Math.max(0.35, Math.min(2.6, v));
  for (const [y, cz, hw, fr, bk] of Z) {
    const Y = bkoStuetz3(yq, y, 1);
    const w = bkoStuetz3(R, Y, 2), f = bkoStuetz3(R, Y, 3), b = bkoStuetz3(R, Y, 4), c = bkoStuetz3(R, Y, 1);
    let kw = kl(w / hw), kf = kl(f / fr), kb = kl(b / bk);
    const ks = J.shX / m.schulter[0];
    if (y > 1.6 && y < 1.95) kw = hoch(kw, ks, y < 1.7 ? 0.45 : 1);
    if (y >= 1.95) kw = kl((w * (o.hals || 1)) / 0.142);
    verh.push([y, kw, kf, kb, cz, c]);
  }
  // an Hals und Kapuze sind die Zeilen der Bosse sehr unterschiedlich: Übergang glätten
  for (let r = 0; r < 2; r++) {
    const alt = verh.map((v) => v.slice());
    for (let i = 1; i < verh.length - 1; i++) for (const c of [1, 2, 3, 5]) verh[i][c] = alt[i][c] * 0.5 + (alt[i - 1][c] + alt[i + 1][c]) * 0.25;
  }
  // Glieder: sichtbares Handgelenk dort, wo die Hand ansetzt (die Griffmitte liegt fest)
  const hs = (o.hand || 0.1) / BKO_FAUST;
  const G = bsLerp3(Q.W, Q.Hd, 0.5);
  const hl = Math.hypot(Q.Hd[0] - Q.W[0], Q.Hd[1] - Q.W[1], Q.Hd[2] - Q.W[2]) || 1;
  const hd = [(Q.Hd[0] - Q.W[0]) / hl, (Q.Hd[1] - Q.W[1]) / hl, (Q.Hd[2] - Q.W[2]) / hl];
  const Wv = [G[0] - hd[0] * hs * 0.108, G[1] - hd[1] * hs * 0.108, G[2] - hd[2] * hs * 0.108];
  const ar = o.arm || [0.15, 0.13, 0.1, 0.1, 0.075], lr = o.leg || [0.17, 0.15, 0.11, 0.1, 0.075];
  const fk = o.armK || [0.92, 0.85, 0.82, 0.88, 1], bk = o.beinK || [0.96, 0.9, 0.85, 0.92, 0.92];
  const ra = m.rarm, rb = m.rbein;
  const seg = (a, b, A, B, st, gr, vor) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    return { a, A, l, L, t: b.map((v, i) => (v - a[i]) / l), T: B.map((v, i) => (v - A[i]) / L), st, gr, vor };
  };
  const e = (ar[2] * fk[2]) / ra[2], kn = (lr[2] * bk[2]) / rb[2];
  const fs = o.fuss ? o.fuss * 0.056 : lr[4];
  return {
    m, yq, verh, hs, G, hd, Wv,
    up: seg(m.schulter, m.ellbogen, Q.S, Q.E, [[0.05, (ar[0] * fk[0]) / ra[0]], [0.5, (ar[1] * fk[1]) / ra[1]], [1, e]], [[0, ar[0]], [0.5, ar[1]], [1, ar[2]]], 1),
    fo: seg(m.ellbogen, m.handgelenk, Q.E, Wv, [[0, e], [0.42, (ar[3] * fk[3]) / ra[3]], [0.96, (0.053 * hs * fk[4]) / ra[4]]], [[0, ar[2]], [0.45, ar[3]], [0.9, Math.max(ar[4], 0.06 * hs)]], 0),
    th: seg(m.huefte, m.knie, Q.H, Q.K, [[0.05, (lr[0] * bk[0]) / rb[0]], [0.5, (lr[1] * bk[1]) / rb[1]], [1, kn]], [[0, lr[0]], [0.5, lr[1]], [1, lr[2]]], 1),
    sh: seg(m.knie, m.knoechel, Q.K, Q.A, [[0, kn], [0.42, (lr[3] * bk[3]) / rb[3]], [0.96, (fs * bk[4]) / rb[4]]], [[0, lr[2]], [0.45, lr[3]], [0.9, Math.max(fs * 1.1, lr[4])]], 0),
    J, R, hipR: lr[0], eng: o.eng || 1, glatt: o.glatt || 0, bauch: o.bauch || null, rock: o.rock || 0,
    // o.kuppe: Schulterkuppen so hoch wie der Leib daneben (sonst stehen sie bei dicken Armen als Zipfel über den Nacken)
    kuppe: o.kuppe ? Math.min(1, (o.kuppe * (J.neckY - J.shY)) / (m.hals[1] - m.schulter[1]) / ((ar[0] * fk[0]) / ra[0])) : 1
  };
}
const _bkoD = [0, 0, 0];
// Weiche Grenze: bis 0,88 frei, darüber immer enger, nie über g. Rüstung, Gürtel und Stulpen der Bosse sitzen genau auf der
// früheren glatten Form; ein Muskel darf sich darunter wölben, aber nicht hindurchstoßen
const bkoEng3 = (e, g) => (e < 0.88 * g ? e : 0.88 * g + 0.12 * g * (1 - Math.exp(-(e - 0.88 * g) / (0.12 * g))));
function bkoGlied3(s, x, y, z, w, out, kuppe = 1) {
  const rx = x - s.a[0], ry = y - s.a[1], rz = z - s.a[2], t = s.t;
  const al = rx * t[0] + ry * t[1] + rz * t[2], u = al / s.l, k = bkoStuetz3(s.st, u, 1);
  bkoDreh3(t, s.T, rx - al * t[0], ry - al * t[1], rz - al * t[2], _bkoD);
  let q = k;
  const r = Math.hypot(_bkoD[0], _bkoD[1], _bkoD[2]) * k, gr = bkoStuetz3(s.gr, u, 1), ein = s.vor ? hautStufe3(0.15, 0.45, u) : 1;
  if (r > 0.88 * gr && ein > 0) q = k * (1 + (bkoEng3(r / gr, 1.03) / (r / gr) - 1) * ein);
  const L = u < 0 ? al * k * kuppe : u > 1 ? s.L + (al - s.l) * k : u * s.L;
  out[0] += (s.A[0] + s.T[0] * L + _bkoD[0] * q) * w;
  out[1] += (s.A[1] + s.T[1] * L + _bkoD[1] * q) * w;
  out[2] += (s.A[2] + s.T[2] * L + _bkoD[2] * q) * w;
}

// Lage aller Ecken der linken Hälfte im Boss. Knochen der Vorlage: 1 Becken, 2 Bauch, 3 Brust, 4 Hals, 5 Kopf, 7/8/9 Arm,
// 13/14/15 Bein, 36 halbe Schulter
function bkoForm3(q, M) {
  const pos = new Float32Array(q.n * 3), o = [0, 0, 0], J = M.J;
  for (let i = 0; i < q.n; i++) {
    const x = q.pos[i * 3], y = q.pos[i * 3 + 1], z = q.pos[i * 3 + 2];
    let up = 0, fo = 0, th = 0, sh = 0, leib = 0;
    for (let c = 0; c < 4; c++) {
      const w = q.bw[i * 4 + c] / 255;
      if (!w) continue;
      const b = q.bi[i * 4 + c];
      if (b < 6) leib += w;
      else if (b === 7) up += w;
      else if (b === 36) { up += w / 2; leib += w / 2; }
      else if (b < 10) fo += w;
      else if (b === 13) th += w;
      else sh += w;
    }
    o[0] = o[1] = o[2] = 0;
    if (leib > 0) {
      const V = M.verh, kw = bkoStuetz3(V, y, 1), cz = bkoStuetz3(V, y, 4), cb = bkoStuetz3(V, y, 5), dz = z - cz;
      // vorn und hinten verschieden tief, weich ineinander
      const s = Math.max(0, Math.min(1, 0.5 + dz / 0.16)), kz = bkoStuetz3(V, y, 3) * (1 - s) + bkoStuetz3(V, y, 2) * s;
      o[0] += x * kw * leib;
      o[1] += bkoStuetz3L(M.yq, y) * leib;
      o[2] += (cb + dz * kz) * leib;
    }
    if (up > 0) bkoGlied3(M.up, x, y, z, up, o, M.kuppe);
    if (fo > 0) bkoGlied3(M.fo, x, y, z, fo, o);
    if (th > 0) bkoGlied3(M.th, x, y, z, th, o);
    if (sh > 0) bkoGlied3(M.sh, x, y, z, sh, o);
    if (up + fo < 0.5 && y > 0.8 && y < 1.75) bkoLeibEng3(M, o, up + fo);
    if ((M.glatt || M.bauch) && leib > 0.3 && th + sh < 0.5) bkoGlatt3(M, o, leib);
    if (M.rock && o[1] < M.rock[0] && o[1] > M.rock[1]) {
      // unter Schurz und Mantel schlanker, damit nichts durch den Stoff sticht
      const k = 1 - 0.15 * hautStufe3(M.rock[0], M.rock[0] - 0.07, o[1]) * hautStufe3(M.rock[1], M.rock[1] + 0.12, o[1]);
      o[2] *= k;
      if (th > 0.5) o[0] = J.hipX + (o[0] - J.hipX) * k;
      else o[0] *= k;
    }
    pos[i * 3] = q.mitte[i] ? 0 : Math.max(0.0015, o[0]);
    pos[i * 3 + 1] = o[1];
    pos[i * 3 + 2] = o[2];
  }
  return pos;
}
// Dicker Bauch (seit 16.80, o.bauch = [unten, oben, Stärke]): dort folgt der Leib der glatten Form (rows), statt Muskeln weiches Fett
const bkoBauch3 = (M, Y) => (M.bauch ? M.bauch[2] * hautStufe3(M.bauch[0] - 0.12, M.bauch[0], Y) * hautStufe3(M.bauch[1] + 0.14, M.bauch[1] - 0.06, Y) : 0);
// Kleidung statt Haut: den Leib zur glatten Form (rows) ziehen, Muskeln verschwinden unter dem Stoff
function bkoGlatt3(M, o, leib) {
  const Y = o[1], R = M.R, J = M.J;
  if (Y > J.neckY) return;
  const k0 = hautStufe3(0.3, 0.9, leib) * Math.max(bkoBauch3(M, Y), M.glatt * hautStufe3(J.neckY, J.shY - 0.06, Y) * hautStufe3(R[0][0], R[0][0] + 0.15, Y));
  const cz = bkoStuetz3(R, Y, 1), dz = o[2] - cz, e = Math.hypot(o[0] / bkoStuetz3(R, Y, 2), dz / bkoStuetz3(R, Y, dz > 0 ? 3 : 4)) || 1e-6;
  const k = 1 + (0.98 / e - 1) * k0;
  o[0] *= k;
  o[2] = cz + dz * k;
}
// Leib und Gesäß an der früheren Leibform (rows) und dem Oberschenkelrohr begrenzen, am Gürtel am engsten
function bkoLeibEng3(M, o, arm) {
  const Y = o[1], R = M.R, J = M.J;
  if (Y < J.hipY - 0.3) return;
  const g = M.eng * (1 + 0.1 * hautStufe3(J.waistY, J.waistY + 0.16, Y)), cz = bkoStuetz3(R, Y, 1), dz = o[2] - cz;
  const eT = Math.hypot(o[0] / bkoStuetz3(R, Y, 2), dz / bkoStuetz3(R, Y, dz > 0 ? 3 : 4)) || 1e-6;
  const lr = M.hipR * (1 - 0.6 * hautStufe3(J.hipY - 0.02, J.hipY + 0.16, Y));
  const eL = Y < J.hipY + 0.16 ? Math.hypot(o[0] - J.hipX, o[2]) / lr || 1e-6 : 9;
  const unten = Y < R[0][0] ? 9 : 1;
  const T = eT * unten <= eL, e = T ? eT * unten : eL;
  if (e <= 0.88 * g) return;
  const k = 1 + (bkoEng3(e, g) / e - 1) * (1 - 2 * arm);
  if (T) { o[0] *= k; o[2] = cz + dz * k; }
  else { o[0] = J.hipX + (o[0] - J.hipX) * k; o[2] *= k; }
}
// wie bkoStuetz3, außerhalb mit der Steigung des letzten Stücks weiter
function bkoStuetz3L(T, v) {
  let i = 1;
  while (i < T.length - 1 && v > T[i][0]) i++;
  const a = T[i - 1], b = T[i];
  return a[1] + ((b[1] - a[1]) * (v - a[0])) / (b[0] - a[0]);
}
// Normalen des feinen Netzes mit der Verformung drehen; glatt: Normalen der umgerechneten Fläche (Kleidung)
function bkoNormalen3(q, pos, glatt0 = 0, bau = null) {
  const g = bkoFlaeche3(pos, q.idx, q.n), out = new Float32Array(q.n * 3), a = [0, 0, 0], b = [0, 0, 0], d = [0, 0, 0];
  for (let i = 0; i < q.n; i++) {
    const j = i * 3;
    bkoNorm3(q.ng, j, q.mitte[i], a);
    bkoNorm3(g, j, q.mitte[i], b);
    bkoDreh3(a, b, q.nor[j], q.nor[j + 1], q.nor[j + 2], d);
    const glatt = bau ? Math.max(glatt0, bau[i]) : glatt0;
    if (glatt) for (let c = 0; c < 3; c++) d[c] += (b[c] - d[c]) * glatt;
    if (q.mitte[i]) d[0] = 0;
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    out[j] = d[0] / l; out[j + 1] = d[1] / l; out[j + 2] = d[2] / l;
  }
  return out;
}

// Haut je Ecke: helle Oberseiten, wolkige Flecken, dunkle Furchen zwischen den Muskeln, helle Grate; dazu das Merkmal
// „haut“ (Poren und Falten, drei-haut.js) und auf Wunsch Glut in den Furchen (C.furchenGlut)
const bkoTon3 = (skin, top, tief, fleck) => [skin, top || lighter(skin, 0.2), tief || darker(skin, 0.38), fleck || tief || darker(skin, 0.2)].map((c) => new THREE.Color(c));
// zonen: [[Farbton, Anteil je Ecke], …] für Arme und Beine in anderer Farbe (Hose, Ärmel, Bocksfell)
function bkoFarben3(n, pos, nor, ao, falte, grat, C, o, vor, zonen) {
  const col = new Float32Array(n * 3), haut = new Uint8Array(n * 4), glanz = new Uint8Array(n);
  const G = bkoTon3(o.torsoCol || C.skin, o.skinTop || C.skinTop, o.torsoCol ? null : C.skinD, o.torsoCol ? null : C.skinF), ba = C.skinB ? new THREE.Color(C.skinB) : null;
  let [h, t, d, f] = G;
  const MT = zonen && zonen.length ? G.map((c) => c.clone()) : null;
  const H = o.hoch || 2.2, sch = o.schatten == null ? 0.3 : o.schatten, gk = C.furchenGlut || 0, rk = C.risse || o.risse || 0, hk = o.haut == null ? 1 : o.haut, mk = o.muskel == null ? 1 : o.muskel;
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ny = nor[i * 3 + 1];
    const m = gdrRausch3(x * 4.2 + 7, y * 3.4, z * 4.2), m2 = gdrRausch3(x * 11 + 3, y * 11, z * 11);
    const fa = (falte ? falte[i] : 0) * mk, gr = (grat ? grat[i] : 0) * mk;
    if (MT) {
      for (let c = 0; c < 4; c++) {
        MT[c].copy(G[c]);
        for (const [T, w] of zonen) if (w[i] > 0) MT[c].lerp(T[c], w[i]);
      }
      [h, t, d, f] = MT;
    }
    let a = Math.max(0, Math.min(1, 0.06 + 0.42 * Math.max(0, ny) + 0.3 * (m - 0.4) + 0.9 * gr));
    let r = h.r + (t.r - h.r) * a, g = h.g + (t.g - h.g) * a, b = h.b + (t.b - h.b) * a;
    if (ba && vor) {
      a = vor[i] * 0.75;
      r += (ba.r - r) * a; g += (ba.g - g) * a; b += (ba.b - b) * a;
    }
    a = hautStufe3(0.5, 0.74, m * 0.65 + m2 * 0.35) * 0.42;
    r += (f.r - r) * a; g += (f.g - g) * a; b += (f.b - b) * a;
    // gemalte Schatten zwischen den Muskeln, Lichter auf den Wülsten, Unterseiten dunkler (das Licht im Spiel ist flach)
    a = Math.min(0.85, fa * 0.95);
    r += (d.r - r) * a; g += (d.g - g) * a; b += (d.b - b) * a;
    const k = (0.42 + 0.64 * ao[i]) * (1 - 0.3 * fa) * (1 + 0.2 * gr) * (1 + 0.5 * Math.min(0.3, ny)) * (1 - sch * (1 - Math.max(0, Math.min(1, y / H))) * 0.55) * (0.95 + 0.1 * m2);
    col[i * 3] = Math.min(1, r * k);
    col[i * 3 + 1] = Math.min(1, g * k);
    col[i * 3 + 2] = Math.min(1, b * k);
    haut[i * 4] = Math.round(255 * hk * (0.62 + 0.3 * m));
    // Glut in den Furchen (furchenGlut), leuchtende Risse in Flecken (risse)
    haut[i * 4 + 1] = Math.round(255 * Math.min(1, Math.max(gk * hautStufe3(0.25, 0.7, fa + 0.35 * (1 - ao[i])), rk * (o.risseAb ? hautStufe3(o.risseAb - 0.1, o.risseAb + 0.15, y) : 1) * hautStufe3(0.46, 0.66, gdrRausch3(x * 2.6 + 3.7, y * 2.2, z * 2.6 + 1.1)))));
    haut[i * 4 + 3] = 255;
    glanz[i] = 255 * (o.glanz == null ? 0.1 : o.glanz) * (0.5 + 0.5 * gr);
  }
  return { col, haut, glanz };
}

// halbes Netz spiegeln und als Form ablegen. nr(b, rechts) = Knochen im Boss
function bkoGanz3(q, pos, nor, f, nr, zahl) {
  const n = q.n, zu = new Int32Array(n);
  let m = n;
  for (let i = 0; i < n; i++) zu[i] = q.mitte[i] ? i : m++;
  const nimm = (A, s, T, um) => {
    const o = new T(m * s);
    o.set(A.subarray(0, n * s));
    for (let i = 0; i < n; i++) if (zu[i] !== i) for (let c = 0; c < s; c++) o[zu[i] * s + c] = um && c === 0 ? -A[i * s + c] : A[i * s + c];
    return o;
  };
  const si = new Uint8Array(m * 4), sw = new Float32Array(m * 4);
  for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) {
    const w = q.bw[i * 4 + c] / 255, b = q.bi[i * 4 + c], j = zu[i];
    si[i * 4 + c] = w ? nr(b, false) : 0;
    sw[i * 4 + c] = w;
    if (j !== i) {
      si[j * 4 + c] = w ? nr(b, true) : 0;
      sw[j * 4 + c] = w;
    }
  }
  const T = zahl || q.idx, t = T.length, idx = new Uint16Array(t * 2);
  for (let k = 0; k < t; k += 3) {
    idx[k] = T[k]; idx[k + 1] = T[k + 1]; idx[k + 2] = T[k + 2];
    idx[t + k] = zu[T[k]]; idx[t + k + 1] = zu[T[k + 2]]; idx[t + k + 2] = zu[T[k + 1]];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(nimm(pos, 3, Float32Array, true), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor ? nimm(nor, 3, Float32Array, true) : new Float32Array(m * 3), 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  if (f) {
    g.setAttribute('color', new THREE.BufferAttribute(nimm(f.col, 3, Float32Array), 3));
    g.setAttribute('haut', new THREE.BufferAttribute(nimm(f.haut, 4, Uint8Array), 4, true));
    g.setAttribute('shine', new THREE.BufferAttribute(nimm(f.glanz, 1, Uint8Array), 1, true));
  }
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
const bkoKanal3 = (q, c) => {
  const o = new Float32Array(q.n);
  for (let i = 0; i < q.n; i++) o[i] = q.mask[i * q.k + c] / 255;
  return o;
};
// Dreiecke ohne Arme bzw. Beine (Gewänder, Schlangenleib)
function bkoOhne3(q, ohneArm, ohneBein) {
  if (!ohneArm && !ohneBein) return null;
  const weg = new Uint8Array(q.n);
  for (let i = 0; i < q.n; i++) {
    let a = 0, l = 0;
    for (let c = 0; c < 4; c++) {
      const b = q.bi[i * 4 + c], w = q.bw[i * 4 + c];
      if (b === 7 || b === 8 || b === 9) a += w;
      else if (b >= 13 && b <= 15) l += w;
    }
    weg[i] = (ohneArm && a > 200) || (ohneBein && l > 160) ? 1 : 0;
  }
  const out = [];
  for (let k = 0; k < q.idx.length; k += 3) if (!(weg[q.idx[k]] && weg[q.idx[k + 1]] && weg[q.idx[k + 2]])) out.push(q.idx[k], q.idx[k + 1], q.idx[k + 2]);
  return out;
}

// Leib mit Armen und Beinen in das Modell legen. J = Gelenkmaße, P = Gelenkpunkte, o wie bei bsBipBody3, dazu hand, fuss,
// haut (Stärke der Hautstruktur), hautArt. Knochen über o.nr (Nagas)
function bkoLeib3(b, A, J, P, o) {
  const fern = GEO3_LOD < 1, C = o.C;
  const q = bkoNetz3(fern ? 'huene_fern' : 'huene');
  const M = bkoMass3(J, P, o);
  const pos = bkoForm3(q, M);
  let bau = null;
  if (M.bauch) {
    bau = new Float32Array(q.n);
    for (let i = 0; i < q.n; i++) {
      let s = 0;
      for (let k = 0; k < 4; k++) if (q.bi[i * 4 + k] < 6) s += q.bw[i * 4 + k] / 255;
      bau[i] = hautStufe3(0.3, 0.9, s) * bkoBauch3(M, pos[i * 3 + 1]);
    }
  }
  const nor = bkoNormalen3(q, pos, M.glatt, bau);
  const vor = C.skinB ? new Float32Array(q.n) : null;
  if (vor) for (let i = 0; i < q.n; i++) {
    const x = q.pos[i * 3], y = q.pos[i * 3 + 1];
    vor[i] = hautStufe3(0.15, 0.7, nor[i * 3 + 2]) * hautStufe3(0.34, 0.12, x) * hautStufe3(0.95, 1.1, y) * hautStufe3(1.95, 1.75, y);
  }
  // andere Farbe an Armen oder Beinen
  const zonen = [];
  for (const [c, von, bis] of [[o.armCol, 7, 9], [o.legCol, 13, 15]]) if (c && c !== (o.torsoCol || C.skin)) {
    const w = new Float32Array(q.n);
    for (let i = 0; i < q.n; i++) {
      let s = 0;
      for (let k = 0; k < 4; k++) if (q.bi[i * 4 + k] >= von && q.bi[i * 4 + k] <= bis) s += q.bw[i * 4 + k] / 255;
      w[i] = hautStufe3(0.35, 0.6, s);
    }
    zonen.push([c === C.skin ? bkoTon3(C.skin, C.skinTop, C.skinD, C.skinF) : bkoTon3(c), w]);
  }
  if (C.hemd) {
    // offene Jacke: Hemd im Ausschnitt vorn
    const w = new Float32Array(q.n);
    for (let i = 0; i < q.n; i++) {
      const x = q.pos[i * 3], y = q.pos[i * 3 + 1], e = 0.02 + 0.2 * Math.max(0, (y - 1.12) / 0.8);
      w[i] = hautStufe3(e + 0.012, e - 0.012, x) * hautStufe3(0, 0.25, nor[i * 3 + 2]) * hautStufe3(1.98, 1.94, y) * hautStufe3(1.06, 1.12, y);
    }
    zonen.push([bkoTon3(C.hemd), w]);
  }
  // Kleidung mit Halsausschnitt (C.ausschnitt: [Höhe des Randes, Tiefe vorn], seit 16.90): darüber nackte Haut
  let hautAb = null;
  if (C.ausschnitt) {
    const w = hautAb = new Float32Array(q.n), [y0, tief] = C.ausschnitt;
    for (let i = 0; i < q.n; i++) w[i] = hautStufe3(-0.012, 0.012, pos[i * 3 + 1] - y0 - 1.1 * Math.max(0, pos[i * 3] - 0.085) + tief * Math.max(0, 1 - pos[i * 3] / (0.34 * tief + 0.04)) * hautStufe3(0, 0.05, pos[i * 3 + 2] - 0.03));
    zonen.push([bkoTon3(C.skin, C.skinTop, C.skinD, C.skinF), w]);
  }
  let fal = bkoKanal3(q, 1), gra = bkoKanal3(q, 2);
  if (bau) {
    fal = Float32Array.from(fal, (v, i) => v * (1 - 0.85 * bau[i]));
    gra = Float32Array.from(gra, (v, i) => v * (1 - 0.7 * bau[i]));
  }
  const f = bkoFarben3(q.n, pos, nor, bkoKanal3(q, 0), fal, gra, C, o, vor, zonen);
  if (hautAb) for (let i = 0; i < q.n; i++) f.haut[i * 4] *= 1 - hautAb[i];
  const H = bkoHalb3(J);
  const nr = o.nr || ((k, re) => (k === 36 ? H[re ? 1 : 0] : !re || k < 7 ? k : k + 3));
  let da = bkoOhne3(q, o.noArms, o.noLegs);
  // C.frei(x, y, z): Stellen, die ganz unter der Kleidung liegen, entfallen (sie könnten bei gehobenem Arm durchstechen)
  if (C.frei) {
    const T = da || q.idx, zu = (i) => C.frei(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    da = [];
    for (let k = 0; k < T.length; k += 3) if (!(zu(T[k]) && zu(T[k + 1]) && zu(T[k + 2]))) da.push(T[k], T[k + 1], T[k + 2]);
  }
  A(bkoGanz3(q, pos, nor, f, nr, da), null, { ao: 0, noShadow: true });
  if (!fern) {
    const s = bkoNetz3('huene_schatten');
    A(bkoGanz3(s, bkoForm3(s, M), null, null, nr, bkoOhne3(s, o.noArms, o.noLegs)), '#000000', { mat: 'shadow', ao: 0 });
  }
  bkoHaut3(b, o);
  return M;
}
// Nummern der beiden halben Schulterknochen (hinter den Fingerknochen der Fledermausflügel)
const bkoHalb3 = (J) => (J.bat ? [36, 37] : [28, 29]);
// Hautstruktur für das ganze Modell anmelden (buildMonster3 setzt daraus litMat)
function bkoHaut3(b, o) {
  const C = o.C || {};
  b.hautStd = o.hautStd == null ? 0.45 : o.hautStd;
  b.haut3 = { art: C.hautArt || o.hautArt || 'haut', mass: C.hautMass || o.hautMass || 2.1, kraft: C.hautKraft || o.hautKraft || 0.42, dunkel: C.hautDunkel || 0.45, glanz: C.hautGlanz || 0.14, hoch: C.hautHoch || o.hautHoch || 0, durch: C.durch, glut: C.furchenGlut || C.risse || o.risse ? C.lava || C.rune || C.vein || C.eye : null };
}

// Hand oder Fuß: Netz der linken Seite, rechts gespiegelt. T = Matrix (örtlich -> Modell), bone = Knochen
function bkoGlied3Teil(A, name, sx, T, bone, C, o) {
  const q = bkoNetz3(name + (GEO3_LOD < 1 ? '_fern' : ''));
  const n = q.n, pos = new Float32Array(q.pos), nor = new Float32Array(q.nor), idx = new Uint16Array(q.idx);
  // o.stumpf: Höhe, ab der das Handgelenk endet (sonst ragt es beim Beugen aus Armschiene oder Ärmel)
  if (o.stumpf) for (let i = 0; i < n; i++) { const d = pos[i * 3 + 1] - o.stumpf; if (d > 0) { const k = 1 - 0.35 * Math.min(1, d / 0.1); pos[i * 3] *= k; pos[i * 3 + 2] *= k; pos[i * 3 + 1] = o.stumpf + 0.15 * d; } }
  if (sx < 0) {
    for (let i = 0; i < n; i++) { pos[i * 3] = -pos[i * 3]; nor[i * 3] = -nor[i * 3]; }
    for (let k = 0; k < idx.length; k += 3) { const t = idx[k + 1]; idx[k + 1] = idx[k + 2]; idx[k + 2] = t; }
  }
  const v = new THREE.Vector3(), N3 = new THREE.Matrix3().getNormalMatrix(T);
  for (let i = 0; i < n; i++) {
    v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(T);
    pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
    v.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]).applyMatrix3(N3).normalize();
    nor[i * 3] = v.x; nor[i * 3 + 1] = v.y; nor[i * 3 + 2] = v.z;
  }
  const nag = bkoKanal3(q, 0), f = bkoFarben3(n, pos, nor, bkoKanal3(q, 1), null, null, C, o);
  const nc = new THREE.Color(C.nagel || darker(C.skin, 0.5));
  for (let i = 0; i < n; i++) if (nag[i] > 0.3) {
    const a = Math.min(1, nag[i]);
    f.col[i * 3] += (nc.r - f.col[i * 3]) * a; f.col[i * 3 + 1] += (nc.g - f.col[i * 3 + 1]) * a; f.col[i * 3 + 2] += (nc.b - f.col[i * 3 + 2]) * a;
    f.haut[i * 4] = 0;
    f.glanz[i] = 110;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(f.col, 3));
  g.setAttribute('haut', new THREE.BufferAttribute(f.haut, 4, true));
  g.setAttribute('shine', new THREE.BufferAttribute(f.glanz, 1, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  A(g, null, { bone, ao: 0 });
  return bkoNetz3(name).x;
}
const _bkoM = new THREE.Matrix4();
// Hand am Boss: art 'faust' (Griff) oder 'hand' (offen); o.claw = Farbe der Krallen, o.clawL = Länge
function bkoHand3(A, sx, P, r, art, C, o = {}) {
  const Q = P[sx], s = r / BKO_FAUST, bone = (o.armB || bsArmB3)(sx)[2];
  const y = new THREE.Vector3(Q.W[0] - Q.Hd[0], Q.W[1] - Q.Hd[1], Q.W[2] - Q.Hd[2]).normalize();
  const z = new THREE.Vector3(0, 0, 1).addScaledVector(y, -y.z).normalize(), x = new THREE.Vector3().crossVectors(y, z);
  const G = bsLerp3(Q.W, Q.Hd, 0.5);
  const T = new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(s, s, s)).setPosition(G[0], G[1], G[2]);
  const e = bkoGlied3Teil(A, 'huene_' + art, sx, T, bone, C, Object.assign({ schatten: 0 }, o, { stumpf: o.stumpf ? (0.5 * Math.hypot(Q.W[0] - Q.Hd[0], Q.W[1] - Q.Hd[1], Q.W[2] - Q.Hd[2]) + 0.034) / s : 0 }));
  if (o.claw && e) bkoKrallen3(A, e.spitzen, sx, T, s, bone, o.claw, o.clawL || 0.055, 0.0135);
}
// Fuß: nackt, Ferse bis Zehen über die Fußlänge des Bosses
function bkoFuss3(A, sx, P, J, C, o = {}) {
  const Q = P[sx], s = o.s || 1.3, bone = bsLegB3(sx)[2];
  const T = new THREE.Matrix4().makeScale(s * (o.breit || 1.12), s * (o.hoch || 1), s * (o.lang || 1)).setPosition(Q.A[0], 0, Q.A[2]);
  T.multiply(_bkoM.makeRotationY(sx * 0.09));
  const e = bkoGlied3Teil(A, 'huene_fuss', sx, T, bone, C, Object.assign({ schatten: 0.3 }, o));
  if (o.claw && e) bkoKrallen3(A, e.spitzen, sx, T, s, bone, o.claw, o.clawL || 0.05, 0.015);
}
function bkoKrallen3(A, spitzen, sx, T, s, bone, col, l, r) {
  const v = new THREE.Vector3(), d = new THREE.Vector3();
  for (const q of spitzen) {
    v.set(sx * q[0], q[1], q[2]).applyMatrix4(T);
    d.set(sx * q[3], q[4], q[5]).transformDirection(T);
    bsSpike3(A, l * s, r * s, col, [v.x - d.x * 0.012 * s, v.y - d.y * 0.012 * s, v.z - d.z * 0.012 * s], [d.x, d.y, d.z], { bone, seg: 5, shine: 0.6 });
  }
}

// Stoff rundum: Lendenschurz, Kilt, Mantelschöße, Gewand. Kein starres Brett mehr: der Stoff hat Falten, die nach unten
// tiefer werden, einen ausgefransten Saum und hängt an Becken und Oberschenkeln – er schwingt mit den Schritten.
// o: ring(v) → [y, Mitte z, halbe Breite, vorn, hinten] (v 0 oben … 1 Saum), falten (Zahl), tief (Tiefe am Saum),
// saum (Tiefe der Fransen, Anteil der Länge), offen (Öffnung vorn, halber Winkel), col, tal, kamm, rand (Farben), randB (Breite
// des Randes), gew(a, v, p) → [[Knochen, Gewicht]…] (Vorgabe: Becken → Oberschenkel), nu, nv, haut, sat (Zufall).
// Schmale Bahnen: von/bis (Winkel, 0 vorn, π hinten), enger (um wie viel schmaler am Saum), spitz (Saum in der Mitte länger)
function bkoRock3(A, key, o) {
  const fern = GEO3_LOD < 1, nu = fern ? Math.round((o.nu || 40) * 0.5) : o.nu || 40, nv = fern ? Math.max(2, Math.round((o.nv || 6) * 0.6)) : o.nv || 6;
  // auf Felshaut ohne Steinfugen im Stoff
  const hs = A.b && A.b.haut3 && A.b.haut3.art === 'fels' ? 0 : o.haut == null ? 0.45 : o.haut;
  const g = geo3('bko:rock:' + key + ':' + nu + ',' + nv, () => {
    const F = o.falten || 9, F2 = Math.round(F * 1.7), sat = o.sat || 0, bahn = o.von != null, auf = o.offen || (bahn ? 1 : 0), am = bahn ? (o.von + o.bis) / 2 : 0;
    const pos = [], si = [], sw = [], cl = [], ha = [], idx = [];
    const c0 = new THREE.Color(o.col), ct = new THREE.Color(o.tal || darker(o.col, 0.45)), ck = new THREE.Color(o.kamm || lighter(o.col, 0.16)), cr = o.rand ? new THREE.Color(o.rand) : null, c = new THREE.Color();
    const T1 = [[BB3.thL, 0], [BB3.thR, 0], [BB3.pelvis, 0]];
    const gew = o.gew || ((a, v) => {
      const t = hautStufe3(0.05, 1, v) * 0.85, l = hautStufe3(-0.4, 0.4, Math.sin(a));
      T1[0][1] = t * l; T1[1][1] = t * (1 - l); T1[2][1] = 1 - t;
      return T1;
    });
    for (let i = 0; i <= nu; i++) {
      // Naht hinten (bzw. an der Öffnung vorn)
      const u = i / nu, a = bahn ? o.von + u * (o.bis - o.von) : auf ? auf + u * (Math.PI * 2 - 2 * auf) : Math.PI + u * Math.PI * 2;
      const f = 0.62 * Math.sin(F * a + 1.2 * Math.sin(2 * a + sat) + sat) + 0.38 * Math.sin(F2 * a + 2.1 * Math.sin(a + sat * 2));
      const fr = 0.5 + 0.5 * Math.sin(F2 * 2 * a + 3 * Math.sin(3 * a + sat)), fr2 = 0.5 + 0.5 * Math.sin(5 * a + sat * 3);
      for (let j = 0; j <= nv; j++) {
        const v = j / nv, ve = v * (1 - v * v * ((o.saum || 0) * (0.65 * fr + 0.35 * fr2) + (o.spitz || 0) * Math.abs(2 * u - 1)));
        const a2 = o.enger ? am + (a - am) * (1 - o.enger * v) : a;
        const [y, cz, hw, vo, hi] = o.ring(ve, a2), t = 1 + (o.tief == null ? 0.07 : o.tief) * (0.12 + 0.88 * v) * f, ca = Math.cos(a2);
        const p = [Math.sin(a2) * hw * t, y, cz + ca * (ca > 0 ? vo : hi) * t];
        pos.push(p[0], p[1], p[2]);
        aelPushW3(si, sw, gew(a, ve, p));
        c.copy(c0).lerp(f > 0 ? ck : ct, Math.min(1, Math.abs(f) * (0.25 + 0.75 * v)) * 0.8);
        if (cr && (v > 1 - (o.randB || 0.14) || (bahn && (i === 0 || i === nu)))) c.lerp(cr, 0.85);
        c.multiplyScalar(0.82 + 0.18 * (1 - v) + 0.1 * Math.max(0, f) * v);
        cl.push(c.r, c.g, c.b);
        ha.push(Math.round(255 * hs), 0, 0, 255);
      }
    }
    const V = (i, j) => i * (nv + 1) + j;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) idx.push(V(i, j), V(i, j + 1), V(i + 1, j + 1), V(i, j), V(i + 1, j + 1), V(i + 1, j));
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
    G.setIndex(idx);
    G.computeVertexNormals();
    if (!auf) {
      // Naht schließen
      const N = G.attributes.normal;
      for (let j = 0; j <= nv; j++) {
        const x = N.getX(V(0, j)) + N.getX(V(nu, j)), y = N.getY(V(0, j)) + N.getY(V(nu, j)), z = N.getZ(V(0, j)) + N.getZ(V(nu, j)), l = Math.hypot(x, y, z) || 1;
        for (const i of [0, nu]) N.setXYZ(V(i, j), x / l, y / l, z / l);
      }
    }
    G.userData = { open: true };
    return G;
  });
  A(g, null, Object.assign({ ao: 0, shadowExact: true }, o.add));
}
// Umfang des Stoffs in der Höhe y: über dem Gürtel (y0) am Leib (rows), darunter weit genug für Gesäß und Beine
function bkoStoffRing3(J, rows, leg, y0, k = 1) {
  const w0 = bkoStuetz3(rows, y0, 2), f0 = bkoStuetz3(rows, y0, 3), b0 = bkoStuetz3(rows, y0, 4), cz = bkoStuetz3(rows, y0, 1);
  const lr = Math.max(leg[0], leg[1]), W = (J.hipX + lr) * 1.12, D = lr * 1.32, B = lr * 1.42;
  return (y) => {
    if (y >= y0) return [y, bkoStuetz3(rows, y, 1), bkoStuetz3(rows, y, 2) * 1.06 * k, bkoStuetz3(rows, y, 3) * 1.08 * k, bkoStuetz3(rows, y, 4) * 1.08 * k];
    const t = hautStufe3(-0.04, 0.2, y0 - y), th = hautStufe3(-0.08, 0.09, y0 - y);
    return [y, cz * (1 - t), (w0 * 1.05 + (W - w0 * 1.05) * t) * k, (f0 * 1.06 + (D - f0 * 1.06) * t) * k, (b0 * 1.1 + (B * 1.03 - b0 * 1.1) * th) * k];
  };
}
// Lendenschurz über Hüfte und Oberschenkel
function bkoSchurz3(A, key, J, rows, leg, o) {
  const R = bkoStoffRing3(J, rows, leg, o.y), L = o.lang || 0.4;
  bkoRock3(A, key, Object.assign({ falten: 9, tief: 0.09, saum: 0.3, ring: (v) => R(o.y - v * L) }, o));
}
// Tuchbahn darüber (Lendentuch, Schürze): o.hinten, breit (halber Winkel), oben (Höhe über dem Gürtel), lang
function bkoBahn3(A, key, J, rows, leg, o) {
  const R = bkoStoffRing3(J, rows, leg, o.y, 1.07), L = o.lang || 0.6, m = o.hinten ? Math.PI : 0, w = o.breit || 0.42, y1 = o.y + (o.oben || 0);
  bkoRock3(A, key + (o.hinten ? 'h' : 'v'), Object.assign({ falten: 8, tief: 0.07, saum: 0.08, spitz: 0.12, enger: 0.12, nu: 14, nv: 8, von: m - w, bis: m + w, ring: (v) => R(y1 - v * L) }, o));
}
// Faltenwurf für Umhänge (bsSheet3): pt und Farbe mit denselben Falten, unten tiefer, Saum leicht gewellt
const bkoFalte3 = (u, v, n, s) => 0.6 * Math.sin(u * n * 6.283 + 1.1 * Math.sin(u * 7 + s) + v * 0.8 + s) + 0.4 * Math.sin(u * n * 10.6 + 2 * Math.sin(u * 4 + s * 2) - v * 0.6);
function bkoUmhang3(pt, tief = 0.05, n = 4, s = 0) {
  return (u, v) => {
    const p = pt(u, v), f = bkoFalte3(u, v, n, s) * tief * (0.15 + 0.85 * v);
    // Richtung quer zur Fläche (waagerecht)
    const a = pt(Math.max(0, u - 0.02), v), b = pt(Math.min(1, u + 0.02), v), dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1;
    return [p[0] + (dz / l) * f, p[1] + 0.012 * v * Math.sin(u * 17 + s), p[2] - (dx / l) * f];
  };
}
const bkoUmhangF3 = (col, n = 4, s = 0) => (u, v, sd) => {
  const f = bkoFalte3(u, v, n, s) * sd, c = col(u, v, sd);
  return f > 0 ? mixColor(c, darker(c, 0.42), Math.min(1, f * (0.35 + 0.65 * v))) : mixColor(c, lighter(c, 0.14), Math.min(1, -f * (0.3 + 0.6 * v)));
};
// Brustpanzer: eine Schale, die dem Leib folgt (rows), mit Brustwölbung, Mittelgrat und Rand – statt eines Kastens
// o: von/bis (Höhen), k (Abstand vom Leib), col, tief, kante (Farbe des Rands), vorn (halber Winkel; sonst rundum)
function bkoPanzer3(A, key, rows, bone, o) {
  const fern = GEO3_LOD < 1, nu = fern ? 14 : 28, nv = o.reif ? 2 : fern ? 5 : 9, k = o.k || 1.08, w = o.vorn || Math.PI, y0 = o.von, y1 = o.bis;
  const g = geo3('bko:panzer:' + key + nu, () => {
    const pos = [], si = [], sw = [], cl = [], ha = [], idx = [], sh = [];
    const c0 = new THREE.Color(o.col), cd = new THREE.Color(o.tief || darker(o.col, 0.4)), ch = new THREE.Color(o.kamm || lighter(o.col, 0.22)), c = new THREE.Color(), cr = o.rost ? new THREE.Color(o.rost) : null;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const a = -w + (i / nu) * 2 * w, v = j / nv, ca = Math.cos(a), sa = Math.sin(a);
      // oben am Hals, unten in der Mitte ausgeschnitten bzw. spitz
      const y = y1 - v * (y1 - y0) - (o.hals || 0.07) * (1 - v) * Math.exp(-((a / 0.5) ** 2)) - (o.spitz || 0.08) * v * Math.exp(-((a / 0.45) ** 2));
      const br = o.brust == null ? 0.05 : o.brust, yb = y1 - 0.38 * (y1 - y0);
      const wulst = br * Math.exp(-(((Math.abs(a) - 0.42) / 0.34) ** 2) - (((y - yb) / (0.26 * (y1 - y0))) ** 2)) + 0.022 * Math.exp(-((a / 0.09) ** 2)) * (0.3 + 0.7 * v);
      const rand = j === 0 || j === nv ? 0.012 : 0, q = k + rand;
      const x = sa * bkoStuetz3(rows, y, 2) * (q + wulst * 0.6), z = bkoStuetz3(rows, y, 1) + ca * bkoStuetz3(rows, y, ca > 0 ? 3 : 4) * (q + wulst * 1.6);
      pos.push(x, y, z);
      aelPushW3(si, sw, bone(y));
      const f = Math.min(1, wulst * 14) - 0.55 * Math.exp(-(((Math.abs(a) - 0.12) / 0.07) ** 2)) - 0.5 * Math.exp(-(((y - (yb - 0.24 * (y1 - y0))) / 0.035) ** 2)) * (Math.abs(a) < 0.95 ? 1 : 0);
      if (o.tuch) { const fa = Math.sin(a * 11 + 2.2 * Math.sin(v * 3 + a * 2)); c.copy(c0).lerp(fa > 0 ? ch : cd, 0.55 * Math.abs(fa) * (0.35 + 0.65 * v)); } // seit 16.81: Stoff mit Falten statt Metall
      else c.copy(c0).lerp(f > 0 ? ch : cd, Math.min(1, Math.abs(f)) * 0.6).multiplyScalar(0.78 + 0.22 * (1 - v));
      if (cr) c.lerp(cr, 0.75 * hautStufe3(0.52, 0.7, gdrRausch3(x * 5 + 2, y * 5, z * 5)));
      cl.push(c.r, c.g, c.b);
      ha.push(o.tuch ? 110 : 0, 0, 0, 255);
      sh.push(o.tuch ? 25 : 230);
    }
    const V = (i, j) => i * (nv + 1) + j;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) idx.push(V(i, j), V(i, j + 1), V(i + 1, j + 1), V(i, j), V(i + 1, j + 1), V(i + 1, j));
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
    G.setAttribute('shine', new THREE.BufferAttribute(new Uint8Array(sh), 1, true));
    G.setIndex(idx);
    G.computeVertexNormals();
    G.userData = { open: true, V, nu, nv };
    return G;
  });
  A(g, null, { ao: 0 });
  if (!o.kante) return;
  // Kanten als Wulst, folgen der Schale
  const p = g.attributes.position;
  for (const j of [0, nv]) {
    const pts = [];
    for (let i = 0; i <= nu; i += fern ? 1 : 2) { const q = i * (nv + 1) + j; pts.push([p.getX(q), p.getY(q), p.getZ(q)]); }
    A(geo3('bko:panzerkante:' + key + nu + ',' + j, () => tubeProfile3(pts, pts.map(() => o.kanteR || 0.016), nu, 5)), o.kante, { bone: bone(pts[pts.length >> 1][1])[0][0], shine: 1, noShadow: true, inner: 0 });
  }
}
// Fellsträhnen: flache, gebogene Büschel, die am Leib herabhängen. list: [[Punkt, Richtung, nach außen, Länge, Breite, Knochen]…]
function bkoFell3(A, list, col, top) {
  const fern = GEO3_LOD < 1, g = geo3('bko:straehne' + (fern ? 'f' : ''), () => {
    const pos = [], idx = [], ha = [], ns = fern ? 4 : 6, R = [[0, 0.7], [0.3, 1], [0.62, 0.72], [1, 0.05]];
    for (const [v, r] of R) for (let i = 0; i < ns; i++) {
      const a = (i / ns) * Math.PI * 2;
      pos.push(Math.cos(a) * r, v, Math.sin(a) * r * 0.42 + 0.35 * v * v);
      ha.push(255, 0, 0, 255);
    }
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < ns; i++) {
      const a = j * ns + i, b = j * ns + ((i + 1) % ns);
      idx.push(a, a + ns, b, b, a + ns, b + ns);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  });
  const y = new THREE.Vector3(), z = new THREE.Vector3(), x = new THREE.Vector3();
  for (const [p, d, n, len, br, bone] of list) {
    y.set(d[0], d[1], d[2]).normalize();
    z.set(n[0], n[1], n[2]).addScaledVector(y, -y.dot(z.set(n[0], n[1], n[2]))).normalize();
    x.crossVectors(y, z);
    const m = new THREE.Matrix4().makeBasis(x, y, z).scale(new THREE.Vector3(br, len, br)).setPosition(p[0], p[1], p[2]);
    A(g, col, { m, bone, top, topK: 0.55, shade: 0.25, noShadow: true });
  }
}
// Schmiedeschürze: vom Brustbein über den Bauch bis zu den Knien, Latz mit Trägern, Brandflecken
function bkoSchuerze3(A, key, J, rows, leg, o) {
  const y0 = o.y + o.oben, L = o.lang, R = bkoStoffRing3(J, rows, leg, o.y, 1.05);
  bkoRock3(A, key + ':schuerze', {
    von: -o.breit, bis: o.breit, nu: 16, nv: 12, falten: 6, tief: 0.05, saum: 0.06, spitz: 0.1, haut: 0.7, col: o.col, rand: darker(o.col, 0.35), randB: 0.07, sat: 3,
    ring: (v) => {
      // der Latz oben ist schmaler: seine Ränder legen sich an den Leib
      const y = y0 - v * L, r = R(y), k = 0.62 + 0.38 * hautStufe3(o.y + 0.32, o.y + 0.08, y);
      return [r[0], r[1], r[2] * k, r[3], r[4]];
    },
    gew: (a, v) => {
      const y = y0 - v * L, br = hautStufe3(J.waistY + 0.02, J.chestY, y), b = hautStufe3(J.hipY, J.waistY, y) * (1 - br), t = hautStufe3(J.hipY, J.hipY - 0.5, y) * 0.8, l = hautStufe3(-0.4, 0.4, Math.sin(a));
      const rest = Math.max(0, 1 - br - b - t);
      return [[BB3.chest, br], [BB3.spine, b], [BB3.pelvis, rest], [l > 0.5 ? BB3.thL : BB3.thR, t]];
    }
  });
  for (const sx of [-1, 1]) {
    // Träger vom Latz über die Schulter, hinten gekreuzt bis an den Bund
    const w = sx * o.breit * 0.93, yT = (J.shY + o.y) / 2, T = [[y0 - 0.03, w * 0.62, 1.16], [(y0 + J.shY) / 2, w * 0.66, 1.2], [J.shY - 0.02, w * 0.8, 1.2], [J.shY + 0.07, sx * 1.35, 1.12], [J.shY - 0.03, sx * 2.25, 1.12], [J.chestY + 0.06, sx * 2.65, 1.1], [yT, sx * 3.02, 1.1], [(yT + o.y) / 2, sx * 3.4, 1.1], [o.y + 0.02, sx * 3.75, 1.1]];
    bkoZug3(A, key + ':traeger' + sx, T.map(([y, q, k]) => bsTorsoAt3(rows, y, q, k)), () => 0.032, 30, 6, { col: (v, q) => darker(o.col, 0.12 + 0.12 * Math.abs(Math.sin(q))), gew: (v, p) => { const br = hautStufe3(J.waistY, J.chestY, p.y), bk = 1 - hautStufe3(o.y - 0.02, J.waistY, p.y); return [[BB3.chest, br], [BB3.spine, Math.max(0, 1 - br - bk)], [BB3.pelvis, bk]]; }, haut: 0.7, noShadow: true });
    A(ball(8), o.niete || '#a87a3a', { bone: BB3.chest, p: bsTorsoAt3(rows, y0 - 0.05, w * 0.62, 1.2), s: 0.032, shine: 1, noShadow: true });
  }
}

// --- Köpfe (tools/blender/koepfe.py): Riesengesicht und Totenschädel --------------------------------------------------
// Kopfmaß wie im Baukasten (bsLocal3): halbe Breite etwa 1, Kinn y = -1, Scheitel +1, Nase nach +z. Regler verformen das
// Gesicht weich: [Mitte x, y, z, Reichweite x, y, z, Streckung x, y, z, Verschiebung x, y, z]
const BKO_GESICHT = {
  riese: [],
  // Troll: lange hängende Nase, große spitze Ohren, vorgeschobenes Kinn
  troll: [
    [0, -0.12, 1.12, 0.3, 0.34, 0.36, 1.25, 1.45, 1.75, 0, -0.14, 0.24], [0.9, 0.02, -0.1, 0.2, 0.36, 0.32, 1.2, 1.5, 1.5, 0.14, 0.06, -0.06],
    [1.0, 0.26, -0.16, 0.2, 0.2, 0.2, 1, 1, 1, 0.55, 0.2, -0.2], [0, -0.78, 0.85, 0.5, 0.3, 0.4, 1.05, 1.05, 1.1, 0, 0.02, 0.12]
  ],
  // Ork: kurze breite Nase, breiter Unterkiefer mit Unterbiss, spitze Ohren
  ork: [
    [0, -0.12, 1.12, 0.3, 0.32, 0.34, 1.4, 0.85, 0.6, 0, 0.05, -0.1], [0.9, 0.02, -0.1, 0.18, 0.34, 0.3, 1.1, 1.15, 1.3, 0.08, 0.05, -0.05],
    [1.0, 0.25, -0.16, 0.2, 0.18, 0.2, 1, 1, 1, 0.6, 0.12, -0.28], [0, -0.74, 0.8, 0.6, 0.32, 0.45, 1.22, 1.05, 1.08, 0, 0.0, 0.14], [0, 0.32, 0.85, 0.8, 0.2, 0.35, 1.06, 1.1, 1.05, 0, -0.03, 0.05]
  ],
  // Fels: breite flache Nase, kantiger Kiefer, keine Ohren
  golem: [
    [0, -0.12, 1.12, 0.3, 0.34, 0.34, 1.5, 0.95, 0.55, 0, 0.02, -0.12], [0.93, 0.02, -0.1, 0.24, 0.42, 0.34, 0.3, 0.75, 0.75, -0.2, 0, 0],
    [0, -0.72, 0.6, 0.9, 0.36, 0.6, 1.2, 1.1, 1.05, 0, -0.02, 0.05], [0, 0.32, 0.85, 0.9, 0.22, 0.4, 1.12, 1.2, 1.1, 0, 0, 0.06], [0, -0.5, 1, 0.45, 0.16, 0.25, 1.1, 0.75, 0.9, 0, 0, -0.03]
  ],
  // Schlund: riesiges Maul, kleine flache Nase, kleiner Schädel
  schlund: [
    [0, -0.12, 1.12, 0.3, 0.34, 0.36, 1.3, 0.7, 0.35, 0, 0.12, -0.2], [0.93, 0.02, -0.1, 0.24, 0.42, 0.34, 0.4, 0.6, 0.6, -0.16, 0, 0],
    [0, -0.52, 0.85, 0.62, 0.3, 0.6, 1.75, 1.15, 1.0, 0, 0, 0], [0, -0.62, 0.7, 1.0, 0.5, 0.7, 1.35, 1.2, 1.15, 0, -0.04, 0.1], [0, 0.6, 0.1, 1, 0.5, 1, 0.92, 0.8, 0.95, 0, -0.06, 0], [0, 0.32, 0.85, 0.7, 0.2, 0.3, 1, 0.8, 0.8, 0, -0.02, -0.06]
  ],
  // Mensch: schmaler Kiefer, schwächere Brauen und Wangen, kleinere Nase
  mann: [
    [0.6, -0.5, 0.3, 0.4, 0.4, 0.5, 0.9, 1, 1, -0.09, 0, 0], [0, 0.32, 0.88, 0.8, 0.2, 0.3, 1, 0.9, 0.85, 0, 0.02, -0.07], [0, -0.12, 1.12, 0.26, 0.3, 0.3, 0.8, 1, 0.85, 0, 0.02, -0.06],
    [0, -0.5, 1, 0.42, 0.16, 0.25, 0.85, 0.8, 0.9, 0, 0, -0.04], [0.9, 0.02, -0.1, 0.16, 0.34, 0.3, 0.8, 0.85, 0.85, -0.05, 0, 0]
  ],
  schaedel: [],
  affe: [],
  stier: [],
  // Dämon: schmales Gesicht, hohe Wangenknochen, spitzes Kinn, schräge Brauen, gebogene Nase, spitze Ohren
  daemon: [
    [0.6, -0.55, 0.3, 0.42, 0.42, 0.55, 0.85, 1, 1, -0.1, 0.02, 0], [0, -0.9, 0.82, 0.34, 0.24, 0.34, 0.75, 1.1, 1.05, 0, -0.12, 0.08], [0.52, -0.06, 0.6, 0.24, 0.16, 0.24, 1.1, 1.1, 1.1, 0.03, 0.06, 0.02],
    [0.58, 0.36, 0.68, 0.26, 0.2, 0.26, 1, 1, 1, 0.02, 0.14, 0], [0.05, 0.28, 0.92, 0.2, 0.16, 0.2, 1, 1, 1, 0, -0.07, 0.03], [0, -0.14, 1.14, 0.24, 0.3, 0.3, 0.78, 1.15, 1.1, 0, -0.05, 0.05],
    [0.9, 0.02, -0.1, 0.18, 0.34, 0.3, 1.05, 1.2, 1.1, 0.03, 0.08, -0.04], [1.0, 0.26, -0.16, 0.2, 0.2, 0.22, 1, 1, 1, 0.34, 0.3, -0.24]
  ],
  // Frau (eigenes Netz): so, wie sie modelliert ist
  frau: [],
  // Dämonin (Frauennetz): schräge Brauen, hohe Wangenknochen, spitzeres Kinn, lange spitze Ohren
  daemonin: [
    [0.46, 0.31, 0.66, 0.22, 0.15, 0.24, 1, 1, 1, 0.01, 0.1, 0], [0.08, 0.29, 0.84, 0.16, 0.12, 0.2, 1, 1, 1, 0, -0.05, 0.03], [0.46, -0.02, 0.56, 0.2, 0.15, 0.22, 1.06, 1.05, 1.06, 0.03, 0.05, 0.03],
    [0, -0.78, 0.76, 0.26, 0.2, 0.3, 0.82, 1.05, 1, 0, -0.06, 0.03], [0.82, 0.04, -0.1, 0.14, 0.26, 0.24, 1.05, 1.15, 1.1, 0.02, 0.05, -0.03], [0.84, 0.2, -0.08, 0.15, 0.15, 0.18, 1, 1, 1, 0.34, 0.36, -0.24]
  ],
  // Gargoyle (Affennetz): kurze Schnauze, tiefe Brauen, große Fledermausohren
  gargoyle: [
    [0, -0.4, 1.0, 0.6, 0.4, 0.4, 0.85, 1, 1.1, 0, 0, 0.12], [0.55, 0.34, 0.7, 0.3, 0.2, 0.28, 1, 1, 1, 0.03, 0.1, 0.02], [0, 0.8, -0.2, 0.7, 0.4, 0.8, 0.95, 0.8, 1, 0, -0.1, 0],
    [0.88, 0.04, -0.12, 0.16, 0.24, 0.22, 1.1, 1.6, 1.4, 0.06, 0.08, -0.04], [0.93, 0.2, -0.1, 0.14, 0.12, 0.16, 1, 1, 1, 0.36, 0.42, -0.14]
  ]
};
const BKO_KOPFNETZ = { schaedel: 'schaedel', affe: 'affe', gargoyle: 'affe', stier: 'stier', frau: 'frau', daemonin: 'frau' };
// Augen je Netz: Mitte der Lidspalte
const BKO_AUGEN = { riese: [0.365, 0.09, 0.8], affe: [0.325, 0.07, 0.82], stier: [0.575, 0.255, 0.6], frau: [0.365, 0.078, 0.76] };
function bkoRegler3(R, p) {
  for (const r of R) {
    const x = p[0] - r[0], y = p[1] - r[1], z = p[2] - r[2];
    const w = Math.exp(-((x / r[3]) ** 2) - (y / r[4]) ** 2 - (z / r[5]) ** 2);
    if (w < 0.004) continue;
    p[0] += (x * (r[6] - 1) + r[9]) * w;
    p[1] += (y * (r[7] - 1) + r[10]) * w;
    p[2] += (z * (r[8] - 1) + r[11]) * w;
  }
  return p;
}
// Kopf ins Modell. art = Gesicht (BKO_GESICHT), at = Mitte, hs = Größe, C = Farben (skin …). o: regler (weitere), schaedel,
// gestr ([x, y, z] Streckung), lippe (Farbe), glanz, haut, nr. Gibt ort(x, y, z) zurück: Punkt im Kopfmaß nach der Verformung
function bkoKopf3(A, art, at, hs, C, o = {}) {
  const name = 'kopf_' + (BKO_KOPFNETZ[art] || 'riese') + (GEO3_LOD < 1 || o.klein ? '_fern' : '');
  const q = bkoNetz3(name), n = q.n, pos = new Float32Array(n * 3), R = (BKO_GESICHT[art] || []).concat(o.regler || []), g = o.gestr || [1, 1, 1], p = [0, 0, 0];
  // o.offen: der Mund steht schon in Ruhe offen (Winkel um das Kiefergelenk)
  const auf = (v, w) => {
    if (!o.offen || w <= 0) return v;
    const c = Math.cos(o.offen * w), k = Math.sin(o.offen * w), y = v[1] + 0.12, z = v[2] - 0.05;
    v[1] = y * c - z * k - 0.12;
    v[2] = y * k + z * c + 0.05;
    return v;
  };
  const ort = (x, y, z, kiefer = 0) => {
    const s = x < 0 ? -1 : 1, v = auf(bkoRegler3(R, [x * s, y, z]), kiefer);
    return [v[0] * s * g[0], v[1] * g[1], v[2] * g[2]];
  };
  for (let i = 0; i < n; i++) {
    p[0] = q.pos[i * 3]; p[1] = q.pos[i * 3 + 1]; p[2] = q.pos[i * 3 + 2];
    auf(bkoRegler3(R, p), (q.bi[i * 4 + 1] === 6 ? q.bw[i * 4 + 1] : 0) / 255);
    pos[i * 3] = q.mitte[i] ? 0 : Math.max(0.004, p[0]) * g[0];
    pos[i * 3 + 1] = p[1] * g[1];
    pos[i * 3 + 2] = p[2] * g[2];
  }
  const nor = bkoNormalen3(q, pos);
  // o.haar: Haarkappe – die Kopfhaut über dem Haaransatz trägt die Haarfarbe und steht etwas ab
  const kap = o.haar ? new Float32Array(n) : null, ohr = BKO_KOPFNETZ[art] === 'frau' ? 0.765 : 0.84;
  if (kap) for (let i = 0; i < n; i++) {
    const y = q.pos[i * 3 + 1], z = q.pos[i * 3 + 2], x = Math.abs(q.pos[i * 3]);
    // o.kappe(x, y, z): eigener Haaransatz (Fell rings um das Affengesicht)
    kap[i] = o.kappe ? o.kappe(x, y, z) : x > ohr && z > -0.42 && z < 0.12 && y < 0.36 ? 0 : hautStufe3(-0.05, 0.05, y - (-0.5 + 0.55 * hautStufe3(-0.55, 0.1, z) + 0.72 * hautStufe3(0.05, 0.6, z)));
    if (kap[i] > 0) for (let c = 0; c < 3; c++) pos[i * 3 + c] += nor[i * 3 + c] * 0.045 * kap[i];
  }
  for (let i = 0; i < n; i++) {
    pos[i * 3] *= hs;
    pos[i * 3 + 1] = at[1] + pos[i * 3 + 1] * hs;
    pos[i * 3 + 2] = at[2] + pos[i * 3 + 2] * hs;
  }
  const f = bkoFarben3(n, pos, nor, bkoKanal3(q, 0), bkoKanal3(q, 1), bkoKanal3(q, 2), C, Object.assign({ schatten: 0, muskel: 0.8 }, o));
  if (art !== 'schaedel') {
    // Lippen, etwas Rot an Nase und Wangen
    const li = bkoKanal3(q, 3), cl = new THREE.Color(o.lippe || mixColor(darker(C.skin, 0.25), '#8a3a34', 0.35));
    for (let i = 0; i < n; i++) if (li[i] > 0) {
      const a = li[i] * 0.55, k = 0.45 + 0.6 * q.mask[i * q.k] / 255;
      f.col[i * 3] += (cl.r * k - f.col[i * 3]) * a; f.col[i * 3 + 1] += (cl.g * k - f.col[i * 3 + 1]) * a; f.col[i * 3 + 2] += (cl.b * k - f.col[i * 3 + 2]) * a;
    }
  }
  // o.stoppel: [Farbe, (x, y, z) => Anteil 0…1] – Bartschatten auf der Haut (seit 16.90)
  if (o.stoppel) {
    const sc = new THREE.Color(o.stoppel[0]);
    for (let i = 0; i < n; i++) {
      const a = o.stoppel[1](Math.abs(q.pos[i * 3]), q.pos[i * 3 + 1], q.pos[i * 3 + 2]);
      if (a > 0) for (let c = 0; c < 3; c++) f.col[i * 3 + c] += ((c ? c > 1 ? sc.b : sc.g : sc.r) * (0.75 + 0.3 * q.mask[i * q.k] / 255) - f.col[i * 3 + c]) * a;
    }
  }
  if (kap) {
    const hc = new THREE.Color(o.haar), h2 = new THREE.Color(darker(o.haar, 0.35));
    for (let i = 0; i < n; i++) if (kap[i] > 0) {
      const a = kap[i], m = gdrRausch3(q.pos[i * 3] * 9, q.pos[i * 3 + 1] * 2.5, q.pos[i * 3 + 2] * 5), k = 0.8 + 0.3 * m;
      f.col[i * 3] += ((h2.r + (hc.r - h2.r) * m) * k - f.col[i * 3]) * a; f.col[i * 3 + 1] += ((h2.g + (hc.g - h2.g) * m) * k - f.col[i * 3 + 1]) * a; f.col[i * 3 + 2] += ((h2.b + (hc.b - h2.b) * m) * k - f.col[i * 3 + 2]) * a;
      f.haut[i * 4] = Math.round(f.haut[i * 4] + ((o.kappe ? 255 : 0) - f.haut[i * 4]) * a);
    }
  }
  const G = bkoGanz3(q, pos, nor, f, o.nr || ((k) => k));
  if (at[0]) G.translate(at[0], 0, 0);
  // Frauengesichter ohne Umriss: dessen dunkle Hülle stach an Nase und Mund durch die feinen Züge
  A(G, null, { ao: 0, mat: o.mat || (BKO_KOPFNETZ[art] === 'frau' ? 'face' : undefined), shadowExact: !(GEO3_LOD < 1) && 0 });
  (A.b.lists.shadow = A.b.lists.shadow || []).push({ geo: ball(8), color: '#000000', m: new THREE.Matrix4().compose(new THREE.Vector3(at[0], at[1], at[2]), new THREE.Quaternion(), new THREE.Vector3(hs * 0.9, hs * 1.05, hs)), bone: o.nr ? o.nr(5) : 5, shade: 0, parent: A.P || null, top: null, topK: 0.5, shine: 0, ao: 0 });
  return ort;
}
// Farben für Köpfe aus Fels bzw. Knochen
const bkoSteinC3 = (C) => Object.assign({}, C, { skin: C.stone, skinTop: C.stoneTop, skinD: darker(C.stone, 0.45), skinF: darker(C.stone, 0.16), skinB: null });
const bkoKnochenC3 = (C) => Object.assign({}, C, { skin: C.bone, skinTop: C.boneTop, skinD: mixColor(darker(C.bone, 0.6), '#3a2c18', 0.4), skinF: mixColor(darker(C.bone, 0.18), '#7a6238', 0.3), skinB: null, furchenGlut: 0 });
// Augenlicht tief in den Höhlen eines Schädels
function bkoHoehlen3(AH, ort, col, lid, bone = BB3.head) {
  for (const sx of [-1, 1]) {
    const q = ort(sx * 0.34, 0.03, 0.6);
    AH(ball(8), '#060504', { bone, p: [q[0], q[1], q[2] - 0.12], s: [0.22, 0.19, 0.12], noShadow: true });
    AH(ball(8), col, Object.assign({ bone, p: q, s: [0.12, 0.105, 0.07], mat: 'glow' }, lid ? { eye: 1 } : {}));
  }
}
// Hauer am Unterkiefer (AH = Kopfrahmen, ort aus bkoKopf3)
function bkoHauer3(AH, ort, col, o = {}) {
  const x = o.x || 0.25, l = (o.l || 0.55) * 0.74, r = o.r || 0.085;
  for (const sx of [-1, 1]) {
    const a = ort(sx * x, -0.62, 0.88), b = ort(sx * x * 1.05, -0.5, 1.0);
    const v = o.vor == null ? 0.06 : o.vor;
    AH(tube3([a, [b[0] * 1.08, b[1] + l * 0.1, b[2] + v], [b[0] * 1.32, b[1] + l * 0.55, b[2] + v * 0.9], [b[0] * 1.62, b[1] + l, b[2] - 0.04]], r, r * 0.12, 12, 7), col, { bone: BB3.jaw, top: lighter(col, 0.2), topK: 0.5, shine: 0.6, noShadow: true });
  }
}
// Zahnreihen hinter den Lippen: man sieht sie, wenn der Boss brüllt
function bkoZaehne3(AH, ort, col, o = {}) {
  if (GEO3_LOD < 1) return;
  const n = o.n || 7, l = o.l || 0.13;
  for (let k = 0; k < n; k++) {
    const x = (k / (n - 1) - 0.5) * (o.breit || 0.52), z = 0.9 - 1.1 * x * x;
    const a = ort(x, -0.46, z), b = ort(x * 0.96, -0.56, z - 0.02);
    bsSpike3(AH, l * (1 + 0.5 * (k === 1 || k === n - 2)), 0.045, col, a, [0, -1, 0.05], { bone: BB3.head, seg: 4, noShadow: true });
    bsSpike3(AH, l * 0.9, 0.042, col, b, [0, 1, 0.05], { bone: BB3.jaw, seg: 4, noShadow: true });
  }
}
// Augen in den Höhlen: dunkler Augapfel, leuchtende Iris
function bkoAugen3(AH, ort, col, o = {}) {
  const s = o.s || 0.115, p = o.p || [0.365, 0.09, 0.8];
  for (const sx of [-1, 1]) {
    const q = ort(sx * p[0], p[1], p[2]);
    AH(ball(8), o.dunkel || '#0b0806', { bone: BB3.head, p: [q[0], q[1], q[2] - 0.05], s: [s * 1.55, s * 1.05, s * 0.9], noShadow: true });
    AH(ball(8), col, { eye: 1, bone: BB3.head, p: [q[0], q[1], q[2] + 0.03], s: [s * 0.95, s * 0.62, s * 0.5], r: [0, 0, sx * (o.wut == null ? 0.18 : o.wut)], mat: 'glow' });
  }
}
// Felsbrocken: von Ebenen behauen, weiche Kanten – drei Formen (vorher eine glatte Kugel oder ein Zwölfflächner)
const bkoFels3 = (i = 0, fein = GEO3_LOD < 1 ? 1 : 3) => geo3('bko:fels' + (((i % 3) + 3) % 3) + ':' + fein, () => {
  const j = ((i % 3) + 3) % 3, g = new THREE.IcosahedronGeometry(1, fein), P = g.attributes.position;
  const E = [], zuf = (k) => { const s = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  for (let k = 0; k < 15; k++) {
    const y = 1 - (2 * (k + 0.5)) / 15, r = Math.sqrt(1 - y * y), a = k * 2.399 + zuf(k) * 0.9;
    E.push([Math.cos(a) * r, y, Math.sin(a) * r, 0.74 + 0.24 * zuf(k + 40)]);
  }
  for (let k = 0; k < P.count; k++) {
    const x = P.getX(k), y = P.getY(k), z = P.getZ(k), l = Math.hypot(x, y, z), nx = x / l, ny = y / l, nz = z / l;
    let r = 1.06;
    for (const e of E) {
      const c = nx * e[0] + ny * e[1] + nz * e[2];
      if (c > 0.3) r = Math.min(r, e[3] / c);
    }
    r *= 0.985 + 0.05 * (gdrRausch3(nx * 3 + j * 5, ny * 3, nz * 3) - 0.5);
    P.setXYZ(k, nx * r, ny * r, nz * r);
  }
  return smoothGeo(g);
});

// --- Haare und Bärte: jede Strähne ist eine weiche Kurve, die erst in Wuchsrichtung und dann nach unten fällt --------
// list: [{p Wurzel, d Richtung, l Länge, b halbe Breite, bone, spitze [Knochen, Anteil], ton 0…1, w Welle}] im Modellmaß, dazu
// wahlweise n (Flächennormale statt mitte), gew (Knochengewichte statt bone), farbe [r, g, b] und aus(P) je Strähne (Tierfell,
// bosse3d-tiere.js). o.spitz: flache, spitz zulaufende Locken, o.wurzel: Helligkeit an der Wurzel (0.6), o.weich: so stark
// wird die Locke beleuchtet wie die Haut darunter (0…1, weiches Fell).
// o: col, hell, schwer (0…1), mitte (Punkt, von dem die Strähnen nach außen zeigen), aus(p) schiebt Punkte aus Kopf und Leib
function bkoStraehnen3(A, list, o) {
  const fern = GEO3_LOD < 1, nr = fern ? 3 : o.spitz ? 4 : 6, ns = o.spitz ? 3 : fern ? 4 : 5, pos = [], cl = [], si = [], sw = [], ha = [], idx = [], sh = [], hn = [], we = o.weich || 0;
  const c0 = new THREE.Color(o.col), hell = new THREE.Color(o.hell || lighter(o.col, 0.25)), c1 = hell.clone(), c = new THREE.Color();
  const d = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Vector3(), t = new THREE.Vector3(), s = o.schwer == null ? 0.4 : o.schwer;
  list.forEach((e, nrS) => {
    if (fern && nrS % 2 && !o.spitz) return;
    const P = e.p.slice(), st = e.l / nr, br = e.b * (fern ? 1.5 : 1), base = pos.length / 3, wz = o.wurzel == null ? 0.6 : o.wurzel;
    if (e.farbe) { c0.setRGB(e.farbe[0], e.farbe[1], e.farbe[2]); c1.copy(c0).lerp(hell, 0.6); }
    d.set(e.d[0], e.d[1], e.d[2]).normalize();
    for (let j = 0; j <= nr; j++) {
      const v = j / nr, spitze = j === nr;
      if (e.n) n.set(e.n[0], e.n[1], e.n[2]);
      else n.set(P[0] - o.mitte[0], (P[1] - o.mitte[1]) * 0.4, P[2] - o.mitte[2]);
      n.addScaledVector(d, -n.dot(d)).normalize();
      q.crossVectors(d, n);
      const w = o.spitz ? br * Math.min(1.1, 0.45 + 2.4 * v) * Math.pow(1 - v, 0.8) * 1.2 : br * (0.72 + 0.7 * v) * (1 - Math.pow(v, 2.4)), k = (wz + (1 - wz) * Math.min(1, v * 2.4)) * (0.95 + 0.1 * (nrS % 3));
      const G = typeof e.gew === 'function' ? e.gew(v) : e.gew || (e.spitze ? [[e.bone, 1 - e.spitze[1] * v], [e.spitze[0], e.spitze[1] * v]] : [[e.bone, 1]]);
      for (let i = 0; i < (spitze ? 1 : ns); i++) {
        const a = (i / ns) * Math.PI * 2 + Math.PI / 2, x = spitze ? 0 : Math.cos(a) * w, y = spitze ? 0 : Math.sin(a) * w * (o.spitz ? 0.36 : 0.5);
        pos.push(P[0] + q.x * x + n.x * y, P[1] + q.y * x + n.y * y, P[2] + q.z * x + n.z * y);
        aelPushW3(si, sw, G);
        if (we) hn.push(e.n ? e.n[0] : n.x, e.n ? e.n[1] : n.y, e.n ? e.n[2] : n.z);
        c.copy(c0).lerp(c1, Math.min(1, (o.spitz ? 0.36 : 0.55) * (e.ton || 0) + 0.45 * v * v + (spitze ? 0 : 0.18 * Math.max(0, Math.sin(a))))).multiplyScalar(k * (spitze ? 1 : 0.8 + 0.2 * Math.max(0, Math.sin(a))));
        cl.push(c.r, c.g, c.b);
        ha.push(Math.round(255 * (o.haut || 0)), 0, 0, 255);
        sh.push(Math.round(255 * (o.glanz || 0)));
      }
      if (spitze) break;
      // nächster Punkt: Schwere, leichte Welle quer
      t.copy(d);
      d.y -= s * (0.35 + v);
      d.addScaledVector(q, (e.w || 0) * Math.sin(v * 5.2 + nrS * 1.7));
      d.normalize();
      P[0] += (t.x + d.x) * 0.5 * st; P[1] += (t.y + d.y) * 0.5 * st; P[2] += (t.z + d.z) * 0.5 * st;
      if (e.aus) e.aus(P);
      else if (o.aus) o.aus(P);
    }
    for (let j = 0; j < nr; j++) for (let i = 0; i < ns; i++) {
      const a = base + j * ns + i, b = base + j * ns + ((i + 1) % ns);
      if (j === nr - 1) idx.push(a, base + nr * ns, b);
      else idx.push(a, a + ns, b, b, a + ns, b + ns);
    }
  });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
  G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
  G.setAttribute('shine', new THREE.BufferAttribute(new Uint8Array(sh), 1, true));
  G.setIndex(idx);
  G.computeVertexNormals();
  if (we) {
    const N = G.attributes.normal.array;
    for (let i = 0; i < N.length; i += 3) {
      const x = N[i] * (1 - we) + hn[i] * we, y = N[i + 1] * (1 - we) + hn[i + 1] * we, z = N[i + 2] * (1 - we) + hn[i + 2] * we, l = Math.hypot(x, y, z) || 1;
      N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l;
    }
  }
  A(G, null, { ao: 0, noShadow: true, mat: o.mat });
}
const bkoZufall3 = (k) => { const s = Math.sin(k * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
// Punkte aus Kopf (Kugel um K0) und Leib (rows, unter der Schulterhöhe) herausschieben
const bkoAus3 = (rows, K0, KS, yS) => (P) => {
  if (K0) {
    const x = (P[0] - K0[0]) / (0.98 * KS), y = (P[1] - K0[1]) / (1.08 * KS), z = (P[2] - K0[2] + 0.1 * KS) / (1.0 * KS), l = Math.hypot(x, y, z);
    if (l < 1.04 && l > 0.01) { const f = 1.04 / l; P[0] = K0[0] + x * f * 0.98 * KS; P[1] = K0[1] + y * f * 1.08 * KS; P[2] = K0[2] - 0.1 * KS + z * f * KS; }
  }
  if (rows && P[1] < yS) {
    const w = bkoStuetz3(rows, P[1], 2), c = bkoStuetz3(rows, P[1], 1), z = P[2] - c, t = z > 0 ? bkoStuetz3(rows, P[1], 3) : bkoStuetz3(rows, P[1], 4), l = Math.hypot(P[0] / w, z / t);
    if (l < 1.12 && l > 0.01) { const f = 1.12 / l; P[0] *= f; P[2] = c + z * f; }
  }
  return P;
};
// Bart: Strähnen vom Kinn, den Kieferrändern und unter der Lippe, dazu ein Schnurrbart. o: lang (Kopfmaß), rows, yS, wild
function bkoBart3(A, ort, K0, KS, C, o = {}) {
  const L = (o.lang || 2) * KS, W = (q) => [K0[0] + q[0] * KS, K0[1] + q[1] * KS, K0[2] + q[2] * KS], list = [];
  let k = 0;
  const rein = (q, d, l, b, w = 0.1) => {
    const z = bkoZufall3(++k);
    list.push({ p: W(q), d: [d[0] + (z - 0.5) * 0.2, d[1], d[2]], l: l * (0.82 + 0.36 * z), b: b * KS * (0.9 + 0.35 * bkoZufall3(k + 50)), bone: BB3.jaw, ton: bkoZufall3(k + 99), w });
  };
  // Kinn in drei Reihen
  for (const [y, z, n, xm, f] of [[-0.98, 0.66, 5, 0.36, 0.9], [-0.86, 0.9, 7, 0.46, 1], [-0.7, 0.95, 6, 0.36, 0.82]]) for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * 2 * xm;
    rein(ort(x, y, z - 0.9 * x * x), [x * 0.7, -0.55, 0.62], L * f * (1 - 0.75 * x * x), 0.15);
  }
  // Kieferrand bis zu den Ohren
  for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) {
    const t = i / 5, q = ort(sx * (0.52 + 0.26 * t - 0.06 * t * t), -0.72 + 0.72 * t, 0.62 - 0.52 * t);
    rein(q, [sx * (0.5 + 0.3 * t), -0.6, 0.4 - 0.3 * t], L * (0.62 - 0.36 * t), 0.15);
  }
  // Schnurrbart
  if (o.schnurr !== false) for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = 0.05 + i * 0.085;
    k++;
    list.push({ p: W(ort(sx * x, -0.33 - i * 0.012, 1.06 - 0.4 * x * x)), d: [sx * (0.9 - 0.1 * i), -0.18 - 0.1 * i, 0.42], l: L * (0.34 - 0.03 * i), b: 0.09 * KS, bone: BB3.head, ton: bkoZufall3(k + 9), w: 0.05 });
  }
  bkoStraehnen3(A, list, { col: C.beard, hell: C.beard2, schwer: 0.42, mitte: [K0[0], K0[1] - 0.7 * KS, K0[2] - 0.6 * KS], aus: bkoAus3(o.rows, null, KS, o.yS || 0), haut: o.haut, glanz: o.glanz });
}
// Haar: vom Scheitel nach hinten und zu den Seiten, liegt am Kopf an und fällt auf Schultern und Rücken
function bkoMaehne3(A, ort, K0, KS, C, o = {}) {
  const L = (o.lang || 2.4) * KS, list = [];
  let k = 200;
  for (const sx of [-1, 1]) for (const [x, n, z0, z1, l] of [[0.06, 7, 0.5, -0.75, 1], [0.5, 6, 0.32, -0.7, 0.92], [0.82, 4, 0.12, -0.55, 0.8]]) for (let i = 0; i < n; i++) {
    const z = z0 + ((z1 - z0) * i) / (n - 1), y = 1.03 * Math.sqrt(Math.max(0, 1 - (x / 1.02) ** 2 - ((z + 0.1) / 1.05) ** 2)), r = bkoZufall3(++k);
    list.push({ p: [K0[0] + sx * x * KS, K0[1] + (y + 0.02) * KS, K0[2] + z * KS], d: [sx * (0.55 + 0.3 * r), 0.1 - 0.75 * x, -0.62 + 0.3 * r - 0.4 * (i / n)], l: L * l * (0.85 + 0.3 * r), b: 0.17 * KS, bone: BB3.head, spitze: [BB3.neck, 0.5], ton: bkoZufall3(k + 31), w: 0.08 });
  }
  bkoStraehnen3(A, list, { col: C.hair || C.beard, hell: C.hairTop || C.beard2, schwer: o.schwer || 0.62, mitte: K0, aus: bkoAus3(o.rows, K0, KS * 1.02, o.yS || 0), haut: o.haut, glanz: o.glanz });
}
// buschige Brauen auf dem Wulst
function bkoBrauen3(A, ort, K0, KS, col, hell, lang = 0.34) {
  const list = [];
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) {
    const x = 0.13 + i * 0.12, q = ort(sx * x, 0.32 + 0.03 * Math.sin(i), 1.02 - 0.75 * x * x);
    list.push({ p: [K0[0] + q[0] * KS, K0[1] + q[1] * KS, K0[2] + q[2] * KS], d: [sx, 0.35 - 0.1 * i, 0.45], l: lang * KS * (0.8 + 0.4 * bkoZufall3(i + (sx > 0 ? 7 : 19))), b: 0.07 * KS, bone: BB3.head, ton: bkoZufall3(i * 3 + sx), w: 0 });
  }
  bkoStraehnen3(A, list, { col, hell, schwer: 0.14, mitte: K0 });
}
// Tuch vor Mund und Nase, die Spitze hängt auf die Brust
function bkoTuch3(A, key, K0, KS, C) {
  bkoRock3(A, key + ':tuch', {
    von: -1.42, bis: 1.42, nu: 22, nv: 8, falten: 7, tief: 0.07, saum: 0.05, spitz: 0.62, haut: 0.25, col: C.mask, kamm: C.maskTop, rand: darker(C.mask, 0.3), randB: 0.08, sat: 1.1,
    ring: (v, a) => {
      const q = Math.abs(a) / 1.42, y = (C.maskY || 0) - 0.16 * q * q - v * 1.75;
      return [K0[1] + y * KS, K0[2] + 0.04 * KS, (0.9 - 0.12 * v) * KS, (1.27 + (C.maskZ || 0) * Math.max(0, 1 - v * 2.6) - 0.1 * v + 0.05 * Math.sin(v * 3)) * KS, KS];
    },
    gew: (a, v) => [[BB3.head, 1 - 0.6 * v], [BB3.jaw, 0.6 * v]]
  });
  // Knoten im Nacken
  for (const sx of [-1, 1]) A(tube3([[K0[0], K0[1] - 0.12 * KS, K0[2] - 1.02 * KS], [K0[0] + sx * 0.22 * KS, K0[1] - 0.45 * KS, K0[2] - 1.25 * KS], [K0[0] + sx * 0.3 * KS, K0[1] - 0.95 * KS, K0[2] - 1.12 * KS]], 0.1 * KS, 0.05 * KS, 8, 5), C.mask, { bone: BB3.head, top: C.maskTop, noShadow: true });
}
// breiter Räuberhut: seitlich hochgeschlagene Krempe, eingedrückte Krone, Band (AH = Kopfrahmen)
function bkoHut3(b, AH, key, C) {
  const T = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.16, 0, 0.09)), v3 = new THREE.Vector3();
  const dreh = (x, y, z) => { v3.set(x, y, z).applyMatrix4(T); return [v3.x, v3.y + 0.52, v3.z - 0.04]; };
  AH(bsSheet3(key + 'krempe', 30, 5, (u, v) => {
    const a = u * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), r = 0.88 + v * (0.92 + 0.16 * c * c);
    return dreh(s * r * (1 - 0.2 * v * Math.abs(s)), v * v * (0.78 * Math.pow(Math.abs(s), 2.4) - 0.16 * c * c) + 0.03 * Math.sin(a * 5) * v, c * r);
  }, () => [[BB3.head, 1]], (u, v, s) => (s > 0 ? mixColor(C.hat, C.hatTop, 0.2 + 0.7 * v) : darker(C.hat, 0.15 + 0.2 * v)), 0.035), null, { mat: 'face', shade: 0 });
  AH(geo3('bko:hutkopf' + (GEO3_LOD < 1 ? 'f' : ''), () => {
    const g = new THREE.LatheGeometry([[1.0, -0.06], [0.98, 0.25], [0.95, 0.6], [0.9, 0.85], [0.74, 0.99], [0.4, 0.98], [0, 0.86]].map(([x, y]) => new THREE.Vector2(x, y)), GEO3_LOD < 1 ? 10 : 22), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), h = Math.max(0, y / 0.95);
      // vorn links und rechts eingedrückt, hinten höher
      const kn = Math.exp(-(((Math.abs(x) - 0.62) / 0.3) ** 2) - (((z - 0.45) / 0.45) ** 2)) * h * h;
      P.setXYZ(i, x * (1 - 0.34 * kn), y + 0.1 * h * (-z) - 0.05 * kn, z * (1 + 0.06 * h));
    }
    g.computeVertexNormals();
    return nahtZu3(g, GEO3_LOD < 1 ? 10 : 22);
  }), C.hat, { bone: BB3.head, p: [0, 0.52, -0.04], r: [-0.16, 0, 0.09], top: C.hatTop, topK: 0.6, shade: 0.35 });
  AH(torus3(0.99, 0.09, Math.PI * 2, 5, 26), C.band, { bone: BB3.head, p: dreh(0, 0.12, 0), r: [Math.PI / 2 - 0.16, 0.09, 0], s: [1.01, 1.01, 1.4], top: lighter(C.band, 0.15), shine: 0.5, noShadow: true });
}
// Schulterplatte: gewölbte Schale mit dickem Rand, darunter zwei Schienen am Oberarm. S = Schulter, E = Ellbogen, r = Radius
function bkoSchulter3(A, sx, S, E, r, C, o = {}) {
  const [ub] = bsArmB3(sx), fern = GEO3_LOD < 1, col = o.col || C.iron, top = o.top || C.ironTop, kante = o.kante || C.gold || top;
  const D = [S[0] + sx * 0.1 * r, S[1] + 0.14 * r, S[2]], neig = sx * 0.5;
  A(lathe3('bko:schulter', [[0, 0.86], [0.5, 0.74], [0.82, 0.44], [0.95, 0.08], [1.0, -0.06], [1.08, -0.07], [1.1, 0.0], [1.05, 0.1], [0.98, 0.4], [0.76, 0.72], [0.42, 0.93], [0, 1.0]], fern ? 10 : 22), col, { bone: ub, p: D, r: [0, 0, -neig], s: [r * 1.16, r * 1.02, r * 1.2], top, topK: 0.55, shade: 0.25, shine: o.shine == null ? 0.8 : o.shine });
  A(torus3(1.07, 0.055, Math.PI * 2, fern ? 3 : 5, fern ? 12 : 26), kante, { bone: ub, p: [D[0], D[1], D[2]], r: [Math.PI / 2, -neig, 0], s: [r * 1.16, r * 1.2, r], shine: 1, noShadow: true });
  if (o.glut) A(torus3(0.99, 0.04, Math.PI * 2, 3, fern ? 12 : 22), o.glut, { bone: ub, p: [D[0] - sx * 0.02 * r, D[1] - 0.1 * r, D[2]], r: [Math.PI / 2, -neig, 0], s: [r * 1.12, r * 1.16, r], mat: 'glow', noShadow: true });
  // Schienen folgen dem Oberarm
  const d = [E[0] - S[0], E[1] - S[1], E[2] - S[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
  for (let k = 0; k < 2; k++) {
    const t = (r * (0.62 + k * 0.42)) / l, p = [S[0] + d[0] * t + sx * 0.03 * r, S[1] + d[1] * t, S[2] + d[2] * t];
    pointAt3(A, lathe3('bko:schiene', [[0.9, 0.3], [0.94, -0.2], [1.0, -0.24], [1.02, -0.18], [0.98, 0.3]], fern ? 8 : 18), col, p, [-d[0], -d[1], -d[2]], { bone: ub, s: [r * (1.0 - 0.06 * k), r * 0.62, r * (1.02 - 0.06 * k)], top, topK: 0.5, shine: 0.8, shade: 0.25, noShadow: true });
  }
  // Nieten entlang der Kante
  if (!fern) for (let k = 0; k < 7; k++) {
    const a = (k / 6 - 0.5) * 2.6, x = Math.cos(a) * 1.05 * r * 1.16, z = Math.sin(a) * 1.05 * r * 1.2, c = Math.cos(-neig), s = Math.sin(-neig), y = 0.13 * r;
    A(ball(6), kante, { bone: ub, p: [D[0] + sx * x * c - y * s, D[1] + sx * x * s + y * c, D[2] + z], s: r * 0.055, shine: 1, noShadow: true });
  }
  if (o.dornen) for (let k = 0; k < 3; k++) {
    const a = (k - 1) * 0.62;
    bsSpike3(A, r * (0.62 - 0.12 * Math.abs(k - 1)), r * 0.15, o.dornCol || top, [D[0] + sx * r * 0.42, D[1] + r * 0.78, D[2] + Math.sin(a) * r * 0.75], [sx * 0.55, 1, Math.sin(a) * 0.7], { bone: ub, shine: 0.85 });
  }
}
// Armschiene, Beinschiene, Fellstulpe: folgt dem Glied von a nach b (Radien ra, rb), Wulstrand oben und unten, Riemen
function bkoStulpe3(A, bone, a, b, ra, rb, o) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, fern = GEO3_LOD < 1, q = Math.round((ra / rb) * 20) / 20;
  const g = lathe3('bko:stulpe' + q, [[0.86, 0], [1.08, -0.01], [1.13, 0.05], [1.05, 0.1], [1.0, 0.14], [1.02 * (0.5 + 0.5 * q), 0.5], [1.0 * q, 0.86], [1.05 * q, 0.9], [1.13 * q, 0.95], [1.08 * q, 1.01], [0.86 * q, 1]], fern ? 8 : 18);
  pointAt3(A, g, o.col, b, [-d[0], -d[1], -d[2]], { bone, s: [rb, l, rb], top: o.top, topK: 0.45, shade: 0.28, shine: o.shine || 0, haut: o.haut });
  if (fern) return;
  // Riemen mit Schnalle
  for (const t of o.riemen || []) {
    const r = ra + (rb - ra) * t, p = bsLerp3(a, b, t);
    pointAt3(A, geo3('bko:riemen', () => { const t2 = new THREE.TorusGeometry(1.03, 0.055, 5, 20); t2.rotateX(Math.PI / 2); return t2; }), o.riemCol || darker(o.col, 0.35), p, [-d[0], -d[1], -d[2]], { bone, s: [r, r * 1.8, r], shine: 0.2, noShadow: true });
    A(roundBox(0.3, 0.34, 0.12, 0.05), o.kante || o.top || lighter(o.col, 0.3), { bone, p: [p[0], p[1], p[2] + r * 1.05], s: r, shine: 1, noShadow: true });
  }
}
// Rücken des Bosses (für Umhänge): hinterste Tiefe z an der Stelle x, y – darüber liegt der Stoff
function bkoRuecken3(J, rows, leg, k = 1.12) {
  const R = bkoStoffRing3(J, rows, leg, J.hipY + 0.04, k);
  return (x, y) => { const r = R(y), q = Math.min(0.97, Math.abs(x) / (r[2] * k)); return r[1] - r[4] * Math.sqrt(1 - q * q); };
}

// Stiefel aus einem Stück: Schaft, Spann, Spitze und Absatz, flache Sohle, umgeschlagener Schaft. Ak = Knöchel, r = Radius
// o: hoch (Schaft), sohle, schaft (Weite des Schafts), eisen (Eisenschuh mit Lamellen)
function bkoStiefel3(A, sx, K, Ak, r, col, o = {}) {
  const [, sb, fb] = bsLegB3(sx), fern = GEO3_LOD < 1, ns = fern ? 8 : 14, h = o.hoch || r * 4.6, eng = o.schaft || 1;
  // Mittellinie: Schaft hinab, über die Ferse nach vorn; [y, z, Breite, Tiefe quer zur Linie, Winkel der Scheibe]
  const R = [[h, -0.1, 1.42, 1.42, 0], [h * 0.72, -0.12, 1.3, 1.34, 0], [h * 0.45, -0.1, 1.1, 1.14, 0], [r * 1.55, -0.05, 1.05, 1.18, 0.25], [r * 1.0, 0.35, 1.16, 1.2, 0.85], [r * 0.82, 1.1, 1.26, 0.86, 1.35], [r * 0.66, 1.95, 1.2, 0.66, 1.5], [r * 0.5, 2.55, 0.8, 0.46, 1.57], [r * 0.42, 2.82, 0.2, 0.16, 1.57], [r * 0.42, 2.85, 0.01, 0.01, 1.57]];
  const pos = [], cl = [], si = [], sw = [], idx = [], c = new THREE.Color(), c0 = new THREE.Color(col), c1 = new THREE.Color(lighter(col, 0.16)), cd = new THREE.Color(darker(col, 0.5)), cs = new THREE.Color(o.sohle || darker(col, 0.6));
  R.forEach(([y, z, b, t, w], j) => {
    for (let i = 0; i < ns; i++) {
      const a = (i / ns) * Math.PI * 2, q = j < 3 ? eng : 1, ca = Math.cos(a) * q, sa = Math.sin(a) * q, x = sa * b * r;
      // Scheibe um w nach vorn gekippt: ca = vorn am Schaft, oben am Spann
      let py = y + ca * t * r * Math.sin(w), pz = z * r + ca * t * r * Math.cos(w);
      const fuss = hautStufe3(0.2, 0.9, w), falte = fuss * (1 - fuss) * 4 + (j === 2 ? 0.6 : 0);
      if (py < 0.012 && w > 0) py = 0.012;
      pos.push(Ak[0] + x * (1 + 0.03 * falte * Math.sin(a * 6 + j)), py, Ak[2] + pz);
      const g = hautStufe3(r * 1.9, r * 1.1, py);
      aelPushW3(si, sw, [[sb, 1 - g], [fb, g]]);
      c.copy(c0).lerp(c1, 0.5 + 0.5 * ca * (w > 0 ? 1 : 0.6)).lerp(cd, 0.35 * falte * (0.5 + 0.5 * Math.sin(a * 6 + j))).lerp(cs, py < r * 0.22 ? 0.85 : 0).multiplyScalar((0.86 + 0.14 * hautStufe3(0, h, py)) * (o.eisen && w > 0.5 && ca > -0.2 ? 0.72 + 0.4 * ((j * 1.0) % 2) : 1));
      cl.push(c.r, c.g, c.b);
    }
  });
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < ns; i++) {
    const a = j * ns + i, b = j * ns + ((i + 1) % ns);
    idx.push(a, a + ns, b, b, a + ns, b + ns);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
  G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  G.setIndex(idx);
  G.computeVertexNormals();
  A(G, null, { ao: 0, haut: o.eisen ? 0 : 0.35, shine: o.eisen ? 0.8 : 0.15 });
  // Stulpe und Riemen mit Schnalle
  if (o.stulpe !== 0) bkoStulpe3(A, sb, [Ak[0], h * 1.06, Ak[2] - 0.1 * r], [Ak[0], h * 0.8, Ak[2] - 0.12 * r], r * 1.54, r * 1.44, { col: lighter(col, 0.08), top: lighter(col, 0.2), haut: 0.35 });
  if (!fern) {
    pointAt3(A, geo3('bko:riemen', () => { const t2 = new THREE.TorusGeometry(1.03, 0.055, 5, 20); t2.rotateX(Math.PI / 2); return t2; }), darker(col, 0.4), [Ak[0], r * 1.75, Ak[2] + r * 0.05], [0, 1, -0.45], { bone: fb, s: [r * 1.13, r * 2, r * 1.28], noShadow: true });
    A(roundBox(0.3, 0.34, 0.12, 0.05), o.kante || '#a87a3a', { bone: fb, p: [Ak[0] + sx * r * 1.12, r * 1.75, Ak[2] + r * 0.1], r: [0, Math.PI / 2, 0], s: r, shine: 1, noShadow: true });
  }
}

// Zug mit eigener Farbe, eigenen Gewichten und Hautmerkmal: Punkte pts (weiche Kurve), rr = Radius je Punkt oder Funktion(v),
// col(v, a) → Farbe, gew(v, p) → [[Knochen, Gewicht], …], platt = Höhe zu Breite, haut = Stärke der Struktur
function bkoZug3(A, key, pts, rr, seg, rad, o) {
  // o.schatten: [Ringe, Punkte] eines eigenen groben Schattennetzes, das den Gewichten folgt (Arme, Stangenwaffen; seit 16.82)
  if (o.schatten) {
    if (GEO3_LOD >= 1) bkoZug3(A, key + ':schatten', pts, rr, o.schatten[0], o.schatten[1], { gew: o.gew, platt: o.platt, mat: 'shadow', col: () => '#000000', haut: 0 });
    o = Object.assign({}, o, { schatten: null, noShadow: true });
  }
  seg = lodSeg3(seg, 3);
  rad = lodSeg3(rad, 4);
  A(geo3('bko:zug:' + key + ':' + seg + ',' + rad, () => {
    const K = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal'), F = K.computeFrenetFrames(seg, false);
    const pos = [], cl = [], si = [], sw = [], ha = [], idx = [], c = new THREE.Color(), P = new THREE.Vector3(), R = typeof rr === 'function' ? rr : typeof rr === 'number' ? () => rr : (v) => { const f = v * (rr.length - 1), i = Math.min(rr.length - 2, Math.floor(f)); return rr[i] + (rr[i + 1] - rr[i]) * (f - i); };
    const h = o.haut == null ? 0.45 : o.haut;
    for (let j = 0; j <= seg; j++) {
      const v = j / seg, r = Math.max(0.0008, R(v)), N = F.normals[j], B = F.binormals[j];
      K.getPointAt(v, P);
      const G = o.gew(v, P);
      for (let i = 0; i < rad; i++) {
        const a = (i / rad) * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r * (o.platt || 1);
        pos.push(P.x + N.x * x + B.x * y, P.y + N.y * x + B.y * y, P.z + N.z * x + B.z * y);
        c.set(o.col(v, a));
        cl.push(c.r, c.g, c.b);
        aelPushW3(si, sw, G);
        ha.push(Math.round(255 * h), Math.round(255 * (o.glut || 0)), 0, 255);
      }
    }
    for (let j = 0; j < seg; j++) for (let i = 0; i < rad; i++) {
      const a = j * rad + i, b = j * rad + ((i + 1) % rad);
      idx.push(a, b, a + rad, b, b + rad, a + rad);
    }
    // o.zu: Enden schließen (Hörner, Keulen) – offen bleibt sonst auch die Umrisshülle offen
    if (o.zu) for (const v of [0, 1]) {
      const m = pos.length / 3, j0 = v * seg * rad, T = F.tangents[v * seg], e = (v ? 1 : -1) * Math.max(0.002, R(v)) * 0.8;
      K.getPointAt(v, P);
      pos.push(P.x + T.x * e, P.y + T.y * e, P.z + T.z * e);
      c.set(o.col(v, 0));
      cl.push(c.r, c.g, c.b);
      aelPushW3(si, sw, o.gew(v, P));
      ha.push(Math.round(255 * h), 0, 0, 255);
      for (let i = 0; i < rad; i++) {
        const a = j0 + i, b = j0 + ((i + 1) % rad);
        if (v) idx.push(a, b, m); else idx.push(b, a, m);
      }
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    G.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  }), null, { ao: 0, mat: o.mat, shine: o.shine, top: null, noShadow: o.noShadow, shadowExact: o.shadowExact });
}
// Paarhuf mit Fellkranz über dem Kronrand. Ak = Knöchel, r = Radius des Beins dort
function bkoHuf3(A, sx, Ak, r, C, o = {}) {
  const [, sb, fb] = bsLegB3(sx), fern = GEO3_LOD < 1;
  for (const hx of [-1, 1]) A(lathe3('bko:huf', [[0, 0], [0.96, 0], [1.0, 0.06], [0.86, 0.5], [0.72, 0.86], [0.5, 1.0], [0, 1.02]], fern ? 7 : 14), C.hoof, { bone: fb, p: [Ak[0] + hx * r * 0.56, 0, Ak[2] + r * 0.62], r: [-0.3, hx * 0.1, 0], s: [r * 0.66, r * 1.9, r * 1.25], top: lighter(C.hoof, 0.12), shine: 0.55, haut: 0 });
  const col = C.fur || C.skinD || darker(C.skin, 0.3), T = [], n = fern ? 7 : 11;
  for (const [y, l, m] of [[r * 2.9, 1.7, 0], [r * 2.3, 1.15, 0.5]]) for (let k = 0; k < n; k++) {
    const a = ((k + m) / n) * Math.PI * 2, d = [Math.sin(a), 0, Math.cos(a)];
    T.push([[Ak[0] + d[0] * r * 0.98, y, Ak[2] + d[2] * r * 0.98 + (y < r * 2.5 ? r * 0.12 : 0)], [d[0] * 0.35, -1, d[2] * 0.35], d, r * l, r * 0.4, sb]);
  }
  bkoFell3(A, T, col, C.furTop || lighter(col, 0.22));
}
// Flammenzungen: roots [[Punkt, Richtung, Länge, Breite]…]
function bkoFlammen3(A, roots, C, bone, o = {}) {
  bkoStraehnen3(A, roots.map(([p, d, l, br], k) => ({ p, d, l: l * (0.75 + 0.5 * bkoZufall3(k + 3)), b: br, bone, ton: bkoZufall3(k + 70), w: 0.55 })), { col: o.fuss || C.lava, hell: o.spitz || C.lavaHi || lighter(C.lava, 0.45), schwer: o.schwer == null ? -0.3 : o.schwer, mitte: o.mitte, mat: 'glow' });
}
// Geschlossener Helm aus einem Stück: Höhenringe [y, Seite, vorn, hinten] im Kopfmaß, Kiel über dem Gesicht, Sehschlitz mit
// Glut, Atemlöcher, Visierkante, Scheitelgrat, Scharniere. o: art ('ritter', 'topf'), col, top, tief, kante, rost
const BKO_HELM = {
  ritter: [[-1.12, 0.86, 0.9, 1.02], [-0.96, 0.76, 0.9, 0.86], [-0.62, 0.82, 1.12, 0.87], [-0.24, 0.91, 1.25, 0.96], [0.12, 0.96, 1.12, 1.02], [0.34, 0.97, 1.05, 1.04], [0.66, 0.86, 0.92, 0.94], [0.92, 0.62, 0.66, 0.7], [1.1, 0.34, 0.36, 0.38], [1.17, 0, 0, 0]],
  topf: [[-1.12, 0.95, 1.06, 0.97], [-0.98, 0.97, 1.08, 0.99], [-0.3, 0.99, 1.13, 1.0], [0.12, 1.0, 1.12, 1.01], [0.24, 1.0, 1.07, 1.01], [0.72, 0.94, 0.98, 0.95], [0.9, 0.86, 0.89, 0.87], [0.99, 0.5, 0.52, 0.5], [1.02, 0, 0, 0]]
};
function bkoHelm3(A, key, at, hs, C, o = {}) {
  const art = o.art || 'ritter', R = BKO_HELM[art], hb = BB3.head, fern = GEO3_LOD < 1, kiel = art === 'topf' ? 0.04 : 0.1;
  const col = o.col || C.plate, top = o.top || C.plateTop, tief = o.tief || C.plateD || darker(col, 0.4), kante = o.kante || C.trim, W = [[hb, 1]];
  // Punkt auf der Schale: Winkel a (0 vorn), Höhe y, k Abstand
  const pkt = (a, y, k = 1) => {
    const ca = Math.cos(a), z = ca * bkoStuetz3(R, y, ca > 0 ? 2 : 3) + (ca > 0 ? kiel * Math.exp(-((a / 0.2) ** 2)) * hautStufe3(0.5, -0.1, y) : 0);
    return [at[0] + Math.sin(a) * bkoStuetz3(R, y, 1) * k * hs, at[1] + y * hs, at[2] + z * k * hs];
  };
  A(geo3('bko:helm:' + key + (fern ? 'f' : ''), () => {
    const nu = fern ? 14 : 34, Y = [], pos = [], cl = [], idx = [], c = new THREE.Color(), c0 = new THREE.Color(col), ch = new THREE.Color(top), cd = new THREE.Color(tief), cr = o.rost ? new THREE.Color(o.rost) : null;
    R.forEach((r, i) => { Y.push(r[0]); if (!fern && i < R.length - 1) Y.push((r[0] + R[i + 1][0]) / 2); });
    for (const y of Y) for (let i = 0; i < nu; i++) {
      const a0 = (i / nu) * Math.PI * 2, a = a0 > Math.PI ? a0 - Math.PI * 2 : a0, p = pkt(a, y), vorn = Math.abs(a) < 1.6 ? 1 : 0;
      pos.push(p[0], p[1], p[2]);
      const f = 0.8 * Math.exp(-((a / 0.13) ** 2)) * hautStufe3(0.35, 0.1, y) + 0.55 * Math.max(0, (y - 0.25) / 0.9) + 0.35 * Math.max(0, Math.cos(a - 0.7)) * 0.6 - 0.9 * vorn * Math.exp(-(((y - 0.31) / 0.07) ** 2)) - 0.6 * hautStufe3(-0.55, -1.1, y) - 0.25;
      c.copy(c0).lerp(f > 0 ? ch : cd, Math.min(0.85, Math.abs(f)));
      if (cr) c.lerp(cr, 0.75 * hautStufe3(0.52, 0.7, gdrRausch3(p[0] * 9, p[1] * 9, p[2] * 9)));
      c.multiplyScalar(0.92 + 0.12 * gdrRausch3(p[0] * 30, p[1] * 8, p[2] * 30));
      cl.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < nu; i++) {
      const a = j * nu + i, b = j * nu + ((i + 1) % nu);
      idx.push(a, b, a + nu, b, b + nu, a + nu);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  }), null, { bone: hb, ao: 0.08, shine: 0.95, haut: 0 });
  const streif = (nr, a0, a1, ym, h, k, farbe, q) => A(geo3('bko:helmschlitz:' + key + nr + (fern ? 'f' : ''), () => {
    const n = fern ? 5 : 12, pos = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const v = i / n, a = a0 + (a1 - a0) * v, s = h * Math.pow(Math.sin(Math.PI * (0.04 + 0.92 * v)), 0.35);
      pos.push(...pkt(a, ym(a) - s, k), ...pkt(a, ym(a) + s, k));
      if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setIndex(idx);
    G.computeVertexNormals();
    return G;
  }), farbe, Object.assign({ bone: hb, noShadow: true, haut: 0 }, q));
  const ym = (a) => 0.13 + (art === 'topf' ? 0 : 0.07 * Math.abs(a));
  streif('d', -1.05, 1.05, ym, 0.1, 1.012, '#060408', { mat: 'face', ao: 0 });
  for (const sx of [-1, 1]) {
    streif('g' + sx, sx > 0 ? 0.13 : -0.86, sx > 0 ? 0.86 : -0.13, ym, 0.05, 1.03, C.eye || C.glow, { mat: 'glow' });
    if (!fern) for (let k = 0; k < 7; k++) A(ball(6), '#060408', { bone: hb, p: pkt(sx * (0.3 + 0.17 * (k % 4) + (k > 3 ? 0.085 : 0)), -0.3 - (k > 3 ? 0.21 : 0), 0.985), s: [0.036 * hs, 0.055 * hs, 0.03 * hs], mat: 'face', noShadow: true, haut: 0 });
    A(ball(8), kante, { bone: hb, p: pkt(sx * 1.5, 0.22, 1.01), s: [0.05 * hs, 0.11 * hs, 0.11 * hs], shine: 1, noShadow: true });
  }
  const rand = { col: () => kante, gew: () => W, haut: 0, shine: 1, noShadow: true };
  bkoZug3(A, key + ':visier', Array.from({ length: 11 }, (_, i) => { const a = (i / 5 - 1) * 1.5; return pkt(a, 0.33 + 0.05 * Math.cos(a * 2), 1.012); }), 0.034 * hs, 20, 5, rand);
  bkoZug3(A, key + ':hals', Array.from({ length: 17 }, (_, i) => pkt((i / 16) * Math.PI * 2 - Math.PI, -1.08, 1.01)), 0.045 * hs, 28, 5, rand);
  if (art !== 'topf') bkoZug3(A, key + ':grat', [pkt(0, 0.42, 1.01), pkt(0, 0.68, 1.02), pkt(0, 0.92, 1.03), [at[0], at[1] + 1.2 * hs, at[2]], pkt(Math.PI, 0.92, 1.03), pkt(Math.PI, 0.6, 1.02), pkt(Math.PI, 0.1, 1.01)], 0.05 * hs, 18, 6, rand);
  else for (const [nr, P] of [['q', Array.from({ length: 7 }, (_, i) => pkt((i / 3 - 1) * 0.5, 0.42, 1.012))], ['s', [pkt(0, 0.7, 1.012), pkt(0, 0.45, 1.012), pkt(0, 0.0, 1.012), pkt(0, -0.45, 1.012), pkt(0, -0.9, 1.012)]]]) if (nr === 's') bkoZug3(A, key + ':kreuz' + nr, P, 0.045 * hs, 10, 5, rand);
  return pkt;
}
// Hängende Panzerplatten um die Hüfte (Taschen): sie liegen über dem Stoff und schwingen mit den Schenkeln
function bkoTaschen3(b, A, key, J, rows, leg, o) {
  const Rg = bkoStoffRing3(J, rows, leg, J.hipY + 0.05, 1.16);
  for (const sx of [-1, 1]) [[0.5, 0.62, 1], [1.28, 0.74, 0.94], [2.25, 0.86, 0.88]].forEach(([m, w, l], nr) => {
    bsSheetAdd3(b, A, bsSheet3('bko:tasche:' + key + sx + nr, 6, 7, (u, v) => {
      const a = sx * (m + (u - 0.5) * w * (1 - 0.1 * v)), h = 2 * u - 1, y = o.y - v * o.lang * l * (1 - 0.14 * h * h * v), r = Rg(y), ca = Math.cos(a), k = 1 + 0.05 * v + 0.045 * (1 - h * h) + 0.012 * ((v * 3) % 1);
      return [Math.sin(a) * r[2] * k, y, r[1] + ca * (ca > 0 ? r[3] : r[4]) * k];
    }, (u, v) => [[BB3.pelvis, 1 - 0.7 * v], [bsLegB3(sx)[0], 0.7 * v]], (u, v, s) => {
      const h = Math.abs(2 * u - 1);
      if (s * sx < 0) return darker(o.tief, 0.3);
      return v > 0.9 || h > 0.86 ? o.kante : mixColor(mixColor(o.col, o.top, 0.75 * (1 - h * h) * (1 - (v * 3) % 1)), o.tief, (v * 3) % 1 > 0.86 ? 0.8 : 0.15);
    }, 0.012), nr === 0);
  });
}
