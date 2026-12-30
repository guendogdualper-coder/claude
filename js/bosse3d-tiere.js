'use strict';
// Körper der vierbeinigen Bosse (seit 16.79): Wölfe, Raubkatzen, Steinbock, Bären und Mammut aus denselben Blender-Netzen
// wie die gewöhnlichen Tiere (js/drei-wolf.js, drei-katze.js …), aber umgeformt: mächtige Schultern, dicker Hals, starke
// Läufe und Pranken, dazu Fell aus einzelnen Locken. Bis 16.78 waren sie aus Röhren, Kugeln und Kegeln zusammengesetzt.
// bqoMass3 rechnet die Maße (Gelenke J, Punkte für Effekte) aus dem Skelett der Vorlage und den Reglern einer Bauart,
// bqoLeib3 legt Leib, Kiefer, Augen und Schattenmodell ins Modell und gibt einen Griff K auf die Oberfläche zurück: damit
// sitzen Fell (bqoFell3), Schichten (bqoSchale3: Moos, Knochenmaske, Eis), Zeichnungen (bqoBand3), Eisenringe (bqoReif3),
// Kristalle und Ketten genau auf der Haut. Alle Längen dieser Helfer gelten im Maß der Vorlage (Schulterhöhe rund 0,85).

// Knochen der Vorlage → Knochen der vierbeinigen Bosse (BQ3); der Rumpf (-1) wird der Länge nach zwischen Hinterleib und
// Brust aufgeteilt
const BQO_NR3 = {
  0: 0, 1: -1, 2: BQ3.head, 3: BQ3.upFL, 4: BQ3.upFR, 5: BQ3.upBL, 6: BQ3.upBR, 7: BQ3.t1, 8: BQ3.chest, 9: BQ3.chest, 10: BQ3.neck, 11: BQ3.jaw, 12: BQ3.body,
  13: BQ3.loFL, 14: BQ3.loFR, 15: BQ3.loBL, 16: BQ3.loBR, 17: BQ3.pwFL, 18: BQ3.pwFR, 19: BQ3.pwBL, 20: BQ3.pwBR, 21: BQ3.t2, 22: BQ3.t3, 23: BQ3.earL, 24: BQ3.earR, 25: BQ3.head, 26: -1
};
// Körperteil je Knochen der Vorlage: R Rumpf, N Hals, K Kopf, J Kiefer, O Ohr, S Schwanz, A Oberarm, a Unterarm, p Vorderpfote,
// H Keule, h Unterschenkel, f Hinterpfote, U Rüssel (nur Mammut)
const BQO_TEIL3 = { 0: 'R', 1: 'R', 8: 'R', 9: 'R', 12: 'R', 26: 'R', 10: 'N', 2: 'K', 25: 'K', 11: 'J', 23: 'O', 24: 'O', 7: 'S', 21: 'S', 22: 'S', 3: 'A', 4: 'A', 13: 'a', 14: 'a', 17: 'p', 18: 'p', 5: 'H', 6: 'H', 15: 'h', 16: 'h', 19: 'f', 20: 'f' };
const BQO_BEIN3 = { 3: 0, 13: 1, 17: 2, 4: 3, 14: 4, 18: 5, 5: 6, 15: 7, 19: 8, 6: 9, 16: 10, 20: 11 };
// linke und rechte Knochen vertauschen (gespiegeltes Zubehör)
const BQO_SPIEGEL3 = {};
for (const [l, r] of [[BQ3.upFL, BQ3.upFR], [BQ3.loFL, BQ3.loFR], [BQ3.pwFL, BQ3.pwFR], [BQ3.upBL, BQ3.upBR], [BQ3.loBL, BQ3.loBR], [BQ3.pwBL, BQ3.pwBR], [BQ3.earL, BQ3.earR]]) { BQO_SPIEGEL3[l] = r; BQO_SPIEGEL3[r] = l; }
const bqoSp3 = (q) => (BQO_SPIEGEL3[q] == null ? q : BQO_SPIEGEL3[q]);

// Maße einer Bauart. name = Netz in BLENDER3; o: k (Größe), leib [[z, Breite, Höhe]…], hals [an der Schulter, am Kopf],
// kopf, ohr, rute, beinV/beinH (Dicke an Schulter, Ellbogen, Handgelenk, Pfote bzw. Hüfte, Knie, Sprunggelenk, Pfote),
// buckel [z, halbe Länge, Höhe], kopfV [dy, dz], stand (Beine weiter auseinander), vor (Vorsilbe von Auge, Kiefer und Schatten), teil [z hinten, z vorn] (Übergang vom
// Hinterleib zur Brust), relief (Muskeln und Furchen), ruecken (Rückenhöhe), hoch (Höhe des Modells), nr/teile (Rüssel)
function bqoMass3(name, o) {
  const W = wolfDaten3(name), R = W.R, an = W.an, k = o.k;
  const M = { name, vor: o.vor || name, o, k, R, an, W, off: o.kopfV || [0, 0], leib: o.leib || [[0, 1, 1]], halsA: [R[10], R[2]], nr: o.nr || {}, teile: Object.assign({}, BQO_TEIL3, o.teile) };
  M.mitte = [[R[5][2], R[5][1] + 0.02], [R[3][2], R[3][1] + 0.02]];
  M.teil = o.teil || [R[12][2] - 0.04, R[12][2] + 0.3];
  M.beine = W.beine.map((L) => {
    const kx = bkoStuetz3(M.leib, R[L.up][2], 1), dx = L.sx * (Math.abs(R[L.up][0]) * (kx - 1) + (o.stand || 0)), f = L.front ? an.pfoteV : an.pfoteH;
    return { L, dx, g: L.front ? o.beinV || [1, 1, 1, 1] : o.beinH || [1, 1, 1, 1], S: R[L.up], E: R[L.low], C: R[L.foot], T: [f[0] * L.sx, f[1], f[2]] };
  });
  const P = (M.punkt = (p, teil, i) => bqoPunkt3(M, p[0], p[1], p[2], teil, i, [0, 0, 0]).map((v) => v * k));
  const bein = (i) => {
    const B = M.beine[i], f = B.L.front ? an.pfoteV : an.pfoteH, z = B.L.zehe - (f[3] - f[2]) * 0.35;
    return [P(B.S, 'B', i * 3), P(B.E, 'B', i * 3), P(B.C, 'B', i * 3 + 1), P([f[0], 0.012, z], 'B', i * 3 + 2)];
  };
  const H = o.becken || [R[5][1] + 0.03, R[5][2] + 0.04], C = o.brust || [R[3][1] + 0.1, R[3][2] - 0.12], ru = an.rute, m = [0, an.zunge[1], (an.nase || an.zunge)[2]];
  const J = (M.J = {
    body: [0, H[0] * k, H[1] * k], chest: [0, C[0] * k, C[1] * k], neck: P(R[10], 'N'), head: P(R[2], 'K'), jaw: P(R[11], 'K'),
    tail: [P(ru[0], 'S'), P(ru[1], 'S'), P(ru[2], 'S')], fl: bein(0), bl: bein(2), ear: P(R[23], 'O', 0)
  });
  M.pts = {
    mouth: [BQ3.jaw, P([0, m[1], m[2] - 0.05], 'K')], emit: [BQ3.head, P([0, m[1] + 0.01, m[2] + 0.03], 'K')], core: [BQ3.chest, [0, J.chest[1], J.chest[2] + 0.12 * k]],
    weapon: [BQ3.pwFL, P([an.pfoteV[0], 0.05, an.pfoteV[3]], 'B', 2)], back: [BQ3.chest, P([0, (o.ruecken || 0.86) + 0.03, R[3][2] - 0.12], 'R')], sky: [BQ3.head, P([0, an.krone[1] + 0.06, an.krone[2]], 'K')], tail: [BQ3.t3, P(ru[3], 'S')]
  };
  return M;
}
// Ein Punkt der Vorlage in der Bauart. teil: R Rumpf, N Hals, K Kopf, O Ohr (i: 0 links, 1 rechts), S Schwanz, B Bein (i = Bein * 3 + Glied)
function bqoPunkt3(M, x, y, z, teil, i, out) {
  const o = M.o, R = M.R;
  if (teil === 'R') {
    const yc = bkoStuetz3(M.mitte, z, 1), kx = bkoStuetz3(M.leib, z, 1), ky = bkoStuetz3(M.leib, z, 2);
    let Y = yc + (y - yc) * ky;
    if (o.buckel) {
      const t = (z - o.buckel[0]) / o.buckel[1];
      Y += o.buckel[2] * Math.exp(-t * t) * hautStufe3(yc - 0.02, yc + 0.18, y);
    }
    out[0] = x * kx; out[1] = Y; out[2] = z;
  } else if (teil === 'N') {
    const a = M.halsA[0], b = M.halsA[1], dy = b[1] - a[1], dz = b[2] - a[2], l2 = dy * dy + dz * dz;
    const t = ((y - a[1]) * dy + (z - a[2]) * dz) / l2, u = Math.max(0, Math.min(1, t)), h = o.hals || [1, 1], kr = h[0] + (h[1] - h[0]) * u;
    const cy = a[1] + dy * t, cz = a[2] + dz * t;
    out[0] = x * kr; out[1] = cy + (y - cy) * kr + M.off[0] * u; out[2] = cz + (z - cz) * kr + M.off[1] * u;
  } else if (teil === 'K' || teil === 'O') {
    const H = R[2], kk = o.kopf || 1;
    let X = x, Y = y, Z = z;
    if (teil === 'O') {
      const E = M.an.ohr[0], T = M.an.ohr[1], ko = o.ohr || 1, sx = i ? -1 : 1;
      // zur Spitze hin schmaler und etwas länger (die Vorlage ist dort stumpf)
      const ax = (T[0] - E[0]) * sx, ay = T[1] - E[1], az = T[2] - E[2], t = ((x - E[0] * sx) * ax + (y - E[1]) * ay + (z - E[2]) * az) / (ax * ax + ay * ay + az * az);
      const sp = o.ohrSpitz || 0, v = sp * (0.22 * hautStufe3(0.4, 0.8, t) + 0.72 * hautStufe3(0.8, 1.1, t)), q = t + 0.18 * sp * hautStufe3(0.8, 1.1, t);
      X = E[0] * sx + ((x - E[0] * sx - ax * t) * (1 - v) + ax * q) * ko; Y = E[1] + ((y - E[1] - ay * t) * (1 - v) + ay * q) * ko; Z = E[2] + ((z - E[2] - az * t) * (1 - v) + az * q) * ko;
    }
    if (o.schnauze) Z += (o.schnauze - 1) * Math.max(0, Z - M.an.stopp[2]);
    out[0] = X * kk; out[1] = H[1] + (Y - H[1]) * kk + M.off[0]; out[2] = H[2] + (Z - H[2]) * kk + M.off[1];
  } else if (teil === 'S') {
    const rp = M.an.rute, kr = o.rute || 1;
    let bd = 1e9, bx = 0, by = 0, bz = 0;
    for (let s = 0; s < rp.length - 1; s++) {
      const a = rp[s], b = rp[s + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)));
      const cx = a[0] + dx * t, cy = a[1] + dy * t, cz = a[2] + dz * t, d = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2;
      if (d < bd) { bd = d; bx = cx; by = cy; bz = cz; }
    }
    out[0] = bx + (x - bx) * kr; out[1] = by + (y - by) * kr; out[2] = bz + (z - bz) * kr;
  } else {
    const B = M.beine[Math.floor(i / 3)], s = i % 3;
    const a = s === 2 ? B.C : s ? B.E : B.S, b = s === 2 ? B.T : s ? B.C : B.E, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    let t = ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz);
    if (s === 2) t = Math.min(1, t);
    const u = Math.max(0, Math.min(1, t)), kr = B.g[s] + (B.g[s + 1] - B.g[s]) * u, cx = a[0] + dx * t, cy = a[1] + dy * t, cz = a[2] + dz * t;
    out[0] = cx + (x - cx) * kr; out[1] = cy + (y - cy) * kr; out[2] = cz + (z - cz) * kr;
    if (s === 2 && out[1] < 0.02) out[1] = Math.max(0.001, 0.02 + (out[1] - 0.02) * 0.4);
    out[0] += B.dx;
  }
  return out;
}
// Alle Ecken eines Netzes der Vorlage umformen (Leib, Kiefer, Schatten, Augen); ton nimmt das Relief für die Farben auf
function bqoForm3(M, r, ton) {
  const n = r.pos.length / 3, pos = new Float32Array(n * 3), q = [0, 0, 0], RL = ton && M.o.relief, N = RL ? bkoFlaeche3(r.pos, r.idx, n) : null;
  for (let i = 0; i < n; i++) {
    let x = r.pos[i * 3], y = r.pos[i * 3 + 1], z = r.pos[i * 3 + 2];
    if (RL) {
      // Muskeln und Furchen: Striche in der Seitenansicht [y, z, y, z, halbe Breite, Höhe], nur an den Flanken
      const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1, nx = Math.abs(N[i * 3]) / l;
      let h = 0;
      if (nx > 0.2) for (const e of RL) {
        const ay = e[2] - e[0], az = e[3] - e[1], t = Math.max(0, Math.min(1, ((y - e[0]) * ay + (z - e[1]) * az) / (ay * ay + az * az || 1)));
        const d2 = ((y - e[0] - ay * t) ** 2 + (z - e[1] - az * t) ** 2) / (e[4] * e[4]);
        if (d2 < 4) h += e[5] * Math.exp(-d2);
      }
      ton[i] = h * hautStufe3(0.2, 0.6, nx);
      const f = Math.max(-0.02, Math.min(0.03, ton[i])) / l;
      x += N[i * 3] * f; y += N[i * 3 + 1] * f; z += N[i * 3 + 2] * f;
    }
    let X = 0, Y = 0, Z = 0, sum = 0;
    for (let c = 0; c < 4; c++) {
      const w = r.bw[i * 4 + c];
      if (!w) continue;
      const b = r.bi[i * 4 + c], t = M.teile[b], bein = BQO_BEIN3[b];
      bqoPunkt3(M, x, y, z, bein != null ? 'B' : t === 'J' || t === 'U' ? 'K' : t, bein != null ? bein : b === 24 ? 1 : 0, q);
      X += q[0] * w; Y += q[1] * w; Z += q[2] * w; sum += w;
    }
    const f = M.k / (sum || 1);
    pos[i * 3] = X * f; pos[i * 3 + 1] = Y * f; pos[i * 3 + 2] = Z * f;
  }
  return pos;
}
// Gewichte auf die Knochen der Bosse umrechnen; der Rumpf geht weich vom Hinterleib in die Brust über. nr: eigene Zuordnung
function bqoHaengen3(M, r, nr) {
  const n = r.pos.length / 3, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const G = new Map(), dazu = (q, w) => G.set(q, (G.get(q) || 0) + w);
    for (let c = 0; c < 4; c++) {
      const w = r.bw[i * 4 + c], b = r.bi[i * 4 + c];
      if (!w) continue;
      const zu = nr && nr[b] != null ? nr[b] : M.nr[b] != null ? M.nr[b] : BQO_NR3[b];
      if (zu >= 0) dazu(zu, w);
      else {
        const t = hautStufe3(M.teil[0], M.teil[1], r.pos[i * 3 + 2]);
        dazu(BQ3.body, w * (1 - t));
        dazu(BQ3.chest, w * t);
      }
    }
    const L = [...G].sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, e) => a + e[1], 0) || 1;
    for (let c = 0; c < 4; c++) { si[i * 4 + c] = L[c] ? L[c][0] : 0; sw[i * 4 + c] = L[c] ? L[c][1] / s : 0; }
  }
  return { si, sw };
}
// Wölbung je Ecke: + in Furchen, − auf Graten (Abstand der Nachbarn von der Tangentialebene, geglättet)
function bqoWoelb3(pos, nor, idx, n) {
  const s = new Float32Array(n * 3), z = new Float32Array(n), le = new Float32Array(n);
  let k = new Float32Array(n);
  for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = idx[t + e], b = idx[t + ((e + 1) % 3)], x = pos[b * 3] - pos[a * 3], y = pos[b * 3 + 1] - pos[a * 3 + 1], w = pos[b * 3 + 2] - pos[a * 3 + 2], l = Math.hypot(x, y, w);
    s[a * 3] += x; s[a * 3 + 1] += y; s[a * 3 + 2] += w; z[a]++; le[a] += l;
    s[b * 3] -= x; s[b * 3 + 1] -= y; s[b * 3 + 2] -= w; z[b]++; le[b] += l;
  }
  for (let i = 0; i < n; i++) k[i] = (nor[i * 3] * s[i * 3] + nor[i * 3 + 1] * s[i * 3 + 1] + nor[i * 3 + 2] * s[i * 3 + 2]) / (le[i] || 1);
  for (let r = 0; r < 2; r++) {
    const m = new Float32Array(n), c = new Float32Array(n);
    for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) {
      const a = idx[t + e], b = idx[t + ((e + 1) % 3)];
      m[a] += k[b]; c[a]++; m[b] += k[a]; c[b]++;
    }
    const g = new Float32Array(n);
    for (let i = 0; i < n; i++) g[i] = 0.45 * k[i] + 0.55 * (m[i] / (c[i] || 1));
    k = g;
  }
  return k;
}
function bqoGeo3(pos, idx, si, sw, f, nor) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  if (si) { g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); }
  if (f) { g.setAttribute('color', new THREE.BufferAttribute(f.col, 3)); g.setAttribute('haut', new THREE.BufferAttribute(f.haut, 4, true)); g.setAttribute('shine', new THREE.BufferAttribute(f.glanz, 1, true)); }
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  if (nor) g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); else g.computeVertexNormals();
  return g;
}
// Farben eines Netzes: Masken der Vorlage (F: fell und je Maske eine Farbe), helle Oberseite, dunkle Furchen, Flecken.
// o: hell, tief, haut (Stärke der Hautstruktur), ton (Relief), glut(i, x, y, z, fa) → 0…1, zone(c, x, y, z, ny, i) ändert
// die Farbe (x, y, z im Maß der Vorlage)
function bqoFarben3(d, r, pos, nor, idx, F, o) {
  const n = d.n, kan = d.k.split(','), m = kan.length, ia = kan.indexOf('ao'), is = kan.indexOf('schwarz'), im = kan.indexOf('maul');
  const Z = kan.map((c) => (c !== 'ao' && F[c] ? new THREE.Color(F[c]) : null)), B = new THREE.Color(F.fell), H = new THREE.Color(o.hell || lighter(F.fell, 0.25)), D = new THREE.Color(o.tief || darker(F.fell, 0.5));
  const col = new Float32Array(n * 3), haut = new Uint8Array(n * 4), glanz = new Uint8Array(n), W = bqoWoelb3(pos, nor, idx, n), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], ny = nor[i * 3 + 1];
    const m1 = gdrRausch3(x * 3.4 + 7, y * 3, z * 2.6), m2 = gdrRausch3(x * 9 + 3, y * 9, z * 5);
    const to = o.ton ? o.ton[i] : 0, fa = Math.min(1, hautStufe3(0.02, 0.2, W[i]) + hautStufe3(0.002, 0.012, -to)), gr = Math.min(1, hautStufe3(0.05, 0.24, -W[i]) + 0.8 * hautStufe3(0.004, 0.016, to));
    c.copy(B);
    for (let k = 0; k < m; k++) if (Z[k]) c.lerp(Z[k], (r.mask[i * m + k] / 255) * (kan[k] === 'bauch' ? 0.85 : 1));
    const sw = is < 0 ? 0 : r.mask[i * m + is] / 255, ma = im < 0 ? 0 : r.mask[i * m + im] / 255, kahl = Math.max(sw, ma);
    c.lerp(H, Math.max(0, Math.min(0.85, (0.06 + 0.5 * Math.max(0, ny) + 0.35 * (m1 - 0.45) + 0.5 * gr) * (1 - kahl))));
    c.lerp(D, Math.min(0.75, fa * 0.8 + 0.3 * hautStufe3(0.55, 0.8, m1 * 0.6 + m2 * 0.4)) * (1 - kahl));
    if (o.zone && kahl < 0.5) o.zone(c, r.pos[i * 3], r.pos[i * 3 + 1], r.pos[i * 3 + 2], ny, i, m1);
    const ao = ia < 0 ? 1 : r.mask[i * m + ia] / 255, k = (0.3 + 0.7 * ao) * (1 + 0.28 * Math.min(0.3, ny)) * (0.93 + 0.14 * m2) * (1 + 0.18 * gr) * (0.8 + 0.2 * hautStufe3(0, 0.7, y));
    col[i * 3] = Math.min(1, c.r * k); col[i * 3 + 1] = Math.min(1, c.g * k); col[i * 3 + 2] = Math.min(1, c.b * k);
    haut[i * 4] = Math.round(255 * (o.haut == null ? 1 : o.haut) * (1 - kahl) * (0.7 + 0.3 * m1));
    haut[i * 4 + 1] = o.glut ? Math.round(255 * Math.max(0, Math.min(1, o.glut(i, r.pos[i * 3], r.pos[i * 3 + 1], r.pos[i * 3 + 2], fa, m1) * (1 - kahl)))) : 0;
    haut[i * 4 + 3] = 255;
    glanz[i] = Math.round(255 * Math.max(0.55 * sw, 0.3 * ma, 0.08 + 0.06 * gr));
  }
  return { col, haut, glanz };
}

// Leib ins Modell. C: Farben F (Masken der Vorlage), FK (Kiefer), auge …; o geht an bqoFarben3 weiter. Gibt den Griff K
function bqoLeib3(b, A, M, C, o = {}) {
  const d = BLENDER3[M.name], r = blRoh3(d), ton = new Float32Array(d.n), pos = bqoForm3(M, r, ton), { si, sw } = bqoHaengen3(M, r), g = bqoGeo3(pos, r.idx, si, sw), nor = g.attributes.normal.array;
  const f = bqoFarben3(d, r, pos, nor, r.idx, C.F, Object.assign({ hell: C.hell, tief: C.tief, ton }, o));
  A(bqoGeo3(pos, r.idx, si, sw, f, nor), null, { ao: 0, noShadow: true });
  if (GEO3_LOD >= 1) {
    const rs = blRoh3(BLENDER3[M.vor + 'schatten']), hs = bqoHaengen3(M, rs);
    A(bqoGeo3(bqoForm3(M, rs), rs.idx, hs.si, hs.sw), '#000000', { mat: 'shadow', ao: 0 });
  }
  const K = bqoGriff3(M, d, r, pos, nor, si, sw, r.idx);
  K.farben = f;
  bqoKiefer3(A, M, C);
  if (C.auge) bqoAugen3(A, M, C);
  return K;
}
function bqoKiefer3(A, M, C, nr) {
  const d = BLENDER3[M.vor + 'kiefer'], r = blRoh3(d), pos = bqoForm3(M, r), { si, sw } = bqoHaengen3(M, r, nr), g = bqoGeo3(pos, r.idx, si, sw), nor = g.attributes.normal.array;
  A(bqoGeo3(pos, r.idx, si, sw, bqoFarben3(d, r, pos, nor, r.idx, C.FK, { hell: C.FK.fell, tief: C.tief, haut: 0.6 }), nor), null, { ao: 0, noShadow: true });
}
// Augen: Scheibe mit Iris, Pupille und dunklem Rand, je Seite an eigenem Knochen (blinzelt über bsEyeBones3). C: auge, augeK
// (Größe), augeH (Höhe), grimm (Neigung zur Nase hin), schlitz (Schlitzpupille), pupille, lid
function bqoAugen3(A, M, C, kopf = BQ3.head) {
  const d = BLENDER3[M.vor + 'auge'], r = blRoh3(d), kan = d.k.split(','), m = kan.length, [E, AN, AU, AV, , , , rp] = M.an.auge;
  const ks = C.augeK || 1, hk = C.augeH == null ? 0.72 : C.augeH, gr = C.grimm == null ? 0.22 : C.grimm, kv = C.schlitz || 0, f = M.k * (M.o.kopf || 1);
  const F = { iris: C.auge, dunkel: darker(C.auge, 0.45), schwarz: C.pupille || '#0a0605', lid: C.lid || '#0a0705' }, Z = kan.map((c) => new THREE.Color(F[c])), B = new THREE.Color('#0c0806'), pos = bqoForm3(M, r), c = new THREE.Color();
  for (const sx of [1, -1]) {
    const mi = M.punkt([E[0] * sx, E[1], E[2]], 'K'), zu = new Int32Array(d.n).fill(-1), P = [], cl = [], ix = [];
    for (let i = 0; i < d.n; i++) if (r.pos[i * 3] * sx > 0) {
      zu[i] = P.length / 3;
      const x = (pos[i * 3] - mi[0]) * sx, y = pos[i * 3 + 1] - mi[1], z = pos[i * 3 + 2] - mi[2], w = x * AN[0] + y * AN[1] + z * AN[2];
      let u = (x * AU[0] + y * AU[1] + z * AU[2]) * ks, v = (x * AV[0] + y * AV[1] + z * AV[2]) * ks;
      if (kv && Math.hypot(u, v) < rp * f * ks * 1.15) u *= 1 - kv;
      v = v * (v > 0 ? hk : 0.5 + 0.5 * hk) + u * gr;
      P.push((AU[0] * u + AV[0] * v + AN[0] * w) * sx, AU[1] * u + AV[1] * v + AN[1] * w, AU[2] * u + AV[2] * v + AN[2] * w);
      c.copy(B);
      for (let k = 0; k < m; k++) c.lerp(Z[k], r.mask[i * m + k] / 255);
      cl.push(c.r, c.g, c.b);
    }
    for (let t = 0; t < r.idx.length; t += 3) if (zu[r.idx[t]] >= 0) ix.push(zu[r.idx[t]], zu[r.idx[t + 1]], zu[r.idx[t + 2]]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    A(g, null, { eye: 1, bone: kopf, p: mi, mat: 'glow', ao: 0 });
  }
}
// Zahnreihen in den Lefzen und Zunge. o: n, l (Länge), tief (Reihe nach hinten), breit (halbe Breite hinten), hoch (steigt
// nach hinten an), fang (Länge der Fangzähne), fangU; kn: Knochen von Kopf und Kiefer (Zerberos)
function bqoZaehne3(A, M, C, o, kn = [BQ3.head, BQ3.jaw]) {
  const an = M.an, k = M.k * (M.o.kopf || 1), fO = an.fangOben, fU = an.fangUnten, fern = GEO3_LOD < 1;
  for (const sx of [-1, 1]) {
    bsSpike3(A, o.fang * k, o.fang * k * 0.24, C.zahn, M.punkt([sx * fO[0], fO[1] + 0.004, fO[2]], 'K'), [sx * 0.1, -1, o.fangZ || 0.08], { bone: kn[0], seg: 6, shine: 0.5, mat: 'face' });
    bsSpike3(A, (o.fangU || o.fang * 0.72) * k, o.fang * k * 0.19, C.zahn, M.punkt([sx * fU[0], fU[1] - 0.004, fU[2]], 'K'), [sx * 0.08, 1, 0.1], { bone: kn[1], seg: 6, shine: 0.5, mat: 'face' });
    if (!fern) for (let j = 0; j < o.n; j++) {
      const t = (j + 0.6) / o.n, z = fO[2] - 0.012 - t * o.tief, x = fO[0] + (o.breit - fO[0]) * t, l = o.l * k * (0.8 + 0.4 * bkoZufall3(j + sx * 3 + 5)) * (t > 0.6 && t < 0.85 ? 1.5 : 1);
      bsSpike3(A, l, l * 0.34, C.zahn, M.punkt([sx * x, fO[1] + 0.004 + o.hoch * t, z], 'K'), [sx * 0.12, -1, 0], { bone: kn[0], seg: 4, mat: 'face', noShadow: true });
      bsSpike3(A, l * 0.9, l * 0.3, C.zahn, M.punkt([sx * x * 0.93, fU[1] - 0.004 + o.hoch * t * 0.6, z - 0.006], 'K'), [sx * 0.1, 1, 0], { bone: kn[1], seg: 4, mat: 'face', noShadow: true });
    }
  }
  A(ball(10), C.zunge || '#a0403e', { bone: kn[1], p: M.punkt([0, an.zunge[1] - 0.001, an.zunge[2]], 'K'), s: [0.02 * k, 0.006 * k, 0.058 * k], mat: 'face', shine: 0.5 });
}
// Krallen: gebogene Hörner vor den Zehen. o: zehen [[dx, dz]…] ab der Pfotenmitte (oder zehenV/zehenH der Vorlage), l, lh, r;
// zeh: Größe der einzelnen Zehen (rundliche Ballen in der Farbe zehF)
function bqoKrallen3(A, M, C, o) {
  const k = M.k, an = M.an;
  for (let i = 0; i < 4; i++) {
    const B = M.beine[i], vorn = B.L.front, sx = B.L.sx, F = vorn ? an.pfoteV : an.pfoteH, l = (vorn ? o.l : o.lh || o.l * 0.8) * k, bone = bsLegQ3(vorn, sx)[2];
    const Z = vorn ? an.zehenV : an.zehenH, liste = Z ? Z.map((q) => [sx * q[0], q[2], (q[0] - F[0]) * sx]) : o.zehen.map((q) => [sx * F[0] + q[0], B.L.zehe + q[1], q[0]]);
    // Ballen unter der Pfote (sichtbar, wenn sie zum Hieb gehoben wird)
    if (GEO3_LOD >= 1) {
      const zm = B.L.zehe - 0.05, bl = (x, z, r, l2) => A(ball(8), C.ballen || '#1a1412', { bone, p: [M.punkt([x, 0.02, z], 'B', i * 3 + 2)[0], 0.012, M.punkt([x, 0.02, z], 'B', i * 3 + 2)[2]], s: [r * k, 0.012 * k, r * l2 * k], mat: 'face', noShadow: true, haut: 0 }), br = Math.abs(liste[0][0] - liste[liste.length - 1][0]);
      bl(sx * F[0], zm - br * 0.28, br * 0.36, 0.72);
      for (const [x, z] of liste) bl(x, z - 0.018, br * 0.13, 1.35);
    }
    for (const [x, z, dx] of liste) {
      const p = M.punkt([x, o.y || 0.02, z], 'B', i * 3 + 2), q = dx * 6;
      if (o.zeh) A(ball(10), C.zehF || C.fur, { bone, p: [p[0], p[1] + o.zeh * 0.35 * k, p[2] - o.zeh * 0.75 * k], s: [o.zeh * 0.78 * k, o.zeh * 0.95 * k, o.zeh * 1.35 * k], r: [0.25, 0, 0], ao: 0, noShadow: true });
      A(tube3([[p[0], p[1], p[2] - l * 0.25], [p[0] + q * l * 0.3, p[1] + l * 0.12, p[2] + l * 0.45], [p[0] + q * l * 0.5, Math.max(0.01, p[1] - l * 0.22), p[2] + l]], l * (o.r || 0.2), l * 0.03, 7, 5), C.kralle, { bone, shine: 0.5, noShadow: true, haut: 0, mat: 'face' });
    }
  }
}

// Griff auf die fertige Oberfläche
function bqoGriff3(M, d, r, pos, nor, si, sw, idx) {
  const n = d.n, K = { M, d, r, pos, nor, si, sw, n, idx, J: M.J, k: M.k };
  // vorherrschender Körperteil je Ecke
  K.teil = new Array(n);
  for (let i = 0; i < n; i++) {
    let b = 0, w = -1;
    for (let c = 0; c < 4; c++) if (r.bw[i * 4 + c] > w) { w = r.bw[i * 4 + c]; b = r.bi[i * 4 + c]; }
    K.teil[i] = M.teile[b];
  }
  // benutzte Ecken, Fläche je Dreieck und Zellen für die Suche nach der nächsten Ecke
  const da = new Uint8Array(n), g = 0.13 * M.k, Z = new Map(), zelle = (a, b, c) => (a + 64) * 16384 + (b + 64) * 128 + c + 64;
  K.ecken = [];
  for (let t = 0; t < idx.length; t++) if (!da[idx[t]]) { da[idx[t]] = 1; K.ecken.push(idx[t]); }
  for (const i of K.ecken) { const q = zelle(Math.floor(pos[i * 3] / g), Math.floor(pos[i * 3 + 1] / g), Math.floor(pos[i * 3 + 2] / g)), L = Z.get(q); if (L) L.push(i); else Z.set(q, [i]); }
  K.naechste = (x, y, z) => {
    const a = Math.floor(x / g), b = Math.floor(y / g), c = Math.floor(z / g);
    let bd = 1e9, bi = -1;
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) for (let w = -1; w < 2; w++) {
      const L = Z.get(zelle(a + u, b + v, c + w));
      if (L) for (const i of L) { const e = (pos[i * 3] - x) ** 2 + (pos[i * 3 + 1] - y) ** 2 + (pos[i * 3 + 2] - z) ** 2; if (e < bd) { bd = e; bi = i; } }
    }
    return bi;
  };
  K.flaeche = new Float32Array(idx.length / 3);
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    K.flaeche[t / 3] = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
  }
  K.gew = (i) => { const G = []; for (let c = 0; c < 4; c++) if (sw[i * 4 + c] > 0.02) G.push([si[i * 4 + c], sw[i * 4 + c]]); return G; };
  // Strahl von o in Richtung q (Modellmaß): Treffer { p, n, i (nächste Ecke), G (Gewichte), bone } hoch über der Haut; nah = erster
  // statt letzter Treffer
  K.treffer = (o, q, hoch = 0, nah) => {
    let best = null;
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const e1x = pos[b] - pos[a], e1y = pos[b + 1] - pos[a + 1], e1z = pos[b + 2] - pos[a + 2], e2x = pos[c] - pos[a], e2y = pos[c + 1] - pos[a + 1], e2z = pos[c + 2] - pos[a + 2];
      const px = q[1] * e2z - q[2] * e2y, py = q[2] * e2x - q[0] * e2z, pz = q[0] * e2y - q[1] * e2x, det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-10) continue;
      const f = 1 / det, sx = o[0] - pos[a], sy = o[1] - pos[a + 1], sz = o[2] - pos[a + 2], u = f * (sx * px + sy * py + sz * pz);
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (q[0] * qx + q[1] * qy + q[2] * qz);
      if (v < 0 || u + v > 1) continue;
      const w = f * (e2x * qx + e2y * qy + e2z * qz);
      if (w > 1e-4 && (!best || (nah ? w < best[0] : w > best[0]))) best = [w, t, u, v];
    }
    if (!best) return null;
    const [w, t, u, v] = best, E = [idx[t], idx[t + 1], idx[t + 2]], W = [1 - u - v, u, v], N = [0, 0, 0];
    for (let c = 0; c < 3; c++) for (let j = 0; j < 3; j++) N[c] += nor[E[j] * 3 + c] * W[j];
    const l = Math.hypot(N[0], N[1], N[2]) || 1, i = E[W[0] > W[1] ? (W[0] > W[2] ? 0 : 2) : W[1] > W[2] ? 1 : 2], h = hoch * M.k;
    for (let c = 0; c < 3; c++) N[c] /= l;
    const G = K.gew(i);
    return { p: [o[0] + q[0] * w + N[0] * h, o[1] + q[1] * w + N[1] * h, o[2] + q[2] * w + N[2] * h], n: N, i, G, w, bone: G.sort((a, b) => b[1] - a[1])[0][0] };
  };
  // Rücken bei (x, z), linke Flanke bei (y, z), Kopf von innen heraus – alles im Maß der Vorlage
  K.oben = (x, z, hoch) => K.treffer(M.punkt([x, M.mitte[0][1], z], 'R'), [0, 1, 0], hoch);
  K.seite = (y, z, hoch) => K.treffer(M.punkt([0, y, z], 'R'), [1, 0, 0], hoch);
  K.kopf = (p, q, hoch) => K.treffer(M.punkt(p, 'K'), new THREE.Vector3(...q).normalize().toArray(), hoch);
  K.spiegel = (h) => h && { p: [-h.p[0], h.p[1], h.p[2]], n: [-h.n[0], h.n[1], h.n[2]], i: h.i, w: h.w, bone: bqoSp3(h.bone), G: h.G.map(([q, w]) => [bqoSp3(q), w]) };
  return K;
}
// Wuchsrichtung des Fells: am Rumpf nach hinten, am Hals zur Schulter, an den Läufen nach unten, am Schwanz entlang
function bqoFluss3(K, i, out) {
  const b = K.teil[i], t = K.J.tail;
  if (b === 'N' || b === 'K' || b === 'J' || b === 'O') out.set(0, -0.45, -1);
  else if (b === 'S') out.set(0, t[2][1] - t[0][1], t[2][2] - t[0][2]);
  else if (b === 'R') out.set(0, -0.12, -1);
  else out.set(0, -1, -0.35);
  out.normalize();
  out.y -= 0.5 * Math.abs(K.nor[i * 3]);
  return out.normalize();
}
// Fellbüschel auf der Oberfläche: Punkte gleichmäßig über die Flächen verteilt (Mindestabstand), je Punkt ein Bündel Locken.
// o: lang(teil, x, y, z, nx, ny, nz, i) → Länge je Ecke, dazwischen läuft sie weich aus (0 = keine; Ort, Länge und Abstände
// im Maß der Vorlage), abstand, breit, heben (0 anliegend … 1 abstehend), bund (Locken je Punkt), col, hell, eigen (Farbe der
// Haut darunter), schwer, welle, haut, mat, weich, start (andere Verteilung), nah (nur im vollen Modell), frei (nicht an der
// Haut halten), fluss(teil, x, y, z, richtung)
function bqoFell3(A, K, o) {
  if (o.nah && GEO3_LOD < 1) return 0;
  const { pos, nor, idx, n, k: mk } = K, T = K.r.pos, fern = GEO3_LOD < 1, ab = (o.abstand || 0.09) * mk * (fern ? 1.3 : 1), heb = o.heben == null ? 0.35 : o.heben, st = (o.start || 0) * 1000, fc = K.farben && K.farben.col;
  const La = new Float32Array(n), D = [], F = [], netz = new Map(), list = [], d = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Vector3();
  for (const i of K.ecken) La[i] = o.lang(K.teil[i], T[i * 3], T[i * 3 + 1], T[i * 3 + 2], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], i);
  let ganz = 0;
  for (let t = 0; t < idx.length; t += 3) if (La[idx[t]] + La[idx[t + 1]] + La[idx[t + 2]] > 0) { ganz += K.flaeche[t / 3]; D.push(t); F.push(ganz); }
  const nr = Math.min(5000, Math.round((ganz / (ab * ab)) * 5));
  for (let j = 0; j < nr; j++) {
    // Dreieck nach Fläche, darin ein Punkt
    const f = ((j * 0.618034 + bkoZufall3(st + 1)) % 1) * ganz;
    let lo = 0, hi = F.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (F[m] < f) lo = m + 1; else hi = m; }
    const E0 = idx[D[lo]], E1 = idx[D[lo] + 1], E2 = idx[D[lo] + 2];
    let u = bkoZufall3(st + j * 2 + 5), v = bkoZufall3(st + j * 2 + 6);
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const w = 1 - u - v, L = (La[E0] * w + La[E1] * u + La[E2] * v) * mk;
    if (!(L > 0.045)) continue;
    const mi = (r, c) => r[E0 * 3 + c] * w + r[E1 * 3 + c] * u + r[E2 * 3 + c] * v, x = mi(pos, 0), y = mi(pos, 1), z = mi(pos, 2), cx = Math.floor(x / ab), cy = Math.floor(y / ab), cz = Math.floor(z / ab);
    let ok = true;
    for (let a = -1; a < 2 && ok; a++) for (let b = -1; b < 2 && ok; b++) for (let c = -1; c < 2 && ok; c++) for (const s of netz.get((cx + a) * 7919 + (cy + b) * 257 + cz + c) || []) if ((s[0] - x) ** 2 + (s[1] - y) ** 2 + (s[2] - z) ** 2 < ab * ab) { ok = false; break; }
    if (!ok) continue;
    const zk = cx * 7919 + cy * 257 + cz;
    if (!netz.has(zk)) netz.set(zk, []);
    netz.get(zk).push([x, y, z]);
    N.set(mi(nor, 0), mi(nor, 1), mi(nor, 2)).normalize();
    const i = w > u ? (w > v ? E0 : E2) : u > v ? E1 : E2;
    if (o.fluss) o.fluss(K.teil[i], x, y, z, d); else bqoFluss3(K, i, d);
    d.addScaledVector(N, -d.dot(N)).normalize().addScaledVector(N, heb).normalize();
    Q.crossVectors(N, d).normalize();
    const bund = fern ? Math.min(2, o.bund || 3) : o.bund || 3, l = L * (0.8 + 0.4 * bkoZufall3(st + j + 1)), gew = K.gew(i), hoch = 0.02 + l * heb * 0.55, farbe = o.eigen && fc ? [fc[i * 3], fc[i * 3 + 1], fc[i * 3 + 2]] : null;
    // Locke auf der Haut halten: nicht hinein, nicht weit davon weg
    const aus = (P) => {
      const q = K.naechste(P[0], P[1], P[2]);
      if (q < 0) return;
      const h = (P[0] - pos[q * 3]) * nor[q * 3] + (P[1] - pos[q * 3 + 1]) * nor[q * 3 + 1] + (P[2] - pos[q * 3 + 2]) * nor[q * 3 + 2], g = h > hoch ? hoch - h : 0.012 - h;
      if (g > 0 || h > hoch) { P[0] += nor[q * 3] * g; P[1] += nor[q * 3 + 1] * g; P[2] += nor[q * 3 + 2] * g; }
    };
    for (let e = 0; e < bund; e++) {
      const v2 = bund > 1 ? e / (bund - 1) - 0.5 : 0, q = st + j * 5 + e, br = (o.breit || 0.022) * mk * (fern ? 1.5 : 1), s = v2 * br * (bund > 3 ? 2.6 : 1.7), tief = 0.02 + 0.3 * br;
      list.push({
        p: [x - N.x * tief + Q.x * s, y - N.y * tief + Q.y * s, z - N.z * tief + Q.z * s], n: [N.x, N.y, N.z], d: [d.x + Q.x * v2 * 0.45 + (bkoZufall3(q + 77) - 0.5) * 0.22, d.y + Q.y * v2 * 0.45, d.z + Q.z * v2 * 0.45],
        l: l * (1 - 0.35 * Math.abs(v2) - 0.25 * bkoZufall3(q + 3)), b: br * (0.8 + 0.45 * bkoZufall3(q + 31)), gew, ton: bkoZufall3(q + 7), w: o.welle == null ? 0.12 : o.welle, aus: o.frei ? null : aus, farbe
      });
    }
  }
  if (list.length) bkoStraehnen3(A, list, { col: o.col || '#888888', hell: o.hell, schwer: o.schwer == null ? 0.18 : o.schwer, mitte: [0, 0, 0], haut: o.haut == null ? 0.5 : o.haut, glanz: o.glanz, mat: o.mat || 'face', spitz: 1, wurzel: o.eigen ? 0.95 : o.wurzel == null ? 0.7 : o.wurzel, weich: o.weich == null ? 0.6 : o.weich });
  return list.length;
}
// Schicht auf der Haut (Moos, Eis, Knochenmaske): dicke(teil, x, y, z, nx, ny, nz, i) > 0 = so hoch, < 0 = so tief unter der
// Haut; je gleichmäßiger der Wert über den Rand läuft, desto glatter ist dieser. farbe(c, x, y, z, dicke, ny, i) setzt die
// Farbe, o.flach: jede Fläche für sich (Eis)
function bqoSchale3(A, K, dicke, farbe, o = {}) {
  const { pos, nor, n, idx, k } = K, T = K.r.pos, D = new Float32Array(n), zu = new Int32Array(n).fill(-1), ix = [], P = [], cl = [], si = [], sw = [], ha = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) D[i] = dicke(K.teil[i], T[i * 3], T[i * 3 + 1], T[i * 3 + 2], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], i);
  const ecke = (i) => {
    if (zu[i] >= 0) return zu[i];
    const h = Math.max(-(o.unter || 0.012), D[i]) * k;
    zu[i] = P.length / 3;
    P.push(pos[i * 3] + nor[i * 3] * h, pos[i * 3 + 1] + nor[i * 3 + 1] * h, pos[i * 3 + 2] + nor[i * 3 + 2] * h);
    farbe(c, T[i * 3], T[i * 3 + 1], T[i * 3 + 2], D[i], nor[i * 3 + 1], i);
    cl.push(c.r, c.g, c.b);
    for (let q = 0; q < 4; q++) { si.push(K.si[i * 4 + q]); sw.push(K.sw[i * 4 + q]); }
    ha.push(Math.round(255 * (o.haut || 0)), 0, 0, 255);
    return zu[i];
  };
  for (let t = 0; t < idx.length; t += 3) if (D[idx[t]] > 0 || D[idx[t + 1]] > 0 || D[idx[t + 2]] > 0) ix.push(ecke(idx[t]), ecke(idx[t + 1]), ecke(idx[t + 2]));
  if (!ix.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
  g.setIndex(ix);
  const G = o.flach ? g.toNonIndexed() : g;
  if (o.flach) {
    const F = G.attributes.color.array;
    for (let t = 0; t < F.length; t += 9) {
      const h = 0.78 + 0.44 * bkoZufall3(t);
      for (let c = 0; c < 3; c++) F[t + c] = F[t + 3 + c] = F[t + 6 + c] = Math.min(1, ((F[t + c] + F[t + 3 + c] + F[t + 6 + c]) / 3) * h);
    }
  }
  G.computeVertexNormals();
  A(G, null, { ao: 0, noShadow: true, shine: o.shine || 0, mat: o.mat });
}
// Schmales Band auf beiden Flanken (Streifen, Leuchtzeichnung): pts [[y, z]…] im Maß der Vorlage, breit = halbe Breite; an den
// Enden spitz. o: hoch, n, mat, hell, haken (Krümmung), enden
function bqoBand3(A, K, pts, breit, col, o = {}) {
  const n = GEO3_LOD < 1 ? 5 : o.n || 9, C = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(0, p[0], p[1]))), H = [], c0 = new THREE.Color(col), c1 = new THREE.Color(o.hell || lighter(col, 0.35)), k = K.k;
  for (let j = 0; j <= n; j++) { const p = C.getPoint(j / n), h = K.seite(p.y, p.z, o.hoch == null ? 0.004 : o.hoch); if (h) H.push(h); }
  if (H.length < 3) return;
  for (const L of [H, H.map(K.spiegel)]) {
    const pos = [], cl = [], si = [], sw = [], ix = [], t = new THREE.Vector3(), N = new THREE.Vector3(), Q = new THREE.Vector3(), m = L.length - 1;
    for (let j = 0; j <= m; j++) {
      const a = L[Math.max(0, j - 1)].p, b = L[Math.min(m, j + 1)].p, w = breit * k * Math.pow(Math.sin(Math.PI * (0.04 + 0.92 * (j / m))), o.enden || 0.75);
      t.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      N.set(...L[j].n);
      Q.crossVectors(t, N).normalize();
      for (const e of [-1, 0, 1]) {
        const h = e ? 0 : 0.25 * w;
        pos.push(L[j].p[0] + Q.x * w * e + N.x * h, L[j].p[1] + Q.y * w * e + N.y * h, L[j].p[2] + Q.z * w * e + N.z * h);
        const c = e ? c0 : c1;
        cl.push(c.r, c.g, c.b);
        aelPushW3(si, sw, L[j].G);
      }
      if (j < m) for (const e of [0, 1]) { const q = j * 3 + e; ix.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(ix);
    g.computeVertexNormals();
    // Außenseite nach außen drehen
    const P = g.attributes.normal, s = P.getX(4) * L[1].n[0] + P.getY(4) * L[1].n[1] + P.getZ(4) * L[1].n[2];
    if (s < 0) { const q = g.index.array; for (let i = 0; i < q.length; i += 3) { const h = q[i]; q[i] = q[i + 1]; q[i + 1] = h; } g.computeVertexNormals(); }
    A(g, null, { ao: 0, noShadow: true, mat: o.mat || 'glow', haut: 0 });
  }
}
// Eisenring um Hals oder Lauf, nach der Haut geformt. c Mitte, axe Achse (Modellmaß); o: hoch (Abstand), breit, dick (Vorlage),
// col, top, bone, glut (Leuchtrille). Gibt ort(w, r) → { p, n } für Dornen und Kettenglieder zurück
function bqoReif3(A, K, c, axe, o) {
  const n = GEO3_LOD < 1 ? 14 : 28, k = K.k, a = new THREE.Vector3(...axe).normalize(), u = new THREE.Vector3(1, 0, 0).addScaledVector(a, -a.x).normalize(), v = new THREE.Vector3().crossVectors(a, u), q = (w) => [u.x * Math.cos(w) + v.x * Math.sin(w), u.y * Math.cos(w) + v.y * Math.sin(w), u.z * Math.cos(w) + v.z * Math.sin(w)];
  let R = [];
  for (let i = 0; i < n; i++) { const h = K.treffer(c, q((i / n) * Math.PI * 2), 0, true); R.push(h ? h.w : 0.1 * k); }
  for (let r = 0; r < 3; r++) R = R.map((x, i) => (R[(i + n - 1) % n] + 2 * x + R[(i + 1) % n]) / 4);
  const b = (o.breit || 0.05) * k / 2, d = (o.dick || 0.018) * k, h0 = (o.hoch || 0) * k, prof = [[-b, 0], [-b, d * 0.65], [-b * 0.7, d], [b * 0.7, d], [b, d * 0.65], [b, 0]];
  const pos = [], cl = [], ix = [], c0 = new THREE.Color(o.col), c1 = new THREE.Color(o.top), cc = new THREE.Color(), punkt = (i, l, r) => { const e = q((i / n) * Math.PI * 2), s = R[i % n] + h0 + r; return [c[0] + e[0] * s + a.x * l, c[1] + e[1] * s + a.y * l, c[2] + e[2] * s + a.z * l]; };
  for (let s = 0; s < prof.length - 1; s++) {
    const b0 = pos.length / 3;
    for (let i = 0; i <= n; i++) for (const e of [prof[s], prof[s + 1]]) {
      const p = punkt(i % n, e[0], e[1]);
      pos.push(...p);
      cc.copy(c0).lerp(c1, (s === 2 ? 0.25 : 0.6) * (0.5 + 0.5 * bkoZufall3(i % n)) * (p[1] > c[1] ? 1 : 0.5));
      cl.push(cc.r, cc.g, cc.b);
    }
    for (let i = 0; i < n; i++) { const e = b0 + i * 2; ix.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  // nach außen drehen
  const N = g.attributes.normal, m = (n + 1) * 4, dx = pos[m * 3] - c[0], dy = pos[m * 3 + 1] - c[1], dz = pos[m * 3 + 2] - c[2];
  if (N.getX(m) * dx + N.getY(m) * dy + N.getZ(m) * dz < 0) { for (let i = 0; i < ix.length; i += 3) { const h = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = h; } g.setIndex(ix); g.computeVertexNormals(); }
  A(g, null, { bone: o.bone, ao: 0, shine: 0.85, haut: 0 });
  const ort = (w, r = o.dick || 0.018, l = 0) => { const i = ((Math.round((w / (Math.PI * 2)) * n) % n) + n) % n, e = q((i / n) * Math.PI * 2); return { p: punkt(i, l * k, r * k), n: e }; };
  if (o.glut) {
    const T = [];
    for (let i = 0; i <= n; i++) T.push(new THREE.Vector3(...punkt(i % n, 0, d * 1.02)));
    A(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(T.slice(0, n), true), n, 0.004 * k, 4, true), o.glut, { bone: o.bone, mat: 'glow', noShadow: true, ao: 0 });
  }
  return ort;
}
// Kristall: sechsseitig, unregelmäßig, mit schiefer Spitze, jede Fläche anders hell. C: gem, gemTop, glow
function bqoKristall3(A, p, n, l, r, C, bone, i = 0) {
  const g = geo3('bqo:kristall:' + (i % 4) + C.gem + C.gemTop + (C.glow || ''), () => {
    const z = (q) => bkoZufall3((i % 4) * 17 + q), pos = [], cl = [], c0 = new THREE.Color(C.gem), c1 = new THREE.Color(C.gemTop), cg = new THREE.Color(C.glow || C.gem), c = new THREE.Color(), S = 6, ring = (y, f, dx) => Array.from({ length: S }, (_, k) => { const a = (k / S) * Math.PI * 2, q = f * (0.82 + 0.3 * z(k)); return [Math.cos(a) * q + dx, y * (1 + 0.1 * (z(k + 9) - 0.5)), Math.sin(a) * q]; });
    const R0 = ring(0, 0.72, 0), R1 = ring(0.66, 1, 0.05), sp = [0.25 * (z(3) - 0.5), 1, 0.25 * (z(4) - 0.5)];
    const drei = (a, b, e, h, ya) => { for (const [q, y] of [[a, ya[0]], [b, ya[1]], [e, ya[2]]]) { pos.push(...q); c.copy(c0).lerp(c1, 0.15 + 0.75 * y).multiplyScalar(h); if (y < 0.02) c.lerp(cg, 0.55); cl.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b)); } };
    for (let k = 0; k < S; k++) {
      const q = (k + 1) % S, h = 0.78 + 0.42 * z(k + 21);
      drei(R0[k], R1[k], R0[q], h, [0, 0.66, 0]); drei(R0[q], R1[k], R1[q], h, [0, 0.66, 0.66]);
      drei(R1[k], sp, R1[q], h * 1.12, [0.66, 1, 0.66]);
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    G.computeVertexNormals();
    return G;
  });
  pointAt3(A, g, null, [p[0] - n[0] * l * 0.06, p[1] - n[1] * l * 0.06, p[2] - n[2] * l * 0.06], n, { bone, s: [r, l, r], shine: 0.9, ao: 0, haut: 0, mat: 'face' });
}
// Büschel aus Kristallen um einen Treffer h der Oberfläche. l, r im Maß der Vorlage
function bqoDruse3(A, K, h, l, r, C, nr = 4, i = 0) {
  if (!h) return;
  const N = new THREE.Vector3(...h.n), U = new THREE.Vector3(0, 0, 1).addScaledVector(N, -N.z).normalize(), V = new THREE.Vector3().crossVectors(N, U), k = K.k;
  if (GEO3_LOD < 1) nr = Math.min(3, nr);
  for (let e = 0; e < nr; e++) {
    const w = i * 1.3 + e * 2.4, f = e ? 1 : 0, dx = Math.cos(w) * f, dz = Math.sin(w) * f, q = e ? 0.45 + 0.3 * bkoZufall3(i * 7 + e) : 1;
    const p = [0, 1, 2].map((c) => h.p[c] + (U.getComponent(c) * dx + V.getComponent(c) * dz) * r * k * 1.1), n = [0, 1, 2].map((c) => h.n[c] + (U.getComponent(c) * (dx * 0.6 - 0.35) + V.getComponent(c) * dz * 0.6));
    bqoKristall3(A, p, new THREE.Vector3(...n).normalize().toArray(), l * k * q, r * k * (e ? 0.7 : 1), C, h.bone, i + e);
  }
}

// ============================================================================================================
// Bauarten
// ============================================================================================================
const BQO_WOLF3 = bqoMass3('wolf', {
  k: 1.86, hoch: 1.98, leib: [[-0.5, 1.12, 1.02], [-0.2, 1.1, 0.98], [0.05, 1.22, 1.06], [0.26, 1.34, 1.08], [0.42, 1.24, 1.0]], buckel: [0.2, 0.2, 0.05], hals: [1.22, 1.12], kopf: 1.18, ohr: 1.05, ohrSpitz: 1,
  schnauze: 0.95, rute: 1.35, beinV: [1.34, 1.5, 1.28, 1.5], beinH: [1.24, 1.28, 1.2, 1.46], stand: 0.018, kopfV: [-0.03, 0.03], ruecken: 0.9,
  relief: [
    // Schulterblatt, Oberarm und Trizeps, Furche dahinter; Unterarm
    [0.8, 0.17, 0.62, 0.3, 0.055, 0.016], [0.58, 0.28, 0.5, 0.21, 0.05, 0.014], [0.74, 0.08, 0.52, 0.14, 0.03, -0.012], [0.42, 0.24, 0.3, 0.245, 0.032, 0.008],
    // Keule, Kniescheibe, Furche zur Flanke, Achillessehne
    [0.72, -0.3, 0.56, -0.24, 0.075, 0.018], [0.52, -0.2, 0.44, -0.24, 0.035, 0.01], [0.74, -0.18, 0.54, -0.14, 0.032, -0.013], [0.4, -0.31, 0.28, -0.345, 0.02, -0.007],
    // Rippen
    ...[0, 1, 2, 3, 4].map((i) => [0.74 - i * 0.004, 0.05 - i * 0.052, 0.6 + i * 0.012, 0.01 - i * 0.05, 0.013, -0.006])
  ]
});
const BQO_KATZE3 = bqoMass3('raubkatze', {
  vor: 'raubkatzen', k: 2.2, hoch: 1.95, leib: [[-0.55, 1.14, 1.02], [-0.25, 1.08, 0.98], [0.02, 1.2, 1.04], [0.25, 1.36, 1.08], [0.42, 1.22, 1.0]], buckel: [0.2, 0.17, 0.035], hals: [1.24, 1.14], kopf: 1.2, ohr: 1.05,
  rute: 1.25, beinV: [1.32, 1.46, 1.3, 1.5], beinH: [1.24, 1.22, 1.16, 1.42], stand: 0.016, kopfV: [-0.015, 0.03], ruecken: 0.74,
  relief: [
    [0.66, 0.17, 0.5, 0.29, 0.05, 0.015], [0.46, 0.27, 0.36, 0.2, 0.045, 0.014], [0.62, 0.09, 0.4, 0.14, 0.026, -0.012], [0.3, 0.225, 0.2, 0.24, 0.03, 0.008],
    [0.6, -0.38, 0.42, -0.33, 0.075, 0.019], [0.62, -0.26, 0.42, -0.2, 0.03, -0.012], [0.33, -0.3, 0.25, -0.4, 0.03, 0.008],
    ...[0, 1, 2, 3].map((i) => [0.6 - i * 0.004, 0.03 - i * 0.052, 0.47 + i * 0.012, -0.01 - i * 0.05, 0.013, -0.006])
  ]
});
const BQO_BOCK3 = bqoMass3('alpenbock', {
  k: 1.8, hoch: 2.25, leib: [[-0.42, 1.14, 1.0], [-0.1, 1.12, 1.0], [0.1, 1.22, 1.05], [0.3, 1.36, 1.08], [0.42, 1.2, 1.0]], buckel: [0.22, 0.17, 0.035], hals: [1.38, 1.16], kopf: 1.16, ohr: 1,
  beinV: [1.36, 1.36, 1.3, 1.32], beinH: [1.24, 1.24, 1.26, 1.32], stand: 0.014, kopfV: [-0.02, 0.03], ruecken: 0.88,
  relief: [
    [0.78, 0.18, 0.62, 0.3, 0.05, 0.015], [0.57, 0.27, 0.46, 0.2, 0.045, 0.013], [0.72, 0.08, 0.52, 0.14, 0.028, -0.012], [0.72, -0.3, 0.54, -0.25, 0.07, 0.017], [0.74, -0.18, 0.54, -0.14, 0.03, -0.012],
    ...[0, 1, 2].map((i) => [0.74, 0.03 - i * 0.055, 0.6, -0.01 - i * 0.055, 0.013, -0.006])
  ]
});
const BQO_BAER_O3 = {
  k: 2.15, hoch: 2.1, leib: [[-0.45, 1.12, 1.03], [-0.1, 1.12, 1.03], [0.15, 1.22, 1.07], [0.32, 1.26, 1.07], [0.5, 1.15, 1.0]], buckel: [0.16, 0.2, 0.07], hals: [1.2, 1.1], kopf: 1.2, ohr: 1.05,
  beinV: [1.28, 1.36, 1.26, 1.26], beinH: [1.18, 1.22, 1.24, 1.24], stand: 0.02, kopfV: [0.0, 0.02], ruecken: 0.9,
  relief: [
    [0.82, 0.16, 0.6, 0.3, 0.07, 0.018], [0.55, 0.28, 0.42, 0.2, 0.06, 0.014], [0.72, 0.06, 0.45, 0.11, 0.035, -0.012], [0.34, 0.225, 0.2, 0.24, 0.045, 0.008],
    [0.68, -0.34, 0.46, -0.28, 0.09, 0.018], [0.7, -0.2, 0.48, -0.14, 0.04, -0.012]
  ]
};
const BQO_BAER3 = bqoMass3('waldbaer', BQO_BAER_O3);
const BQO_EISBAER3 = bqoMass3('eisbaer', Object.assign({}, BQO_BAER_O3, { hoch: 2.0, kopf: 1.14, buckel: [0.16, 0.2, 0.05], ruecken: 0.84 }));
// Der Rüssel hängt an vier eigenen Knochen hinter dem Grundskelett (23–26)
const BQO_MAMMUT3 = bqoMass3('wollmammut', {
  k: 1.66, hoch: 2.15, leib: [[-0.5, 1.08, 1.0], [0, 1.12, 1.02], [0.3, 1.16, 1.03]], hals: [1.12, 1.06], kopf: 1.08, ohr: 1.15, beinV: [1.12, 1.14, 1.12, 1.12], beinH: [1.1, 1.12, 1.12, 1.12], stand: 0.012, ruecken: 1.16,
  brust: [0.9, 0.16], nr: { 8: 23, 9: 24, 21: 25, 22: 26 }, teile: { 8: 'U', 9: 'U', 21: 'U', 22: 'U' }
});

// ============================================================================================================
// Wölfe: Fenris, Skarn, Zerberos, Skadi, Fenrik
// ============================================================================================================
const BQO_ZEHEN3 = [[-0.037, -0.012], [-0.014, 0], [0.014, 0], [0.037, -0.012]];
// Lage längs des Halses (0 am Ansatz des Kragens, + zum Kopf hin)
const bqoHalsT3 = (y, z) => (y - 0.8) * 0.55 + (z - 0.42) * 0.835;
function bqoWolf3(b, id, V) {
  const A = adder(b, null), M = BQO_WOLF3, C = V, J = M.J;
  C.zahn = C.tooth; C.kralle = C.claw;
  const K = bqoLeib3(b, A, M, {
    F: {
      fell: C.fur, ruecken: C.sattel || darker(C.fur, 0.4), maehne: C.ruff, bauch: C.belly, schnauze: C.schnauze || darker(C.fur, 0.15), hell: C.hellF || lighter(C.belly, 0.1), dunkel: C.lauf || mixColor(C.fur, C.belly, 0.4),
      ohr: C.ohr || darker(C.fur, 0.3), spitze: C.furD, maul: '#5a1c1c', schwarz: C.nase || '#0e0b0c'
    },
    FK: { fell: mixColor(C.fur, C.belly, 0.7), bauch: C.belly, maul: '#7a302e', schwarz: C.nase || '#0e0b0c' }, hell: C.furTop, tief: C.furD, auge: C.eye, lid: '#060405', augeK: 1.25
  }, { zone: V.zone, glut: V.glutF });
  b.hautStd = 0.6;
  b.haut3 = { art: 'fell', mass: 3.4, kraft: 0.4, dunkel: 0.35, glanz: 0.08, glut: C.glow };
  bqoZaehne3(A, M, C, { n: 6, l: 0.012, tief: 0.12, breit: 0.043, hoch: 0.012, fang: 0.034 });
  bqoKrallen3(A, M, C, { l: 0.034, zehen: BQO_ZEHEN3 });
  bqoWolfFell3(A, K, C, V);
  const rig = bsQuadRig3(J);
  if (V.extra) V.extra(A, b, id, J, C, K, rig);
  return bsRes3(id, rig, J, M.o.hoch, V.worldH);
}
// Mähne, Kamm, Backenbart, Brustlatz, Hosen, buschige Rute und kurzes Zottelfell am Rumpf
function bqoWolfFell3(A, K, C, V) {
  const dick = V.maehneK || 1, frei = V.kragen ? (y, z) => { const t = bqoHalsT3(y, z); return t > -0.06 && t < 0.055; } : () => false;
  bqoFell3(A, K, {
    lang: (q, x, y, z) => (q === 'R' ? (z < 0.1 ? 0.1 : 0) : (q === 'H' && y > 0.4) || (q === 'A' && y > 0.44) ? 0.085 : 0), abstand: 0.07, breit: 0.02, heben: 0.1, bund: 2, eigen: 1, hell: C.furTop, schwer: 0.08, start: 21, nah: 1
  });
  // Hals und Schultern: lange Mähne in zwei Lagen, die obere heller
  for (const lage of [0, 1]) bqoFell3(A, K, {
    lang: (q, x, y, z, nx, ny) => {
      if (!(q === 'R' || q === 'N' || (q === 'A' && y > 0.62) || (q === 'K' && z < 0.52 && ny > -0.2)) || z < 0 || z > (ny < -0.2 ? 0.6 : 0.52) || frei(y, z)) return 0;
      return (lage ? 0.21 : 0.26) * dick * hautStufe3(-0.02, 0.18, z) * (0.65 + 0.35 * hautStufe3(-0.5, 0.4, ny));
    }, abstand: lage ? 0.1 : 0.078, breit: lage ? 0.017 : 0.022, heben: lage ? 0.4 : 0.26, col: lage ? C.fur : C.ruff, hell: C.furTop, schwer: 0.17, start: lage
  });
  // Kamm bis zur Kruppe
  bqoFell3(A, K, {
    lang: (q, x, y, z, nx, ny) => (q === 'R' && Math.abs(x) < 0.05 && ny > 0.5 && z < 0.12 ? 0.22 * dick * (0.7 + 0.3 * hautStufe3(-0.4, 0.1, z)) : 0),
    abstand: 0.042, breit: 0.0125, heben: 0.2, col: mixColor(C.furD, C.fur, 0.35), hell: C.fur, schwer: 0.1, start: 3, weich: 0.75
  });
  // Backenbart
  bqoFell3(A, K, { lang: (q, x, y, z, nx) => (q === 'K' && z < 0.6 && z > 0.44 && Math.abs(nx) > 0.3 && y < 0.93 ? 0.12 : 0), abstand: 0.045, breit: 0.015, heben: 0.34, col: C.fur, hell: C.furTop, schwer: 0.14, start: 5 });
  // Rute: lange Haare ringsum
  bqoFell3(A, K, { lang: (q, x, y, z) => (q === 'S' && z < -0.45 ? 0.135 : 0), abstand: 0.054, breit: 0.018, heben: 0.22, col: C.fur, hell: C.furTop, schwer: 0.06, start: 9 });
  // Hosen an den Hinterläufen, Fahnen an den Ellbogen
  bqoFell3(A, K, {
    lang: (q, x, y, z, nx, ny, nz) => (nz > -0.35 ? 0 : q === 'H' && y > 0.42 ? 0.11 : (q === 'A' || q === 'a') && y > 0.3 && y < 0.52 ? 0.09 : 0),
    abstand: 0.048, breit: 0.015, heben: 0.34, col: C.fur, hell: C.furTop, schwer: 0.1, start: 13, nah: 1
  });
  // Skarn, Zerberos: einzelne Strähnen der Mähne leuchten
  if (V.glutFell) bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'N') && z > 0.04 && z < 0.5 && ny > -0.3 ? 0.24 : q === 'S' && y < 0.4 ? 0.15 : 0), abstand: 0.13, breit: 0.009, bund: 1, heben: 0.5, col: darker(C.glow, 0.45), hell: C.glow, schwer: 0.15, start: 31, mat: 'glow', wurzel: 0.5 });
}
// Fenris: Halsring mit Dornen, gesprengte Kette, Fesseln an allen Läufen
function bqoFesseln3(A, b, id, J, C, K) {
  const M = K.M, k = M.k, axe = [0, J.head[1] - J.neck[1], J.head[2] - J.neck[2]], c = M.punkt([0, 0.795, 0.415], 'N'), E = { col: C.iron, top: C.ironTop };
  const ort = bqoReif3(A, K, c, axe, Object.assign({ hoch: 0.008, breit: 0.1, dick: 0.026, bone: BQ3.neck, glut: C.glow }, E));
  for (let i = 0; i < 9; i++) {
    const { p, n } = ort((i / 9) * Math.PI * 2 + 0.2, 0.016);
    bsSpike3(A, 0.075 * k, 0.022 * k, C.ironTop, p, n, { bone: BQ3.neck, shine: 0.9, haut: 0 });
  }
  // Kettenrest vorn am Ring: hängt über die Brust, die letzten Glieder aufgebogen. Unten = Winkel, bei dem der Ring am tiefsten liegt
  let u = 0, best = 1e9;
  for (let i = 0; i < 28; i++) { const w = (i / 28) * Math.PI * 2, y = ort(w).p[1]; if (y < best) { best = y; u = w; } }
  const p = ort(u, 0.03).p;
  bsChainLinks3(A, [p[0], p[1] + 0.02, p[2] + 0.02], [p[0] + 0.03, p[1] - 0.36, p[2] + 0.06], 5, 0.045, C.iron, BQ3.neck);
  for (const [L, front] of [[J.fl, true], [J.bl, false]]) for (const sx of [1, -1]) {
    const lb = bsLegQ3(front, sx)[1], S = [sx * L[1][0], L[1][1], L[1][2]], T = [sx * L[2][0], L[2][1], L[2][2]], m = bsLerp3(S, T, front ? 0.72 : 0.78);
    const o2 = bqoReif3(A, K, m, [T[0] - S[0], T[1] - S[1], T[2] - S[2]], Object.assign({ hoch: 0.006, breit: 0.055, dick: 0.016, bone: lb, glut: C.glow }, E));
    if (front === (sx > 0)) { const q = o2(front ? 2.4 : 4, 0.02).p; bsChainLinks3(A, q, [q[0] + sx * 0.06, 0.05, q[2] - 0.26], 4, 0.038, C.iron, lb); }
  }
}
// Skarn: Knochenmaske über Schnauze und Stirn, Mondsichel darauf, Leuchtzeichen auf den Flanken
function bqoMaske3(A, b, id, J, C, K) {
  const M = K.M, k = M.k * M.o.kopf, E = M.an.auge[0], c0 = new THREE.Color(C.mask), c1 = new THREE.Color('#f6f2e6'), c2 = new THREE.Color('#6a6252');
  bqoSchale3(A, K, (q, x, y, z) => {
    if (q !== 'K') return -0.012;
    // Unterkante folgt der Lefze und steigt zum Jochbein, hinten endet die Maske vor den Ohren, die Augen bleiben frei
    const u = 0.852 + 0.05 * hautStufe3(0.62, 0.56, z), e = Math.hypot((Math.abs(x) - E[0]) * 0.8, (y - E[1]) * 1.2, (z - E[2]) * 0.9), h = Math.min((y - u) * 0.7, (e - 0.03) * 0.7, (z - 0.53 - 0.32 * Math.abs(x)) * 0.5, (0.8 - z) * 0.7);
    return Math.min(0.012, h) + (h > 0.004 ? 0.004 * hautStufe3(0.055, 0.035, e) : 0);
  }, (c, x, y, z, d) => {
    const r = gdrRausch3(x * 60, y * 40 + 5, z * 26);
    c.copy(c0).lerp(c1, hautStufe3(0.9, 0.98, y)).lerp(c2, 0.55 * hautStufe3(0.006, 0.0, d) + 0.4 * hautStufe3(0.62, 0.74, r));
  }, { shine: 0.25 });
  // Mondsichel auf der Stirn, zwei Knochendornen über den Brauen
  const s = K.kopf([0, 0.88, 0.56], [0, 1, 0.62], 0.02);
  if (s) pointAt3(A, geo3('bqo:sichel' + GEO3_LOD, () => { const P = [], r = []; for (let i = 0; i <= 10; i++) { const w = Math.PI * (0.5 - 0.72 + 1.44 * (i / 10)) + Math.PI; P.push([Math.sin(w - Math.PI / 2) * 1, 0, Math.cos(w - Math.PI / 2) * 1]); r.push(0.03 + 0.3 * Math.sin(Math.PI * (i / 10))); } return tubeProfile3(P, r, 16, 5); }), C.glow, s.p, s.n, { bone: BQ3.head, s: 0.03 * k, mat: 'glow', noShadow: true });
  for (const sx of [-1, 1]) A(tube3([[0.05, 0.955, 0.6], [0.075, 0.99, 0.555], [0.095, 1.0, 0.49]].map((p) => M.punkt([p[0] * sx, p[1], p[2]], 'K')), 0.02 * k, 0.003 * k, 9, 6), C.mask, { bone: BQ3.head, top: '#f4f0e4', topK: 0.5, shine: 0.3, haut: 0 });
  // Leuchtzeichen: geschwungene Bänder auf Schulter, Flanke und Keule
  for (const [P, w] of [[[[0.8, 0.12], [0.7, 0.2], [0.58, 0.2]], 0.011], [[[0.78, -0.02], [0.69, -0.06], [0.62, -0.02]], 0.009], [[[0.79, -0.12], [0.68, -0.17], [0.6, -0.12]], 0.009], [[[0.78, -0.26], [0.68, -0.3], [0.6, -0.24]], 0.011]]) bqoBand3(A, K, P, w, C.glow, { hoch: 0.012 });
}
// Zerberos: zwei Seitenköpfe. Hals und Kopf der Vorlage noch einmal, am Halsansatz nach außen gebogen; je drei eigene Knochen
// hinter dem Grundskelett (links 23–25, rechts 26–28: Hals, Kopf, Kiefer), bewegt in bqoDreikopf3
const BQO_SEITE3 = [1, -1].map((sx) => {
  const J = BQO_WOLF3.J, m = new THREE.Matrix4(), t = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), c = J.neck;
  m.multiply(t(c[0] + sx * 0.2, c[1] - 0.1, c[2] - 0.1)).multiply(new THREE.Matrix4().makeRotationY(sx * 0.62)).multiply(new THREE.Matrix4().makeRotationZ(-sx * 0.14)).multiply(new THREE.Matrix4().makeRotationX(0.12)).multiply(t(-c[0], -c[1], -c[2]));
  return m;
});
function bqoSeitenkopf3(A, b, K, C, sx, rig, o) {
  const M = K.M, J = K.J, T = BQO_SEITE3[sx > 0 ? 0 : 1], h0 = rig.length, P = (p) => { const v = new THREE.Vector3(...p).applyMatrix4(T); return [v.x, v.y, v.z]; };
  rig.push({ pos: P(J.neck), parent: BQ3.chest }, { pos: P(J.head), parent: h0 }, { pos: P(J.jaw), parent: h0 + 1 });
  const nr = { 10: h0, 2: h0 + 1, 25: h0 + 1, 23: h0 + 1, 24: h0 + 1, 11: h0 + 2 }, r = K.r, n = K.n, wt = new Float32Array(n), pos = new Float32Array(K.pos), v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let c = 0; c < 4; c++) if (nr[r.bi[i * 4 + c]] != null) s += r.bw[i * 4 + c] / 255;
    wt[i] = s;
    if (!s) continue;
    v.fromArray(K.pos, i * 3);
    w.copy(v).applyMatrix4(T);
    const u = hautStufe3(0.1, 0.8, s);
    v.lerp(w, u);
    // am Ansatz unter die Haut ziehen, damit nichts flimmert
    for (let c = 0; c < 3; c++) pos[i * 3 + c] = v.getComponent(c) - K.nor[i * 3 + c] * 0.03 * (1 - u);
  }
  const ix = [];
  for (let t = 0; t < K.idx.length; t += 3) if (wt[K.idx[t]] > 0.05 && wt[K.idx[t + 1]] > 0.05 && wt[K.idx[t + 2]] > 0.05) ix.push(K.idx[t], K.idx[t + 1], K.idx[t + 2]);
  const idx = new Uint16Array(ix), { si, sw } = bqoHaengen3(M, r, nr), g = bqoGeo3(pos, idx, si, sw), nor = g.attributes.normal.array;
  // unbenutzte Ecken ohne Normale: Länge 0 gäbe schwarze Flecken
  for (let i = 0; i < n; i++) if (!nor[i * 3] && !nor[i * 3 + 1] && !nor[i * 3 + 2]) nor[i * 3 + 1] = 1;
  A(bqoGeo3(pos, idx, si, sw, K.farben, nor), null, { ao: 0, shadowExact: true });
  const S = bqoGriff3(M, K.d, r, pos, nor, si, sw, idx), AS = adder(b, T);
  S.farben = K.farben;
  bqoKiefer3(AS, M, C.teile, nr);
  bqoAugen3(AS, M, C.teile, h0 + 1);
  bqoZaehne3(AS, M, C, o.zaehne, [h0 + 1, h0 + 2]);
  // Mähne und Backenbart auch hier
  bqoFell3(A, S, { lang: (q, x, y, z, nx, ny) => (q === 'N' || (q === 'K' && z < 0.52 && ny > -0.2) ? 0.2 : 0), abstand: 0.085, breit: 0.02, heben: 0.32, col: C.ruff, hell: C.furTop, schwer: 0.17, start: 40 + sx });
  bqoFell3(A, S, { lang: (q, x, y, z, nx) => (q === 'K' && z < 0.6 && z > 0.44 && y < 0.93 ? 0.12 : 0), abstand: 0.05, breit: 0.015, heben: 0.34, col: C.fur, hell: C.furTop, schwer: 0.14, start: 44 + sx });
  if (C.glutFell) bqoFell3(A, S, { lang: (q, x, y, z, nx, ny) => (q === 'N' && ny > -0.3 ? 0.22 : 0), abstand: 0.13, breit: 0.009, bund: 1, heben: 0.5, col: darker(C.glow, 0.45), hell: C.glow, schwer: 0.15, start: 48 + sx, mat: 'glow', wurzel: 0.5 });
  return S;
}
// Seitenköpfe folgen dem mittleren mit Verzögerung und schauen sich zwischendurch selbst um; beim Biss schnappen sie nach
function bqoDreikopf3(a, e, dt, corpse) {
  const B = a.bones, H = B[BQ3.neck].rotation, K = B[BQ3.head].rotation, U = B[BQ3.jaw].rotation, now = game.time, Z = a.dk3 || (a.dk3 = [0, 1].map(() => ({ hx: 0, hy: 0, kx: 0, ky: 0, u: 0 }))), f = 1 - Math.exp(-Math.min(0.1, dt || 0) * (corpse ? 13 : 7)), w = corpse ? Math.exp(-5 * (now - e.start)) : 1;
  for (let s = 0; s < 2; s++) {
    const q = Z[s], sx = s ? -1 : 1, i = 23 + s * 3, t = now + s * 3.7 + 1.2, g = f * (s ? 0.75 : 1);
    q.hx += (H.x - q.hx) * g; q.hy += (H.y - q.hy) * g; q.kx += (K.x - q.kx) * g; q.ky += (K.y - q.ky) * g; q.u += (U.x - q.u) * g;
    B[i].rotation.set(q.hx * 0.85 + w * 0.05 * bwWehen(t * 0.55, s + 3), q.hy * 0.6 + w * sx * 0.07 * bwWehen(t * 0.4, s + 9), w * 0.04 * bwWehen(t * 0.5, s + 5));
    B[i + 1].rotation.set(q.kx * 0.9 + w * 0.09 * bwWehen(t * 0.7, s + 13), q.ky * 0.5 + w * 0.24 * bwWehen(t * 0.33, s + 17), w * 0.08 * bwWehen(t * 0.45, s + 19));
    B[i + 2].rotation.x = Math.max(0, q.u) + w * 0.05 * (1 + bwWehen(t * 1.1, s + 23));
  }
}
const BS_FENRIS3 = {
  fur: '#4a4c54', furTop: '#7c7f8a', furD: '#1e1f25', sattel: '#2a2b32', ruff: '#34363e', belly: '#8d8780', lauf: '#67625e', hellF: '#a39c92', claw: '#d8d0c0', tooth: '#efe8da', eye: '#ffcc4a',
  iron: '#4a4a52', ironD: '#2a2a30', ironTop: '#8a8a98', glow: '#ffcc4a', kragen: 1, extra: bqoFesseln3, worldH: 6.2
};
MON3_BUILD.fenris = (b) => bqoWolf3(b, 'fenris', BS_FENRIS3);
MON3_BUILD.skarn = (b) => bqoWolf3(b, 'skarn', {
  fur: '#262634', furTop: '#4a4a68', furD: '#101018', sattel: '#16161f', ruff: '#1c1c28', belly: '#3c3c52', lauf: '#2c2c3c', hellF: '#4a4a62', nase: '#08080c', claw: '#d8d4e8', tooth: '#efeaf4', eye: '#c8d0ff',
  glow: '#9aa8ff', mask: '#cfc8b4', glutFell: 1, extra: bqoMaske3, worldH: 6.2
});
MON3_BUILD.zerberos = (b) => {
  const C = {
    fur: '#3a1610', furTop: '#6a2c1e', furD: '#160806', sattel: '#1e0b08', ruff: '#26100b', belly: '#54281c', lauf: '#2a110c', hellF: '#6a3626', claw: '#e8dcc0', tooth: '#f4ead4', eye: '#ffb04a', glow: '#ff5a1a', glutFell: 1, worldH: 5.2,
    zaehne: { n: 6, l: 0.012, tief: 0.12, breit: 0.043, hoch: 0.012, fang: 0.034 },
    // Glut unter dem Fell: Brust und Bauch glimmen
    zone(c, x, y, z, ny, i, m) { const g = hautStufe3(0.64, 0.52, y) * hautStufe3(-0.2, 0.1, z) * hautStufe3(0.1, 0.05, Math.abs(x)) * hautStufe3(0.42, 0.6, m) * 0.6; if (g > 0 && y > 0.4) c.lerp(_bqoGlut3, g); }
  };
  C.teile = { FK: { fell: mixColor(C.fur, C.belly, 0.7), bauch: C.belly, maul: '#ff7a30', schwarz: '#0e0b0c' }, tief: C.furD, auge: C.eye, lid: '#060405', augeK: 1.25 };
  C.extra = (A, b2, id, J, C2, K, rig) => { for (const sx of [1, -1]) bqoSeitenkopf3(A, b2, K, C2, sx, rig, C2); };
  return bqoWolf3(b, 'zerberos', C);
};
const _bqoGlut3 = new THREE.Color('#ff5a1a');
const BQO_ZERBEROS_PTS3 = Object.assign({}, BQO_WOLF3.pts);
['mouthL', 'mouthR'].forEach((k, i) => { BQO_ZERBEROS_PTS3[k] = [25 + i * 3, new THREE.Vector3(...BQO_WOLF3.pts.mouth[1]).applyMatrix4(BQO_SEITE3[i]).toArray()]; });
// Skadi: weißer Eiswolf mit Kristallkamm
MON3_BUILD.skadi = (b) => bqoWolf3(b, 'skadi', {
  fur: '#a2b8cc', furTop: '#e8f2fb', furD: '#6a849e', sattel: '#7892ae', ruff: '#b6cadc', belly: '#dfeaf4', lauf: '#c6d6e4', hellF: '#eef5fb', ohr: '#8aa2ba', nase: '#1c2834', claw: '#2a3440', tooth: '#f4f8ff', eye: '#3af0ff',
  gem: '#3f93cf', gemTop: '#d8f4ff', glow: '#7fdcff', maehneK: 0.8, worldH: 4.6,
  extra(A, b2, id, J, C, K) {
    // Kristalle: zwei Reihen auf den Schultern, eine über den Rücken, Eiszapfen an Kinn und Ellbogen
    [0.3, 0.17, 0.04, -0.1, -0.23, -0.36].forEach((z, i) => bqoDruse3(A, K, K.oben((i % 2 ? 1 : -1) * 0.012, z), 0.2 - i * 0.016, 0.026 - i * 0.0015, C, 4, i));
    for (const [y, z, l] of [[0.8, 0.27, 0.14], [0.74, 0.16, 0.11]]) { const h = K.seite(y, z); if (h) { bqoDruse3(A, K, h, l, 0.02, C, 3, 8); bqoDruse3(A, K, K.spiegel(h), l, 0.02, C, 3, 9); } }
    for (let i = 0; i < 5; i++) { const p = K.M.punkt([(i - 2) * 0.011, 0.795, 0.73 - Math.abs(i - 2) * 0.012], 'K'); bsSpike3(A, (0.05 - 0.01 * Math.abs(i - 2)) * K.k, 0.007 * K.k, C.gemTop, p, [0, -1, -0.1], { bone: BQ3.jaw, shine: 0.9, haut: 0, noShadow: true }); }
  }
});
// Fenrik: Moorwolf – Rippen liegen frei, Moos auf dem Rücken, Algen hängen aus dem Fell, giftige Pusteln
MON3_BUILD.fenrik = (b) => bqoWolf3(b, 'fenrik', {
  fur: '#3e4a30', furTop: '#6c7a4c', furD: '#1a2012', sattel: '#262e1c', ruff: '#333e26', belly: '#565a3c', lauf: '#2e3624', hellF: '#6a6c4a', nase: '#0c100a', claw: '#c8c0a0', tooth: '#d8d0a8', eye: '#e8ff4a',
  bone: '#cfc6a4', moss: '#4a6a24', moss2: '#86a03c', glow: '#c8ff4a', worldH: 4.6,
  zone(c, x, y, z) { const e = Math.hypot((y - 0.665) / 0.085, (z + 0.06) / 0.15); if (e < 1.15 && Math.abs(x) > 0.05) c.lerp(_bqoWunde3, hautStufe3(1.15, 0.8, e)); },
  extra(A, b2, id, J, C, K) {
    // Rippen: gebogene Knochen über der offenen Flanke
    for (let i = 0; i < 5; i++) {
      const z = 0.06 - i * 0.056, H = [0.78, 0.735, 0.69, 0.645, 0.6, 0.575].map((y, j) => K.seite(y, z - 0.05 * Math.sin(j * 0.5), j === 0 || j === 5 ? -0.012 : 0.006)).filter(Boolean);
      if (H.length < 4) continue;
      for (const L of [H, H.map(K.spiegel)]) bkoZug3(A, id + ':rippe' + i + (L === H ? 'l' : 'r'), L.map((h) => h.p), [0.012, 0.017, 0.018, 0.016, 0.013, 0.008].slice(0, L.length).map((r) => r * K.k), 9, 6, { col: (v, a) => (Math.sin(a) > 0 ? '#dcd4b4' : '#a89c78'), gew: () => [[BQ3.body, 1]], haut: 0, shine: 0.2, noShadow: true });
    }
    bqoMoos3(A, K, C, { ab: 0.32, dick: 0.022, z: [-0.5, 0.36], loch: 0.34 });
    // Algen: hängen von Hals, Bauch und Läufen
    bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'N') && ny < -0.1 && y < 0.72 ? 0.17 : (q === 'A' || q === 'H') && y > 0.42 && y < 0.6 ? 0.12 : 0), abstand: 0.09, breit: 0.011, heben: 0.2, col: '#2c3c16', hell: C.moss2, schwer: 0.55, start: 61, frei: 1, fluss: (q, x, y, z, d) => d.set(0, -1, -0.1) });
    for (let i = 0; i < 7; i++) { const h = i % 2 ? K.oben((i % 4 === 1 ? 1 : -1) * 0.075, 0.28 - i * 0.1, 0.0) : K.seite(0.76 - (i % 3) * 0.05, 0.24 - i * 0.09, 0); if (h) A(ball(9), C.glow, { bone: h.bone, p: i % 3 ? h.p : K.spiegel(h).p, s: (0.012 + 0.008 * bkoZufall3(i)) * K.k, mat: 'glow', noShadow: true }); }
  }
});
const _bqoWunde3 = new THREE.Color('#170d08');
// Moosdecke mit Halmen. o: ab (wie weit nach oben gewandt), dick, z [hinten, vorn], loch (Anteil kahler Stellen)
function bqoMoos3(A, K, C, o) {
  const c0 = new THREE.Color(C.moss), c1 = new THREE.Color(C.moss2), c2 = new THREE.Color(darker(C.moss, 0.45));
  const dick = (q, x, y, z, nx, ny) => (q !== 'R' && q !== 'N' && q !== 'A' && q !== 'H' ? -0.012 : Math.min(o.dick, 0.05 * (ny - o.ab), 0.12 * (gdrRausch3(x * 7 + 2, y * 5, z * 6) - o.loch), 0.3 * (z - o.z[0]), 0.3 * (o.z[1] - z)));
  bqoSchale3(A, K, dick, (c, x, y, z, d) => { const r = gdrRausch3(x * 24, y * 24, z * 20), t = gdrRausch3(x * 7 + 9, 2, z * 7); c.copy(c2).lerp(c0, hautStufe3(0, 0.6 * o.dick, d) * (0.45 + 0.55 * hautStufe3(0.3, 0.6, t))).lerp(c1, 0.4 * hautStufe3(0.45, 0.8, r * 0.5 + t * 0.5)); }, { haut: 1 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => (dick(q, x, y, z, nx, ny) > 0.002 ? 0.062 : 0), abstand: 0.044, breit: 0.0075, heben: 1.1, bund: 3, col: C.moss, hell: C.moss2, schwer: 0.35, start: 71, frei: 1, haut: 0, wurzel: 0.55 });
}
// Junge Tanne auf einem Treffer der Oberfläche: krummer Stamm, Äste in Lagen, nach oben kürzer. h Höhe (Maß der Vorlage)
function bqoTanne3(A, K, o, h, C, i = 0) {
  if (!o) return;
  const k = K.k, fern = GEO3_LOD < 1, n = i % 2 ? -1 : 1, P = (dx, y, dz) => [o.p[0] + dx * k, o.p[1] + (y * h - 0.02) * k, o.p[2] + dz * k], S = new THREE.CatmullRomCurve3([P(0, 0, 0), P(0.014 * n, 0.33, -0.012), P(-0.004 * n, 0.66, -0.004), P(0.008 * n, 1, 0.004)].map((p) => new THREE.Vector3(...p))), L = [];
  A(tube3([0, 0.33, 0.66, 1].map((t) => S.getPoint(t).toArray()), h * 0.062 * k, h * 0.012 * k, fern ? 5 : 9, fern ? 5 : 7), C.bark, { bone: o.bone, haut: 0, top: C.wood, topK: 0.4 });
  const lagen = fern ? 4 : 6;
  for (let t = 0; t < lagen; t++) {
    const y = 0.26 + 0.68 * (t / (lagen - 0.4)), r = h * (0.5 * (1 - y) + 0.07) * k, m = fern ? 6 : 11 - t, p = S.getPoint(y);
    for (let e = 0; e < m; e++) {
      const w = (e / m) * Math.PI * 2 + t * 0.9 + 0.5 * bkoZufall3(e + t * 13 + i), dx = Math.cos(w), dz = Math.sin(w);
      L.push({ p: [p.x + dx * 0.01 * k, p.y, p.z + dz * 0.01 * k], d: [dx, -0.12, dz], n: [dx * 0.45, 0.9, dz * 0.45], l: r * (0.85 + 0.3 * bkoZufall3(e * 7 + t + i)), b: r * (fern ? 0.36 : 0.24), gew: [[o.bone, 1]], ton: bkoZufall3(e * 3 + t), w: 0.05 });
    }
  }
  const sp = S.getPoint(0.97);
  L.push({ p: sp.toArray(), d: [0, 1, 0], n: [0.3, 0.6, 0.6], l: h * 0.16 * k, b: h * 0.03 * k, gew: [[o.bone, 1]], ton: 1, w: 0 });
  bkoStraehnen3(A, L, { col: C.leaf, hell: C.leaf2, schwer: 0.28, mitte: [0, 0, 0], haut: 0, mat: 'face', spitz: 1, wurzel: 0.5, weich: 0.45 });
}
// Farn: Wedel, die sich im Bogen nach außen neigen
function bqoFarn3(A, K, o, l, C, i = 0) {
  if (!o) return;
  const L = [], m = GEO3_LOD < 1 ? 4 : 7;
  for (let e = 0; e < m; e++) { const w = (e / m) * Math.PI * 2 + i, dx = Math.cos(w), dz = Math.sin(w); L.push({ p: o.p, d: [dx * 0.75 + o.n[0] * 0.5, 0.9, dz * 0.75 + o.n[2] * 0.5], n: [-dx * 0.5, 0.8, -dz * 0.5], l: l * K.k * (0.8 + 0.4 * bkoZufall3(e + i * 9)), b: l * 0.11 * K.k, gew: [[o.bone, 1]], ton: bkoZufall3(e + i), w: 0 }); }
  bkoStraehnen3(A, L, { col: C.leaf, hell: C.moss2, schwer: 0.62, mitte: [0, 0, 0], haut: 0, mat: 'face', spitz: 1, wurzel: 0.55, weich: 0.45 });
}
const BS_WOLF_DEF3 = { kind: 'quad', melee: ['bite', 'claw', 'bite', 'maul'], howl: true, blob: 1.5, dome: 1.45, pts: BQO_WOLF3.pts, deathPts: ['core', 'mouth', 'back'], skyAt: 'sky', gait: 0.9, tailUp: 0.25 };
const BS_GUARD_WOLF3 = Object.assign({}, BS_WOLF_DEF3, { blob: 1.3, dome: 1.4 });

// ============================================================================================================
// Raubkatzen: Sahir (Glutstreifen), Nachtkralle (Leere), Sarik (Sonnenlöwe)
// ============================================================================================================
function bqoKatze3(b, id, V) {
  const A = adder(b, null), M = BQO_KATZE3, C = V, J = M.J, k = M.k * M.o.kopf;
  C.zahn = C.tooth; C.kralle = C.claw;
  const K = bqoLeib3(b, A, M, {
    F: { fell: C.fur, ruecken: C.sattel || darker(C.fur, 0.35), bauch: C.belly, schnauze: C.muzzle, hell: C.hellF || lighter(C.belly, 0.15), backen: C.backen || C.belly, ohr: C.ohr || darker(C.fur, 0.35), spitze: C.furD, maul: '#5a1c1c', schwarz: C.nase || '#120a0a' },
    FK: { fell: C.muzzle, bauch: C.belly, schnauze: C.muzzle, maul: '#7a302e', schwarz: C.nase || '#120a0a' }, hell: C.furTop, tief: C.furD, auge: C.eye, lid: '#060405', augeK: 1.2, augeH: 0.8, grimm: 0.2, schlitz: 0.62
  }, { zone: V.zone });
  b.hautStd = 0.5;
  b.haut3 = { art: 'fell', mass: 4.2, kraft: 0.32, dunkel: 0.3, glanz: 0.12, glut: C.glow };
  bqoZaehne3(A, M, C, { n: 4, l: 0.011, tief: 0.075, breit: 0.043, hoch: 0.01, fang: 0.03, fangU: 0.026 });
  // Säbelzähne und Schnurrhaare
  const fO = M.an.fangOben, Pw = M.an.polster;
  for (const sx of [-1, 1]) {
    if (V.saebel) A(tube3([[fO[0], fO[1] + 0.008, fO[2] + 0.002], [fO[0] + 0.004, fO[1] - 0.045, fO[2] + 0.01], [fO[0] - 0.002, fO[1] - 0.095, fO[2] - 0.006]].map((p) => M.punkt([p[0] * sx, p[1], p[2]], 'K')), 0.0105 * k, 0.0015 * k, 10, 6), C.tooth, { bone: BQ3.head, shine: 0.6, haut: 0, top: C.tooth });
    if (GEO3_LOD >= 1) for (let i = 0; i < 4; i++) A(tube3([[0, 0, 0], [0.05, 0.004 - i * 0.004, -0.004], [0.1, -0.004 - i * 0.012, -0.022]].map((p) => M.punkt([(Pw[0] + p[0]) * sx, Pw[1] + 0.012 - i * 0.008 + p[1], Pw[2] - i * 0.006 + p[2]], 'K')), 0.0016 * k, 0.0005 * k, 6, 3), C.whisker || '#e8e0d0', { bone: BQ3.head, mat: 'face', noShadow: true, haut: 0 });
  }
  bqoKrallen3(A, M, C, { l: 0.034, r: 0.22, zehen: BQO_ZEHEN3 });
  if (!V.loewe) {
    // Backenbart, Nackenkamm, Brust
    bqoFell3(A, K, { lang: (q, x, y, z, nx) => (q === 'K' && z < 0.585 && z > 0.42 && Math.abs(nx) > 0.35 && y < 0.71 ? 0.1 : 0), abstand: 0.034, breit: 0.012, heben: 0.34, col: C.backen || C.belly, hell: C.furTop, schwer: 0.14, start: 5 });
    bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'N') && Math.abs(x) < 0.055 && ny > 0.5 && z > -0.1 && z < 0.46 ? 0.19 * hautStufe3(-0.12, 0.1, z) : 0), abstand: 0.03, breit: 0.0095, heben: 0.2, col: mixColor(C.furD, C.fur, 0.35), hell: C.fur, schwer: 0.14, start: 3, weich: 0.75 });
    bqoFell3(A, K, { lang: (q, x, y, z, nx, ny, nz) => ((q === 'N' || q === 'R') && z > 0.26 && y < 0.6 && ny < 0.2 ? 0.1 : 0), abstand: 0.055, breit: 0.014, heben: 0.25, col: C.fur, hell: C.furTop, schwer: 0.2, start: 7 });
  }
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny, nz) => (nz < -0.35 && (q === 'A' || q === 'a') && y > 0.22 && y < 0.38 ? 0.07 : nz < -0.35 && q === 'H' && y > 0.36 ? 0.075 : 0), abstand: 0.046, breit: 0.012, heben: 0.3, col: C.fur, hell: C.furTop, schwer: 0.1, start: 13, nah: 1 });
  // Quaste am Schwanzende
  const ru = M.an.rute;
  bqoFell3(A, K, { lang: (q, x, y, z) => (q === 'S' && z < ru[2][2] - 0.06 ? 0.15 : 0), abstand: 0.028, breit: 0.016, heben: 0.3, col: V.quaste || C.furD, hell: V.quasteTop || C.fur, schwer: 0.04, start: 9 });
  if (V.extra) V.extra(A, b, id, J, C, K);
  return bsRes3(id, bsQuadRig3(J), J, M.o.hoch, V.worldH);
}
// Streifen der Flanke von oben nach unten, abwechselnd geschwungen
const BQO_STREIFEN3 = [
  [[[0.67, 0.27], [0.6, 0.3], [0.5, 0.28]], 0.011], [[[0.69, 0.18], [0.61, 0.21], [0.52, 0.18]], 0.012], [[[0.68, 0.09], [0.58, 0.11], [0.49, 0.07]], 0.0125], [[[0.67, 0], [0.58, 0.02], [0.47, -0.03]], 0.0125],
  [[[0.67, -0.09], [0.58, -0.08], [0.48, -0.13]], 0.012], [[[0.67, -0.19], [0.59, -0.18], [0.5, -0.23]], 0.012], [[[0.67, -0.3], [0.57, -0.29], [0.47, -0.34]], 0.0125], [[[0.67, -0.41], [0.57, -0.4], [0.46, -0.43]], 0.012], [[[0.66, -0.51], [0.57, -0.51], [0.5, -0.5]], 0.009]
];
const _bqoRuss3 = new THREE.Color('#0a0403');
MON3_BUILD.sahir = (b) => bqoKatze3(b, 'sahir', {
  fur: '#3a1c10', furTop: '#7a4220', furD: '#120804', sattel: '#1c0d07', belly: '#6a3a1e', muzzle: '#54301c', hellF: '#8a5228', backen: '#6e3c1c', nase: '#120806', claw: '#e8dcc0', tooth: '#f4ead4', eye: '#ffd34d', whisker: '#ffcf8a', glow: '#ffa63a', saebel: 1,
  quaste: '#ff8a2a', quasteTop: '#fff0a0', worldH: 4.4,
  extra(A, b2, id, J, C, K) {
    // glühende Streifen über Rücken, Flanken und Keulen, Glutringe um den Schwanz
    BQO_STREIFEN3.forEach(([P, w]) => bqoBand3(A, K, P, w, C.glow, { hell: '#fff2b0', hoch: 0.006 }));
    const ru = K.M.an.rute;
    for (let i = 0; i < 5; i++) {
      const u = 0.35 + i * 0.4, j = Math.min(2, Math.floor(u)), p = K.M.punkt(bsLerp3(ru[j], ru[j + 1], u - j), 'S'), a = K.M.punkt(ru[j], 'S'), z = K.M.punkt(ru[j + 1], 'S');
      bqoReif3(A, K, p, [z[0] - a[0], z[1] - a[1], z[2] - a[2]], { hoch: -0.002, breit: 0.014, dick: 0.005, col: C.glow, top: '#fff2b0', bone: [BQ3.t1, BQ3.t2, BQ3.t3][j] });
    }
  }
});
MON3_BUILD.nachtkralle = (b) => bqoKatze3(b, 'nachtkralle', {
  fur: '#2a2140', furTop: '#56447e', furD: '#0c0916', sattel: '#151022', belly: '#40335e', muzzle: '#3a2e56', hellF: '#54447a', backen: '#443664', nase: '#0c0812', claw: '#d8c8f4', tooth: '#f0e8fa', eye: '#e08aff', whisker: '#c8a8ff', glow: '#c86aff',
  gem: '#47208a', gemTop: '#d69aff', saebel: 1, worldH: 4.6,
  extra(A, b2, id, J, C, K) {
    // violette Streifen, Leerensplitter entlang des Rückgrats, Schwanzspitze als Klinge aus Splittern
    BQO_STREIFEN3.forEach(([P, w], i) => { if (i % 2 === 0 || i === 3) bqoBand3(A, K, P, w * 0.9, C.glow, { hell: '#f4d8ff', hoch: 0.006 }); });
    [0.3, 0.2, 0.1, -0.01, -0.12, -0.23, -0.34, -0.45].forEach((z, i) => bqoDruse3(A, K, K.oben(0, z), 0.17 - 0.012 * Math.abs(i - 1.5), 0.021, C, i % 2 ? 1 : 3, i));
    const e = K.M.punkt(K.M.an.rute[3], 'S');
    for (let i = 0; i < 5; i++) bqoKristall3(A, e, new THREE.Vector3(Math.sin(i * 2.5) * 0.35 * (i ? 1 : 0), -0.1 + Math.cos(i * 2.5) * 0.35 * (i ? 1 : 0), -1).normalize().toArray(), (i ? 0.15 : 0.26) * K.k, 0.021 * K.k, C, BQ3.t3, i);
  }
});
MON3_BUILD.sarik = (b) => bqoKatze3(b, 'sarik', {
  fur: '#c08a3e', furTop: '#f2ca80', furD: '#7a4e1e', sattel: '#a06e2c', belly: '#ecd49c', muzzle: '#e6c88c', hellF: '#f6e6bc', backen: '#e0bc78', nase: '#3a1e14', claw: '#3a2a1a', tooth: '#fff8e8', eye: '#ffe070', glow: '#ffd36a',
  mane: '#a24e1c', maneD: '#5a2410', maneTop: '#f0a63e', quaste: '#8a3c14', quasteTop: '#f0a63e', loewe: 1, worldH: 4.6,
  extra(A, b2, id, J, C, K) {
    // Mähne: Grundkörper aus der Vorlage des Löwen, darüber drei Lagen langer Strähnen, außen dunkel, innen golden
    const M = K.M, d = BLENDER3.raubkatzenmaehne, r = blRoh3(d), pos = bqoForm3(M, r), { si, sw } = bqoHaengen3(M, r), g = bqoGeo3(pos, r.idx, si, sw), nor = g.attributes.normal.array;
    const f = bqoFarben3(d, r, pos, nor, r.idx, { fell: C.mane, dunkel: C.maneD }, { hell: C.maneTop, tief: C.maneD, haut: 0.8 });
    A(bqoGeo3(pos, r.idx, si, sw, f, nor), null, { ao: 0, shadowExact: true });
    const S = bqoGriff3(M, d, r, pos, nor, si, sw, r.idx);
    S.farben = f;
    const L = (l, von, bis) => (q, x, y, z, nx, ny, nz) => (z > von && z < bis ? l * (0.8 + 0.25 * Math.max(0, -ny)) : 0), fl = (q, x, y, z, v) => { const dy = y - J.head[1] + 0.12 * K.k, l = Math.hypot(x, dy) || 1; v.set(x / l, (dy > 0 ? 0.3 : 1) * dy / l - 0.25, -0.85).normalize(); };
    bqoFell3(A, S, { lang: L(0.27, 0.2, 0.36), abstand: 0.042, breit: 0.016, heben: 0.22, col: C.maneD, hell: C.mane, schwer: 0.38, start: 81, fluss: fl, frei: 1 });
    bqoFell3(A, S, { lang: L(0.24, 0.32, 0.46), abstand: 0.043, breit: 0.016, heben: 0.36, col: C.mane, hell: C.maneTop, schwer: 0.32, start: 82, fluss: fl, frei: 1 });
    bqoFell3(A, S, { lang: L(0.17, 0.42, 0.56), abstand: 0.04, breit: 0.014, heben: 0.5, col: '#c8762a', hell: '#ffd070', schwer: 0.26, start: 83, fluss: fl, frei: 1 });
    // Mähne läuft über Brust und Widerrist aus
    bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'N') && z > 0.1 && z < 0.4 && (ny > 0.45 || (ny < 0.1 && z > 0.22 && y < 0.56)) ? 0.18 : 0), abstand: 0.045, breit: 0.015, heben: 0.25, col: C.maneD, hell: C.mane, schwer: 0.28, start: 84 });
  }
});
const BS_GUARD_CAT3 = Object.assign({}, BS_GUARD_WOLF3, { howl: false, melee: ['claw', 'bite', 'maul'], pts: BQO_KATZE3.pts, tailUp: 0.35 });

// ============================================================================================================
// Raik: Sturmbock – Steinbock mit gewaltigen, gerillten Hörnern
// ============================================================================================================
MON3_BUILD.raik = (b) => {
  const A = adder(b, null), M = BQO_BOCK3, J = M.J, k = M.k, kk = k * M.o.kopf, fern = GEO3_LOD < 1;
  const C = { fur: '#5c6474', furTop: '#a2abbe', furD: '#2a2e38', ruff: '#474e5c', belly: '#a4aab4', horn: '#4a423a', hornTop: '#cdbb92', hornD: '#241f1b', beard: '#d0d6e0', glow: '#9fd0ff', eye: '#bfe4ff' };
  const K = bqoLeib3(b, A, M, {
    F: { fell: C.fur, ruecken: '#30353f', maehne: C.ruff, bauch: C.belly, spiegel: '#c4c8ce', rand: C.furD, dunkel: '#2c303a', streifen: '#20232b', gesicht: '#3c424f', kinn: '#aeb4be', ohr: '#3a3f4a', maul: '#4a2a2a', schwarz: '#15161a' },
    FK: { fell: '#7a8290', bauch: C.belly, kinn: '#aeb4be', gesicht: '#4a505e', maul: '#6a3432', schwarz: '#15161a' }, hell: C.furTop, tief: C.furD, auge: C.eye, lid: '#0a0b0e', augeK: 1.2, augeH: 0.72, grimm: 0.24
  });
  b.hautStd = 0.6;
  b.haut3 = { art: 'fell', mass: 3.6, kraft: 0.4, dunkel: 0.35, glanz: 0.08, glut: C.glow };
  // Hörner: vom Schädel nach hinten oben und außen, dann mit der Spitze nach vorn unten; dicke Wülste, dazwischen Blitzglut
  const ro = M.an.rose, W = [[0, -0.02, 0], [0.012, 0.06, 0.004], [0.04, 0.16, -0.03], [0.085, 0.245, -0.11], [0.145, 0.27, -0.22], [0.2, 0.225, -0.315], [0.232, 0.135, -0.355], [0.236, 0.05, -0.325], [0.222, -0.01, -0.265]];
  for (const sx of [1, -1]) {
    const pts = W.map((p) => M.punkt([(ro[0] + p[0]) * sx, ro[1] + p[1], ro[2] + p[2]], 'K')), w = (v) => Math.pow(Math.max(0, Math.sin(v * Math.PI * 17)), 2) * (1 - hautStufe3(0.72, 0.9, v));
    bkoZug3(A, 'raik:horn' + sx, pts, (v) => kk * (0.036 * Math.pow(1 - v, 0.75) + 0.002) * (1 + 0.16 * w(v)), fern ? 26 : 84, fern ? 6 : 10, { col: (v, a) => mixColor(mixColor(C.hornD, C.horn, 0.25 + 0.75 * w(v)), C.hornTop, Math.min(1, 0.55 * hautStufe3(0.45, 1, v) + 0.35 * w(v) * (0.5 + 0.5 * Math.sin(a)))), gew: () => [[BQ3.head, 1]], platt: 0.8, haut: 0, shine: 0.45, shadowExact: true });
    // Glutrille innen am Horn
    bkoZug3(A, 'raik:glut' + sx, pts.slice(1, 8).map((p, i) => [p[0] + sx * kk * (0.02 - i * 0.0012), p[1] + kk * (0.012 - i * 0.002), p[2] + kk * 0.012]), (v) => kk * 0.0065 * Math.pow(1 - v, 0.6) + 0.001, fern ? 14 : 30, 4, { col: () => C.glow, gew: () => [[BQ3.head, 1]], haut: 0, mat: 'glow', noShadow: true });
  }
  bqoFell3(A, K, { lang: (q, x, y, z) => ((q === 'R' && z < 0.12) || (q === 'H' && y > 0.45) || (q === 'A' && y > 0.45) ? 0.085 : 0), abstand: 0.068, breit: 0.017, heben: 0.1, bund: 2, eigen: 1, hell: C.furTop, schwer: 0.08, start: 21, nah: 1 });
  // Halsmähne, Kamm, Bauchfransen, Hosen
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'N' || (q === 'R' && z > 0.12) || (q === 'A' && y > 0.6)) && z < 0.47 ? 0.17 : 0), abstand: 0.068, breit: 0.018, heben: 0.28, col: C.ruff, hell: C.furTop, schwer: 0.3, start: 1 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => (q !== 'S' && q !== 'K' && Math.abs(x) < 0.045 && ny > 0.4 && z > -0.42 && z < 0.44 ? 0.19 : 0), abstand: 0.04, breit: 0.0125, heben: 0.3, col: C.furD, hell: '#8a94a6', schwer: 0.1, start: 3, weich: 0.75 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => (q === 'R' && ny < -0.25 ? 0.12 : 0), abstand: 0.062, breit: 0.016, heben: 0.2, col: C.fur, hell: C.belly, schwer: 0.4, start: 5, fluss: (q, x, y, z, d) => d.set(0, -1, -0.3), frei: 1 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny, nz) => (nz < -0.3 && (q === 'H' || q === 'A') && y > 0.42 ? 0.1 : (q === 'p' || q === 'f') && y > 0.05 && y < 0.11 ? 0.055 : 0), abstand: 0.04, breit: 0.012, heben: 0.3, col: C.furD, hell: C.furTop, schwer: 0.12, start: 7 });
  // Kinnbart
  const kn = M.an.kinn, B = [];
  for (let i = 0; i < (fern ? 9 : 22); i++) {
    const w = i * 2.4, r = 0.016 * Math.sqrt(i / 22), p = M.punkt([Math.cos(w) * r, kn[1] + 0.008, kn[2] - 0.03 + Math.sin(w) * r * 1.8], 'K');
    B.push({ p, d: [Math.cos(w) * 0.12, -1, -0.12 + 0.1 * Math.sin(w)], n: [Math.cos(w), 0, Math.sin(w) + 0.3], l: (0.17 - 0.09 * (i / 22)) * kk, b: 0.0095 * kk, gew: [[BQ3.jaw, 1]], ton: bkoZufall3(i), w: 0.1 });
  }
  bkoStraehnen3(A, B, { col: '#8a94a4', hell: C.beard, schwer: 0.1, mitte: [0, 0, 0], haut: 0, mat: 'face', spitz: 1 });
  return bsRes3('raik', bsQuadRig3(J), J, M.o.hoch, 4.6);
};
// Hornspitzen und Hufe als Punkte für Blitze und Funken
BQO_BOCK3.pts.hornL = [BQ3.head, BQO_BOCK3.punkt([0.18, 1.24, 0.3], 'K')];
BQO_BOCK3.pts.hornR = [BQ3.head, BQO_BOCK3.punkt([-0.18, 1.24, 0.3], 'K')];
const BS_GUARD_BOCK3 = Object.assign({}, BS_GUARD_WOLF3, { howl: false, melee: ['maul', 'bite', 'claw'], pts: BQO_BOCK3.pts, tailUp: 0.1 });

// ============================================================================================================
// Bären: Ursus (uralter Waldbär), Brakkur (Glutbär), Bjarki (Eisbär)
// ============================================================================================================
function bqoBaer3(b, id, M, V) {
  const A = adder(b, null), C = V, J = M.J;
  C.zahn = C.tooth; C.kralle = C.claw;
  const K = bqoLeib3(b, A, M, {
    F: { fell: C.fur, ruecken: C.sattel || darker(C.fur, 0.3), bauch: C.belly || darker(C.fur, 0.15), schnauze: C.muzzle, dunkel: C.lauf || darker(C.fur, 0.4), spitze: C.furD, ohr: C.ohr || darker(C.fur, 0.4), maul: '#5a1c1c', schwarz: C.nase || '#0e0a08' },
    FK: { fell: C.muzzle, bauch: C.muzzle, schnauze: C.muzzle, dunkel: C.fur, maul: C.mouth || '#7a302e', schwarz: C.nase || '#0e0a08' }, hell: C.furTop, tief: C.furD, auge: C.eye, lid: '#060403', augeK: 1.2, augeH: 0.58, grimm: 0.42
  }, { zone: V.zone, glut: V.glutF, haut: V.hautK });
  b.hautStd = V.art ? 0 : 0.6;
  b.haut3 = V.art || { art: 'fell', mass: 3, kraft: 0.42, dunkel: 0.38, glanz: 0.07, glut: C.glow };
  bqoZaehne3(A, M, C, { n: 5, l: 0.0125, tief: 0.09, breit: 0.044, hoch: 0.008, fang: 0.036, fangU: 0.03 });
  bqoKrallen3(A, M, C, { l: 0.068, lh: 0.05, r: 0.2, y: 0.03, zeh: 0.026 });
  // Zottelfell: Rumpf in Leibfarbe, langer Kragen über Buckel und Hals, Backen, Brust, Läufe
  const kahl = V.kahl || (() => false);
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny, nz, i) => (kahl(q, x, y, z, ny) ? 0 : q === 'R' || (q === 'H' && y > 0.24) || (q === 'A' && y > 0.24) ? 0.12 : 0), abstand: 0.064, breit: 0.016, heben: 0.13, bund: 2, eigen: 1, hell: C.furTop, schwer: 0.12, start: 21, nah: 1 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => (kahl(q, x, y, z, ny) ? 0 : (q === 'N' || (q === 'R' && z > 0.0) || (q === 'A' && y > 0.5) || (q === 'K' && z < 0.57)) && z < 0.62 ? 0.2 * (0.75 + 0.25 * hautStufe3(-0.4, 0.5, ny)) : 0), abstand: 0.066, breit: 0.0165, heben: 0.26, col: C.ruff || C.fur, hell: C.furTop, schwer: 0.22, start: 1 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx) => (q === 'K' && z < 0.66 && z > 0.5 && Math.abs(nx) > 0.35 && y < 0.68 ? 0.11 : 0), abstand: 0.042, breit: 0.014, heben: 0.32, col: C.fur, hell: C.furTop, schwer: 0.2, start: 5 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny, nz) => (q === 'R' && ny < -0.3 ? 0.13 : nz < -0.3 && (q === 'A' || q === 'a' || q === 'H') && y > 0.2 && y < 0.5 ? 0.12 : 0), abstand: 0.06, breit: 0.018, heben: 0.25, col: C.furD, hell: C.fur, schwer: 0.35, start: 13, nah: 1 });
  if (V.extra) V.extra(A, b, id, J, C, K);
  return bsRes3(id, bsQuadRig3(J), J, M.o.hoch, V.worldH);
}
MON3_BUILD.ursus = (b) => bqoBaer3(b, 'ursus', BQO_BAER3, {
  fur: '#553a26', furTop: '#8e6a48', furD: '#22150c', sattel: '#3e2918', ruff: '#472f1e', belly: '#4a3221', muzzle: '#8a6846', claw: '#e0d8c0', tooth: '#efe8da', eye: '#c8ff6a',
  moss: '#3f5f28', moss2: '#8fa646', wood: '#54402c', leaf: '#3e6a2a', leaf2: '#7eaa3e', glow: '#c8ff6a', bark: '#4a3826', stone: '#74746a', worldH: 5.8,
  extra(A, b2, id, J, C, K) {
    const k = K.k;
    bqoMoos3(A, K, C, { ab: 0.3, dick: 0.034, z: [-0.52, 0.34], loch: 0.3 });
    // junge Tannen und Farne wachsen aus dem Rücken
    [[0.04, 0.2, 0.36], [-0.08, 0.02, 0.27], [0.05, -0.2, 0.3], [-0.03, -0.38, 0.2]].forEach(([x, z, h], i) => bqoTanne3(A, K, K.oben(x, z, -0.01), h, C, i));
    [[-0.09, 0.24], [0.12, 0.06], [-0.1, -0.16], [0.1, -0.34]].forEach(([x, z], i) => bqoFarn3(A, K, K.oben(x, z, 0), 0.12, C, i));
    // Leuchtpilze in Gruppen, Steine im Moos, Rindenplatten auf den Schultern
    for (let i = 0; i < 9; i++) {
      const h = K.oben((i % 2 ? 1 : -1) * (0.07 + 0.035 * (i % 3)), 0.28 - i * 0.085, 0);
      if (!h) continue;
      for (let j = 0; j < 2; j++) {
        const r = (0.02 - 0.007 * j) * k, q = [h.p[0] + j * 0.03 * k, h.p[1], h.p[2] + j * 0.018 * k], n = [h.n[0] * 0.5, 1, h.n[2] * 0.5], t = [q[0] + n[0] * 0.034 * k, q[1] + 0.034 * k, q[2] + n[2] * 0.034 * k];
        A(tube3([q, t], 0.006 * k, 0.005 * k, 2, 5), '#e8e0c8', { bone: h.bone, haut: 0, noShadow: true });
        pointAt3(A, lathe3('bqo:pilz', [[0.2, -0.1], [0.95, -0.16], [1, 0.02], [0.8, 0.42], [0.42, 0.68], [0, 0.76]], 10), C.glow, t, n, { bone: h.bone, s: r, mat: 'glow', noShadow: true });
      }
    }
    for (const [x, z, s] of [[0.13, 0.02, 0.036], [-0.14, -0.2, 0.042], [0.1, -0.42, 0.034]]) { const h = K.oben(x, z, 0.004); if (h) A(bkoFels3(z > 0 ? 0 : 1), C.stone, { bone: h.bone, p: h.p, s: [s * k, s * k * 0.75, s * k], r: [0.3, x * 20, 0], top: lighter(C.stone, 0.25), haut: 0, noShadow: true }); }
    const r0 = new THREE.Color(darker(C.bark, 0.3)), r1 = new THREE.Color('#8a7050');
    bqoSchale3(A, K, (q, x, y, z, nx) => { if (q !== 'A' && q !== 'R') return -0.012; const e = Math.hypot((y - 0.7) / 0.13, (z - 0.27) / 0.11); return Math.abs(nx) < 0.3 ? -0.012 : Math.min(0.02 + 0.012 * Math.sin(z * 120 + 3 * gdrRausch3(x * 9, y * 9, z * 5)), 0.09 * (1 - e)); }, (c, x, y, z, d) => c.copy(r0).lerp(r1, Math.max(0, Math.min(1, d / 0.03))), {});
  }
});
MON3_BUILD.brakkur = (b) => bqoBaer3(b, 'brakkur', BQO_BAER3, {
  fur: '#33262a', furTop: '#6e5450', furD: '#120c0d', sattel: '#201719', ruff: '#241a1c', belly: '#2c1f20', muzzle: '#4a3836', mouth: '#ff9a4a', claw: '#d8c4a8', tooth: '#eadbc4', eye: '#ffb04a', nase: '#0a0606',
  glow: '#ff7a3a', gem: '#1c1618', gemTop: '#7a6462', worldH: 5.8,
  // Glutrisse in der Kruste auf Schultern, Brust, Flanken und Läufen
  art: { art: 'glutrisse', mass: 1.1, kraft: 0.7, dunkel: 0.55, glanz: 0.12, glut: '#ff7a3a' }, hautK: 0.9,
  glutF: (i, x, y, z, fa, m) => 0.95 * hautStufe3(0.36, 0.6, m) * hautStufe3(0.9, 0.66, y),
  extra(A, b2, id, J, C, K) {
    const k = K.k;
    // Kohlebrocken mit glühendem Fuß, der Kragen glimmt
    [0.32, 0.2, 0.08, -0.05, -0.18, -0.31, -0.43].forEach((z, i) => bqoDruse3(A, K, K.oben((i % 2 ? 1 : -1) * 0.02, z), 0.2 - 0.014 * Math.abs(i - 1), 0.042, C, 4, i));
    for (const [y, z, l] of [[0.79, 0.26, 0.15], [0.76, 0.12, 0.12]]) { const h = K.seite(y, z); if (h) { bqoDruse3(A, K, h, l, 0.034, C, 3, 11); bqoDruse3(A, K, K.spiegel(h), l, 0.034, C, 3, 12); } }
    bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'N' || (q === 'R' && z > 0.02)) && ny > -0.4 && z < 0.58 ? 0.17 : 0), abstand: 0.12, breit: 0.0085, bund: 1, heben: 0.5, col: darker(C.glow, 0.5), hell: '#ffc06a', schwer: 0.16, start: 31, mat: 'glow', wurzel: 0.5 });
  }
});
MON3_BUILD.bjarki = (b) => bqoBaer3(b, 'bjarki', BQO_EISBAER3, {
  fur: '#c2d0da', furTop: '#f6fbff', furD: '#7e98ac', sattel: '#a8bccb', ruff: '#d0dde6', belly: '#b6c8d4', lauf: '#aebfcc', muzzle: '#d8e2e8', claw: '#9fe4ff', tooth: '#f4f8ff', eye: '#3affc8', nase: '#1a242c',
  gem: '#62b0de', gemTop: '#f0fbff', glow: '#9fffe8', worldH: 4.8,
  extra(A, b2, id, J, C, K) {
    const k = K.k, c0 = new THREE.Color('#5fa8d4'), c1 = new THREE.Color('#e6f8ff');
    // Gletscherpanzer über Schultern und Rücken: Schollen mit Fugen, darauf Kristalle; Eiszapfen am Bauch
    bqoSchale3(A, K, (q, x, y, z, nx, ny) => (q !== 'R' && q !== 'A' && q !== 'H' ? -0.012 : Math.min(0.02 + 0.02 * gdrRausch3(x * 14, 3, z * 14), 0.09 * (ny - 0.2 - 0.25 * gdrRausch3(x * 5 + 4, y * 5, z * 5)), 0.35 * (0.35 - z), 0.35 * (z + 0.46))),
      (c, x, y, z, d) => c.copy(c0).lerp(c1, 0.15 + 0.85 * gdrRausch3(x * 18, y * 9, z * 18) * hautStufe3(0, 0.02, d)), { shine: 0.9, flach: 1, mat: 'face' });
    [0.3, 0.17, 0.03, -0.12, -0.27, -0.4].forEach((z, i) => bqoDruse3(A, K, K.oben((i % 2 ? 1 : -1) * 0.03, z, 0.01), 0.17 - 0.012 * Math.abs(i - 1), 0.03, C, 4, i));
    for (const [y, z, l] of [[0.74, 0.28, 0.17], [0.7, 0.17, 0.13]]) { const h = K.seite(y, z, 0.005); if (h) { bqoDruse3(A, K, h, l, 0.028, C, 4, 11); bqoDruse3(A, K, K.spiegel(h), l, 0.028, C, 4, 12); } }
    for (let i = 0; i < 12; i++) { const h = K.treffer(K.M.punkt([(i % 2 ? 1 : -1) * (0.03 + 0.03 * (i % 3)), 0.56, 0.2 - i * 0.045], 'R'), [0, -1, 0], -0.004); if (h) bsSpike3(A, (0.05 + 0.05 * bkoZufall3(i)) * k, 0.011 * k, C.gemTop, h.p, [0, -1, 0], { bone: h.bone, shine: 0.9, haut: 0, noShadow: true }); }
  }
});
const BS_BEAR_BOSS3 = { kind: 'quad', melee: ['claw', 'bite', 'maul'], blob: 1.7, dome: 1.45, pts: BQO_BAER3.pts, deathPts: ['core', 'mouth', 'back'], skyAt: 'sky', gait: 0.8 };
const BS_BEAR_G3 = Object.assign({}, BS_BEAR_BOSS3, { blob: 1.5, dome: 1.4, pts: BQO_EISBAER3.pts });

// ============================================================================================================
// Sturmhorn, der Urmammut: Zottelfell bis über die Knie, mächtige Stoßzähne, Rüssel aus vier Gliedern, Reif im Fell
// ============================================================================================================
MON3_BUILD.sturmhorn = (b) => {
  const A = adder(b, null), M = BQO_MAMMUT3, J = M.J, k = M.k, kk = k * M.o.kopf, fern = GEO3_LOD < 1;
  const C = { fur: '#6e5442', furTop: '#ab8d70', furD: '#2e2018', shag: '#58412f', haut: '#5a4840', tusk: '#e8dcc0', tuskTop: '#fffaf0', frost: '#e8f6ff', eye: '#9fe8ff', glow: '#9fe8ff' }, fr = new THREE.Color(C.frost);
  const K = bqoLeib3(b, A, M, {
    F: { fell: C.fur, zottel: C.shag, dunkel: '#3c2b20', haut: C.haut, naegel: '#cfc3a6', maul: '#5a2a26', schwarz: '#141010' }, FK: { fell: C.fur, haut: C.haut, maul: '#7a3432' }, hell: C.furTop, tief: C.furD, auge: C.eye, lid: '#0a0807', augeK: 1.7, augeH: 0.9, grimm: 0.25
  }, { zone: (c, x, y, z, ny, i, m) => { c.lerp(fr, 0.62 * hautStufe3(0.62, 0.95, ny) * hautStufe3(0.36, 0.62, m) * hautStufe3(0.7, 0.9, y)); } });
  b.hautStd = 0.6;
  b.haut3 = { art: 'fell', mass: 2.8, kraft: 0.45, dunkel: 0.4, glanz: 0.06, glut: C.glow };
  // Zottelfell in Lagen: von den Flanken, der Brust und den Oberschenkeln fast bis zum Boden
  const ab = (q, x, y, z, d) => d.set(x > 0 ? 0.12 : -0.12, -1, -0.12);
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'A' || q === 'H') && y < 0.72 && y > 0.42 ? 0.3 : 0), abstand: 0.084, breit: 0.026, heben: 0.12, col: C.furD, hell: C.shag, schwer: 0.1, start: 1, fluss: ab, frei: 1 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'A' || q === 'H' || q === 'N') && y < 0.94 && y > 0.66 ? 0.27 : 0), abstand: 0.09, breit: 0.025, heben: 0.15, col: C.shag, hell: C.fur, schwer: 0.1, start: 2, fluss: ab, frei: 1 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'N') && y > 0.86 && ny < 0.86 ? 0.2 : 0), abstand: 0.092, breit: 0.023, heben: 0.2, col: C.fur, hell: C.furTop, schwer: 0.2, start: 3 });
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny) => ((q === 'R' || q === 'N') && Math.abs(x) < 0.07 && ny > 0.5 && z > -0.45 ? 0.15 : 0), abstand: 0.06, breit: 0.019, heben: 0.55, col: C.shag, hell: C.frost, schwer: 0.15, start: 4 });
  // Schopf auf dem Schädel, Wangen und Kinn
  bqoFell3(A, K, { lang: (q, x, y, z, nx, ny, nz) => (q === 'K' && y > 1.17 ? 0.17 : q === 'K' && y < 1.04 && y > 0.84 && z < 0.62 ? 0.17 : 0), abstand: 0.056, breit: 0.018, heben: 0.38, col: C.shag, hell: C.furTop, schwer: 0.28, start: 5 });
  bqoFell3(A, K, { lang: (q, x, y, z) => ((q === 'a' || q === 'h') && y > 0.2 ? 0.11 : (q === 'p' || q === 'f') && y > 0.09 && y < 0.17 ? 0.07 : 0), abstand: 0.055, breit: 0.016, heben: 0.2, col: C.furD, hell: C.fur, schwer: 0.1, start: 6, nah: 1, fluss: ab });
  // Stoßzähne: weit nach unten, vorn und innen geschwungen, mit Ringen aus Reif
  const st = M.an.stoss, Z = [[0, 0.02, -0.02], [0.03, -0.1, 0.07], [0.085, -0.225, 0.2], [0.17, -0.285, 0.36], [0.25, -0.235, 0.52], [0.285, -0.09, 0.64], [0.25, 0.07, 0.69], [0.17, 0.18, 0.66]];
  for (const sx of [1, -1]) {
    const P = Z.map((p) => M.punkt([(st[0] + p[0]) * sx, st[1] + p[1], st[2] + p[2]], 'K'));
    bkoZug3(A, 'sturmhorn:zahn' + sx, P, (v) => kk * (0.05 * Math.pow(1 - v, 0.6) + 0.003) * (1 + 0.02 * Math.sin(v * 60)), fern ? 14 : 34, fern ? 7 : 11, { col: (v, a) => mixColor(mixColor('#9a8258', C.tusk, hautStufe3(0, 0.2, v)), C.tuskTop, 0.6 * hautStufe3(0.5, 1, v) + 0.2 * Math.sin(a * 2)), gew: () => [[BQ3.head, 1]], haut: 0, shine: 0.55, shadowExact: true });
    for (const [t, r] of [[0.1, 0.052], [0.24, 0.05]]) { const c = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), p = c.getPointAt(t), d = c.getTangentAt(t); pointAt3(A, torus3(1, 0.13, Math.PI * 2, fern ? 3 : 5, fern ? 10 : 18).clone().rotateX(Math.PI / 2), '#6a5a44', p.toArray(), d.toArray(), { bone: BQ3.head, s: r * kk, haut: 0, shine: 0.5, noShadow: true, top: '#a08a64' }); }
  }
  const rig = bsQuadRig3(J), R = M.R;
  [8, 9, 21, 22].forEach((q, i) => rig.push({ pos: M.punkt(R[q], 'K'), parent: i ? 22 + i : BQ3.head }));
  return bsRes3('sturmhorn', rig, J, M.o.hoch, 5.8);
};
// Rüssel: schwingt der Kopfbewegung nach, tastet im Stand, rollt sich beim Brüllen und Beißen ein
function bqoRuessel3(a, e, dt, corpse) {
  const B = a.bones, now = game.time, lie = corpse && a.bs ? a.bs.P.lie || 0 : 0;
  // tot: Kopf bleibt auf den Stoßzähnen liegen, der Rüssel streckt sich nach vorn über den Boden
  if (lie) { B[BQ3.neck].rotation.x *= 1 - lie; B[BQ3.head].rotation.x += (0.12 - B[BQ3.head].rotation.x) * lie; }
  const kopf = B[BQ3.head].rotation.x + B[BQ3.neck].rotation.x + B[BQ3.chest].rotation.x + B[BQ3.body].rotation.x, gier = B[BQ3.head].rotation.y + B[BQ3.neck].rotation.y, u = Math.max(0, B[BQ3.jaw].rotation.x);
  const F = a.ru3 || (a.ru3 = { x: 0, y: 0, vx: 0, vy: 0 }), h = Math.min(0.05, dt || 0);
  // gedämpfte Feder: Ziel ist senkrecht nach unten, egal wie der Kopf steht
  F.vx += ((-kopf * 0.9 - F.x) * 38 - F.vx * 7) * h; F.x += F.vx * h;
  F.vy += ((-gier * 0.5 - F.y) * 30 - F.vy * 6) * h; F.y += F.vy * h;
  // im Tod erlahmt er nach und nach, statt in einem Bild schlaff zu werden
  const leb = corpse ? Math.exp(-5 * (now - e.start)) : 1, w = 0.15 + 0.85 * leb, roll = leb * Math.min(1.1, u * 1.5);
  for (let i = 0; i < 4; i++) {
    const s = i / 3;
    B[23 + i].rotation.set((i ? F.x * 0.22 + F.vx * 0.02 * i : F.x * 0.5) + w * 0.09 * bwWehen(now * 0.8 - i * 0.5, 3) * (0.5 + s) - roll * (i ? 0.75 : 0.35) - lie * [0.5, 0.45, 0.4, 0.1][i], F.y * (i ? 0.2 : 0.4), w * 0.1 * bwWehen(now * 0.6 - i * 0.55, 11) * (0.4 + s));
  }
}
// Punkte: Rüsselspitze (Atem, Strahl), Schädeldach
BQO_MAMMUT3.pts.mouth = BQO_MAMMUT3.pts.emit = [26, BQO_MAMMUT3.punkt([0, 0.14, 0.85], 'K')];
