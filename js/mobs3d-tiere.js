'use strict';
// Tiere: Hunde, Wölfe, Füchse, Hyänen, Raubkatzen, Bären, Keiler, Hirsche, Böcke und Mammuts (seit 16.89). Der Leib kommt
// weiter aus den Blender-Netzen (js/drei-wolf.js, drei-katze.js …), aber mit neuem Skelett: Becken, Lende und Brust
// bewegen sich einzeln, die Schulterblätter gleiten über dem Brustkorb, Hals und Rute haben mehrere Glieder. Darüber liegt
// ein Fell aus Hunderten kleinen Büscheln, die der Haut folgen und die Farbe darunter annehmen (Mähne, Backen, Brust,
// Hosen, Bauchkante, Rute). Die Bewegung (tieAnim3) rechnet jeden Fuß in der Welt aus: Schritt, Trab und Galopp gehen
// weich ineinander über, der Kopf bleibt ruhig, die Rute schwingt nach, zwischendurch schnuppern, putzen oder strecken
// sich die Tiere. Beschreibung: docs/mobs-koerper.md. Der alte Leib (drei-wolf.js usw.) bleibt für die Tribüne.

// --- Knochen ------------------------------------------------------------------------------------------------------
// bein: VL, VR, HL, HR, je Ober-, Unterschenkel, Fuß, Zehen; ruessel nur beim Mammut
const TIE = {
  becken: 1, lende: 2, brust: 3, hals: [4, 5], kopf: 6, kiefer: 7, rute: [8, 9, 10, 11, 12], blatt: [13, 14],
  bein: [[15, 16, 17, 18], [19, 20, 21, 22], [23, 24, 25, 26], [27, 28, 29, 30]], ohr: [31, 32], rippen: 33, ruessel: [34, 35, 36, 37, 38, 39]
};
// Zuordnung für bqoKiefer3 (js/bosse3d-tiere.js): Knochen der Vorlage → Kiefer, sonst Kopf
const TIE_KNR3 = {};
for (let i = 0; i < 27; i++) TIE_KNR3[i] = i === 11 ? TIE.kiefer : TIE.kopf;
// Je Netz (Maß der Vorlage): wirbel = Drehpunkte von Becken, Lende, Brust [y, z]; blatt = oberes Ende des Schulterblatts;
// rippen = Mitte des Brustkorbs; hoch = Höhenmaß; huf = Fesselgelenk statt Zehen
const TIE_NETZ3 = {
  wolf: { wirbel: [[0.735, -0.3], [0.765, -0.12], [0.765, 0.06]], blatt: [0.07, 0.79, 0.2], rippen: [0.62, 0.12], hoch: 1.05 },
  raubkatze: { wirbel: [[0.585, -0.39], [0.615, -0.18], [0.605, 0.02]], blatt: [0.066, 0.645, 0.19], rippen: [0.5, 0.1], hoch: 0.88 },
  waldbaer: { wirbel: [[0.635, -0.34], [0.68, -0.13], [0.69, 0.06]], blatt: [0.1, 0.77, 0.19], rippen: [0.56, 0.12], hoch: 0.92 },
  eisbaer: { wirbel: [[0.635, -0.34], [0.68, -0.13], [0.69, 0.06]], blatt: [0.1, 0.75, 0.19], rippen: [0.56, 0.12], hoch: 0.84 },
  eber: { wirbel: [[0.575, -0.33], [0.62, -0.13], [0.635, 0.05]], blatt: [0.08, 0.68, 0.2], rippen: [0.5, 0.1], hoch: 0.84, huf: 1 },
  rothirsch: { wirbel: [[0.865, -0.34], [0.89, -0.14], [0.9, 0.06]], blatt: [0.085, 0.91, 0.21], rippen: [0.76, 0.12], hoch: 1.785, huf: 1 },
  alpenbock: { wirbel: [[0.745, -0.29], [0.765, -0.11], [0.77, 0.06]], blatt: [0.085, 0.79, 0.18], rippen: [0.62, 0.12], hoch: 1.198, huf: 1 },
  wollmammut: { wirbel: [[0.83, -0.38], [0.92, -0.17], [0.97, 0.05]], blatt: [0.12, 1.02, 0.2], rippen: [0.75, 0.1], hoch: 1.305, huf: 1 }
};
// Punkt auf einem Linienzug bei t (0…1, nach Länge)
function tieZug3(L, t) {
  let ges = 0;
  const l = [];
  for (let i = 0; i < L.length - 1; i++) { l.push(Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1], L[i + 1][2] - L[i][2])); ges += l[i]; }
  let s = t * ges, i = 0;
  while (i < l.length - 1 && s > l[i]) s -= l[i++];
  return bsLerp3(L[i], L[i + 1], s / l[i]);
}
// Lage eines Punkts entlang eines Linienzugs (0…1)
function tieLaengs3(L, x, y, z) {
  let ges = 0, best = 1e9, bs = 0;
  for (let i = 0; i < L.length - 1; i++) {
    const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (l * l))), e = (a[0] + dx * t - x) ** 2 + (a[1] + dy * t - y) ** 2 + (a[2] + dz * t - z) ** 2;
    if (e < best) { best = e; bs = ges + t * l; }
    ges += l;
  }
  return bs / ges;
}
// Skelett und Beinmaße einer Bauart (Modellmaß) nach M.tie
function tieGeruest3(M, F) {
  const N = TIE_NETZ3[M.name], g = BLENDER3[M.name].x.gelenke, an = M.an, R0 = M.R, P = M.punkt, rig = [], v = (p) => new THREE.Vector3(p[0], p[1], p[2]);
  const setz = (i, pos, parent) => { rig[i] = { pos, parent }; };
  setz(0, [0, 0, 0], -1);
  N.wirbel.forEach(([y, z], i) => setz(1 + i, P([0, y, z], 'R'), i));
  const h0 = P(R0[10], 'N'), h2 = P(R0[2], 'K');
  setz(4, h0, TIE.brust); setz(5, bsAdd3(bsLerp3(h0, h2, 0.5), [0, 0.012 * M.k, 0]), 4); setz(6, h2, 5); setz(7, P(R0[11], 'K'), 6);
  TIE.rute.forEach((b, i) => setz(b, P(tieZug3(an.rute, i / 5), 'S'), i ? b - 1 : TIE.becken));
  [1, -1].forEach((sx, i) => setz(TIE.blatt[i], P([sx * N.blatt[0], N.blatt[1], N.blatt[2]], 'R'), TIE.brust));
  const m = [], heim = [], ballen = [], zehe = [], schulter = [];
  M.beine.forEach((L, i) => {
    const vorn = L.L.front, sx = L.L.sx, f = vorn ? an.pfoteV : an.pfoteH, T = N.huf ? [sx * g[vorn ? 'fesselV' : 'fesselH'][0], g[vorn ? 'fesselV' : 'fesselH'][1], g[vorn ? 'fesselV' : 'fesselH'][2]] : [sx * f[0], f[1], f[2]];
    const p = [P(L.S, 'B', i * 3), P(L.E, 'B', i * 3 + 1), P(L.C, 'B', i * 3 + 2), P(T, 'B', i * 3 + 2)], K = TIE.bein[i];
    K.forEach((b, j) => setz(b, p[j], j ? K[j - 1] : vorn ? TIE.blatt[i] : TIE.becken));
    m.push(bwBeinMass(v(p[0]), v(p[1]), v(p[2]), v(p[3])));
    heim.push([p[3][0], p[3][2]]);
    ballen.push(p[3][1]);
    zehe.push(Math.max(0.05 * M.k, P([sx * f[0], f[1], f[3]], 'B', i * 3 + 2)[2] - p[3][2]));
    schulter.push(p[0]);
  });
  setz(TIE.ohr[0], P(R0[23], 'O', 0), TIE.kopf); setz(TIE.ohr[1], P(R0[24], 'O', 1), TIE.kopf);
  setz(TIE.rippen, P([0, N.rippen[0], N.rippen[1]], 'R'), TIE.brust);
  if (M.name === 'wollmammut') TIE.ruessel.forEach((b, i) => setz(b, P(tieZug3(an.ruessel, i / 6), 'K'), i ? b - 1 : TIE.kopf));
  const sk = rig.map((r) => v(r.pos)), rel = rig.map((r, i) => (r.parent < 0 ? sk[i].clone() : sk[i].clone().sub(sk[r.parent])));
  const ru = TIE.rute.map((b) => sk[b]).concat(v(P(an.rute[an.rute.length - 1], 'S'))), hals = sk[6].clone().sub(sk[4]);
  // Sitzen: wie tief die Hüfte sinkt, wie flach der Hinterfuß liegt und wie weit er nach vorn rückt (die Ferse unter der Hüfte)
  const bh = m[2], bl = ballen[2] / M.k, fl = Math.hypot(bh.fuss.y, bh.fuss.z) / M.k, fe = Math.asin(bwKlemm((0.05 - bl) / fl, -0.4, 0.4));
  const sitz = { tief: bh.H.y / M.k - (F.sitzH || 0.25) - 0.02, heb: fe - Math.atan2(bh.fuss.y, -bh.fuss.z), vor: (bh.H.z - heim[2][1]) / M.k + 0.075 + fl * Math.cos(fe) + (F.sitzF || 0) };
  M.tie = {
    k: M.k, F, sitz, name: M.name, huf: !!N.huf, rig, sk, rel, m, heim, ballen, zehe, rute: ru, ruteL: ru.slice(1).map((p, i) => p.distanceTo(ru[i])), ruteR: ru.slice(1).map((p, i) => p.clone().sub(ru[i]).normalize()),
    lang: sk[TIE.bein[0][0]].z - sk[1].z, halsL: hals.length(), nase: P(an.nase || an.zunge, 'K')[2], spreiz: sk[TIE.blatt[0]].distanceTo(sk[TIE.bein[0][0]]), hoch: N.hoch * M.k
  };
  return M.tie;
}
// Gewichte der Vorlage auf das neue Skelett: der Rumpf geht weich von Becken über Lende zur Brust, der Brustkorb atmet
// (rippen), über der Schulter hängt die Haut am Schulterblatt, Hals und Rute verteilen sich auf ihre Glieder
function tieHaengen3(M, r) {
  const n = r.pos.length / 3, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), N = TIE_NETZ3[M.name], g = BLENDER3[M.name].x.gelenke, an = M.an, R0 = M.R, [a, b] = M.halsA;
  const dy = b[1] - a[1], dz = b[2] - a[2], hl = dy * dy + dz * dz, zl = N.wirbel[1][1], zb = N.wirbel[2][1], G = new Map(), dazu = (q, w) => { if (w > 0.003) G.set(q, (G.get(q) || 0) + w); };
  const ys = R0[3][1], zs = (R0[3][2] + N.blatt[2]) / 2, rx = N.blatt[0];
  // Kniekehle, Wade und Ferse hängen in den Vorlagen zum Teil an der Hüfte: unterhalb der Leiste gehören sie zum Lauf
  const BL = M.beine[2], bS = BL.S, bE = BL.E, bC = BL.C, l1 = Math.hypot(bS[1] - bE[1], bS[2] - bE[2]), l2 = Math.hypot(bC[1] - bE[1], bC[2] - bE[2]);
  let ky = (bC[1] - bE[1]) / l2 - (bS[1] - bE[1]) / l1, kz = (bC[2] - bE[2]) / l2 - (bS[2] - bE[2]) / l1;
  const kl = Math.hypot(ky, kz); ky /= kl; kz /= kl;
  const zurAchse = (x, y, z, A, C) => { const dx = C[0] - A[0], ey = C[1] - A[1], ez = C[2] - A[2], t = bwKlemm(((x - A[0]) * dx + (y - A[1]) * ey + (z - A[2]) * ez) / (dx * dx + ey * ey + ez * ez), 0, 1); return Math.hypot(x - A[0] - dx * t, y - A[1] - ey * t, z - A[2] - ez * t); };
  for (let i = 0; i < n; i++) {
    const x = r.pos[i * 3], y = r.pos[i * 3 + 1], z = r.pos[i * 3 + 2], se = x < 0 ? 1 : 0;
    G.clear();
    let lauf = 0;
    const tief = y < 0.62 * Math.min(M.beine[0].E[1], bE[1]);
    if (tief) for (let c = 0; c < 4; c++) if (BQO_BEIN3[r.bi[i * 4 + c]] != null) lauf += r.bw[i * 4 + c] / 255;
    const rumpf = (w) => {
      const tl = hautStufe3(zl - 0.11, zl + 0.1, z), tb = hautStufe3(zb - 0.11, zb + 0.12, z) * tl;
      dazu(TIE.becken, w * (1 - tl)); dazu(TIE.lende, w * (tl - tb));
      const bl = 0.85 * hautStufe3(rx * 0.35, rx * 0.95, Math.abs(x)) * Math.exp(-(((z - zs) / 0.12) ** 2)) * hautStufe3(ys - 0.09, ys + 0.02, y), ri = 0.8 * (1 - bl) * hautStufe3(0.02, 0.09, Math.abs(x) + Math.max(0, N.rippen[0] - y) * 0.5) * Math.exp(-(((z - N.rippen[1]) / 0.17) ** 2));
      dazu(TIE.blatt[se], w * tb * bl); dazu(TIE.rippen, w * tb * ri); dazu(TIE.brust, w * tb * (1 - bl - ri));
    };
    for (let c = 0; c < 4; c++) {
      const w = r.bw[i * 4 + c] / 255, q = r.bi[i * 4 + c];
      if (!w) continue;
      const t = M.teile[q], be = BQO_BEIN3[q];
      if (be != null) {
        const L = Math.floor(be / 3), s = be % 3, K = TIE.bein[L], vorn = L < 2;
        if (s < 2) dazu(K[s], w);
        else {
          const f = N.huf ? hautStufe3(g[vorn ? 'fesselV' : 'fesselH'][1] + 0.012, g[vorn ? 'fesselV' : 'fesselH'][1] - 0.016, y) : hautStufe3((vorn ? an.pfoteV : an.pfoteH)[2] - 0.016, (vorn ? an.pfoteV : an.pfoteH)[2] + 0.02, z);
          dazu(K[2], w * (1 - f)); dazu(K[3], w * f);
        }
      } else if (t === 'O') dazu(TIE.ohr[q === 24 ? 1 : 0], w);
      else if (t === 'J') dazu(TIE.kiefer, w);
      else if (t === 'K') dazu(TIE.kopf, w);
      else if (t === 'N') {
        const u = ((y - a[1]) * dy + (z - a[2]) * dz) / hl, w2 = hautStufe3(0.2, 0.75, u), ba = 0.6 * hautStufe3(0.16, -0.24, u);
        dazu(TIE.brust, w * ba); dazu(TIE.hals[0], w * (1 - ba) * (1 - w2)); dazu(TIE.hals[1], w * (1 - ba) * w2);
      } else if (t === 'S' && M.ruteFest) rumpf(w);
      else if (t === 'S' || t === 'U') {
        const L = t === 'S' ? an.rute : an.ruessel, K = t === 'S' ? TIE.rute : TIE.ruessel, m = K.length, u = tieLaengs3(L, x, y, z) * m;
        // zwischen den Gelenken j und j + 1 trägt Glied j, um jedes Gelenk herum gehen sie ineinander über
        const j = Math.max(0, Math.min(m - 1, Math.round(u))), o = hautStufe3(j - 0.5, j + 0.5, u);
        if (j > 0) { dazu(K[j - 1], w * (1 - o)); dazu(K[j], w * o); } else dazu(K[0], w);
      } else {
        const ax = Math.abs(x);
        let f = 0;
        if (tief && lauf > 0.3) continue; // ganz unten am Lauf hängt nichts am Rumpf
        if (y < bE[1] + 0.1 && z < bE[2] + 0.06 && ax > 0.03) f = hautStufe3(bE[1] + 0.1, bE[1] - 0.02, y) * hautStufe3(0.03, 0.07, ax) * hautStufe3(0.15, 0.1, Math.min(zurAchse(ax, y, z, bS, bE), zurAchse(ax, y, z, bE, bC)));
        if (f > 0) { const K = TIE.bein[2 + se], un = hautStufe3(-0.03, 0.05, (y - bE[1]) * ky + (z - bE[2]) * kz); dazu(K[0], w * f * (1 - un)); dazu(K[1], w * f * un); }
        rumpf(w * (1 - f));
      }
    }
    const L = [...G].sort((p, q) => q[1] - p[1]).slice(0, 4), s = L.reduce((p, e) => p + e[1], 0) || 1;
    for (let c = 0; c < 4; c++) { si[i * 4 + c] = L[c] ? L[c][0] : 0; sw[i * 4 + c] = L[c] ? L[c][1] / s : 0; }
  }
  return { si, sw };
}

// --- Bauarten -----------------------------------------------------------------------------------------------------
// o: Regler von bqoMass3 (js/bosse3d-tiere.js); dazu für die Bewegung: schritt (Schrittlänge), trab, jagd, galopp (ab
// welchem Tempo in Vorlagenlängen je Sekunde), wirbel (wie weit sich der Rücken im Galopp beugt), steil (Schultern höher
// als die Hüfte)
const TIE_RELW3 = [
  [0.8, 0.17, 0.62, 0.3, 0.055, 0.009], [0.58, 0.28, 0.5, 0.21, 0.05, 0.008], [0.74, 0.08, 0.52, 0.14, 0.03, -0.007], [0.42, 0.24, 0.3, 0.245, 0.032, 0.005],
  [0.72, -0.3, 0.56, -0.24, 0.075, 0.01], [0.52, -0.2, 0.44, -0.24, 0.035, 0.006], [0.74, -0.18, 0.54, -0.14, 0.032, -0.008], [0.4, -0.31, 0.28, -0.345, 0.02, -0.005]
];
const tieRippen3 = (n, h) => Array.from({ length: n }, (_, i) => [0.74 - i * 0.004, 0.05 - i * 0.052, 0.6 + i * 0.012, 0.01 - i * 0.05, 0.013, h]);
const TIE_FORM3 = {
  wolf: {
    netz: 'wolf', wirbel: 0.2, o: {
      k: 1.76, leib: [[-0.5, 1.04, 1], [-0.2, 0.99, 0.96], [0.05, 1.06, 1.02], [0.26, 1.12, 1.03], [0.42, 1.06, 1]], buckel: [0.2, 0.18, 0.012], hals: [1.08, 1.04], kopf: 1.05, ohr: 1, ohrSpitz: 0.6, schnauze: 1,
      rute: 1.3, beinV: [1.04, 1.1, 1.06, 1.14], beinH: [1.05, 1.07, 1.06, 1.12], relief: TIE_RELW3
    }
  },
  // Straßenhund: schmal, Rippen sichtbar, Schlappohren, dünne Rute
  hund: {
    netz: 'wolf', wirbel: 0.18, o: {
      k: 1.76, leib: [[-0.5, 0.94, 0.95], [-0.2, 0.86, 0.88], [0.05, 0.98, 0.99], [0.26, 1, 1.01], [0.42, 0.94, 0.98]], hals: [0.9, 0.94], kopf: 1.03, ohr: 1.24, ohrSpitz: 0.42, schnauze: 0.92,
      rute: 0.62, beinV: [0.96, 1.02, 1.04, 1.12], beinH: [0.97, 1, 1.02, 1.1], relief: TIE_RELW3.concat(tieRippen3(4, -0.004))
    }
  },
  // Leitwolf: mächtiger als der Wolf, dichte Mähne
  leitwolf: {
    netz: 'wolf', wirbel: 0.2, o: {
      k: 1.76, leib: [[-0.5, 1.08, 1.01], [-0.2, 1.03, 0.97], [0.05, 1.14, 1.04], [0.26, 1.22, 1.06], [0.42, 1.14, 1]], buckel: [0.2, 0.18, 0.026], hals: [1.16, 1.08], kopf: 1.08, ohr: 1, ohrSpitz: 0.7, schnauze: 0.98,
      rute: 1.38, beinV: [1.14, 1.2, 1.12, 1.24], beinH: [1.12, 1.14, 1.1, 1.2], stand: 0.006, relief: TIE_RELW3
    }
  },
  // Höllenhund: hager und sehnig, spitze Ohren, dünne Rute
  hoelle: {
    netz: 'wolf', wirbel: 0.22, o: {
      k: 1.76, leib: [[-0.5, 1, 0.98], [-0.2, 0.88, 0.9], [0.05, 1.06, 1.02], [0.26, 1.18, 1.05], [0.42, 1.08, 1]], buckel: [0.2, 0.18, 0.024], hals: [1.06, 1.04], kopf: 1.1, ohr: 1.16, ohrSpitz: 1, schnauze: 0.98,
      rute: 0.8, beinV: [1.12, 1.16, 1.04, 1.24], beinH: [1.1, 1.06, 1.02, 1.2], stand: 0.004, relief: TIE_RELW3.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5] * 1.5]).concat(tieRippen3(5, -0.006))
    }
  },
  warg: {
    netz: 'wolf', wirbel: 0.17, jagd: 1.6, o: {
      k: 1.72, leib: [[-0.5, 1.12, 1.02], [-0.2, 1.08, 0.98], [0.05, 1.22, 1.06], [0.26, 1.34, 1.08], [0.42, 1.24, 1]], buckel: [0.2, 0.2, 0.05], hals: [1.24, 1.13], kopf: 1.16, ohr: 0.98, ohrSpitz: 0.8, schnauze: 0.95,
      rute: 1.3, beinV: [1.28, 1.34, 1.2, 1.36], beinH: [1.2, 1.22, 1.16, 1.32], stand: 0.014, relief: TIE_RELW3.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5] * 1.4])
    }
  },
  fuchs: {
    netz: 'wolf', wirbel: 0.22, o: {
      k: 1.8, leib: [[-0.5, 0.94, 0.94], [-0.2, 0.9, 0.9], [0.05, 0.94, 0.95], [0.26, 0.96, 0.97], [0.42, 0.94, 0.96]], hals: [0.98, 0.98], kopf: 1.06, ohr: 1.34, ohrSpitz: 0.8, schnauze: 1.06,
      rute: 1.85, beinV: [0.92, 0.9, 0.9, 0.98], beinH: [0.94, 0.92, 0.9, 0.98], relief: TIE_RELW3.map((e) => [e[0], e[1], e[2], e[3], e[4], e[5] * 0.5])
    }
  },
  schakal: {
    netz: 'wolf', wirbel: 0.2, o: {
      k: 1.78, leib: [[-0.5, 0.96, 0.96], [-0.2, 0.88, 0.9], [0.05, 0.97, 0.98], [0.26, 1, 1], [0.42, 0.95, 0.98]], hals: [0.96, 0.96], kopf: 1.02, ohr: 1.32, ohrSpitz: 0.9, schnauze: 1.03,
      rute: 1.12, beinV: [0.96, 0.96, 0.95, 1.02], beinH: [0.97, 0.97, 0.95, 1.02], relief: TIE_RELW3
    }
  },
  // Hyäne: hohe Schultern, abfallender Rücken, schwerer Hals, runde Ohren
  hyaene: {
    netz: 'wolf', wirbel: 0.14, steil: 0.045, o: {
      k: 1.76, leib: [[-0.5, 1.02, 0.93], [-0.2, 1.04, 0.96], [0.05, 1.1, 1.03], [0.26, 1.18, 1.06], [0.42, 1.14, 1.02]], buckel: [0.22, 0.2, 0.05], hals: [1.24, 1.16], kopf: 1.14, ohr: 0.86, ohrSpitz: 0, schnauze: 0.82,
      rute: 0.78, beinV: [1.1, 1.12, 1.08, 1.14], beinH: [1.04, 1, 1, 1.06], relief: TIE_RELW3
    }
  }
};
const TIE_FORMEN = new Map();
// Netz der Vorlage; mit eigener Rutenlinie (M.ruteNeu: Stummel oder lange, geschwungene Rute) wird der Schwanz darauf umgelegt
function tieRoh3(M, name) {
  let r = blRoh3(BLENDER3[name]);
  const N = M.ruteNeu;
  if (name.endsWith('schatten')) {
    // im groben Schattennetz hängen die Ecken der Rute zum Teil an der Hüfte: zurück an den Schwanzknochen
    const L = M.ruteAlt || M.an.rute, bi = Uint8Array.from(r.bi), bw = Uint8Array.from(r.bw), P = r.pos, wz = L[0][2];
    for (let i = 0; i < P.length / 3; i++) {
      if (P[i * 3 + 2] > wz - 0.03 || M.teile[bi[i * 4]] === 'S') continue;
      const u = tieLaengs3(L, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), a = tieZug3(L, u);
      if (u > 0.1 && Math.hypot(P[i * 3] - a[0], P[i * 3 + 1] - a[1], P[i * 3 + 2] - a[2]) < 0.09) { bi[i * 4] = u > 0.6 ? 22 : u > 0.3 ? 21 : 7; bw[i * 4] = 255; bw[i * 4 + 1] = bw[i * 4 + 2] = bw[i * 4 + 3] = 0; }
    }
    r = Object.assign({}, r, { bi, bw });
  } else if (M.hufZu) {
    // die Hufe der Hirsche liegen lose unter dem Lauf: ihre Oberseite ein Stück in den Lauf hineinziehen
    const [oben, hoch] = M.hufZu, P = Float32Array.from(r.pos), m = [0, 1, 2, 3].map(() => [0, 0, 0]), li = (i) => (P[i * 3] < 0 ? 1 : 0) + (P[i * 3 + 2] < 0 ? 2 : 0);
    for (let i = 0; i < P.length / 3; i++) if (P[i * 3 + 1] > oben && P[i * 3 + 1] < oben + 0.032) { const q = m[li(i)]; q[0] += P[i * 3]; q[1] += P[i * 3 + 2]; q[2]++; }
    for (let i = 0; i < P.length / 3; i++) {
      const y = P[i * 3 + 1], q = m[li(i)], h = y < oben ? hautStufe3(oben * 0.5, oben * 0.86, y) : 0;
      if (!h || !q[2]) continue;
      P[i * 3] += (q[0] / q[2] - P[i * 3]) * 0.3 * h; P[i * 3 + 1] += hoch * h; P[i * 3 + 2] += (q[1] / q[2] - P[i * 3 + 2]) * 0.45 * h;
    }
    r = Object.assign({}, r, { pos: P });
  }
  if (!N) return r;
  const pos = Float32Array.from(r.pos), L = M.ruteAlt, ri = (Z, u) => { const a = tieZug3(Z, Math.max(0, u - 0.07)), b = tieZug3(Z, Math.min(1, u + 0.07)); return Math.atan2(b[2] - a[2], b[1] - a[1]); };
  for (let i = 0; i < pos.length / 3; i++) {
    let w = 0;
    for (let c = 0; c < 4; c++) if (M.teile[r.bi[i * 4 + c]] === 'S') w += r.bw[i * 4 + c] / 255;
    if (w < 0.01) continue;
    const u = tieLaengs3(L, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), a = tieZug3(L, u), b = tieZug3(N, u), q = Math.min(1, w * 1.3), d = 1 - M.ruteD * u, dr = ri(N, u) - ri(L, u), y = (pos[i * 3 + 1] - a[1]) * d, z = (pos[i * 3 + 2] - a[2]) * d;
    const X = [a[0] + (pos[i * 3] - a[0]) * d, b[1] + y * Math.cos(dr) - z * Math.sin(dr), b[2] + y * Math.sin(dr) + z * Math.cos(dr)];
    for (let c = 0; c < 3; c++) pos[i * 3 + c] += (X[c] - pos[i * 3 + c]) * q;
  }
  return Object.assign({}, r, { pos });
}
// Bauart fertig umgeformt (nur einmal gerechnet): M.haut = Netz mit Lage, Normalen und Gewichten, M.griff = Griff auf die Haut
function* tieForm3(name) {
  let M = TIE_FORMEN.get(name);
  if (M) return M;
  const F = TIE_FORM3[name], d = BLENDER3[F.netz], ton = new Float32Array(d.n);
  M = bqoMass3(F.netz, F.o);
  if (F.stummel || F.ruteZug) {
    const L = (M.ruteAlt = M.an.rute);
    M.ruteNeu = F.stummel ? [0, 1 / 3, 2 / 3, 1].map((t) => tieZug3(L, t * F.stummel)) : new THREE.CatmullRomCurve3(F.ruteZug.map(([y, z]) => new THREE.Vector3(0, y, z)), false, 'centripetal').getPoints(14).map((p) => [0, p.y, p.z]);
    M.ruteD = F.stummel ? 0.35 : F.ruteD || 0;
    M.an = Object.assign({}, M.an, { rute: M.ruteNeu });
  }
  M.hufZu = F.hufZu;
  // Hirsch und Bock: der Schwanz ist im Netz nur ein Buckel – die Haut bleibt fest, ein eigener kleiner Wedel hängt an den Schwanzknochen
  if (F.wedel) M.an = Object.assign({}, M.an, { rute: F.wedel.map(([y, z]) => [0, y, z]) });
  M.ruteFest = !!F.wedel;
  const r = tieRoh3(M, F.netz);
  tieGeruest3(M, F);
  yield;
  const pos = bqoForm3(M, r, ton);
  yield;
  const { si, sw } = tieHaengen3(M, r);
  yield;
  const nor = bqoGeo3(pos, r.idx).attributes.normal.array;
  M.haut = { d, r, ton, pos, nor, si, sw, idx: r.idx };
  M.griff = bqoGriff3(M, d, r, pos, nor, si, sw, r.idx);
  M.fell = {};
  TIE_FORMEN.set(name, M);
  yield;
  return M;
}

// --- Fell ---------------------------------------------------------------------------------------------------------
// Strich des Fells an einer Ecke (Maß der Vorlage): am Rumpf nach hinten und an den Seiten nach unten, am Hals zur
// Schulter, an der Kehle und Brust nach unten, an den Läufen abwärts, an der Rute entlang, an den Backen nach hinten außen
function tieStrich3(M, i, out) {
  const t = M.griff.teil[i], T = M.haut.r.pos, N = M.haut.nor, x = T[i * 3], y = T[i * 3 + 1], z = T[i * 3 + 2], nx = N[i * 3], ny = N[i * 3 + 1], nz = N[i * 3 + 2], sx = x < 0 ? -1 : 1;
  if (t === 'N') { const [a, b] = M.halsA; out.set(0, a[1] - b[1], a[2] - b[2]).normalize(); out.y -= 0.45 * Math.abs(nx) + 0.8 * Math.max(0, -ny); }
  else if (t === 'K' || t === 'J') out.set(sx * 0.28 * Math.abs(nx), -0.12 - 0.42 * Math.abs(nx) - 0.5 * Math.max(0, -ny), -1);
  else if (t === 'O') { const [a, b] = M.an.ohr; out.set((b[0] - a[0]) * sx, b[1] - a[1], b[2] - a[2]); }
  else if (t === 'S') { const u = tieLaengs3(M.an.rute, x, y, z), a = tieZug3(M.an.rute, Math.max(0, u - 0.12)), b = tieZug3(M.an.rute, Math.min(1, u + 0.12)); out.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); }
  else if (t === 'R') { out.set(0, -0.1 - 0.5 * Math.abs(nx), -1); if (nz > 0.45) out.set(0, -1, 0.1); if (ny < -0.5) out.set(0, 0, -1); }
  else if (t === 'A' || t === 'H') out.set(0, -1, -0.42);
  else out.set(0, -1, -0.12);
  return out.normalize();
}
// Büschel einer Bauart: Lage, Gewichte und Normalen, für alle Arten derselben Bauart gleich. lagen: [{ lang(teil, x, y, z,
// nx, ny, nz) → Länge (Maß der Vorlage, 0 = keine), dicht (Abstand), breit (halbe Breite), heb (0 anliegend … 1 abstehend),
// strich (eigene Richtung), quer (0 flach auf der Haut … 1 hochkant, für Kämme),
// eng (kein Büschel ragt über den Rand der Haut hinaus: lieber kürzer oder keins), start, nah: nur im vollen Modell }]. Nah hat jedes Büschel drei Spitzen, fern eine
const TIE_NAHI3 = [0, 1, 3, 0, 3, 2, 2, 5, 4, 2, 3, 7, 2, 7, 5, 5, 7, 6, 7, 3, 8], TIE_FERNI3 = [0, 1, 3, 0, 3, 2, 2, 3, 4];
const _tieD = new THREE.Vector3(), _tieN = new THREE.Vector3(), _tieQ = new THREE.Vector3(), _tieP = new THREE.Vector3();
const tieGlied3 = (t) => ('Aap'.includes(t) ? 1 : 'Hhf'.includes(t) ? 2 : 0);
function* tieBueschel3(M, lagen) {
  const fern = GEO3_LOD < 1, { pos, nor, si, sw, idx, r } = M.haut, T = r.pos, K = M.griff, mk = M.k, n = M.haut.d.n;
  const E = { pos: [], nor: [], si: [], sw: [], idx: [], q: [], art: [], z: [], lage: [], zahl: 0 }, La = new Float32Array(n), G = [0, 0, 0, 0];
  let takt = 0;
  for (let li = 0; li < lagen.length; li++) {
    const o = lagen[li];
    if (o.nah && fern) continue;
    const ab = o.dicht * mk * (fern ? o.fernD || 1.36 : 1), st = (o.start || li * 17 + 3) * 1000, gi = greGitter3(ab), D = [], F = [];
    for (const i of K.ecken) La[i] = o.lang(K.teil[i], T[i * 3], T[i * 3 + 1], T[i * 3 + 2], nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]);
    let ganz = 0;
    for (let t = 0; t < idx.length; t += 3) if (La[idx[t]] + La[idx[t + 1]] + La[idx[t + 2]] > 0) { ganz += K.flaeche[t / 3]; D.push(t); F.push(ganz); }
    if (!D.length) continue;
    const nr = Math.min(6000, Math.round((ganz / (ab * ab)) * 5)), z0 = bkoZufall3(st + 1);
    for (let j = 0; j < nr; j++) {
      const f = ((j * 0.618034 + z0) % 1) * ganz;
      let lo = 0, hi = F.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (F[m] < f) lo = m + 1; else hi = m; }
      const a = idx[D[lo]], b = idx[D[lo] + 1], c = idx[D[lo] + 2];
      let u = bkoZufall3(st + j * 2 + 5), v = bkoZufall3(st + j * 2 + 6);
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const w = 1 - u - v, L0 = (La[a] * w + La[b] * u + La[c] * v) * mk;
      if (L0 < 0.02 * mk) continue;
      const mi = (q, e) => q[a * 3 + e] * w + q[b * 3 + e] * u + q[c * 3 + e] * v, p = [mi(pos, 0), mi(pos, 1), mi(pos, 2)];
      if (!gi.frei(p, ab)) continue;
      gi.dazu(p);
      if ((++takt & 63) === 0) yield;
      const i = w > u ? (w > v ? a : c) : u > v ? b : c, z = (q) => bkoZufall3(st + j * 7 + q);
      _tieN.set(mi(nor, 0), mi(nor, 1), mi(nor, 2)).normalize();
      if (o.strich) o.strich(K.teil[i], T[i * 3], T[i * 3 + 1], T[i * 3 + 2], _tieD, M); else tieStrich3(M, i, _tieD);
      _tieD.x += (z(1) - 0.5) * 0.34; _tieD.y += (z(2) - 0.5) * 0.3; _tieD.z += (z(3) - 0.5) * 0.3;
      _tieD.addScaledVector(_tieN, -_tieD.dot(_tieN)).normalize();
      _tieQ.crossVectors(_tieN, _tieD).normalize();
      let L = L0 * (0.78 + 0.44 * z(4)), lose = 0;
      const W = o.breit * mk * (fern ? o.fernB || 1.5 : 1) * (0.8 + 0.4 * z(5)), heb = o.heb == null ? 0.12 : o.heb, base = E.pos.length / 3, i0 = E.idx.length;
      const qw = o.quer ? (z(10) < 0.5 ? -1 : 1) * o.quer * (0.9 + 0.65 * z(11)) : 0, qc = Math.cos(qw), qs = Math.sin(qw);
      const rumpf = 'RNK'.includes(K.teil[i]), bein = tieGlied3(K.teil[i]);
      // Ecke des Büschels: t entlang, s quer (in halben Breiten), h Höhe über der Haut, art = Helligkeit
      const setz = (t, s, h, art) => {
        _tieP.set(p[0], p[1], p[2]).addScaledVector(_tieD, t * L).addScaledVector(_tieQ, s * W * qc);
        h += s * W * qs;
        let q = t > 0.1 ? K.naechste(_tieP.x, _tieP.y, _tieP.z) : i, nq = q;
        if (q < 0) q = nq = i;
        const hh = (_tieP.x - pos[q * 3]) * nor[q * 3] + (_tieP.y - pos[q * 3 + 1]) * nor[q * 3 + 1] + (_tieP.z - pos[q * 3 + 2]) * nor[q * 3 + 2], g = h - hh;
        const gut = Math.abs(g) < 0.55 * L + 0.02 && (K.teil[q] === 'S') === (K.teil[i] === 'S') && nor[q * 3] * _tieN.x + nor[q * 3 + 1] * _tieN.y + nor[q * 3 + 2] * _tieN.z > 0.2;
        if (gut) _tieP.set(_tieP.x + nor[q * 3] * g, _tieP.y + nor[q * 3 + 1] * g, _tieP.z + nor[q * 3 + 2] * g); else { _tieP.addScaledVector(_tieN, h); nq = i; }
        if (o.eng && t > 0.4) { const a = pos[q * 3] - _tieP.x, b = pos[q * 3 + 1] - _tieP.y, d = pos[q * 3 + 2] - _tieP.z; if (!gut || a * a + b * b + d * d > (0.05 * mk + h) ** 2) lose = 1; }
        E.pos.push(_tieP.x, _tieP.y, _tieP.z);
        // beleuchtet wie die Haut darunter, zur Spitze hin leicht gekippt
        const kn = t > 0.5 ? 0.35 * heb : 0;
        _tieP.set(nor[nq * 3] * 0.7 + _tieN.x * 0.3 - _tieD.x * kn, nor[nq * 3 + 1] * 0.7 + _tieN.y * 0.3 - _tieD.y * kn, nor[nq * 3 + 2] * 0.7 + _tieN.z * 0.3 - _tieD.z * kn).normalize();
        E.nor.push(_tieP.x, _tieP.y, _tieP.z);
        // jede Ecke folgt der Haut darunter (am Rumpf, an der Rute, am selben Lauf), sonst hängt sie an der Wurzel
        const tn = K.teil[nq], gq = (bein ? tieGlied3(tn) === bein && pos[nq * 3] * pos[i * 3] > 0 : tn !== 'O' && (tn === K.teil[i] || (rumpf && 'RNK'.includes(tn)))) ? nq : i;
        for (let e = 0; e < 4; e++) { E.si.push(si[gq * 4 + e]); E.sw.push(sw[gq * 4 + e]); }
        E.q.push(gut ? q : i); E.art.push(art); E.z.push(z(6)); E.lage.push(li);
      };
      for (let v = 0; v < 3; v++, L *= 0.6) {
        lose = 0;
        const h1 = 0.0045 * mk + 0.3 * heb * L, h2 = 0.005 * mk + 0.58 * heb * L, h3 = 0.003 * mk + heb * L;
        setz(0, 0.55, -0.004 * mk, 0); setz(0, -0.55, -0.004 * mk, 0);
        if (fern) { setz(0.45, 1, h1, 1); setz(0.45, -1, h1, 1); setz(1, (z(7) - 0.5) * 0.7, h3, 3); for (const e of TIE_FERNI3) E.idx.push(base + e); }
        else {
          setz(0.42, 1, h1, 1); setz(0.42, -1, h1, 1);
          setz(0.76 + 0.18 * z(7), 0.95, h3 * 0.85, 3); setz(0.62, 0.36, h2, 2); setz(1, (z(8) - 0.5) * 0.4, h3, 3); setz(0.62, -0.36, h2, 2); setz(0.76 + 0.18 * z(9), -0.95, h3 * 0.85, 3);
          for (const e of TIE_NAHI3) E.idx.push(base + e);
        }
        if (!lose) break;
        // ragt über den Rand hinaus: kürzer versuchen, sonst weglassen
        E.pos.length = E.nor.length = base * 3; E.si.length = E.sw.length = base * 4; E.q.length = E.art.length = E.z.length = E.lage.length = base; E.idx.length = i0;
      }
      if (lose) continue;
      E.zahl++;
    }
    yield;
  }
  return {
    pos: new Float32Array(E.pos), nor: new Float32Array(E.nor), si: new Uint8Array(E.si), sw: new Float32Array(E.sw), idx: new (E.pos.length / 3 > 65535 ? Uint32Array : Uint16Array)(E.idx),
    q: E.q, art: E.art, z: E.z, lage: E.lage, zahl: E.zahl
  };
}
// Farben der Büschel: die Farbe der Haut darunter, an der Wurzel dunkel, zur Spitze heller; o je Lage: { col, hell, k }
const TIE_ART3 = [0.94, 0.98, 0.9, 1.12];
function tieFell3(A, key, M, E, f, o) {
  if (!E.zahl) return;
  A(geo3('tie:fell:' + key + ':' + GEO3_LOD, () => {
    const n = E.q.length, col = new Float32Array(n * 3), haut = new Uint8Array(n * 4), gl = new Uint8Array(n), c = new THREE.Color(), hell = new THREE.Color(o.hell), LC = o.lagen || {}, FC = {}, ru = GEO3_LOD < 1 ? 0.55 + 0.45 * (o.ruhig || 0) : o.ruhig || 0;
    for (const k in LC) FC[k] = { col: LC[k].col && new THREE.Color(LC[k].col), hell: LC[k].hell && new THREE.Color(LC[k].hell), k: LC[k].k == null ? 0.8 : LC[k].k, wurzel: LC[k].wurzel };
    for (let i = 0; i < n; i++) {
      const q = E.q[i], art = E.art[i], z = E.z[i], L = FC[E.lage[i]];
      c.setRGB(f.col[q * 3], f.col[q * 3 + 1], f.col[q * 3 + 2]);
      if (L && L.col) c.lerp(L.col, L.k);
      // helle und einzelne dunkle Haarspitzen gemischt
      if (art === 3 && z > 0.3) c.lerp((L && L.hell) || hell, 0.5 * z * (1 - 0.4 * ru));
      const ka = art === 0 && L && L.wurzel ? L.wurzel : TIE_ART3[art], k = (ka + (1 - ka) * 0.6 * ru) * (0.88 + 0.22 * z + 0.05 * ru) * (art === 3 && z < 0.3 ? 0.68 + 0.24 * ru : 1);
      col[i * 3] = Math.min(1, c.r * k); col[i * 3 + 1] = Math.min(1, c.g * k); col[i * 3 + 2] = Math.min(1, c.b * k);
      haut[i * 4] = art ? 110 : 60; haut[i * 4 + 3] = 255;
      gl[i] = 14;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(E.pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(E.nor, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(E.si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(E.sw, 4));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('haut', new THREE.BufferAttribute(haut, 4, true));
    g.setAttribute('shine', new THREE.BufferAttribute(gl, 1, true));
    g.setIndex(new THREE.BufferAttribute(E.idx, 1));
    return g;
  }), null, { mat: 'face', ao: 0, noShadow: true });
}
// Lagen der Hundeartigen. o: maehne (Länge am Hals), kamm (Länge des Rückenkamms), backen, kurz (Rumpf), rute, hosen, bauch
function tieWolfLagen3(o) {
  const L = []; // immer alle Lagen in fester Reihenfolge (die Farben hängen an der Nummer), Länge 0 lässt eine Lage leer
  // 0 Rumpf: kurzes, anliegendes Fell
  L.push({ dicht: 0.066, breit: 0.021, heb: 0.09, eng: 1, lang: (t, x, y, z, nx, ny) => ((t === 'R' || (t === 'A' && y > 0.5) || (t === 'H' && y > 0.5)) && ny > -0.7 ? 0.085 * o.kurz : 0) });
  // 1 Hals, Nacken und Brust: Halskrause
  L.push({
    dicht: 0.046, breit: 0.02, heb: 0.24, lang: (t, x, y, z, nx, ny, nz) => {
      if (!(t === 'N' || (t === 'R' && z > 0.12) || (t === 'A' && y > 0.6) || (t === 'K' && z < 0.52))) return 0;
      return 0.16 * o.maehne * hautStufe3(0.08, 0.28, z) * hautStufe3(0.66, 0.5, z) * (0.7 + 0.45 * Math.max(0, nz) + 0.25 * Math.max(0, -ny));
    }
  });
  // 2 Kamm vom Nacken zur Kruppe
  L.push({ dicht: 0.03, breit: 0.014, heb: 0.5, quer: 0.8, lang: (t, x, y, z, nx, ny) => ((t === 'R' || t === 'N') && Math.abs(x) < 0.036 && ny > 0.4 ? 0.12 * o.kamm * hautStufe3(-0.52, -0.2, z) : 0) });
  // 3 Backenbart
  L.push({ dicht: 0.03, breit: 0.013, heb: 0.3, eng: 1, lang: (t, x, y, z, nx) => (t === 'K' && z < 0.6 && z > 0.45 && Math.abs(nx) > 0.35 && y < 0.93 ? 0.075 * o.backen : 0) });
  // 4 Rute
  L.push({ dicht: 0.037, breit: 0.017, heb: 0.2, lang: (t, x, y, z) => (t === 'S' ? 0.105 * o.rute * hautStufe3(0.75, 0.64, y) : 0) });
  // 5 Hosen und Fahnen an den Ellbogen
  L.push({ dicht: 0.036, breit: 0.015, heb: 0.3, lang: (t, x, y, z, nx, ny, nz) => (nz > -0.3 ? 0 : t === 'H' && y > 0.42 ? 0.085 * o.hosen : (t === 'A' || t === 'a') && y > 0.32 && y < 0.54 ? 0.07 * o.hosen : 0) });
  // 6 Bauchkante
  L.push({ dicht: 0.044, breit: 0.018, heb: 0.32, nah: 1, lang: (t, x, y, z, nx, ny) => (t === 'R' && ny < -0.15 && z < 0.3 && z > -0.22 ? 0.075 * o.bauch : 0), strich: (t, x, y, z, d) => d.set(0, -0.7, -0.8) });
  return L;
}

// --- Farben und Zeichnung -----------------------------------------------------------------------------------------
const tieHell3 = (c) => { const n = parseInt(c.slice(1, 7), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
// Farben der Masken eines Hundeartigen aus den Farben der Art
function tieWolfFarben3(C) {
  const n = parseInt(C.fur.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, h = tieHell3(C.fur), grau = Math.max(r, g, b) - Math.min(r, g, b) < 20 ? (h > 0.3 ? 0.35 : 0.15) : 0, belly = C.belly || lighter(C.fur, 0.2);
  const dunkleSchnauze = C.snout && tieHell3(C.snout) < h - 0.05;
  return {
    fell: C.fur, ruecken: C.saddleFur || C.back || darker(C.fur, h > 0.6 ? 0.22 : 0.42), maehne: C.nurKamm ? mixColor(C.fur, C.mane, 0.1) : C.mane && C.ruff ? mixColor(C.mane, C.ruff, 0.35) : C.mane || C.ruff || mixColor(C.fur, belly, 0.3), bauch: belly,
    schnauze: dunkleSchnauze ? C.snout : mixColor(darker(C.fur, 0.08), '#a07a4a', grau * 0.8), hell: C.snout || lighter(belly, 0.2), dunkel: C.socks || mixColor(mixColor(C.fur, belly, 0.35), '#b08a5a', grau),
    ohr: C.earBack || mixColor(darker(C.fur, 0.25), '#a0703a', grau), spitze: C.tailTip || darker(C.fur, 0.5), maul: '#6a2420', schwarz: '#15100e'
  };
}
// Rundliche Flecken: Zellen mit zufälliger Mitte, 1 im Fleck … 0 daneben (Maß der Vorlage)
function tieFleck3(x, y, z, gr, r, saat = 0) {
  let best = 9;
  const a = Math.floor(z / gr), b = Math.floor(y / gr), s = x < 0 ? 31 : 0;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
    const k = (a + i) * 57 + (b + j) * 131 + s + saat, q = 0.7 + 0.6 * bkoZufall3(k + 9);
    if (bkoZufall3(k + 3) < 0.16) continue;
    const d = Math.hypot(z - (a + i + 0.2 + 0.6 * bkoZufall3(k)) * gr, (y - (b + j + 0.2 + 0.6 * bkoZufall3(k + 5)) * gr) * 1.15) / (r * q);
    if (d < best) best = d;
  }
  return hautStufe3(1.25, 0.7, best);
}

// --- Zusammenbau --------------------------------------------------------------------------------------------------
// Krallen: kleine Hörnchen an den Zehen; Hufe stecken schon im Netz
function tieKrallen3(A, M, C, zehen, l) {
  if (GEO3_LOD < 1) return;
  const k = M.k;
  for (let i = 0; i < 4; i++) {
    const B = M.beine[i], sx = B.L.sx, F = B.L.front ? M.an.pfoteV : M.an.pfoteH, Z = B.L.front ? M.an.zehenV : M.an.zehenH, L = Z ? Z.map((q) => [sx * q[0], q[2] - 0.004, (q[0] - F[0]) * sx]) : zehen.map((q) => [sx * F[0] + q[0], F[3] - 0.004 + q[1], q[0]]);
    for (const [x, z, dx] of L) {
      const p = M.punkt([x, 0.021, z], 'B', i * 3 + 2), q = dx * 5, ll = l * k * (B.L.front ? 1 : 0.8);
      A(geo3('tie:kralle:' + M.name + i + ':' + Math.round(dx * 1000) + ':' + l + M.o.k + M.o.kopf, () => tube3([[0, 0, -ll * 0.3], [q * ll * 0.3, ll * 0.1, ll * 0.45], [q * ll * 0.5, Math.max(0.006 - p[1], -ll * 0.3), ll]], ll * 0.21, ll * 0.03, 4, 4)), C.claw || '#1c1512', { p, bone: TIE.bein[i][3], mat: 'face', shine: 0.4, haut: 0, noShadow: true });
    }
  }
}
const TIE_ZEHEN3 = [[-0.031, -0.01], [-0.011, 0], [0.011, 0], [0.031, -0.01]];
// Leib mit Farben, Kiefer, Augen, Zähnen, Fell. Q: gemeinsame Angaben für die Besonderheiten der Arten (zusatz)
function* tieLeib3(b, id, C, P) {
  const M = yield* tieForm3(C.form), H = M.haut, A = adder(b, null), fern = GEO3_LOD < 1;
  const F = P.farben(C), hell = C.top || mixColor(lighter(F.ruecken || C.fur, 0.16), C.fur, 0.35), tief = C.tief || darker(C.fur, 0.5);
  const f = bqoFarben3(H.d, H.r, H.pos, H.nor, H.idx, F, { hell, tief, ton: H.ton, haut: P.haut || 1, zone: P.zone && P.zone(C, M), glut: C.glut });
  yield;
  A(bqoGeo3(H.pos, H.idx, H.si, H.sw, f, H.nor), null, { ao: 0, noShadow: true });
  if (!fern) {
    const rs = tieRoh3(M, M.vor + 'schatten'), hs = tieHaengen3(M, rs);
    A(bqoGeo3(bqoForm3(M, rs), rs.idx, hs.si, hs.sw), '#000000', { mat: 'shadow', ao: 0 });
  }
  const CT = Object.assign({
    FK: { fell: F.kiefer || F.hell, bauch: F.bauch, haut: F.haut, kinn: F.kinn, maehne: F.maehne, maul: P.zahn ? '#6e2b2a' : '#47221f', schwarz: '#15100e' }, tief, zahn: C.zahn || '#f0e6d0', auge: C.glow || C.hellAuge ? C.eye : eye3Bright(C.eye), lid: darker(C.fur, 0.72)
  }, P.auge, C.auge);
  bqoKiefer3(A, M, CT, TIE_KNR3);
  bqoAugen3(A, M, CT, TIE.kopf);
  if (P.zahn) bqoZaehne3(A, M, CT, Object.assign({}, P.zahn, C.zaehne), [TIE.kopf, TIE.kiefer]);
  else { const q = M.k * (M.o.kopf || 1), z = M.an.zunge; A(ball(10), '#8a5650', { bone: TIE.kiefer, p: M.punkt([0, z[1] - 0.004, z[2] - 0.045], 'K'), s: [0.017 * q, 0.005 * q, 0.042 * q], mat: 'face', shine: 0.5 }); }
  yield;
  const Q = { b, A, id, C, M, K: M.griff, F, f, fern, hell, tief, P };
  if (P.lagen) {
    const fk = (C.fellArt || C.form) + ':' + GEO3_LOD, L = P.lagen(C);
    if (!M.fell[fk]) M.fell[fk] = yield* tieBueschel3(M, L);
    tieFell3(A, id, M, M.fell[fk], f, { ruhig: C.ruhig == null ? P.ruhig : C.ruhig, hell: C.fellHell || lighter(C.fur, tieHell3(C.fur) > 0.6 ? 0.5 : 0.34), lagen: P.fellFarben ? P.fellFarben(C, F) : null });
    yield;
  }
  if (P.krallen) tieKrallen3(A, M, C, TIE_ZEHEN3, P.krallen);
  if (P.zusatz) P.zusatz(Q);
  if (C.zusatz) C.zusatz(Q);
  yield;
  b.hautStd = 0.5;
  b.haut3 = Object.assign({ art: 'fell', mass: 3.6, kraft: 0.42, dunkel: 0.4, glanz: 0.07, durch: true, glut: C.glow ? C.eye : undefined }, P.haut3, C.haut3);
  return { rig: M.tie.rig, tie: M.tie, height: M.tie.hoch, noFlair: true };
}
function tieBau3(b, id, C, v) {
  const g = tieLeib3(b, id, C, C.plan, v);
  let r = g.next();
  while (!r.done) r = g.next();
  return r.value;
}

// --- Hundeartige --------------------------------------------------------------------------------------------------
const TIE_HUND3 = {
  def: { melee: ['biss', 'satz', 'reissen'] }, gesten: ['schnuppern', 'lauschen', 'schnuppern', 'schuetteln', 'strecken', 'kratzen', 'gaehnen', 'sitzen'],
  farben: tieWolfFarben3, krallen: 0.026, auge: { augeK: 1.12, augeH: 0.74, grimm: 0.2 }, zahn: { n: 5, l: 0.011, tief: 0.11, breit: 0.04, hoch: 0.011, fang: 0.031 },
  lagen: (C) => tieWolfLagen3(Object.assign({ maehne: 1, kamm: 0, backen: 1, kurz: 1, rute: 1, hosen: 1, bauch: 1 }, C.fell))
};

// --- Bewegung -----------------------------------------------------------------------------------------------------
// Posenwerte (Längen im Maß der Vorlage, Winkel im Bogenmaß): ducken (Leib tiefer), vorn (Schultern tiefer), rear
// (aufrichten), vor, hoch, buckel (Rücken runden +, durchdrücken −), roll, twist (Brust gegen Becken, + nach links), seit,
// hals (+ tief), halsY, kopf (+ Nase tief), kopfY, kopfZ (schief legen), kiefer, blick (wie sehr er dem Ziel folgt), rute
// (0 Ruhelage, 1 waagerecht, darüber hoch), ruteY, ohr (− angelegt), dreh, glow, sitz, rx/rk Rüssel (heben, einrollen)
const TIE_DEF3 = { ducken: 0, vorn: 0, rear: 0, vor: 0, hoch: 0, buckel: 0, roll: 0, twist: 0, seit: 0, hals: 0, halsY: 0, kopf: 0, kopfY: 0, kopfZ: 0, kiefer: 0.02, blick: 1, rute: 0, ruteY: 0, ohr: 0, dreh: 0, glow: 0, sitz: 0, rx: 0, rk: 0 };
const TIE_SEITIG3 = { roll: 1, twist: 1, seit: 1, halsY: 1, kopfY: 1, kopfZ: 1, ruteY: 1, dreh: 1 };
// Federn der Posen je Gewichtsklasse (klein, Wolf, Bär, Mammut), Schlag-Schicht, Ort, Gewichtsverlagerung, Blick, Rute
const TIE_FT3 = [1.22, 1, 0.8, 0.6].map((q) => {
  const o = { ducken: [9, 0.82], vorn: [8.5, 0.82], rear: [8.5, 0.8], vor: [9, 0.84], hoch: [15, 0.9], buckel: [8.5, 0.8], roll: [8, 0.7], twist: [7.5, 0.72], seit: [6, 0.9], hals: [7.5, 0.8], halsY: [7, 0.8], kopf: [10.5, 0.78], kopfY: [9.5, 0.8], kopfZ: [9.5, 0.72], kiefer: [18, 0.84], blick: [8, 0.9], rute: [6.5, 0.72], ruteY: [7, 0.7], ohr: [20, 0.72], dreh: [7, 0.85], glow: [8, 0.9], sitz: [5.5, 0.9], rx: [7, 0.75], rk: [7, 0.75] };
  for (const k in o) o[k][0] *= q;
  return bwTafel(o);
});
const TIE_FS3 = [bwFeder(34, 0.84), bwFeder(31, 0.83), bwFeder(25, 0.82), bwFeder(20, 0.82)], TIE_F03 = bwFeder(9, 0.8), TIE_FX3 = [bwFeder(22, 0.95), bwFeder(20, 0.95), bwFeder(17, 0.95), bwFeder(14, 0.96)];
const TIE_FL3 = bwFeder(8, 0.85), TIE_FY3 = bwFeder(12.5, 0.55), TIE_FB3 = bwFeder(9.5, 0.82), TIE_FN3 = bwFeder(5.5, 0.86), TIE_FR3 = [11, 9.6, 8.4, 7.4, 6.6].map((w) => bwFeder(w, 0.5)), TIE_FP3 = [10, 8.8, 7.8, 7, 6.2].map((w) => bwFeder(w, 0.52));
const TIE_NAH3 = [[1, 2], [0, 3], [0, 3], [1, 2]];
// Fußfolge (VL, VR, HL, HR): Schritt, Trab, Galopp – die Pfote setzt auf, wenn Phase + Versatz eine ganze Zahl ist
const TIE_GANG3 = [[0.75, 0.25, 0, 0.5], [0.5, 0, 0, 0.5], [0.55, 0.45, 0, 0.9]], TIE_DUTY3 = [0.64, 0.46, 0.33];
const _tieE = new THREE.Euler(0, 0, 0, 'YXZ'), _tieQP = new THREE.Quaternion(), _tieQL = new THREE.Quaternion(), _tieQC = new THREE.Quaternion(), _tieQB = [new THREE.Quaternion(), new THREE.Quaternion()], _tieQH = new THREE.Quaternion(), _tieQK = new THREE.Quaternion(), _tieQF = new THREE.Quaternion(), _tieQZ = new THREE.Quaternion(), _tieQI = new THREE.Quaternion();
const _tieP2 = new THREE.Vector3(), _tieP3 = new THREE.Vector3(), _tieH = [0, 1, 2, 3].map(() => new THREE.Vector3()), _tieF = new THREE.Vector3(), _tieA = new THREE.Vector3(), _tieV = new THREE.Vector3(), _tieW = new THREE.Vector3();
const _tieFx = [0, 0, 0, 0], _tieFz = [0, 0, 0, 0], _tieZv = [0, 0, 0, 0], _tieOff = [0, 0, 0, 0], _tieHm = [[0, 0], [0, 0], [0, 0], [0, 0]], _tieZ = {}, _tieDD = { pf: [null, null, null, null] }, _tieK = {};
const _tieQO = new THREE.Quaternion(), _tieYA = new THREE.Vector3(0, 1, 0);
const tieEuler3 = (q, x, y, z) => q.setFromEuler(_tieE.set(x, y, z, 'YXZ'));
function tieZustand3(a, e, c, px, pz) {
  const S = c.S, now = c.now;
  let G = S.tie;
  if (!G || now - G.at > 0.7 || now < G.at || Math.abs(G.x.x - px) + Math.abs(G.z.x - pz) > 2.6 || (G.e !== e && !c.corpse)) {
    G = S.tie = {
      e, x: bwWert(px), z: bwWert(pz), y: bwWert(), sh: bwWert(), sv: bwWert(), kg: bwWert(), kp: bwWert(), ng: bwWert(), rh: 0, rv: 0, rp: 0, rc: 0, bl: [0, 0], fuss: null, cyc: 0, ging: false, T: 0, gw: 0, gang: 0, w: [1, 0, 0], fueh: Math.random() < 0.5 ? 1 : -1,
      Q: {}, QV: {}, ry: TIE.rute.map(() => bwWert(a.heading)), rn: TIE.rute.map(() => bwWert(-1)), pf: [0, 1, 2, 3].map(() => ({ x: 0, y: 0, z: 0, heb: 0, zeh: 0, gier: 0, b: 0, aus: 0 })), oz: [0, 0], ozAb: [now + Math.random() * 4, now + Math.random() * 4], ozW: [0, 0],
      ein: null, einAb: now + 1.5 + Math.random() * 6, saat: Math.random() * 60, blitz: 0, zuckAb: 0, neu: true, pranke: Math.random() < 0.5 ? 1 : -1, hech: 0, blickAb: 0, by: 0, bx: 0
    };
    S.V = {};
  }
  G.at = now;
  return G;
}
// Pfote, die eine Pose in der Luft hält: k (0…1), Lage gegen den Ruheplatz (Maß der Vorlage), heb (Ferse hoch), gier,
// b = 1: im Raum von Brust bzw. Becken (dreht sich mit dem Leib)
// aus: wie weit das Knie nach außen dreht (Bogenmaß)
const tiePf3 = (D, i, k, x, y, z, heb = 0.5, b = 0, gier = 0, zeh = null, aus = 0) => { if (k > 0.004) D.pf[i] = { k, x, y, z, heb, b, gier, zeh: zeh == null ? heb * 0.6 : zeh, aus }; };
// Neigung des Mittelfußes auf dem Boden: zr = wie weit die Pfote hinter der Hüfte zurückbleibt (Maß der Vorlage)
const tieFerse3 = (zr, vorn, huf, sohle) => (sohle && !vorn ? (zr > 0.05 ? Math.min(0.75, 2.5 * (zr - 0.05)) : Math.max(-0.14, 0.3 * Math.min(0, zr))) : huf ? bwKlemm((vorn ? 1.9 : 1.7) * zr, -0.4, 0.85) : vorn ? (zr > 0 ? Math.min(0.95, 3.1 * Math.max(0, zr - 0.03)) : 0.6 * zr) : zr > 0 ? Math.min(0.85, 2.7 * zr) : 0.5 * zr);

function tieAnim3(a, e, dt0, corpse) {
  const def = a.model.def3, c = bsPrelude3(a, e, dt0, corpse, def, TIE_DEF3), { S, now, t, foe, dt } = c, P = S.P, T = S.T, B = a.bones, M = a.model.tie, F = M.F, C = def.C, k = M.k, sc = a.bsScale || a.model.scale, kk = k * sc, ms = F.masse == null ? 1 : F.masse;
  const rueck = bsRueck3(a, e, c, M.nase * sc), px = e.x * U3 - Math.sin(a.heading) * rueck, pz = c.fy * U3 - Math.cos(a.heading) * rueck, G = tieZustand3(a, e, c, px, pz), V = S.V, D = _tieDD;
  D.blick = null; D.schuettel = 0; D.beben = c.beben || 0; D.heimV = 0; D.heimH = 0; D.breit = 0; D.kopfG = 0; D.kopfTief = 0; D.kopfX = 0; D.wedel = 0; D.peitsch = 0; D.zuck = 0; D.rues = null; D.ruesZ = 0; D.pf[0] = D.pf[1] = D.pf[2] = D.pf[3] = null;

  // --- Ort und Tempo ---
  const FX = TIE_FX3[ms].takt(dt);
  bwZieh(G.x, px, FX); bwZieh(G.z, pz, FX);
  const ab = Math.hypot(G.x.x - px, G.z.x - pz), lag = 0.34 + 0.12 * kk;
  if (ab > lag) { G.x.x = px + (G.x.x - px) * (lag / ab); G.z.x = pz + (G.z.x - pz) * (lag / ab); }
  const v = corpse ? 0 : Math.hypot(G.x.v, G.z.v) / kk / (F.bein || 1), lauf = bwStufe(0.15, 0.9, v);
  // Gangart mit Gedächtnis: Schritt, Trab, Galopp
  const auf2 = F.nieGalopp ? 99 : foe || e.dash ? F.jagd || 1.8 : 3.2, auf1 = F.trab || 1.15;
  if (G.gang < 2 && v > auf2) G.gang = 2; else if (G.gang === 2 && v < auf2 * 0.8) G.gang = 1;
  if (G.gang < 1 && v > auf1) G.gang = 1; else if (G.gang === 1 && v < auf1 * 0.8) G.gang = 0;
  let ws = 0;
  for (let i = 0; i < 3; i++) { G.w[i] += ((G.gang === i ? 1 : 0) - G.w[i]) * (1 - Math.exp(-dt * 8)); ws += G.w[i]; }
  const wS = G.w[0] / ws, wT = G.w[1] / ws, wG = G.w[2] / ws;

  // --- Haltung je Zustand ---
  const tot = corpse ? now - e.start : -1, leb = corpse ? Math.exp(-7 * tot) : 1, w1 = bwWehen(now * 0.7, G.saat), w2 = bwWehen(now * 0.5, G.saat + 7);
  if (corpse) Object.assign(T, { ducken: 0, kiefer: tot < 0.3 ? 0.7 : 0.32, hals: tot < 0.2 ? -0.35 : 0.35, kopf: tot < 0.2 ? -0.5 : 0.1, ohr: tot < 0.4 ? -0.8 : -0.35, blick: 0, rute: tot < 0.25 ? 1.2 : 0, glow: -1, vorn: tot < 0.12 ? -0.02 : 0.2 * (1 - bwStufe(0.3, 0.6, tot)) });
  else if (e.stun > 0 || c.stagger) {
    Object.assign(T, { ducken: 0.05, vorn: 0.04, hals: 0.45, kopf: 0.2, kopfZ: 0.3 * Math.sin(now * 2.3), kiefer: 0.22, ohr: -0.3, rute: -0.15, blick: 0.1, roll: 0.06 * Math.sin(now * 2.1), seit: 0.035 * Math.sin(now * 2.1 + 0.8) });
    D.blick = 0.4 * Math.sin(now * 1.7);
  } else if (c.cast) {
    // Zauber der Rissherren: Kraft sammeln, dann aufbäumen
    const u = now - c.cast.t0, d = c.cast.d, z = bwStufe(0, 0.8 * d, u) * (1 - bwStufe(d, d + 0.5, u)), n = bwStufe(d - 0.12, d, u) * (1 - bwStufe(d + 0.15, d + 0.7, u));
    Object.assign(T, { ducken: 0.09 * z, buckel: 0.14 * z, hals: 0.2 * z - 0.5 * n, kopf: 0.15 * z - 0.6 * n, kiefer: 0.15 * z + 0.7 * n, ohr: -0.7, rute: 0.9, glow: z + n, vor: 0.1 * n });
  } else if (c.roar < 1.95) (def.ruf || tieRuf3)(c.roar, T, D, now, G, F);
  else if (foe) {
    // Kampf: geduckt, Kopf tief, Ohren zurück, Gewicht wandert
    const s = 1 - lauf, K = F.kampf || TIE_KAMPF3;
    for (const n in K) T[n] = K[n] * s;
    T.seit += 0.035 * w1 * s; T.twist += 0.07 * w2 * s; T.hals += 0.07 * w2 * s; T.ducken += 0.014 * w1 * s;
    T.ohr = (K.ohr == null ? -0.4 : K.ohr) * (0.6 + 0.4 * s); T.kiefer = (K.kiefer || 0.1) + 0.08 * Math.max(0, w1); T.blick = 1;
  } else if (lauf < 0.3) gdrRuhe3(G, T, now, D, def.einlagen);
  else T.blick = 0.8;
  if (!corpse && !foe && c.roar >= 1.95 && !G.ein) { T.seit += 0.022 * w2 * (1 - lauf); T.roll += 0.012 * w1 * (1 - lauf); T.hals += 0.05 * w1 * (1 - lauf); }
  if (lauf > 0.3) { G.ein = null; G.einAb = Math.max(G.einAb, now + 1.5); }
  if (e.dash) { T.hals += 0.2; T.ohr = -0.8; T.kiefer = 0.3; }
  if (def.ziel && !corpse) def.ziel(T, D, G, c, { v, lauf, now, foe, wS, wT, wG, e });

  // --- Angriff: eigene Schicht mit raschen Federn ---
  const Z = _tieZ, L = corpse ? null : c.sl;
  for (const n in TIE_DEF3) Z[n] = 0;
  if (L && L.an && !c.cast) {
    if (L.neu) { G.pranke = -G.pranke; G.ein = null; G.einAb = now + 3; }
    const H = TIE_HIEB3[S.kind] || TIE_HIEB3.biss, w = L.hol, h = L.hieb, s = G.pranke, q = L.w !== 1 ? bwStufe(0.02, 0.32, L.nach) : 0, { A, B: BB, C: CC } = H;
    for (const n in A) Z[n] += A[n] * (TIE_SEITIG3[n] ? s : 1) * w * (1 - h);
    for (const n in BB) Z[n] += (CC && CC[n] != null ? BB[n] + (CC[n] - BB[n]) * q : BB[n]) * (TIE_SEITIG3[n] ? s : 1) * h;
    if (H.fn) H.fn(Z, D, L, G, w, h, L.w === 1 ? -1 : now - L.t1, s, now, F);
    if (L.treffer) { G.y.v -= H.wucht || 0.5; if (H.staub && ms > 1) bwStaub3(G.x.x + Math.sin(a.heading) * 0.5 * kk, G.z.x + Math.cos(a.heading) * 0.5 * kk, 0.16 * kk, 5, 1.4); }
  }
  // ein Treffer geht durch den Leib
  const bz = e.hitFlash || 0;
  if (!corpse && bz > G.blitz + 0.05 && now > G.zuckAb && !c.frozen) {
    G.zuckAb = now + 0.6 + Math.random() * 0.5;
    const st = (L && L.an ? 0.4 : 1) * [1.1, 1, 0.6, 0.35][ms] * (0.7 + 0.6 * Math.random()), s = Math.random() < 0.5 ? -1 : 1, z = { hals: -3.4, kopf: -2.6, kopfZ: 3 * s, buckel: 1.6, ducken: 0.5, seit: 0.5 * s, ohr: -9, vor: -0.7, kiefer: 3 };
    for (const n in z) V[n] = (V[n] || 0) + z[n] * st;
  }
  G.blitz = bz;
  if (G.neu) {
    G.neu = false;
    Object.assign(P, T);
    for (const n in TIE_DEF3) { G.Q[n] = 0; G.QV[n] = 0; V[n] = 0; }
    M.ruteR.forEach((r, i) => { G.rn[i].x = Math.asin(r.y); });
  }
  bwKanaele(P, V, T, TIE_FT3[ms], TIE_F03, dt);
  bwKanaele(G.Q, G.QV, Z, _tieK, TIE_FS3[ms], dt);
  const Q = G.Q, W = (n) => P[n] + Q[n], hv = bwKlemm(S.hv || 0, -3.2, 3.2), h = a.heading + W('dreh'), sh = Math.sin(h), ch = Math.cos(h), vor = W('vor');

  // --- Füße ---
  const F0 = G.fuss, geht = !corpse && v > (G.ging ? 0.1 : 0.18), SK = F.schritt || 1;
  if (geht && !G.ging) G.fueh = Math.random() < 0.5 ? 1 : -1;
  const duty = TIE_DUTY3[0] * wS + TIE_DUTY3[1] * wT + TIE_DUTY3[2] * wG, Lg = Math.min(0.62 / duty, SK * (wS * (0.42 + 0.36 * v) + wT * (0.62 + 0.26 * v) + wG * (0.78 + 0.35 * v))), T0 = bwKlemm(Lg / Math.max(0.25, v), 0.3, 1.7);
  G.T = G.T && G.ging ? G.T + (T0 - G.T) * Math.min(1, dt * 6) : T0;
  const GA = F.gang || TIE_GANG3;
  for (let i = 0; i < 4; i++) { const j = G.fueh > 0 ? i : i ^ 1; _tieOff[i] = GA[0][j] * wS + GA[1][j] * wT + GA[2][j] * wG; }
  if (F0) for (let i = 0; i < 4; i++) {
    const q = D.pf[i], f = corpse ? bwStufe(0.06, 0.34, tot) : q ? bwKlemm(q.k * 1.7, 0, 1) : 0, o = F0[i], p = G.pf[i];
    o.frei += (f - o.frei) * (1 - Math.exp(-dt * (f > o.frei ? 30 : 13)));
    if (o.frei < 0.015 && f <= 0) o.frei = 0;
    if (q) { const u = o.frei < 0.12 ? 1 : 1 - Math.exp(-dt * 26); for (const n in p) p[n] += (q[n] - p[n]) * u; }
  }
  const sitz = bwKlemm(W('sitz'), 0, 1.1);
  for (let i = 0; i < 4; i++) { const m = M.heim[i]; _tieHm[i][0] = m[0] * (1 + D.breit + (i < 2 ? 0 : 0.22 * sitz)); _tieHm[i][1] = m[1] + k * (i < 2 ? 0.8 * vor + D.heimV : 0.3 * vor + D.heimH + M.sitz.vor * sitz); }
  const FF = bwFuesse3(G, {
    x: G.x.x, z: G.z.x, h, vx: G.x.v, vz: G.z.v, hv, sc, heim: _tieHm, off: _tieOff, T: G.T, duty, geht, hub: (0.06 * wS + 0.11 * wT + 0.13 * wG) * (F.hub || 1) * kk, nah: TIE_NAH3, reich: 0.42 * k, dur: 0.28 + 0.06 * ms, schwelle: (sitz > 0.15 ? 0.045 : 0.13) * k,
    eilig: Math.abs(hv) > 1.1 || !!(L && L.an), tritt: ms > 1 && lauf > 0.5 ? (i, f) => bwStaub3(f.x, f.z, 0.07 * kk * (ms - 0.5), 2, 0.8) : null
  }, dt, now);
  const st = (i) => (FF[i].sw ? 0 : 1 - FF[i].frei), tr = (i) => 0.12 + 0.88 * st(i);
  for (let i = 0; i < 4; i++) {
    const dx = FF[i].x - G.x.x, dz = FF[i].z - G.z.x;
    _tieFx[i] = (dx * ch - dz * sh) / sc; _tieFz[i] = (dx * sh + dz * ch) / sc;
    _tieZv[i] = (_tieFz[i] - M.heim[i][1]) / k;
  }

  // --- Rumpf: Hüfte und Schultern heben und senken sich im Takt der Beine, der Rücken biegt sich im Galopp ---
  G.gw += ((geht ? bwStufe(0.1, 0.5, v) : 0) - G.gw) * (1 - Math.exp(-dt * 7));
  const gw = G.gw, ph = G.cyc, c2 = (x) => Math.cos(4 * Math.PI * (ph - x)), c1 = (x) => Math.cos(2 * Math.PI * (ph - x)), rear = W('rear') + 0.16 * sitz, hoch = Math.max(0, W('hoch')), WG = F.wucht || 1;
  let yH = gw * WG * (0.007 * wS * c2(0.32) - 0.016 * wT * c2(0.23) + wG * (0.036 * c1(0.7) + 0.02 * c1(0.93)) - 0.008 * wT - 0.02 * wG), yV = gw * WG * (0.007 * wS * c2(0.07) - 0.016 * wT * c2(0.23) + wG * (0.036 * c1(0.17) + 0.02 * c1(0.93)) - 0.008 * wT - 0.02 * wG);
  const du = W('ducken'), sch = D.schuettel, sp = t * 38;
  bwZieh(G.y, 0, TIE_FY3.takt(dt));
  yH += hoch - du - M.sitz.tief * sitz + 0.06 * G.y.x - G.rh; yV += hoch - du - W('vorn') + 0.03 * sitz + 0.075 * G.y.x - G.rv;
  const FL = TIE_FL3.takt(dt), svo = bwZieh(G.sv, bwKlemm(((tr(0) * _tieFx[0] + tr(1) * _tieFx[1]) / (tr(0) + tr(1))) * 0.24, -0.12 * k, 0.12 * k), FL), sho = bwZieh(G.sh, bwKlemm(((tr(2) * _tieFx[2] + tr(3) * _tieFx[3]) / (tr(2) + tr(3))) * 0.24, -0.12 * k, 0.12 * k), FL);
  const bg = (F.wirbel || 0.18) * wG * gw * c1(0.94) + W('buckel'), nick = Math.atan2(yV - yH, M.lang / k), tw = W('twist'), kr = -0.045 * hv * lauf;
  const er = 1 - Math.exp(-dt * 12);
  const wg = F.wiegen || 1;
  G.rp += (0.034 * wg * (st(2) - st(3)) * gw - G.rp) * er; G.rc += (0.028 * wg * (st(0) - st(1)) * gw - G.rc) * er;
  let pB = -nick - 0.62 * rear - 0.9 * bg, pL = -0.2 * rear + 0.95 * bg, pC = -0.18 * rear + 0.55 * bg, rP = G.rp + kr + W('roll') + 0.13 * sch * Math.sin(sp - 1.5), rC = G.rc + kr + W('roll') * 0.9 + 0.15 * sch * Math.sin(sp - 0.6);
  const gP = -0.055 * hv - 0.13 * (_tieZv[2] - _tieZv[3]) * gw - 0.35 * tw + (svo - sho) / M.lang, gC = 0.075 * hv - 0.1 * (_tieZv[0] - _tieZv[1]) * gw + 0.65 * tw + (svo - sho) / M.lang;
  const p1 = B[1].position, zit = D.beben * 0.006;
  p1.set(sho + W('seit') * k, M.sk[1].y + (yH - 0.08 * rear + zit * Math.sin(t * 61)) * k, M.sk[1].z + (vor - 0.06 * rear + 0.085 * sitz) * k);
  // Tod: einknicken und auf die Seite fallen
  const ts = e.flip ? 1 : -1, fall = corpse ? bwStufe(0.1, 0.56, tot) + 0.05 * Math.sin(Math.PI * bwStufe(0.5, 0.8, tot)) * (1 - bwStufe(0.6, 0.86, tot)) : 0, ro = ts * fall * Math.PI * 0.5, gd = -ts;
  if (corpse) {
    const lg = F.liegt || 0.15, k1 = bwStufe(0.12, 0.56, tot);
    p1.x += -0.3 * k * Math.sin(ro);
    p1.y = bwMisch(p1.y, lg * k, k1) + 0.03 * k * Math.sin(Math.PI * bwStufe(0.54, 0.74, tot)) * (tot < 0.74 ? 1 : 0);
    pB = bwMisch(pB, 0, k1); pL = bwMisch(pL, 0.06, k1); pC = bwMisch(pC, 0.05, k1); rP += ro; rC += bwStufe(0.06, 0.52, tot) * ts * Math.PI * 0.5;
  }
  B[1].quaternion.copy(tieEuler3(_tieQP, pB, gP, rP));
  tieEuler3(_tieQI, pL, (gC - gP) * 0.5, (rC - rP) * 0.5);
  B[2].quaternion.copy(_tieQI); _tieQL.copy(_tieQP).multiply(_tieQI);
  tieEuler3(_tieQI, pC, (gC - gP) * 0.5, (rC - rP) * 0.5);
  B[3].quaternion.copy(_tieQI); _tieQC.copy(_tieQL).multiply(_tieQI);
  _tieP2.copy(M.rel[2]).applyQuaternion(_tieQP).add(p1); _tieP3.copy(M.rel[3]).applyQuaternion(_tieQL).add(_tieP2);

  // --- Schulterblätter gleiten über dem Brustkorb; Hüften ---
  for (let i = 0; i < 2; i++) {
    const b = TIE.blatt[i], fr = FF[i].frei, zv = (_tieZv[i] - vor) * (1 - fr) + fr * (G.pf[i].z + 0.4 * G.pf[i].y), de = bwKlemm(0.3 * zv, -0.085, 0.085) * (F.blatt || 1) * k;
    G.bl[i] += ((st(i) > 0.5 ? 0.016 : -0.012) * (F.blattH || 1) * Math.max(gw, 0.4) - G.bl[i]) * (1 - Math.exp(-dt * 11));
    B[b].position.copy(M.rel[b]); B[b].position.y += (G.bl[i] + 0.25 * Math.max(0, 0.6 * du)) * k;
    tieEuler3(_tieQI, -de / M.spreiz, 0, 0);
    B[b].quaternion.copy(_tieQI); _tieQB[i].copy(_tieQC).multiply(_tieQI);
    _tieH[i].copy(B[b].position).applyQuaternion(_tieQC).add(_tieP3).add(_tieV.copy(M.rel[TIE.bein[i][0]]).applyQuaternion(_tieQB[i]));
  }
  for (let i = 2; i < 4; i++) _tieH[i].copy(M.rel[TIE.bein[i][0]]).applyQuaternion(_tieQP).add(p1);

  // --- Beine ---
  G.falt = G.falt == null ? 1 : G.falt + ((geht ? 1 : 0.6) - G.falt) * (1 - Math.exp(-dt * 9));
  let nv = 0, nh = 0;
  const faV = 0.75 * wS + 1.25 * wT + 1.5 * wG, faH = 0.42 * wS + 0.7 * wT + 0.85 * wG;
  for (let i = 0; i < 4; i++) {
    const f = FF[i], m = M.m[i], K = TIE.bein[i], vorn = i < 2, sx = i % 2 ? -1 : 1, H = _tieH[i], qE = vorn ? _tieQB[i] : _tieQP, fr = f.frei, soll = tieFerse3((H.z - m.H.z + m.F.z - _tieFz[i]) / k, vorn, M.huf, F.sohle) * (F.ferse || 1);
    let heb, zeh = 0, gier = bwWinkel(f.gier - h), y = M.ballen[i] + f.hub / sc;
    if (f.sw) {
      const u = f.u, s1 = Math.sin(Math.PI * Math.min(1, u * 1.14)), weg = Math.min(1, f.hub / (0.03 * kk));
      heb = soll + ((f.ab || 0) - soll) * (1 - bwStufe(0, 0.4, u)) + (vorn ? faV * (F.falt || 1) : faH) * s1 * (0.35 + 0.65 * weg) * G.falt;
      zeh = 0.6 * Math.max(0, heb) * bwStufe(0, 0.22, u) * (1 - bwStufe(0.82, 1, u)) + 0.3 * s1 - 0.12 * bwStufe(0.72, 0.9, u) * (1 - bwStufe(0.93, 1, u));
    } else { heb = soll; f.ab = heb; }
    if (!vorn && sitz > 0.01) heb += (M.sitz.heb - heb) * Math.min(1, sitz);
    _tieF.set(_tieFx[i] + (f.sw && vorn && F.aussen ? sx * F.aussen * k * Math.sin(Math.PI * f.u) * gw : 0), y, _tieFz[i]);
    if (fr > 0.001) {
      if (corpse) {
        // liegend: die unteren Läufe am Boden, die oberen sinken darauf
        const un = sx === gd, L0 = M.sk[vorn ? 3 : 1];
        _tieV.set(gd * (un ? 0.125 : 0.06) * k - 0, M.ballen[i] + (un ? 0.06 : 0.12) * k, M.heim[i][1] + (vorn ? (un ? 0.05 : 0.12) : un ? -0.02 : -0.1) * k).sub(L0).applyQuaternion(vorn ? _tieQC : _tieQP).add(vorn ? _tieP3 : p1);
        _tieF.lerp(_tieV, fr);
        heb = bwMisch(heb, vorn ? 0.75 : 0.45, fr); zeh = bwMisch(zeh, vorn ? 0.95 : 0.6, fr); gier *= 1 - fr;
      } else {
        const p = G.pf[i];
        _tieV.set(M.heim[i][0] + sx * p.x * k, M.ballen[i] + p.y * k, M.heim[i][1] + p.z * k);
        if (p.b > 0.01) { const L0 = M.sk[vorn ? 3 : 1]; _tieW.copy(_tieV).sub(L0).applyQuaternion(vorn ? _tieQC : _tieQP).add(vorn ? _tieP3 : p1); _tieV.lerp(_tieW, p.b); } else _tieV.z += vor * k;
        _tieF.lerp(_tieV, fr);
        heb = bwMisch(heb, p.heb, fr); zeh = bwMisch(zeh, p.zeh, fr); gier = bwMisch(gier, sx * p.gier, fr);
      }
    }
    if (!corpse) zeh = Math.min(zeh, Math.asin(bwKlemm((_tieF.y - 0.018 * k) / M.zehe[i], 0, 1)) + 0.02);
    tieEuler3(_tieQF, heb, gier, 0); tieEuler3(_tieQZ, zeh, gier, 0);
    if (corpse && fr > 0.001) { const q0 = vorn ? _tieQC : _tieQP; _tieQF.slerp(_tieQI.copy(q0).multiply(tieEuler3(_tieQH, vorn ? 0.75 : 0.45, 0, 0)), fr); _tieQZ.slerp(_tieQI.copy(q0).multiply(tieEuler3(_tieQH, vorn ? 0.95 : 0.6, 0, 0)), fr); }
    else if (fr > 0.001 && G.pf[i].b > 0.01) { const q0 = vorn ? _tieQC : _tieQP, b = fr * G.pf[i].b; _tieQF.slerp(_tieQI.copy(q0).multiply(tieEuler3(_tieQH, G.pf[i].heb, sx * G.pf[i].gier, 0)), b); _tieQZ.slerp(_tieQI.copy(q0).multiply(tieEuler3(_tieQH, G.pf[i].zeh, sx * G.pf[i].gier, 0)), b); }
    if (!f.sw && fr < 0.3 && !corpse) {
      // reicht das Bein nicht hin, sinkt der Leib
      _tieA.copy(m.fuss).applyQuaternion(_tieQF).add(_tieF);
      const L0 = (m.l1 + m.l2) * 0.985, dx = _tieA.x - H.x, dz = _tieA.z - H.z, n = (H.y - _tieA.y - Math.sqrt(Math.max(0.02 * k * k, L0 * L0 - dx * dx - dz * dz))) / k;
      if (vorn) nv = Math.max(nv, n + G.rv); else nh = Math.max(nh, n + G.rh);
    }
    bwBein3(m, B[K[0]], B[K[1]], B[K[2]], B[K[3]], H, qE, _tieF, _tieQF, _tieQZ, sx * (vorn ? -0.03 : -0.04 - 0.3 * sitz * (1 - fr)) - sx * fr * G.pf[i].aus);
  }
  const rk = 1 - Math.exp(-dt * 16);
  G.rv += (bwKlemm(nv, 0, 0.2) - G.rv) * rk; G.rh += (bwKlemm(nh, 0, 0.2) - G.rh) * rk;

  // --- Hals und Kopf: der Hals fängt die Bewegung der Brust ab, der Kopf bleibt ruhig im Raum ---
  let zg = 0, zp = 0;
  const bl = bwKlemm(W('blick'), 0, 1);
  if (foe) {
    zg = bwKlemm(bwWinkel(Math.atan2(foe.x - e.x, foe.y - c.fy) - h), -1.25, 1.25) * bl;
    zp = -0.06 * bl;
  } else if (D.blick == null && !corpse) {
    if (now > G.blickAb || G.blickAb > now + 9) { G.blickAb = now + 1.1 + Math.random() * 2.8; G.by = Math.random() < 0.3 ? 0 : (Math.random() - 0.5) * 1.9; G.bx = (Math.random() - 0.45) * 0.34; }
    zg = G.by * bl * (1 - 0.65 * lauf); zp = G.bx * bl * (1 - 0.6 * lauf);
  }
  if (D.blick != null) zg = D.blick;
  bwZieh(G.kg, zg + D.kopfG, TIE_FB3.takt(dt)); bwZieh(G.kp, zp, TIE_FB3); bwZieh(G.ng, zg, TIE_FN3.takt(dt));
  const cP = pB + pL + pC, cG = gC, HK = F.halsGang || TIE_HALSG3, N = W('hals') + gw * (HK[0] * wS + HK[1] * wT + HK[2] * wG) - 0.6 * leb * cP + 0.35 * G.kp.x - 0.05 * D.kopfTief, nY = bwKlemm(G.ng.x * 0.62 + W('halsY') - 0.5 * cG, -1.1, 1.1);
  const kn = gw * (0.035 * wS * c2(0.2) + 0.02 * wT * c2(0.3) + 0.05 * wG * c1(0.3));
  tieEuler3(_tieQI, N * 0.52, nY * 0.45, 0); B[4].quaternion.copy(_tieQI); _tieQH.copy(_tieQC).multiply(_tieQI);
  tieEuler3(_tieQI, N * 0.48, nY * 0.55, 0.3 * W('kopfZ')); B[5].quaternion.copy(_tieQI); _tieQH.multiply(_tieQI);
  tieEuler3(_tieQK, W('kopf') + 0.22 * (W('hals') > 0 ? Math.min(0.9, W('hals')) : 0) * (F.kopfMit == null ? 1 : F.kopfMit) + G.kp.x + kn + D.kopfX + D.beben * 0.03 * Math.sin(t * 57), bwKlemm(G.kg.x, G.ng.x * 0.62 - 0.8, G.ng.x * 0.62 + 0.8) + W('kopfY'), W('kopfZ') + 0.24 * sch * Math.sin(sp) + 0.5 * rC);
  B[6].quaternion.copy(_tieQH).conjugate().multiply(_tieQK);
  if (corpse) {
    // der Hals senkt sich zur Seite, bis der Kopf flach auf dem Boden liegt; aus der letzten Haltung heraus, ohne Ruck
    const f2 = bwStufe(0.16, 0.62, tot), f3 = bwStufe(0.24, 0.68, tot), al = Math.asin(bwKlemm(((F.liegt || 0.15) - (F.kopfB || 0.085)) * k / M.halsL, -0.5, 0.6)), kt = bwStufe(0, 0.24, tot);
    B[4].quaternion.slerp(tieEuler3(_tieQI, N * 0.5 * (1 - 0.3 * f2), gd * al * 0.95 * f2, 0), kt); _tieQH.copy(_tieQC).multiply(B[4].quaternion);
    B[5].quaternion.slerp(tieEuler3(_tieQI, N * 0.4, gd * al * 0.1 * f3, 0), kt);
    B[6].quaternion.slerp(tieEuler3(_tieQI, W('kopf') * 0.6 + 0.12 * f3, -gd * al * 1.05 * f3, 0), kt);
  }
  // Hecheln beim und nach dem Laufen
  G.hech += ((lauf > 0.6 && wS < 0.5 ? 1 : 0) - G.hech) * (1 - Math.exp(-dt * (lauf > 0.6 ? 1.5 : 0.35)));
  const he = leb * G.hech * (F.hechel == null ? 1 : F.hechel);
  B[7].rotation.x = Math.max(0, W('kiefer') + he * (0.14 + 0.045 * Math.sin(t * 15)) + 0.006 * c.atem + D.beben * 0.04 * Math.sin(t * 49)) * (F.kieferK || 1);

  // --- Ohren: jedes für sich ---
  for (let i = 0; i < 2; i++) {
    const sx = i ? -1 : 1, b = B[TIE.ohr[i]];
    if (now > G.ozAb[i] || G.ozAb[i] > now + 12) { G.ozAb[i] = now + 2.2 + Math.random() * 5; G.ozW[i] = now; }
    const z = leb * (Math.exp(-(((now - G.ozW[i] - 0.14) / 0.07) ** 2)) - 0.6 * Math.exp(-(((now - G.ozW[i] - 0.32) / 0.08) ** 2)));
    G.oz[i] += (bwKlemm(-0.35 * (G.kg.v || 0) * sx, -0.3, 0.3) - G.oz[i]) * (1 - Math.exp(-dt * 12));
    const o = W('ohr'), an = Math.min(0, o);
    // Schlappohren hängen seitlich am Kopf, die Öffnung zur Wange, und schlenkern beim Laufen
    if (C.schlapp) tieEuler3(b.quaternion, 0.12 + 0.35 * o + 0.35 * z + 0.2 * G.y.x, -sx * 0.1, -sx * (2.3 - 0.45 * Math.max(0, o) - 0.25 * z - 0.5 * Math.abs(G.y.x) - 0.16 * sch * (1 + Math.sin(sp - 0.5)))).multiply(_tieQO.setFromAxisAngle(_tieYA, sx * 1.25));
    else tieEuler3(b.quaternion, o + 0.3 * z + G.oz[i] * 0.3 - 0.12 * he, sx * (-0.45 * an + 0.35 * z + 0.12 * o), -sx * (-0.18 * an) + 0.2 * sch * Math.sin(sp - 0.4));
  }

  // Rüssel (braucht die Lage des Kopfs aus _tieQK, also vor der Rute)
  if (M.name === 'wollmammut') tieRuessel3(B, G, M, W, { t, now, dt, gw, ph, corpse, tot, foe, D });
  // --- Rute: jedes Glied zieht dem vorigen nach, in der Welt gerechnet ---
  tieRute3(B, G, M, F, { h, gP, dt, now, t, ph, gw, wS, wT, wG, hv, r: W('rute') + 0.5 * gw * wT * (F.ruteT == null ? 1 : F.ruteT) + 0.95 * gw * wG, ry: W('ruteY'), sch, sp, corpse, tot, wedel: D.wedel, peitsch: D.peitsch, zuck: D.zuck, sc, foe, pB });

  // --- Atem ---
  const at = c.atem, ap = 1 + 0.9 * he;
  B[TIE.rippen].scale.set(1 + 0.02 * at * ap, 1 + 0.012 * at * ap, 1);
  bsPlace3(a, e, c, def, 0, W('glow'), corpse ? px : G.x.x, corpse ? pz : G.z.x, h);
  return S;
}
const TIE_HALSG3 = [0.06, 0.18, 0.24];
const TIE_KAMPF3 = { ducken: 0.035, vorn: 0.035, hals: 0.24, kopf: -0.04, kiefer: 0.12, ohr: -0.45, rute: 0.72, buckel: 0.03 };
// Vorgabe fürs Drohen: Zähne zeigen, beben
function tieRuf3(r, T, D, now, G) {
  const z = 1 - bwStufe(1.45, 1.95, r), s = bwStufe(0, 0.35, r);
  Object.assign(T, { ducken: 0.05 * z, vorn: 0.05 * z, buckel: 0.08 * z, hals: 0.22 * z, kopf: -0.14 * s * z, kiefer: 0.5 * s * z, ohr: -0.75, rute: 0.8 * z, glow: 0.6 * z });
  D.beben = 0.9 * bwStufe(0.25, 0.5, r) * (1 - bwStufe(1.2, 1.6, r));
}
// Rute aus fünf Gliedern. r: 0 Ruhelage der Vorlage, 1 waagerecht, mehr = hoch, unter 0 = eingeklemmt
const TIE_WAAG3 = [-0.22, -0.16, -0.08, 0, 0.08];
function tieRute3(B, G, M, F, o) {
  const { dt, h, gw, t, now, corpse } = o, n = 5, FR = F.ruteForm, lang = F.ruteW == null ? 1 : F.ruteW, leb = corpse ? Math.exp(-7 * o.tot) : 1, wA = leb * ((0.03 + 0.05 * gw * (o.wS + 0.6 * o.wT)) * lang + 0.3 * o.wedel), wP = o.wedel > 0.02 ? t * 13 : gw > 0.3 ? o.ph * Math.PI * 2 : now * 1.1 + G.saat;
  let vy = h + o.gP, y0 = B[TIE.becken].position.y;
  _tieQH.copy(_tieQP);
  _tieV.copy(M.rel[TIE.rute[0]]).applyQuaternion(_tieQP);
  y0 += _tieV.y;
  for (let i = 0; i < n; i++) {
    const R = M.ruteR[i], ru = Math.asin(R.y) + (FR ? FR[i] * (1 - Math.min(1, Math.max(0, o.r))) : 0), lv = (F.waag || TIE_WAAG3)[i], r = o.r;
    const pose = o.ry * (0.3 + 0.12 * i) + wA * (0.5 + 0.2 * i) * Math.sin(wP - 0.85 * i) + leb * 0.05 * lang * bwWehen(now * 0.6 - 0.35 * i, G.saat + 11) + 0.32 * o.sch * Math.sin(o.sp - 1.9 - 0.6 * i) + 0.4 * o.peitsch * (0.55 + 0.16 * i) * Math.sin(t * 7.5 - 0.85 * i) + (i > 1 ? (i - 1) * 0.28 * o.zuck : 0);
    const g = bwZiehWinkel(G.ry[i], vy + pose, TIE_FR3[i].takt(dt)), gy = vy + 0.8 * Math.tanh(bwWinkel(g - vy) / 0.8);
    let zp = ru * (1 - r) + lv * r - (corpse ? 0.35 * bwStufe(0.2, 0.6, o.tot) : 0) + leb * (0.05 * lang * bwWehen(now * 0.45 - 0.3 * i, G.saat + 23) - 0.02 * G.y.v * (i + 1) * 0.3 + gw * (0.05 * o.wT + 0.1 * o.wG) * Math.sin(o.ph * Math.PI * (o.wT > o.wG ? 4 : 2) - 0.8 * i));
    let p = bwZieh(G.rn[i], zp, TIE_FP3[i].takt(dt));
    // nicht durch den Boden
    const l = M.ruteL[i], min = 0.03 * M.k;
    if (y0 + Math.sin(p) * l < min) { p = Math.asin(bwKlemm((min - y0) / l, -1, 1)); if (G.rn[i].v < 0) G.rn[i].v = 0; G.rn[i].x += (p - G.rn[i].x) * 0.5; }
    y0 += Math.sin(p) * l;
    const cp = Math.cos(p), f = gy - h;
    _tieW.set(-Math.sin(f) * cp, Math.sin(p), -Math.cos(f) * cp);
    _tieV.copy(R).applyQuaternion(_tieQH);
    _tieQI.setFromUnitVectors(_tieV, _tieW);
    _tieQK.copy(_tieQH).conjugate();
    _tieQH.premultiply(_tieQI);
    B[TIE.rute[i]].quaternion.copy(_tieQK).multiply(_tieQH);
    vy = gy;
  }
}

// --- Angriffe -----------------------------------------------------------------------------------------------------
// A ausgeholt, B im Treffer, C ausgeschwungen; fn: Kiefer, Pfoten, Kopfschütteln (nach = Sekunden seit dem Treffer, −1 davor)
const tieSchnapp3 = (Z, w, h, nach, weit = 0.85) => { Z.kiefer += nach < 0 ? 0.2 * w * (1 - h) + weit * bwStufe(0.05, 0.6, h) * (1 - bwStufe(0.86, 1, h) * 0.55) : weit * 0.4 * (1 - bwStufe(0, 0.07, nach)); };
const tieRuettel3 = (Z, nach, st, now) => { if (nach > 0.06 && nach < 0.6) { const z = st * bwStufe(0.06, 0.14, nach) * (1 - bwStufe(0.36, 0.6, nach)); Z.kopfY += 0.42 * z * Math.sin(now * 27); Z.kopfZ += 0.3 * z * Math.sin(now * 27 + 0.8); Z.twist += 0.1 * z * Math.sin(now * 27 - 0.7); } };
const TIE_HIEB3 = {
  // Biss: ducken, vorschnellen, den Kopf dabei schräg legen, zuschnappen und reißen
  biss: {
    A: { ducken: 0.05, vor: -0.08, vorn: 0.03, hals: -0.34, kopf: 0.26, buckel: 0.1, ohr: -0.4, rute: 0.2, twist: 0.1 }, B: { ducken: 0.03, vor: 0.24, vorn: 0.05, hals: 0.42, kopf: -0.36, kopfZ: 0.46, buckel: -0.08, ohr: -0.4, rute: 0.15, twist: -0.12 }, C: { ducken: 0.03, vor: 0.06, vorn: 0.04, hals: 0.2, kopf: 0.12, kopfZ: -0.12, buckel: 0.05, twist: 0.06 }, wucht: 0.6,
    fn(Z, D, L, G, w, h, nach, s, now) {
      tieSchnapp3(Z, w, h, nach); tieRuettel3(Z, nach, 0.8, now);
      const z = nach < 0 ? Math.sin(Math.PI * bwStufe(0.05, 1, h)) : 0;
      tiePf3(D, s > 0 ? 0 : 1, z, 0, 0.07, 0.2, 0.7); tiePf3(D, s > 0 ? 1 : 0, z * 0.8, 0, 0.045, 0.14, 0.6);
    }
  },
  // Satz: hinten einfedern, mit beiden Vorderpfoten hochspringen und von oben zubeißen
  satz: {
    A: { ducken: 0.09, vor: -0.1, vorn: -0.02, hals: -0.12, kopf: 0.1, buckel: 0.16, ohr: -0.4, rute: 0.1 }, B: { ducken: -0.02, rear: 0.5, vor: 0.24, hals: 0.5, kopf: 0.12, kopfZ: 0.26, buckel: -0.12, ohr: -0.5, rute: 0.3 }, C: { rear: 0.08, vor: 0.12, vorn: 0.06, hals: 0.3, kopf: 0.1, kopfZ: -0.1, buckel: 0.06, ducken: 0.05 }, wucht: 1.4,
    fn(Z, D, L, G, w, h, nach, s, now) {
      tieSchnapp3(Z, w, h, nach, 0.9); tieRuettel3(Z, nach, 0.55, now);
      const z = nach < 0 ? bwStufe(0.02, 0.5, h) : 1 - bwStufe(0.05, 0.2, nach);
      tiePf3(D, 0, z, -0.01, s > 0 ? 0.26 : 0.2, s > 0 ? 0.2 : 0.15, 0.95, 1); tiePf3(D, 1, z, -0.01, s > 0 ? 0.2 : 0.26, s > 0 ? 0.15 : 0.2, 0.95, 1);
    }
  },
  // Reißen: zupacken, mit dem ganzen Leib zurückziehen und schütteln
  reissen: {
    A: { ducken: 0.04, vor: -0.06, hals: 0.12, kopf: -0.1, twist: -0.14, ohr: -0.4, rute: 0.2 }, B: { ducken: 0.05, vor: 0.22, vorn: 0.07, hals: 0.55, kopf: -0.24, kopfZ: -0.5, twist: 0.12, ohr: -0.5, rute: 0.25 }, C: { ducken: 0.1, vor: -0.12, vorn: 0.08, hals: 0.3, kopf: 0.05, buckel: 0.2, twist: -0.1, rute: 0.5 }, wucht: 0.6,
    fn(Z, D, L, G, w, h, nach, s, now) {
      tieSchnapp3(Z, w, h, nach, 0.8); tieRuettel3(Z, nach, 1.5, now);
      const z = nach < 0 ? Math.sin(Math.PI * bwStufe(0.05, 1, h)) : 0;
      tiePf3(D, s > 0 ? 1 : 0, z, 0, 0.06, 0.16, 0.6);
    }
  }
};

// --- Ruhegesten ---------------------------------------------------------------------------------------------------
// [Name, Dauer, f(u 0…1, h weich ein und aus, T Posen, D Zusatz, E { s Seite, t0 }, now)]
const TIE_G3 = {
  schnuppern: ['schnuppern', 3.8, (u, h, T, D, E, now) => {
    Object.assign(T, { hals: 1.42 * h, vorn: 0.13 * h, kopf: 0.3 * h, ducken: 0.03 * h, vor: -0.03 * h, blick: 0, rute: 0.25 * h, ohr: 0.12 * h });
    D.blick = E.s * 0.42 * Math.sin(u * 7) * h;
    D.kopfX = 0.045 * h * Math.sin((now - E.t0) * 17) * (Math.sin(u * 15) > -0.1 ? 1 : 0);
  }],
  lauschen: ['lauschen', 3, (u, h, T, D, E) => {
    const q = u < 0.55 ? 1 : -0.6;
    Object.assign(T, { hals: -0.16 * h, kopfZ: 0.36 * E.s * q * h, ohr: 0.22 * h, rute: 0.3 * h });
    D.blick = 0.5 * E.s * h;
  }],
  heulen: ['heulen', 4.6, (u, h, T, D) => {
    const z = bwStufe(0.12, 0.3, u) * (1 - bwStufe(0.78, 0.92, u));
    Object.assign(T, { hals: -0.62 * h, kopf: -0.98 * h, kiefer: 0.34 * z, ohr: -0.55 * h, rute: -0.1 * h, ducken: 0.02 * h, vor: -0.03 * h, blick: 0 });
    D.blick = 0; D.kopfX = 0.03 * z * Math.sin(u * 40);
  }],
  strecken: ['strecken', 3.9, (u, h, T, D) => {
    const g = bwStufe(0.24, 0.42, u) * (1 - bwStufe(0.62, 0.76, u)), v = bwStufe(0, 0.16, u) * (1 - bwStufe(0.84, 1, u));
    D.heimV = 0.17 * v;
    Object.assign(T, { vorn: 0.24 * h, vor: -0.07 * h, buckel: -0.3 * h, hals: -0.34 * h, kopf: -0.3 * g, kiefer: 0.95 * g, ohr: -0.5 * g, rute: 1.35 * h, blick: 1 - h });
    D.blick = 0;
  }],
  schuetteln: ['schuetteln', 1.7, (u, h, T, D) => { D.schuettel = h; D.breit = 0.12 * h; D.blick = 0; Object.assign(T, { ducken: 0.03 * h, hals: 0.12 * h, blick: 0, rute: 0.35 * h }); }],
  kratzen: ['kratzen', 3.6, (u, h, T, D, E, now) => {
    const s = E.s, i = s > 0 ? 2 : 3, z = bwStufe(0.2, 0.34, u) * (1 - bwStufe(0.76, 0.88, u)), q = Math.sin(now * 52) * bwStufe(0.3, 0.36, u) * (1 - bwStufe(0.72, 0.78, u));
    Object.assign(T, { sitz: 0.95 * h, halsY: 0.5 * s * z, hals: 0.18 * z, kopfZ: 0.5 * s * z, kopf: 0.2 * z, twist: 0.2 * s * z, blick: 0, ohr: -0.4 * z, seit: -0.03 * s * z, roll: -0.05 * s * z });
    D.blick = 0.35 * s * z;
    tiePf3(D, i, z, 0.06 + 0.012 * q, 0.5 + 0.035 * q, 0.53 + 0.025 * q, -1.62 + 0.3 * q, 0, 0.15, -1.5, 1.9);
  }],
  sitzen: ['sitzen', 6.5, (u, h, T, D, E, now) => {
    Object.assign(T, { sitz: h, hals: -0.12 * h, ohr: 0.1 * h, kiefer: 0.13 * h * (u > 0.25 && u < 0.8 ? 1 : 0), ruteY: 0.6 * E.s * h, rute: 0.35 * h });
  }],
  gaehnen: ['gaehnen', 2.4, (u, h, T, D) => { const g = bwStufe(0.15, 0.45, u) * (1 - bwStufe(0.66, 0.84, u)); Object.assign(T, { hals: -0.14 * h, kopf: -0.36 * g, kiefer: 1.0 * g, ohr: -0.5 * g, blick: 1 - h }); D.blick = 0; }],
  niesen: ['niesen', 1.5, (u, h, T, D) => { const g = Math.exp(-(((u - 0.52) / 0.05) ** 2)); Object.assign(T, { hals: -0.2 * bwStufe(0.1, 0.44, u) * (1 - bwStufe(0.46, 0.52, u)) + 0.4 * g, kopf: -0.25 * bwStufe(0.1, 0.44, u) * (1 - bwStufe(0.46, 0.52, u)) + 0.5 * g, kiefer: 0.25 * g, ohr: -0.4 * h, vorn: 0.05 * g }); D.schuettel = 0.4 * bwStufe(0.58, 0.68, u) * (1 - bwStufe(0.84, 0.98, u)); }],
  wedeln: ['wedeln', 2.8, (u, h, T, D) => { D.wedel = h; Object.assign(T, { rute: 0.95 * h, ohr: 0.12 * h, kiefer: 0.14 * h, hals: -0.1 * h }); }],
  // Fuchs: lauscht nach einer Maus und stößt mit beiden Vorderpfoten hinein
  mausen: ['mausen', 3.4, (u, h, T, D, E) => {
    const l = bwStufe(0.05, 0.2, u) * (1 - bwStufe(0.5, 0.56, u)), s = Math.sin(Math.PI * bwStufe(0.54, 0.74, u)), n = bwStufe(0.68, 0.76, u) * (1 - bwStufe(0.9, 1, u));
    Object.assign(T, { hals: -0.1 * l - 0.2 * s + 1.0 * n, kopfZ: 0.3 * E.s * l, kopf: 0.45 * s + 0.35 * n, ohr: 0.25 * l, ducken: 0.05 * l, vorn: 0.1 * n, rear: 0.42 * s, hoch: 0.1 * s, buckel: 0.12 * s, vor: 0.12 * s + 0.05 * n, kiefer: 0.4 * n * (u < 0.8 ? 1 : 0.2), rute: 0.5 * h, blick: 0 });
    D.blick = 0.25 * E.s * l;
    tiePf3(D, 0, s, -0.02, 0.2, 0.18, 1, 1); tiePf3(D, 1, s, -0.02, 0.2, 0.18, 1, 1);
  }]
};
// Einzelne Besonderheiten: Ort auf der Haut (Maß der Vorlage) → Treffer { p, n, G, bone } für aufgesetzte Teile
const tieSeite3 = (Q, sx, y, z, hoch) => { const h = Q.K.seite(y, z, hoch); return h && (sx > 0 ? h : tieSpiegel3(h)); };
const TIE_SP3 = {};
for (const [l, r] of [[TIE.blatt[0], TIE.blatt[1]], [TIE.ohr[0], TIE.ohr[1]]].concat(TIE.bein[0].map((q, i) => [q, TIE.bein[1][i]]), TIE.bein[2].map((q, i) => [q, TIE.bein[3][i]]))) { TIE_SP3[l] = r; TIE_SP3[r] = l; }
const tieSp3 = (q) => (TIE_SP3[q] == null ? q : TIE_SP3[q]);
const tieSpiegel3 = (h) => h && { p: [-h.p[0], h.p[1], h.p[2]], n: [-h.n[0], h.n[1], h.n[2]], i: h.i, w: h.w, bone: tieSp3(h.bone), G: h.G.map(([q, w]) => [tieSp3(q), w]) };
// Zug über die Haut: P = Treffer hintereinander, flacher Strang (Narbe, Leuchtstreifen)
function tieStrang3(Q, key, H, r, col, o = {}) {
  H = H.filter(Boolean);
  if (H.length < 2) return;
  const n = H.length - 1;
  bkoZug3(Q.A, Q.id + ':' + key, H.map((h) => h.p), typeof r === 'function' ? r : (v) => r * Math.sin(Math.PI * Math.min(0.96, Math.max(0.05, v))) + r * 0.12, o.seg || 8, o.rad || 5, Object.assign({
    col: () => col, gew: (v) => { const u = v * n, i = Math.min(n - 1, Math.floor(u)), t = u - i, G = new Map(); for (const [q, w] of H[i].G) G.set(q, (G.get(q) || 0) + w * (1 - t)); for (const [q, w] of H[i + 1].G) G.set(q, (G.get(q) || 0) + w * t); return [...G]; },
    haut: 0, mat: 'face', noShadow: true
  }, o));
}
// Narbe quer über Auge und Backe, dazu zwei an der Schulter
function tieNarbe3(Q) {
  if (Q.fern) return;
  const E = Q.M.an.auge[0], c = Q.C.narbe || '#a87468';
  for (const [dx, w] of [[0, 0.0042], [0.022, 0.0032]]) tieStrang3(Q, 'narbe' + dx, [[0.045, 0.05], [0.02, 0.012], [-0.02, -0.004], [-0.055, -0.014]].map(([a, b]) => Q.K.kopf([0, E[1] - 0.02, E[2] - 0.075], [E[0] + dx, a * 1.15, 0.055 + b], 0.002)), w * Q.M.k, c);
  tieStrang3(Q, 'schulter', [[0.74, 0.29], [0.68, 0.24], [0.61, 0.21]].map(([y, z]) => Q.K.seite(y, z, 0.003)), 0.0048 * Q.M.k, c);
}
// Algen und Moos: hängende Fäden an Rücken, Flanken, Brust und Hals
function tieAlgen3(Q, col, zahl = 26) {
  const { K, M, A, fern } = Q, L = [], k = M.k;
  for (let i = 0; i < (fern ? 14 : zahl); i++) {
    const r = (q) => bkoZufall3(i * 13 + q + 900), sx = i % 2 ? -1 : 1, z = -0.42 + 0.8 * r(1), h = tieSeite3(Q, sx, 0.79 - 0.26 * r(2) * r(2), z, 0.004);
    if (!h) continue;
    L.push({ p: h.p, n: h.n, d: [h.n[0] * 0.25, -1, -0.12 + 0.2 * (r(3) - 0.5)], l: (0.1 + 0.13 * r(4)) * k, b: (fern ? 0.02 : 0.013) * k * (0.7 + 0.6 * r(5)), gew: h.G, ton: r(6), w: 0.3 });
  }
  if (L.length) bkoStraehnen3(A, L, { col: darker(col, 0.35), hell: lighter(col, 0.12), schwer: 0.5, mitte: [0, 0, 0], haut: 0.3, spitz: 1, weich: 0.5, wurzel: 0.7, mat: 'face' });
}
// Farbzonen, die mehrere Arten brauchen (c ändern; Maß der Vorlage)
const TIE_ZONE3 = {
  // Asche oder Staub auf dem Rücken
  asche: (col, k = 0.7) => { const a = new THREE.Color(col); return (c, x, y, z, ny, i, m1) => { c.lerp(a, k * Math.max(0, ny) * hautStufe3(0.35, 0.62, gdrRausch3(x * 9 + 3, y * 7, z * 7)) ); }; },
  moos: (col) => { const a = new THREE.Color(darker(col, 0.35)), b = new THREE.Color(darker(col, 0.12)); return (c, x, y, z, ny, i, m1) => { if (z > 0.44 || y < 0.6) return; const r = gdrRausch3(x * 8, y * 6 + 9, z * 7), k = hautStufe3(0.15, 0.8, ny) * hautStufe3(0.4, 0.66, r) * 0.6; if (k > 0) c.lerp(r > 0.62 ? b : a, k); }; },
  // Flecken auf Flanken, Schultern und Keulen (Hyäne)
  flecken: (col, gr, r) => { const a = new THREE.Color(col); return (c, x, y, z, ny) => { if (z > 0.5 || ny < -0.55) return; const f = tieFleck3(x, y, z, gr, r); if (f > 0) c.lerp(a, 0.8 * f * hautStufe3(0.16, 0.34, y)); }; },
  // Haarspitzen: feine dunkle Strichelung auf Rücken und Schultern, gegen die glatte Fläche
  strichel: (k) => (c, x, y, z, ny) => { const r = gdrRausch3(x * 26, y * 20 + 3, z * 9); c.multiplyScalar(1 - k * hautStufe3(-0.5, 0.5, ny) * (r - 0.45)); }
};
const tieZonen3 = (...F) => (c, x, y, z, ny, i, m1) => { for (const f of F) if (f) f(c, x, y, z, ny, i, m1); };
TIE_HUND3.zone = (C) => tieZonen3(TIE_ZONE3.strichel(0.42), C.spots && TIE_ZONE3.flecken(C.spots, 0.085, 0.036), C.algae && TIE_ZONE3.moos(C.algae), C.ash && TIE_ZONE3.asche(C.ash));
TIE_HUND3.zusatz = (Q) => {
  if (Q.C.scar) tieNarbe3(Q);
  if (Q.C.algae) tieAlgen3(Q, Q.C.algae);
};

// --- Anmeldung ----------------------------------------------------------------------------------------------------
const TIE_TOD3 = { at: 0.6, dur: 0.35 };
function tieReg3(id, plan, C, D) {
  C.id = id;
  C.plan = plan;
  C.bau = tieBau3;
  C.schritte = (v) => tieLeib3(new Bake3(true), id, C, plan, v);
  C.def = Object.assign({ kind: 'tier', lauf: tieAnim3, mob: 1, tod: TIE_TOD3, bruell: 0.35, blob: 0.9, emi: [0.05, 0.03, 0.02], C, einlagen: (C.gesten || plan.gesten).map((n) => TIE_G3[n]) }, plan.def, D);
  GMO3[id] = C;
}
// Kamm der Hyänen und des Höllenhunds: aufrechte Haare in der Farbe der Mähne
const TIE_KAMM3 = (C) => ({ 2: { col: C.mane, hell: lighter(C.mane, 0.25), k: 0.85, wurzel: 0.5 } });
const TIE_HUNDK3 = Object.assign({}, TIE_HUND3, { fellFarben: TIE_KAMM3 });
const TIE_WOLFG3 = ['schnuppern', 'heulen', 'lauschen', 'schnuppern', 'schuetteln', 'strecken', 'kratzen', 'gaehnen', 'sitzen'], TIE_FUCHSG3 = ['schnuppern', 'mausen', 'lauschen', 'schuetteln', 'strecken', 'kratzen', 'niesen', 'sitzen'];

for (const [id, h, C] of [
  ['hund', 1.208, { form: 'hund', fur: '#8a6748', belly: '#c8a47e', eye: '#7a4a1a', fell: { maehne: 0, kamm: 0, backen: 0.6, kurz: 0.7, rute: 0.5, hosen: 0.6, bauch: 0.6 }, schlapp: 1, gesten: ['schnuppern', 'wedeln', 'kratzen', 'schuetteln', 'sitzen', 'gaehnen', 'niesen', 'strecken'] }],
  ['aschehund', 1.208, { form: 'hund', fur: '#4e4542', belly: '#5e5550', eye: '#ff7a2a', glow: 1, ash: '#8a8078', fell: { maehne: 0, kamm: 0, backen: 0.6, kurz: 0.7, rute: 0.5, hosen: 0.6, bauch: 0.6 }, schlapp: 1, gesten: ['schnuppern', 'wedeln', 'kratzen', 'schuetteln', 'sitzen', 'gaehnen', 'niesen', 'strecken'] }],
  ['wolf', 1.304, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#7d8188', belly: '#c4c7cb', ruff: '#a4a8ad', eye: '#d8a03a' }],
  ['nebelwolf', 1.304, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#7b8392', belly: '#989fac', ruff: '#8b92a0', eye: '#bfe8ff', glow: 1 }],
  ['eiswolf', 1.449, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#c8d8e8', belly: '#f4f8fc', ruff: '#ffffff', eye: '#3ab0ff', glow: 1 }],
  ['i_gletscherwolf', 1.449, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#9fc8e8', belly: '#f4f8fc', ruff: '#ffffff', eye: '#7af0ff', glow: 1 }],
  ['mitternachtswolf', 1.449, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#5c698a', belly: '#697390', ruff: '#8a9ad8', eye: '#9ab0ff', glow: 1 }],
  ['moorwolf', 1.425, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#4a5a4a', belly: '#6a7a5a', mane: '#2a3a2a', eye: '#9be07a', glow: 1, algae: '#4f6430' }],
  ['i_moorhund', 1.425, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#3e4a2e', belly: '#6a7a5a', mane: '#2a3a2a', eye: '#c8ff4a', glow: 1, algae: '#4f6430' }],
  ['leerenwolf', 1.497, { form: 'wolf', gesten: TIE_WOLFG3, fur: '#2a2848', belly: '#3e3a64', ruff: '#5a5490', mane: '#1a1830', eye: '#c8b8ff', glow: 1 }],
  ['alphawolf', 1.594, { form: 'leitwolf', gesten: TIE_WOLFG3, fur: '#43484f', belly: '#8d9196', mane: '#25292e', eye: '#ff3a2a', glow: 1, scar: 1 }],
  ['nachtleitwolf', 1.594, { form: 'leitwolf', gesten: TIE_WOLFG3, fur: '#292b35', belly: '#3f414a', mane: '#4a4a7a', eye: '#9aa8ff', glow: 1, scar: 1 }],
  ['schattenwolf', 1.425, { form: 'leitwolf', gesten: TIE_WOLFG3, fur: '#262a3a', belly: '#3e4458', ruff: '#4a5470', mane: '#1a1e2a', eye: '#7ad8ff', glow: 1, scar: 1 }],
  ['frostschatten', 1.473, { form: 'leitwolf', gesten: TIE_WOLFG3, fur: '#5a6a8a', belly: '#9aaccc', ruff: '#c8d8f0', mane: '#3a4a6a', eye: '#c8f4ff', glow: 1 }],
  ['knochenwolf', 1.473, { form: 'leitwolf', gesten: TIE_WOLFG3, fur: '#d8d0b8', belly: '#b8b098', ruff: '#a8a088', mane: '#8a8270', eye: '#8fe36a', glow: 1, scar: 1 }],
  ['warg', 1.811, { form: 'warg', fur: '#2e2a2a', belly: '#4a4444', mane: '#141010', eye: '#ff6a2a', glow: 1, scar: 1, ash: '#8a8484' }],
  ['steppenwarg', 1.811, { form: 'warg', fur: '#402624', belly: '#4a2f2d', mane: '#371d1a', eye: '#ff4a3a', glow: 1, scar: 1, ash: '#8a8484' }],
  ['fuchs', 1.147, { form: 'fuchs', gesten: TIE_FUCHSG3, fur: '#c8682a', belly: '#f4ece0', snout: '#f4ece0', tailTip: '#f8f4ec', earBack: '#2a1a14', socks: '#2a1a14', eye: '#d8a03a', fell: { maehne: 0.62, kurz: 0.8, rute: 1.25, hosen: 0.7, bauch: 0.8 }, auge: { schlitz: 0.6 } }],
  ['daemmerfuchs', 1.147, { form: 'fuchs', gesten: TIE_FUCHSG3, fur: '#56465d', belly: '#5f6182', snout: '#5f6182', tailTip: '#c8c8ff', earBack: '#2a1a14', socks: '#2a1a14', eye: '#bfd0ff', glow: 1, fell: { maehne: 0.62, kurz: 0.8, rute: 1.25, hosen: 0.7, bauch: 0.8 }, auge: { schlitz: 0.6 } }],
  ['schakal', 1.268, { form: 'schakal', fur: '#c8a060', belly: '#f0e0c0', saddleFur: '#3a3028', tailTip: '#2a221c', eye: '#e8b040', fell: { maehne: 0.55, kurz: 0.85, rute: 0.9, hosen: 0.8, bauch: 0.8 } }],
  ['klippenschakal', 1.268, { form: 'schakal', fur: '#7c6a5a', belly: '#8c8480', saddleFur: '#443d44', tailTip: '#2a221c', eye: '#c8b8ff', glow: 1, fell: { maehne: 0.55, kurz: 0.85, rute: 0.9, hosen: 0.8, bauch: 0.8 } }]
]) tieReg3(id, TIE_HUND3, Object.assign({ h }, C));
for (const [id, h, C] of [
  ['hoellenhund', 1.57, { form: 'hoelle', nurKamm: 1, fur: '#2e2222', belly: '#4a3030', mane: '#d8402a', eye: '#ffb04a', glow: 1, fell: { maehne: 0, kamm: 1.25, backen: 0.6, kurz: 0.6, rute: 0.5, hosen: 0.5, bauch: 0 } }],
  ['blutmaul', 1.57, { form: 'hoelle', nurKamm: 1, fur: '#2b1415', belly: '#35191a', mane: '#c8202a', eye: '#ff6a6a', glow: 1, fell: { maehne: 0, kamm: 1.25, backen: 0.6, kurz: 0.6, rute: 0.5, hosen: 0.5, bauch: 0 } }],
  ['hyaene', 1.328, { form: 'hyaene', fur: '#a08a62', belly: '#c8b890', snout: '#3a2e22', mane: '#4a3a28', spots: '#3a2e20', eye: '#d8a03a', fell: { maehne: 0.6, kamm: 1.15, backen: 0.5, kurz: 0.85, rute: 0.8, hosen: 0.5, bauch: 0.6 } }],
  ['aashyaene', 1.328, { form: 'hyaene', fur: '#94876e', belly: '#a69b83', snout: '#665d51', mane: '#6d6354', spots: '#665d50', eye: '#e8e0c8', glow: 1, fell: { maehne: 0.6, kamm: 1.15, backen: 0.5, kurz: 0.85, rute: 0.8, hosen: 0.5, bauch: 0.6 } }],
  ['grabhyaene', 1.377, { form: 'hyaene', fur: '#4a4438', belly: '#6a6050', snout: '#1a1610', mane: '#1e1a14', spots: '#1a1612', eye: '#ff6a3a', glow: 1, fell: { maehne: 0.6, kamm: 1.15, backen: 0.5, kurz: 0.85, rute: 0.8, hosen: 0.5, bauch: 0.6 } }]
]) tieReg3(id, TIE_HUNDK3, Object.assign({ h, fellArt: C.form }, C));
