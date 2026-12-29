'use strict';
// Greife in 3D (seit 16.88): der Sturmgreif der Himmelsterrassen und sein Fürst Kaelos. Bis 16.87 war der Sturmgreif ein
// Löwe mit Mähne und angesetzten Flügeln, Kaelos sogar ein Drache mit Schuppen und Lederhaut. Jetzt sind beide echte
// Greife: Adlerkopf mit Hakenschnabel, Lidern und aufstellbarem Schopf, Hals, Brust und Schultern voller einzelner
// Federn, vorn die gelben Fänge eines Greifvogels, hinten Rumpf, Tatzen und Quastenschwanz eines Löwen.
// Leib und Skelett kommen aus dem Netz der Großdrachen (drei-grossdrache.js) in eigenen Maßen, ohne dessen Kopf, Zacken,
// Bauchplatten und Flughaut. Die Schwungfedern liegen dort, wo beim Drachen die Flughaut liegt, und haben dieselben
// Gewichte: So falten, schlagen und liegen sie wie eine echte Schwinge. Bewegung: drei-grossdrache-gang.js, dazu hier
// Sprung, Fanghieb, Schnabelhieb und Böe, der ruckende Blick eines Vogels und eigene Ruhegesten.

// --- Wuchs (Maße gegenüber dem Großdrachen, siehe gdrWuchs3) ------------------------------------------------------
// Schwinge eines Adlers statt der eines Drachen: Gelenke vom Schultergelenk aus, F je Finger [Mitte, Spitze] vom
// Handgelenk aus (vorderste Handschwinge … letzte vor den Armschwingen)
const GRE_SCHWINGE3 = {
  S: [0.03, 0.03, 0], E: [0.66, 0.36, -0.22], W: [1.44, 0.52, 0.2],
  F: [[[0.98, 0.13, -0.16], [2.0, 0.02, -0.52]], [[0.88, 0.08, -0.48], [1.76, -0.08, -1.16]], [[0.6, 0.01, -0.78], [1.18, -0.18, -1.62]], [[0.22, -0.04, -0.84], [0.34, -0.24, -1.62]]]
};
// Zusatzknochen am Ellbogen (links, rechts): Er sitzt am Unterarm, schaut aber immer nach hinten wie die Federn dort. So
// behalten die Armschwingen beim Falten ihre Wurzel am Arm und schieben sich wie ein Fächer übereinander.
const GRE_ELL = [58, 59];
const greSp3 = (b) => (b === GRE_ELL[0] ? GRE_ELL[1] : GDR_SPIEGEL[b]);
// angelegt: Oberarm nach hinten oben zum Ellbogen (der First), Unterarm außen wieder nach vorn unten, Hand zurück
const GRE_FALTEN3 = {
  arm: [0.1, 0.2, -0.97], armN: [0.3, 0.95, 0], unter: [0.13, -0.32, 0.94], unterN: [0.75, 0.66, 0], hand: [0.03, -0.16, -0.98],
  m1: [[0.06, -0.3, -0.95], [0.06, -0.27, -0.96], [0.05, -0.23, -0.97], [0.03, -0.17, -0.98]], m2: [[-0.12, -0.22, -0.97], [-0.11, -0.2, -0.97], [-0.1, -0.18, -0.98], [-0.09, -0.14, -0.98]], nq: [[0.96, 0.26, 0], [0.94, 0.34, 0], [0.88, 0.47, 0], [0.76, 0.65, 0]], ell: GRE_ELL
};
const GRE_WUCHS3 = {
  greif: { id: 'greif', rumpf: [0.82, 0.96, 1.02], brust: [0.88, 1.1, 1.12], becken: [0.8, 0.9, 0.98], hals: [0.74, 1.1, 1, 0.62], kopf: [1.16, 1.16], rute: [0.64, 0.5, 0.34], vorn: [1.02, 0.84], hinten: [0.98], fuss: 1.08, schulter: 1.05, fl: GRE_SCHWINGE3, falten: GRE_FALTEN3 },
  fuerst: { id: 'fuerst', rumpf: [0.84, 1, 1.04], brust: [0.92, 1.18, 1.2], becken: [0.82, 0.92, 1], hals: [0.86, 1.16, 1, 0.72], kopf: [1.12, 1.12], rute: [0.74, 0.54, 0.38], vorn: [1.05, 0.92], hinten: [1.02], fuss: 1.12, schulter: 1.1, fl: GRE_SCHWINGE3, falten: GRE_FALTEN3 }
};

// --- Leib -------------------------------------------------------------------------------------------------------------
// Hauptknochen je Ecke
function greHaupt3(q) {
  const h = new Uint8Array(q.n);
  for (let i = 0; i < q.n; i++) { let b = 0; for (let k = 1; k < 4; k++) if (q.sw[i * 4 + k] > q.sw[i * 4 + b]) b = k; h[i] = q.si[i * 4 + b]; }
  return h;
}
const GRE_VORN3 = new Set([GDR.upFL, GDR.loFL, GDR.pwFL, GDR.toFL, GDR.upFR, GDR.loFR, GDR.pwFR, GDR.toFR]);
// was vom Drachen wegfällt: Kopf und obere Halsglieder, die ganze Schwinge
const GRE_WEG3 = new Set([GDR.head, GDR.jaw, GDR.lidL, GDR.lidR, GDR.hals[3], GDR.hals[4], ...GDR.arm, ...GDR.unter, ...GDR.hand, ...GDR.f[0], ...GDR.f[1], ...GDR.g[0], ...GDR.g[1]]);
// Netz des Greifs (einmal je Feinheit aus dem des Großdrachen): Rücken ohne Zacken geschlossen, hinten Tatzen ohne Krallen
function greNetz3(fern) {
  const name = fern ? 'greif_fern' : 'greif';
  if (GDR_NETZ3.has(name)) return name;
  const o = gdrNetz3(fern ? 'grossdrache_fern' : 'grossdrache'), h = greHaupt3(o), pos = o.pos.slice(), nor = o.nor.slice(), I = o.leib, L = [];
  const M = new Uint8Array(o.n), raus = new Uint8Array(o.n), vorn = new Uint8Array(o.n), weich = new Set();
  for (let i = 0; i < o.n; i++) { const m = M[i] = o.mask[i * 5]; raus[i] = GRE_WEG3.has(h[i]) || (m > 0 && m !== 3) ? 1 : 0; vorn[i] = GRE_VORN3.has(h[i]) ? 1 : 0; }
  // Zacken: ihre Ecken nach Zusammenhang sammeln. Auf der Mittellinie schließt sich der Schlitz, an Fersen und Ellbogen
  // schrumpft der Fuß der Zacke auf einen Punkt
  const zg = new Int32Array(o.n).fill(-1), wz = (i) => { while (zg[i] !== i) i = zg[i] = zg[zg[i]]; return i; };
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k], b = I[k + 1], c = I[k + 2];
    if (M[a] !== 2 && M[b] !== 2 && M[c] !== 2) continue;
    if (zg[a] < 0) zg[a] = a;
    if (zg[b] < 0) zg[b] = b;
    if (zg[c] < 0) zg[c] = c;
    const r = wz(a);
    zg[wz(b)] = r; zg[wz(c)] = r;
  }
  const zs = new Map();
  for (let i = 0; i < o.n; i++) if (zg[i] >= 0 && M[i] === 0) { const w = wz(i), Z = zs.get(w) || [0, 0, 0, 0, 0, 0, 0]; if (!Z[0]++) zs.set(w, Z); for (let c = 0; c < 3; c++) { Z[1 + c] += pos[i * 3 + c]; Z[4 + c] += nor[i * 3 + c]; } }
  for (let i = 0; i < o.n; i++) if (zg[i] >= 0 && M[i] === 0) {
    const Z = zs.get(wz(i)), j = i * 3;
    if (Math.abs(Z[1] / Z[0]) < 0.08) { pos[j] = 0; const l = Math.hypot(nor[j + 1], nor[j + 2]) || 1; nor[j] = 0; nor[j + 1] /= l; nor[j + 2] /= l; continue; }
    const l = Math.hypot(Z[4], Z[5], Z[6]) || 1;
    for (let c = 0; c < 3; c++) { pos[j + c] = Z[1 + c] / Z[0]; nor[j + c] = Z[4 + c] / l; }
  }
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k], b = I[k + 1], c = I[k + 2];
    if (raus[a] || raus[b] || raus[c]) continue;
    if (M[a] === 3 && !vorn[a]) weich.add(a);
    if (M[b] === 3 && !vorn[b]) weich.add(b);
    if (M[c] === 3 && !vorn[c]) weich.add(c);
    L.push(a, b, c);
  }
  // Krallen der Hinterfüße einschmelzen: jede ihrer Ecken wandert in die Mitte ihrer Nachbarn, bis die Zehen rund sind
  if (weich.size) {
    const nb = new Map();
    for (const i of weich) nb.set(i, new Set());
    for (let k = 0; k < L.length; k += 3) for (let a = 0; a < 3; a++) { const S = nb.get(L[k + a]); if (S) S.add(L[k + ((a + 1) % 3)]).add(L[k + ((a + 2) % 3)]); }
    const N = [...nb].map(([i, S]) => [i, [...S]]);
    for (let z = 0; z < 60; z++) for (const [i, S] of N) for (let c = 0; c < 3; c++) { let p = 0, n = 0; for (const j of S) { p += pos[j * 3 + c]; n += nor[j * 3 + c]; } pos[i * 3 + c] = p / S.length; nor[i * 3 + c] = n / S.length; }
  }
  // nur die gebrauchten Ecken behalten
  const neu = new Int32Array(o.n).fill(-1), alt = [], idx = new Uint16Array(L.map((i) => (neu[i] < 0 ? (neu[i] = alt.push(i) - 1) : neu[i]))), n = alt.length;
  const nimm = (A, s, T) => { const r = new T(n * s); for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) r[i * s + c] = A[alt[i] * s + c]; return r; };
  GDR_NETZ3.set(name, { n, pos: nimm(pos, 3, Float32Array), nor: nimm(nor, 3, Float32Array), si: nimm(o.si, 4, Uint8Array), sw: nimm(o.sw, 4, Float32Array), mask: nimm(o.mask, 5, Uint8Array), idx, leib: Array.from(idx), haut: [] });
  return name;
}
// Anteil Gefieder (1) gegen Fell (0) an einer Stelle des unveränderten Netzes: Brust und Hals gefiedert, hinter den Rippen
// läuft das Gefieder in Zungen aus; Vorderläufe bis über den Ellbogen
function greGefieder3(x, y, z, vorn) {
  const zack = 0.16 * (gdrRausch3(Math.abs(x) * 5 + 3, y * 5, 7) - 0.5);
  return vorn ? 1 : hautStufe3(-0.16, 0.06, z + zack + 0.14 * (y - 1.2));
}
// Farben je Ecke: Fell hinten (Rücken dunkler, Bauch hell), unter den Federn deren Grundfarbe, unten die gelben Läufe
function greFarben3(q, q0, C, haupt) {
  const n = q.n, col = new Float32Array(n * 3), haut = new Uint8Array(n * 4), glanz = new Uint8Array(n);
  const F = {}, f = (k) => F[k] || (F[k] = new THREE.Color(C[k]));
  const c = new THREE.Color(), d = new THREE.Color(), y0 = 0.5;
  for (let i = 0; i < n; i++) {
    const x = Math.abs(q0.pos[i * 3]), y = q0.pos[i * 3 + 1], z = q0.pos[i * 3 + 2], w = q.mask[i * 5], v2 = q.mask[i * 5 + 2] / 255, ao = w === 3 ? 1 : q.mask[i * 5 + 4] / 255, h = haupt[i], vorn = GRE_VORN3.has(h), ny = q0.nor[i * 3 + 1];
    const m = gdrRausch3(x * 3.1, y * 3.1, z * 2.6), m2 = gdrRausch3(x * 8.3 + 9, y * 8.3, z * 7.1);
    let hx = 1, gl = 0.08, k = 0.62 + 0.42 * ao;
    if (w === 3 && vorn) {
      // Krallen
      c.copy(f('kralle')).lerp(f('kralleTop'), hautStufe3(0.1, 0.8, q.mask[i * 5 + 1] / 255) * 0.6);
      hx = 0; gl = 0.75; k = 1;
    } else {
      // Fell
      c.copy(f('fell')).lerp(f('fellTop'), Math.max(0, Math.min(1, 0.1 + 0.55 * Math.max(0, ny) + 0.3 * (m - 0.5) + 0.25 * (m2 - 0.5))));
      c.lerp(f('bauch'), 0.85 * Math.min(1, v2 * 1.1 + 0.5 * Math.max(0, -ny)));
      const g = greGefieder3(x, y, z, vorn);
      if (g > 0) {
        d.copy(f('unter'));
        c.lerp(d, g);
        hx = 1 - 0.7 * g;
      }
      // Läufe eines Greifvogels
      if (vorn && y < y0 + 0.08) {
        const l = hautStufe3(y0 + 0.05, y0 - 0.02, y + 0.05 * (m2 - 0.5));
        d.copy(f('lauf')).lerp(f('laufD'), 0.5 * hautStufe3(0.35, 0.75, 0.5 + 0.5 * Math.sin(y * 78 + 1.5 * z)) + 0.25 * m2);
        c.lerp(d, l);
        hx *= 1 - l; gl += 0.25 * l;
      }
    }
    col[i * 3] = Math.min(1, c.r * k); col[i * 3 + 1] = Math.min(1, c.g * k); col[i * 3 + 2] = Math.min(1, c.b * k);
    haut[i * 4] = Math.max(0, hx) * 255; haut[i * 4 + 3] = 255;
    glanz[i] = gl * 255;
  }
  return { col, haut, glanz };
}

// --- Schwinge -----------------------------------------------------------------------------------------------------------
// Fläche der linken Schwinge in Ruhe (ausgebreitet): u 0…1 Handschwingen (Finger 1 → 4), 1…2 Armschwingen (Handgelenk →
// Schulter); t 0 (Ansatz) … 1 (Spitze), t < 0 die Flughaut vor dem Arm bis zur Vorderkante. ort(u, t) und gew(u, t)
function greFlaeche3(W) {
  const F = W.g.fl, S = F.S, E = F.E, H = F.W, FI = [1, 2, 3, 4].map((i) => F['F' + i]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const [w1, w2, hand, fi, gi] = [GDR.arm[0], GDR.unter[0], GDR.hand[0], GDR.f[0], GDR.g[0]];
  const bez = (i, u) => { const [m, t] = FI[i], a = (1 - u) * (1 - 2 * u), b = 4 * u * (1 - u), c = u * (2 * u - 1); return [0, 1, 2].map((k) => H[k] * a + m[k] * b + t[k] * c); };
  const flW = (z) => hautStufe3(-0.62, -0.2, z), flZ = (a) => 0.2 - 1.05 * a;
  // Linie an der Flanke, knapp über den Federn des Leibs
  const flanke = (a) => { const z = flZ(a), p = [0.36 - 0.04 * a, 1.56 - 0.06 * hautStufe3(0, 0.7, a), z]; return a <= 0 ? S : mix(W.pt(GDR.body, p), W.pt(GDR.chest, p), flW(z)); };
  const arm = (b) => (b < 0.5 ? mix(H, E, b * 2) : mix(E, S, b * 2 - 1));
  const ende = FI[3][1], hin = flanke(1), tief = Math.hypot(ende[0] - H[0], ende[1] - H[1], ende[2] - H[2]);
  const rand = (b) => { const p = mix(ende, hin, b), s = Math.sin(Math.PI * b); return [p[0], p[1] + 0.04 * s, p[2] - 0.02 * tief * s]; };
  const kante = (b) => { const p = arm(b), s = Math.pow(Math.sin(Math.PI * bwKlemm(b, 0, 1)), 0.7); return [p[0], p[1] - 0.05 * s, p[2] + 0.07 + 0.2 * s]; };
  const ansatz = (s) => bez(0, 0.36 * Math.pow(1 - s, 1.25));
  const ort = (u, t) => {
    if (u <= 1) {
      const f = Math.max(0, u) * 3, j = Math.min(2, Math.floor(f)), p = mix(bez(j, t), bez(j + 1, t), f - j), a = ansatz(Math.max(0, u)), k = (1 - t) * (1 - t);
      return [p[0] + (a[0] - H[0]) * k, p[1] + (a[1] - H[1]) * k, p[2] + (a[2] - H[2]) * k];
    }
    const b = u - 1;
    if (t < 0) { const p = mix(arm(b), kante(b), -t); p[1] += 0.05 * Math.sin(Math.PI * b) * Math.sin(-Math.PI * t); return p; }
    const c0 = arm(b), c1 = rand(b), d0 = bez(3, t), d1 = flanke(t), o = [0, 0, 0];
    for (let k = 0; k < 3; k++) o[k] = (1 - t) * c0[k] + t * c1[k] + (1 - b) * d0[k] + b * d1[k] - ((1 - t) * (1 - b) * H[k] + (1 - t) * b * S[k] + t * (1 - b) * ende[k] + t * b * hin[k]);
    o[1] += 0.1 * Math.sin(Math.PI * b) * Math.sin(Math.PI * Math.pow(Math.min(1, t), 0.8));
    return o;
  };
  const fw = (i, a, k, L) => { const b = hautStufe3(0.36, 0.64, a), h = 1 - hautStufe3(0, 0.1, a); L.push([hand, h * k], [fi[i], (1 - h) * (1 - b) * k], [gi[i], (1 - h) * b * k]); };
  const gew = (u, t) => {
    const L = [];
    if (u <= 1) {
      const s = Math.max(0, u), f = s * 3, j = Math.min(2, Math.floor(f)), r = f - j, k = 1 - hautStufe3(0, 0.3, t), q = Math.pow(1 - s, 1.5);
      fw(j, t, (1 - r) * (1 - k), L); fw(j + 1, t, r * (1 - k), L);
      L.push([fi[0], k * q], [hand, k * (1 - q)]);
      return L;
    }
    const b = u - 1;
    if (t < 0) {
      const x = hautStufe3(0.42, 0.58, b), c = 0.6 * hautStufe3(0.88, 1, b), v = 0.5 * (1 - hautStufe3(0, 0.1, b));
      L.push([w2, (1 - x) * (1 - v)], [hand, v], [w1, x * (1 - c)], [GDR.chest, c]);
      return L;
    }
    // Wurzeln auf dem Arm: zwischen Handgelenk (letzte Handschwinge), Ellbogen und Schulter geradlinig verteilt
    const e = b < 0.5 ? 1 - b * 2 : 0, r = b < 0.5 ? 0 : b * 2 - 1, k = flW(flZ(t));
    if (e > 0) fw(3, t, e, L);
    L.push([GRE_ELL[0], 1 - e - r], [GDR.body, (1 - k) * r], [GDR.chest, k * r]);
    return L;
  };
  return { ort, gew, arm, kante, ansatz };
}
// Halbmesser des befiederten Arms an der Stelle u, und wie hoch er dort über der Fläche steht (a = t)
const greArmR3 = (u) => (u >= 1 ? 0.07 + 0.075 * hautStufe3(0, 1, u - 1) : 0.022 + 0.05 * u * u);
const greArmH3 = (u, a) => { const r = greArmR3(u), x = Math.abs(a) * (a < 0 ? 0.24 : 1.2); return x < r ? Math.sqrt(r * r - x * x) : 0; };
// Eine Feder auf der Schwinge: von t0 bis t1 an der Stelle u; w halbe Breite, o: m Abschnitte, hub (über der Fläche),
// kipp (Außenkante hoch), schmal, spitz, seite (1 nur oben, -1 nur unten), du (Schwung zum Leib), farbe
function greFeder3(E, F, sx, u, t0, t1, w, o) {
  const lt = !!o.leicht, T = lt ? [0, 0.38, 0.8, 1] : BGW_FT3[o.m || 4], m = T.length - 1, sp = 2.6 - 1.5 * (o.spitz == null ? 0.4 : o.spitz), du = o.du || 0, kipp = o.kipp || 0;
  const R = [];
  for (let j = 0; j <= m; j++) {
    const t = T[j], a = t0 + (t1 - t0) * t, uu = u + du * t * t, e = 0.02, p = F.ort(uu, a), p1 = F.ort(uu, a + e), p0 = F.ort(uu, a - (t0 < 0 || a > e ? e : 0)), u1 = Math.min(uu <= 1 ? 1 : 2, uu + e), u0 = Math.max(uu <= 1 ? 0 : 1, uu - e), q1 = F.ort(u1, a), q0 = F.ort(u0, a);
    const d = bgwNorm3([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]);
    let x = [q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]];
    const k = x[0] * d[0] + x[1] * d[1] + x[2] * d[2];
    x = bgwNorm3([x[0] - d[0] * k, x[1] - d[1] * k, x[2] - d[2] * k]);
    // Oberseite: d nach hinten, x zum Leib (−x) → n = x × d … nach oben gerichtet
    let n = [x[1] * d[2] - x[2] * d[1], x[2] * d[0] - x[0] * d[2], x[0] * d[1] - x[1] * d[0]];
    if (n[1] < 0) n = [-n[0], -n[1], -n[2]];
    const b = w * (0.3 + 0.7 * hautStufe3(-0.05, 0.3, t)) * (t < 0.6 ? 1 : Math.max(0.05, Math.pow(1 - Math.pow((t - 0.6) / 0.4, sp), 0.75))) * (o.breit ? o.breit(t) : 1);
    R.push({ t, p, x, n, b, h: (o.hub || 0) * (o.hubEnde == null ? 1 : 1 + (o.hubEnde - 1) * t) + (o.arm ? o.arm * greArmH3(uu, a) : 0), G: F.gew(uu, a) });
  }
  const M = (b) => (sx > 0 ? b : greSp3(b));
  for (const s of o.seite ? [o.seite] : [1, -1]) {
    const base = E.pos.length / 3;
    for (const r of R) {
      const G = r.G.map(([b, k]) => [M(b), k]);
      for (const i of lt ? (r.t > 0 && r.t < 1 ? [-1, 1] : [0]) : [-1, 0, 1]) {
        const br = i * r.b * (o.schmal && i === o.schmal ? 0.55 : 1), h = r.h + (i || lt ? 0 : 0.14 * r.b * s) - i * kipp * r.b;
        E.pos.push(sx * (r.p[0] + r.x[0] * br + r.n[0] * h), r.p[1] + r.x[1] * br + r.n[1] * h, r.p[2] + r.x[2] * br + r.n[2] * h);
        const f = bgwNorm3([r.n[0] * s + r.x[0] * i * 0.45, r.n[1] * s + r.x[1] * i * 0.45, r.n[2] * s + r.x[2] * i * 0.45]);
        E.nor.push(sx * f[0], f[1], f[2]);
        o.farbe(r.t, lt ? i || 1 : i, s, _gfC);
        E.cl.push(Math.min(1, _gfC.r), Math.min(1, _gfC.g), Math.min(1, _gfC.b));
        aelPushW3(E.si, E.sw, G);
        E.ha.push(0, 0, 0, 255);
        E.sh.push(Math.round(255 * (o.glanz == null ? 0.2 : o.glanz)));
      }
    }
    if (lt) { bgwLeichtI3(E, base, s * sx < 0); continue; }
    for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < 2; i++) {
      const a = base + j * 3 + i, e = a + 3;
      if (s * sx > 0) E.idx.push(a, e + 1, a + 1, a, e, e + 1); else E.idx.push(a, a + 1, e + 1, a, e + 1, e);
    }
  }
}
function* greFluegel3(Q, sx) {
  const { A, id, W, C, fern } = Q, F = Q.F, q = sx > 0 ? 0 : 1, m = (p) => [sx * p[0], p[1], p[2]];
  const rnd = (i, z = 0) => bkoZufall3(i * 7 + z * 41 + (sx > 0 ? 3 : 91)), [w1, w2, hd, f1] = [GDR.arm[q], GDR.unter[q], GDR.hand[q], GDR.f[q][0]];
  // --- Arm: Schulter, Ellbogen, Handgelenk, Hand ---
  const fl = W.g.fl, P = [bsLerp3(fl.S, fl.E, -0.12), bsLerp3(fl.S, fl.E, 0.3), bsLerp3(fl.S, fl.E, 0.7), fl.E, bsLerp3(fl.E, fl.W, 0.4), bsLerp3(fl.E, fl.W, 0.85), F.ansatz(0.8), F.ansatz(0.3), F.ansatz(0)];
  bkoZug3(A, id + ':schwingarm' + sx, P.map(m), (v) => 0.115 * Math.pow(1 - v, 0.7) + 0.024, 18, 8, {
    col: () => C.deck, haut: 0, mat: 'face', noShadow: true,
    gew: (v, p) => { const x = Math.abs(p.x), sE = fl.E[0], sW = fl.W[0], sS = fl.S[0]; if (x < sS + 0.14) { const k = hautStufe3(sS - 0.05, sS + 0.14, x); return [[GDR.chest, 1 - k], [w1, k]]; } if (x < sE + 0.1) { const k = hautStufe3(sE - 0.1, sE + 0.1, x); return [[w1, 1 - k], [w2, k]]; } if (x < sW + 0.1) { const k = hautStufe3(sW - 0.1, sW + 0.1, x); return [[w2, 1 - k], [hd, k]]; } const k = hautStufe3(sW + 0.05, sW + 0.4, x); return [[hd, 1 - k], [f1, k]]; }
  });
  // --- Schwungfedern: zehn an der Hand, elf am Arm; die äußeren vorn schmal, sodass sie sich wie Finger spreizen ---
  const nH = 10, nA = fern ? 10 : 11, kF = C.federB || 1;
  bgwGefieder3(A, id + ':schwingen' + sx, (E) => {
    for (let i = 0; i < nH; i++) {
      const s = i / (nH - 1), r = rnd(i), a = Math.pow(1 - s, 0.8);
      greFeder3(E, F, sx, s * 0.985, 0, 0.985 + 0.03 * r - 0.03 * s, (fern ? 0.155 : 0.145) * kF, { m: 6, leicht: fern, kipp: 0.16, hub: -0.012, du: 0.02 * (1 - s), schmal: -1, spitz: 0.35 + 0.4 * a, breit: (t) => 1 - 0.3 * a * hautStufe3(0.48, 0.7, t), glanz: 0.2, farbe: harFarbe3(C, { band: fern ? 0 : C.baender == null ? 5.2 : C.baender, ph: 0.12, spitze: 0.92, ab: 0.62, hell: 0.94 + 0.12 * r }) });
    }
    for (let i = 0; i < nA; i++) {
      const b = 0.05 + (0.9 * i) / (nA - 1), r = rnd(i, 2);
      greFeder3(E, F, sx, 1 + b, 0, 0.98 + 0.05 * r, (fern ? 0.155 : 0.135) * kF, { m: 6, leicht: fern, kipp: 0.16, hub: -0.004, schmal: -1, spitz: 0.18, glanz: 0.18, farbe: harFarbe3(C, { band: fern ? 0 : C.baender == null ? 5.2 : C.baender, ph: 0.12, spitze: 0.85, ab: 0.74, hell: 0.94 + 0.12 * r }) });
    }
  }, C.hell ? { mat: 'face' } : {});
  yield;
  // --- Deckfedern in Reihen, oben und unten ---
  const D = { col: C.deck, unten: C.deckU || C.featherB, tip: C.deckTip || C.featherTip };
  const reihe = (E, n, t0, l, w, seite, hub, o) => {
    for (let i = 0; i < n; i++) {
      const x = (i + (o.v || 0)) / (n - 1 + (o.v ? 1 : 0)), u = o.von + (o.bis - o.von) * x, r = rnd(i, n + (seite > 0 ? 1 : 2) + Math.round(t0 * 50));
      if (t0 < 0 && u < 1.02) continue;
      const lu = l * (u < 1 ? 0.92 : 1), farbe = harFarbe3(C, { col: seite > 0 ? o.col || D.col : D.unten, unten: D.unten, band: fern ? 0 : o.band || 0, ph: 0.05, kraft: 0.4, tip: o.tip || D.tip, spitze: o.sp == null ? 0.45 : o.sp, ab: 0.55, hell: (o.hell || 1) * (0.93 + 0.14 * r) });
      greFeder3(E, F, sx, u, t0, t0 + lu * (0.93 + 0.14 * r), w * kF, { m: 3, leicht: fern, seite, hub: seite * hub, hubEnde: 1.4, arm: seite * 0.95, kipp: 0.1, spitz: 0.14, farbe: (t, j, s, c) => farbe(t, j, seite, c) });
    }
  };
  bgwGefieder3(A, id + ':deck' + sx, (E) => {
    for (const s of [1, -1]) {
      if (fern) {
        if (s < 0) { reihe(E, 11, 0, 0.42, 0.18, s, 0.016, { von: 0.02, bis: 1.9 }); reihe(E, 7, -0.98, 1.05, 0.15, s, 0.022, { von: 1.0, bis: 1.86 }); continue; }
        reihe(E, 17, 0.03, 0.42, 0.145, s, 0.014, { von: 0.02, bis: 1.96 });
        reihe(E, 16, 0.0, 0.3, 0.13, s, 0.024, { von: 0.02, bis: 1.96, v: 0.5, sp: 0.55, hell: 1.03 });
        reihe(E, 14, -0.18, 0.32, 0.118, s, 0.034, { von: 0.04, bis: 1.96, hell: 1.06 });
        reihe(E, 10, -0.98, 0.95, 0.11, s, 0.034, { von: 1.0, bis: 1.97, hell: 1.09 });
        continue;
      }
      if (s < 0) {
        // Unterseite: gröber, sie ist nur bei offener Schwinge zu sehen
        reihe(E, 16, 0.02, 0.42, 0.15, s, 0.014, { von: 0.02, bis: 1.9 });
        reihe(E, 13, 0, 0.27, 0.13, s, 0.026, { von: 0.02, bis: 1.86, v: 0.5 });
        reihe(E, 9, -0.98, 1.05, 0.12, s, 0.02, { von: 1.0, bis: 1.86 });
        continue;
      }
      reihe(E, 24, 0.03, 0.42, 0.108, s, 0.014, { von: 0.02, bis: 1.96, band: 2.4 });
      reihe(E, 23, 0.0, 0.3, 0.098, s, 0.024, { von: 0.02, bis: 1.96, v: 0.5, sp: 0.6, hell: 1.04 });
      reihe(E, 21, -0.18, 0.32, 0.088, s, 0.034, { von: 0.04, bis: 1.96, hell: 1.08 });
      reihe(E, 14, -0.98, 0.95, 0.085, s, 0.03, { von: 1.0, bis: 1.97, hell: 1.12 });
    }
  }, { mat: 'face' });
}

// --- Kopf eines Adlers (Kopf-Koordinaten wie beim Großdrachen, Schnabel nach vorn) ----------------------------------------
const GRE_KT3 = [[0, -0.12, 0.05, 0.05, 0.07], [0.04, -0.095, 0.11, 0.11, 0.13], [0.12, -0.045, 0.165, 0.162, 0.185], [0.2, -0.015, 0.186, 0.172, 0.2], [0.32, 0.008, 0.19, 0.172, 0.2], [0.5, 0.018, 0.18, 0.162, 0.19], [0.66, 0.016, 0.154, 0.138, 0.168], [0.8, 0.006, 0.118, 0.106, 0.14], [0.92, -0.004, 0.086, 0.08, 0.106], [1, -0.012, 0.066, 0.062, 0.086]];
const GRE_AUGE3 = [0.139, 0.052, 0.185], GRE_AUGE_R = 0.55, GRE_LID3 = [-Math.sin(0.55), Math.cos(0.55), 0.62];
function greKopf3(Q) {
  const { K, id, C, fern, W, rig } = Q, hb = GDR.head, jb = GDR.jaw;
  const z = (v) => -0.22 + 0.565 * v, pt = (v, k) => { const a = k * BGW_TAU, c = Math.cos(a), s = Math.sin(a); return [s * mkrTab3(GRE_KT3, v, 2), mkrTab3(GRE_KT3, v, 1) + c * mkrTab3(GRE_KT3, v, c > 0 ? 3 : 4), z(v)]; };
  const ko = new THREE.Color(C.kopf), kt = new THREE.Color(C.kopfTop || C.kopf), wa = new THREE.Color(C.wange || C.kopf), st = new THREE.Color(C.strich);
  // --- Schädel; das Kinn geht mit dem Unterschnabel ---
  const kinn = (v, k) => { const a = Math.abs(k > 0.5 ? k - 1 : k) * 360; return 0.85 * hautStufe3(112, 150, a) * hautStufe3(0.3, 0.8, v); };
  K(mkrRinge3(id + ':kopf', fern ? 8 : 16, fern ? 10 : 20, pt, (c, v, k) => {
    const a = Math.abs(k > 0.5 ? k - 1 : k) * 360;
    c.copy(wa).lerp(kt, 1 - hautStufe3(48, 84, a));
    c.lerp(ko, 0.35);
    // dunkler Zügel zwischen Auge und Schnabel, Strich hinter dem Auge
    c.lerp(st, 0.75 * Math.exp(-(((a - 74) / 13) ** 2)) * hautStufe3(0.36, 0.6, v) * (1 - 0.5 * hautStufe3(0.86, 1, v)));
    c.multiplyScalar(0.86 + 0.16 * gdrRausch3(k * 26, v * 9, 4));
  }, (v, k) => { const j = kinn(v, k); return [[hb, 1 - j], [jb, j]]; }, () => 0, 0.08), null, { ao: 0, mat: 'face', noShadow: true });
  // --- Federn auf Scheitel, Schläfen und Wangen ---
  const stelle = (v, k, l, w, o = {}) => [v, k, l, w, o];
  const L = [];
  const zeilen = fern ? [[0.66, 9, 0.14, 0.052], [0.46, 13, 0.17, 0.06], [0.27, 15, 0.2, 0.066], [0.09, 14, 0.24, 0.074]] : [[0.78, 7, 0.1, 0.032], [0.64, 11, 0.115, 0.038], [0.5, 15, 0.13, 0.043], [0.35, 18, 0.15, 0.047], [0.22, 20, 0.17, 0.05], [0.11, 18, 0.19, 0.054], [0.03, 11, 0.21, 0.056]];
  zeilen.forEach(([v, n, l, w], r) => { for (let i = 0; i < n; i++) { const k = (i + (r % 2) * 0.5) / n, a = Math.min(k, 1 - k) * 360; if (v > 0.55 && a > 52 && a < 104) continue; L.push(stelle(v, k, l * (0.9 + 0.2 * bkoZufall3(i * 5 + r)), w)); } });
  bgwGefieder3(K, id + ':kopffedern', (E) => {
    for (const [v, k, l, w] of L) {
      const p = pt(v, k), w0 = Math.min(k, 1 - k) * 360, r = bkoZufall3(v * 91 + k * 57), j = kinn(v, k), p1 = pt(Math.max(0.005, v - 0.05), k), p2 = pt(v + 0.03, k), k1 = pt(v, k + 0.02), k0 = pt(v, k - 0.02);
      // entlang der Fläche nach hinten; Oberseite aus den beiden Tangenten
      let d = bgwNorm3([p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]]);
      const q = [k1[0] - k0[0], k1[1] - k0[1], k1[2] - k0[2]];
      let n = bgwNorm3([d[2] * q[1] - d[1] * q[2], d[0] * q[2] - d[2] * q[0], d[1] * q[0] - d[0] * q[1]]);
      const ab = hautStufe3(0.24, 0.06, v);
      if (ab > 0) { const a = k * BGW_TAU; d = bgwNorm3(bsLerp3(d, [0, -0.34, -0.94], ab)); n = bgwNorm3(bsLerp3(n, [Math.sin(a), Math.cos(a) * 0.94, -Math.cos(a) * 0.34], ab)); }
      bgwFeder3(E, bsAdd3(p, n, -0.004), bsAdd3(bsAdd3(d, n, 0.16), [0, -0.1, -0.12]), n, l, w, { m: 3, leicht: fern, zwei: 0, krumm: 0.12, spitz: 0.55, glanz: 0.12, farbe: harFarbe3(C, { col: w0 < 66 ? C.kopfTop || C.kopf : C.wange || C.kopf, tip: C.kopfTip || C.kopf, spitze: 0.5, ab: 0.45, hell: 0.93 + 0.14 * r }), gew: () => [[hb, 1 - j], [jb, j]] });
    }
  }, { mat: 'face' });
  // Kehlbart unter dem Kinn: verdeckt den Übergang zum Hals und wippt mit dem Unterschnabel
  bgwGefieder3(K, id + ':kehle', (E) => {
    const R = fern ? [[0.24, 5, 0.28, 0.066], [0.42, 5, 0.26, 0.06], [0.6, 4, 0.21, 0.052]] : [[0.2, 6, 0.27, 0.05], [0.36, 7, 0.27, 0.05], [0.52, 6, 0.235, 0.044], [0.68, 4, 0.19, 0.036]];
    R.forEach(([v, n, l, w], j) => { for (let i = 0; i < n; i++) {
      const e = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, k = 0.5 + e * 0.15, p = pt(v, k), r = bkoZufall3(i * 5 + j * 13 + 3), a = k * BGW_TAU, nn = bgwNorm3([Math.sin(a), Math.cos(a) * 0.6, 0.55]), kk = 0.75 * hautStufe3(0.15, 0.6, v);
      bgwFeder3(E, bsAdd3(p, [0, 1, 0], 0.015), [Math.sin(a) * 0.3, -0.8, -0.62 + 0.1 * r], nn, l * (0.88 + 0.24 * r) * (1 - 0.2 * Math.abs(e)), w, { m: 3, leicht: fern, zwei: 0, krumm: 0.16, spitz: 0.6, glanz: 0.12, farbe: harFarbe3(C, { col: C.wange || C.kopf, tip: C.kopfTip || C.kopf, spitze: 0.55, ab: 0.4, hell: 0.92 + 0.14 * r }), gew: () => [[hb, 1 - kk], [jb, kk]] });
    } });
  }, { mat: 'face' });
  // --- Schnabel: Wachshaut, hoher First, langer Haken; Unterschnabel und Mundwinkel am Kiefer ---
  const sb = C.schnabel, sd = C.schnabelD || darker(sb, 0.45), wx = C.wachs, horn = (v) => (v < 0.2 ? wx : mixColor(sb, sd, hautStufe3(0.35, 1, v)));
  bkoZug3(K, id + ':schnabel', [[0, -0.012, 0.29], [0, 0.006, 0.39], [0, -0.008, 0.49], [0, -0.06, 0.572], [0, -0.15, 0.588]], (v) => 0.078 * Math.pow(1 - v, 0.6) + 0.002, 18, 12, { col: horn, gew: () => [[hb, 1]], haut: 0, shine: 0.7, platt: 1.22, zu: 1, noShadow: true });
  bkoZug3(K, id + ':unterschnabel', [[0, -0.088, 0.26], [0, -0.1, 0.35], [0, -0.108, 0.43], [0, -0.104, 0.49]], (v) => 0.054 * Math.pow(1 - v, 0.5) + 0.002, 9, 9, { col: (v) => mixColor(wx, sd, hautStufe3(0.15, 0.7, v)), gew: () => [[jb, 1]], haut: 0, shine: 0.55, platt: 0.62, zu: 1, noShadow: true });
  // Rachen und Zunge
  K(ball(8), C.maul || '#5a1a1c', { bone: jb, p: [0, -0.072, 0.29], s: [0.052, 0.016, 0.1], mat: 'face', haut: 0, noShadow: true });
  if (!fern) {
    K(ball(8), C.zunge || '#b8564e', { bone: jb, p: [0, -0.062, 0.33], s: [0.022, 0.012, 0.09], mat: 'face', haut: 0, noShadow: true });
    for (const sx of BS_SIDES3) {
      bkoZug3(K, id + ':winkel' + sx, [[sx * 0.066, -0.05, 0.36], [sx * 0.088, -0.052, 0.29], [sx * 0.118, -0.05, 0.215], [sx * 0.136, -0.044, 0.15]], (v) => 0.0135 * (1 - 0.6 * v) + 0.001, 6, 6, { col: () => wx, gew: () => [[hb, 0.6], [jb, 0.4]], haut: 0, shine: 0.4, mat: 'face', noShadow: true });
      K(ball(6), C.strich, { bone: hb, p: [sx * 0.066, 0.036, 0.345], r: [0.5, 0, 0], s: [0.012, 0.016, 0.024], mat: 'face', haut: 0, noShadow: true });
    }
  }
  // --- Augen unter kräftigen Brauen ---
  const [ax, ay, az] = GRE_AUGE3, ak = C.augeK || 1;
  const m4 = W.KM, wo = (p) => { const v = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(m4); return [v.x, v.y, v.z]; };
  for (const sx of BS_SIDES3) {
    const p = [sx * ax, ay, az], r = [0, -sx * GRE_AUGE_R, 0], nx = [sx * Math.cos(GRE_AUGE_R), 0, Math.sin(GRE_AUGE_R)];
    rig[sx > 0 ? GDR.lidL : GDR.lidR].pos = wo(p);
    K(ball(10), C.strich, { bone: hb, p: bsAdd3(p, nx, -0.012), r, s: [0.045 * ak, 0.054 * ak, 0.058 * ak], mat: 'face', haut: 0, noShadow: true });
    K(gdrAuge3({ eye: C.eye, eyeW: C.strich }, fern), null, { eye: 1, bone: hb, p, s: [0.042 * sx * ak, 0.043 * ak, 0.044 * ak], r, mat: 'glow', noShadow: true });
    K(ball(fern ? 6 : 10), '#0c0806', { eye: 1, bone: hb, p: bsAdd3(p, nx, 0.0365 * ak), s: [0.0085 * ak, 0.0215 * ak, 0.0215 * ak], r, mat: 'glow', noShadow: true });
    if (!fern) {
      K(ball(6), '#ffffff', { bone: hb, p: bsAdd3(bsAdd3(p, nx, 0.041 * ak), [0, 0.014 * ak, 0.012 * ak]), s: 0.0062 * ak, mat: 'glow', noShadow: true });
    }
    K(gdrLid3(fern), C.lid || mixColor(C.wange || C.kopf, C.strich, 0.45), { bone: sx > 0 ? GDR.lidL : GDR.lidR, p, s: [0.0465 * ak, 0.0475 * ak, 0.05 * ak], r, noShadow: true, ao: 0, mat: 'face', haut: 0 });
    bkoZug3(K, id + ':braue' + sx, [[sx * 0.05, 0.06, 0.312], [sx * 0.092, 0.092, 0.27], [sx * 0.132, 0.106, 0.205], [sx * 0.15, 0.106, 0.13], [sx * 0.152, 0.102, 0.05]], (v) => 0.025 * Math.sin((0.12 + 0.86 * v) * Math.PI) + 0.002, 10, 7, { col: (v) => mixColor(C.kopfTop || C.kopf, C.strich, 0.12 + 0.25 * v), gew: () => [[hb, 1]], haut: 0, mat: 'face', noShadow: true });
  }
  // --- Ohrfedern (je ein Knochen) und Schopf (ein Knochen): bei Gefahr stellen sie sich auf ---
  const kn = [];
  for (const o of [[0.1, 0.13, 0.0], [-0.1, 0.13, 0.0], [0, 0.15, -0.05]]) { kn.push(rig.length); rig.push({ pos: wo(o), parent: hb }); }
  Q.res3 = { schopf: kn };
  const spitz = C.schopf || C.kopf;
  bgwGefieder3(K, id + ':schopf', (E) => {
    const drehe = (d, n, w) => { const D = bgwNorm3(d), q = n[0] * D[0] + n[1] * D[1] + n[2] * D[2], N = bgwNorm3([n[0] - D[0] * q, n[1] - D[1] * q, n[2] - D[2] * q]), c = Math.cos(w), t = Math.sin(w), k = [D[1] * N[2] - D[2] * N[1], D[2] * N[0] - D[0] * N[2], D[0] * N[1] - D[1] * N[0]]; return [N[0] * c + k[0] * t, N[1] * c + k[1] * t, N[2] * c + k[2] * t]; };
    for (const s of BS_SIDES3) for (const [x, y, zz, d, l, w, rot] of (fern ? [[0.1, 0.14, 0.03, [0.24, 0.74, -0.72], 0.27, 0.046, 1.0], [0.126, 0.122, 0, [0.46, 0.6, -0.82], 0.34, 0.05, 0.1], [0.142, 0.09, -0.04, [0.56, 0.32, -0.95], 0.28, 0.047, -0.8]] : [[0.095, 0.142, 0.035, [0.2, 0.74, -0.7], 0.25, 0.036, 1.15], [0.118, 0.13, 0.012, [0.4, 0.66, -0.78], 0.34, 0.038, 0.45], [0.136, 0.108, -0.02, [0.54, 0.46, -0.88], 0.31, 0.037, -0.35], [0.146, 0.08, -0.05, [0.58, 0.22, -1], 0.24, 0.036, -1.05], [0.11, 0.115, -0.035, [0.3, 0.5, -0.95], 0.27, 0.036, 0.1]]))
      bgwFeder3(E, [s * x, y, zz], [s * d[0], d[1], d[2]], drehe([s * d[0], d[1], d[2]], [s * 0.8, 0.5, 0.5], s * rot), l * (C.ohrL || 1), w * 1.12, { m: 4, leicht: fern, krumm: -0.1, spitz: 0.8, glanz: 0.15, farbe: harFarbe3(C, { col: spitz, unten: C.wange || spitz, tip: C.schopfTip || C.featherTip, spitze: 0.9, ab: 0.4 }), gew: () => [[kn[s > 0 ? 0 : 1], 1]] });
    const S = [];
    const n = fern ? 5 : 7;
    for (let i = 0; i < n; i++) { const e = (i / (n - 1)) * 2 - 1; S.push([[e * 0.075, 0.172 - 0.02 * Math.abs(e), 0.02 - 0.06 * (i % 2)], [e * 0.4, 0.3 - 0.12 * Math.abs(e), -1], 0.36 - 0.1 * Math.abs(e) - 0.03 * (i % 2)]); }
    for (const [p, d, l] of S) bgwFeder3(E, p, d, [d[0] * 0.5, 1, 0.3], l * (C.schopfL || 1), fern ? 0.05 : 0.036, { m: 4, leicht: fern, krumm: 0.14, spitz: 0.75, glanz: 0.15, farbe: harFarbe3(C, { col: spitz, unten: C.wange || spitz, tip: C.schopfTip || C.featherTip, spitze: 0.9, ab: 0.45 }), gew: () => [[kn[2], 1]] });
  }, { mat: 'face' });
}

// --- Hals: eigener, voller Schlauch von der Brust bis in den Hinterkopf (der des Drachen endet offen, wo sein Kopf saß) ---
function greHals3(Q) {
  const { A, id, W, C, fern } = Q, g = W.g, kn = [GDR.hals[1], GDR.hals[2], GDR.hals[3], GDR.hals[4], GDR.head];
  const ein = new THREE.Vector3(0, -0.02, 0.02).applyMatrix4(W.KM), P = [g.hals2, g.hals3, g.hals4, g.hals5, [ein.x, ein.y, ein.z]].map((p) => new THREE.Vector3(...p)), KU = new THREE.CatmullRomCurve3(P, false, 'centripetal'), hk = C.halsK || 1;
  const T = [[0, 0.36], [0.25, 0.355], [0.5, 0.315], [0.75, 0.27], [1, 0.2]], p = new THREE.Vector3(), t = new THREE.Vector3();
  const pt = (v, k) => { const a = k * BGW_TAU, r = mkrTab3(T, v, 1) * hk, c = Math.cos(a) * r * 1.06, s = Math.sin(a) * r; KU.getPoint(v, p); KU.getTangent(v, t); return [p.x + s, p.y + c * t.z, p.z - c * t.y]; };
  const gew = (v) => { const f = Math.min(3.9999, v * 4), k = Math.floor(f), r = f - k, vo = k ? 0.5 * (1 - hautStufe3(0, 0.65, r)) : 0, na = 0.5 * hautStufe3(0.35, 1, r); return [[kn[Math.max(0, k - 1)], vo], [kn[k], 1 - vo - na], [kn[k + 1], na]]; };
  const u = new THREE.Color(fern ? C.brust : C.unter), ko = new THREE.Color(C.wange || C.kopf);
  const geo = mkrRinge3(id + ':hals', fern ? 5 : 10, fern ? 8 : 16, pt, (c, v) => c.copy(u).lerp(ko, 0.9 * hautStufe3(0.35, 0.9, v)).multiplyScalar(fern ? 0.98 : 0.85), gew, () => 0, 0.05);
  A(geo, null, { ao: 0, noShadow: true });
  Q.hals = geo;
  // (v < 0 verlängert den Hals geradlinig in die Brust; h = Abstand von der Haut)
  const lang = KU.getLength();
  Q.halsPt = (v, k, h) => { const u = Math.max(0, v), m = KU.getPoint(u), a = KU.getTangent(u), w = k * BGW_TAU, d = [Math.sin(w), Math.cos(w) * a.z, -Math.cos(w) * a.y], r = mkrTab3(T, u, 1) * hk + h; if (v < 0) m.addScaledVector(a, v * lang); return { p: [m.x + d[0] * r, m.y + d[1] * r, m.z + d[2] * r], n: d }; };
  Q.halsGew = gew;
  Q.halsAchse = (v) => { const a = KU.getTangent(Math.max(0, v)); return [a.x, a.y, a.z]; };
  // Kopf und Hals für die Liegepose (gdrLage3)
  if (!W.liegt) W.liegt = { kopf: GRE_KT3.map(([v, y, r, , u]) => { const o = new THREE.Vector3(r * 0.9, y - u * 0.45, -0.22 + 0.565 * v).applyMatrix4(W.KM); return [o.x, o.y]; }), hals: [0.44, 0.38, 0.35, 0.31, 0.27].map((r) => r * hk) };
  // Lage eines Punktes am Hals: Stelle v auf der Achse, Winkel k (0 = oben, 0.25 = links), Abstand r von der Achse, Halbmesser R
  const M = Array.from({ length: 25 }, (_, i) => { const v = i / 24, m = KU.getPoint(v), a = KU.getTangent(v); return [m.x, m.y, m.z, a.y, a.z, mkrTab3(T, v, 1) * hk]; });
  Q.halsLage = (o) => {
    let b = 1e9, j = 0;
    for (let i = 0; i < 25; i++) { const m = M[i], l = (o[0] - m[0]) ** 2 + (o[1] - m[1]) ** 2 + (o[2] - m[2]) ** 2; if (l < b) { b = l; j = i; } }
    const m = M[j], y = o[1] - m[1], z = o[2] - m[2], l = y * m[3] + z * m[4], u = y * m[4] - z * m[3];
    return { v: bwKlemm(j / 24 + l / lang, -0.3, 1.3), k: (Math.atan2(o[0], u / 1.06) / BGW_TAU + 1) % 1, r: Math.hypot(o[0], u / 1.06), R: m[5], d: bgwNorm3([o[0], u * m[4], -u * m[3]]) };
  };
}

// --- Gefieder auf Hals, Brust, Schultern und Schenkeln der Fänge: gleichmäßig über die Haut gestreut, jede Feder erbt die
// Gewichte ihrer Stelle, so geht sie jede Biegung mit ---
// Stellen auf den Dreiecken einer Fläche: Fl {P, N, SI, SW, I, B (unverändertes Netz)}, gr(Stelle) → Größe (0 = keine)
function greStreu3(Fl, ab, gmin, gr, wahl, G) {
  const { P, N, SI, SW, I, B } = Fl, K = [], R = [];
  let zz = 0;
  for (let k = 0; k < I.length; k += 3) {
    const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], fl = 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    let m = (fl / (ab * ab)) * 6;
    m = Math.floor(m) + (bkoZufall3(k * 1.3 + 7) < m - Math.floor(m) ? 1 : 0);
    for (let j = 0; j < m; j++) {
      let v = bkoZufall3(++zz * 1.7), w = bkoZufall3(zz * 2.3 + 5);
      if (v + w > 1) { v = 1 - v; w = 1 - w; }
      R.push(K.length / 3);
      K.push(k, v, w);
    }
  }
  const zuf = R.map((i) => bkoZufall3((i + 1) * 3.1 + 11)), p = [0, 0, 0];
  R.sort((x, y) => zuf[x] - zuf[y]);
  const misch = (A, a, b, c, u, v, w) => [A[a] * u + A[b] * v + A[c] * w, A[a + 1] * u + A[b + 1] * v + A[c + 1] * w, A[a + 2] * u + A[b + 2] * v + A[c + 2] * w];
  for (const i of R) {
    const k = K[i * 3], v = K[i * 3 + 1], w = K[i * 3 + 2], u = 1 - v - w, T = [I[k], I[k + 1], I[k + 2]], a = T[0] * 3, b = T[1] * 3, c = T[2] * 3;
    for (let q = 0; q < 3; q++) p[q] = P[a + q] * u + P[b + q] * v + P[c + q] * w;
    // die meisten Stellen sind schon besetzt: das zuerst prüfen
    if (!G.frei(p, ab * gmin)) continue;
    const S = { p: p.slice(), n: bgwNorm3(misch(N, a, b, c, u, v, w)), b: B ? misch(B, a, b, c, u, v, w) : null, G: new Map() };
    for (let q = 0; q < 3; q++) for (let j = T[q] * 4, e = j + 4, g = q ? (q > 1 ? w : v) : u; j < e; j++) if (SW[j] * g > 0) S.G.set(SI[j], (S.G.get(SI[j]) || 0) + SW[j] * g);
    if (!gr(S) || !G.frei(p, ab * S.gr)) continue;
    G.dazu(p);
    wahl.push(S);
  }
  return wahl;
}
// Gitter mit der Maschenweite ab: ist im Umkreis r (höchstens ab) noch frei?
function greGitter3(ab) {
  const nx = Math.ceil(3 / ab) + 2, ny = Math.ceil(3.4 / ab) + 2, nz = Math.ceil(5 / ab) + 2, kopf = new Int32Array(nx * ny * nz).fill(-1), dann = [], P = [];
  const ix = (x) => bwKlemm(Math.floor((x + 1.5) / ab) + 1, 1, nx - 2), iy = (y) => bwKlemm(Math.floor((y + 0.2) / ab) + 1, 1, ny - 2), iz = (z) => bwKlemm(Math.floor((z + 2.5) / ab) + 1, 1, nz - 2);
  return {
    frei(p, r) {
      const X = ix(p[0]), Y = iy(p[1]), Z = iz(p[2]);
      for (let x = X - 1; x <= X + 1; x++) for (let y = Y - 1; y <= Y + 1; y++) for (let z = Z - 1; z <= Z + 1; z++) for (let i = kopf[(x * ny + y) * nz + z]; i >= 0; i = dann[i]) { const a = P[i * 3] - p[0], b = P[i * 3 + 1] - p[1], c = P[i * 3 + 2] - p[2]; if (a * a + b * b + c * c < r * r) return false; }
      return true;
    },
    dazu(p) { const k = (ix(p[0]) * ny + iy(p[1])) * nz + iz(p[2]); dann.push(kopf[k]); kopf[k] = dann.length - 1; P.push(p[0], p[1], p[2]); }
  };
}
function* greKleid3(Q) {
  const { A, id, q, q0, haupt, W, C, fern } = Q, g = W.g;
  if (greDa3(id + ':kleid')) return bgwGefieder3(A, id + ':kleid', null, { mat: 'face' });
  const zu = (a, b) => bgwNorm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
  // Strich der Federn je Knochen
  const D = new Map(), H = [g.hals1, g.hals2, g.hals3, g.hals4, g.hals5, g.kopf];
  GDR.hals.forEach((b, i) => { const d = zu(H[i + 1], H[i]); D.set(b, bgwNorm3([0, d[1], d[2] - 0.15])); });
  D.set(GDR.chest, bgwNorm3([0, -0.3, -1])); D.set(GDR.rippen, bgwNorm3([0, -0.16, -1])); D.set(GDR.head, D.get(GDR.hals[4]));
  for (const b of [GDR.lende, GDR.body]) D.set(b, [0, 0, -1]);
  for (const b of [GDR.upFL, GDR.upFR]) D.set(b, bgwNorm3([0, -1, -0.42]));
  for (const b of [GDR.loFL, GDR.loFR]) D.set(b, bgwNorm3([0, -1, -0.05]));
  const halsT = (S) => { let s = 0; for (const [b, w] of S.G) { const j = GDR.hals.indexOf(b); s += w * (b === GDR.head ? 1 : j < 0 ? 0 : (j + 0.6) / 5.6); } return s; };
  const lauf = (S) => { let s = 0; for (const [b, w] of S.G) if (GRE_VORN3.has(b)) s += w; return s; };
  const ab = fern ? 0.158 : 0.118, wahl = [], gitter = greGitter3(ab);
  // Hals zuerst, dann der Leib
  const G = Q.hals.attributes;
  // Dreiecke des Leibs am Halsansatz; ein Strahl nach außen zeigt, ob die Haut des Leibs über einer Stelle des Halses liegt
  const DL = [];
  for (let k = 0; k < q.leib.length; k += 3) {
    const [i, j, l] = [q.leib[k] * 3, q.leib[k + 1] * 3, q.leib[k + 2] * 3], P = q.pos;
    if (P[i + 1] < 0.9 || P[i + 2] < 0.15) continue;
    DL.push(P[i], P[i + 1], P[i + 2], P[j] - P[i], P[j + 1] - P[i + 1], P[j + 2] - P[i + 2], P[l] - P[i], P[l + 1] - P[i + 1], P[l + 2] - P[i + 2]);
  }
  const verdeckt = (p, n) => {
    let t0 = 0.4, aus = 0;
    for (let i = 0; i < DL.length; i += 9) {
      const x = p[0] - DL[i], y = p[1] - DL[i + 1], z = p[2] - DL[i + 2];
      if (x * x + y * y + z * z > 0.3) continue;
      const ax = DL[i + 3], ay = DL[i + 4], az = DL[i + 5], bx = DL[i + 6], by = DL[i + 7], bz = DL[i + 8], hx = n[1] * bz - n[2] * by, hy = n[2] * bx - n[0] * bz, hz = n[0] * by - n[1] * bx, D = ax * hx + ay * hy + az * hz;
      if (Math.abs(D) < 1e-9) continue;
      const u = (x * hx + y * hy + z * hz) / D;
      if (u < 0 || u > 1) continue;
      const qx = y * az - z * ay, qy = z * ax - x * az, qz = x * ay - y * ax, w = (n[0] * qx + n[1] * qy + n[2] * qz) / D;
      if (w < 0 || u + w > 1) continue;
      const t = (bx * qx + by * qy + bz * qz) / D;
      if (t > 0 && t < t0) { t0 = t; aus = -D; }
    }
    return aus > 0;
  };
  // Naht je Winkel k: die tiefste Stelle v, an der der Hals noch frei liegt
  const saum = (k) => { let u = -0.02, o = 0.62; for (let i = 0; i < 6; i++) { const v = (u + o) / 2, S = Q.halsPt(Math.max(0, v), k, 0); if (verdeckt(S.p, S.n)) u = v; else o = v; } return Math.max(0, o); };
  greStreu3({ P: G.position.array, N: G.normal.array, SI: G.skinIndex.array, SW: G.skinWeight.array, I: Q.hals.index.array }, ab, 0.66, (S) => { S.h = halsT(S); if (S.h < 0.75 && verdeckt(S.p, S.n)) return false; S.gr = 0.96 - 0.3 * S.h; return true; }, wahl, gitter);
  yield;
  greStreu3({ P: q.pos, N: q.nor, SI: q.si, SW: q.sw, I: q.leib, B: q0.pos }, ab, 0.72, (S) => {
    const [x, y, z] = S.b, l = lauf(S);
    S.l = l; S.h = halsT(S);
    if (z > 0.3 && S.h > 0.05) { const o = Q.halsLage(S.p); if (o.v > -0.05 && o.r < o.R - 0.01) return false; }
    if (l > 0.5) { if (y < 0.5 || S.n[0] * Math.sign(x || 1) < -0.35) return false; S.gr = 0.8; return true; }
    if (greGefieder3(x, y, z, false) < 0.5 || (S.n[1] < -0.8 && z < 0.75)) return false;
    S.gz = 1 + 0.12 * hautStufe3(0.3, 0, z);
    S.gr = S.gz * (1 - 0.27 * hautStufe3(0.05, 0.6, S.n[1]) * hautStufe3(-0.15, 0.15, z));
    return true;
  }, wahl, gitter);
  yield;
  // Spitze über der Haut? In Mulden (Nacken, Schulter) stellt sich die Feder so weit auf, dass sie nicht eintaucht
  const oben = [];
  for (let i = 0; i < q.n; i++) if (q.nor[i * 3 + 1] > -0.2 && q.pos[i * 3 + 1] > 1.0 && q.pos[i * 3 + 2] > -0.6) oben.push(i);
  const ueber = (p) => { let b = 1e9, j = 0; for (const i of oben) { const x = q.pos[i * 3] - p[0], y = q.pos[i * 3 + 1] - p[1], z = q.pos[i * 3 + 2] - p[2], l = x * x + y * y + z * z; if (l < b) { b = l; j = i; } } return (p[0] - q.pos[j * 3]) * q.nor[j * 3] + (p[1] - q.pos[j * 3 + 1]) * q.nor[j * 3 + 1] + (p[2] - q.pos[j * 3 + 2]) * q.nor[j * 3 + 2]; };
  // Feder p + d·l so weit von der Haut abspreizen (Normale n), dass weder Spitze noch Mitte im Leib oder im Hals steckt
  const heb = (p, d, n, l, leib) => {
    let h = 0;
    for (const t of [1, 0.55]) {
      const s = bsAdd3(p, d, l * t);
      if (leib) h = Math.max(h, (0.03 - ueber(s)) / (l * t));
      if (s[2] > 0.3 && s[1] > 1) { const o = Q.halsLage(s); if (o.v > -0.05 && o.v < 0.97) h = Math.max(h, (o.R + 0.022 - o.r) / (l * t)); }
    }
    return h > 0 ? bgwNorm3(bsAdd3(d, n, Math.min(1.1, h))) : null;
  };
  const cf = new THREE.Color();
  bgwGefieder3(A, id + ':kleid', (E) => {
    wahl.forEach((S, i) => {
      const nn = S.n, GW = [...S.G], vorn = S.l > 0.5, h = S.h;
      let d = [0, 0, 0];
      for (const [b, w] of GW) d = bsAdd3(d, D.get(b) || D.get(GDR.chest), w);
      const s = d[0] * nn[0] + d[1] * nn[1] + d[2] * nn[2];
      d = bgwNorm3(bsAdd3(bgwNorm3([d[0] - nn[0] * s, d[1] - nn[1] * s, d[2] - nn[2] * s]), nn, 0.17));
      const r = bkoZufall3(i * 3 + 1), hinten = S.b && !vorn ? hautStufe3(0.4, -0.05, S.b[2]) : 0;
      // Farbe: Kopf hell, zur Brust und zum Rumpf hin dunkler
      const t = vorn ? 0 : hautStufe3(0.42, 0.86, h);
      const col = '#' + cf.set(C.brust).lerp(_gfC.set(C.deck), vorn ? 0.5 : 0.85 * hautStufe3(0.1, 0.8, nn[1]) * (1 - t)).lerp(_gfC.set(C.kopf), t).getHexString();
      const tip = '#' + cf.set(C.brustTip).lerp(_gfC.set(C.kopfTip || C.kopf), t).getHexString();
      const lanz = hautStufe3(0.35, 0.8, h), gz = S.gz || S.gr, L = ab * (fern ? 2.2 : 2.3) * gz * (1 + 0.3 * hinten + 0.35 * lanz) * (0.9 + 0.2 * r) * (vorn && S.b[1] < 0.64 ? 1.2 : 1), B = ab * (fern ? 0.66 : 0.62) * gz * (1 - 0.14 * lanz);
      let krumm = 0.13;
      if (!vorn && S.p[1] > 1.05) { const e = heb(S.p, d, nn, L, nn[1] > -0.2 && S.p[1] > 1.1 && h < 0.7); if (e) { d = e; krumm = 0; } }
      bgwFeder3(E, S.p, d, nn, L, B, { m: 3, leicht: fern, zwei: 0, krumm, spitz: 0.25 + 0.5 * lanz, glanz: 0.12, farbe: harFarbe3(C, { col, tip, spitze: 0.6, ab: 0.42, hell: 0.9 + 0.18 * r }), gew: () => GW });
    });
    // Saum: eine Reihe auf dem Hals rundum läuft über die Naht zum Leib
    const nS = fern ? 15 : 22;
    for (let i = 0; i < nS; i++) {
      const k = (i + 0.5) / nS, v = saum(k) + 0.03, o = Q.halsPt(v, k, 0.002), ax = Q.halsAchse(v), r = bkoZufall3(i * 7 + 5), GW = Q.halsGew(v), t = hautStufe3(0.42, 0.86, v * 0.72 + 0.12), l = ab * (fern ? 2.3 : 2.6) * (0.9 + 0.2 * r);
      const col = '#' + cf.set(C.brust).lerp(_gfC.set(C.deck), 0.75 * hautStufe3(0.1, 0.8, o.n[1]) * (1 - t)).lerp(_gfC.set(C.kopf), t).getHexString(), tip = '#' + cf.set(C.brustTip).lerp(_gfC.set(C.kopfTip || C.kopf), t).getHexString();
      let d = bgwNorm3(bsAdd3([-ax[0], -ax[1], -ax[2]], o.n, 0.16));
      d = heb(o.p, d, o.n, l, o.p[1] > 1.1) || d;
      bgwFeder3(E, o.p, d, o.n, l, ab * 0.66, { m: 3, leicht: fern, zwei: 0, krumm: 0.03, spitz: 0.4, glanz: 0.12, farbe: harFarbe3(C, { col, tip, spitze: 0.6, ab: 0.42, hell: 0.9 + 0.18 * r }), gew: () => GW });
    }
  }, { mat: 'face' });
}

// --- Schulterfittich: große Federn vom Rücken über den Ansatz der Schwinge; angelegt decken sie Ober- und Unterarm zu ---
function greMantel3(Q) {
  const { A, id, W, C, fern } = Q, S = W.g.fl.S, col = C.mantel || C.deck, tip = C.mantelTip || C.deckTip;
  // [Reihe: z vor dem Schultergelenk, Höhe darüber, Länge, halbe Breite, Stellen quer]
  const R = fern ? [[0.22, 0.145, 0.44, 0.11, [-0.16, -0.03, 0.09]], [0.04, 0.125, 0.52, 0.12, [-0.13, 0.0, 0.13]], [-0.2, 0.08, 0.54, 0.12, [-0.1, 0.04]]] : [[0.24, 0.14, 0.4, 0.086, [-0.2, -0.1, 0.0, 0.1]], [0.1, 0.13, 0.46, 0.092, [-0.17, -0.06, 0.05, 0.15]], [-0.08, 0.105, 0.5, 0.096, [-0.14, -0.03, 0.08, 0.17]], [-0.28, 0.06, 0.5, 0.096, [-0.12, -0.01, 0.1]]];
  bgwGefieder3(A, id + ':mantel', (E) => {
    for (const sx of BS_SIDES3) R.forEach(([z, y, l, w, X], j) => X.forEach((x, i) => {
      const r = bkoZufall3(i * 5 + j * 17 + (sx > 0 ? 2 : 71)), aus = (x + 0.05) * 1.1;
      bgwFeder3(E, [sx * (S[0] + x), S[1] + y - 0.35 * Math.max(0, x) ** 2 * 6 - 0.1 * Math.max(0, -x - 0.05), S[2] + z - 0.08 * Math.max(0, x)], [sx * aus * 0.5, -0.1 + 0.05 * r, -1], [sx * (0.1 + aus), 1, 0.12], l * (0.92 + 0.16 * r), w, { m: 4, leicht: fern, krumm: 0.1, spitz: 0.2, glanz: 0.14, farbe: harFarbe3(C, { col, unten: C.deckU, tip, spitze: 0.6, ab: 0.6, hell: 0.92 + 0.16 * r }), gew: () => [[GDR.chest, 1]] });
    }));
  }, { mat: 'face' });
}

// --- Quaste am Löwenschwanz ---
function greQuaste3(Q) {
  const { A, id, W, C, fern } = Q, te = W.g.rutenende, p5 = W.g.rute6, T6 = GDR.t[5], T5 = GDR.t[4], d = bgwNorm3([0, te[1] - p5[1], te[2] - p5[2]]);
  const c0 = new THREE.Color(C.quaste), c1 = new THREE.Color(C.quasteTip || darker(C.quaste, 0.3));
  bgwGefieder3(A, id + ':quaste', (E) => {
    const n = fern ? 11 : 22;
    for (let i = 0; i < n; i++) {
      const r = bkoZufall3(i * 3 + 5), r2 = bkoZufall3(i * 7 + 2), a = i * 2.4, s = (i / n) * 0.34, q = 0.03 + 0.015 * r, rx = [Math.cos(a), Math.sin(a), 0];
      const p = [te[0] - d[0] * s + rx[0] * q, te[1] - d[1] * s + rx[1] * q, te[2] - d[2] * s];
      bgwFeder3(E, p, [rx[0] * 0.3, d[1] + rx[1] * 0.3 - 0.06, d[2]], rx, 0.3 + 0.14 * r2, fern ? 0.062 : 0.042, { m: 3, leicht: fern, krumm: 0.3, zwei: fern ? 1 : 0, spitz: 0.8, glanz: 0.06, farbe: (t, j, u, c) => { c.copy(c0).lerp(c1, hautStufe3(0.1, 0.9, t)); c.multiplyScalar(0.86 + 0.28 * r); }, gew: () => [[T6, 0.9], [T5, 0.1]] });
    }
  }, { mat: 'face' });
}

// --- Schatten: Leib aus dem groben Schattennetz der Drachen, dazu Kopf und Schwingen ---
function greSchatten3(Q) {
  const { b, A, K, id, W, F, fern } = Q;
  if (fern) { b.lists.shadow = b.lists.shadow || []; return; }
  const s = W.netz('grossdrache_schatten'), h = greHaupt3(s), I = Array.from(s.idx), L = [];
  for (let k = 0; k < I.length; k += 3) if (![I[k], I[k + 1], I[k + 2]].some((i) => GRE_WEG3.has(h[i]) && !GDR.hals.includes(h[i]))) L.push(I[k], I[k + 1], I[k + 2]);
  A(gdrTeil3(s, L, null), '#000000', { mat: 'shadow', ao: 0 });
  K(ball(8), '#000000', { mat: 'shadow', bone: GDR.head, p: [0, 0, 0.06], s: [0.19, 0.18, 0.28] });
  K(cyl3(0.02, 0.09, 0.3, 6), '#000000', { mat: 'shadow', bone: GDR.head, p: [0, -0.03, 0.44], r: [1.75, 0, 0] });
  for (const sx of BS_SIDES3) A(geo3('gre:' + id + ':schatten' + sx, () => {
    const pos = [], si = [], sw = [], idx = [], nu = 22, nt = 2, M = (k) => (sx > 0 ? k : greSp3(k));
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nt; j++) { const u = (i / nu) * 1.98, t = ((i & 1 ? 0.98 : u < 1 ? 0.7 : 0.88) * j) / nt, p = F.ort(u, t); pos.push(sx * p[0], p[1], p[2]); aelPushW3(si, sw, F.gew(u, t).map(([k, w]) => [M(k), w])); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, c = a + nt + 1; idx.push(a, c, c + 1, a, c + 1, a + 1, a, c + 1, c, a, a + 1, c + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }), '#000000', { mat: 'shadow', ao: 0 });
}

// --- Bau ------------------------------------------------------------------------------------------------------------------
// Plan C: h Welthöhe, wuchs, V Farben; zusatz(Q) eigene Teile. Der Bau geht in Schritten: vor der ersten Begegnung laufen
// sie einzeln über mehrere Bilder (monSchritte3 in drei-figuren.js) und füllen die Zwischenspeicher, damit nichts hakt
const greDa3 = (key) => GEO3.has((GEO3_LOD < 1 ? 'L' + GEO3_LOD + ':' : '') + 'bgw:gefieder:' + key + ':' + GEO3_LOD);
function greBau3(b, id, C, v) {
  const S = greBauS3(b, id, C, v);
  for (;;) { const r = S.next(); if (r.done) return r.value; }
}
function* greBauS3(b, id, C, v) {
  const fern = GEO3_LOD < 1;
  gdrNetz3(fern ? 'grossdrache_fern' : 'grossdrache');
  yield;
  const A = adder(b, null), V = C.V, W = gdrWuchs3(GRE_WUCHS3[C.wuchs || 'greif']), g = W.g, name = greNetz3(fern);
  yield;
  const q = W.netz(name), q0 = gdrNetz3(name), haupt = greHaupt3(q), rig = W.rig(), K = adder(b, W.KM), key = 'gre:' + id;
  for (const s of [0, 1]) { if (rig.length !== GRE_ELL[s]) throw new Error('Greif: Knochenzahl ' + rig.length); rig.push({ pos: [(s ? -1 : 1) * g.fl.E[0], g.fl.E[1], g.fl.E[2]], parent: GDR.unter[s] }); }
  A(gdrForm3(q, q.leib, greFarben3(q, q0, V, haupt)), null, { ao: 0, noShadow: true });
  const Q = { b, A, K, id: key, C: V, P: C, W, g, rig, q, q0, haupt, fern, v: v || 0, F: greFlaeche3(W) };
  yield;
  greSchatten3(Q);
  yield;
  greKopf3(Q);
  yield;
  greHals3(Q);
  yield* greKleid3(Q);
  yield;
  greMantel3(Q);
  greQuaste3(Q);
  for (const sx of BS_SIDES3) { yield; yield* greFluegel3(Q, sx); }
  yield;
  const J = {
    body: rig[1].pos, chest: rig[2].pos, neck: g.hals1, head: g.kopf, jaw: g.kiefer, tail: [g.rute1, g.rute3, g.rute5],
    fl: [g.schulter, g.ellbogen, g.handgelenk, g.ballenV], bl: [g.huefte, g.knie, g.sprunggelenk, g.ballenH], ear: g.auge, wing: g.fl.S, wing2: g.fl.W, gd: true
  };
  const res = bsRes3(id, rig, J, W.hoehe, C.worldH || W.hoehe);
  Q.res = res;
  if (C.zusatz) C.zusatz(Q);
  res.gd = true;
  res.gdrW = W;
  res.gdrV = V;
  res.schopf = Q.res3.schopf;
  res.auge = GRE_LID3;
  res.hautArt = 'fell';
  res.litMat = () => hautMat3({ art: 'fell', mass: 1.7, kraft: 0.5, dunkel: 0.42, glanz: 0.12, durch: V.durch || '#ffe8c0' });
  if (!C.boss) { res.boss3 = null; res.ownScale = null; }
  const pts = {};
  for (const k in GDR_PTS3) { const [bn, p] = GDR_PTS3[k]; pts[k] = [bn, W.pt(bn, p)]; }
  const wo = (x, y, z) => { const p = new THREE.Vector3(x, y, z).applyMatrix4(W.KM); return [p.x, p.y, p.z]; };
  pts.mouth = [GDR.jaw, wo(0, -0.09, 0.42)];
  pts.emit = [GDR.head, wo(0, -0.05, 0.6)];
  res.gdPts = pts;
  return res;
}

// --- Bewegung ----------------------------------------------------------------------------------------------------------------
// Der Leib federt wie bei den kleinen Drachen; der Kopf ist schneller: Vögel sehen ruckweise hin und halten dann still
const GRE_F3 = bwTafel(Object.assign(Object.fromEntries(Object.entries(DRA_F3).map(([n, [w, z]]) => [n, [w * 1.12, z]])), { kopfX: [15, 0.9], kopfZ: [19, 0.92], jaw: [18, 0.95] }));
const GRE_KOPFF3 = bwFeder(20, 0.95), GRE_HAUBEF3 = [bwFeder(15, 0.45), bwFeder(14, 0.45), bwFeder(11, 0.5)];

const GRE_GESTEN3 = {
  // den Kopf nach hinten drehen und die Federn der Schwinge durch den Schnabel ziehen
  gefieder: ['gefieder', 4.4, (u, h, T, D, E, now) => {
    const s = E.s, k = bwStufe(0.2, 0.3, u) * (1 - bwStufe(0.76, 0.84, u)), n = Math.sin(now * 19) * k * (Math.sin(u * 40) > -0.3 ? 1 : 0);
    D.blick = (1.75 + 0.12 * Math.sin(u * 15)) * s * h;
    D.kopfG = 0.45 * s * h;
    D.kopfTief = (0.5 + 0.06 * n) * h;
    D.eins = s > 0 ? [0.24 * h, 0] : [0, 0.24 * h];
    Object.assign(T, { neckUp: 0.15 * h, neckFwd: -0.5 * h, kopfZ: -0.4 * s * h, jaw: 0.04 + 0.12 * Math.max(0, n), twist: 0.2 * s * h, roll: 0.05 * s * h, crouch: 0.05 * h });
    D.haube = -0.5;
  }],
  // eine Schwinge und den Hinterlauf derselben Seite lang ausstrecken
  schwinge: ['schwinge', 3.8, (u, h, T, D, E) => {
    const s = E.s, k = bwStufe(0.08, 0.36, u) * (1 - bwStufe(0.7, 0.92, u));
    D.eins = s > 0 ? [0.98 * k, 0] : [0, 0.98 * k];
    D.pfote = { i: s > 0 ? 2 : 3, k: bwStufe(0.12, 0.3, u) * (1 - bwStufe(0.74, 0.9, u)), p: [0.1, -0.5, -0.8], h: 1.5, z: 0.7 };
    D.blick = -0.35 * s * h;
    Object.assign(T, { crouch: 0.12 * h, roll: -0.13 * s * h, neckUp: 0.3 * h, neckFwd: 0.1 * h, wingH: -0.16 * h, wingS: 0.1 * h, jaw: 0.03 });
  }],
  // aufplustern und ausschütteln
  aufplustern: ['aufplustern', 1.9, (u, h, T, D, E) => {
    const k = bwStufe(0.22, 0.34, u) * (1 - bwStufe(0.7, 0.86, u));
    D.schuettel = 1.15 * k;
    D.haube = 0.2;
    Object.assign(T, { crouch: 0.16 * h, wing: 0.3 * h, wingH: 0.26 * h, neckUp: 0.12 * h, neckFwd: -0.25 * h });
  }],
  // den Schnabel links und rechts am Boden abwischen
  wetzen: ['wetzen', 3, (u, h, T, D, E) => {
    const w = Math.sin(u * 27) * bwStufe(0.24, 0.32, u) * (1 - bwStufe(0.7, 0.8, u));
    D.blick = 0.18 * E.s * h + 0.2 * w;
    D.kopfTief = 0.75 * h;
    Object.assign(T, { neckUp: -1.45 * h, neckFwd: 0.5 * h, crouch: 0.62 * h, rear: -0.24 * h, kopfZ: 0.62 * w, tailUp: 0.16 * h, jaw: 0.02 });
    D.haube = -0.6;
  }],
  // mit einem Fang scharren
  scharren: ['scharren', 2.6, (u, h, T, D, E) => {
    const v = (u * 3.4) % 1, vor = v < 0.42 ? bwStufe(0, 0.42, v) : 1 - bwStufe(0.42, 1, v), heb = v < 0.42 ? Math.sin((Math.PI * v) / 0.42) : 0;
    D.pfote = { i: E.s > 0 ? 0 : 1, k: h, p: [0.04, -0.98 + 0.34 * heb, -0.04 + 0.6 * vor], h: 0.1 + 0.55 * (1 - vor), z: 0.45 * heb };
    D.blick = 0.16 * E.s * h;
    D.kopfTief = 0.3 * h;
    Object.assign(T, { neckUp: -0.3 * h, neckFwd: 0.15 * h, roll: -0.06 * E.s * h, crouch: 0.08 * h, wing: 0.05 * h });
  }],
  // Kopf in den Nacken und rufen, die Haube steht
  ruf: ['ruf', 2.7, (u, h, T, D, E) => {
    const k = bwStufe(0.2, 0.3, u) * (1 - bwStufe(0.72, 0.84, u)), r = k * (0.6 + 0.4 * Math.sin(u * 40));
    D.blick = 0.3 * E.s * h;
    D.kopfTief = -0.42 * h;
    D.beben = 0.35 * k;
    D.haube = 0.22;
    Object.assign(T, { neckUp: 0.95 * h, neckFwd: -0.1 * h, jaw: 0.04 + 0.9 * r, wing: 0.14 * h, wingH: 0.16 * h, rear: 0.05 * h });
  }]
};
const GRE_RUHE3 = [GRE_GESTEN3.gefieder, ['strecken', 3.8], GRE_GESTEN3.schwinge, GRE_GESTEN3.aufplustern, DRA_GESTEN3.kratzen, GRE_GESTEN3.wetzen, GRE_GESTEN3.scharren, ['schwanz', 2.4], GRE_GESTEN3.ruf];

function greZiel3(T, D, G, c, o) {
  draZiel3(T, D, G, c, o); // Tiefflug hinter einem fernen Ziel her
  const now = o.now, frei = c.roar >= 1.95 && !c.stagger && !c.cast && !c.shield;
  if (!c.foe && D.blick == null && frei) {
    // ruckweiser Vogelblick: hinsehen, stillhalten, manchmal den Kopf schief legen
    const B = G.vb || (G.vb = { ab: 0, y: 0, x: 0, z: 0, auf: -9 });
    if (now > B.ab || B.ab > now + 5) {
      B.ab = now + 0.4 + Math.random() * Math.random() * 2.8;
      B.y = Math.random() < 0.28 ? 0 : (Math.random() - 0.5) * 2.2;
      B.x = (Math.random() - 0.4) * 0.4;
      B.z = Math.random() < 0.32 ? (Math.random() - 0.5) * 0.9 : 0;
      if (Math.random() < 0.35) B.auf = now;
    }
    const k = o.vm > 0.3 ? 0.4 : 1;
    D.blick = B.y * k;
    D.kopfTief = B.x * k;
    T.kopfZ = B.z * k;
  }
  // Haube und Ohren: angelegt in Ruhe und im Flug, gesträubt bei Gefahr
  const L = c.sl;
  let z = -0.42;
  if (D.haube != null) z = D.haube;
  else if (c.roar < 1.95) z = 0.24 + 0.07 * Math.sin(now * 37);
  else if (c.stagger) z = -0.75;
  else if (L && L.an) z = L.hieb > 0.3 && L.nach < 0.5 ? -0.5 : 0.22;
  else if (c.cast) z = 0.22;
  else if (G.tief > 0.3) z = -0.72 + 0.06 * Math.sin(now * 24);
  else if (c.foe) z = 0.02 + 0.1 * bwWehen(now * 1.3, G.saat);
  else if (G.vb && now - G.vb.auf < 0.6) z = 0.05;
  G.hz = z - 0.12 * Math.min(2, o.vm);
  G.einsZ = D.eins || null;
}
// Schopf und Ohrfedern (Knochen model.schopf: links, rechts, Mitte)
function greAnim3(P, c, e, phase, B, a) {
  const O = a.model.schopf, G = a.gd3;
  if (phase === 'pre') {
    // eine Schwinge allein (Putzen, Strecken): weich nachgeführt, auch wenn die Geste abbricht oder das Tier fällt
    const z = c.corpse ? null : G.einsZ, E = G.eins || (G.eins = [0, 0]), k = 1 - Math.exp(-10 * c.dt);
    for (const i of [0, 1]) { E[i] += ((z ? z[i] : 0) - E[i]) * k; if (E[i] < 0.002) E[i] = 0; }
    return;
  }
  if (!O) return;
  const K = G.haube || (G.haube = [bwWert(-0.4), bwWert(-0.4), bwWert(-0.4)]), z = c.corpse ? -0.55 : G.hz || 0;
  for (let i = 0; i < 3; i++) {
    const w = bwZieh(K[i], z, GRE_HAUBEF3[i].takt(c.dt)), sx = i === 2 ? 0 : i ? -1 : 1;
    B[O[i]].rotation.set(w * (i === 2 ? 1.1 : 0.9), 0, sx * (w < 0 ? 0.5 * w : -0.2 * w));
  }
}
function greHieb3(G, L, art, Z, D, T, now, a) {
  const w = L.hol, h = L.hieb, n = L.nach;
  if (art === 'krallen') {
    // aufbäumen, die Schwingen hoch, beide Fänge vor – und von oben zugreifen
    const los = 1 - bwStufe(0.02, 0.24, n);
    Z.rear += 0.66 * w - 0.2 * h * (1 - los) + 0.1 * h * los;
    Z.legsUp += 1.05 * w * (1 - h) + 1.35 * h * los;
    Z.crouch += 0.1 * w + 0.62 * h * (1 - los) * (1 - bwStufe(0.4, 0.9, n));
    Z.vor += -0.14 * w + 0.34 * h;
    Z.neckUp += 0.45 * w - 0.2 * h;
    Z.neckFwd += -0.4 * w + 0.55 * h;
    Z.jaw += 0.55 * w + 0.6 * h * los;
    Z.wing += 0.95 * w + 0.92 * h;
    Z.wingH += 0.75 * w - 0.3 * h;
    Z.wingS += 0.2 * w - 0.45 * h;
    Z.tailUp += -0.08 * w + 0.22 * h;
    if (h > 0.02) D.hoch = Math.max(D.hoch || 0, 0.6 * a.group.scale.x * Math.sin(Math.PI * bwKlemm(n > 0 ? 0.55 + n * 1.9 : h * 0.55, 0, 1)));
    return true;
  }
  if (art === 'schnabel') {
    // hoch aufgerichtet zielen, dann von oben zuhacken – und gleich noch einmal kürzer nach
    const zwei = bwStufe(0.16, 0.26, n) * (1 - bwStufe(0.3, 0.5, n)), z = h * (1 - bwStufe(0.05, 0.15, n)) + 0.75 * zwei;
    Z.neckUp += 0.85 * w - 1.0 * z;
    Z.neckFwd += -0.62 * w + 1.05 * z;
    Z.kopfX += -0.16 * w + 0.5 * z;
    Z.vor += -0.1 * w + 0.22 * z;
    Z.crouch += 0.12 * w + 0.26 * z;
    Z.jaw += 0.2 * w + 0.7 * bwStufe(0.05, 0.5, h) * (1 - (n > 0 ? 1 : bwStufe(0.75, 1, h))) + 0.45 * bwStufe(0.12, 0.2, n) * (1 - bwStufe(0.22, 0.28, n));
    Z.wing += 0.42 * w + 0.22 * z;
    Z.wingH += 0.34 * w;
    Z.tailUp += 0.16 * z;
    if (n > 0.3 && n < 0.9) Z.kopfZ += 0.22 * Math.sin(n * 26) * (1 - n);
    return true;
  }
  return false;
}

// --- Anmeldung ---------------------------------------------------------------------------------------------------------------
function greReg3(id, C, D) {
  C.id = id;
  C.bau = greBau3;
  C.schritte = (v) => greBauS3(new Bake3(true), id, C, v);
  C.def = Object.assign({
    kind: 'drake', mob: 1, tod: DRA_TOD3, todK: 1.45, bruell: 0.45, blob: 1.15, melee: ['krallen', 'schnabel', 'claw', 'krallen', 'fluegel'], tafel: GRE_F3, kopfF: GRE_KOPFF3, einlagen: GRE_RUHE3,
    ziel3: greZiel3, hieb3: greHieb3, anim: greAnim3, flug: 0.62, flapHz: 1.7, emi: [0.06, 0.05, 0.03], C
  }, D);
  GMO3[id] = C;
}

greReg3('i_sturmgreif', {
  h: 1.9, V: {
    fell: '#a37a46', fellTop: '#c9a26a', bauch: '#e6d2aa', unter: '#6c4a2e', brust: '#8c6038', brustTip: '#dcb27c',
    lauf: '#dca43a', laufD: '#a8721e', kralle: '#2a2220', kralleTop: '#6a5a4c', kopf: '#efe6d2', kopfTop: '#f8f3e6', kopfTip: '#ffffff', wange: '#f2ead8', strich: '#4a3524',
    schnabel: '#e8b040', schnabelD: '#6a4a24', wachs: '#f0c04a', eye: '#ffc23a', feather: '#4e4a4e', featherB: '#aaa094', featherTip: '#23232a', band: '#34323a', deck: '#7c5638', deckU: '#c8a882', deckTip: '#d2a66e', mantel: '#6e4e38', mantelTip: '#c89a66',
    schopf: '#e8dcc4', schopfTip: '#6a4e34', quaste: '#4a3222'
  }
}, {});

// --- Kaelos, der Greifenfürst: weißgoldenes Gefieder mit sturmblauen Schwingenspitzen, große Haube, Kragen aus goldenen
// Federn mit einem Sturmstein, goldener Stirnreif und Reife an Fängen und Schweif ---
// Reif um ein Glied: Ort t zwischen p0 und p1, Halbmesser aus den Ecken der Haut (Knochen b)
function greReif3(Q, key, b, p0, p1, t, br, dick, o = {}) {
  const { A, id, q, C } = Q, d = bgwNorm3([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]), m = bsLerp3(p0, p1, t);
  let n = 0, x = 0, y = 0, z = 0;
  const E = [];
  for (let i = 0; i < q.n; i++) {
    let w = 0;
    for (let c = 0; c < 4; c++) if (q.si[i * 4 + c] === b) w += q.sw[i * 4 + c];
    if (w < 0.4) continue;
    const e = [q.pos[i * 3] - m[0], q.pos[i * 3 + 1] - m[1], q.pos[i * 3 + 2] - m[2]], l = e[0] * d[0] + e[1] * d[1] + e[2] * d[2];
    if (Math.abs(l) > (o.fang || 0.09)) continue;
    const u = [e[0] - d[0] * l, e[1] - d[1] * l, e[2] - d[2] * l];
    E.push(u); x += u[0]; y += u[1]; z += u[2]; n++;
  }
  const mm = n ? [m[0] + x / n, m[1] + y / n, m[2] + z / n] : m;
  let r = 0.02;
  for (const u of E) r = Math.max(r, Math.hypot(m[0] + u[0] - mm[0], m[1] + u[1] - mm[1], m[2] + u[2] - mm[2]));
  r = r * 0.97 + 0.004;
  const g = geo3('gre:reif:' + key + ':' + br + dick, () => lathe3('gre:reifform:' + key, [[r - 0.004, -br], [r + dick * 0.7, -br], [r + dick, -br * 0.62], [r + dick * 0.45, -br * 0.4], [r + dick * 0.45, br * 0.4], [r + dick, br * 0.62], [r + dick * 0.7, br], [r - 0.004, br]], 14));
  pointAt3(A, g, C.gold, mm, d, { bone: b, shine: 1, haut: 0, noShadow: true, top: C.goldTop, topK: 0.4 });
  return { m: mm, d, r: r + dick * 0.5 };
}
function greSchmuck3(Q) {
  const { A, K, id, C, W, fern, rig } = Q, g = W.g, gc = new THREE.Color(C.gold), gt = new THREE.Color(C.goldTop), gd = new THREE.Color(C.goldD), eb = new THREE.Color(C.email), eh = new THREE.Color(C.emailTop);
  // --- Kragen: Reif um den Halsansatz, darunter Lagen von Federn aus Goldblech, vorn am längsten ---
  const vk = (k) => 0.17 + 0.17 * Math.cos(k * BGW_TAU), n = fern ? 14 : 28, P = Array.from({ length: n + 1 }, (_, i) => Q.halsPt(vk(i / n), i / n, 0.046).p);
  const G0 = Q.halsGew(0.14);
  bkoZug3(A, id + ':kragenreif', P, [0.042, 0.042], fern ? 28 : 40, fern ? 10 : 8, { col: (v, a) => (Math.cos(a * 2) > 0.3 ? C.goldTop : C.gold), gew: () => G0, haut: 0, shine: 1, mat: 'face', noShadow: true });
  bgwGefieder3(A, id + ':goldfedern', (E) => {
    // [Versatz unter den Reif, Abstand von der Haut, Länge, halbe Breite, Zahl]
    for (const [dv, h, l0, w, N] of fern ? [[0.03, 0.085, 0.34, 0.105, 9]] : [[0.13, 0.07, 0.3, 0.066, 14], [0.065, 0.082, 0.28, 0.062, 15], [0.0, 0.088, 0.22, 0.054, 18]]) for (let i = 0; i < N; i++) {
      const e = ((i + 0.5) / N) * 2 - 1, k = 0.5 + e * 0.42, mi = 1 - Math.abs(e), v = vk(k) - dv * (0.4 + 0.6 * mi), o = Q.halsPt(v, k, h), ax = Q.halsAchse(v), tief = dv > 0.1;
      bgwFeder3(E, o.p, bsAdd3([-ax[0], -ax[1], -ax[2]], o.n, 0.3 - 0.1 * mi), o.n, l0 * (0.62 + 0.55 * mi), w, { m: 4, zwei: 0, krumm: 0.06, spitz: 0.3, glanz: 1, farbe: (t, j, u, c) => { if (dv > 0.02) { c.copy(eb).lerp(eh, j ? 0.1 : 0.55); c.lerp(j ? gc : gt, Math.max(j ? 0.35 : 0, hautStufe3(0.6, 0.86, t))); } else c.copy(tief ? gd : gc).lerp(gt, j ? 0.55 * hautStufe3(0.55, 1, t) : 0.7); c.multiplyScalar(0.62 + 0.38 * hautStufe3(0, 0.4, t)); }, gew: () => G0 });
    }
  }, { mat: 'face' });
  // Sturmstein auf der Brust
  const st = Q.halsPt(vk(0.5) - 0.035, 0.5, 0.125);
  bgwBrosche3(A, st.p, bgwNorm3(bsAdd3(st.n, [0, 0.12, 0])), 0.098, { trim: C.gold, gem: C.gem, gemTop: C.gemTop }, GDR.hals[1]);
  if (!fern) for (const sx of BS_SIDES3) for (const [dk, r] of [[0.075, 0.046], [0.145, 0.036]]) { const o = Q.halsPt(vk(0.5 + sx * dk) - 0.02, 0.5 + sx * dk, 0.118); bgwBrosche3(A, o.p, o.n, r, { trim: C.gold, gem: C.gem, gemTop: C.gemTop }, GDR.hals[1]); }
  // --- Stirnreif: Band über den Brauen mit fünf goldenen Zacken, vorn ein Stein ---
  const kp = (v, k) => { const a = k * BGW_TAU, c = Math.cos(a), s = Math.sin(a); return [s * mkrTab3(GRE_KT3, v, 2), mkrTab3(GRE_KT3, v, 1) + c * mkrTab3(GRE_KT3, v, c > 0 ? 3 : 4), -0.22 + 0.565 * v]; };
  const auf = (v, k, h) => { const p = kp(v, k), m = [0, mkrTab3(GRE_KT3, v, 1), p[2]], d = bgwNorm3([p[0] - m[0], p[1] - m[1], 0]); return { p: bsAdd3(p, d, h), n: d }; };
  const bv = (e) => 0.74 - 0.3 * e * e, B = Array.from({ length: 13 }, (_, i) => { const e = i / 6 - 1; return auf(bv(e), 0.205 * e, 0.024).p; });
  bkoZug3(K, id + ':stirnreif', B, (v) => 0.0165 - 0.006 * Math.abs(v * 2 - 1), 20, 7, { col: (v, a) => (Math.cos(a * 2) > 0.2 ? C.goldTop : C.gold), gew: () => [[GDR.head, 1]], haut: 0, shine: 1, mat: 'face', platt: 1.5, noShadow: true });
  bgwGefieder3(K, id + ':zacken', (E) => {
    for (const e of fern ? [-0.62, 0, 0.62] : [-0.84, -0.44, 0, 0.44, 0.84]) {
      const o = auf(bv(e), 0.205 * e, 0.02), l = 0.2 - 0.09 * Math.abs(e);
      bgwFeder3(E, o.p, [o.n[0] * 0.62, 0.3 + o.n[1] * 0.4, -0.78], bsAdd3([0, 0, 0.75], o.n, 0.8), l, 0.03 * (fern ? 1.5 : 1), { m: 4, krumm: -0.16, spitz: 0.85, glanz: 1, farbe: (t, j, u, c) => { c.copy(gc).lerp(gt, j ? 0.3 * t : 0.7); if (u < 0) c.multiplyScalar(0.72); }, gew: () => [[GDR.head, 1]] });
    }
  }, { mat: 'face' });
  const si = auf(0.77, 0, 0.03);
  bgwBrosche3(K, si.p, bgwNorm3([0, 0.8, 0.6]), 0.03, { trim: C.gold, gem: C.gem, gemTop: C.gemTop }, GDR.head);
  // --- Reife an den Fängen und vor der Quaste ---
  for (const s of [0, 1]) {
    const sx = s ? -1 : 1, m = (p) => [sx * p[0], p[1], p[2]], r = greReif3(Q, 'fang' + s, s ? GDR.loFR : GDR.loFL, m(g.ellbogen), m(g.handgelenk), 0.6, 0.055, 0.03);
    if (!fern) { const n = bgwNorm3([sx, 0.1, 0.55]), k = n[0] * r.d[0] + n[1] * r.d[1] + n[2] * r.d[2], q = bgwNorm3([n[0] - r.d[0] * k, n[1] - r.d[1] * k, n[2] - r.d[2] * k]); bgwBrosche3(A, bsAdd3(r.m, q, r.r + 0.012), q, 0.034, { trim: C.gold, gem: C.gem, gemTop: C.gemTop }, s ? GDR.loFR : GDR.loFL); }
  }
  greReif3(Q, 'rute', GDR.t[4], g.rute5, g.rute6, 0.6, 0.05, 0.026, { fang: 0.14 });
}
const GRE_KAELOS3 = {
  wuchs: 'fuerst', worldH: 4.6, boss: 1, zusatz: greSchmuck3, V: {
    hell: 1,
    fell: '#a9742f', fellTop: '#d8a452', bauch: '#ecd6a4', unter: '#8a6234', brust: '#b07a34', brustTip: '#f2cc7e',
    lauf: '#d8962c', laufD: '#96601a', kralle: '#2a2632', kralleTop: '#6c6478', kopf: '#e8e2d6', kopfTop: '#f4f0e8', kopfTip: '#ffffff', wange: '#e6e0d4', strich: '#33405e',
    schnabel: '#eaa92e', schnabelD: '#7a4a18', wachs: '#f6cc58', eye: '#ffb81e', feather: '#dfdbd4', featherB: '#c6cedc', featherTip: '#2f5390', band: '#7f9cca', deck: '#cdbf9f', deckU: '#dcd8cc', deckTip: '#fffaee', mantel: '#c79a54', mantelTip: '#ffeec6',
    schopf: '#f2ede2', schopfTip: '#33599a', quaste: '#5e4022', quasteTip: '#33220f', schopfL: 1.45, ohrL: 1.25, gold: '#d99a22', goldTop: '#ffe28a', goldD: '#a86c14', gem: '#2f7fe0', gemTop: '#c8ecff', email: '#274f96', emailTop: '#6f9fe0', durch: '#fff0d0'
  }
};
// Bewegung: dieselbe wie beim Sturmgreif, nur schwerer – und er fliegt erst auf, wenn sein Ziel weit weg ist
const GRE_FB3 = bwTafel(Object.assign(Object.fromEntries(Object.entries(DRA_F3).map(([n, [w, z]]) => [n, [w * 0.9, z]])), { kopfX: [11.5, 0.88], kopfZ: [14, 0.9], jaw: [14, 0.95] }));
const GRE_KAELOS_DEF3 = {
  melee: ['krallen', 'schnabel', 'claw', 'krallen', 'fluegel'], tafel: GRE_FB3, kopfF: bwFeder(15, 0.92), einlagen: GRE_RUHE3, ziel3: greZiel3, hieb3: greHieb3, anim: greAnim3, flug: 0.62, flugAb: 7, flapHz: 1.05
};
const greKaelos3 = (b) => greBau3(b, 'kaelos', GRE_KAELOS3, 0);
MON3_SCHRITTE.kaelos = () => greBauS3(new Bake3(true), 'kaelos', GRE_KAELOS3, 0);
