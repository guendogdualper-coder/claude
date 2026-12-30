'use strict';
// ============================================================================================================
// Kraken in 3D (seit 16.83): Rankenkrake (Nebelküste) und der Boss Ulgor. Bis 16.82: Spinnenkörper mit längeren Beinen.
//
// Körper nach echten Kraken: ein weicher Mantel (Eingeweidesack) hinter dem Kopf, Augen auf zwei Höckern mit quer liegender
// Pupille, darüber zwei Hautzipfel, seitlich das Atemrohr; acht Fangarme, die sich zur Spitze verjüngen, mit zwei Reihen
// Saugnäpfen an der hellen Unterseite; zwischen den Ansätzen eine Haut. Skelett: das der Spinnen (bsSpiderRig3) und je
// Fangarm zwei weitere Knochen (KRK_SP3) für die Spitze. Der innere Teil des Arms steht wie ein Spinnenbein auf dem Boden
// (spnStand3), der äußere schlängelt sich nach (krkPost3).
//
// Plan C (krkReg3): arm (Länge), armR (Dicke), Farben haut/hautTop/hautD (Flecken)/bauch/napf/napfD, eye, ader (leuchtend),
// tang/tangTop, pocke/pockeTop/pockeD, warzen (Menge), zusatz(Q)
// ============================================================================================================
const KRK_TAU = Math.PI * 2;
// Fangarmpaare 1 … 4: Richtung (0 = nach vorn), Länge, Bogen zur Seite links und rechts (nicht spiegelgleich)
const KRK_PAAR3 = [[0.42, 1.0, 0.16, -0.2], [1.08, 0.94, -0.2, 0.17], [1.84, 0.96, 0.18, -0.15], [2.62, 1.02, -0.17, 0.2]];
const KRK_SP3 = 35; // erster Knochen der Armspitzen: 35 + 2·Arm, 36 + 2·Arm (Reihenfolge der Arme wie BS_SPI_LEGS3)
// Leib von vorn (v 0) bis zur Spitze des Mantels (v 1): [v, z, Mitte y, halbe Breite, oben, unten]
const KRK_LEIB3 = [[0, 0.5, 0.45, 0.02, 0.02, 0.02], [0.05, 0.475, 0.46, 0.14, 0.13, 0.09], [0.12, 0.41, 0.485, 0.22, 0.22, 0.13], [0.22, 0.29, 0.52, 0.275, 0.29, 0.16], [0.33, 0.14, 0.56, 0.275, 0.29, 0.18], [0.42, 0.0, 0.61, 0.255, 0.265, 0.2], [0.51, -0.15, 0.7, 0.31, 0.32, 0.25], [0.62, -0.34, 0.78, 0.39, 0.395, 0.31], [0.74, -0.57, 0.82, 0.41, 0.41, 0.33], [0.85, -0.79, 0.82, 0.345, 0.335, 0.285], [0.94, -0.95, 0.79, 0.21, 0.2, 0.18], [1, -1.03, 0.77, 0.02, 0.02, 0.02]];
function krkMass3(C) {
  const L = C.arm || 1, z0 = 0.17;
  const arme = KRK_PAAR3.map(([w, l]) => { const s = Math.sin(w), c = Math.cos(w), at = (r, y) => [s * r, y, z0 + c * r]; return [at(0.19, 0.42), at(0.19 + 0.31 * L * l, 0.57), at(0.19 + 0.82 * L * l, 0.085), at(0.19 + 1.12 * L * l, 0.06)]; });
  return {
    body: [0, 0.5, 0.05], chest: [0, 0.5, 0.16], neck: [0, 0.54, 0.2], head: [0, 0.6, 0.26], jaw: [0, 0.44, 0.42],
    tail: [[0, 0.62, -0.02], [0, 0.76, -0.33], [0, 0.8, -0.66]], fl: arme[0], l2: arme[1], l3: arme[2], bl: arme[3], ear: [0.23, 0.56, 0.1], beine: arme, y: 0.5, krake: true
  };
}
// Verlauf eines Fangarms: vom Kopf im Bogen auf den Boden, dann in einem Schwung zur Seite, die Spitze rollt sich ein
const KRK_HALB3 = [0.13, 0.135, 0.108, 0.078, 0.057, 0.043, 0.031, 0.024, 0.017, 0.006];
function krkWeg3(C, i, sx) {
  const L = (C.arm || 1) * KRK_PAAR3[i][1], w = KRK_PAAR3[i][0], kr = (sx > 0 ? KRK_PAAR3[i][2] : KRK_PAAR3[i][3]) * (C.arm || 1), s = Math.sin(w) * sx, c = Math.cos(w), at = (r, y, q = 0) => [s * (0.19 + r * L) - c * q * kr, y, 0.17 + c * (0.19 + r * L) + s * q * kr];
  const roll = i % 2 ? 1 : -1;
  return [at(-0.14, 0.44), at(0, 0.42), at(0.31, 0.57), at(0.82, 0.085, 0.1), at(1.12, 0.06, 0.85), at(1.36, 0.047, 1.25), at(1.54, 0.045, 0.95), at(1.6, 0.075, 0.45 + 0.1 * roll), at(1.52, 0.125, 0.22), at(1.44, 0.1, 0.36)];
}
// Ringe entlang des Arms mit mitgeführter Oberseite (dreht sich in der Rolle nicht um)
function krkRinge3(C, i, sx, n) {
  const P = krkWeg3(C, i, sx), k = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), Q = [], U = new THREE.Vector3(0, 1, 0), T = new THREE.Vector3(), Z = new THREE.Vector3();
  for (let j = 0; j <= n; j++) {
    const t = k.getUtoTmapping(j / n), g = t * (P.length - 1), a = Math.min(P.length - 2, Math.floor(g)), f = g - a, e = f * f * (3 - 2 * f), p = k.getPoint(t);
    k.getTangent(t, T).normalize();
    U.addScaledVector(T, -U.dot(T)).normalize();
    Z.crossVectors(T, U).normalize();
    Q.push({ p: [p.x, p.y, p.z], t: [T.x, T.y, T.z], u: [U.x, U.y, U.z], s: [Z.x, Z.y, Z.z], r: (KRK_HALB3[a] + (KRK_HALB3[a + 1] - KRK_HALB3[a]) * e) * (C.armR || 1), g });
  }
  return Q;
}
// weite Übergänge zwischen den Knochen: der Arm biegt sich wie Gummi, ohne Knick
function krkGew3(n, g) {
  const [ub, lb, pb] = BS_SPI_LEGS3[n], a = hautStufe3(1.2, 2.7, g), b = hautStufe3(2.3, 3.7, g), c = hautStufe3(3.4, 4.7, g), d = hautStufe3(4.5, 5.9, g);
  return [[ub, 1 - a], [lb, a * (1 - b)], [pb, a * b * (1 - c)], [KRK_SP3 + n * 2, a * b * c * (1 - d)], [KRK_SP3 + 1 + n * 2, a * b * c * d]];
}
const krkPunkt3 = (Q, a, k = 1) => { const c = Math.cos(a) * Q.r * k, s = Math.sin(a) * Q.r * k; return [0, 1, 2].map((i) => Q.p[i] + Q.s[i] * c + Q.u[i] * s); };
// fleckige Haut: helle und dunkle Felder in zwei Größen
function krkFarben3(C) {
  const g = new THREE.Color(C.haut), h = new THREE.Color(C.hautTop), d = new THREE.Color(C.hautD), b = new THREE.Color(C.bauch);
  return (c, x, y, z, unten) => {
    const r = gdrRausch3(x * 4.6 + 3.1, y * 4.6, z * 4.6 + 8), q = gdrRausch3(x * 11 + 1, y * 11 + 5, z * 11);
    c.copy(g).lerp(h, 0.75 * hautStufe3(0.42, 0.72, r)).lerp(d, 0.75 * hautStufe3(0.5, 0.26, r)).lerp(d, 0.4 * hautStufe3(0.62, 0.8, q)).lerp(h, 0.3 * hautStufe3(0.38, 0.2, q));
    c.lerp(b, unten);
  };
}
function krkArme3(A, id, C) {
  const fern = GEO3_LOD < 1, n = fern ? 13 : 32, m = fern ? 5 : 10, F = krkFarben3(C);
  return BS_SPI_LEGS3.map(([, , , sx, i], arm) => {
    const netz = (nn, mm, art) => {
      const Q = krkRinge3(C, i, sx, nn), at = (v) => Q[Math.round(v * nn)];
      return mkrRinge3('krk:arm' + id + arm + art, nn, mm, (v, k) => krkPunkt3(at(v), k * KRK_TAU), (c, v, k) => {
        if (art) { c.set('#000000'); return; }
        const q = at(v), s = Math.sin(k * KRK_TAU), p = krkPunkt3(q, k * KRK_TAU);
        F(c, p[0], p[1], p[2], hautStufe3(-0.15, -0.75, s));
        c.multiplyScalar(0.78 + 0.26 * hautStufe3(-0.9, 0.9, s));
      }, (v) => krkGew3(arm, at(v).g), (v, k) => (art ? 0 : 0.35 + 0.55 * hautStufe3(-0.4, 0.4, Math.sin(k * KRK_TAU))), 0.42);
    };
    A(netz(n, m, ''), null, { ao: 0, noShadow: true });
    if (!fern) A(netz(12, 4, ':schatten'), '#000000', { mat: 'shadow', ao: 0 });
    return krkRinge3(C, i, sx, 40);
  });
}
// Saugnäpfe: zwei Reihen heller Schalen mit dunkler Mitte an der Unterseite (nur nah)
function krkNaepfe3(A, id, arme, C) {
  if (GEO3_LOD < 1) return;
  A(geo3('krk:naepfe' + id, () => {
    const pos = [], cl = [], si = [], sw = [], idx = [], hell = new THREE.Color(C.napf), rand = new THREE.Color(C.napfD), c = new THREE.Color(), S = 6;
    arme.forEach((R, arm) => {
      for (let j = 7; j < 39; j++) for (const sx of [1, -1]) {
        if ((j + (sx > 0 ? 0 : 1)) % 2) continue;
        const Q = R[j], a = -Math.PI / 2 + sx * 0.5, p = krkPunkt3(Q, a, 0.97), n = new THREE.Vector3(...krkPunkt3(Q, a)).sub(new THREE.Vector3(...Q.p)).normalize(), T = new THREE.Vector3(...Q.t), X = new THREE.Vector3().crossVectors(T, n).normalize(), r = Q.r * 0.36, G = krkGew3(arm, Q.g), o = pos.length / 3;
        for (let k = 0; k < S * 2 + 1; k++) {
          const w = (k % S) / S * KRK_TAU, f = k < S ? 1 : k < S * 2 ? 0.7 : 0, h = k < S ? 0 : k < S * 2 ? 0.34 : 0.05, q = [0, 1, 2].map((e) => p[e] + (X.getComponent(e) * Math.cos(w) + T.getComponent(e) * Math.sin(w)) * r * f + n.getComponent(e) * r * h);
          pos.push(...q);
          c.copy(k < S ? rand : k < S * 2 ? hell : rand).multiplyScalar(k === S * 2 ? 0.6 : 1);
          cl.push(c.r, c.g, c.b);
          aelPushW3(si, sw, G);
        }
        for (let k = 0; k < S; k++) { const u = (k + 1) % S; idx.push(o + k, o + S + k, o + S + u, o + k, o + S + u, o + u, o + S + k, o + S * 2, o + S + u); }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    // zeigt die Schale nach innen: umdrehen
    const v = (k) => new THREE.Vector3(pos[idx[k] * 3], pos[idx[k] * 3 + 1], pos[idx[k] * 3 + 2]), a0 = v(6), n0 = v(7).sub(a0).cross(v(8).sub(a0)), u0 = new THREE.Vector3(...krkPunkt3(arme[0][7], -Math.PI / 2 + 0.5)).sub(new THREE.Vector3(...arme[0][7].p));
    if (n0.dot(u0) < 0) for (let k = 0; k < idx.length; k += 3) { const q = idx[k]; idx[k] = idx[k + 1]; idx[k + 1] = q; }
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }), null, { mat: 'face', ao: 0, haut: 0, noShadow: true, shine: 0.4 });
}
// Haut zwischen den Fangarmen: reicht an den Armen weit hinaus, dazwischen im Bogen zurück
function krkSegel3(A, id, C) {
  const fern = GEO3_LOD < 1, nf = fern ? 3 : 7, nq = fern ? 2 : 5, F = krkFarben3(C);
  A(geo3('krk:segel' + id + GEO3_LOD, () => {
    const ordnung = BS_SPI_LEGS3.map(([, , , sx, i], n) => ({ n, w: KRK_PAAR3[i][0] * sx, R: krkRinge3(C, i, sx, 40) })).sort((a, b) => a.w - b.w), pos = [], cl = [], si = [], sw = [], ha = [], idx = [], c = new THREE.Color();
    const auf = (R, g) => { let k = 0; while (k < R.length - 2 && R[k + 1].g < g) k++; const a = R[k], b = R[k + 1], f = Math.max(0, Math.min(1, (g - a.g) / (b.g - a.g || 1))); return [0, 1, 2].map((e) => a.p[e] + (b.p[e] - a.p[e]) * f + (e === 1 ? 0.25 * a.r : 0)); };
    const nw = 8 * nf;
    for (let q = 0; q <= nq; q++) for (let u = 0; u < nw; u++) {
      const i = Math.floor(u / nf), f = (u % nf) / nf, M = ordnung[i], N = ordnung[(i + 1) % 8], bogen = Math.pow(Math.sin(Math.PI * f), 0.7), g = 0.7 + (2.35 - 1.15 * bogen - 0.0) * (q / nq), a = auf(M.R, g), b = auf(N.R, g);
      const wa = Math.atan2(a[0], a[2] - 0.17), dw = ((Math.atan2(b[0], b[2] - 0.17) - wa + KRK_TAU * 1.5) % KRK_TAU) - Math.PI, ra = Math.hypot(a[0], a[2] - 0.17), rb = Math.hypot(b[0], b[2] - 0.17), w = wa + dw * f, r = ra + (rb - ra) * f, y = a[1] + (b[1] - a[1]) * f - 0.1 * bogen * (q / nq);
      const p = [Math.sin(w) * r, y, 0.17 + Math.cos(w) * r];
      pos.push(...p);
      F(c, p[0], p[1], p[2], 0);
      c.multiplyScalar(0.92 - 0.3 * bogen * (1 - 0.35 * (q / nq)));
      cl.push(c.r, c.g, c.b);
      ha.push(150, 0, 0, 255);
      aelPushW3(si, sw, [...krkGew3(M.n, g).slice(0, 2).map(([k, x]) => [k, x * (1 - f)]), ...krkGew3(N.n, g).slice(0, 2).map(([k, x]) => [k, x * f])]);
    }
    for (let q = 0; q < nq; q++) for (let u = 0; u < nw; u++) { const a = q * nw + u, b = q * nw + ((u + 1) % nw); idx.push(a, a + nw, b, b, a + nw, b + nw); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    g.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(ha), 4, true));
    g.setIndex(idx);
    g.computeVertexNormals();
    const N = g.attributes.normal;
    let s = 0;
    for (let k = 0; k < N.count; k++) s += N.getY(k);
    if (s < 0) { for (let k = 0; k < idx.length; k += 3) { const q = idx[k]; idx[k] = idx[k + 1]; idx[k + 1] = q; } g.setIndex(idx); g.computeVertexNormals(); }
    return g;
  }), null, { ao: 0, noShadow: true, shine: 0.35, mat: 'face' });
}

// --- Leib ----------------------------------------------------------------------------------------------------------
const KRK_AUGE3 = { v: 0.245, w: 0.74, r: 0.082 }; // Stelle des Auges auf dem Leib und Halbmesser
function krkLeib3(J, C) {
  // C.mantel: Größe des Mantels (hinter dem Kopf)
  const M = C.mantel || 1, tab = (v, i) => { const x = mkrTab3(KRK_LEIB3, v, i), k = (M - 1) * hautStufe3(0.42, 0.66, v); return i === 1 ? x + 0.9 * k * Math.min(0, x + 0.1) : i === 2 ? x + 0.26 * k : x * (1 + k); };
  const L = {
    z: (v) => tab(v, 1), mitte: (v) => tab(v, 2),
    // w Winkel vom Rücken aus (+ nach links); um die Augen wölbt sich die Haut vor, oben läuft eine flache Falte
    ort: (v, w) => {
      const c = Math.cos(w), s = Math.sin(w), wb = Math.abs(((w + KRK_TAU * 1.5) % KRK_TAU) - Math.PI), h = 0.085 * mkrGlocke3((v - KRK_AUGE3.v) / 0.075) * mkrGlocke3((wb - KRK_AUGE3.w) / 0.34), b = tab(v, 3), o = c > 0 ? tab(v, 4) : tab(v, 5);
      const beule = 1 + 0.055 * (gdrRausch3(s * 1.7 + 5, c * 1.7 + 2, v * 7) - 0.5) * 2 * hautStufe3(0.02, 0.2, v) * hautStufe3(1, 0.9, v);
      return [s * (b * beule + h), tab(v, 2) + c * (o * beule + h) - (c > 0 ? 0.02 * mkrGlocke3(s / 0.16) * hautStufe3(0.45, 0.6, v) : 0), tab(v, 1) + 0.2 * h];
    },
    auf: (v, w, ab = 0) => {
      const e = 0.01, a = L.ort(v, w), p = L.ort(Math.min(0.999, v + e), w), q = L.ort(Math.max(0.001, v - e), w), r = L.ort(v, w + e), s = L.ort(v, w - e);
      const n = new THREE.Vector3(r[0] - s[0], r[1] - s[1], r[2] - s[2]).cross(new THREE.Vector3(p[0] - q[0], p[1] - q[1], p[2] - q[2])).normalize();
      if (n.x * Math.sin(w) + n.y * Math.cos(w) + n.z * (0.4 - v) < 0) n.negate();
      return { p: [a[0] + n.x * ab, a[1] + n.y * ab, a[2] + n.z * ab], n: [n.x, n.y, n.z] };
    }
  };
  L.gew = bsChain3([[BQ3.head, [0, 0.5, 0.55]], [BQ3.head, J.head], [BQ3.body, [0, 0.58, 0.1]], [BQ3.t1, J.tail[0]], [BQ3.t2, J.tail[1]], [BQ3.t3, J.tail[2]], [BQ3.t3, [0, 0.77, -1.1]]]);
  L.knochen = (v) => (v < 0.36 ? BQ3.head : v < 0.5 ? BQ3.t1 : v < 0.68 ? BQ3.t2 : BQ3.t3);
  return L;
}
function krkLeibNetz3(A, id, L, C) {
  const fern = GEO3_LOD < 1, n = fern ? 13 : 32, m = fern ? 14 : 34, F = krkFarben3(C), winkel = (k) => { const w = Math.PI / 2 - k * KRK_TAU; return w < -Math.PI ? w + KRK_TAU : w; };
  const form = (v, k) => L.ort(v, winkel(k)), gew = (v, k) => { const p = form(v, k); return L.gew(0, L.mitte(v), p[2]); };
  A(mkrRinge3('krk:leib' + id, n, m, form, (c, v, k) => {
    const w = winkel(k), p = form(v, k), s = Math.cos(w);
    F(c, p[0], p[1], p[2], 0.8 * hautStufe3(-0.35, -0.85, s));
    // dunklere Mitte auf dem Mantel, heller Hof um die Augen
    c.lerp(new THREE.Color(C.hautD), 0.35 * mkrGlocke3(w / 0.4) * hautStufe3(0.42, 0.62, v));
    c.lerp(new THREE.Color(C.hautTop), 0.55 * mkrGlocke3((v - KRK_AUGE3.v) / 0.07) * mkrGlocke3((Math.abs(w) - KRK_AUGE3.w) / 0.4));
    c.multiplyScalar(0.8 + 0.24 * hautStufe3(-0.8, 0.8, s));
  }, gew, () => 0.85, 0.42), null, { ao: 0, noShadow: true });
  // auch fern: ohne Schattenteil bekäme das ferne Netz keinen Umriss (mergeFace3)
  A(mkrRinge3('krk:leibschatten' + id, 8, 9, form, (c) => c.set('#000000'), gew, () => 0, 0), '#000000', { mat: 'shadow', ao: 0 });
}
// Auge: leuchtende Kuppel, quer liegende Pupille, ein Lid aus Haut darüber
function krkAuge3(A, L, sx, C) {
  const fern = GEO3_LOD < 1, P = L.auf(KRK_AUGE3.v, sx * KRK_AUGE3.w, -0.018), r = KRK_AUGE3.r * (C.augK || 1), Z = new THREE.Vector3(P.n[0] * 1.1, P.n[1] * 0.75, P.n[2] + 0.62).normalize(), Y = new THREE.Vector3(0, 1, 0).addScaledVector(Z, -Z.y).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  const M = (k, h = 0, z = 0) => new THREE.Matrix4().makeBasis(X, Y, Z).scale(new THREE.Vector3(k, k, k)).setPosition(P.p[0] + Y.x * h + Z.x * z, P.p[1] + Y.y * h + Z.y * z, P.p[2] + Y.z * h + Z.z * z), o = { bone: BQ3.head, haut: 0, noShadow: true };
  const rand = darker(C.eye, 0.45), hell = lighter(C.eye, 0.4);
  A(mkrKuppel3('krkauge' + C.eye, 1.75, fern ? 4 : 8, fern ? 8 : 18, (x, y, z) => [x, y, z], (f, a) => (f > 1.4 ? '#1a120a' : f > 1.02 ? rand : f > 0.72 || Math.sin(a) < -0.1 ? C.eye : hell)), null, Object.assign({ mat: 'glow', m: M(r) }, o));
  A(geo3('krk:pupille' + GEO3_LOD, () => {
    const nx = fern ? 5 : 12, pos = [], idx = [], W = 0.74;
    for (let i = 0; i <= nx; i++) { const x = (i / nx) * 2 - 1, h = 0.2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 3)), 0.5) + 0.02; for (const q of [-1, 0, 1]) { const ax = x * W, ay = q * h + 0.05 * x * x; pos.push(Math.sin(ax) * Math.cos(ay) * 1.03, Math.sin(ay) * 1.03, Math.cos(ax) * Math.cos(ay) * 1.03); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }), '#120b05', Object.assign({ mat: 'face', ao: 0, m: M(r) }, o));
  if (!fern) A(ball(5), '#ffffff', Object.assign({ mat: 'glow', p: [0, 1, 2].map((e) => P.p[e] + r * (0.9 * Z.getComponent(e) + 0.42 * Y.getComponent(e) - 0.2 * X.getComponent(e))), s: r * 0.16 }, o));
  // Lid: halbe Schale, die das Auge oben und hinten umschließt
  A(geo3('krk:lid' + C.haut + C.hautTop + GEO3_LOD, () => {
    const na = fern ? 8 : 18, nb = fern ? 2 : 4, pos = [], cl = [], idx = [], c0 = new THREE.Color(C.haut), c1 = new THREE.Color(C.hautTop), c2 = new THREE.Color(C.hautD), c = new THREE.Color();
    for (let j = 0; j <= nb; j++) for (let i = 0; i < na; i++) {
      const a = (i / na) * KRK_TAU, offen = 1.02 - 0.42 * Math.max(0, Math.sin(a)) + 0.1 * Math.max(0, -Math.sin(a)), f = offen + (1.95 - offen) * (j / nb), q = 1.1 + 0.16 * Math.sin(Math.PI * (j / nb)) * (1 + 0.5 * Math.max(0, Math.sin(a)));
      pos.push(Math.sin(f) * Math.cos(a) * q, Math.sin(f) * Math.sin(a) * q, Math.cos(f) * q);
      c.copy(c0).lerp(c1, 0.75 * (1 - j / nb)).lerp(c2, j === 0 ? 0.75 : 0);
      cl.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) { const a = j * na + i, b = j * na + ((i + 1) % na); idx.push(a, a + na, b + na, a, b + na, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }), null, Object.assign({ mat: 'face', ao: 0, shine: 0.35, m: M(r) }, o));
  // Hautzipfel über dem Auge
  const H = L.auf(KRK_AUGE3.v + 0.05, sx * (KRK_AUGE3.w - 0.2), -0.015), h = C.zipfel || 0.15;
  bkoZug3(A, 'krk:zipfel' + sx + C.haut + h, [H.p, [H.p[0] + sx * 0.03, H.p[1] + h * 0.55, H.p[2] - 0.015], [H.p[0] + sx * 0.075, H.p[1] + h, H.p[2] - 0.06]], [0.052, 0.032, 0.006], 6, 7, { col: (v) => (v > 0.6 ? C.hautTop : C.haut), gew: () => [[BQ3.head, 1]], haut: 0.6, noShadow: true, zu: 1 });
}
function krkKrake3(b, id, C) {
  const A = adder(b, null), J = krkMass3(C), rig = bsSpiderRig3(J), L = krkLeib3(J, C), fern = GEO3_LOD < 1;
  // je Fangarm zwei Knochen für die Spitze
  BS_SPI_LEGS3.forEach(([, , pb, sx, i], n) => { const P = krkWeg3(C, i, sx); rig.push({ pos: P[4], parent: pb }, { pos: P[5], parent: KRK_SP3 + n * 2 }); });
  bkoHaut3(b, { C: Object.assign({ hautArt: 'haut', hautMass: 2.3, hautKraft: 0.6, hautDunkel: 0.4, hautGlanz: 0.3 }, C), hautStd: 0 });
  krkLeibNetz3(A, id, L, C);
  const arme = krkArme3(A, id, C);
  krkSegel3(A, id, C);
  krkNaepfe3(A, id, arme, C);
  for (const sx of [1, -1]) krkAuge3(A, L, sx, C);
  // Atemrohr auf der linken Seite
  bkoZug3(A, id + ':rohr', [[0.2, 0.53, 0.12], [0.3, 0.52, 0.08], [0.375, 0.545, 0.02], [0.42, 0.575, -0.03]], [0.075, 0.066, 0.052, 0.058], 6, 9, { col: (v) => (v > 0.85 ? C.bauch : v > 0.4 ? C.hautTop : C.haut), gew: () => [[BQ3.earL, 1]], haut: 0.6, noShadow: true, zu: 1 });
  pointAt3(A, cyl3(1, 1, 0.1, fern ? 6 : 10), '#120c0a', [0.424, 0.578, -0.034], [0.6, 0.45, -0.66], { bone: BQ3.earL, s: [0.04, 0.05, 0.04], haut: 0, noShadow: true, mat: 'face' });
  // Warzen und kleine Hautspitzen auf Mantel und Kopf
  if (!fern) spnDorn3(A, id + ':warzen', (neu) => {
    const nr = Math.round(46 * (C.warzen == null ? 1 : C.warzen));
    for (let e = 0; e < nr; e++) { const z = (q) => bkoZufall3(e * 7 + q), v = 0.16 + 0.76 * ((e + 0.5) / nr), w = (((e * 2.399) % KRK_TAU) - Math.PI) * 0.55, P = L.auf(v, w, -0.012); neu(P.p, [P.n[0], P.n[1], P.n[2] - 0.45], 0.035 + 0.045 * z(1) * z(1), 0.019 + 0.012 * z(2), L.gew(0, L.mitte(v), P.p[2]), z(3)); }
  }, C.haut, C.hautTop, { glanz: 0.35 });
  const Q = { b, A, id, C, J, L, arme, fern };
  if (C.zusatz) for (const f of [].concat(C.zusatz)) f(Q);
  let H = 0;
  for (let v = 0.5; v < 0.9; v += 0.02) H = Math.max(H, L.ort(v, 0.2)[1]);
  return { rig, J, height: H + 0.03, noFlair: true, krk: { C } };
}
// Tang, der über Mantel oder Arm hängt: ein gewelltes Band
function krkTang3(Q, i, v0, v1, w0, w1, breit) {
  spnBand3(Q.A, Q.id + ':tang' + i, Q.L, (t) => [v0 + (v1 - v0) * t + 0.012 * Math.sin(t * 8 + i), w0 + (w1 - w0) * t + 0.09 * Math.sin(t * 6 + i * 2)], (t) => breit * Math.pow(Math.sin(Math.PI * (0.06 + 0.9 * t)), 0.5) * (1 + 0.22 * Math.sin(t * 26 + i)), 26, Q.C.tangTop, { rand: Q.C.tang, mat: 'face', ab: 0.016 });
}
// Leuchtflecken: kleine flache Linsen auf dem Mantel und der Oberseite der Arme
function krkLichter3(Q, liste, armG, col) {
  const fleck = (p, n, r, bone) => {
    const o = { bone, noShadow: true, haut: 0 };
    if (!Q.fern) pointAt3(Q.A, lathe3('krk:hof', [[1.5, -0.12], [1.42, 0.1], [1.1, 0.2], [0.02, 0.16]], 12), Q.C.hautD, p, n, Object.assign({ s: r, mat: 'face' }, o));
    pointAt3(Q.A, lathe3('krk:fleck', [[1, 0], [0.92, 0.22], [0.6, 0.38], [0.02, 0.44]], 12), col, p, n, Object.assign({ s: Q.fern ? r * 1.15 : r, mat: 'glow' }, o));
  };
  for (const [v, w, r] of liste) for (const sx of [1, -1]) { const P = Q.L.auf(v, sx * w, Q.fern ? 0.012 : 0.0); fleck(P.p, P.n, r, Q.L.knochen(v)); }
  Q.arme.forEach((R, n) => { for (const g0 of armG) { let K = R[0]; for (const q of R) if (Math.abs(q.g - g0) < Math.abs(K.g - g0)) K = q; fleck(krkPunkt3(K, Math.PI / 2, Q.fern ? 1.1 : 0.98), K.u, K.r * 0.2, krkGew3(n, g0).sort((a, b) => b[1] - a[1])[0][0]); } });
}

// --- Bewegung ----------------------------------------------------------------------------------------------------
// peitsche: beide Vorderarme hoch und einrollen, dann nach vorn schlagen; greifen: weit öffnen und vorn zusammenschlagen;
// maul: vier Arme hoch, der Mantel bläht sich, alles fällt nieder
const KRK_HIEB3 = {
  peitsche: {
    A: { rear: 0.34, legsUp: 1.1, vor: -0.24, glow: 0.35, crouch: -0.1 },
    B: { rear: -0.12, legsUp: -0.05, vor: 0.5, crouch: 0.3 },
    C: { vor: 0.3, crouch: 0.22 }
  },
  greifen: {
    A: { rear: 0.2, legsUp: 0.5, curl: -0.9, vor: -0.2, glow: 0.3 },
    B: { rear: -0.05, legsUp: 0.28, curl: 1, vor: 0.46, crouch: 0.15 },
    C: { legsUp: 0.12, curl: 0.95, vor: 0.34, crouch: 0.2 }
  },
  hieb: {
    A: { rear: 0.22, clawUp: 1.1, clawS: 0.6, twist: 0.3, vor: -0.16, glow: 0.2 },
    B: { rear: -0.03, clawUp: 0.1, clawS: -0.7, twist: -0.25, vor: 0.36, crouch: 0.15 },
    C: { clawUp: 0, clawS: -0.85, twist: -0.32, vor: 0.26, crouch: 0.2 }
  },
  maul: {
    A: { rear: 0.55, legsUp: 1.3, vor: -0.2, glow: 0.9, crouch: -0.2 },
    B: { rear: -0.12, legsUp: -0.1, vor: 0.4, crouch: 0.6 },
    C: { rear: 0, crouch: 0.45, vor: 0.28 }
  }
};
const KRK_GESTEN3 = [
  [2.8, (T, k, u) => { T.glow += 0.6 * k; T.rear += 0.12 * k; }],
  [2.6, (T, k, u, s) => { T.twist += 0.22 * s * k; T.look *= 1 - k; T.clawUp += 0.25 * k; }],
  [2.4, (T, k) => { T.crouch += 0.55 * k; T.curl += 0.3 * k; }],
  [3.0, (T, k, u) => { T.clawUp += 0.75 * k; T.clawS += 0.35 * k * Math.sin(u * 3); }]
];
function krkPost3(P, c, e, stage, B, a) {
  if (stage !== 'post') return;
  const S = c.S, t = c.zt, m = a.model, G = spnBeine3(m), def = m.def3 || BOSS3[m.boss3], gw = S.gw || 0, gg = gw * (0.2 + 0.8 * (S.gv || 0)), ruhe = 1 - gw, cyc = S.cyc * KRK_TAU, body = B[BQ3.body], chest = B[BQ3.chest];
  chest.rotation.set(0, 0, 0);
  chest.scale.set(1, 1, 1);
  const u = c.corpse ? c.now - e.start - def.tod.at : -1, k = u <= 0 ? 0 : Math.min(1, u / def.tod.dur), rk = k * k * (3 - 2 * k), rear = Math.max(0, P.rear), frei = Math.max(0, P.legsUp), hop = Math.min(1, Math.max(0, P.hover) * 5);
  // Leib: wiegt sich weich über den Armen; sinkt nach dem Tod in sich zusammen
  body.rotation.x = body.rotation.x * 0.55 - 0.03 * gg * Math.cos(cyc * 2);
  body.rotation.y += (0.18 * S.lookY + gg * 0.05 * Math.sin(cyc)) * (1 - rk);
  body.rotation.z = (0.07 * P.gew + 0.045 * bwWehen(t * 0.6, 3)) * ruhe + gg * 0.05 * Math.sin(cyc + 0.8) + (e.flip ? -0.12 : 0.12) * rk;
  body.position.y += 0.022 * bwWehen(t * 0.7, 2) * ruhe - 0.02 * hop - 0.29 * rk + (k >= 1 ? 0.018 * Math.exp(-5 * (u - def.tod.dur)) * Math.sin((u - def.tod.dur) * 11) : 0);
  body.position.x += 0.03 * bwWehen(t * 0.5, 8) * ruhe;
  // Wucht: beim Peitschen strecken sich die Arme und schlagen weit vorn auf
  // (das Tempo der Pose und die Wucht laufen weich nach, sonst schnappen die Spitzen)
  const fw = 1 - Math.exp(-c.dt * 20), zi = (n, z) => (S[n] = (S[n] || 0) + (z - (S[n] || 0)) * fw), leb = c.corpse ? Math.exp(-13 * Math.max(0, c.now - e.start)) : 1;
  const vL = zi('krL', bwKlemm(S.V.legsUp || 0, -9, 9)), vC = zi('krC', bwKlemm(S.V.clawUp || 0, -9, 9)), wucht = zi('krW', c.sl && (S.kind === 'peitsche' || S.kind === 'maul') ? c.sl.hieb : 0);
  for (let n = 0; n < 8; n++) {
    const { ub, lb, pb, sx, i, n0 } = G[n], v = i === 0 ? 1 : i === 1 ? 0.62 : 0, w = t * 1.25 + n * 1.9, wk = 1 - rk;
    // tastende Arme: heben sich langsam, einer nach dem anderen
    const ta = leb * bwStufe(0.35, 0.95, bwWehen(t * 0.55, 3 + n * 6)) * ruhe * (1 - Math.min(1, frei)) * (i < 2 ? 1 : 0.6);
    let hu = v * (0.62 * P.legsUp + 0.1 * rear) + 0.22 * ta, hm = v * 0.62 * P.legsUp + 0.28 * ta, hp = v * 0.42 * P.legsUp + 0.2 * ta, se = i < 2 ? sx * (-0.55 * P.curl * v + 0.14 * frei * v) + 0.12 * ta * Math.sin(t * 1.3 + n) : 0, rolle = 0.75 * v * frei + 0.35 * ta - 0.085 * v * vL;
    if (i === 0 && sx > 0) { hu += 0.6 * P.clawUp; hm += 0.6 * P.clawUp; hp += 0.35 * P.clawUp; se += 0.85 * P.clawS; rolle += 0.7 * Math.max(0, P.clawUp) - 0.08 * vC; }
    if (hop > 0) { hu -= 0.35 * hop; hm += 0.3 * hop; }
    let f = (1 - hop) * (1 - 0.8 * ta);
    if (i < 2) f *= 1 - Math.min(1, v * (1.5 * frei + 0.9 * Math.abs(P.curl)));
    if (i === 0 && sx > 0) f *= 1 - Math.min(1, 1.6 * Math.max(0, P.clawUp) + 0.8 * Math.abs(P.clawS));
    rolle -= 0.6 * v * wucht;
    _spFest[n] = Math.max(0, f);
    _spAus[n] = 1 + 0.32 * v * wucht + 0.16 * rk;
    _spHeb[n] = 0.03 * Math.max(0, bwWehen(t * 0.6, 20 + n * 7)) * ruhe * wk;
    B[ub].quaternion.setFromAxisAngle(_b3Y, se).multiply(_spQ.setFromAxisAngle(n0, hu));
    B[lb].quaternion.setFromAxisAngle(n0, hm);
    B[pb].quaternion.setFromAxisAngle(n0, hp);
    // Spitze: eine Welle läuft hinaus; gehobene Arme rollen sich ein, beim Schlag bleibt die Spitze zurück
    const am = (0.16 + 0.1 * gg) * wk, q1 = am * Math.sin(w) - 0.2 * gg * Math.sin(cyc + G[n].off * KRK_TAU + 0.6), q2 = 1.7 * am * Math.sin(w - 1.25) - 0.25 * gg * Math.sin(cyc + G[n].off * KRK_TAU - 0.5), h = 0.05 * Math.max(0, Math.sin(w * 0.8 + 1)) * wk * ruhe;
    B[KRK_SP3 + n * 2].quaternion.setFromAxisAngle(_b3Y, q1).multiply(_spQ.setFromAxisAngle(n0, 0.7 * rolle + h));
    B[KRK_SP3 + 1 + n * 2].quaternion.setFromAxisAngle(_b3Y, q2).multiply(_spQ.setFromAxisAngle(n0, 1.15 * rolle + h + (k > 0 ? 0.1 * Math.exp(-3 * Math.max(0, u)) * Math.sin(u * 22 + n) : 0)));
  }
  // nach dem Tod strecken sich die Arme schlaff aus
  spnStand3(a, B, S, gw);
  _spAus.fill(1);
  // Mantel: atmet, bläht sich beim Drohen, schwingt nach
  const t1 = B[BQ3.t1], t2 = B[BQ3.t2], t3 = B[BQ3.t3], atem = Math.sin(t * 1.9) * (1 - rk), pump = Math.max(0, P.glow) * (0.09 + 0.02 * Math.sin(c.t * 13));
  t1.rotation.y = 0.4 * t1.rotation.y - gg * 0.09 * Math.sin(cyc - 0.7) + 0.05 * bwWehen(t * 0.6, 31) * ruhe;
  t2.rotation.y = 0.5 * t2.rotation.y - gg * 0.08 * Math.sin(cyc - 1.4) + 0.06 * bwWehen(t * 0.6 - 0.5, 31) * ruhe;
  t3.rotation.y = 0.5 * t3.rotation.y;
  t1.rotation.x = 0.03 * atem + 0.4 * P.rear + 0.12 * P.glow - 0.7 * S.lehn.x + gg * 0.06 * Math.cos(cyc * 2 - 0.7) - 0.1 * P.crouch - 0.36 * rk;
  t2.rotation.x = 0.05 * bwWehen(t * 0.7, 44) - 0.5 * S.lehn.x + gg * 0.05 * Math.cos(cyc * 2 - 1.5) - 0.1 * rk;
  t3.rotation.x = 0.06 * bwWehen(t * 0.7 - 0.6, 44) - 0.08 * rk;
  t2.scale.set(1 + 0.035 * atem + pump + 0.1 * rk, 1 + 0.045 * atem + pump - 0.26 * rk, 1 - 0.02 * atem + 0.02 * rk);
  const nk = B[BQ3.neck], hd = B[BQ3.head];
  nk.rotation.set(0, nk.rotation.y * 0.3, 0);
  hd.rotation.set(hd.rotation.x * 0.2, hd.rotation.y * 0.35, hd.rotation.z * 0.3);
  B[BQ3.jaw].rotation.set(0, 0, 0);
  // Atemrohr: pumpt
  const ro = B[BQ3.earL], pu = Math.sin(t * 1.9 - 0.8) * (1 - rk);
  ro.rotation.set(0.1 * bwWehen(t * 0.8, 60), 0.16 * pu, 0.1 * pu);
  ro.scale.set(1 + 0.05 * pu, 1 + 0.08 * pu, 1 + 0.08 * pu);
}

// --- Anmeldung -----------------------------------------------------------------------------------------------------
function krkPunkte3(C) {
  const J = krkMass3(C), L = krkLeib3(J, C), o = L.ort(0.7, 0), h = L.ort(1, 0);
  return {
    mouth: [BQ3.head, [0, 0.44, 0.52]], emit: [BQ3.head, [0, 0.66, 0.5]], core: [BQ3.body, [0, 0.7, 0.1]], back: [BQ3.t2, [0, o[1] - 0.05, o[2]]],
    weapon: [BQ3.pwFL, [J.fl[2][0], 0.2, J.fl[2][2] + 0.2]], sky: [BQ3.t2, [0, o[1] + 0.05, o[2]]], tail: [BQ3.t3, [0, h[1], h[2]]], crown: [BQ3.head, [0, 0.95, 0.25]]
  };
}
const KRK_DEF3 = { kind: 'quad', spider: true, hieb: KRK_HIEB3, gesten: KRK_GESTEN3, anim: krkPost3, gait: 0.95 };
function krkReg3(id, C, D) {
  C.id = id;
  C.bau = krkKrake3;
  C.def = Object.assign({}, KRK_DEF3, { mob: 1, tod: { at: 0.2, dur: 0.75 }, bruell: 0.5, blob: 1.6, melee: ['peitsche', 'greifen', 'hieb'], pts: krkPunkte3(C), C }, D);
  GMO3[id] = C;
}
// Rankenkrake: moosgrün mit rostigen Flecken, Tang über dem Mantel
const KRK_POCKEN3 = [[0.52, 0.35, 0.042], [0.57, 0.52, 0.05], [0.6, 0.3, 0.036], [0.72, -0.5, 0.05], [0.77, -0.36, 0.038], [0.36, -0.12, 0.034], [0.84, 0.4, 0.04]];
krkReg3('i_rankenkrake', {
  h: 1.2, haut: '#4c6a56', hautTop: '#9cba8a', hautD: '#26382e', bauch: '#d8b89c', napf: '#f4e2cc', napfD: '#a87a64', eye: '#ffd86a', tang: '#26361a', tangTop: '#66803a', pocke: '#b8b0a0', pockeTop: '#eee6d6', pockeD: '#3c342e',
  zusatz: (Q) => {
    krkTang3(Q, 0, 0.5, 0.88, -0.2, 0.75, 0.058); krkTang3(Q, 1, 0.46, 0.78, 0.6, 1.6, 0.046); krkTang3(Q, 2, 0.56, 0.9, -0.55, -1.4, 0.054);
    spnPocken3(Q.A, KRK_POCKEN3.slice(0, Q.fern ? 3 : 7).map(([v, w, r]) => [Q.L.auf(v, w, -0.004), r, Q.L.knochen(v)]), Q.C);
  }
});

// --- Ulgor, der Boss im Nebelwrack -----------------------------------------------------------------------------------
// Harpune, die im Mantel steckt: gebrochener Schaft, Eisenring, ein Rest Tau
function krkHarpune3(Q, v, w, neig, l) {
  const { A, L, fern } = Q, P = L.auf(v, w, -0.06), d = new THREE.Vector3(P.n[0] + neig[0], P.n[1] + neig[1], P.n[2] + neig[2]).normalize().toArray(), bone = L.knochen(v), auf = (t) => bsAdd3(P.p, d, t), o = { bone, haut: 0 };
  pointAt3(A, cyl3(0.86, 1, 1, fern ? 6 : 9), '#6a5238', auf(l * 0.5 + 0.06), d, Object.assign({ s: [0.026, l, 0.026], top: '#a08660', topK: 0.5 }, o));
  pointAt3(A, cyl3(1, 1, 1, fern ? 6 : 10), '#4a5054', auf(0.1), d, Object.assign({ s: [0.04, 0.11, 0.04], shine: 0.7, noShadow: true }, o));
  // gesplittertes Ende
  if (!fern) for (let e = 0; e < 4; e++) { const a = e * 1.7, q = bsAdd3(auf(l + 0.05), [Math.cos(a), 0, Math.sin(a)], 0.012); pointAt3(A, cyl3(0.05, 1, 1, 5), '#b89a6c', q, bsAdd3(d, [Math.cos(a), 0, Math.sin(a)], 0.16), Object.assign({ s: [0.012, 0.09 + 0.05 * bkoZufall3(e), 0.012], mat: 'face', noShadow: true }, o)); }
  // Tau, dreimal um den Schaft gelegt, das Ende hängt auf den Mantel
  const X = new THREE.Vector3(...d).cross(new THREE.Vector3(0, 0, 1)).normalize(), Y = new THREE.Vector3(...d).cross(X).normalize(), pts = [];
  for (let e = 0; e <= 24; e++) { const a = (e / 24) * KRK_TAU * 3, q = auf(0.19 + 0.06 * (e / 24)); pts.push([0, 1, 2].map((i) => q[i] + 0.034 * (X.getComponent(i) * Math.cos(a) + Y.getComponent(i) * Math.sin(a)))); }
  const z = pts[pts.length - 1], e1 = L.auf(v + 0.05, w + 0.3, 0.03).p, e2 = L.auf(v + 0.09, w + 0.62, 0.014).p;
  bkoZug3(A, Q.id + ':tau', [...pts, bsLerp3(z, e1, 0.5), e1, e2], [0.015, 0.015], fern ? 24 : 60, fern ? 4 : 6, { col: (k, a) => (Math.sin(a + k * 220) > 0 ? '#c8b080' : '#8a744c'), gew: () => [[bone, 1]], haut: 0, noShadow: true, mat: 'face', zu: 1 });
}
// alter Schäkel mit Kettengliedern um einen Fangarm
function krkSchaekel3(Q, n, g0, glieder) {
  const { A, arme, fern } = Q;
  let K = arme[n][0];
  for (const q of arme[n]) if (Math.abs(q.g - g0) < Math.abs(K.g - g0)) K = q;
  const bone = krkGew3(n, g0).sort((a, b) => b[1] - a[1])[0][0], o = { bone, haut: 0, noShadow: true, shine: 0.75 }, T = new THREE.Vector3(...K.t), M = new THREE.Matrix4().makeBasis(new THREE.Vector3(...K.s), new THREE.Vector3(...K.u), T);
  if (new THREE.Vector3(...K.s).cross(new THREE.Vector3(...K.u)).dot(T) < 0) M.makeBasis(new THREE.Vector3(...K.s).negate(), new THREE.Vector3(...K.u), T);
  const eu = new THREE.Euler().setFromRotationMatrix(M), r = K.r * 1.06;
  A(torus3(1, 0.16, KRK_TAU, fern ? 4 : 6, fern ? 10 : 20), '#6a4a34', Object.assign({ p: K.p, r: [eu.x, eu.y, eu.z], s: [r, r, r * 1.5], top: '#a8785a', topK: 0.4 }, o));
  const p0 = krkPunkt3(K, Math.PI + 0.35, 1.2);
  for (let e = 0; e < glieder; e++) A(torus3(1, 0.3, KRK_TAU, fern ? 3 : 5, fern ? 7 : 12), e % 2 ? '#7a563c' : '#5c4030', Object.assign({ p: [p0[0] + 0.012 * Math.sin(e * 2.1), p0[1] - 0.02 - e * 0.062, p0[2] + 0.012 * Math.cos(e * 1.7)], r: [0.1 * Math.sin(e * 3), e % 2 ? Math.PI / 2 : 0.2, 0], s: [0.03, 0.044, 0.03] }, o));
}
const KRK_ULGOR3 = {
  worldH: 3.1, mantel: 1.16, arm: 1.12, armR: 1.1, augK: 1.12, zipfel: 0.24, warzen: 1.5, hautMass: 1.9, hautKraft: 0.7,
  haut: '#35564c', hautTop: '#86b49c', hautD: '#16261f', bauch: '#c8a890', napf: '#f0dcc4', napfD: '#8a5a4a', eye: '#ffd070', tang: '#1c2a16', tangTop: '#5c7434', pocke: '#aaa292', pockeTop: '#ece4d2', pockeD: '#342c26',
  zusatz: (Q) => {
    const { A, L, fern } = Q;
    // Laternenlicht: zwei Reihen Leuchtflecken auf dem Mantel, kleinere auf den Armen
    krkLichter3(Q, [[0.55, 0.62, 0.03], [0.62, 0.7, 0.038], [0.69, 0.75, 0.042], [0.76, 0.76, 0.038], [0.83, 0.74, 0.032], [0.89, 0.68, 0.025]], fern ? [1.7] : [1.35, 1.85, 2.4, 2.95], '#ffd88a');
    krkTang3(Q, 0, 0.5, 0.9, -0.1, 0.42, 0.062); krkTang3(Q, 1, 0.47, 0.8, 0.95, 1.75, 0.05); krkTang3(Q, 2, 0.56, 0.93, -0.36, -1.15, 0.058); krkTang3(Q, 3, 0.62, 0.86, 1.1, 1.9, 0.044);
    const po = [[0.5, 0.2, 0.052], [0.54, 0.36, 0.062], [0.57, 0.12, 0.045], [0.6, 0.27, 0.04], [0.7, -0.24, 0.062], [0.75, -0.1, 0.046], [0.77, -0.34, 0.05], [0.36, -0.14, 0.036], [0.39, 0.02, 0.03], [0.86, 0.36, 0.05], [0.9, 0.16, 0.036]];
    spnPocken3(A, (fern ? po.filter((x, i) => i % 3 === 1) : po).map(([v, w, r]) => [L.auf(v, w, -0.004), r, L.knochen(v)]), Q.C);
    // Kamm aus Hautspitzen auf der Rückenlinie
    spnDorn3(A, Q.id + ':kamm', (neu) => { for (let e = 0; e < 9; e++) { const v = 0.44 + e * 0.058, P = L.auf(v, 0.05 * Math.sin(e * 2.3), -0.02); neu(P.p, [P.n[0], P.n[1], P.n[2] - 0.8], 0.1 + 0.05 * Math.sin(Math.PI * (e + 1) / 10), 0.052, L.gew(0, P.p[1], P.p[2]), 0.7); } }, Q.C.haut, Q.C.hautTop, { glanz: 0.35 });
    krkHarpune3(Q, 0.66, -0.7, [-0.1, 0.25, 0.35], 0.62);
    krkSchaekel3(Q, 0, 2.42, fern ? 2 : 4);
  }
};
MON3_BUILD.ulgor = (b) => {
  KRK_ULGOR3.id = 'ulgor';
  const r = krkKrake3(b, 'ulgor', KRK_ULGOR3), res = bsRes3('ulgor', r.rig, r.J, r.height, KRK_ULGOR3.worldH);
  if (b.haut3) { const h = b.haut3; res.hautArt = h.art; res.litMat = () => hautMat3(h); }
  return res;
};
BOSS3.ulgor = Object.assign({}, KRK_DEF3, {
  melee: ['peitsche', 'greifen', 'maul', 'hieb'], blob: 2.4, dome: 1.6, deathPts: ['core', 'back', 'mouth', 'tail'], skyAt: 'sky', gait: 0.9, jawOpen: 0.4, tod: { at: 0.7, dur: 1.15 }, pts: krkPunkte3(KRK_ULGOR3),
  fx: 'nebel', emi: [0.05, 0.06, 0.03],
  ambient: bsAmb3('ulgor', [{ k: 'drip', at: 'mouth', n: 3, sp: 0.8, r: 0.1, s: 0.12, col: '#a8d8b0' }, { k: 'ground', n: 4, sp: 0.25, r: 1.8, col: '#2a3632', op: 0.32, s: 1.2 }])
});
