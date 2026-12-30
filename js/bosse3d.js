// Endbosse der Karten in 3D (seit 14.80): eigene Modelle, eigene Animationen und eigene 3D-Effekte nach dem Muster von
// Aelvyr (aelvyr.js). Vorher waren die Endbosse der Raid-Hallen (raid_*) nur das vergrößerte allgemeine Modell ihrer
// Familie (Wolf, Bär, Ork, Dämon, Riese, Naga, Untoter) mit Krone und Leuchtkugeln und wurden wie jedes Monster bewegt.
//
// Diese Datei: Baukasten (Skelette, weich gewichtete Leiber, doppelseitige Flächen), Animation je Bauart (Zweibeiner,
// Vierbeiner, Naga) und die Effekte (FX3_HOOKS). Die Modelle selbst stehen in bosse3d-modelle.js (BOSS3[id]).
// Bauarten:
// - Zweibeiner (Ork-Khan, Dämonenfürst, Riese, Titan, Lich): Becken, Bauch, Brust, Hals, Kopf, Kiefer, Arme, Beine mit
//   Fuß (Beine per IK: Füße bleiben beim Ducken am Boden), dazu je nach Boss Schwanz, Flügel und Umhang.
// - Vierbeiner (Wolf, Bär): Hüfte, Brust, Hals, Kopf, Kiefer, Schwanz, vier Beine aus drei Gliedern.
// - Naga: Schlangenleib aus acht Gliedern (am Boden geringelt, dann aufgerichtet), darauf Oberkörper, Arme und Kopf.
// Animation: Atmen, Laufen, Kopf folgt dem Ziel, drei Nahkampf-Posen im Wechsel, Brüllen bei Kampfbeginn und
// Phasenwechsel, eigene Pose je Endboss-Angriff (Strahl, Meteore, Nova, Stampfer, Tankschlag, Sprung, Sturm,
// Vernichtung), Kristall-Schild (Kanalisieren), Taumeln nach dem Schild, Tod (eigener Ablauf je Bauart).
// Effekte nur in 3D, je Boss ein Thema (Erde, Feuer, Glut, Eis, Gift, Moor, Seelenfeuer, Sturm, Schatten, Blut, Knochen):
// Brocken, Flammen, Splitter, Blitze, Dampf – keine Bodenringe, Runen oder Sterne; Warnflächen bleiben. Kein
// Bildschirmblitz, nur kurzes Beben. Mechanik und Balance unverändert (gleiche Angriffe, Zeiten, Kreise).

const BOSS3 = {};
const isBoss3 = (id) => !!BOSS3[id];

// --- Baukasten ----------------------------------------------------------------------------------------------
const _b3M = new THREE.Matrix4();
// Leib als stehender Querschnittskörper (loft3 dreht nach oben): Zeilen [y, Mitte z, halbe Breite, vorn, hinten]
function bsTorso3(key, rows, rad = 16, sub = 4) {
  return geo3('bs:torso:' + key, () => {
    const g = loft3(rows.map(([y, cz, hw, fr, bk]) => [y, -cz, hw, bk, fr]), rad, sub).clone();
    g.applyMatrix4(_b3M.makeRotationX(-Math.PI / 2));
    g.computeVertexNormals();
    g.userData = {};
    return g;
  });
}
// Form mit eigenen Knochengewichten (wie aelSkin3, eigener Schlüssel)
const bsSkin3 = (key, geo, fn) => aelSkin3('bs:' + key, geo, fn);
// Gewichte entlang einer Gelenkkette [[Knochen, Punkt], …] (aelvyr.js)
const bsChain3 = (chain) => (x, y, z) => aelChainW3(chain, x, y, z);
const bsOcta3 = () => geo3('bs:okta', () => new THREE.OctahedronGeometry(1, 0));
const bsLerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const bsAdd3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// Doppelseitige Fläche aus einem Raster (Flughaut, Umhang, Banner, Schleier): pt(i, j) → Punkt im Modell, wt(i, j) →
// Gewichte, col(i, j, s) → Farbe der Seite s (1 vorn, -1 hinten). Jede Seite hat eigene Dreiecke und Normalen und liegt
// ein wenig versetzt: von keiner Seite schwarz (wie die Flughaut von Aelvyr). mat 'face' → ohne dicken Umriss.
const _b3C = new THREE.Color();
// ha(u, v, s) → [Struktur, Glut, Flughaut] (0…1): Merkmal „haut“ aus drei-haut.js
function bsSheet3(key, ni, nj, pt, wt, col, thick = 0.006, ha = null) {
  ni = lodSeg3(ni, 2);
  nj = lodSeg3(nj, 2);
  return geo3('bs:blatt:' + key + ni + ',' + nj, () => {
    const P = [];
    for (let i = 0; i <= ni; i++) for (let j = 0; j <= nj; j++) P.push(pt(i / ni, j / nj));
    const at = (i, j) => P[Math.max(0, Math.min(ni, i)) * (nj + 1) + Math.max(0, Math.min(nj, j))];
    const pos = [], si = [], sw = [], cl = [], idx = [], hm = [];
    for (const s of [1, -1]) {
      const base = pos.length / 3;
      for (let i = 0; i <= ni; i++) {
        for (let j = 0; j <= nj; j++) {
          const a = at(i - 1, j), b = at(i + 1, j), c = at(i, j - 1), d = at(i, j + 1);
          const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
          const vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          const l = hyp3(nx, ny, nz) || 1;
          nx /= l; ny /= l; nz /= l;
          const p = at(i, j);
          pos.push(p[0] + nx * thick * s, p[1] + ny * thick * s, p[2] + nz * thick * s);
          aelPushW3(si, sw, wt(i / ni, j / nj));
          _b3C.set(col(i / ni, j / nj, s));
          cl.push(_b3C.r, _b3C.g, _b3C.b);
          if (ha) { const h = ha(i / ni, j / nj, s); hm.push(Math.round(h[0] * 255), Math.round(h[1] * 255), Math.round(h[2] * 255), 255); }
        }
      }
      const V = (i, j) => base + i * (nj + 1) + j;
      for (let i = 0; i < ni; i++) {
        for (let j = 0; j < nj; j++) {
          if (s > 0) idx.push(V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j), V(i + 1, j + 1), V(i, j + 1));
          else idx.push(V(i, j), V(i + 1, j + 1), V(i + 1, j), V(i, j), V(i, j + 1), V(i + 1, j + 1));
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    if (ha) g.setAttribute('haut', new THREE.BufferAttribute(new Uint8Array(hm), 4, true));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  });
}
// Fläche ins Modell (ohne Umriss), Schatten mit echter Form
function bsSheetAdd3(b, A, geo, shadow = true) {
  A(geo, null, { mat: 'face', shade: 0 });
  if (shadow) (b.lists.shadow = b.lists.shadow || []).push({ geo, color: '#000000', m: new THREE.Matrix4(), bone: 0, shade: 0, parent: null, top: null, topK: 0.5, shine: 0, ao: 0 });
}
// Stacheln, Hörner, Zacken von p in Richtung d
const bsSpike3 = (A, len, r, col, p, d, o = {}) => pointAt3(A, horn3(+len.toFixed(3), +r.toFixed(3), o.seg || 6), col, p, d, Object.assign({ noShadow: len < 0.25 }, o));
// leuchtender Kristall
const bsGem3 = (A, col, p, s, r, bone) => A(bsOcta3(), col, { bone, p, s, r: r || [0, 0, 0], mat: 'glow', noShadow: true });

// --- Zweibeiner: Gelenke und Skelett ------------------------------------------------------------------------
// fL/fR (seit 15.96): vier Fingerknochen je Fledermausflügel (nur Modelle mit J.bat, Drehpunkt am Handgelenk)
const BB3 = {
  root: 0, pelvis: 1, spine: 2, chest: 3, neck: 4, head: 5, jaw: 6, upL: 7, foL: 8, haL: 9, upR: 10, foR: 11, haR: 12,
  thL: 13, shL: 14, ftL: 15, thR: 16, shR: 17, ftR: 18, t1: 19, t2: 20, t3: 21, wL1: 22, wL2: 23, wR1: 24, wR2: 25, c1: 26, c2: 27,
  fL: [28, 29, 30, 31], fR: [32, 33, 34, 35]
};
const bsArmB3 = (sx) => (sx > 0 ? [BB3.upL, BB3.foL, BB3.haL] : [BB3.upR, BB3.foR, BB3.haR]);
const bsLegB3 = (sx) => (sx > 0 ? [BB3.thL, BB3.shL, BB3.ftL] : [BB3.thR, BB3.shR, BB3.ftR]);
const bsWingB3 = (sx) => (sx > 0 ? [BB3.wL1, BB3.wL2] : [BB3.wR1, BB3.wR2]);
const bsFingB3 = (sx) => (sx > 0 ? BB3.fL : BB3.fR);
// Flügel der Zweibeiner: Handgelenk relativ zum Ansatz (J.wing) und die Finger des linken Fledermausflügels vom
// Handgelenk aus (mal Flügelgröße k)
const BS_BAT_W2 = [0.85, 0.5, -0.15];
const BS_BAT_F3 = [[0.8, 0.6, -0.1], [1.15, 0.0, -0.2], [0.85, -0.68, -0.25], [0.3, -1.05, -0.2]];
// J: hipY, hipX, kneeY, ankleY, footL, waistY, chestY, shY, shX, neckY, headY, headZ, hunch, upper, fore, hand,
// armOut, jaw [y, z] relativ zum Kopf, tail [[x,y,z]…], wing [Ansatz], cape [oben, unten]
function bsBipJ3(J) {
  const h = J.hunch || 0;
  const P = {
    pelvis: [0, J.hipY, 0], spine: [0, J.waistY, h * 0.3], chest: [0, J.chestY, h * 0.65], neck: [0, J.neckY, h + 0.02],
    head: [0, J.headY, J.headZ], jaw: [0, J.headY + J.jaw[0], J.headZ + J.jaw[1]]
  };
  for (const sx of [1, -1]) {
    const S = [sx * J.shX, J.shY, h * 0.65];
    const E = [S[0] + sx * J.armOut, S[1] - J.upper, S[2] - 0.03];
    const W = [E[0] + sx * J.armOut * 0.6, E[1] - J.fore, E[2] + 0.05];
    const Hd = [W[0] + sx * J.armOut * 0.2, W[1] - J.hand, W[2] + 0.02];
    const H = [sx * J.hipX, J.hipY - 0.04, 0];
    const K = [sx * J.hipX, J.kneeY, 0];
    const Ak = [sx * J.hipX, J.ankleY, 0];
    const T = [sx * J.hipX, 0.03, J.footL];
    P[sx] = { S, E, W, Hd, H, K, A: Ak, T };
  }
  return P;
}
function bsBipRig3(J) {
  const P = bsBipJ3(J);
  const rig = [];
  const bone = (pos, parent) => rig.push({ pos, parent });
  bone([0, 0, 0], -1);
  bone(P.pelvis, 0);
  bone(P.spine, 1);
  bone(P.chest, 2);
  bone(P.neck, 3);
  bone(P.head, 4);
  bone(P.jaw, 5);
  for (const sx of [1, -1]) {
    bone(P[sx].S, 3);
    bone(P[sx].E, rig.length - 1);
    bone(P[sx].W, rig.length - 1);
  }
  for (const sx of [1, -1]) {
    bone(P[sx].H, 1);
    bone(P[sx].K, rig.length - 1);
    bone(P[sx].A, rig.length - 1);
  }
  const T = J.tail || [[0, J.hipY - 0.05, -0.25], [0, J.hipY - 0.3, -0.6], [0, J.hipY - 0.55, -1.0]];
  bone(T[0], 1);
  bone(T[1], 19);
  bone(T[2], 20);
  const Wg = J.wing || [J.shX * 0.45, J.shY - 0.05, -0.25];
  const W2 = BS_BAT_W2.map((c) => c * (J.wingK || 1));
  for (const sx of [1, -1]) {
    bone([sx * Wg[0], Wg[1], Wg[2]], 3);
    bone([sx * (Wg[0] + W2[0]), Wg[1] + W2[1], Wg[2] + W2[2]], rig.length - 1);
  }
  const Cp = J.cape || [[0, J.shY, -0.3], [0, J.hipY, -0.4]];
  bone(Cp[0], 3);
  bone(Cp[1], 26);
  // seit 15.96: Fledermausflügel (J.bat) mit vier Fingerknochen je Seite, damit sich der Fächer beim Anlegen schließt
  if (J.bat) for (const sx of [1, -1]) for (let i = 0; i < 4; i++) bone([sx * (Wg[0] + W2[0]), Wg[1] + W2[1], Wg[2] + W2[2]], bsWingB3(sx)[1]);
  // seit 16.78: halbe Schulter je Seite, dreht sich halb so weit wie der Oberarm (bkoHalb3, bsHalb3): sonst schnürt sich
  // die durchgehende Haut an der Schulter ein, wenn der Arm über den Kopf geht
  for (const sx of [1, -1]) {
    bone(P[sx].S, 3);
    rig[rig.length - 1].halb = bsArmB3(sx)[0];
  }
  return { rig, P };
}
// halbe Knochen nachführen (nach der Bewegung)
function bsHalb3(a) {
  const m = a.model;
  if (m.halbB === undefined) m.halbB = m.rig.map((r, i) => (r.halb ? [i, r.halb] : null)).filter(Boolean);
  const V = a.hbV || (a.hbV = []);
  for (let n = 0; n < m.halbB.length; n++) {
    const i = m.halbB[n][0], q = a.bones[m.halbB[n][1]].quaternion;
    if (!a.bones[i]) continue;
    // Hebt sich der Arm über einen halben Kreis hinaus, bleibt die halbe Drehung auf ihrer Seite (auf dem kürzesten Weg
    // schlüge sie in einem Bild um 180° um)
    let L = V[n], v = q.w < 0 ? -1 : 1;
    if (!L) L = V[n] = [0, 0, 0, 0];
    else { const u = q._x * L[0] + q._y * L[1] + q._z * L[2] + q._w * L[3] < 0 ? -1 : 1; if (q._w * u > -0.45) v = u; }
    L[0] = q._x * v; L[1] = q._y * v; L[2] = q._z * v; L[3] = q._w * v;
    a.bones[i].quaternion.set(L[0], L[1], L[2], L[3] + 1).normalize();
  }
}
// Leib und Glieder eines Zweibeiners (weich gewichtet). o: rows (Leib), arm [r Schulter, Mitte, Ellbogen, Mitte,
// Handgelenk], leg [r Hüfte, Mitte, Knie, Mitte, Knöchel], top/shade wie bei allen Teilen
function bsBipBody3(id, A, J, P, o) {
  // seit 16.78: ein Körper aus einem Stück mit Muskeln (bosse3d-koerper.js)
  if (o.neu && typeof bkoLeib3 === 'function') return bkoLeib3(A.b, A, J, P, o);
  const C = o.C;
  const BI = o.B || BB3;
  const armB = o.armB || bsArmB3;
  const skin = { top: o.skinTop || C.skinTop, topK: o.topK == null ? 0.5 : o.topK, shade: o.shade == null ? 0.25 : o.shade, shadowExact: true };
  const torsoW = bsChain3([[BI.pelvis, [0, P.pelvis[1] - 0.2, 0]], [BI.pelvis, P.pelvis], [BI.spine, P.spine], [BI.chest, P.chest], [BI.neck, P.neck], [BI.head, P.head]]);
  if (o.rows) A(bsSkin3(id + ':leib' + GEO3_LOD, bsTorso3(id + ':leib', o.rows, 18, 4), torsoW), o.torsoCol || C.skin, skin);
  for (const sx of [1, -1]) {
    const Q = P[sx];
    const [ub, fb, hb] = armB(sx);
    const ar = o.arm || [0.15, 0.13, 0.1, 0.1, 0.075];
    const mid = (a, b, k, dx = 0) => [(a[0] + b[0]) * k + dx * sx, (a[1] + b[1]) * k, (a[2] + b[2]) * k];
    if (!o.noArms) {
      const pts = [Q.S, mid(Q.S, Q.E, 0.5, 0.02), Q.E, mid(Q.E, Q.W, 0.5), Q.W];
      // ohne Innenseite: oben schließt die Schulterkappe, unten die Hand
      A(bsSkin3(id + ':arm' + sx + GEO3_LOD, tubeProfile3(pts, ar, 20, 12), bsChain3([[ub, Q.S], [fb, Q.E], [hb, Q.W], [hb, Q.Hd]])), o.armCol || C.skin, Object.assign({ inner: 0 }, skin));
      // seit 16.32: runde Schulterkappe – die Röhre ist oben offen, und bei breiten Schultern (Riesen) ragt ihr Ende aus dem
      // Leib: von schräg oben sah man hinein und durch die Schulter hindurch
      A(ball(14), o.armCol || C.skin, Object.assign({ bone: ub, p: Q.S, s: [ar[0], ar[0], ar[0]] }, skin));
    }
    if (!o.noLegs) {
      const [tb, sb, fb2] = bsLegB3(sx);
      const lr = o.leg || [0.17, 0.15, 0.11, 0.1, 0.075];
      const pts = [Q.H, mid(Q.H, Q.K, 0.5, 0.01), Q.K, mid(Q.K, Q.A, 0.5), Q.A];
      // ohne Innenseite: oben schließt die Hüftkappe (im Ausfallschritt ragte das offene Röhrenende aus dem Leib), unten der Fuß
      A(bsSkin3(id + ':bein' + sx + GEO3_LOD, tubeProfile3(pts, lr, 20, 12), bsChain3([[tb, Q.H], [sb, Q.K], [fb2, Q.A], [fb2, Q.T]])), o.legCol || C.skin, Object.assign({ inner: 0 }, skin));
      A(ball(14), o.legCol || C.skin, Object.assign({ bone: tb, p: Q.H, s: [lr[0], lr[0], lr[0]] }, skin));
    }
  }
}
// Hand mit Fingern (Faust halb geschlossen) oder Klauen
function bsHand3(A, sx, P, r, col, o = {}) {
  // seit 16.78: Hände mit Knöcheln, Gliedern und Nägeln; rechts um den Griff der Waffe geschlossen, links offen
  if (o.neu && typeof bkoHand3 === 'function') return bkoHand3(A, sx, P, r, o.art || (sx < 0 ? 'faust' : 'hand'), o.C || { skin: col, skinTop: o.top }, o);
  const Q = P[sx];
  const hb = (o.armB || bsArmB3)(sx)[2];
  const c = bsLerp3(Q.W, Q.Hd, 0.45);
  A(ball(12), col, { bone: hb, p: c, s: [r * 0.9, r * 1.1, r * 1.05], top: o.top, topK: 0.5, shade: 0.2 });
  for (let k = 0; k < 4; k++) {
    const z = c[2] + (k - 1.5) * r * 0.5;
    const p0 = [c[0] + sx * r * 0.25, c[1] - r * 0.7, z + r * 0.35];
    const p1 = [p0[0] + sx * r * 0.05, p0[1] - r * 0.55, p0[2] + r * 0.25];
    const p2 = [p1[0], p1[1] - r * 0.3, p1[2] - r * 0.25];
    A(tubeProfile3([p0, p1, p2], [r * 0.24, r * 0.21, r * 0.16], 6, 6), col, { bone: hb, top: o.top, topK: 0.5, noShadow: true });
    if (o.claw) bsSpike3(A, r * 0.55, r * 0.11, o.claw, p2, [0, -1, -0.6], { bone: hb, seg: 5, shine: 0.6 });
  }
  const tb = [c[0] - sx * r * 0.45, c[1] - r * 0.25, c[2] + r * 0.45];
  A(tubeProfile3([tb, [tb[0] - sx * r * 0.1, tb[1] - r * 0.4, tb[2] + r * 0.35]], [r * 0.26, r * 0.2], 5, 6), col, { bone: hb, noShadow: true });
}

// --- Vierbeiner: Gelenke und Skelett ------------------------------------------------------------------------
const BQ3 = {
  root: 0, body: 1, chest: 2, neck: 3, head: 4, jaw: 5, t1: 6, t2: 7, t3: 8,
  upFL: 9, loFL: 10, pwFL: 11, upFR: 12, loFR: 13, pwFR: 14, upBL: 15, loBL: 16, pwBL: 17, upBR: 18, loBR: 19, pwBR: 20, earL: 21, earR: 22
};
// J: body, chest, neck, head, jaw (Kieferscharnier), tail [3 Punkte + Spitze], fl [Schulter, Ellbogen, Pfote, Zehen],
// bl [Hüfte, Knie, Sprunggelenk, Zehen], ear [x, y, z] (links)
function bsQuadRig3(J) {
  const rig = [];
  const bone = (pos, parent) => rig.push({ pos, parent });
  bone([0, 0, 0], -1);
  bone(J.body, 0);
  bone(J.chest, 1);
  bone(J.neck, 2);
  bone(J.head, 3);
  bone(J.jaw, 4);
  bone(J.tail[0], 1);
  bone(J.tail[1], 6);
  bone(J.tail[2], 7);
  for (const [L, par] of [[J.fl, 2], [J.bl, 1]]) {
    for (const sx of [1, -1]) {
      bone([sx * L[0][0], L[0][1], L[0][2]], par);
      bone([sx * L[1][0], L[1][1], L[1][2]], rig.length - 1);
      bone([sx * L[2][0], L[2][1], L[2][2]], rig.length - 1);
    }
  }
  const ear = J.ear || [0.12, J.head[1] + 0.15, J.head[2] - 0.05];
  bone(ear, 4);
  bone([-ear[0], ear[1], ear[2]], 4);
  return rig;
}
const bsLegQ3 = (front, sx) => (front ? (sx > 0 ? [BQ3.upFL, BQ3.loFL, BQ3.pwFL] : [BQ3.upFR, BQ3.loFR, BQ3.pwFR]) : sx > 0 ? [BQ3.upBL, BQ3.loBL, BQ3.pwBL] : [BQ3.upBR, BQ3.loBR, BQ3.pwBR]);

// --- Naga: Gelenke und Skelett ------------------------------------------------------------------------------
// Schlangenleib n0…n7 (n0 Schwanzspitze am Boden … n7 unter dem Becken), darauf Becken, Bauch, Brust, Hals, Kopf, Kiefer,
// Arme; dazu zwei Knochen für Kapuze/Haube (links, rechts)
const BN3 = {
  root: 0, n0: 1, n1: 2, n2: 3, n3: 4, n4: 5, n5: 6, n6: 7, n7: 8, pelvis: 9, spine: 10, chest: 11, neck: 12, head: 13, jaw: 14,
  upL: 15, foL: 16, haL: 17, upR: 18, foR: 19, haR: 20, hoodL: 21, hoodR: 22
};
const bsArmN3 = (sx) => (sx > 0 ? [BN3.upL, BN3.foL, BN3.haL] : [BN3.upR, BN3.foR, BN3.haR]);
// J: coil [[x,y,z] × 9] (Schwanzspitze … Becken), dazu Oberkörper wie beim Zweibeiner (waistY, chestY, shX, shY …)
function bsNagaRig3(J) {
  const rig = [];
  const bone = (pos, parent) => rig.push({ pos, parent });
  bone([0, 0, 0], -1);
  // n0…n6 am Boden (n6 vorn, wo der Leib sich aufrichtet; die Kette läuft von dort zur Schwanzspitze), n7 sitzt am
  // selben Punkt wie n6 und trägt den aufgerichteten Teil mit dem Oberkörper (Aufrichten, Vorbeugen)
  const C = J.coil;
  for (let i = 0; i < 7; i++) bone(C[i], i === 6 ? 0 : 2 + i);
  bone(C[6], 0);
  const h = J.hunch || 0;
  bone(C[8], 8); // Becken
  bone([0, J.waistY, h * 0.3], 9);
  bone([0, J.chestY, h * 0.65], 10);
  bone([0, J.neckY, h + 0.02], 11);
  bone([0, J.headY, J.headZ], 12);
  bone([0, J.headY + J.jaw[0], J.headZ + J.jaw[1]], 13);
  const P = { pelvis: C[8], spine: [0, J.waistY, h * 0.3], chest: [0, J.chestY, h * 0.65], neck: [0, J.neckY, h + 0.02], head: [0, J.headY, J.headZ] };
  for (const sx of [1, -1]) {
    const S = [sx * J.shX, J.shY, h * 0.65];
    const E = [S[0] + sx * J.armOut, S[1] - J.upper, S[2] - 0.03];
    const W = [E[0] + sx * J.armOut * 0.6, E[1] - J.fore, E[2] + 0.05];
    const Hd = [W[0] + sx * J.armOut * 0.2, W[1] - J.hand, W[2] + 0.02];
    P[sx] = { S, E, W, Hd };
    bone(S, 11);
    bone(E, rig.length - 1);
    bone(W, rig.length - 1);
  }
  bone([0.12, J.neckY, h - 0.05], 11);
  bone([-0.12, J.neckY, h - 0.05], 11);
  // halbe Schultern (23, 24): drehen halb so weit wie der Oberarm (bsHalb3)
  for (const sx of [1, -1]) rig.push({ pos: P[sx].S, parent: 11, halb: sx > 0 ? BN3.upL : BN3.upR });
  return { rig, P };
}

// --- Animation: gemeinsamer Rahmen --------------------------------------------------------------------------
const bsSmooth3 = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
// --- Bewegung mit Masse (seit 16.77, Werkzeuge in drei-bewegung.js) ---------------------------------------------
// Posenwerte laufen über Federn: Ein Glied läuft an, kommt in Fahrt, schießt etwas über das Ziel hinaus und fängt sich.
// Vorher sprang jede Pose ruckartig los und kroch dann ins Ziel. Die Raten je Sekunde (BS_BIP_RATE3 …) sind geblieben,
// daraus wird je Wert eine Feder (Kreisfrequenz 2 × Rate). Je Bauart drei Größenklassen (Riesen träger), dazu je eine
// schnelle Fassung für den Augenblick, in dem der Schlag oder Zauber losbricht.
const BS_ZETA3 = {
  jaw: 0.85, hover: 0.95, glow: 1, look: 1, sink: 1, kneel: 0.9, knee2: 0.9, fall: 1, lie: 1, droop: 1, roll: 1, wing: 0.74, flapAmp: 1, flapHz: 1,
  tuck: 0.9, mantle: 0.9, splay: 0.85, coil: 0.85, gew: 0.95, stance: 0.9, stompL: 0.78
};
function bsFedern3(R, k, z0) {
  const o = {};
  for (const n in R) o[n] = [R[n] * 2 * k, Math.max(z0, BS_ZETA3[n] || 0)];
  return bwTafel(o);
}
const bsTafel3 = (R) => [1.15, 1, 0.84].map((k) => [bsFedern3(R, k, 0.64), bsFedern3(R, k * 1.75, 0.74)]);
function bsFolge3(S, T, tafel, c) {
  bwKanaele(S.P, S.V, T, tafel[S.gk][c.flink ? 1 : 0], bwFeder(12, 0.8), c.dt);
}
// Endbosse, die gerade ein Bild bekommen haben (für Dauereffekte wie Glut, Nebel, Seelenfeuer)
const BS_LIVE3 = new Map();
const BS_OHNE3 = { windup: 0, attackAnim: 0 };
// Zustand je Figur: P Posenwerte, V ihre Geschwindigkeiten, T Ziele; saat und at (Atem) machen jede Figur eigen; gk
// Größenklasse, H Höhe in der Welt, tr Tempo (kleine flink, Riesen träge); lY, lX Blick; lehn Vor- und Zurücklehnen beim
// Anlaufen und Bremsen; hvW, sw, um: was beim Drehen zurückbleibt (Arme, Schwanz, Umhang)
function bsNeu3(a, def, DEF) {
  const H = (a.model.height || 2) * (a.bsScale || a.model.scale || 1);
  return {
    P: Object.assign({}, DEF), T: Object.assign({}, DEF), V: {}, walk: 0, flap: 0, lookY: 0, lookX: 0, atkN: 0, kind: def.melee[0], engaged: false, idleT: 0,
    cyc: 0, spd: 0, gw: 0, gv: 0, gRun: 0, gDuty: 0.6, gE: 0, gLift: 0, gDr: 0, gFr: 0, fly: 0,
    H, gk: H < 3 ? 0 : H < 5.4 ? 1 : 2, tr: bwKlemm(Math.pow(4 / Math.max(0.5, H), 0.4), 0.75, 1.4),
    saat: Math.random() * 60, at: Math.random() * 6, atR: 1.5, atem: 0, lY: bwWert(), lX: bwWert(), blickAb: 0, blickY: 0, blickX: 0, blitz: 0, zuckAb: 0, va: 0,
    spdV: 0, bes: 0, lehn: bwWert(), hvW: bwWert(), sw: [bwWert(), bwWert(), bwWert()], um: [bwWert(), bwWert(), bwWert()], auf: [], geste: null, gestAb: 0, wucht: null
  };
}
// Vorbereitung je Bild (alle Bauarten): Blickrichtung, Ziel, laufender Angriff, Brüllen, Nahkampf
function bsPrelude3(a, e, dt, corpse, def, DEF) {
  resetBones(a);
  if (!a.bs) a.bs = bsNeu3(a, def, DEF);
  const S = a.bs;
  Object.assign(S.T, DEF);
  const now = game.time;
  const frozen = e.frozen > now;
  const c = { S, now, t: frozen ? e.frozenT ?? now : now, frozen, dt: frozen ? 0 : Math.min(0.1, dt), corpse, beben: 0, ansatz: 0, flink: false, sl: null };
  c.zt = c.t + S.saat;
  c.moving = !corpse && e.moving && !frozen;
  c.fy = corpse ? e.y : feetY(e);
  if (!corpse) {
    if (a.refX == null || hyp(e.x - a.refX, e.y - a.refY) > 60) { a.refX = e.x; a.refY = e.y; }
    else {
      const dx = e.x - a.refX, dy = e.y - a.refY;
      if (dx * dx + dy * dy > 16) { a.want = Math.atan2(dx, dy); a.refX = e.x; a.refY = e.y; }
    }
  }
  c.foe = !corpse && e.target && !e.target.dead ? e.target : null;
  // Aelvyr merkt sich Angriff und Brüllen unter eigenen Namen (aelvyr.js)
  const fc = def.felder ? def.felder.cast : 'bsCast', fr = def.felder ? def.felder.roar : 'bsRoar';
  c.cast = !corpse && e[fc] && now < e[fc].t0 + e[fc].d + 1.4 + (e[fc].lang || 0) ? e[fc] : null;
  if (c.cast && c.cast.dir != null) a.want = c.cast.dir;
  else if (c.foe && (e.attackAnim > 0 || e.windup > 0 || !c.moving)) a.want = Math.atan2(c.foe.x - e.x, c.foe.y - e.y);
  if (a.want == null) a.want = e.facing < 0 ? -Math.PI / 2 + 0.55 : Math.PI / 2 - 0.55;
  // Drehen mit Masse (anlaufen, auslaufen), große Bosse träger
  if (!corpse) bwDreh3(a, S, frozen ? 0 : c.dt, c.cast ? 7 : 4.6, c.cast ? 4.4 : 3 / Math.max(1, Math.pow(a.model.scale || 1, 0.35)));
  else S.hv = 0;
  c.wind = 0;
  c.hit = 0;
  c.roar = 99;
  if (!corpse) {
    if (c.foe && !S.engaged && now - (e[fr] || -99) > 3) {
      S.engaged = true;
      // seit 16.80: gewöhnliche Monster (def.mob, mobs3d.js) brüllen nur manchmal, kurz, ohne Effekte und nicht alle zugleich
      if (!def.mob) {
        e[fr] = now;
        (def.felder ? def.felder.roarFx : bsRoarFx3)(e);
      } else if (Math.random() < (def.bruell == null ? 0.4 : def.bruell)) e[fr] = now + Math.random() * 0.45;
    }
    if (!c.foe && e.hp >= e.maxHp) S.engaged = false;
    c.roar = now - (e[fr] || -99);
    if (def.mob) c.roar = c.roar < 0 ? 99 : c.roar * 1.7;
    // Nahkampf (bwSchlag3): ausholen, zuschlagen – der Treffer fällt genau auf den Schaden –, ausklingen
    const L = c.sl = bwSchlag3(S, c.cast ? BS_OHNE3 : e, now, c.dt, 0.62);
    if (L.neu) {
      S.atkN++;
      S.kind = def.melee[S.atkN % def.melee.length];
      S.va = Math.random() * 2 - 1;
    }
    c.wind = L.hol;
    c.hit = L.hieb;
    const n = c.cast ? now - c.cast.t0 - c.cast.d : 9;
    c.flink = (L.hieb > 0 && (L.w === 1 || now - L.t1 < 0.14)) || (n > -BW_VORLAUF && n < 0.16);
    // Kristall-Schild (Kuppel steht) und Taumeln danach (nur der Host kennt die Zeit)
    c.shield = typeof raidShielded === 'function' && raidShielded(e);
    c.stagger = e.raid && e.raid.stagger > now;
    if (!a.model.gd) bsZuck3(a, e, c, S);
    if (!def.mob) BS_LIVE3.set(a, { e, at: now });
  }
  // Atem: eigener Takt je Figur, im Kampf und beim Laufen schneller; ein etwas zügiger als aus
  const zl = (c.moving ? 2.5 : c.cast || c.hit > 0 ? 2.9 : c.foe ? 2.1 : 1.45) * S.tr;
  S.atR += (zl - S.atR) * (1 - Math.exp(-c.dt * 0.8));
  S.at += c.dt * S.atR;
  c.atem = corpse ? S.atem *= Math.exp(-c.dt * 3) : (S.atem = Math.sin(S.at + 0.45 * Math.sin(S.at)));
  return c;
}
// Ein Treffer geht durch den Körper: Stoß in die Geschwindigkeiten der Posenwerte, die Federn fangen ihn auf. Riesen spüren
// weniger, mitten im Schlag oder Zauber lässt er sich kaum stören
const BS_ZUCK3 = [1.15, 0.85, 0.5];
function bsZuck3(a, e, c, S) {
  const bz = e.hitFlash || 0;
  if (bz > S.blitz + 0.05 && c.now > S.zuckAb && !c.frozen) {
    S.zuckAb = c.now + 0.55 + Math.random() * 0.5;
    const d = c.foe ? bwWinkel(Math.atan2(c.foe.x - e.x, c.foe.y - e.y) - a.heading) : 0;
    const st = BS_ZUCK3[S.gk] * (c.cast || c.sl.an ? 0.35 : 1) * (0.7 + Math.random() * 0.6), V = S.V;
    const s = Math.random() < 0.5 ? -1 : 1, k = Math.cos(d);
    const stoss = { lean: -2.8 * k, side: 1.8 * Math.sin(d) + 0.7 * s, twist: 2.4 * s, headUp: 3.4 * k, crouch: 1.6, neckUp: 4.2 * k, neckFwd: -3.4 * k, kopfG: 2.2 * s, aLz: 1.6, aRz: 1.6, rise: -1.4, rear: 0.8 * k, wing: 1.2 };
    for (const n in stoss) V[n] = (V[n] || 0) + stoss[n] * st;
  }
  S.blitz = bz;
}
// Zauber: erst ein kurzes Einsinken (Luft holen), dann wächst die Spannung – der Körper bebt – bis zum Ausbruch
function bsKraft3(c, u) {
  const n = u - c.cast.d, k = bwKlemm(u / Math.max(0.2, c.cast.d), 0, 1);
  c.beben = n < 0 ? 0.2 + 0.8 * k * k : Math.max(0, 1 - n / 0.3) * 0.7;
  c.ansatz = u < 0.34 ? Math.sin((Math.PI * u) / 0.34) : 0;
}
// Schlagposen mischen: A ausgeholt, B im Treffer, C zu Ende geschwungen. Der Rumpf geht voran, der Oberarm folgt, zuletzt
// kommen Unterarm, Kopf und Kiefer – so läuft die Kraft wie bei einem lebenden Körper von unten nach außen
const BS_FRUEH3 = { twist: 1, lean: 1, crouch: 1, vor: 1, gew: 1, side: 1, fL: 1, fR: 1, stance: 1, rear: 1, rise: 1, curl: 1, coil: 1 };
const BS_SPAET3 = { aLe: 1, aRe: 1, jaw: 1, headUp: 1, kopfG: 1, neckFwd: 1, tail: 1 };
function bsHieb3(T, H, c, S) {
  const L = c.sl;
  if (!H || !L || (L.hol <= 0 && L.hieb <= 0)) return;
  const w = L.hol, h = L.hieb;
  const w1 = Math.pow(w, 0.75), w3 = Math.pow(w, 1.5), h1 = Math.pow(h, 0.6), h3 = Math.pow(h, 1.6);
  const { A, B, C } = H;
  for (const k in A) T[k] += (A[k] - T[k]) * (BS_FRUEH3[k] ? w1 : BS_SPAET3[k] ? w3 : w);
  const q = C && L.w !== 1 ? bwStufe(0.02, 0.3, L.nach) : 0;
  for (const k in B) {
    const z = q > 0 && C[k] != null ? B[k] + (C[k] - B[k]) * q : B[k];
    T[k] += (z - T[k]) * (BS_FRUEH3[k] ? h1 : BS_SPAET3[k] ? h3 : h);
  }
}
// Trägheit: S.lehn (vor beim Anlaufen, zurück beim Bremsen), S.hvW und S.sw (was beim Drehen zurückbleibt, jedes Glied des
// Schwanzes später und weicher)
function bsTraeg3(S, c) {
  const dt = c.dt;
  if (dt <= 0) return;
  const b = bwKlemm((S.spd - S.spdV) / dt / (0.45 * S.H), -7, 7);
  S.spdV = S.spd;
  S.bes += (b - S.bes) * (1 - Math.exp(-dt * 10));
  bwZieh(S.lehn, bwKlemm(S.bes * 0.05, -0.2, 0.2), bwFeder(7 * S.tr, 0.6).takt(dt));
  const hv = bwKlemm(S.hv || 0, -3.2, 3.2);
  bwZieh(S.hvW, hv, bwFeder(9 * S.tr, 0.5).takt(dt));
  for (let i = 0; i < 3; i++) bwZieh(S.sw[i], i ? S.sw[i - 1].x * 1.05 : hv, bwFeder((8.5 - i * 1.6) * S.tr, 0.44).takt(dt));
}
// Sichtbarer Ort: folgt der Figur mit Masse, sie läuft weich an und bremst weich. Sprünge und Anstürme ohne Rückstand
function bsOrt3(a, e, c) {
  const S = c.S, ex = e.x * U3, ez = c.fy * U3;
  let o = S.ort;
  if (!o) o = S.ort = { x: bwWert(ex), z: bwWert(ez), wer: e };
  const weit = Math.abs(o.x.x - ex) + Math.abs(o.z.x - ez);
  if (weit > 2.4 || (o.wer !== e && (!c.corpse || weit > 1))) { o.x.x = ex; o.z.x = ez; o.x.v = o.z.v = 0; }
  o.wer = e;
  if (c.dt > 0) {
    const F = bwFeder(e.dash || (c.cast && (c.cast.kind === 'leap' || c.cast.kind === 'charge')) ? 55 : 19, 1).takt(c.dt);
    bwZieh(o.x, ex, F);
    bwZieh(o.z, ez, F);
  }
  return o;
}
// Einschlag eines schweren Angriffs: Staub stiebt unter der Figur hoch
const BS_WUCHT3 = { slam: 1, leap: 1, doom: 1, nova: 1 };
function bsWucht3(c, px, pz) {
  const S = c.S;
  if (c.cast && S.wucht !== c.cast && c.now >= c.cast.t0 + c.cast.d + (c.cast.kind === 'leap' ? 0.28 : 0)) {
    S.wucht = c.cast;
    if (BS_WUCHT3[BS_KMAP3[c.cast.kind] || c.cast.kind] && c.now < c.cast.t0 + c.cast.d + 0.6) bwStaub3(px, pz, 0.16 * S.H, 7, 1.7);
  }
}
// Lage in der Welt, Schatten, Leuchten, Aufblitzen (alle Bauarten); px, pz, h: nachgeführter Ort und Richtung
// Steht das Ziel dicht vor einem Vierbeiner oder einer Spinne, rückt der Leib nach hinten, bis die Schnauze gerade vor dem
// Ziel steht (weit = Maß vom Leib bis zur Schnauze, in Welteinheiten). Sonst stand die Figur unter Kopf und Brust und war
// nicht zu sehen. Nur das Bild rückt, der Kampfkreis bleibt am Ort (seit 16.77, wie beim Großdrachen)
function bsRueck3(a, e, c, weit) {
  const wd = c.foe ? hyp(c.foe.x - e.x, c.foe.y - c.fy) * U3 : 99;
  a.rueck = a.rueck || 0;
  if (!c.corpse) a.rueck += ((a.bsScale || c.shield ? 0 : bwKlemm(weit + 0.3 - wd, 0, 0.75 * weit)) - a.rueck) * (1 - Math.exp(-c.dt * 2.6));
  return a.rueck;
}
function bsPlace3(a, e, c, def, hover, glowK, px = e.x * U3, pz = c.fy * U3, h = a.heading) {
  a.lift = hover;
  a.group.position.set(px, hover, pz);
  a.group.rotation.set(0, h, 0);
  const sc = a.model.scale;
  if (a.blob) {
    a.blob.position.y = 0.02 - hover / sc;
    a.blob.scale.setScalar((def.blob || 1) * (1 - Math.min(0.5, hover * 0.08)));
  }
  if (a.aura) a.aura.position.y = 0.03 - hover / sc;
  const t = c.t;
  if (a.mats.glow) a.mats.glow.color.setScalar(Math.max(0.06, (0.8 + 0.2 * Math.sin(t * 2.4)) * (1 + 0.5 * glowK)));
  const mat = a.mats.lit;
  if (mat && !c.corpse) {
    const flash = e.hitFlash || 0;
    const g = def.emi || [0.06, 0.03, 0.02];
    if (flash > 0) mat.emissive.setRGB(flash * 0.5, flash * 0.45, flash * 0.4);
    else if (c.frozen) mat.emissive.setRGB(0.06, 0.14, 0.3);
    else if (e.stun > 0) mat.emissive.setRGB(0.2, 0.18, 0.02);
    else if (c.wind > 0) mat.emissive.setRGB(g[0] * 2 * c.wind, g[1] * 2 * c.wind, g[2] * 2 * c.wind);
    else mat.emissive.setRGB(g[0] * Math.max(0, glowK), g[1] * Math.max(0, glowK), g[2] * Math.max(0, glowK));
  }
  a.group.updateMatrixWorld(true);
}
// Blick zum Ziel (Gier, Neigung) über Federn. Ohne Ziel springt er zu einem Punkt, ruht dort und wandert weiter – vorher
// pendelte der Kopf gleichmäßig hin und her
function bsLook3(a, e, c, k) {
  const S = c.S;
  let ly = 0, lx = 0;
  if (c.foe && k > 0.05) {
    ly = bwKlemm(bwWinkel(Math.atan2(c.foe.x - e.x, c.foe.y - e.y) - a.heading), -1.1, 1.1) * k;
    lx = Math.max(0, 0.45 - hyp(c.foe.x - e.x, c.foe.y - e.y) * U3 * 0.07) * k;
  } else if (!c.corpse) {
    if (c.now > S.blickAb || S.blickAb > c.now + 9) {
      S.blickAb = c.now + 1.3 + Math.random() * 3.6;
      S.blickY = Math.random() < 0.35 ? 0 : (Math.random() - 0.5) * 1.7;
      S.blickX = (Math.random() - 0.4) * 0.3;
    }
    ly = S.blickY * k * (c.moving ? 0.45 : 1);
    lx = S.blickX * k;
  }
  if (c.dt <= 0) return;
  const F = bwFeder(c.foe ? 9 : 7, 0.82).takt(c.dt);
  S.lookY = bwZieh(S.lY, ly, F);
  S.lookX = bwZieh(S.lX, lx, F);
}

// --- Zweibeiner: Animation ----------------------------------------------------------------------------------
// Posenwerte: crouch (Knie beugen), lean (Oberkörper vor +/zurück −), twist (Drehen, + nach links), side (seitlich
// neigen), aLx/aLz/aLe, aRx/aRz/aRe (Arm vor/hoch −, abspreizen +, Ellbogen beugen −), headUp, jaw, wing (0 angelegt …
// 1 ausgebreitet), flapAmp, flapHz, hover, glow, look, sink, kneel, fall (Tod: vornüber), stance (breiter Stand),
// stompL (linkes Bein heben), tail (Schwanz schlagen), gew (Gewicht aufs linke + / rechte − Bein), vor (Becken nach vorn),
// fL/fR (Fuß nach vorn setzen; beides Anteil der Beinlänge), kopfG/kopfZ (Kopf drehen, neigen)
const BS_BIP_DEF3 = { crouch: 0, lean: 0.05, twist: 0, side: 0, aLx: -0.15, aLz: 0.12, aLe: -0.35, aRx: -0.25, aRz: 0.12, aRe: -0.55, headUp: 0, jaw: 0.04, wing: 0.15, flapAmp: 0, flapHz: 0.6, hover: 0, glow: 0, look: 1, sink: 0, kneel: 0, fall: 0, stance: 0, stompL: 0, tail: 0, back: 0, mantle: 0, knee2: 0, droop: 0, gew: 0, vor: 0, fL: 0, fR: 0, kopfG: 0, kopfZ: 0 };
const BS_BIP_RATE3 = { crouch: 7, lean: 6, twist: 7, side: 6, aLx: 9, aLz: 8, aLe: 9, aRx: 9, aRz: 8, aRe: 9, headUp: 6, jaw: 10, wing: 4, flapAmp: 3, flapHz: 3, hover: 3, glow: 3, look: 4, sink: 2, kneel: 4, fall: 2.2, stance: 6, stompL: 8, tail: 6, back: 5, mantle: 3, knee2: 4, droop: 3, gew: 1.6, vor: 7.5, fL: 7, fR: 7, kopfG: 6, kopfZ: 5 };
const BS_BIP_F3 = bsTafel3(BS_BIP_RATE3);
// Sturz der Zweibeiner (Tod, seit 15.96): Beginn (s nach dem Tod), Dauer (wächst mit der Größe), Endwinkel, Nachfedern
const BS_BIPFALL3 = { at: 1.45, dur: 0.5, end: 1.3, bounce: 0.26 };
// Anteil des Sturzes 0…1 (mit wachsendem Tempo, am Ende kurz nachfedernd)
function bsBipFall3(c, e, a) {
  if (!c.corpse) return 0;
  const H = (a.model.height || 2) * (a.model.scale || 1), tod = a.model.def3 && a.model.def3.tod;
  const T = (tod ? tod.dur : BS_BIPFALL3.dur) * Math.max(0.8, Math.min(1.6, Math.sqrt(H / 4)));
  const u = (c.now - e.start - (tod ? tod.at : BS_BIPFALL3.at)) / T;
  if (u <= 0) return 0;
  if (u < 1) return u * u * (0.3 + 0.7 * u);
  const v = ((u - 1) * T) / BS_BIPFALL3.bounce;
  return v < 1 ? 1 - 0.07 * Math.sin(Math.PI * v) * (1 - 0.4 * v) : 1;
}
// Bein per IK: Hüfte → Fuß (dz vor, dy nach unten), Fuß bleibt waagerecht
function bsLegIK3(th, sh, ft, L1, L2, dz, dy) {
  let D = hyp(dz, dy);
  // kurz vor dem gestreckten Bein läuft das Knie weich aus, sonst schnappt es beim Beugen auf (seit 16.92)
  const mx = (L1 + L2) * 0.999, we = 0.02 * mx;
  if (D > mx - we) { const k = (mx - we * Math.exp((mx - we - D) / we)) / D; dz *= k; dy *= k; D *= k; }
  const phi = Math.atan2(dz, -dy);
  const al = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D || 1))));
  const kn = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2))));
  th.rotation.x = -(phi + al);
  sh.rotation.x = Math.PI - kn;
  ft.rotation.x = -(th.rotation.x + sh.rotation.x);
}
// Ruhe ohne Gegner: Gewicht von einem Bein aufs andere, ab und zu eine kleine Geste, nie im selben Takt.
// Gesten [Dauer, (T, k 0…1…0, u 0…1, s ±1)]: strecken, Schultern rollen, Waffe heben und ansehen, umdrehen und spähen,
// Nacken lockern
const BS_GESTEN3 = [
  [2.4, (T, k) => { T.headUp += 0.4 * k; T.lean -= 0.14 * k; T.aLz += 0.38 * k; T.aRz += 0.38 * k; T.aLe -= 0.35 * k; T.aRe -= 0.3 * k; T.wing += 0.6 * k; T.flapAmp += 0.1 * k; T.jaw += 0.25 * k; }],
  [2.0, (T, k, u) => { const r = Math.sin(u * Math.PI * 4) * k; T.aLz += 0.12 * k; T.aRz += 0.12 * k; T.aLx += 0.2 * r; T.aRx -= 0.2 * r; T.side += 0.05 * r; T.headUp += 0.12 * k; }],
  [2.8, (T, k) => { T.aRx -= 0.7 * k; T.aRe -= 0.55 * k; T.aRz += 0.12 * k; T.kopfG -= 0.35 * k; T.headUp -= 0.3 * k; T.twist -= 0.12 * k; }],
  [2.6, (T, k, u, s) => { T.twist += 0.34 * s * k; T.kopfG += 0.5 * s * k; T.lean += 0.06 * k; T.gew += 0.5 * s * k; }],
  [1.8, (T, k, u, s) => { T.kopfZ += 0.3 * s * Math.sin(u * Math.PI * 2) * k; T.headUp -= 0.15 * k; }]
];
function bsRuhe3(T, c, S, G = BS_GESTEN3) {
  const t = c.zt, w1 = bwWehen(t * 0.42, 3), w2 = bwWehen(t * 0.6, 7);
  T.gew += bwKlemm(1.3 * w1, -1, 1);
  T.side += 0.05 * w2;
  T.aLx += 0.06 * bwWehen(t * 0.7, 11);
  T.aRx += 0.06 * bwWehen(t * 0.65, 17);
  T.aLe -= 0.08 * (1 + w2);
  if (S.geste == null) {
    if (!S.gestAb) S.gestAb = c.now + 1.5 + Math.random() * 5;
    if (c.now > S.gestAb) S.geste = { g: G[Math.floor(Math.random() * G.length)], t0: c.now, s: Math.random() < 0.5 ? -1 : 1 };
  }
  if (S.geste) {
    const u = (c.now - S.geste.t0) / S.geste.g[0];
    if (u >= 1 || u < 0) { S.geste = null; S.gestAb = c.now + 2.5 + Math.random() * 6; }
    else S.geste.g[1](T, bwStufe(0, 0.28, u) * (1 - bwStufe(0.68, 1, u)), u, S.geste.s);
  }
}
// Nahkampf der Zweibeiner: chop (Hieb von oben), sweep (Rundumschlag), punch (Faust der Nebenhand), claw (Klauenhieb
// links), stomp (Stampfen), thrust (Stoß mit Dreizack oder Speer), slam2 (beidhändig). twist + dreht nach links (linke
// Schulter zurück), vor/fL/fR Becken und Füße nach vorn (Beinlängen): Er tritt in den Schlag hinein
const BS_BIP_HIEB3 = {
  chop: {
    A: { aRx: -2.7, aRe: -1.0, aRz: 0.12, aLx: -0.65, aLz: 0.45, aLe: -0.75, twist: -0.38, lean: -0.22, crouch: 0.16, vor: -0.1, gew: -0.6, jaw: 0.45, headUp: 0.15 },
    B: { aRx: -0.5, aRe: -0.1, aRz: -0.1, aLx: 0.4, aLz: 0.5, aLe: -0.5, twist: 0.42, lean: 0.55, crouch: 0.42, vor: 0.2, fL: 0.34, fR: -0.12, jaw: 0.85, headUp: -0.05 },
    C: { aRx: -0.22, twist: 0.62, lean: 0.68, crouch: 0.5 }
  },
  sweep: {
    A: { twist: -0.95, aRx: -1.0, aRz: 1.2, aRe: -0.45, aLx: -0.65, aLz: 0.4, aLe: -0.9, lean: 0.04, crouch: 0.3, gew: -0.8, vor: -0.08, stance: 0.8, jaw: 0.3 },
    B: { twist: 0.1, aRx: -1.4, aRz: 0.4, aRe: -0.12, aLx: 0.2, aLz: 0.65, aLe: -0.5, lean: 0.2, crouch: 0.4, gew: 0.2, vor: 0.1, stance: 0.8, jaw: 0.8 },
    C: { twist: 0.98, aRx: -1.25, aRz: -0.3, aRe: -0.4, aLx: 0.5, aLz: 0.7, lean: 0.24, gew: 0.8, vor: 0.14 }
  },
  punch: {
    A: { aLx: 0.55, aLe: -1.9, aLz: 0.3, aRx: -0.9, aRe: -1.3, twist: 0.6, lean: -0.1, crouch: 0.22, gew: 0.5, vor: -0.1, jaw: 0.2 },
    B: { aLx: -1.5, aLe: -0.08, aLz: 0.05, aRx: -0.2, aRe: -1.4, twist: -0.5, lean: 0.3, crouch: 0.32, vor: 0.2, fL: 0.32, fR: -0.1, jaw: 0.8 },
    C: { aLx: -1.35, twist: -0.72, lean: 0.36 }
  },
  claw: {
    A: { aLx: -2.0, aLz: 1.0, aLe: -0.9, aRx: -0.2, aRe: -0.9, twist: 0.52, lean: -0.12, crouch: 0.15, gew: 0.5, vor: -0.08, jaw: 0.7 },
    B: { aLx: -1.25, aLz: 0.2, aLe: -0.3, twist: -0.12, lean: 0.34, crouch: 0.3, vor: 0.16, fL: 0.28, jaw: 0.95 },
    C: { aLx: -0.45, aLz: -0.4, aLe: -0.4, twist: -0.68, lean: 0.42 }
  },
  stomp: {
    A: { stompL: 1, lean: -0.14, gew: -1, aLz: 0.75, aRz: 0.6, aLx: -0.35, aRx: -0.4, side: -0.1, jaw: 0.4 },
    B: { stompL: 0, lean: 0.36, crouch: 0.5, gew: 0.35, aLz: 0.5, aRz: 0.5, aLx: 0.2, aRx: 0.1, vor: 0.06, jaw: 0.9 }
  },
  thrust: {
    A: { aRx: 0.5, aRe: -1.75, aRz: 0.3, aLx: -0.7, aLz: 0.45, aLe: -0.4, twist: -0.7, lean: -0.12, crouch: 0.26, vor: -0.16, gew: -0.5, stance: 0.8, jaw: 0.2 },
    B: { aRx: -1.5, aRe: -0.05, aRz: 0.08, aLx: 0.6, aLz: 0.55, aLe: -0.4, twist: 0.6, lean: 0.4, crouch: 0.42, vor: 0.28, fL: 0.42, fR: -0.12, stance: 0.8, jaw: 0.85 }
  },
  slam2: {
    A: { aLx: -2.75, aRx: -2.75, aLz: -0.12, aRz: -0.12, aLe: -0.8, aRe: -0.8, lean: -0.3, headUp: 0.35, crouch: 0.1, vor: -0.08, jaw: 0.6 },
    B: { aLx: -0.5, aRx: -0.5, aLz: 0.08, aRz: 0.08, aLe: -0.08, aRe: -0.08, lean: 0.75, crouch: 0.6, vor: 0.18, fL: 0.2, jaw: 0.95, headUp: -0.1 }
  },
  // seit 16.80 für die gewöhnlichen Monster (mobs3d.js). horn: Kopf senken, Arme zurück, dann mit den Hörnern nach oben reißen
  horn: {
    A: { lean: 0.42, headUp: -0.95, crouch: 0.46, vor: -0.16, gew: 0.3, aLx: 0.5, aRx: 0.5, aLz: 0.5, aRz: 0.5, aLe: -1.2, aRe: -1.2, kopfZ: 0.18, twist: 0.16, stance: 0.8, jaw: 0.1 },
    B: { lean: 0.38, headUp: 0.1, crouch: 0.32, vor: 0.32, fL: 0.42, fR: -0.12, aLx: 0.75, aRx: 0.65, aLz: 0.55, aRz: 0.55, aLe: -0.7, aRe: -0.7, kopfZ: -0.1, twist: -0.1, jaw: 0.6 },
    C: { lean: -0.12, headUp: 0.95, crouch: 0.12, vor: 0.24, kopfZ: -0.26, twist: -0.26, aLx: 0.15, aRx: 0.15, aLz: 0.7, aRz: 0.7 }
  },
  // wurf: mit rechts weit ausholen und etwas von oben schleudern
  wurf: {
    A: { aRx: -2.75, aRe: -1.35, aRz: 0.35, aLx: -1.15, aLe: -0.2, aLz: 0.25, twist: -0.62, lean: -0.26, crouch: 0.2, vor: -0.14, gew: -0.8, headUp: 0.12, jaw: 0.35 },
    B: { aRx: -1.35, aRe: -0.12, aRz: 0.02, aLx: 0.35, aLe: -0.7, aLz: 0.45, twist: 0.42, lean: 0.34, crouch: 0.3, vor: 0.18, fL: 0.36, fR: -0.1, jaw: 0.75 },
    C: { aRx: -0.45, aRe: -0.35, aRz: -0.15, twist: 0.66, lean: 0.46 }
  },
  // cast: Hände vor der Brust sammeln, dann beide nach vorn stoßen
  cast: {
    A: { aLx: -0.95, aRx: -0.95, aLz: 0.05, aRz: 0.05, aLe: -1.75, aRe: -1.75, lean: -0.16, headUp: 0.2, crouch: 0.2, vor: -0.08, jaw: 0.2 },
    B: { aLx: -1.5, aRx: -1.5, aLz: 0.18, aRz: 0.18, aLe: -0.12, aRe: -0.12, lean: 0.26, crouch: 0.24, vor: 0.14, fL: 0.26, jaw: 0.7 },
    C: { aLx: -1.25, aRx: -1.25, aLz: 0.42, aRz: 0.42, lean: 0.16 }
  },
  // stab: den Stab rechts hochreißen, die freie Hand sammelt, dann beides nach vorn (seit 16.81, Schamanen)
  stab: {
    A: { aRx: -2.15, aRe: -0.55, aRz: 0.32, aLx: -0.9, aLz: 0.3, aLe: -1.5, twist: -0.3, lean: -0.2, headUp: 0.35, crouch: 0.16, vor: -0.1, gew: -0.5, jaw: 0.4 },
    B: { aRx: -1.1, aRe: -0.42, aRz: 0.1, aLx: -1.5, aLz: 0.12, aLe: -0.12, twist: 0.34, lean: 0.26, headUp: 0.05, crouch: 0.3, vor: 0.16, fL: 0.3, fR: -0.08, jaw: 0.8 },
    C: { aRx: -0.75, aRe: -0.7, aLx: -1.3, aLz: 0.35, twist: 0.42, lean: 0.18 }
  },
  // shoot: Bogen oder Armbrust: links zielen, rechts spannen, loslassen
  shoot: {
    A: { aLx: -1.5, aLe: -0.08, aLz: 0.12, aRx: -1.35, aRe: -1.95, aRz: 0.5, twist: -0.5, lean: -0.06, crouch: 0.12, gew: -0.3, stance: 0.7 },
    B: { aLx: -1.5, aLe: -0.08, aLz: 0.14, aRx: -0.95, aRe: -1.5, aRz: 0.85, twist: -0.62, lean: -0.1, crouch: 0.14, stance: 0.7 }
  }
};
// Lange Waffe in der rechten Hand? (Waffenpunkt des Bosses mehr als eine halbe Armlänge vor der Hand)
const _wlD = new THREE.Vector3(), _wlH = new THREE.Vector3(), _wlP = new THREE.Quaternion(), _wlQ = new THREE.Quaternion();
const bsHandR3 = (def) => (def.kind === 'naga' ? BN3.haR : BB3.haR);
function bsWaffeLang3(a, def) {
  const w = def.pts && def.pts.weapon, r = a.model.rig, h = bsHandR3(def);
  return !!(w && r && w[0] === h && r[h] && w[1][2] - r[h].pos[2] > 0.42);
}
// Seite, zu der er beim Sturz den Arm wirft und das Gesicht dreht: mit langer Waffe immer deren Seite
const bsSturzSeite3 = (a, e, def) => (bsWaffeLang3(a, def) || e.flip ? -1 : 1);
// Tod: Vornüber gefallen stand die Waffe senkrecht aus der Hand. Der Unterarm dreht sich ein (Handrücken nach oben), den
// Rest gleicht das Handgelenk aus, bis der Schaft waagerecht liegt. hd = Hand mit der Waffe (sonst die rechte)
const _wlK = [];
// Ein Schild am linken Unterarm (Vorderseite nach außen) liegt im Tod obenauf, statt halb im Boden zu stecken
function bsSchildLiegt3(a, B, k) {
  const R = a.model.rig;
  _wlP.copy(B[BB3.foL].quaternion);
  for (let i = R[BB3.foL].parent; i >= 0; i = R[i].parent) _wlP.premultiply(B[i].quaternion);
  _wlD.set(1, 0, 0).applyQuaternion(_wlP);
  _wlH.set(0, 1, 0).applyQuaternion(_wlP).cross(_wlD);
  const w = Math.atan2(_wlH.y, _wlD.y) * k;
  B[BB3.foL].quaternion.multiply(_wlQ.setFromAxisAngle(_wlD.set(0, 1, 0), w));
}
function bsWaffeLiegt3(a, B, def, k, hd = bsHandR3(def)) {
  if (!bsWaffeLang3(a, def)) return;
  const R = a.model.rig, H = B[hd];
  _wlK.length = 0;
  for (let i = R[hd].parent; i >= 0; i = R[i].parent) _wlK.push(i);
  // um die eigene Längsachse (der Arm liegt schon am Boden, bsAuflegen3)
  B[_wlK[0]].quaternion.multiply(_wlQ.setFromAxisAngle(_wlH.set(0, 1, 0), (R[hd].pos[0] > 0 ? 1.4 : -1.4) * k));
  _wlP.identity();
  for (let i = _wlK.length - 1; i >= 0; i--) _wlP.multiply(B[_wlK[i]].quaternion);
  _wlD.set(0, 0, 1).applyQuaternion(H.quaternion).applyQuaternion(_wlP);
  _wlH.set(_wlD.x, -0.03, _wlD.z);
  if (_wlH.lengthSq() < 0.05) return;
  _wlQ.setFromUnitVectors(_wlD.normalize(), _wlH.normalize());
  // in die Lage des Unterarms umrechnen: P⁻¹ · Q · P
  _wlQ.multiply(_wlP).premultiply(_wlP.invert());
  _bdQ.copy(_bdQI).slerp(_wlQ, k);
  H.quaternion.premultiply(_bdQ);
}
// Gefallene liegen auf (seit 16.81): Der Leib senkt sich, bis Brust, Bauch oder Becken den Boden berühren, dann legen sich
// Kopf und Hände dazu. Vorher schwebten hagere und gebeugte Gestalten eine Handbreit darüber, lange Arme steckten im Boden.
// model.auflage = { p: [[Knochen, Punkt vorn am Leib], …], hand: Dicke der Hand, kopf: Halbmesser des Kopfs }; gerechnet wird
// in der Lage am Ende des Sturzes (th Winkel der Wurzel um den Punkt fpy, fpz)
const _auM = Array.from({ length: 13 }, () => new THREE.Matrix4()), _auV = new THREE.Vector3(), _auW = new THREE.Vector3();
function bsAuMat3(a, B, i) {
  const p = a.model.rig[i].parent;
  B[i].updateMatrix();
  if (p <= 0) _auM[i].copy(B[i].matrix);
  else _auM[i].multiplyMatrices(_auM[p], B[i].matrix);
}
// Höhe des Punkts p am Knochen j über dem Boden (ohne das Absenken des Leibs); _auV steht danach im System der Wurzel
function bsAuHoehe3(a, j, p, th, fpy, fpz) {
  const r = a.model.rig[j].pos;
  _auV.set(p[0] - r[0], p[1] - r[1], p[2] - r[2]).applyMatrix4(_auM[j]);
  return fpy + (_auV.y - fpy) * Math.cos(th) - (_auV.z - fpz) * Math.sin(th);
}
function bsAuflage3(a, B, th, fpy, fpz) {
  let t = 1e9;
  for (let i = 1; i < 4; i++) bsAuMat3(a, B, i);
  for (const [i, p] of a.model.auflage.p) t = Math.min(t, bsAuHoehe3(a, i, p, th, fpy, fpz));
  return -t;
}
// Glied i auf dem kürzesten Weg heben oder senken, bis der Punkt p am Knochen j in der Höhe soll liegt (höchstens um grenze)
const _auQ = new THREE.Quaternion(), _auP = new THREE.Quaternion();
function bsAuflegen3(a, B, i, j, p, soll, grenze, th, fpy, fpz, tief, k) {
  const c = Math.cos(th), s = Math.sin(th), e = (x) => Math.asin(Math.max(-0.96, Math.min(0.96, x)));
  for (let q = i; q <= j; q++) bsAuMat3(a, B, q);
  const y = bsAuHoehe3(a, j, p, th, fpy, fpz) + tief;
  _auV.sub(_auW.setFromMatrixPosition(_auM[i]));
  const l = _auV.length(), h = _auV.y * c - _auV.z * s, d = Math.max(-grenze, Math.min(grenze, e((h + soll - y) / l) - e(h / l)));
  // Drehachse quer zum Glied und zur Senkrechten, im System des Elternknochens
  _auV.cross(_auW.set(0, c, -s));
  if (_auV.lengthSq() < 1e-6) return;
  _auV.normalize().applyQuaternion(_auQ.setFromRotationMatrix(_auM[a.model.rig[i].parent]).invert());
  B[i].quaternion.premultiply(_auP.setFromAxisAngle(_auV, d * k));
  bsAuMat3(a, B, i);
}
// Arm eines Gefallenen: Ellbogen und Hand am Boden; liegt die Schulter hoch (dicker Bauch), hängt der Arm gestreckt schräg hinab
function bsArmAuf3(a, B, sx, J, th, fpy, fpz, tief, k) {
  const [ub, fb, hb] = bsArmB3(sx), R = a.model.rig, L = a.model.auflage, y = bsAuHoehe3(a, 3, R[ub].pos, th, fpy, fpz) + tief, l = J.upper + J.fore;
  const q = bwStufe(0.36, 0.56, y / l), e = L.arm + (L.hand + (y - L.hand) * (J.fore / l) - L.arm) * q;
  bsAuflegen3(a, B, ub, fb, R[fb].pos, e, 1.6, th, fpy, fpz, tief, k);
  bsAuflegen3(a, B, fb, hb, L.handP[sx > 0 ? 0 : 1], L.hand, 1.6, th, fpy, fpz, tief, k);
}
function bsBipAnim3(a, e, dt, corpse) {
  const def = a.model.def3 || BOSS3[a.model.boss3];
  const DEF = def.bipDef || (def.bipDef = Object.assign({}, BS_BIP_DEF3, def.base || {}));
  const c = bsPrelude3(a, e, dt, corpse, def, DEF);
  const { S, now, zt, atem } = c;
  const B = a.bones;
  const P = S.P, T = S.T;
  const J = a.model.J;
  if (corpse) {
    // seit 15.96: aufbäumen, auf beide Knie sinken, dann mit wachsendem Tempo nach vorn auf die Brust kippen (Drehpunkt
    // an den Knien, kurzes Nachfedern, bsBipFall3); die Füße bleiben am Boden, die Beine strecken sich nach hinten, die
    // Arme fallen zur Seite, der Kopf dreht sich zur Seite, Flügel legen sich an, der Schwanz liegt am Boden. Vorher
    // drehte sich der kniende Leib um die Füße nach vorn – Knie und Arme fuhren in den Boden, offene Flügel standen
    // in die Luft und blieben über dem Boden, wenn der Leib versank.
    const u = now - e.start;
    if (u < (def.tod ? def.tod.a : 0.6)) Object.assign(T, { lean: -0.35, headUp: 1, jaw: 1, aLz: 1.1, aRz: 1.1, aLx: -0.4, aRx: -0.4, aLe: -0.9, aRe: -0.9, crouch: 0.15, glow: 0.8, wing: 1, flapAmp: 0.2, flapHz: 2 });
    else if (u < (def.tod ? def.tod.at : BS_BIPFALL3.at)) Object.assign(T, { kneel: 1, knee2: 1, crouch: 0.3, lean: 0.45, headUp: -0.4, jaw: 0.5, aLx: 0.15, aRx: 0.1, aLz: 0.3, aRz: 0.3, aLe: -0.2, aRe: -0.25, glow: 0.2, wing: 0.5, flapAmp: 0.05, look: 0 });
    else {
      // liegend: der Arm auf der Seite, zu der der Kopf sich dreht, ist zur Seite geschleudert, der andere liegt locker
      // neben dem Leib (vorher beide Arme waagerecht ausgestreckt wie ein T)
      // seit 16.79: eine lange Waffe (Stab, Speer, Schwert) liegt mit ausgestrecktem Arm flach daneben (bsWaffeLiegt3)
      const wl = bsWaffeLang3(a, def), fl = bsSturzSeite3(a, e, def);
      const A1 = wl ? { x: -0.34, z: 1.12, e: -0.3 } : { x: -0.6, z: 1.0, e: -0.6 }, A2 = { x: 0.05, z: 0.42, e: -0.25 };
      const L = fl > 0 ? A1 : A2, R = fl > 0 ? A2 : A1;
      Object.assign(T, { kneel: 0.4, knee2: 0.4, crouch: 0, lean: 0.1, headUp: 0.3, jaw: 0.3, aLx: L.x, aRx: R.x, aLz: L.z, aRz: R.z, aLe: L.e, aRe: R.e, glow: -1, wing: 0.85, flapAmp: 0, look: 0, droop: 1 });
    }
  } else if (c.cast) {
    const u = now - c.cast.t0;
    bsKraft3(c, u);
    bsBipCast3(e, c.cast, u, T, def);
    T.crouch += 0.24 * c.ansatz;
    T.lean += 0.16 * c.ansatz;
    T.headUp -= 0.25 * c.ansatz;
  } else if (c.stagger) Object.assign(T, { crouch: 0.45, lean: 0.45, headUp: -0.5, jaw: 0.4, aLx: 0.15, aRx: 0.1, aLz: 0.3, aRz: 0.3, aLe: -0.1, aRe: -0.15, side: 0.2 * Math.sin(now * 2.2), gew: 0.8 * Math.sin(now * 2.2 + 0.7), kopfZ: 0.15 * Math.sin(now * 1.8), look: 0.2 });
  // seit 14.81: Flieger hüllen sich beim Schild in die Flügel (mantle) – vorher ragten die Flügelspitzen aus der Kuppel
  else if (c.shield) Object.assign(T, { kneel: 0.55, crouch: 0.4, lean: -0.1, aLx: -2.5, aRx: -2.5, aLz: -0.25, aRz: -0.25, aLe: -0.5, aRe: -0.5, headUp: 0.5, jaw: 0.3, glow: 0.8, wing: 1, mantle: 1, look: 0.3 });
  else if (c.roar < 1.95) {
    // Brüllen: erst Luft holen (einkrümmen, Arme heran), dann Brust raus, Kopf hoch, Arme weit; bebend, langsam ausklingend
    const r = c.roar;
    if (r < 0.36) Object.assign(T, { lean: 0.26, crouch: 0.36, headUp: -0.4, jaw: 0.08, aLx: -0.55, aRx: -0.55, aLz: 0.12, aRz: 0.12, aLe: -1.6, aRe: -1.6, wing: 0.35, glow: 0.3, stance: 0.8, vor: -0.05, look: 0.4 });
    else {
      const k = 1 - bwStufe(1.45, 1.95, r), m = (x, b) => b + (x - b) * k;
      Object.assign(T, { lean: m(-0.32, 0.1), headUp: k + 0.1 * Math.sin(r * 8) * k, kopfG: 0.12 * Math.sin(r * 5.5) * k, jaw: r < 1.55 ? 1 : 0.2, aLz: m(1.15, DEF.aLz), aRz: m(1.15, DEF.aRz), aLx: m(-0.5, DEF.aLx), aRx: m(-0.5, DEF.aRx), aLe: m(-1.3, DEF.aLe), aRe: m(-1.3, DEF.aRe), crouch: 0.2, stance: 1, glow: 0.7 * k, wing: m(1, 0.4), flapAmp: 0.15 * k, flapHz: 2.4, look: 0.2 });
      c.beben = 0.9 * k * bwStufe(0.36, 0.55, r);
    }
  } else if (c.moving) Object.assign(T, { lean: (e.dash ? 0.45 : 0.15) + (def.base && def.base.lean || 0), wing: 0.1 });
  else if (c.foe) {
    // Kampfstellung: federnde Knie, Gewicht wandert, Waffe und Nebenhand bleiben in Bewegung
    const w1 = bwWehen(zt * 1.5, 1), w2 = bwWehen(zt * 1.15, 4), w3 = bwWehen(zt * 0.95, 9);
    Object.assign(T, { crouch: 0.24 + 0.08 * w1, stance: 0.6, lean: 0.12 + 0.05 * w2 + (def.base && def.base.lean || 0), wing: 0.45 + 0.08 * w3, gew: 0.65 * w3, twist: 0.1 * w2, side: 0.03 * w1 });
    T.aLz += 0.12 + 0.05 * w1;
    T.aRz += 0.12 + 0.05 * w2;
    T.aLx += -0.1 + 0.1 * w2;
    T.aRx += 0.1 * w1;
    T.aLe += -0.12 + 0.1 * w3;
    T.aRe += 0.1 * w2;
  } else bsRuhe3(T, c, S, def.gesten);
  if (def.anim) def.anim(T, c, e, 'pre');
  // Nahkampf (gewöhnlicher Angriff)
  if (c.wind > 0 || c.hit > 0) {
    bsHieb3(T, BS_BIP_HIEB3[S.kind], c, S);
    const k = Math.max(c.wind, c.hit) * S.va;
    T.aRz += 0.14 * k;
    T.twist += 0.08 * k;
    T.side += 0.05 * k;
  }
  bsFolge3(S, T, BS_BIP_F3, c);
  bsLook3(a, e, c, P.look);

  // --- Phasen ---
  S.flap += c.dt * Math.PI * 2 * P.flapHz;
  const L1 = J.hipY - 0.04 - J.kneeY, L2 = J.kneeY - J.ankleY;
  const legLen = L1 + L2;
  const ort = bsOrt3(a, e, c), px = ort.x.x, pz = ort.z.x;
  // seit 15.96: Gangphase aus dem Weg (bsGait3): je Doppelschritt genau eine Schrittlänge, die Füße stehen fest. Schwere
  // (Riesen, def.gait < 1) gehen tiefer in den Knien, schwanken stärker, setzen die Füße schwer auf, schwingen die Arme
  // träger; Schwebende (def.float, Gewänder) gleiten mit kurzen Schritten
  const vr = bsGait3(a, e, c, S, legLen, def.float ? BS_GAIT_F3 : BS_GAIT_B3, px, pz);
  bsTraeg3(S, c);
  // gw: Schritte überhaupt (auch die kleinen beim Drehen auf der Stelle), gg: davon Gehen (Arme und Schultern schwingen mit)
  const gw = S.gw, kr = S.gRun, cyc = S.cyc * Math.PI * 2, gg = gw * (0.25 + 0.75 * S.gv);
  const heavy = Math.max(0, Math.min(1, (1 - (def.gait || 1)) / 0.3)) * (def.float ? 0 : 1);
  const steh = 1 - gw, lehn = S.lehn.x, hvW = S.hvW.x;
  const beb = c.beben, bz = (f, s) => beb * Math.sin(c.t * f + s);
  // in Kurven neigt er sich nach innen
  const kurve = bwKlemm((S.hv || 0) * vr * 0.022, -0.15, 0.15);

  // --- Becken: ducken, knien, Gang ---
  const pel = B[BB3.pelvis];
  const drop = legLen * (0.32 * P.crouch + 0.33 * P.kneel) + 0.25 * P.sink;
  // im Gang: Knie leicht gebeugt, Becken oben in der Mitte jedes Schritts (zweimal je Doppelschritt), beim Aufsetzen
  // eines Fußes kurz tiefer; im Lauf kräftiger, mit Schwebephase
  const PM = Math.PI * 2 * 0.31;
  const gDrop = gg * legLen * (0.035 + 0.03 * heavy + 0.05 * kr);
  const gBob = gg * legLen * ((0.018 + 0.016 * heavy) * (1 - kr) * Math.cos(2 * (cyc - PM)) + 0.04 * kr * Math.cos(2 * (cyc - Math.PI * 2 * 0.25)));
  const pY = -drop + 0.012 * atem - gDrop + gBob;
  // Gewicht: im Stand (gew) und bei jedem Schritt über das Standbein; vor: in den Schlag hinein
  const gewX = legLen * (0.085 * P.gew * steh + gg * (0.032 + 0.03 * heavy) * (1 - 0.5 * kr) * Math.cos(cyc - PM)), vorZ = legLen * P.vor;
  pel.position.y += pY;
  pel.position.x += gewX;
  pel.position.z += vorZ;
  // seit 16.77 dreht das Becken mit dem vorderen Bein nach vorn (vorher um einen Viertelschritt versetzt), die Schultern dagegen
  pel.rotation.y = P.twist * 0.25 - gg * (0.08 + 0.04 * heavy) * Math.cos(cyc - 0.1);
  pel.rotation.z = gg * (0.03 + 0.035 * heavy) * Math.cos(cyc - PM) + 0.05 * P.gew * steh;
  // Tod: vornüber auf die Brust (seit 15.96 Drehung um einen Punkt vor den Knien am Boden statt um die Füße)
  const root = B[BB3.root];
  const fallK = bsBipFall3(c, e, a);
  const fTh = fallK * BS_BIPFALL3.end * (def.belly ? 0.88 : 1);
  const fpy = 0.08 * legLen, fpz = 0.3 * legLen;
  if (fTh > 0) {
    const c0 = Math.cos(fTh), s0 = Math.sin(fTh);
    root.rotation.x = fTh;
    root.position.y += fpy - (fpy * c0 - fpz * s0);
    root.position.z += fpz - (fpy * s0 + fpz * c0);
  }
  // --- Oberkörper ---
  const sp = B[BB3.spine], ch = B[BB3.chest];
  sp.rotation.x = P.lean * 0.45 + 0.022 * atem + 0.55 * lehn + bz(43, 0) * 0.012;
  sp.rotation.y = P.twist * 0.35;
  sp.rotation.z = P.side * 0.5 - 0.06 * P.gew * steh - kurve * 0.6;
  ch.rotation.x = P.lean * 0.45 - 0.2 * P.back + 0.35 * lehn - 0.02 * atem;
  ch.rotation.y = P.twist * 0.4 + bwKlemm((S.hv || 0) * 0.05, -0.12, 0.12);
  ch.rotation.z = P.side * 0.3 - kurve * 0.4 + bz(37, 1.3) * 0.01;
  // im Gang dreht die Brust gegen das Becken, Schwere wiegen die Schultern zur Seite
  if (gg > 0.001) {
    sp.rotation.y += gg * (0.07 + 0.03 * heavy) * Math.cos(cyc - 0.2);
    ch.rotation.y += gg * (0.07 + 0.03 * heavy) * Math.cos(cyc - 0.4);
    sp.rotation.z -= gg * (0.03 + 0.045 * heavy) * Math.cos(cyc - PM - 0.15);
    sp.rotation.x += gg * (0.04 * kr + 0.03 * heavy + (0.012 + 0.02 * heavy) * Math.cos(2 * (cyc - PM) + 2.2));
  }
  ch.scale.set(1 + 0.025 * atem, 1 + 0.02 * atem, 1 + 0.032 * atem);
  // --- Hals und Kopf ---
  const nk = B[BB3.neck], hd = B[BB3.head];
  nk.rotation.x = -P.headUp * 0.35 - P.lean * 0.35 + S.lookX * 0.4 - 0.4 * lehn;
  nk.rotation.y = S.lookY * 0.4 + 0.4 * P.kopfG;
  nk.rotation.z = 0.35 * P.kopfZ + kurve * 0.4;
  hd.rotation.x = -P.headUp * 0.5 - P.lean * 0.45 + S.lookX * 0.5 + (def.headTilt || 0) - 0.3 * lehn;
  hd.rotation.y = S.lookY * 0.55 + 0.6 * P.kopfG + bwWehen(zt * 0.8, 21) * 0.035;
  hd.rotation.z = 0.65 * P.kopfZ + kurve * 0.4 + 0.02 * bwWehen(zt * 0.7, 25) + bz(51, 2) * 0.012;
  // Tod: liegend den Kopf zur Seite gedreht (das Gesicht nicht im Boden)
  if (P.droop > 0.001) {
    const side = bsSturzSeite3(a, e, def);
    nk.rotation.y += side * 0.3 * P.droop;
    hd.rotation.y += side * 0.85 * P.droop;
  }
  // Kopf hält im Gang die Richtung (gegen Becken und Brust), nickt beim Aufsetzen leicht
  if (gg > 0.001) {
    hd.rotation.y -= gg * 0.06 * Math.cos(cyc - 0.35);
    hd.rotation.x += gg * (0.02 + 0.03 * heavy) * Math.cos(2 * (cyc - PM) + 0.6);
  }
  B[BB3.jaw].rotation.x = (def.jawOpen || 0.55) * P.jaw + 0.02 * (1 + atem) + bz(47, 0.5) * 0.02 * P.jaw;
  const auf = fallK > 0 && a.model.auflage, aufK = auf ? bwStufe(0.15, 1, fallK) : 0, aufTh = BS_BIPFALL3.end * (def.belly ? 0.88 : 1);
  const tief = auf ? bsAuflage3(a, B, aufTh, fpy, fpz) : 0;
  if (auf) {
    root.position.y += tief * aufK;
    bsAuflegen3(a, B, BB3.neck, BB3.head, auf.kopfP, auf.kopf, 0.45, aufTh, fpy, fpz, tief, aufK);
  }
  // --- Arme ---
  // im Gang gegen die Beine schwingend, etwas später als die Beine (Nachschwingen), der Unterarm beugt sich beim
  // Vorschwingen; Schwere schwingen weiter und träger, im Lauf angewinkelt. Beim Drehen und Anlaufen bleiben sie zurück
  const hvB = Math.min(2.6, Math.abs(hvW));
  for (const sx of [1, -1]) {
    const [ub, fb] = bsArmB3(sx);
    const U = B[ub], F = B[fb];
    const ax = sx > 0 ? P.aLx : P.aRx, az = sx > 0 ? P.aLz : P.aRz, ae = sx > 0 ? P.aLe : P.aRe;
    const sw = gg * (0.3 + 0.12 * heavy) * (1 - 0.4 * kr) * Math.cos(cyc + (sx > 0 ? 0 : Math.PI) - 0.35 - 0.25 * heavy);
    U.rotation.set(ax + sw + 0.03 * atem - sx * 0.09 * hvW + 0.9 * lehn + bz(45, sx) * 0.03, 0, sx * (az + gg * 0.04 * heavy + 0.035 * hvB + 0.012 * atem));
    F.rotation.x = ae - gg * (0.22 * Math.max(0, -sw / 0.35) + 0.5 * kr) - 0.05 * hvB + bz(49, sx * 2) * 0.03;
    if (auf) bsArmAuf3(a, B, sx, J, aufTh, fpy, fpz, tief, aufK);
  }
  // --- Beine (IK, Füße bleiben am Boden) ---
  // seit 15.96 im Gang: der stehende Fuß gleitet gleichmäßig nach hinten (steht fest in der Welt), rollt am Ende über
  // die Zehen ab (Ferse hebt sich), schwingt im Bogen nach vorn und setzt mit leicht angehobenen Zehen auf. Seit 16.77
  // dreht der stehende Fuß auch in der Kurve nicht mit (jeder Fuß bekommt seinen eigenen Weg, S.gDr)
  const ftL = J.footL || 0.2, ftH = Math.max(0.02, J.ankleY - 0.03);
  const sc = a.bsScale || a.model.scale || 1;
  for (const sx of [1, -1]) {
    const [tb, sb, fb] = bsLegB3(sx);
    const si = sx > 0 ? 0 : 1;
    let dz = 0, dy = -legLen + drop - 0.25 * P.sink, pitch = 0;
    if (gw > 0.001) {
      let s = S.cyc + (sx > 0 ? 0 : 0.5);
      s -= Math.floor(s);
      const E = S.gE * legLen - sx * J.hipX * S.gDr, duty = S.gDuty;
      const roll = 0.25 + 0.75 * S.gv;
      let gz, gy = 0;
      if (s < duty) {
        const q = s / duty;
        gz = E * (0.5 - q);
        pitch = roll * (0.5 * bsSmooth3((q - 0.6) / 0.4) - 0.12 * (1 - bsSmooth3(q / 0.15)));
      } else {
        const q = (s - duty) / (1 - duty);
        gz = -0.5 * E * Math.cos(Math.PI * q);
        gy = S.gLift * legLen * Math.sin(Math.PI * Math.min(1, q * 1.1));
        pitch = roll * (0.5 * (1 - bsSmooth3(q * 2.2)) - 0.12 * bsSmooth3((q - 0.55) / 0.45));
      }
      // schwere Füße: Staub beim Aufsetzen
      if (heavy > 0.35 && !corpse) {
        const auf = s < 0.12;
        if (auf && !S.auf[si] && gw > 0.6 && S.gv > 0.6 && !P.hover) {
          const h = a.heading, hx = sx * J.hipX * sc, hz = gz * sc;
          bwStaub3(px + hx * Math.cos(h) + hz * Math.sin(h), pz + hz * Math.cos(h) - hx * Math.sin(h), 0.055 * S.H, 2, 0.8);
        }
        S.auf[si] = auf;
      }
      // Ferse heben: das Fußgelenk dreht um die Zehen (geht hoch und etwas vor)
      const hp = Math.max(0, pitch);
      gz += ftL * (1 - Math.cos(hp)) + ftH * Math.sin(hp);
      gy += ftL * Math.sin(hp) - ftH * (1 - Math.cos(hp));
      dz = gz * gw;
      dy += gy * gw;
      pitch *= gw;
    }
    // in den Schlag hineintreten: der Fuß hebt sich, solange er wandert; das Becken geht voran, die Füße bleiben stehen
    const fk = sx > 0 ? P.fL : P.fR, fv = (sx > 0 ? S.V.fL : S.V.fR) || 0;
    dz += fk * legLen * steh - vorZ;
    dy += Math.min(0.13, Math.abs(fv) * 0.05) * legLen * steh;
    // Becken hebt und senkt sich im Gang: die Füße bleiben am Boden
    dy += gDrop - gBob - 0.012 * atem;
    // breiter Stand: Füße etwas nach außen; Knien: linkes Knie zum Boden, rechter Fuß vor (knee2, seit 15.96: auch das
    // rechte Knie am Boden)
    if (P.kneel > 0.01) {
      const k2 = sx > 0 ? P.kneel : Math.min(P.kneel, P.knee2);
      const k1 = sx > 0 ? 0 : P.kneel - k2;
      dz += -0.35 * legLen * k2 + 0.3 * legLen * k1;
      dy += 0.1 * k2 * legLen;
    }
    if (sx > 0 && P.stompL > 0.01) { dy += 0.42 * legLen * P.stompL; dz += 0.2 * legLen * P.stompL; }
    // Sturz (Tod): die Füße bleiben, wo sie knieten, am Boden; im gekippten Becken gerechnet strecken sich die Beine
    if (fTh > 0) {
      const c0 = Math.cos(fTh), s0 = Math.sin(fTh);
      const hy0 = J.hipY - 0.04 + pY - fpy, hz0 = -fpz;
      const hy = fpy + hy0 * c0 - hz0 * s0 + tief * aufK, hz = fpz + hy0 * s0 + hz0 * c0;
      const wy = J.ankleY + 0.06 * legLen - hy, wz = -0.32 * legLen - hz;
      const k = Math.min(1, fallK * 1.6);
      dy += (wy * c0 + wz * s0 - dy) * k;
      dz += (-wy * s0 + wz * c0 - dz) * k;
    }
    // seit 15.96: das Becken dreht (Gang, Drehen beim Schlag) und neigt sich zur Seite; das Ziel des Fußes kommt ins
    // System des Beckens, sonst schwenken die stehenden Füße mit (bei schweren Riesen gut ein Zehntel des Wegs)
    let ab = 0;
    const yaw = pel.rotation.y, roll = pel.rotation.z;
    if (fTh <= 0) {
      const hx = sx * J.hipX, sy = Math.sin(yaw);
      ab = -(dz * sy + gewX) / legLen - roll;
      dz = dz * Math.cos(yaw) + hx * sy;
      dy -= hx * Math.sin(roll);
    }
    bsLegIK3(B[tb], B[sb], B[fb], L1, L2, dz, fTh > 0 ? dy : Math.min(-0.15 * legLen, dy));
    B[fb].rotation.x += pitch;
    B[tb].rotation.z = sx * (0.06 * P.stance + 0.02 + 0.03 * heavy * gw) + ab;
    B[tb].rotation.y = -sx * 0.08 * P.stance;
  }
  // --- Schwanz: pendelt ruhig, schwingt beim Drehen nach, jedes Glied später ---
  if (def.tail) {
    for (let i = 0; i < 3; i++) {
      const tb = B[BB3.t1 + i];
      // seit 15.96: im Gang pendelt der Schwanz im Takt der Schritte (Glieder versetzt); im Tod (der Leib liegt auf der
      // Brust) zeigt er zu den Füßen, sinkt zum Boden und legt sich zur Seite
      tb.rotation.y = (0.75 * Math.sin(zt * 1.25 - i * 0.9) + 0.45 * bwWehen(zt * 0.9 - i * 0.4, 31)) * (0.16 + i * 0.09) * (1 - gg) * (1 - fallK) + gg * (0.1 + 0.07 * i) * Math.sin(cyc - 0.8 * (i + 1)) + P.tail * (0.4 + i * 0.2) - S.sw[i].x * (0.15 + 0.04 * i) * (1 - fallK);
      tb.rotation.x = -0.1 * i - (i === 0 ? 0.95 : 0.22) * fallK - 0.5 * lehn + 0.03 * Math.sin(zt * 0.9 - i);
      tb.rotation.z = (e.flip ? -1 : 1) * (i === 0 ? 0.6 : 0.3) * fallK;
    }
  }
  // --- Flügel: anlegen, ausbreiten, schlagen (seit 15.96 bsBipWings3) ---
  if (def.wings) bsBipWings3(a, B, S, P, c, fallK);
  // --- Umhang: weht im Lauf nach hinten, hängt beim Vorbeugen senkrecht, schwingt beim Bremsen und Drehen nach (seit 16.78
  // stimmt die Richtung: + ist vom Rücken weg; vorher drückte er sich im Gehen in die Beine). Im Sturz fliegt er hoch und
  // legt sich dann über Rücken und Beine
  if (def.cape) {
    const dtu = c.dt, wind = 0.045 * bwWehen(zt * 1.7, 41) + 0.02 * Math.sin(zt * 2.6) * Math.min(1, vr * 0.4);
    const auf = (0.03 + 0.06 * gg + 0.11 * Math.min(4.2, vr)) * (def.mob ? 0.62 : 1), neig = 0.9 * P.lean + 0.9 * lehn - 0.2 * P.back, st = 1 - fallK, flug = Math.sin(Math.PI * Math.min(1, Math.max(0, fallK)));
    if (dtu > 0) {
      bwZieh(S.um[0], (auf - 0.35 * neig + 0.3 * P.kneel + wind) * st - 0.15 * fallK + 0.5 * flug, bwFeder((7 - 1.5 * fallK) * S.tr, 0.42 + 0.2 * fallK).takt(dtu));
      bwZieh(S.um[1], (0.8 * auf - 0.6 * neig + 1.5 * wind) * st - 0.12 * fallK + 0.7 * flug, bwFeder((5.2 - fallK) * S.tr, 0.38 + 0.2 * fallK).takt(dtu));
      bwZieh(S.um[2], -0.13 * (S.hv || 0) - 0.5 * P.twist, bwFeder(6 * S.tr, 0.4).takt(dtu));
    }
    B[BB3.c1].rotation.x = Math.max(-0.07 - 0.12 * fallK, S.um[0].x);
    B[BB3.c2].rotation.x = Math.max(-0.55, S.um[1].x);
    B[BB3.c1].rotation.z = 0.4 * bwKlemm(S.um[2].x, -0.5, 0.5) + 0.03 * bwWehen(zt * 0.9, 45) * st;
    B[BB3.c2].rotation.z = 0.35 * bwKlemm(S.um[2].x, -0.5, 0.5);
  }
  if (def.anim) def.anim(P, c, e, 'post', B, a);
  if (fallK > 0) bsWaffeLiegt3(a, B, def, Math.min(1, fallK));
  if (fallK > 0 && def.zweiWaffen) bsWaffeLiegt3(a, B, def, Math.min(1, fallK), BB3.haL);
  if (fallK > 0 && def.schild) bsSchildLiegt3(a, B, Math.min(1, fallK));
  if (c.sl && c.sl.treffer && heavy > 0.2 && (S.kind === 'stomp' || S.kind === 'slam2' || S.kind === 'chop')) bwStaub3(px + Math.sin(a.heading) * 0.3 * S.H, pz + Math.cos(a.heading) * 0.3 * S.H, 0.09 * S.H, 5, 1.2);
  bsWucht3(c, px, pz);
  // --- Lage in der Welt ---
  // Schwebende sinken im Tod zu Boden (seit 15.96; vorher schwebte die Leiche weiter über dem Boden)
  const flt = def.float ? (def.float + bwWehen(zt * 1.3, 51) * 0.13) * (corpse ? 1 - bsSmooth3((now - e.start - 0.5) / 0.6) : 1) : 0;
  let hover = P.hover + flt;
  if (c.cast && c.cast.kind === 'leap') {
    const k = (now - c.cast.t0 - c.cast.d) / 0.3;
    if (k > 0 && k < 1) hover += Math.sin(Math.PI * k) * 2.4;
  }
  if (def.wings && P.flapAmp > 0.3) hover += Math.sin(S.flap + 0.6) * 0.1 * P.flapAmp * Math.min(1, P.hover + 0.6 * (def.float || 0));
  bsPlace3(a, e, c, def, Math.max(0, hover), P.glow, px, pz);
  return S;
}
// Flügel der Zweibeiner (seit 15.96). Fledermausflügel (J.bat) wie beim Drachen: anlegen als Drehung aus der Ruhe
// (bsBatFold3, der Fächer schließt sich), Schlag mit schnellem Abschlag und langsamem Aufschlag (bsFlapA3), Hand und
// Finger schwingen nach, im Aufschlag halb eingeklappt; im Gang wippen die angelegten Flügel im Schritt. Federflügel
// (Harpyien) wie bisher nach hinten geschwenkt, aber mit demselben Schlag. mantle: beim Schild um den Leib gelegt.
// lie (Sturz im Tod, 0…1): halb offen nach vorn zum Boden – liegt er auf der Brust, breiten sie sich über den Boden.
// Vorher schlugen beide Flügel als starre Platte im Sinustakt, angelegt stand der offene Fächer wie ein Segel hinter
// dem Rücken, und im Tod ragten die angelegten Flügel aus dem Rücken des Liegenden in die Luft.
const BS_SIDES3 = [1, -1];
function bsBipWings3(a, B, S, P, c, lie) {
  const bat = !!a.model.J.bat;
  const D = bat ? bsBatFold3(a.model) : null;
  const open = Math.max(-0.1, Math.min(1.1, P.wing));
  const fold = Math.max(0, Math.min(1, 1 - open));
  const over = Math.max(0, open - 1);
  const mt = P.mantle;
  // beim Drehen und Anlaufen bleiben die Flügel ein wenig zurück
  const breath = c.atem, zieh = -0.05 * S.hvW.x, lehn = S.lehn.x;
  const bob = (S.gw || 0) * 0.03, cyc = (S.cyc || 0) * Math.PI * 2;
  for (const sx of BS_SIDES3) {
    const si = sx > 0 ? 0 : 1;
    const [w1, w2] = bsWingB3(sx);
    // rechter Flügel ein wenig später und schwächer (nie ganz gleich)
    const ph = S.flap / (Math.PI * 2) - (sx < 0 ? 0.03 : 0);
    const amp = P.flapAmp * (sx < 0 ? 0.95 : 1);
    const fA = bsFlapA3(ph) * amp;
    const fH = (bsFlapA3(ph - 0.1) * amp - fA) * 0.9;
    const pf = ph - Math.floor(ph);
    const up = pf > 0.42 ? amp * Math.sin((Math.PI * (pf - 0.42)) / 0.58) : 0;
    if (!bat) {
      B[w1].rotation.set(0.15 * (1 - open) + 0.4 * lehn, zieh + sx * ((1 - open) * 1.15 - 0.65 * mt - 0.35 * lie), sx * (0.25 * (1 - open) + fA - 0.15 * open - 0.95 * mt - 0.25 * lie));
      B[w2].rotation.set(0, sx * ((1 - open) * 1.6 - 0.4 * mt - 0.3 * lie), sx * (fH - 0.2 * (1 - open) - 0.55 * mt));
      continue;
    }
    const fArm = fold * (1 - 0.015 * breath) - bob * Math.sin(cyc * 2 + 0.6);
    const fHand = Math.min(1, fold + 0.28 * up);
    const fFing = Math.min(1, fold + 0.35 * up) - bob * 1.4 * Math.sin(cyc * 2 + 0.1);
    // Arm: anlegen, dann Schlag um die Längsachse des Leibs (z), vor/zurück (y); Schild und Tod nach vorn
    _bdQ.copy(_bdQI).slerp(D.qA[si], Math.max(0, Math.min(1, fArm)));
    _bdQ2.setFromAxisAngle(_bdZ, sx * (fA + 0.25 * over - 0.15 * Math.max(0, open) + 0.02 * breath * (1 - fold) - 0.95 * mt - 0.2 * lie));
    B[w1].quaternion.copy(_bdQ2).multiply(_bdQ);
    _bdQ2.setFromAxisAngle(_bdY, zieh + sx * (0.1 * fA - 0.05 * over - 0.65 * mt - 0.3 * lie + 0.5 * lehn));
    B[w1].quaternion.premultiply(_bdQ2);
    // Hand: knickt im Schlag nach (Welle), im Aufschlag halb eingeklappt
    _bdQ.copy(_bdQI).slerp(D.qH[si], Math.max(0, Math.min(1, fHand)));
    _bdQ2.setFromAxisAngle(_bdZ, sx * (fH - 0.55 * mt));
    B[w2].quaternion.copy(_bdQ2).multiply(_bdQ);
    _bdQ2.setFromAxisAngle(_bdY, -sx * (0.4 * mt + 0.3 * lie));
    B[w2].quaternion.premultiply(_bdQ2);
    // Finger: Fächer schließen (angelegt fast ganz), beim Schlag kleiner Versatz je Finger
    const fb = bsFingB3(sx);
    for (let i = 0; i < 4; i++) {
      _bdQ.copy(_bdQI).slerp(D.qF[si][i], Math.max(0, Math.min(1, fFing * (1 - 0.06 * i * up))));
      B[fb[i]].quaternion.copy(_bdQ);
    }
  }
}
// seit 14.81: Angriffe der Instanz- und Höllenthron-Bosse auf die Grundposen abgebildet (Kegel wie Atem, Dornen und
// Kreuz wie der Stampfer, Hagel/Lachen wie die Meteore, Ringe wie die Nova, Ult wie die Vernichtung); Sog, Kettenblitz
// und Geschossring haben eigene Posen
// Zeit nach dem Einschlag für die Posen. Läuft der Angriff weiter (cast.lang, schwenkender Atem), bleibt die Pose so lange stehen
// (bsAb3: der Schlag bricht einen Hauch vor dem Einschlag los, damit er genau dann ankommt)
const bsAb3 = (cast, u) => bsNach3(cast, u) + Math.min(BW_VORLAUF - 0.02, cast.d * 0.25);
const bsNach3 = (cast, u) => { const n = u - cast.d; return cast.lang && n > 0.12 ? Math.max(0.12, n - cast.lang) : n; };
const BS_KMAP3 = { fan: 'line', spikes: 'slam', cross: 'slam', rain: 'meteor', pools: 'meteor', ringout: 'nova', core: 'nova', ult: 'doom', quarter: 'doom', qring: 'nova', qcore: 'nova' };
// Endboss-Angriffe: u = Sekunden seit der Ankündigung, d = Dauer bis zum Einschlag
function bsBipCast3(e, c, u, T, def) {
  const d = c.d, after = bsAb3(c, u), k = Math.min(1, u / d);
  if (def.cast && def.cast(e, c, u, T) === true) return;
  const fly = !!def.wings;
  const emitArm = def.emit === 'handL' ? 'L' : 'R';
  const ea = 'a' + emitArm, oa = emitArm === 'R' ? 'aL' : 'aR';
  switch (BS_KMAP3[c.kind] || c.kind) {
    case 'pull':
      // Sog: beide Arme vor, Kraft sammeln – dann alles an sich reißen
      if (after < 0) Object.assign(T, { lean: 0.3, crouch: 0.3, stance: 1, aLx: -1.45, aRx: -1.45, aLz: 0.35, aRz: 0.35, aLe: -0.15, aRe: -0.15, headUp: 0.2, jaw: 0.5, glow: k, look: 0.4, wing: 1, flapAmp: fly ? 0.35 : 0, flapHz: 1.2 });
      else if (after < 0.7) Object.assign(T, { lean: -0.35, crouch: 0.15, stance: 1, aLx: -0.7, aRx: -0.7, aLz: 0.6, aRz: 0.6, aLe: -1.7, aRe: -1.7, headUp: 0.5, jaw: 1, glow: 1, wing: 1.05 });
      break;
    case 'chain':
      // Kettenblitz: Hand zum Himmel, Blitze sammeln – dann auf die Ziele zeigen
      if (after < 0) Object.assign(T, { lean: -0.2, twist: -0.25, [ea + 'x']: -2.8, [ea + 'e']: -0.3, [ea + 'z']: 0.2, [oa + 'z']: 0.9, [oa + 'x']: -0.4, headUp: 0.6, jaw: 0.4, glow: 0.4 + k, look: 0.2, wing: 0.9 });
      else if (after < 0.7) Object.assign(T, { lean: 0.3, twist: 0.25, crouch: 0.25, stance: 1, [ea + 'x']: -1.55, [ea + 'e']: -0.05, [ea + 'z']: 0.05, [oa + 'z']: 0.7, headUp: 0, jaw: 0.9, glow: 1.2, look: 0 });
      break;
    case 'volley':
      // Geschossring: Arme aufreißen, Geschosse fliegen ringsum
      if (u < 0.75) Object.assign(T, { crouch: 0.1, lean: -0.3, aLx: -0.7, aRx: -0.7, aLz: 1.35, aRz: 1.35, aLe: -0.1, aRe: -0.1, headUp: 0.6, jaw: 1, glow: 1.2, stance: 1, wing: 1.05, flapAmp: fly ? 0.4 : 0, flapHz: 2 });
      break;
    case 'line':
      // smash: Waffe hoch über den Kopf und in Zielrichtung in den Boden – die Welle läuft die Linie entlang
      if (def.lineStyle === 'smash') {
        if (after < 0) Object.assign(T, { twist: -0.3, lean: -0.3, aRx: -2.8, aRe: -0.4, aRz: -0.1, aLx: -2.2, aLz: 0.1, headUp: 0.5, jaw: 0.5, glow: k, look: 0, stance: 1 });
        else if (after < 0.95) Object.assign(T, { twist: 0.2, lean: 0.85, crouch: 0.75, aRx: -0.55, aRe: -0.05, aLx: -0.6, aLz: 0.4, headUp: -0.1, jaw: 0.9, glow: 1, look: 0, stance: 1 });
      } else if (def.emit === 'mouth') {
        if (after < 0) Object.assign(T, { lean: -0.3, headUp: 0.8, jaw: 0.3 + 0.4 * k, aLz: 0.6, aRz: 0.6, aLe: -1.2, aRe: -1.2, glow: 0.8 * k, look: 0, wing: 0.8 });
        else if (after < 0.95) Object.assign(T, { lean: 0.35, headUp: -0.25, jaw: 1, aLz: 0.8, aRz: 0.8, aLx: 0.2, aRx: 0.2, crouch: 0.25, glow: 1, look: 0, wing: 1 });
      } else if (after < 0) Object.assign(T, { twist: -0.35, lean: -0.15, ['a' + emitArm + 'x']: -1.0, ['a' + emitArm + 'e']: -1.5, ['a' + emitArm + 'z']: 0.5, headUp: 0.2, jaw: 0.3, glow: 0.9 * k, look: 0, crouch: 0.2 });
      else if (after < 0.95) Object.assign(T, { twist: 0.3, lean: 0.25, ['a' + emitArm + 'x']: -1.55, ['a' + emitArm + 'e']: -0.05, ['a' + emitArm + 'z']: 0.05, jaw: 0.8, glow: 1, look: 0, crouch: 0.3, stance: 1 });
      break;
    case 'meteor':
      if (after < 0.4) Object.assign(T, { lean: -0.35, headUp: 1.1, jaw: 1, aLx: -2.8, aRx: -2.8, aLz: 0.35, aRz: 0.35, aLe: -0.2, aRe: -0.2, glow: 1, look: 0, wing: 1, flapAmp: fly ? 0.5 : 0, flapHz: 1.4, hover: fly ? 1.2 : 0 });
      break;
    case 'nova':
      if (after < 0) Object.assign(T, { crouch: 0.6, lean: 0.3, aLx: -1.1, aRx: -1.1, aLz: -0.55, aRz: -0.55, aLe: -1.4, aRe: -1.4, headUp: -0.2, jaw: 0.3, glow: 1.2 * k, look: 0.3, wing: 0.2, hover: fly ? 2.2 * Math.min(1, u / 0.8) : 0, flapAmp: fly ? 0.7 : 0, flapHz: 1.5 });
      else if (after < 0.6) Object.assign(T, { crouch: 0.1, lean: -0.35, aLx: -0.7, aRx: -0.7, aLz: 1.35, aRz: 1.35, aLe: -0.1, aRe: -0.1, headUp: 0.7, jaw: 1, glow: 1.4, stance: 1, wing: 1.05, hover: 0 });
      break;
    case 'slam':
      if (after < 0) Object.assign(T, { lean: -0.3, aLx: -2.75, aRx: -2.75, aLz: -0.2, aRz: -0.2, aLe: -0.4, aRe: -0.4, headUp: 0.6, jaw: 0.7, look: 0.3, stance: 1, wing: 0.9, hover: fly ? 1.4 * Math.min(1, u / 0.6) : 0, flapAmp: fly ? 0.45 : 0, flapHz: 1.6 });
      else if (after < 0.7) Object.assign(T, { lean: 0.85, crouch: 0.85, aLx: -0.5, aRx: -0.5, aLz: 0.1, aRz: 0.1, aLe: 0, aRe: 0, headUp: -0.2, jaw: 0.9, stance: 1, wing: 1, hover: 0 });
      break;
    case 'buster':
      if (after < 0) Object.assign(T, { twist: -0.55, lean: -0.25, aRx: -2.7, aRe: -0.5, aRz: -0.3, aLx: -0.9, aLz: 0.6, headUp: 0.4, jaw: 0.6, glow: 0.6 * k, stance: 1 });
      else if (after < 0.6) Object.assign(T, { twist: 0.45, lean: 0.6, crouch: 0.4, aRx: -0.15, aRe: -0.05, aRz: 0.1, aLx: 0.3, headUp: -0.1, jaw: 0.9, stance: 1 });
      break;
    case 'leap':
      if (after < 0) Object.assign(T, { crouch: 0.9, lean: 0.35, aLx: 0.55, aRx: 0.55, aLz: 0.3, aRz: 0.3, headUp: 0.3, jaw: 0.4, look: 0.5, wing: 0.9 });
      else if (after < 0.3) Object.assign(T, { crouch: 0, lean: -0.2, aLx: -2.6, aRx: -2.6, aLe: -0.4, aRe: -0.4, headUp: 0.3, jaw: 0.9, wing: 1, flapAmp: fly ? 0.8 : 0, flapHz: 2 });
      else if (after < 0.9) Object.assign(T, { crouch: 0.85, lean: 0.7, aLx: -0.4, aRx: -0.4, aLe: 0, aRe: 0, headUp: -0.2, jaw: 0.7, stance: 1 });
      break;
    case 'charge':
      if (after < 0.5) Object.assign(T, { lean: 0.65, crouch: 0.35, aLx: 0.6, aRx: 0.5, aLz: 0.4, aRz: 0.4, aLe: -0.5, aRe: -0.5, headUp: -0.1, jaw: 0.7, look: 0, wing: 0 });
      break;
    case 'doom':
      if (after < 0) Object.assign(T, { lean: -0.25, aRx: -3.0, aRe: -0.1, aRz: 0.15, aLx: -2.6, aLz: 0.6, aLe: -0.6, headUp: 0.9, jaw: 0.5 + 0.5 * k, glow: 0.4 + 1.2 * k, look: 0, wing: 1, hover: (fly ? 4.2 : def.float ? 2.2 : 0) * bsSmooth3(u / 1.4), flapAmp: fly ? 0.9 : 0, flapHz: 1.05 });
      else if (after < 1.1) Object.assign(T, { lean: 0.85, crouch: 0.9, aLx: -0.4, aRx: -0.4, aLe: 0, aRe: 0, aLz: 0.3, aRz: 0.3, headUp: 0.6, jaw: 1, glow: 1.4, stance: 1, wing: 1.05, hover: 0 });
      break;
    default:
      break;
  }
}

// --- Gang (seit 15.96, alle Bauarten) ---------------------------------------------------------------------------
// Vorher lief die Schrittphase mit fester Zeit (gleich viele Schritte je Sekunde, egal wie schnell, wie groß oder wie
// klein): Füße und Pfoten rutschten über den Boden – beim Weltendrachen fast die ganze Zeit, beim verkleinerten Haustier
// (Mini-Ignar) glitt der ganze Drache mit kaum bewegten Beinen neben der Figur her. Jetzt kommt die Phase aus dem Weg:
// je Schrittzyklus genau eine Schrittlänge (Anteil der Beinlänge, mit dem Tempo länger), die Schrittzahl folgt daraus.
// Große Bosse schreiten langsam und weit aus, kleine trippeln schneller. Tempo aus dem Weg je Bild (geglättet,
// Sprünge zählen nicht). In S: cyc (Zyklen), spd (Tempo, Welt/s), gw (Gewicht des Gehens 0…1), gRun (0 Schritt …
// 1 Rennen), gDuty (Anteil am Boden), gE (Schritt im Modell, Anteil der Beinlänge), gLift (Fußhöhe im Schwung).
// leg: Beinlänge im Modell; o: { walk: [Schritt Gehen min, max, je vr], run: [...], duty: [Gehen, Rennen], runAt,
// maxHz, emax (größter Schritt, Anteil der Beinlänge) }
// px, pz: sichtbarer Ort (bsOrt3). Seit 16.77 dazu: S.gv (Anteil des Gehens an den Schritten), S.gDr (Drehung je Standphase) –
// auf der Stelle drehend setzt er kleine Schritte, statt mit stehenden Beinen herumzuschwenken –, und beim Anhalten läuft der
// angefangene Schritt aus, statt dass die Füße zur Grundstellung gleiten
function bsGait3(a, e, c, S, leg, o, px, pz) {
  const wsc = a.bsScale || a.model.scale || 1;
  const L = leg * wsc, dt = c.dt;
  let v = 0, d = 0;
  if (!c.corpse && S.gx != null && dt > 0) {
    d = hyp(px - S.gx, pz - S.gz);
    if (d < L * 2.5) v = d / dt;
    else d = 0;
  }
  if (!c.corpse) {
    S.gx = px;
    S.gz = pz;
  }
  if (dt > 0) S.spd += (v - S.spd) * (1 - Math.exp(-dt * 9));
  const go = !c.corpse && !c.frozen && S.spd > (c.moving ? 0.08 : 0.25) * L;
  // Drehen auf der Stelle: etwa ein Doppelschritt je o.dreh Bogenmaß
  const hv = c.corpse ? 0 : S.hv || 0, dr = Math.abs(hv), dreht = !go && dr > 0.3;
  const zg = go ? 1 : dreht ? Math.min(1, 0.45 + 0.5 * dr) : 0;
  S.gw += (zg - S.gw) * (1 - Math.exp(-dt * (go ? 7 : dreht ? 8 : 4.2)));
  S.gv += ((go ? 1 : 0) - S.gv) * (1 - Math.exp(-dt * (go ? 9 : 5)));
  const vr = S.spd / L;
  // Rennen ab dem Tempo runAt (Beinlängen je Sekunde), weich überblendet; Anstürme (dash) gleich als Rennen
  const run = Math.max(e.dash ? 1 : 0, bsSmooth3((vr - o.runAt) / 1.4));
  S.gRun += (run - S.gRun) * (1 - Math.exp(-dt * 6));
  const k = S.gRun;
  const W = o.walk, R = o.run;
  let stride = Math.max(W[0], Math.min(W[1], W[2] + W[3] * vr)) * (1 - k) + Math.max(R[0], Math.min(R[1], R[2] + R[3] * vr)) * k;
  const duty = o.duty[0] + (o.duty[1] - o.duty[0]) * k;
  // Schritt nicht weiter, als die Beine reichen (sonst mehr Schritte je Sekunde)
  if (duty * stride > o.emax) stride = o.emax / duty;
  // Phase genau um den Weg dieses Bilds (nicht Tempo × Zeit: Bild- und Spielzeit laufen nicht immer gleich), höchstens
  // maxHz Zyklen je Sekunde
  if (dt > 0) {
    const fd = Math.min(o.maxHz * 0.7, dr / (o.dreh || 0.9));
    let n;
    if (go) {
      n = Math.max(Math.min(d / (stride * L), o.maxHz * dt), fd * dt * (1 - S.gv));
      S.gFr += (n / dt - S.gFr) * (1 - Math.exp(-dt * 10));
    } else {
      S.gFr *= Math.exp(-dt * 3.6);
      n = S.gw > 0.02 ? (S.gFr + fd * Math.min(1, dr)) * dt : 0;
    }
    S.cyc += n;
    const f = go ? S.gFr : S.gFr + fd;
    const zd = f > 0.25 ? bwKlemm((hv * duty) / f, -0.6, 0.6) : 0;
    S.gDr += (zd - S.gDr) * (1 - Math.exp(-dt * 12));
  }
  S.gDuty = duty;
  S.gE = duty * stride * S.gv;
  S.gLift = (o.lift[0] + (o.lift[1] - o.lift[0]) * k) * (0.6 + 0.4 * S.gv);
  S.walk = S.cyc * Math.PI * 2;
  return vr;
}
// Zweibeiner: Doppelschritt 0,9–1,3 Beinlängen im Gehen, im Lauf bis 2,4 (Schwebephase); Schwebende kurz und ruhig
const BS_GAIT_B3 = { walk: [0.95, 1.3, 0.85, 0.22], run: [1.5, 2.4, 1.1, 0.2], duty: [0.62, 0.38], runAt: 2.8, maxHz: 2.6, emax: 0.8, lift: [0.1, 0.22] };
const BS_GAIT_F3 = { walk: [0.7, 0.9, 0.7, 0.1], run: [1.0, 1.4, 0.9, 0.1], duty: [0.6, 0.45], runAt: 3.5, maxHz: 2.2, emax: 0.55, lift: [0.05, 0.1] };
const BS_GAIT_Q3 = { walk: [0.9, 1.45, 0.75, 0.32], run: [1.6, 2.8, 1.2, 0.25], duty: [0.64, 0.38], runAt: 2.4, maxHz: 3.6, emax: 0.82, lift: [0.11, 0.2], dreh: 0.8 };
// Spinnen: Wechselgang zu je vier Beinen per IK (bsSpiderIK3, bosse3d-modelle3.js); Maße im Modell (Beinlänge 1)
const BS_GAIT_SPI3 = { walk: [1.4, 1.9, 1.2, 0.15], run: [1.9, 2.5, 1.6, 0.15], duty: [0.56, 0.46], runAt: 3.2, maxHz: 3.4, emax: 1.0, lift: [0.22, 0.32], dreh: 0.55 };

// Beine der Vierbeiner per IK (seit 15.96): Maße einmal je Modell (Gelenke in der Ebene y–z: Schulter/Hüfte,
// Ellbogen/Knie, Hand-/Sprunggelenk, Zehen; Längen, Ruhewinkel vom Lot aus, + nach vorn; Beugerichtung; x Abstand zur Mitte)
function bsQuadLegs3(m) {
  if (m.legs3) return m.legs3;
  const J = m.J;
  const ang = (p, q) => Math.atan2(q[2] - p[2], p[1] - q[1]);
  const len = (p, q) => Math.hypot(q[1] - p[1], q[2] - p[2]);
  // Reihenfolge vorn links, vorn rechts, hinten links, hinten rechts; Versatz im Schritt (hinten links, vorn links,
  // hinten rechts, vorn rechts) und im Galopp (erst die Hinterbeine, dann die Vorderbeine)
  m.legs3 = [[true, 1, 0.25, 0.5], [true, -1, 0.75, 0.6], [false, 1, 0, 0], [false, -1, 0.5, 0.1]].map(([front, sx, off, offR]) => {
    const Lg = front ? J.fl : J.bl;
    const par = front ? J.chest : J.body;
    const [p0, p1, p2] = Lg;
    const p3 = Lg[3] || [p2[0], 0.03, p2[2] + 0.2];
    const pu = ang(p0, p1), pd = ang(p0, p2);
    return { front, sx, off, offR, bones: bsLegQ3(front, sx), y0: p0[1] - par[1], z0: p0[2] - par[2], Lu: len(p0, p1), Ll: len(p1, p2), Lp: len(p2, p3), pu, pl: ang(p1, p2), pp: ang(p2, p3), bend: pu < pd ? -1 : 1, ty: p3[1], tz: p3[2], tx: sx * Math.abs(p3[0]), H: Math.max(0.2, p0[1] - p3[1]) };
  });
  return m.legs3;
}
// Je Bein: Zehen im Stand fest am Boden (gleiten im Modell genau so schnell nach hinten, wie der Leib vorankommt),
// am Ende rollt die Pfote über die Zehen ab; im Schwung hebt sie sich im Bogen, krümmt sich und setzt flach auf.
// Ziel ins System von Leib bzw. Brust (Versatz und Neigung dieses Bilds), dann Oberarm/-schenkel und Unterarm/
// -schenkel per Kosinussatz, die Pfote auf ihren Winkel. Seit 16.77 stehen die Pfoten auch ohne Gang fest (vorher nur im
// Gang): Atmet, duckt, dreht oder stemmt sich der Leib, beugen sich die Beine darunter, statt dass die Pfoten mitrutschen.
// gw: Stärke des Gangs; fest: je Bein, wie fest die Pfote am Boden steht (0: die Pose hält sie in der Luft); lie: Tod
function bsQuadIK3(a, S, gw, fest, lie = 0) {
  const m = a.model, B = a.bones, J = m.J, R = a.rest;
  const LG = bsQuadLegs3(m);
  const body = B[BQ3.body], chest = B[BQ3.chest];
  const bdx = body.position.x - R[BQ3.body].x, bdy = body.position.y - R[BQ3.body].y, bdz = body.position.z - R[BQ3.body].z;
  const cdy = chest.position.y - R[BQ3.chest].y, cdz = chest.position.z - R[BQ3.chest].z;
  const tb = body.rotation.x, tc = chest.rotation.x;
  const cb = Math.cos(tb), sb = Math.sin(tb), cc = Math.cos(tc), sc = Math.sin(tc);
  const hl = J.fl[0][1];
  const E = S.gE * hl * gw, lift = S.gLift * hl * gw, duty = S.gDuty, kr = S.gRun, gDr = S.gDr * gw, rl = 0.25 + 0.75 * S.gv;
  for (let i = 0; i < 4; i++) {
    const g = LG[i];
    const w = Math.max(fest[i], bwStufe(0, 0.35, lie));
    if (w <= 0.001) continue;
    let s = S.cyc + g.off + (g.offR - g.off) * kr;
    s -= Math.floor(s);
    const roll = (g.front ? 0.75 : 0.55) * gw * rl;
    // Weg je Standphase: geradeaus E, in der Drehung je Pfote ihr Bogen (seitlich gx)
    const Ez = E - g.tx * gDr, Ex = g.tz * gDr;
    let zt, yt, pa, gx = 0;
    if (s < duty) {
      const q = s / duty;
      zt = g.tz + Ez * (0.5 - q);
      gx = Ex * (0.5 - q);
      yt = g.ty;
      pa = g.pp - roll * bsSmooth3((q - 0.62) / 0.38);
    } else {
      const q = (s - duty) / (1 - duty), cq = -0.5 * Math.cos(Math.PI * q);
      zt = g.tz + Ez * cq;
      gx = Ex * cq;
      yt = g.ty + lift * Math.sin(Math.PI * Math.min(1, q * 1.12));
      pa = g.pp - roll * (1 - bsSmooth3(q * 1.7)) - (g.front ? 0.85 : 0.45) * gw * rl * Math.sin(Math.PI * q);
    }
    if (lie > 0.001) {
      // Tod (seit 15.96): liegend – Vorderpfoten flach vor der Brust, Hinterläufe angewinkelt, Mittelfuß am Boden. Seit
      // 16.77 gleiten die Pfoten vom Stand dorthin (vorher fuhren sie beim Einknicken in den Boden)
      const k = bsSmooth3(lie);
      zt += (g.tz + (g.front ? 0.5 : 0.12) * hl - zt) * k;
      yt += (g.ty - yt) * k;
      pa += (Math.PI / 2 - 0.08 - pa) * k;
      gx *= 1 - k;
    }
    // Leib und Brust drehen und verschieben sich über den stehenden Pfoten
    let seit = 0;
    if (lie < 0.999) {
      const psi = body.rotation.y + (g.front ? chest.rotation.y : 0), sp = Math.sin(psi), cp = Math.cos(psi);
      const x0 = g.tx + gx - bdx, z0 = zt;
      seit = (x0 * cp - z0 * sp - g.tx) * (1 - lie);
      zt += (x0 * sp + z0 * cp - zt) * (1 - lie);
    }
    // Hand-/Sprunggelenk aus Zehen und Pfote, dann ins System des Elternknochens
    let y = yt + g.Lp * Math.cos(pa) - (J.body[1] + bdy), z = zt - g.Lp * Math.sin(pa) - (J.body[2] + bdz);
    let ly = y * cb + z * sb, lz = -y * sb + z * cb;
    let th = tb;
    if (g.front) {
      y = ly - (J.chest[1] - J.body[1] + cdy);
      z = lz - (J.chest[2] - J.body[2] + cdz);
      ly = y * cc + z * sc;
      lz = -y * sc + z * cc;
      th += tc;
    }
    let ty = ly - g.y0, tz = lz - g.z0;
    const Lu = g.Lu, Ll = g.Ll;
    let D = Math.hypot(ty, tz);
    // kurz vor dem gestreckten Bein läuft das Knie weich aus, sonst schnappt es beim Beugen auf (seit 16.92)
    const Dm = (Lu + Ll) * 0.998, Dn = Math.abs(Lu - Ll) + 0.02, we = 0.04 * Dm;
    const Dz = D > Dm - we ? Dm - we * Math.exp((Dm - we - D) / we) : Math.max(D, Dn);
    if (Dz !== D) {
      const f = Dz / Math.max(1e-6, D);
      ty *= f;
      tz *= f;
      D = Dz;
    }
    const pd = Math.atan2(tz, -ty);
    const pu = pd + g.bend * Math.acos(Math.max(-1, Math.min(1, (Lu * Lu + D * D - Ll * Ll) / (2 * Lu * D))));
    const pl = Math.atan2(tz - Lu * Math.sin(pu), -Lu * Math.cos(pu) - ty);
    const au = g.pu - pu, al = g.pl - au - pl, ap = g.pp - au - al - (pa + th);
    const [ub, lb, pb] = g.bones;
    B[ub].rotation.x += (au - B[ub].rotation.x) * w;
    B[lb].rotation.x += (al - B[lb].rotation.x) * w;
    B[pb].rotation.x += (ap - B[pb].rotation.x) * w;
    B[ub].rotation.z += (bwKlemm(seit / g.H, -0.55, 0.55) - body.rotation.z) * w * (1 - lie);
  }
}

// --- Vierbeiner: Animation ----------------------------------------------------------------------------------
// Posenwerte wie bei Aelvyr (ohne Flügel): rear (Aufbäumen), crouch, neckUp, neckFwd, jaw, twist, curl (Schwanz),
// legsUp (Vorderbeine heben), clawUp (Tatze links hoch), clawS (Tatze zur Seite, + nach außen), sink, splay, droop, glow,
// hover, look, ears (anlegen), vor (Leib nach vorn über die stehenden Pfoten, Anteil der Beinhöhe), gew (Gewicht zur Seite),
// kopfG (Kopf drehen), kopfZ (Kopf neigen)
const BS_QUAD_DEF3 = { rear: 0, hover: 0, neckUp: 0, neckFwd: 0, jaw: 0.05, crouch: 0, glow: 0, twist: 0, curl: 0, legsUp: 0, clawUp: 0, clawS: 0, look: 1, sink: 0, splay: 0, droop: 0, ears: 0, roll: 0, wing: 0.1, flapAmp: 0, flapHz: 0.6, tuck: 0, lie: 0, vor: 0, gew: 0, kopfG: 0, kopfZ: 0 };
const BS_QUAD_RATE3 = { hover: 3.2, rear: 6, neckUp: 5, neckFwd: 9, jaw: 10, crouch: 7, glow: 3, twist: 6, curl: 6, legsUp: 7, clawUp: 9, clawS: 10, sink: 2, splay: 3, droop: 3, ears: 6, roll: 2.5, wing: 4, flapAmp: 3, flapHz: 3, tuck: 4, lie: 2.6, look: 6, vor: 7.5, gew: 1.6, kopfG: 7, kopfZ: 5 };
const BS_QUAD_F3 = bsTafel3(BS_QUAD_RATE3);
// Nahkampf: bite (Biss: ducken, vorschnellen, zuschnappen, Kopf reißen), claw (Prankenhieb von außen nach innen), maul
// (aufbäumen und mit beiden Pranken niederfallen), tail (Hinterleib herum, Schwanz peitscht nach)
const BS_QUAD_HIEB3 = {
  bite: {
    A: { neckUp: 0.42, neckFwd: -0.5, jaw: 0.95, crouch: 0.32, vor: -0.16, ears: 1 },
    B: { neckUp: -0.12, neckFwd: 1.0, jaw: 0.12, crouch: 0.12, vor: 0.34, ears: 1 },
    C: { neckFwd: 0.55, neckUp: 0.05, vor: 0.16, kopfZ: 0.4 }
  },
  claw: {
    A: { rear: 0.34, clawUp: 1, clawS: 0.6, jaw: 0.5, twist: 0.26, neckUp: 0.35, vor: -0.1, gew: -0.6, ears: 0.8 },
    B: { rear: 0.1, clawUp: 0.5, clawS: -0.1, jaw: 0.9, twist: -0.12, neckUp: 0, neckFwd: 0.4, vor: 0.2, crouch: 0.15, gew: 0.2 },
    C: { rear: 0, clawUp: 0.12, clawS: -0.75, twist: -0.3, neckFwd: 0.3, crouch: 0.25 }
  },
  maul: {
    A: { rear: 0.85, legsUp: 1, neckUp: 0.6, jaw: 0.9, vor: -0.12, ears: 0.6 },
    B: { rear: -0.04, legsUp: 0, neckUp: -0.3, neckFwd: 0.5, jaw: 0.6, crouch: 0.5, vor: 0.24, ears: 1 },
    C: { jaw: 0.15, neckFwd: 0.35, crouch: 0.4 }
  },
  tail: {
    A: { twist: 0.4, curl: 0.8, neckUp: 0.15, crouch: 0.2, gew: 0.5 },
    B: { twist: -0.1, curl: -0.7, jaw: 0.5, crouch: 0.25 },
    C: { twist: -0.42, curl: -1.3, jaw: 0.4 }
  }
};
// Ruhe ohne Gegner: Gewicht verlagern, umsehen, schnuppern, sich schütteln, wittern (nie im selben Takt)
const BS_QUAD_GESTEN3 = [
  [2.4, (T, k) => { T.neckUp += 0.65 * k; T.jaw += 0.28 * k; T.look *= 1 - k; T.wing += 0.1 * k; }],
  [3.0, (T, k, u) => { T.neckUp -= 0.75 * k; T.neckFwd += 0.35 * k; T.kopfG += 0.22 * Math.sin(u * 14) * k; T.look *= 1 - k; }],
  [1.5, (T, k, u) => { T.kopfZ += 0.45 * Math.sin(u * 26) * k; T.gew += 0.6 * Math.sin(u * 26 - 1) * k; T.ears += 0.5 * k; }],
  [2.6, (T, k, u, s) => { T.kopfG += 0.7 * s * k; T.neckUp += 0.25 * k; T.twist += 0.08 * s * k; T.curl -= 0.35 * s * k; }],
  [2.2, (T, k) => { T.crouch += 0.55 * k; T.vor -= 0.16 * k; T.neckUp -= 0.1 * k; T.jaw += 0.55 * k; T.curl += 0.2 * k; }]
];
function bsQuadRuhe3(T, c, S, gesten = BS_QUAD_GESTEN3) {
  const t = c.zt;
  T.gew += bwKlemm(1.2 * bwWehen(t * 0.4, 3), -1, 1);
  T.neckUp += 0.08 * bwWehen(t * 0.55, 7);
  T.curl += 0.12 * bwWehen(t * 0.5, 11);
  if (S.geste == null) {
    if (!S.gestAb) S.gestAb = c.now + 1.5 + Math.random() * 5;
    if (c.now > S.gestAb) S.geste = { g: gesten[Math.floor(Math.random() * gesten.length)], t0: c.now, s: Math.random() < 0.5 ? -1 : 1 };
  }
  if (S.geste) {
    const u = (c.now - S.geste.t0) / S.geste.g[0];
    if (u >= 1 || u < 0) { S.geste = null; S.gestAb = c.now + 2.5 + Math.random() * 6; }
    else S.geste.g[1](T, bwStufe(0, 0.25, u) * (1 - bwStufe(0.7, 1, u)), u, S.geste.s);
  }
}
const _bsFest3 = [1, 1, 1, 1];
function bsQuadAnim3(a, e, dt, corpse) {
  const def = a.model.def3 || BOSS3[a.model.boss3];
  const c = bsPrelude3(a, e, dt, corpse, def, BS_QUAD_DEF3);
  const { S, now, zt, atem } = c;
  const B = a.bones;
  const P = S.P, T = S.T;
  const J = a.model.J;
  if (corpse) {
    const u = now - e.start;
    // seit 15.96 (nicht die Spinnen: die fallen weiter auf den Rücken): aufbäumen, die Beine knicken ein (vorn zuerst),
    // der Leib sinkt auf den Bauch, Hals und Kopf legen sich auf den Boden, der Schwanz liegt. Vorher rollte der Leib um
    // seine Mitte zur Seite: die untere Hälfte fuhr in den Boden, die Beine der oberen Seite standen steif in die Luft.
    if (def.spider) {
      // seit 16.83: wohin der Leib fällt, rechnet spnPost3 (mobs3d-spinnen.js) aus der Zeit
      if (u < def.tod.at) Object.assign(T, { rear: 0.4, legsUp: 0.5, neckUp: 1.0, jaw: 1, glow: 0.6, ears: 1 });
      else Object.assign(T, { jaw: 0.35, glow: -0.6, look: 0, droop: 1 });
    } else if (u < 0.6) Object.assign(T, { rear: 0.45, neckUp: 1.1, jaw: 1, glow: 0.8, ears: 1 });
    else if (u < 1.2) Object.assign(T, { rear: -0.15, crouch: 0.5, neckUp: -0.35, jaw: 0.7, glow: 0.3, ears: 1, look: 0, lie: 0.3, droop: 0.2 });
    else Object.assign(T, { neckUp: -0.5, jaw: 0.3, glow: -1, look: 0, lie: 1, droop: 0.75, ears: 0.6, curl: 0.45 });
  } else if (c.cast) {
    const u = now - c.cast.t0;
    bsKraft3(c, u);
    bsQuadCast3(e, c.cast, u, T, def);
    T.crouch += 0.3 * c.ansatz;
    T.neckUp -= 0.3 * c.ansatz;
  } else if (c.stagger) Object.assign(T, { crouch: 0.6, neckUp: -0.7, jaw: 0.4, splay: 0.3, droop: 0.4, look: 0.2, ears: 1, gew: 0.9 * Math.sin(now * 2.2), kopfZ: 0.25 * Math.sin(now * 1.7) });
  else if (c.shield) Object.assign(T, { rear: 0.2, neckUp: 1.0, jaw: 0.6, glow: 0.9, crouch: 0.3, look: 0.2 });
  else if (c.roar < 1.95) {
    // Brüllen: Luft holen (ducken, Hals zurück), dann Hals hoch und Maul auf, bebend, langsam ausklingend
    const r = c.roar;
    if (r < 0.36) Object.assign(T, { crouch: 0.45, neckUp: 0.1, neckFwd: -0.5, jaw: 0.1, glow: 0.3, ears: 0.8, look: 0.4, vor: -0.1 });
    else {
      const k = 1 - bwStufe(1.45, 1.95, r);
      Object.assign(T, def.howl ? { rear: 0.2 * k, neckUp: 1.4 * k, jaw: r < 1.55 ? 1 : 0.2, glow: 0.6 * k, look: 0, crouch: 0.15 } : { rear: 0.55 * k, legsUp: 0.4 * k, neckUp: 0.9 * k, jaw: r < 1.55 ? 1 : 0.2, glow: 0.6 * k, look: 0.2 });
      T.kopfG = 0.14 * Math.sin(r * 6) * k;
      T.neckUp += 0.12 * Math.sin(r * 8.5) * k;
      c.beben = 0.9 * k * bwStufe(0.36, 0.55, r);
    }
  } else if (c.moving) Object.assign(T, { neckUp: -0.15, jaw: 0.12, ears: 0.5 });
  else if (c.foe) {
    // lauern: geduckt, Kopf tief und in Bewegung, Gewicht wandert
    const w1 = bwWehen(zt * 1.4, 1), w2 = bwWehen(zt * 1.05, 4), w3 = bwWehen(zt * 0.85, 9);
    Object.assign(T, { crouch: 0.32 + 0.1 * w1, neckUp: -0.2 + 0.14 * w2, neckFwd: 0.2 + 0.16 * w3, jaw: 0.28 + 0.14 * Math.max(0, w2), ears: 1, gew: 0.8 * w3, vor: 0.05 * w1, curl: 0.35 * w3, kopfZ: 0.08 * w2 });
  } else bsQuadRuhe3(T, c, S, def.gesten);
  if (c.wind > 0 || c.hit > 0) {
    bsHieb3(T, (def.hieb || BS_QUAD_HIEB3)[S.kind], c, S);
    const k = Math.max(c.wind, c.hit) * S.va;
    T.twist += 0.06 * k;
    T.kopfZ += 0.12 * k;
  }
  bsFolge3(S, T, BS_QUAD_F3, c);
  bsLook3(a, e, c, P.look);
  // seit 15.96: Gangphase aus dem Weg (bsGait3), Beine per IK (bsQuadIK3); Spinnen behalten ihren Wechselgang
  const hl = J.fl[0][1];
  const rueck = bsRueck3(a, e, c, (J.head[2] + 0.4 * (def.spider ? 1 : hl)) * a.model.scale);
  const ort = bsOrt3(a, e, c), px = ort.x.x - Math.sin(a.heading) * rueck, pz = ort.z.x - Math.cos(a.heading) * rueck;
  const vr = bsGait3(a, e, c, S, def.spider ? def.beinL || 1 : hl, def.spider ? BS_GAIT_SPI3 : BS_GAIT_Q3, px, pz);
  // seit 16.84: Skorpione und Krabben haben kürzere Beine als Spinnen (def.beinL): Schritt in Modelleinheiten
  if (def.beinL) { S.gE *= def.beinL; S.gLift *= def.beinL; }
  bsTraeg3(S, c);
  const gw = S.gw * (1 - P.tuck), kr = S.gRun, cyc = S.cyc * Math.PI * 2, gg = gw * (0.2 + 0.8 * S.gv), steh = 1 - gw;
  const lehn = S.lehn.x, hvW = S.hvW.x, hv = S.hv || 0;
  const bz = (f, s) => c.beben * Math.sin(c.t * f + s);
  const kurve = bwKlemm(hv * vr * 0.02, -0.14, 0.14);
  const body = B[BQ3.body];
  body.position.y += 0.025 * atem - 0.2 * P.crouch + 0.18 * P.rear - 0.3 * P.sink;
  body.position.z += hl * P.vor;
  body.rotation.x = -0.75 * P.rear + 0.4 * lehn;
  body.rotation.y = P.twist;
  body.rotation.z = 0.15 * P.splay + 1.2 * bsSmooth3(P.roll);
  body.position.x += 0.35 * bsSmooth3(P.roll);
  // Tod (seit 15.96): auf den Bauch sinken (bis etwa auf Ellbogenhöhe), ein wenig zur Seite geneigt
  const lie = def.spider ? 0 : P.lie;
  if (lie > 0.001) {
    body.position.y -= lie * (J.body[1] - 0.9 * J.fl[1][1]);
    body.rotation.x += 0.04 * lie;
    body.rotation.z += (e.flip ? -1 : 1) * 0.1 * lie;
  }
  if (def.spider) {
    // zweimal je Zyklus (jede Vierergruppe trägt einmal) etwas höher
    body.position.y += gg * (0.025 + 0.02 * kr) * Math.cos(cyc * 2);
    body.position.x += 0.05 * P.gew * steh;
  } else {
    // Stand: das Gewicht wandert von Seite zu Seite. Im Schritt etwas tiefer, sanftes Auf und Ab, Wiegen von Seite zu
    // Seite; im Galopp schaukelt der Leib, der Rücken streckt und krümmt sich
    body.position.x += hl * (0.06 * P.gew * steh + gg * 0.03 * (1 - kr) * Math.sin(cyc));
    body.position.y += gg * hl * (-0.045 - 0.025 * kr + 0.012 * (1 - kr) * Math.cos(cyc * 2) + 0.05 * kr * Math.sin(cyc - 0.6));
    body.rotation.x += gg * kr * 0.07 * Math.sin(cyc + 0.9);
    body.rotation.z += gg * 0.028 * (1 - 0.5 * kr) * Math.sin(cyc) - kurve + 0.035 * P.gew * steh;
  }
  const chest = B[BQ3.chest];
  chest.scale.set(1 + 0.03 * atem, 1 + 0.026 * atem, 1);
  chest.rotation.x = -0.12 * P.rear - gg * kr * 0.08 * Math.sin(cyc + 1.5) + bz(41, 0) * 0.01;
  // der Rücken biegt sich in die Kurve: die Brust geht voran, die Hinterhand kommt nach
  chest.rotation.y = bwKlemm(hv * 0.09, -0.2, 0.2) + gg * 0.03 * (1 - kr) * Math.sin(cyc + 0.6);
  const up = P.neckUp, fwd = P.neckFwd;
  const nk = B[BQ3.neck], hd = B[BQ3.head];
  nk.rotation.x = -0.4 * up + 0.3 * fwd + 0.025 * atem + 0.3 * S.lookX + 0.25 * P.rear - 0.5 * lehn;
  nk.rotation.y = 0.45 * S.lookY + 0.4 * P.droop + 0.5 * P.kopfG;
  nk.rotation.z = 0.3 * P.kopfZ + kurve * 0.5;
  hd.rotation.x = -0.35 * up - 0.15 * fwd + 0.25 * S.lookX + 0.2 * P.rear - 0.3 * lehn + bz(47, 1) * 0.02;
  hd.rotation.y = 0.45 * S.lookY + 0.5 * P.kopfG + bwWehen(zt * 0.8, 21) * 0.04;
  hd.rotation.z = 0.3 * P.droop + 0.7 * P.kopfZ + kurve * 0.5 + bz(53, 2) * 0.015;
  B[BQ3.jaw].rotation.x = (def.jawOpen || 0.6) * P.jaw + 0.02 * (1 + atem) + bz(45, 0.5) * 0.025 * P.jaw;
  // Ohren: jedes zuckt für sich
  for (const [eb, sx] of [[BQ3.earL, 1], [BQ3.earR, -1]]) {
    const zuck = Math.pow(Math.max(0, Math.sin(zt * 0.83 + sx * 1.9)), 24) * Math.sin(zt * 23);
    B[eb].rotation.x = -0.7 * P.ears + bwWehen(zt * 1.6, sx * 5) * 0.08 + 0.3 * zuck;
    B[eb].rotation.z = sx * 0.3 * P.ears + 0.15 * zuck;
  }
  // Tod: Hals sinkt nach vorn unten, der Kopf legt sich flach auf den Boden
  if (lie > 0.001) {
    nk.rotation.x += lie * 0.5;
    hd.rotation.x -= lie * 0.12;
  }
  // Gang: Kopf hält still (nickt gegen das Wiegen des Leibs), nickt leicht im Schritt
  if (gg > 0.001 && !def.spider) {
    nk.rotation.x -= gg * kr * 0.05 * Math.sin(cyc + 0.9);
    hd.rotation.x += gg * (0.025 + 0.04 * kr) * Math.sin(cyc * 2 + 0.5);
  }
  // Schwanz: im Stand ruhig, im Gang pendelt er im Takt der Schritte (jedes Glied später, zur Spitze weiter) und hebt
  // sich etwas vom Boden; im Galopp gestreckt. Beim Drehen bleibt er zurück und schwingt nach (S.sw)
  const amp = 0.13 * (1 - gg);
  for (let i = 0; i < 3; i++) {
    const tb = B[BQ3.t1 + i];
    tb.rotation.y = (0.7 * Math.sin(zt * 1.2 - i * 0.9) + 0.5 * bwWehen(zt * 0.9 - i * 0.4, 31)) * amp * (0.7 + i * 0.3) + gg * (0.07 + 0.05 * i) * (1 - 0.45 * kr) * Math.sin(cyc - 0.9 * (i + 1)) + P.curl * (0.35 + i * 0.15) - S.sw[i].x * (0.13 + 0.04 * i) * (1 - lie);
    tb.rotation.x = (def.tailUp || 0) * (i === 0 ? 1 : 0) - gg * (0.1 + 0.08 * kr) * (i === 0 ? 1 : 0) + gg * 0.035 * Math.sin(cyc * 2 - 1.2 - i * 0.8) + 0.15 * P.droop * i - 0.12 * P.tuck * (i === 0 ? 1 : -0.5) - lie * (i === 0 ? 0.22 + 0.15 * P.droop : 0.15 * P.droop * i - 0.04) - 0.4 * lehn;
  }
  // Beine: Pose (Aufbäumen, Ducken, Tod, im Flug angelegt), darüber stehen die Pfoten per IK am Boden, solange die Pose
  // sie nicht hebt (Vorderbeine beim Aufbäumen, die linke Pranke beim Hieb)
  const legs = [[true, 1], [true, -1], [false, 1], [false, -1]];
  const vorn = def.spider ? 0 : (1 - Math.min(1, P.legsUp * 1.3 + Math.max(0, P.rear) * 1.5)) * (1 - P.tuck), hint = def.spider ? 0 : 1 - P.tuck;
  _bsFest3[0] = Math.max(0, vorn * (1 - Math.min(1, P.clawUp * 1.6 + Math.abs(P.clawS))));
  _bsFest3[1] = Math.max(0, vorn);
  _bsFest3[2] = _bsFest3[3] = Math.max(0, hint);
  for (const [front, sx] of legs) {
    const [ub, lb, pb] = bsLegQ3(front, sx);
    const U = B[ub], L = B[lb], Pw = B[pb];
    if (front) {
      U.rotation.x += -1.15 * P.legsUp + 0.35 * P.crouch + 0.6 * P.rear + 0.85 * P.tuck;
      L.rotation.x += 0.9 * P.legsUp + 0.5 * P.crouch - 1.45 * P.tuck;
      Pw.rotation.x += -0.4 * P.crouch + 0.5 * P.tuck;
    } else {
      U.rotation.x += 0.7 * P.rear - 0.45 * P.crouch + 1.0 * P.tuck;
      L.rotation.x += -0.7 * P.crouch - 0.2 * P.rear + 0.5 * P.tuck;
      Pw.rotation.x += 0.6 * P.crouch + 0.6 * P.tuck;
    }
    U.rotation.z = sx * 0.5 * P.splay;
  }
  if (!def.spider) bsQuadIK3(a, S, gw, _bsFest3, lie);
  if (P.clawUp > 0.01 || Math.abs(P.clawS) > 0.01) {
    B[BQ3.upFL].rotation.x += -1.25 * P.clawUp;
    B[BQ3.upFL].rotation.z += 0.25 * P.clawUp + 0.7 * P.clawS;
    B[BQ3.loFL].rotation.x -= 0.35 * P.clawUp;
    B[BQ3.pwFL].rotation.x += 0.45 * P.clawUp;
  }
  if (def.anim) def.anim(P, c, e, 'post', B, a);
  if (c.sl && c.sl.treffer && S.kind === 'maul') bwStaub3(px + Math.sin(a.heading) * 0.35 * S.H, pz + Math.cos(a.heading) * 0.35 * S.H, 0.11 * S.H, 5, 1.3);
  bsWucht3(c, px, pz);
  let hover = P.hover;
  if (c.cast && c.cast.kind === 'leap') {
    const k = (now - c.cast.t0 - c.cast.d) / 0.3;
    if (k > 0 && k < 1) hover += Math.sin(Math.PI * k) * 2.6;
  }
  bsPlace3(a, e, c, def, Math.max(0, hover), P.glow, px, pz);
  return S;
}
function bsQuadCast3(e, c, u, T, def) {
  const d = c.d, after = bsAb3(c, u), k = Math.min(1, u / d);
  if (def.cast && def.cast(e, c, u, T) === true) return;
  switch (BS_KMAP3[c.kind] || c.kind) {
    case 'pull':
      if (after < 0) Object.assign(T, { rear: 0.35, neckUp: 0.9, neckFwd: -0.3, jaw: 1, glow: k, crouch: 0.2, look: 0.3 });
      else if (after < 0.7) Object.assign(T, { rear: -0.05, crouch: 0.45, neckUp: -0.3, neckFwd: 0.7, jaw: 0.9, glow: 1 });
      break;
    case 'chain':
      if (after < 0) Object.assign(T, { rear: 0.3, neckUp: 1.1, jaw: 0.6, glow: 0.4 + k, look: 0.2 });
      else if (after < 0.7) Object.assign(T, { rear: 0.05, neckUp: -0.15, neckFwd: 0.7, jaw: 1, glow: 1.2, crouch: 0.3 });
      break;
    case 'volley':
      if (u < 0.75) Object.assign(T, { rear: 0.4, legsUp: 0.3, neckUp: 1.0, jaw: 1, glow: 1.2 });
      break;
    case 'line':
      if (after < 0) Object.assign(T, { rear: 0.25, neckUp: 0.8, neckFwd: -0.3, jaw: 0.3 + 0.4 * k, glow: 0.9 * k, look: 0, crouch: 0.2 });
      else if (after < 0.95) Object.assign(T, { rear: 0.05, neckUp: -0.25, neckFwd: 0.8, jaw: 1, glow: 1, look: 0, crouch: 0.35 });
      break;
    case 'meteor':
      if (after < 0.4) Object.assign(T, def.howl ? { rear: 0.25, neckUp: 1.45, jaw: 1, glow: 1, look: 0, crouch: 0.2 } : { rear: 0.95, legsUp: 0.8, neckUp: 1.1, jaw: 1, glow: 1, look: 0 });
      break;
    case 'nova':
      if (after < 0) Object.assign(T, { rear: 0.85 * Math.min(1, u / 0.7), legsUp: 0.9, neckUp: 0.8, jaw: 0.6, glow: 1.2 * k, look: 0 });
      else if (after < 0.6) Object.assign(T, { rear: -0.1, legsUp: 0, crouch: 0.85, neckUp: 0.3, jaw: 1, glow: 1.4 });
      break;
    case 'slam':
      if (after < 0) Object.assign(T, { rear: 1, legsUp: 1, neckUp: 0.9, jaw: 0.7, look: 0.3 });
      else if (after < 0.7) Object.assign(T, { rear: -0.1, legsUp: 0, crouch: 0.8, neckUp: -0.4, neckFwd: 0.3, jaw: 0.9 });
      break;
    case 'buster':
      if (after < 0) Object.assign(T, { rear: 0.45, clawUp: 1, neckUp: 0.5, jaw: 0.6, glow: 0.5 * k });
      else if (after < 0.6) Object.assign(T, { rear: -0.05, clawUp: -0.25, crouch: 0.45, neckFwd: 0.6, jaw: 0.9 });
      break;
    case 'leap':
      if (after < 0) Object.assign(T, { crouch: 0.9, neckUp: -0.35, jaw: 0.4, look: 0.5, ears: 1 });
      else if (after < 0.3) Object.assign(T, { crouch: 0, legsUp: 0.7, neckUp: 0.2, neckFwd: 0.4, jaw: 1 });
      else if (after < 0.9) Object.assign(T, { crouch: 0.8, neckUp: -0.2, jaw: 0.7 });
      break;
    case 'charge':
      if (after < 0.5) Object.assign(T, { crouch: 0.45, neckUp: -0.7, neckFwd: 0.35, jaw: 0.7, look: 0, ears: 1 });
      break;
    case 'doom':
      if (after < 0) Object.assign(T, def.howl ? { rear: 0.3, neckUp: 1.45, jaw: 0.6 + 0.4 * k, glow: 0.4 + 1.2 * k, look: 0, crouch: 0.15 } : { rear: 0.9 * bsSmooth3(u / 1.2), legsUp: 0.9, neckUp: 1.1, jaw: 0.5 + 0.5 * k, glow: 0.4 + 1.2 * k, look: 0 });
      else if (after < 1.1) Object.assign(T, { rear: -0.05, crouch: 0.9, legsUp: 0, neckUp: 0.6, jaw: 1, glow: 1.4 });
      break;
    default:
      break;
  }
}

// --- Drache (seit 14.81): Vierbeiner mit langem Hals aus drei Gliedern und echten Flügeln -------------------------
// Angelegte Flügel (seit 15.96, einmal je Modell als Drehungen gerechnet): der Arm steht schräg nach oben hinten (das
// Handgelenk mit der Daumenkralle ragt über den Rücken), die Finger liegen geschlossen schräg nach hinten unten an der
// Flanke, Außenseite der Haut nach außen. Linker Flügel; der rechte gespiegelt (Quaternion x, −y, −z, w).
function bsBasis3(u, v) {
  const a = new THREE.Vector3(u[0], u[1], u[2]).normalize();
  const b = new THREE.Vector3(v[0], v[1], v[2]);
  b.addScaledVector(a, -b.dot(a)).normalize();
  return new THREE.Matrix4().makeBasis(a, b, new THREE.Vector3().crossVectors(a, b));
}
// Drehung, die u1 auf u2 bringt und v1 (quer dazu) möglichst auf v2
const bsFrameQ3 = (u1, v1, u2, v2) => new THREE.Quaternion().setFromRotationMatrix(bsBasis3(u2, v2).multiply(bsBasis3(u1, v1).transpose()));
const bsCross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// Allgemein (Drache, Fledermausflügel der Zweibeiner): Arm a0 (Ansatz → Handgelenk), Normale der inneren Haut nIn,
// Finger F (vom Handgelenk aus), Ziel FO { arm, armN, bun, bunN, close }
function bsFoldQ3(a0, nIn, F, FO) {
  const nFan = bsCross3(F[0], F[3]);
  // Arm angelegt: Oberseite der inneren Haut nach außen; Finger zum Bündel in Richtung von Finger 3 (Index 2)
  const qA = bsFrameQ3(a0, nIn, FO.arm, FO.armN);
  const qHW = bsFrameQ3(F[2], nFan, FO.bun, FO.bunN);
  const qH = qA.clone().invert().multiply(qHW);
  const d2 = new THREE.Vector3(...F[2]).normalize();
  const qF = F.map((f) => {
    const d = new THREE.Vector3(...f).normalize();
    const ax = new THREE.Vector3().crossVectors(d, d2);
    const l = ax.length();
    return l < 1e-5 ? new THREE.Quaternion() : new THREE.Quaternion().setFromAxisAngle(ax.divideScalar(l), Math.acos(Math.max(-1, Math.min(1, d.dot(d2)))) * FO.close);
  });
  const mir = (q) => new THREE.Quaternion(q.x, -q.y, -q.z, q.w);
  return { qA: [qA, mir(qA)], qH: [qH, mir(qH)], qF: [qF, qF.map(mir)] };
}
// Fledermausflügel der Zweibeiner angelegt (seit 15.96): der Arm steht steil nach oben (das Handgelenk mit der Kralle
// ragt über die Schulter), die geschlossenen Finger hängen hinter dem Rücken nach unten, Außenseite der Haut nach außen
const BS_BAT_FOLD3 = { arm: [0.15, 0.94, -0.3], armN: [1, 0.05, -0.3], bun: [0.12, -0.98, -0.12], bunN: [1, 0, -0.15], close: 0.92 };
function bsBatFold3(m) {
  if (m.fold3) return m.fold3;
  const Wg = m.J.wing, a0 = BS_BAT_W2, fl = m.J.flanke || [0.18, 1.18];
  m.fold3 = bsFoldQ3(a0, bsCross3(a0, [fl[0] - Wg[0], fl[1] - Wg[1], -0.02]), BS_BAT_F3, BS_BAT_FOLD3);
  return m.fold3;
}
// Flügelschlag (seit 15.96): kräftiger, schneller Abschlag (42 % des Zyklus), langsamer Aufschlag; Winkel des Arms
// (+ oben). Hand und Finger folgen jeweils etwas später (Welle nach außen), im Aufschlag schließt sich der Fächer halb.
function bsFlapA3(ph) {
  ph -= Math.floor(ph);
  if (ph < 0.42) return 0.8 - 1.25 * (0.5 - 0.5 * Math.cos((Math.PI * ph) / 0.42));
  return -0.45 + 1.25 * (0.5 - 0.5 * Math.cos((Math.PI * (ph - 0.42)) / 0.58));
}
const _bdQ = new THREE.Quaternion(), _bdQ2 = new THREE.Quaternion(), _bdQI = new THREE.Quaternion();
const _bdX = new THREE.Vector3(1, 0, 0), _bdY = new THREE.Vector3(0, 1, 0), _bdZ = new THREE.Vector3(0, 0, 1);

// --- Naga: Animation ----------------------------------------------------------------------------------------
// Posenwerte: rise (aufrichten), lean (vorbeugen aus dem Leib), twist, coil (Ringe enger), aLx … aRe wie beim
// Zweibeiner, headUp, jaw, hood (Haube spreizen), glow, look, sink, fall, tail (Schwanzschlag), kopfG, kopfZ (Kopf drehen,
// neigen)
const BS_NAGA_DEF3 = { rise: 0, lean: 0.05, twist: 0, side: 0, coil: 0, aLx: -0.3, aLz: 0.2, aLe: -0.6, aRx: -0.3, aRz: 0.2, aRe: -0.6, headUp: 0, jaw: 0.05, hood: 0.3, glow: 0, look: 1, sink: 0, fall: 0, tail: 0, kopfG: 0, kopfZ: 0 };
const BS_NAGA_RATE3 = { rise: 4, lean: 6, twist: 7, side: 6, coil: 4, aLx: 9, aLz: 8, aLe: 9, aRx: 9, aRz: 8, aRe: 9, headUp: 6, jaw: 10, hood: 5, glow: 3, look: 4, sink: 2, fall: 2.2, tail: 6, kopfG: 7, kopfZ: 5 };
const BS_NAGA_F3 = bsTafel3(BS_NAGA_RATE3);
// Nahkampf: strike (vorschnellen und zubeißen wie eine Kobra), slash (Hieb quer), whip (Schwanz peitscht herum)
const BS_NAGA_HIEB3 = {
  strike: {
    A: { rise: 0.5, lean: -0.5, headUp: 0.4, jaw: 0.95, hood: 1.3, aLx: 0.25, aRx: 0.25, aLz: 0.5, aRz: 0.5, aLe: -1.3, aRe: -1.3 },
    B: { rise: -0.1, lean: 0.95, headUp: -0.15, jaw: 0.2, hood: 0.8, aLx: -1.3, aRx: -1.3, aLz: 0.2, aRz: 0.2, aLe: -0.15, aRe: -0.15 },
    C: { lean: 0.7, kopfZ: 0.35 }
  },
  slash: {
    A: { twist: -0.9, aRz: 1.0, aRx: -1.6, aRe: -0.9, aLx: -0.5, aLz: 0.5, lean: -0.08, rise: 0.25, jaw: 0.4, hood: 0.9 },
    B: { twist: 0.15, aRz: 0.25, aRx: -1.5, aRe: -0.15, aLx: 0.2, lean: 0.32, jaw: 0.85, hood: 1 },
    C: { twist: 1.0, aRz: -0.35, aRx: -0.9, aLx: 0.4, lean: 0.4 }
  },
  whip: {
    A: { twist: 0.65, tail: 1.1, lean: -0.1, aLz: 0.6, aRz: 0.6, rise: 0.2, hood: 0.8 },
    B: { twist: -0.25, tail: -1.1, lean: 0.15, aLz: 0.8, aRz: 0.8, jaw: 0.7 },
    C: { twist: -0.65, tail: -1.7, lean: 0.2 }
  }
};
function bsNagaAnim3(a, e, dt, corpse) {
  const def = a.model.def3 || BOSS3[a.model.boss3];
  const DEF = def.bipDef || (def.bipDef = Object.assign({}, BS_NAGA_DEF3, def.base || {}));
  const c = bsPrelude3(a, e, dt, corpse, def, DEF);
  const { S, now, zt, atem } = c;
  const B = a.bones;
  const P = S.P, T = S.T;
  if (corpse) {
    const u = now - e.start;
    if (u < (def.tod ? def.tod.at : 0.8)) Object.assign(T, { rise: 0.6, lean: -0.4, headUp: 1, jaw: 1, hood: 1, aLz: 1.2, aRz: 1.2, aLx: -0.6, aRx: -0.6, glow: 0.8, tail: 1 });
    else {
      // seit 16.77 liegt sie ganz am Boden (vorher stützte sie sich im Tod auf die Hände): ein Arm nach vorn geworfen, der
      // andere am Leib, der Kopf zur Seite
      // (eine lange Waffe liegt mit ausgestrecktem Arm neben ihr, bsWaffeLiegt3)
      const v = e.flip ? 1 : 0, wl = bsWaffeLang3(a, def);
      Object.assign(T, { rise: 0, fall: 1, lean: 0, headUp: 0.1, jaw: 0.35, hood: 0, aLx: v ? -2.5 : 0.1, aRx: wl ? -0.34 : v ? 0.1 : -2.5, aLz: v ? 0.5 : 0.45, aRz: wl ? 1.12 : v ? 0.45 : 0.5, aLe: -0.35, aRe: -0.35, glow: -1, look: 0 });
    }
  } else if (c.cast) {
    const u = now - c.cast.t0;
    bsKraft3(c, u);
    bsNagaCast3(e, c.cast, u, T, def);
    T.rise -= 0.3 * c.ansatz;
    T.lean += 0.18 * c.ansatz;
  } else if (c.stagger) Object.assign(T, { rise: -0.3, lean: 0.45, headUp: -0.5, jaw: 0.4, hood: 0, aLx: 0.1, aRx: 0.1, side: 0.25 * Math.sin(now * 2.2), kopfZ: 0.2 * Math.sin(now * 1.8), look: 0.2 });
  else if (c.shield) Object.assign(T, { rise: 0.3, coil: 1, aLx: -2.6, aRx: -2.6, aLz: -0.2, aRz: -0.2, aLe: -0.4, aRe: -0.4, headUp: 0.5, jaw: 0.3, hood: 1, glow: 0.9 });
  else if (c.roar < 1.95) {
    // Fauchen: einziehen, dann hoch aufrichten, Haube weit, bebend, langsam ausklingend
    const r = c.roar;
    if (r < 0.36) Object.assign(T, { rise: -0.25, lean: 0.35, headUp: -0.3, jaw: 0.1, hood: 0.3, aLx: -0.5, aRx: -0.5, aLe: -1.6, aRe: -1.6, coil: 0.6, glow: 0.3, look: 0.4 });
    else {
      const k = 1 - bwStufe(1.45, 1.95, r);
      Object.assign(T, { rise: 0.6 * k, lean: -0.32 * k, headUp: k, jaw: r < 1.55 ? 1 : 0.2, hood: 0.3 + 0.95 * k, aLz: 0.2 + k, aRz: 0.2 + k, aLx: -0.6, aRx: -0.6, aLe: -1.0, aRe: -1.0, glow: 0.7 * k, tail: 0.8 * Math.sin(r * 7) * k, side: 0.12 * Math.sin(r * 5) * k, look: 0.2 });
      c.beben = 0.9 * k * bwStufe(0.36, 0.55, r);
    }
  } else if (c.moving) Object.assign(T, { lean: e.dash ? 0.5 : 0.25, rise: -0.1, hood: 0.1 });
  else {
    // sie steht nie still: der Oberkörper wiegt sich wie bei einer Kobra, im Kampf höher und schneller
    S.wzT = (S.wzT == null ? zt : S.wzT) + c.dt * (c.foe ? 1.5 : 0.8);
    const w1 = bwWehen(S.wzT, 1), w2 = bwWehen(S.wzT * 0.8, 4), w3 = bwWehen(zt * 0.9, 9);
    if (c.foe) Object.assign(T, { rise: 0.22 + 0.12 * w1, lean: 0.12 + 0.1 * w2, hood: 0.9 + 0.15 * w3, aLz: 0.45, aRz: 0.45, aLx: -0.6, aRx: -0.6, side: 0.16 * w3, twist: 0.12 * w2 });
    else Object.assign(T, { rise: 0.05 + 0.1 * w1, side: 0.14 * w2, twist: 0.1 * w3 });
    T.aLx += 0.1 * w2;
    T.aRx += 0.1 * w1;
    T.aLe += 0.12 * w3;
    T.aRe += 0.12 * w2;
    if (!c.foe) {
      S.idleT += c.dt;
      const ph = S.idleT % 11, k = bwStufe(7.6, 8.4, ph) * (1 - bwStufe(9.6, 10.6, ph));
      if (k > 0) { T.rise += 0.35 * k; T.hood += 0.7 * k; T.headUp += 0.3 * k; T.jaw += 0.3 * k; }
    }
  }
  if (def.anim) def.anim(T, c, e, 'pre', B, a);
  if (c.wind > 0 || c.hit > 0) {
    bsHieb3(T, BS_NAGA_HIEB3[S.kind], c, S);
    T.side += 0.08 * Math.max(c.wind, c.hit) * S.va;
  }
  bsFolge3(S, T, BS_NAGA_F3, c);
  bsLook3(a, e, c, P.look);
  const ort = bsOrt3(a, e, c), px = c.px = ort.x.x, pz = c.pz = ort.z.x;
  const vr = bsGait3(a, e, c, S, 1, BS_GAIT_F3, px, pz);
  bsTraeg3(S, c);
  // Schlangenleib: die Welle läuft immer weiter zur Schwanzspitze, im Gleiten so schnell, wie er vorankommt (vorher sprang
  // sie beim Loslaufen und Anhalten in eine andere Phase), beim Drehen schiebt sich der Schwanz nach
  const geh = Math.min(1, vr / 1.3), hv = S.hv || 0, hvW = S.hvW.x, lehn = S.lehn.x;
  S.fly += c.dt * (0.9 + Math.min(9, 2.6 * vr) + 1.4 * Math.min(1.5, Math.abs(hv)));
  const f = S.fly, wv = 0.085 + 0.24 * geh + 0.05 * Math.min(1.5, Math.abs(hv));
  const bz = (w, s) => c.beben * Math.sin(c.t * w + s);
  const fl = P.fall > 0 ? P.fall * P.fall * (3 - 2 * Math.min(1, P.fall)) : 0;
  for (let i = 0; i < 8; i++) {
    const nb = B[BN3.n0 + i];
    // n7 trägt den Oberkörper: aufrichten / vorbeugen; davor die Glieder am Boden
    if (i === 7) {
      nb.rotation.x = 0.35 * P.lean - 0.15 * P.rise + 1.68 * fl + 0.5 * lehn;
      nb.rotation.y = P.twist * 0.25;
      nb.rotation.z = P.side * 0.3 - 0.05 * geh * Math.sin(f + 5.6);
      nb.position.y += 0.2 * P.rise - 0.25 * P.sink + 0.02 * atem;
      continue;
    }
    const k = (7 - i) / 7;
    nb.rotation.y = Math.sin(f + i * 0.8) * wv * (0.5 + k * 0.6) + P.tail * 0.22 * k + P.coil * 0.08 - 0.045 * S.sw[Math.min(2, Math.floor((6 - i) / 2.4))].x;
    nb.rotation.x = i === 6 ? -0.08 * P.rise : 0;
  }
  const sp = B[BN3.spine], ch = B[BN3.chest];
  sp.rotation.x = P.lean * 0.4 + 0.022 * atem + 0.5 * lehn + bz(43, 0) * 0.012 - 0.22 * fl;
  sp.rotation.y = P.twist * 0.35;
  sp.rotation.z = P.side * 0.5 + 0.07 * geh * Math.sin(f + 5.0);
  ch.rotation.x = P.lean * 0.35 - 0.02 * atem;
  ch.rotation.y = P.twist * 0.4 + bwKlemm(hv * 0.06, -0.14, 0.14);
  ch.rotation.z = P.side * 0.3 + 0.05 * geh * Math.sin(f + 4.4);
  ch.scale.set(1 + 0.025 * atem, 1 + 0.02 * atem, 1 + 0.032 * atem);
  // Kopf hält still, während der Leib darunter wiegt
  const nk = B[BN3.neck], hd = B[BN3.head];
  nk.rotation.x = -P.headUp * 0.35 - P.lean * 0.4 + S.lookX * 0.4 - 0.4 * lehn;
  nk.rotation.y = S.lookY * 0.4 + 0.4 * P.kopfG;
  nk.rotation.z = 0.3 * P.kopfZ - 0.45 * (sp.rotation.z + ch.rotation.z);
  hd.rotation.x = -P.headUp * 0.5 - P.lean * 0.4 + S.lookX * 0.5 + bz(49, 1) * 0.015;
  hd.rotation.y = S.lookY * 0.55 + 0.6 * P.kopfG + bwWehen(zt * 0.8, 21) * 0.045;
  hd.rotation.z = 0.7 * P.kopfZ - 0.45 * (sp.rotation.z + ch.rotation.z);
  if (fl > 0) {
    nk.rotation.y += (e.flip ? -0.5 : 0.5) * fl;
    hd.rotation.y += (e.flip ? -0.8 : 0.8) * fl;
  }
  B[BN3.jaw].rotation.x = (def.jawOpen || 0.45) * P.jaw + 0.02 * (1 + atem) + bz(45, 0.5) * 0.02 * P.jaw;
  const hvB = Math.min(2.6, Math.abs(hvW));
  for (const sx of [1, -1]) {
    const [ub, fb] = bsArmN3(sx);
    const ax = sx > 0 ? P.aLx : P.aRx, az = sx > 0 ? P.aLz : P.aRz, ae = sx > 0 ? P.aLe : P.aRe;
    B[ub].rotation.set(ax + 0.03 * atem + geh * Math.sin(f + (sx > 0 ? 0 : Math.PI)) * 0.16 - sx * 0.09 * hvW + 0.9 * lehn + bz(45, sx) * 0.03, 0, sx * (az + 0.035 * hvB));
    B[fb].rotation.x = ae - 0.05 * hvB + geh * 0.08 * Math.sin(f - 0.6 + (sx > 0 ? 0 : Math.PI));
    const hb = sx > 0 ? BN3.hoodL : BN3.hoodR;
    B[hb].rotation.y = sx * (0.9 * P.hood - 0.3 + 0.03 * atem);
    B[hb].rotation.z = -sx * 0.15 * P.hood;
  }
  if (def.anim) def.anim(P, c, e, 'post', B, a);
  if (fl > 0) for (const hd of def.zwei ? [BN3.haR, BN3.haL] : [BN3.haR]) bsWaffeLiegt3(a, B, def, Math.min(1, fl), hd);
  bsWucht3(c, px, pz);
  let hover = 0;
  if (c.cast && c.cast.kind === 'leap') {
    const k = (now - c.cast.t0 - c.cast.d) / 0.3;
    if (k > 0 && k < 1) hover += Math.sin(Math.PI * k) * 2.0;
  }
  bsPlace3(a, e, c, def, hover, P.glow, px, pz);
  return S;
}
function bsNagaCast3(e, c, u, T, def) {
  const d = c.d, after = bsAb3(c, u), k = Math.min(1, u / d);
  if (def.cast && def.cast(e, c, u, T) === true) return;
  switch (BS_KMAP3[c.kind] || c.kind) {
    case 'pull':
      if (after < 0) Object.assign(T, { rise: 0.4, lean: 0.3, aLx: -1.45, aRx: -1.45, aLz: 0.35, aRz: 0.35, aLe: -0.15, aRe: -0.15, hood: 1.2, jaw: 0.6, glow: k, coil: 0.6 });
      else if (after < 0.7) Object.assign(T, { rise: 0.6, lean: -0.35, aLx: -0.7, aRx: -0.7, aLz: 0.6, aRz: 0.6, aLe: -1.7, aRe: -1.7, hood: 1.4, jaw: 1, glow: 1, tail: 0.6 });
      break;
    case 'chain':
      if (after < 0) Object.assign(T, { rise: 0.5, lean: -0.2, aRx: -2.8, aRe: -0.3, aLz: 0.9, headUp: 0.6, jaw: 0.4, hood: 1.2, glow: 0.4 + k });
      else if (after < 0.7) Object.assign(T, { rise: 0.3, lean: 0.4, aRx: -1.55, aRe: -0.05, aLz: 0.7, jaw: 0.9, hood: 1.3, glow: 1.2, look: 0 });
      break;
    case 'volley':
      if (u < 0.75) Object.assign(T, { rise: 0.6, lean: -0.35, aLz: 1.4, aRz: 1.4, aLx: -0.6, aRx: -0.6, headUp: 0.7, jaw: 1, hood: 1.4, glow: 1.2 });
      break;
    case 'line':
      if (after < 0) Object.assign(T, { rise: 0.5, lean: -0.35, headUp: 0.6, jaw: 0.4 + 0.4 * k, hood: 1.3, glow: k, look: 0, aLz: 0.8, aRz: 0.8, aLx: -0.5, aRx: -0.5 });
      else if (after < 0.95) Object.assign(T, { rise: 0.2, lean: 0.55, headUp: -0.2, jaw: 1, hood: 1.3, glow: 1, look: 0, aLx: -1.4, aRx: -1.4, aLz: 0.3, aRz: 0.3, aLe: -0.1, aRe: -0.1 });
      break;
    case 'meteor':
      if (after < 0.4) Object.assign(T, { rise: 0.7, lean: -0.35, headUp: 1.1, jaw: 1, hood: 1.3, aLx: -2.8, aRx: -2.8, aLz: 0.4, aRz: 0.4, aLe: -0.2, aRe: -0.2, glow: 1, look: 0 });
      break;
    case 'nova':
      if (after < 0) Object.assign(T, { rise: -0.2, coil: 1, lean: 0.3, aLx: -1.1, aRx: -1.1, aLz: -0.55, aRz: -0.55, aLe: -1.4, aRe: -1.4, hood: 0.6, glow: 1.2 * k, look: 0.3 });
      else if (after < 0.6) Object.assign(T, { rise: 0.75, lean: -0.4, aLz: 1.4, aRz: 1.4, aLx: -0.6, aRx: -0.6, aLe: -0.1, aRe: -0.1, headUp: 0.8, jaw: 1, hood: 1.4, glow: 1.4, tail: 1 });
      break;
    case 'slam':
      if (after < 0) Object.assign(T, { rise: 0.8, lean: -0.3, tail: 1.2, aLx: -2.6, aRx: -2.6, headUp: 0.5, jaw: 0.6, hood: 1 });
      else if (after < 0.7) Object.assign(T, { rise: -0.3, lean: 0.75, tail: -1, aLx: -0.4, aRx: -0.4, headUp: -0.1, jaw: 0.9, hood: 1 });
      break;
    case 'buster':
      if (after < 0) Object.assign(T, { rise: 0.5, lean: -0.35, aRx: -2.6, aRe: -0.4, aLx: -2.0, aLe: -0.6, hood: 1.2, jaw: 0.6, glow: 0.6 * k });
      else if (after < 0.6) Object.assign(T, { rise: 0, lean: 0.7, aRx: -0.4, aLx: -0.6, aRe: 0, aLe: 0, jaw: 1, hood: 1.2 });
      break;
    case 'leap':
      if (after < 0) Object.assign(T, { rise: -0.4, coil: 1, lean: 0.4, hood: 1, jaw: 0.4, look: 0.5 });
      else if (after < 0.3) Object.assign(T, { rise: 0.6, lean: 0.4, coil: 0, aLx: -1.6, aRx: -1.6, jaw: 1, hood: 1.3 });
      else if (after < 0.9) Object.assign(T, { rise: -0.2, lean: 0.6, jaw: 0.6 });
      break;
    case 'charge':
      if (after < 0.5) Object.assign(T, { rise: -0.2, lean: 0.6, hood: 0.2, aLx: 0.4, aRx: 0.4, jaw: 0.7, look: 0 });
      break;
    case 'doom':
      if (after < 0) Object.assign(T, { rise: 0.9 * bsSmooth3(u / 1.2), lean: -0.3, aLx: -3.0, aRx: -3.0, aLz: 0.4, aRz: 0.4, headUp: 1, jaw: 0.5 + 0.5 * k, hood: 1.4, glow: 0.4 + 1.2 * k, coil: 1, look: 0 });
      else if (after < 1.1) Object.assign(T, { rise: -0.3, lean: 0.8, aLx: -0.4, aRx: -0.4, headUp: 0.5, jaw: 1, hood: 1.4, glow: 1.4, tail: 1 });
      break;
    default:
      break;
  }
}

// Einstieg aus syncMonster3 / syncCorpse3
function bossAnim3(a, e, dt, corpse = false) {
  const def = a.model.def3 || BOSS3[a.model.boss3];
  if (!def) return null;
  // Großdrachen (seit 16.77): eigener Gang, eigene Lider (drei-grossdrache-gang.js)
  if (a.model.gd) return gdrAnim3(a, e, dt, corpse, def);
  // def.lauf (seit 16.82): eigene Bewegung für Leiber ohne Beine (mobs3d-kriecher.js)
  const S = def.lauf ? def.lauf(a, e, dt, corpse) : def.kind === 'quad' ? bsQuadAnim3(a, e, dt, corpse) : def.kind === 'naga' ? bsNagaAnim3(a, e, dt, corpse) : bsBipAnim3(a, e, dt, corpse);
  bsHalb3(a);
  // Eigene Glieder einzelner Bosse: Seitenköpfe des Zerberos, Rüssel des Sturmhorns (bosse3d-tiere.js)
  if (def.nach) def.nach(a, e, e.frozen > game.time ? 0 : dt, corpse);
  if (a.model.eyeB) bsBlink3(a, e, corpse);
  return S;
}

// --- Augen (seit 16.43) -------------------------------------------------------------------------------------
// Wie bei den Familien (Augen mit Lid, drei-mensch.js): Teile mit eye: 1 (die Glutaugen) bekommen je Auge einen eigenen
// Knochen in ihrer Mitte, Kind ihres bisherigen Knochens (Kopf); zum Blinzeln wird er in der Höhe gestaucht. Vorher
// starrten alle Endbosse mit offenen Augen. Schädel, Spinnen, Schlangenköpfe und Helmschlitze haben keine Lider und
// bleiben ohne. Die Knochen kommen ans Ende des Skeletts, alle anderen Nummern bleiben gleich.
function bsEyeBones3(b, res) {
  const v = new THREE.Vector3();
  const made = [];
  for (const key in b.lists) {
    for (const it of b.lists[key]) {
      if (!it.eye) continue;
      v.setFromMatrixPosition(it.m);
      if (it.parent) v.applyMatrix4(it.parent);
      // mehrere Teile desselben Auges (Glut, Kern) teilen sich einen Knochen
      let q = made.find((x) => x.parent === it.bone && Math.abs(x.p[0] - v.x) + Math.abs(x.p[1] - v.y) + Math.abs(x.p[2] - v.z) < 0.004);
      if (!q) {
        // das Skelett kann geteilt sein (alle Nagas): erst kopieren
        if (!made.length) res.rig = res.rig.slice();
        q = { parent: it.bone, p: [v.x, v.y, v.z], i: res.rig.length };
        res.rig.push({ pos: q.p, parent: it.bone });
        made.push(q);
      }
      it.bone = q.i;
    }
  }
  if (made.length) res.eyeB = made.map((q) => q.i);
  return res;
}
// Blinzeln alle 2,5–6 s für 0,16 s, ab und zu doppelt; beim Ausholen kneifen sie die Augen zusammen, bei Treffern kurz
// fest, betäubt oder taumelnd sind sie halb zu, beim Brüllen weit aufgerissen. Im Tod erst aufgerissen (Aufbäumen),
// dann fallen sie zu. Eingefroren: kein Blinzeln.
function bsBlink3(a, e, corpse) {
  const now = game.time;
  const st = a.bsEye || (a.bsEye = { next: now + 0.5 + Math.random() * 4, t0: -9 });
  let open = 1, wide = 0;
  if (corpse) {
    const u = now - (e.start || now);
    if (u < 0.6) wide = 1;
    else open = Math.max(0.06, 1 - (u - 0.6) / 0.5);
  } else if (!(e.frozen > now)) {
    if (now >= st.next) {
      st.t0 = now;
      st.next = now + (Math.random() < 0.18 ? 0.3 : 2.5 + Math.random() * 3.5);
    }
    const u = (now - st.t0) / 0.16;
    if (u >= 0 && u < 1) open = 1 - 0.94 * Math.sin(Math.PI * u);
    if (e.windup > 0) open = Math.min(open, 0.6);
    if ((e.hitFlash || 0) > 0.25) open = Math.min(open, 0.3);
    if (e.stun > 0 || (e.raid && e.raid.stagger > now)) open = Math.min(open, 0.5);
    if (now - (e.bsRoar || -99) < 1.5) wide = 1;
  }
  const sy = Math.max(0.06, open) * (1 + 0.28 * wide), sx = 1 + 0.08 * wide;
  for (const i of a.model.eyeB) {
    const bn = a.bones[i];
    if (bn) bn.scale.set(sx, sy, 1);
  }
}

// --- Effekte in 3D (FX3_HOOKS, drei-fx.js) ------------------------------------------------------------------
// Themen: core (hellster Ton), mid, dark (Rauch/Staub), tex (Funken oder Flammen), deb (Brocken: rock, ice, bone, blob),
// debCol, proj (Geschoss der Meteore: rock, fire, ice, skull, blob, bolt, spear), bolt (Blitze im Strahl), rise (Glut
// steigt auf statt zu fallen), mist (Dampf in der Grundfarbe)
const BS_FXT3 = {
  wild: { core: '#fff2c0', mid: '#ffcc4a', dark: '#5a4a36', tex: 'spark', deb: 'rock', debCol: ['#6a5a44', '#4a3e30'], proj: 'spear' },
  nacht: { core: '#e8ecff', mid: '#9aa8ff', dark: '#1a1a2e', tex: 'spark', deb: 'rock', debCol: ['#2a2a3a', '#1a1a26'], proj: 'spear', mist: true },
  wald: { beam: 'ground', core: '#eaffc0', mid: '#9be07a', dark: '#4a4a2a', tex: 'spark', deb: 'rock', debCol: ['#5a4630', '#3e5a2a'], proj: 'rock' },
  glut: { core: '#fff0b0', mid: '#ff7a3a', dark: '#2a2220', tex: 'flame', deb: 'rock', debCol: ['#2a2020', '#1a1414'], proj: 'fire', rise: true },
  erde: { beam: 'ground', core: '#ffe0b0', mid: '#ff8a4a', dark: '#5a4a34', tex: 'spark', deb: 'rock', debCol: ['#6a5a40', '#4a3e2c'], proj: 'rock' },
  knochen: { beam: 'ground', core: '#fffaf0', mid: '#e8e0c8', dark: '#5a5a4a', tex: 'spark', deb: 'bone', debCol: ['#d8d0b8', '#b8b098'], proj: 'spear' },
  feuer: { core: '#fff0a0', mid: '#ff4a2a', dark: '#2a1414', tex: 'flame', deb: 'rock', debCol: ['#2a1a1a', '#3a1414'], proj: 'fire', rise: true },
  blut: { core: '#ffd0d0', mid: '#ff3a4a', dark: '#3a0a12', tex: 'flame', deb: 'blob', debCol: ['#8a0a1a', '#5a0610'], proj: 'spear', mist: true },
  eis: { beam: 'ground', core: '#f2fcff', mid: '#9fe8ff', dark: '#a8c8e0', tex: 'spark', deb: 'ice', debCol: ['#d8f4ff', '#9fd8ff'], proj: 'ice' },
  nachteis: { core: '#e8f0ff', mid: '#8ab0ff', dark: '#3a4a6a', tex: 'spark', deb: 'ice', debCol: ['#8aa8d8', '#5a78b0'], proj: 'ice', mist: true },
  gift: { core: '#e8fff8', mid: '#7ad8c8', dark: '#1a4a3a', tex: 'spark', deb: 'blob', debCol: ['#3ab89a', '#1a7a5a'], proj: 'blob', mist: true },
  moor: { core: '#eafff0', mid: '#7ae0a8', dark: '#24382a', tex: 'spark', deb: 'blob', debCol: ['#3a5a2a', '#2a3a1e'], proj: 'blob', mist: true },
  seele: { core: '#f0ffd8', mid: '#8fe36a', dark: '#1a2a14', tex: 'flame', deb: 'bone', debCol: ['#d8d0b8', '#a8a088'], proj: 'skull', rise: true },
  sturm: { core: '#f4faff', mid: '#9fd0ff', dark: '#4a4e5a', tex: 'spark', deb: 'rock', debCol: ['#6a6a76', '#4a4a56'], proj: 'bolt', bolt: true },
  // seit 14.81 (Paket 2): Spiegelglas, Kristall, Nordlicht, Tod, Leere, Sturm über dem Horst
  spiegel: { core: '#ffffff', mid: '#cfe4ff', dark: '#8a90c8', tex: 'spark', deb: 'ice', debCol: ['#e8f0ff', '#a8b8f0'], proj: 'ice' },
  kristall: { core: '#f0e8ff', mid: '#b8a8ff', dark: '#3a2a6a', tex: 'spark', deb: 'ice', debCol: ['#c8b8ff', '#8a7ae0'], proj: 'ice', mist: true },
  nordlicht: { core: '#f0fff8', mid: '#9fffe8', dark: '#2a4a5a', tex: 'spark', deb: 'ice', debCol: ['#d8f8ff', '#8ae8d8'], proj: 'ice', mist: true },
  tod: { core: '#f4ecff', mid: '#b48cff', dark: '#24163a', tex: 'flame', deb: 'bone', debCol: ['#e8e0cc', '#b8b098'], proj: 'skull', rise: true },
  leere: { core: '#f0e4ff', mid: '#b48cff', dark: '#120a24', tex: 'spark', deb: 'rock', debCol: ['#2a2050', '#160e2c'], proj: 'spear', mist: true },
  himmel: { core: '#ffffff', mid: '#cfe8ff', dark: '#3a4058', tex: 'spark', deb: 'rock', debCol: ['#8a8e98', '#5a5e6a'], proj: 'bolt', bolt: true, mist: true },
  schatten: { core: '#ffd0d8', mid: '#ff3a5a', dark: '#14060c', tex: 'flame', deb: 'rock', debCol: ['#1a0a10', '#2a0a14'], proj: 'fire', rise: true, mist: true },
  // seit 14.82 (Paket 3): Spinnenbrut, versunkenes Wasser, Banditen (Staub und Funken), Titanenschmiede
  brut: { core: '#f8e8ff', mid: '#c87aff', dark: '#1a0e22', tex: 'spark', deb: 'blob', debCol: ['#5a2a6a', '#3a1a4a'], proj: 'blob', mist: true },
  wasser: { core: '#e8fff4', mid: '#6ad8a8', dark: '#1a2a24', tex: 'spark', deb: 'blob', debCol: ['#2a4a3a', '#1a3028'], proj: 'blob', mist: true },
  staub: { beam: 'ground', core: '#fff0d0', mid: '#ffb04a', dark: '#5a4a3a', tex: 'spark', deb: 'rock', debCol: ['#6a5a48', '#4a3e30'], proj: 'spear' },
  schmiede: { beam: 'ground', core: '#fff0c0', mid: '#ffb04a', dark: '#3a3028', tex: 'flame', deb: 'rock', debCol: ['#5a5048', '#3a322c'], proj: 'fire', rise: true }
};
const BS_FX3 = [];
function bsAddFx3(o) {
  if (!V3.on) return;
  o.t0 = game.time;
  BS_FX3.push(o);
  if (BS_FX3.length > 28) BS_FX3.shift();
}
// Punkt eines Bosses in der Welt (Maul, Hand, Waffenspitze, Brust …) aus dem Knochen der Figur
function bsPtA3(a, def, name, out) {
  const q = def.pts[name] || def.pts.mouth;
  const r = a.model.rig[q[0]].pos;
  out.set(q[1][0] - r[0], q[1][1] - r[1], q[1][2] - r[2]);
  a.bones[q[0]].localToWorld(out);
  return out;
}
function bsPt3(e, name, out) {
  const a = e && e.__k3 && actors3.get(e.__k3);
  // Aelvyr steht nicht in BOSS3 (aelvyr.js), hat aber seit 16.77 dieselben Punkte wie die übrigen Großdrachen – sein Strahl
  // kam bisher aus der Luft über seinem Kampfkreis statt aus dem Maul
  if (a && a.model.gd) return bsPtA3(a, a.model.gdPts ? { pts: a.model.gdPts } : GDR_PTDEF3, name, out);
  const def = e && BOSS3[e.typeId];
  if (!a || !a.model.boss3 || !def) return out.set(e.x * U3, 3, feetY(e) * U3);
  return bsPtA3(a, def, name, out);
}
const bsTheme3 = (m) => BS_FXT3[(BOSS3[m.typeId] || {}).fx] || BS_FXT3.erde;
const _b3P = new THREE.Vector3();
const _b3P2 = new THREE.Vector3();
const _b3D = new THREE.Vector3();
const _b3N = new THREE.Vector3();
const _b3Y = new THREE.Vector3(0, 1, 0);
function bsSprite3(h, x, y, z, s, tex, color, op) {
  const o = fx3Take(h, 'sprite');
  o.position.set(x, y, z);
  o.scale.set(s, s, 1);
  fx3Map(o, tex);
  fx3Color(o, color, op);
  return o;
}
function bsSmoke3(h, x, y, z, s, color, op) {
  const o = fx3Take(h, 'smoke');
  o.position.set(x, y, z);
  o.scale.set(s, s, 1);
  o.material.color.set(color);
  o.material.opacity = Math.max(0, Math.min(1, op));
  return o;
}
// Brocken je Thema (Fels, Eissplitter, Knochen, Tropfen)
function bsDebris3(h, th, x, y, z, s, spin, i, op = 1) {
  const col = th.debCol[i % th.debCol.length];
  if (th.deb === 'ice') {
    const o = fx3Take(h, 'splitter');
    o.position.set(x, y, z);
    const g = s * Math.max(0.001, Math.min(1, 1.3 * op));
    o.scale.set(g * 0.34, g * 1.6, g * 0.34);
    o.rotation.set(spin, 0, spin * 0.7);
    o.material.color.set(col);
    o.material.opacity = 1;
  } else if (th.deb === 'bone') {
    const o = fx3Take(h, 'bone');
    o.position.set(x, y, z);
    o.scale.set(s * 0.18, s * 1.3, s * 0.18);
    o.rotation.set(spin, spin * 0.5, spin * 0.8);
    o.material.color.set(col);
    o.material.opacity = op;
  } else if (th.deb === 'blob') {
    const o = fx3Take(h, 'ball');
    o.position.set(x, y, z);
    o.scale.set(s * 0.5, s * 0.42, s * 0.5);
    o.material.color.set(col);
    o.material.opacity = 0.85 * op;
    if (i % 3 === 0) bsSprite3(h, x, y, z, s * 1.4, 'disc', th.mid, 0.35 * op);
  } else {
    const o = fx3Rock(h, 'rock', x, y, z, s * 0.55, s * 0.45, s * 0.5, col);
    o.rotation.set(spin, spin * 1.3, 0);
    if (th.rise && i % 2 === 0) bsSprite3(h, x, y, z, s * 1.2, 'flame', th.mid, 0.5 * op);
  }
}
// Zickzack-Blitz von a nach b (dünne leuchtende Glieder, jedes Bild neu verzweigt)
const _b3Ba = new THREE.Vector3();
const _b3Bb = new THREE.Vector3();
function bsBolt3(h, a, b, th, w, op, n = 7) {
  let px = a.x, py = a.y, pz = a.z;
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const len = hyp3(dx, dy, dz) || 1;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const j = i === n ? 0 : len * 0.07;
    const nx = a.x + dx * k + (Math.random() - 0.5) * j, ny = a.y + dy * k + (Math.random() - 0.5) * j, nz = a.z + dz * k + (Math.random() - 0.5) * j;
    _b3Ba.set(px, py, pz);
    _b3Bb.set(nx, ny, nz);
    for (const [r, col, o] of [[w, th.core, op], [w * 3.5, th.mid, op * 0.35]]) {
      const s = fx3Take(h, 'seg');
      fx3Segment(s, _b3Ba, _b3Bb, r);
      fx3Color(s, col, o);
    }
    px = nx; py = ny; pz = nz;
  }
}
const bsSeed3 = (f, key, n, make) => f[key] || (f[key] = Array.from({ length: n }, make));
function bossFx3(h) {
  const now = game.time;
  for (let i = BS_FX3.length - 1; i >= 0; i--) {
    const f = BS_FX3[i];
    const u = now - f.t0;
    if (u > f.dur || u < 0) {
      if (u > f.dur) BS_FX3.splice(i, 1);
      continue;
    }
    const k = u / f.dur;
    const th = f.th;
    if (f.kind === 'charge') bsFxCharge3(h, f, u, k, th);
    else if (f.kind === 'beam') bsFxBeam3(h, f, u, k, th);
    else if (f.kind === 'fall') bsFxFall3(h, f, u, th);
    else if (f.kind === 'burst') bsFxBurst3(h, f, u, k, th);
    else if (f.kind === 'roar') bsFxRoar3(h, f, u, k, th);
    else if (f.kind === 'death') bsFxDeath3(h, f, u, k, th);
    else if (f.kind === 'trail') bsFxTrail3(h, f, u, k, th);
    else if (f.kind === 'quake') bsFxQuake3(h, f, u, k, th);
    else if (f.kind === 'erupt') bsFxErupt3(h, f, u, k, th);
    else if (f.kind === 'vortex') bsFxVortex3(h, f, u, k, th);
    else if (f.kind === 'chainfx') bsFxChain3(h, f, u, k, th);
  }
  // Dauereffekte der Bosse im Bild (höchstens zwei)
  let n = 0;
  for (const [a, it] of BS_LIVE3) {
    if (now - it.at > 0.3 || !a.model.boss3) { BS_LIVE3.delete(a); continue; }
    if (n++ >= 2) continue;
    const def = BOSS3[a.model.boss3];
    if (def && def.ambient) def.ambient(h, a, it.e, now, BS_FXT3[def.fx] || BS_FXT3.erde);
  }
}
// Aufladen: Glut am Ursprung, Teilchen strömen hinein
function bsFxCharge3(h, f, u, k, th) {
  bsPt3(f.m, f.at || 'emit', _b3P);
  const big = f.big || 1;
  bsSprite3(h, _b3P.x, _b3P.y, _b3P.z, (0.6 + 1.2 * k) * big, 'disc', th.mid, 0.3 + 0.4 * k);
  bsSprite3(h, _b3P.x, _b3P.y, _b3P.z, (0.3 + 0.6 * k) * big, th.tex, th.core, 0.5 + 0.4 * k);
  for (const q of bsSeed3(f, 'sd', 12, () => ({ a: Math.random() * 6.3, b: Math.random() * 6.3 - 3.1, r: 1.4 + Math.random() * 1.4, o: Math.random() }))) {
    const v = (k * 1.6 + q.o) % 1;
    const r = q.r * (1 - v) * big;
    bsSprite3(h, _b3P.x + Math.cos(q.a) * Math.cos(q.b) * r, _b3P.y + Math.sin(q.b) * r * 0.7, _b3P.z + Math.sin(q.a) * Math.cos(q.b) * r, 0.22, th.tex, th.mid, 0.85 * v);
  }
  if (th.bolt && Math.random() < 0.4) {
    _b3P2.set(_b3P.x + (Math.random() - 0.5) * 2.4, _b3P.y + (Math.random() - 0.3) * 2, _b3P.z + (Math.random() - 0.5) * 2.4);
    bsBolt3(h, _b3P2, _b3P, th, 0.025, 0.8, 4);
  }
}
// Strahl/Atem: Kegel aus Hüllen vom Ursprung entlang der Linie, darin strömende Teilchen und Brocken; Sturm: Blitze
// Schwenkender Atem: Der Strahl wandert mit gleichmäßigem Tempo von Ausschnitt zu Ausschnitt (f.zug, bossangriffe.js),
// der Boss dreht sich mit
function bsFegt3(f, u) {
  const L = f.zug;
  let i = 0;
  while (i < L.length - 1 && bskZt(L[i + 1]) <= u) i++;
  const a = L[i], b = L[Math.min(L.length - 1, i + 1)], ta = bskZt(a), tb = bskZt(b);
  const w = tb > ta ? Math.min(1, (u - ta) / (tb - ta)) : 0;
  const g = a[4] + (b[4] - a[4]) * w;
  const q = bskW(a[1], a[2], Math.cos(g) * a[3], Math.sin(g) * a[3]);
  f.tx = q.x;
  f.ty = q.y;
  const c = f.m.typeId === 'aelvyr' ? f.m.aelCast : f.m.bsCast;
  if (c) c.dir = Math.atan2(q.x - f.m.x, q.y - feetY(f.m));
}
function bsFxBeam3(h, f, u, k, th) {
  if (f.zug) bsFegt3(f, u);
  bsPt3(f.m, f.at || 'emit', _b3P);
  _b3P2.set(f.tx * U3, 0.4, f.ty * U3);
  _b3D.subVectors(_b3P2, _b3P);
  const full = _b3D.length();
  _b3D.divideScalar(full || 1);
  const grow = Math.min(1, u / 0.18);
  const fade = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
  const len = full * grow;
  if (th.beam === 'ground') {
    bsFxQuake3(h, f, u, k, th, full, fade);
    return;
  }
  if (th.bolt) {
    _b3N.copy(_b3P).addScaledVector(_b3D, len);
    bsBolt3(h, _b3P, _b3N, th, 0.06, 0.95 * fade, 9);
    if (Math.random() < 0.6) bsBolt3(h, _b3P, _b3N, th, 0.03, 0.7 * fade, 7);
  } else {
    const shells = [[2.4, th.dark, 0.18], [1.5, th.mid, 0.3], [0.7, th.mid, 0.45], [0.28, th.core, 0.6]];
    const wd = f.wide || 1;
    shells.forEach(([r0, col, op], i) => {
      const r = r0 * wd;
      const o = fx3Take(h, 'coneG');
      o.position.copy(_b3P).addScaledVector(_b3D, len / 2);
      o.scale.set(r * (0.9 + 0.1 * Math.sin(u * 30 + i)), Math.max(0.01, len), r * (0.9 + 0.1 * Math.cos(u * 27 + i)));
      o.quaternion.setFromUnitVectors(_b3Y, _b3N.copy(_b3D).negate());
      o.rotateY(u * (2 + i));
      o.material.color.set(col);
      o.material.opacity = op * fade;
    });
  }
  for (const q of bsSeed3(f, 'sd', 36, () => ({ o: Math.random(), a: Math.random() * 6.3, r: Math.random(), s: 0.35 + Math.random() * 0.6, c: Math.random() }))) {
    const v = (q.o + u * 1.7) % 1;
    if (v > grow) continue;
    const rr = q.r * 2.2 * v * (f.wide || 1);
    const px = _b3P.x + _b3D.x * full * v + Math.cos(q.a) * rr * Math.abs(_b3D.z);
    const pz = _b3P.z + _b3D.z * full * v - Math.cos(q.a) * rr * Math.abs(_b3D.x);
    const py = _b3P.y + _b3D.y * full * v + Math.sin(q.a) * rr;
    bsSprite3(h, px, Math.max(0.1, py), pz, q.s * (0.7 + v) * (th.tex === 'flame' ? 1.6 : 1), q.c < 0.5 ? th.tex : 'disc', q.c < 0.3 ? th.core : th.mid, 0.75 * fade * (1 - v * 0.4));
  }
  for (const q of bsSeed3(f, 'db', 7, () => ({ o: Math.random(), a: Math.random() * 6.3, r: Math.random(), sp: Math.random() * 6 }))) {
    const v = (q.o + u * 1.2) % 1;
    if (v > grow) continue;
    const rr = q.r * 1.2 * v;
    bsDebris3(h, th, _b3P.x + _b3D.x * full * v + Math.cos(q.a) * rr, Math.max(0.15, _b3P.y + _b3D.y * full * v + Math.sin(q.a) * rr), _b3P.z + _b3D.z * full * v, 0.35, u * 8 + q.sp, (q.sp * 3) | 0, fade);
  }
  bsSprite3(h, _b3P.x, _b3P.y, _b3P.z, 1.5, 'disc', th.mid, 0.45 * fade);
  if (grow >= 1) {
    for (const q of bsSeed3(f, 'end', 9, () => ({ a: Math.random() * 6.3, o: Math.random(), up: 1 + Math.random() * 2.5 }))) {
      const v = (q.o + u * 1.4) % 1;
      bsSmoke3(h, _b3P2.x + Math.cos(q.a) * v * 2.2, 0.3 + v * q.up, _b3P2.z + Math.sin(q.a) * v * 2.2, 0.8 + v * 1.6, th.dark, 0.4 * (1 - v) * fade);
    }
  }
}
// Bodenwelle: vom Boss aus brechen nacheinander Zacken (Fels, Eis, Knochen) aus dem Boden, Brocken und Staub fliegen
function bsFxQuake3(h, f, u, k, th, full, fade) {
  const m = f.m;
  const x0 = m.x * U3, z0 = feetY(m) * U3;
  const dx = f.tx * U3 - x0, dz = f.ty * U3 - z0;
  const L = hyp(dx, dz) || 1;
  const ux = dx / L, uz = dz / L;
  const n = 11;
  const sd = bsSeed3(f, 'qk', n * 2, () => ({ o: (Math.random() - 0.5) * 1.4, s: 0.7 + Math.random() * 0.6, r: Math.random() * 6, t: Math.random() * 0.4 - 0.2 }));
  for (let i = 0; i < n * 2; i++) {
    const q = sd[i];
    const d = 1.2 + ((i >> 1) / (n - 1)) * (L - 1.2);
    const t0 = ((i >> 1) / n) * 0.35;
    const v = (u - t0) / 0.6;
    if (v < 0 || v > 1) continue;
    const up = v < 0.25 ? easeOut(v / 0.25) : 1 - Math.max(0, (v - 0.55) / 0.45);
    const px = x0 + ux * d - uz * q.o, pz = z0 + uz * d + ux * q.o;
    const hgt = (1.5 + 1.1 * q.s) * up;
    if (th.deb === 'ice' || th.deb === 'bone') {
      const o = fx3Take(h, th.deb === 'ice' ? 'zacke' : 'cone');
      o.position.set(px, hgt * 0.5 - 0.1, pz);
      o.scale.set(0.35 * q.s, Math.max(0.01, hgt), 0.35 * q.s);
      o.rotation.set(q.t, th.deb === 'ice' ? q.r : 0, q.t * 0.7);
      o.material.color.set(th.debCol[i % 2]);
      o.material.opacity = 1;
    } else {
      const o = fx3Take(h, 'rockcol');
      o.position.set(px, hgt * 0.5 - 0.15, pz);
      o.scale.set(0.55 * q.s, Math.max(0.01, hgt), 0.55 * q.s);
      o.rotation.set(q.t, q.r, q.t * 0.6);
      o.material.color.set(th.debCol[i % 2]);
    }
    if (i % 2 === 0 && v < 0.5) {
      bsSmoke3(h, px, 0.3 + v * 1.2, pz, 1 + v * 2, th.dark, 0.5 * (1 - v * 2));
      bsSprite3(h, px, 0.3 + hgt * 0.6, pz, 0.6, th.tex, th.mid, 0.8 * (1 - v * 2));
    }
    if (i % 4 === 0 && v < 0.6) bsDebris3(h, th, px + Math.cos(q.r) * v * 1.5, 0.3 + 2.5 * v - 4 * v * v, pz + Math.sin(q.r) * v * 1.5, 0.3, v * 8 + q.r, i, 1 - v);
  }
}
// Geschoss vom Himmel und Einschlag (statt der Meteore)
function bsFxFall3(h, f, u, th) {
  const fall = f.fall;
  const x = f.x * U3, z = f.y * U3;
  if (u < fall) {
    const q = u / fall;
    const y = 0.2 + (1 - q * q) * 12;
    const ox = (1 - q * q) * 2.2;
    const px = x + ox, pz = z - ox * 0.4, py = y + 0.6;
    if (th.proj === 'bolt') {
      // Blitz: erst glimmt es am Himmel, kurz vor dem Einschlag fährt er herab
      bsSprite3(h, x, 12, z, 2.5, 'disc', th.mid, 0.25 + 0.3 * q);
      if (q > 0.55) {
        _b3P.set(x + (Math.random() - 0.5), 13, z);
        _b3P2.set(x, 0.2, z);
        bsBolt3(h, _b3P, _b3P2, th, 0.08, 1, 10);
      }
    } else if (th.proj === 'ice' || th.proj === 'spear') {
      const eis = th.proj === 'ice', o = fx3Take(h, eis ? 'splitter' : 'coneG');
      o.position.set(px, py, pz);
      o.scale.set(eis ? 0.38 : 0.45, 2.4, eis ? 0.38 : 0.45);
      o.rotation.set(Math.PI, 0, 0.18);
      o.material.color.set(eis ? th.debCol[0] : th.mid);
      o.material.opacity = eis ? 1 : 0.95;
      for (let i = 1; i <= 4; i++) bsSprite3(h, px + i * 0.32, py + 1.2 + i * 0.95, pz - i * 0.12, 0.9 - i * 0.12, 'disc', i < 2 ? th.core : th.mid, 0.5 - i * 0.08);
    } else if (th.proj === 'skull') {
      const o = fx3Take(h, 'skull');
      o.position.set(px, py, pz);
      o.scale.setScalar(2.2);
      o.rotation.set(0, Math.PI / 2, -0.9);
      o.userData.eyeMat.color.set(th.mid);
      for (let i = 1; i <= 6; i++) bsSprite3(h, px + i * 0.3, py + 0.6 + i * 0.6, pz - i * 0.1, 1.3 - i * 0.12, 'flame', th.mid, 0.6 - i * 0.07);
    } else if (th.proj === 'blob') {
      const o = fx3Take(h, 'ball');
      o.position.set(px, py, pz);
      o.scale.set(0.75, 0.85, 0.75);
      o.material.color.set(th.debCol[0]);
      o.material.opacity = 0.9;
      for (let i = 1; i <= 5; i++) bsSprite3(h, px + i * 0.3, py + 0.8 + i * 0.7, pz - i * 0.1, 0.8 - i * 0.1, 'disc', th.mid, 0.45 - i * 0.07);
    } else {
      const o = fx3Rock(h, 'rock', px, py, pz, 0.85, 0.75, 0.8, th.debCol[0]);
      o.rotation.set(u * 5, u * 3, 0);
      const fire = th.proj === 'fire';
      for (let i = 1; i <= 6; i++) bsSprite3(h, px + i * 0.32, py + 0.6 + i * 0.75, pz - i * 0.1, (fire ? 1.6 : 1.1) - i * 0.15, fire ? 'flame' : 'disc', fire ? (i < 3 ? th.core : th.mid) : th.dark, (fire ? 0.75 : 0.35) - i * 0.07);
    }
    const sh = fx3Take(h, 'planeN');
    fx3Ground(sh, f.x, f.y, 0.4 + q * 1.3, 0.05, 'disc');
    fx3Color(sh, '#120c0a', 0.2 + q * 0.3);
    return;
  }
  const tt = u - fall;
  const v = tt / (f.dur - fall);
  bsSeed3(f, 'sd', 12, () => ({ a: Math.random() * 6.3, sp: 2 + Math.random() * 4, up: 2 + Math.random() * 5, s: 0.25 + Math.random() * 0.3, r: Math.random() * 6 })).forEach((q, i) => {
    const y = 0.3 + q.up * tt - 9 * tt * tt;
    if (y < 0) return;
    bsDebris3(h, th, x + Math.cos(q.a) * q.sp * tt, y, z + Math.sin(q.a) * q.sp * tt, q.s, tt * 10 + q.r, i, 1 - v);
  });
  for (const q of bsSeed3(f, 'sm', 6, () => ({ a: Math.random() * 6.3, d: 0.5 + Math.random() }))) bsSmoke3(h, x + Math.cos(q.a) * q.d * (1 + v * 2), 0.4 + v * 1.2, z + Math.sin(q.a) * q.d * (1 + v * 2), 1 + v * 1.8, th.dark, 0.45 * (1 - v));
  bsSprite3(h, x, 0.6, z, 2.6 * (1 - v * 0.5), th.tex === 'flame' ? 'flame' : 'disc', th.mid, 0.45 * (1 - v));
  if (th.proj === 'bolt' && v < 0.35) {
    _b3P.set(x, 12, z);
    _b3P2.set(x, 0.2, z);
    bsBolt3(h, _b3P, _b3P2, th, 0.06, 0.8 * (1 - v * 2.5), 8);
  }
}
// Druckwelle: Brocken, Staub und Funken fliegen flach nach außen (eine Wolke, keine Linie am Boden)
function bsFxBurst3(h, f, u, k, th) {
  const x = f.x * U3, z = f.y * U3;
  const R = f.r || 10;
  const e = easeOut(k);
  for (const q of bsSeed3(f, 'sm', 22, () => ({ a: Math.random() * 6.3, s: 0.8 + Math.random() * 1.3, y: 0.2 + Math.random() * 0.9, d: 0.5 + Math.random() * 0.5 }))) {
    const d = 1.2 + R * q.d * e;
    bsSmoke3(h, x + Math.cos(q.a) * d, q.y + e * 0.6, z + Math.sin(q.a) * d * 0.9, q.s * (0.7 + e * 1.6), q.d > 0.8 ? th.mid : th.dark, (q.d > 0.8 ? 0.25 : 0.45) * (1 - k));
  }
  bsSeed3(f, 'db', 14, () => ({ a: Math.random() * 6.3, d: 0.4 + Math.random() * 0.6, up: 2 + Math.random() * 4, s: 0.25 + Math.random() * 0.35, r: Math.random() * 6 })).forEach((q, i) => {
    const d = 0.8 + R * 0.8 * q.d * e;
    const y = 0.2 + q.up * u - 7 * u * u;
    if (y < 0) return;
    bsDebris3(h, th, x + Math.cos(q.a) * d, y, z + Math.sin(q.a) * d * 0.9, q.s, u * 7 + q.r, i, 1 - k * 0.6);
  });
  for (const q of bsSeed3(f, 'sp', 24, () => ({ a: Math.random() * 6.3, d: 0.5 + Math.random() * 0.5, up: 1 + Math.random() * 3 }))) {
    const d = 1 + R * 1.1 * q.d * e;
    const y = th.rise ? 0.3 + q.up * k * 2.5 : 0.3 + q.up * k * 2 - 4 * k * k;
    if (y < 0) continue;
    bsSprite3(h, x + Math.cos(q.a) * d, y, z + Math.sin(q.a) * d * 0.9, th.tex === 'flame' ? 0.6 : 0.24, th.tex, q.up > 2.5 ? th.core : th.mid, 0.9 * (1 - k));
  }
  if (th.bolt && k < 0.5 && Math.random() < 0.7) {
    const a0 = Math.random() * 6.3;
    _b3P.set(x, 0.5, z);
    _b3P2.set(x + Math.cos(a0) * R * e, 0.3, z + Math.sin(a0) * R * e);
    bsBolt3(h, _b3P, _b3P2, th, 0.04, 0.9, 6);
  }
}
// Brüllen: Dampf/Atem aus dem Maul, vom Boden springen kleine Brocken
function bsFxRoar3(h, f, u, k, th) {
  bsPt3(f.m, 'mouth', _b3P);
  const a = f.m.__k3 && actors3.get(f.m.__k3);
  const hd = a ? a.heading : 0;
  _b3D.set(Math.sin(hd), 0.35, Math.cos(hd)).normalize();
  for (const q of bsSeed3(f, 'sd', 12, () => ({ o: Math.random() * 0.6, s: 0.5 + Math.random() * 0.6, x: Math.random() - 0.5, y: Math.random() - 0.2 }))) {
    const v = (u - q.o) / 1.0;
    if (v < 0 || v > 1) continue;
    const d = v * 4.2;
    bsSmoke3(h, _b3P.x + _b3D.x * d + q.x * d * 0.6 * _b3D.z, _b3P.y + _b3D.y * d + (q.y + 0.4) * d * 0.4, _b3P.z + _b3D.z * d - q.x * d * 0.6 * _b3D.x, q.s * (0.6 + v * 2.2), th.mist ? th.mid : th.dark, (th.mist ? 0.22 : 0.3) * (1 - v));
  }
  const x = f.m.x * U3, z = feetY(f.m) * U3;
  bsSeed3(f, 'db', 10, () => ({ a: Math.random() * 6.3, d: 2 + Math.random() * 5, up: 1.5 + Math.random() * 2, s: 0.15 + Math.random() * 0.2, o: Math.random() * 0.5 })).forEach((q, i) => {
    const tt = u - q.o;
    if (tt < 0) return;
    const y = q.up * tt - 6 * tt * tt;
    if (y < 0) return;
    bsDebris3(h, th, x + Math.cos(q.a) * q.d, y + 0.1, z + Math.sin(q.a) * q.d, q.s, tt * 6, i, 1 - k);
  });
}
// Tod: je nach Thema zerfällt er in Brocken, Glut, Splitter oder Seelenfeuer, das Leuchten erlischt
function bsFxDeath3(h, f, u, k, th) {
  const a = f.a;
  const def = f.def;
  if (!a || !a.bones || !def) return;
  const pts = def.deathPts || ['core', 'mouth'];
  const sd = bsSeed3(f, 'sd', 24, (v, i) => ({ p: pts[i % pts.length], ox: (Math.random() - 0.5) * 1.2, oz: (Math.random() - 0.5) * 1.2, a: Math.random() * 6.3, sp: 1 + Math.random() * 3.5, up: 2 + Math.random() * 5, s: 0.2 + Math.random() * 0.35, r: Math.random() * 6 }));
  if (!f.base) f.base = sd.map((q) => bsPtA3(a, def, q.p, new THREE.Vector3()).add(_b3N.set(q.ox, 0, q.oz)));
  // seit 15.96: beim Versinken der Leiche nur Staub, der am Boden aufquillt (kein zweites Zerbersten)
  if (f.soft) {
    for (let i = 0; i < 6; i++) {
      const p = f.base[i];
      const v = Math.min(1, u / 0.9 + i * 0.04);
      bsSmoke3(h, p.x + Math.cos(sd[i].a) * 0.6 * v, 0.25 + 0.6 * v, p.z + Math.sin(sd[i].a) * 0.6 * v, 1.4 + 2.2 * v, th.dark, 0.32 * Math.sin(Math.PI * Math.min(1, u / Math.max(0.5, f.dur))));
    }
    return;
  }
  sd.forEach((q, i) => {
    const p = f.base[i];
    if (th.rise) {
      // Glut und Seelenfeuer steigen auf
      const y = p.y + q.up * u * 0.6;
      bsSprite3(h, p.x + Math.cos(q.a) * q.sp * u * 0.4, y, p.z + Math.sin(q.a) * q.sp * u * 0.4, (th.tex === 'flame' ? 0.9 : 0.4) * (1 - k * 0.5), th.tex, i % 3 ? th.mid : th.core, 0.8 * (1 - k));
      return;
    }
    const y = p.y + q.up * u - 9 * u * u;
    if (y < 0.05) return;
    bsDebris3(h, th, p.x + Math.cos(q.a) * q.sp * u, y, p.z + Math.sin(q.a) * q.sp * u, q.s, u * 8 + q.r, i, 1 - k);
    if (i % 3 === 0) bsSprite3(h, p.x + Math.cos(q.a) * q.sp * u, Math.max(0.1, y + 0.2), p.z + Math.sin(q.a) * q.sp * u, 0.3, th.tex, th.core, 0.8 * (1 - k));
  });
  if (u < 0.8) {
    const c = f.base[0];
    bsSmoke3(h, c.x, c.y, c.z, 2 + u * 4, th.dark, 0.4 * (1 - u / 0.8));
  }
}
// seit 14.81: Zacken brechen an einer Stelle aus dem Boden (Dornen, Ringe, Kreuz): Fels, Eis, Knochen, Giftblasen
function bsFxErupt3(h, f, u, k, th) {
  const x0 = f.x * U3, z0 = f.y * U3;
  const R = Math.max(0.8, (f.r || 70) * U3 * 0.6);
  const sd = bsSeed3(f, 'sp', f.n || 6, (v, i) => ({ a: i * 2.4 + Math.random(), d: i ? 0.35 + Math.random() * 0.65 : 0, s: 0.75 + Math.random() * 0.5, t: (Math.random() - 0.5) * 0.5, o: Math.random() * 0.12 }));
  sd.forEach((q, i) => {
    const v = (u - q.o) / Math.max(0.3, f.dur - q.o);
    if (v < 0 || v > 1) return;
    const up = v < 0.12 ? easeOut(v / 0.12) : 1 - Math.max(0, (v - 0.6) / 0.4);
    const px = x0 + Math.cos(q.a) * q.d * R, pz = z0 + Math.sin(q.a) * q.d * R;
    const hgt = (i ? 1.3 : 2.1) * q.s * up * (f.big || 1);
    if (th.deb === 'blob') {
      // Giftblasen quellen auf und platzen
      const o = fx3Take(h, 'ball');
      const r = 0.35 * q.s * up * (f.big || 1);
      o.position.set(px, r * 0.8, pz);
      o.scale.set(r, r * 0.85, r);
      o.material.color.set(th.debCol[i % 2]);
      o.material.opacity = 0.85 * (1 - Math.max(0, v - 0.7) / 0.3);
      if (v > 0.5) bsSmoke3(h, px, 0.4 + v, pz, 0.8 + v, th.mid, 0.3 * (1 - v));
    } else if (th.deb === 'ice' || th.deb === 'bone') {
      const o = fx3Take(h, th.deb === 'ice' ? 'zacke' : 'cone');
      o.position.set(px, hgt * 0.5 - 0.1, pz);
      o.scale.set(0.38 * q.s, Math.max(0.01, hgt), 0.38 * q.s);
      o.rotation.set(q.t, th.deb === 'ice' ? q.a : 0, q.t * 0.8);
      o.material.color.set(th.debCol[i % 2]);
      o.material.opacity = 1;
    } else {
      const o = fx3Take(h, 'rockcol');
      o.position.set(px, hgt * 0.5 - 0.15, pz);
      o.scale.set(0.55 * q.s, Math.max(0.01, hgt), 0.55 * q.s);
      o.rotation.set(q.t, q.a, q.t * 0.6);
      o.material.color.set(th.debCol[i % 2]);
      if (th.rise && v < 0.7) bsSprite3(h, px, hgt + 0.2, pz, 0.9, 'flame', i % 2 ? th.mid : th.core, 0.7 * (1 - v));
    }
    if (v < 0.35) bsSmoke3(h, px, 0.3 + v * 1.5, pz, 0.9 + v * 2.2, th.dark, 0.45 * (1 - v * 2.8));
  });
  if (u < 0.5) for (const q of bsSeed3(f, 'db', 5, () => ({ a: Math.random() * 6.3, sp: 1.5 + Math.random() * 2.5, up: 3 + Math.random() * 3, r: Math.random() * 6 }))) {
    const y = 0.3 + q.up * u - 9 * u * u;
    if (y > 0) bsDebris3(h, th, x0 + Math.cos(q.a) * q.sp * u, y, z0 + Math.sin(q.a) * q.sp * u, 0.25, u * 9 + q.r, (q.r * 3) | 0, 1 - u * 2);
  }
  if (th.bolt && u < 0.3 && Math.random() < 0.6) {
    _b3P.set(x0, 0.2, z0);
    _b3P2.set(x0 + (Math.random() - 0.5) * 2, 2.5 + Math.random() * 2, z0 + (Math.random() - 0.5) * 2);
    bsBolt3(h, _b3P, _b3P2, th, 0.04, 0.9, 6);
  }
}
// Sog: Staub, Funken und Brocken kreisen von außen zum Boss
function bsFxVortex3(h, f, u, k, th) {
  const m = f.m;
  const x0 = m.x * U3, z0 = feetY(m) * U3;
  const R = f.R || 9;
  const fade = k > 0.85 ? (1 - k) / 0.15 : Math.min(1, u / 0.3);
  bsSeed3(f, 'sd', 30, (v, i) => ({ a: Math.random() * 6.3, o: Math.random(), s: 0.6 + Math.random() * 0.9, y: 0.2 + Math.random() * 1.6, c: i % 5 })).forEach((q, i) => {
    const v = (q.o + u * 0.55) % 1;
    const r = R * (1 - v);
    const a = q.a + v * 4.2;
    const px = x0 + Math.cos(a) * r, pz = z0 + Math.sin(a) * r * 0.9;
    const py = q.y * (0.4 + 0.6 * (1 - v)) + v * 1.2;
    if (q.c === 0) bsDebris3(h, th, px, py, pz, 0.28, u * 6 + q.a, i, fade);
    else if (q.c < 3) bsSmoke3(h, px, py, pz, q.s * (0.6 + (1 - v)), q.c === 1 ? th.dark : th.mid, (q.c === 1 ? 0.35 : 0.2) * fade * Math.sin(Math.PI * v));
    else bsSprite3(h, px, py, pz, th.tex === 'flame' ? 0.5 : 0.22, th.tex, i % 2 ? th.mid : th.core, 0.85 * fade);
  });
}
// Kettenblitz: vom Boss zum ersten Ziel, dann von Ziel zu Ziel (Blitze im Farbton des Bosses)
const _b3Ch = new THREE.Vector3();
function bsFxChain3(h, f, u, k, th) {
  const pts = f.pts || [];
  if (!pts.length) return;
  const fade = 1 - k;
  bsPt3(f.m, f.at || 'emit', _b3P);
  let ax = _b3P.x, ay = _b3P.y, az = _b3P.z;
  pts.forEach(([x, y], i) => {
    if (u < i * 0.06) return;
    _b3Ch.set(ax, ay, az);
    _b3P2.set(x * U3, 1.0, y * U3);
    bsBolt3(h, _b3Ch, _b3P2, th, 0.05, 0.95 * fade, 8);
    if (Math.random() < 0.5) bsBolt3(h, _b3Ch, _b3P2, th, 0.025, 0.7 * fade, 6);
    bsSprite3(h, _b3P2.x, 1.0, _b3P2.z, 1.6, 'disc', th.mid, 0.5 * fade);
    bsSprite3(h, _b3P2.x, 0.4, _b3P2.z, 0.5, 'spark', th.core, 0.9 * fade);
    ax = _b3P2.x; ay = 1.0; az = _b3P2.z;
  });
}
// Staubspur beim Sturmangriff
function bsFxTrail3(h, f, u, k, th) {
  const m = f.m;
  const x = m.x * U3, z = feetY(m) * U3;
  const sd = bsSeed3(f, 'sd', 14, () => ({ s: 0.8 + Math.random() }));
  if (!f.pts) f.pts = [];
  if (!f.last || u - f.last > 0.05) {
    f.pts.push([x, z, u]);
    f.last = u;
    if (f.pts.length > 14) f.pts.shift();
  }
  f.pts.forEach(([px, pz, t0], i) => {
    const v = Math.min(1, (u - t0) / 0.7);
    bsSmoke3(h, px, 0.3 + v * 0.8, pz, sd[i % sd.length].s * (0.8 + v * 1.5), th.dark, 0.4 * (1 - v));
    if (i % 2 === 0) bsSprite3(h, px, 0.3 + v, pz, th.tex === 'flame' ? 0.8 : 0.3, th.tex, th.mid, 0.6 * (1 - v));
  });
}
if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: bossFx3 });

// --- Anbindung an den Kampf (gegner.js, endboss.js, effekte.js) -----------------------------------------------
function bsRoarFx3(m) {
  bsAddFx3({ kind: 'roar', m, th: bsTheme3(m), dur: 1.6 });
  if (typeof shakeScreen === 'function') shakeScreen(6);
}
// Ankündigung eines Endboss-Angriffs (Host und Mitspieler): Pose merken, Effekte anlegen. Gibt true zurück, wenn der
// gewöhnliche Meteor-Fall entfallen soll (in 3D fallen dann die Geschosse des Bosses).
function bossTelegraph(m, kind, circles, inner, delay) {
  const now = game.time;
  let dir = null;
  if ((kind === 'line' || kind === 'buster' || kind === 'charge' || kind === 'leap') && circles.length) {
    const end = circles[circles.length - 1];
    dir = Math.atan2(end.x - m.x, end.y - feetY(m));
  } else if ((kind === 'fan' || kind === 'chain' || kind === 'pools') && circles.length) {
    // seit 14.81: Kegel, Kettenblitz, Lachen zur Mitte der Ziele
    let x = 0, y = 0;
    for (const c of circles) { x += c.x; y += c.y; }
    dir = Math.atan2(x / circles.length - m.x, y / circles.length - feetY(m));
  } else if (kind === 'pull' && m.target && !m.target.dead) dir = Math.atan2(m.target.x - m.x, m.target.y - m.y);
  m.bsCast = { kind, t0: now, d: delay, dir };
  if (!V3.on) return false;
  const th = bsTheme3(m);
  const def = BOSS3[m.typeId];
  if (bsTelegraphX3(m, kind, circles, inner, delay, th, def)) return true;
  if (kind === 'line' && circles.length) {
    const end = circles[circles.length - 1];
    bsAddFx3({ kind: 'charge', m, th, at: 'emit', dur: delay });
    later(delay, () => bsAddFx3({ kind: 'beam', m, th, at: 'emit', tx: end.x + (end.x - m.x) * 0.08, ty: end.y + (end.y - feetY(m)) * 0.08, dur: 0.95 }));
  } else if (kind === 'meteor') {
    bsAddFx3({ kind: 'charge', m, th, at: def.skyAt || 'emit', dur: Math.min(1.2, delay), big: 1.3 });
    for (const c of circles) later(Math.max(0, delay - 0.55), () => bsAddFx3({ kind: 'fall', th, x: c.x, y: c.y, fall: 0.55, dur: 1.5 }));
    return true;
  } else if (kind === 'nova') {
    bsAddFx3({ kind: 'charge', m, th, at: 'core', dur: delay, big: 1.6 });
    later(delay, () => {
      bsAddFx3({ kind: 'burst', th, x: m.x, y: feetY(m), r: 13, dur: 1.2 });
      shakeScreen(9);
    });
  } else if (kind === 'slam') later(delay, () => bsAddFx3({ kind: 'burst', th, x: m.x, y: feetY(m), r: 8, dur: 0.9 }));
  else if (kind === 'buster' && circles.length) {
    const c = circles[0];
    bsAddFx3({ kind: 'charge', m, th, at: 'weapon', dur: delay });
    later(delay, () => bsAddFx3({ kind: 'burst', th, x: c.x, y: c.y, r: 4, dur: 0.8 }));
  } else if (kind === 'leap') later(delay + 0.3, () => bsAddFx3({ kind: 'burst', th, x: m.x, y: feetY(m), r: 7, dur: 0.8 }));
  else if (kind === 'charge') later(delay, () => bsAddFx3({ kind: 'trail', m, th, dur: 1.0 }));
  else if (kind === 'doom') {
    later(0.2, () => bsAddFx3({ kind: 'burst', th, x: m.homeX, y: m.homeY, r: 6, dur: 0.9 }));
    bsAddFx3({ kind: 'charge', m, th, at: def.skyAt || 'core', dur: delay, big: 2 });
    later(delay, () => {
      bsAddFx3({ kind: 'burst', th, x: m.homeX, y: m.homeY + 10, r: 16, dur: 1.4 });
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + Math.random() * 0.5;
        const d = 180 + Math.random() * 300;
        later(Math.random() * 0.5, () => bsAddFx3({ kind: 'fall', th, x: m.homeX + Math.cos(a) * d, y: m.homeY + Math.sin(a) * d, fall: 0.45, dur: 1.3 }));
      }
    });
  }
  return false;
}
// seit 14.81: Angriffe der Instanz- und Höllenthron-Bosse (instanzen.js, hoellenthron.js) in 3D, je im Thema des
// Bosses. Alles, was den Boden trifft, bricht aus ihm hervor oder fällt herab (keine Ringe, keine Lichtsäulen). Gibt
// true zurück, wenn der Angriff hier ganz behandelt ist.
function bsTelegraphX3(m, kind, circles, inner, delay, th, def) {
  const fy = feetY(m);
  const falls = (list, at, proj) => {
    const t2 = proj ? Object.assign({}, th, { proj }) : th;
    for (const c of list) later(Math.max(0, at), () => bsAddFx3({ kind: 'fall', th: t2, x: c.x, y: c.y, fall: 0.5, dur: 1.4 }));
  };
  const erupt = (c, r, big, at = delay) => later(Math.max(0, at), () => bsAddFx3({ kind: 'erupt', th, x: c.x, y: c.y, r, big, n: big > 1 ? 7 : 5, dur: 1.3 }));
  switch (kind) {
    case 'fan': {
      bsAddFx3({ kind: 'charge', m, th, at: 'emit', dur: delay });
      if (th.beam === 'ground') {
        for (const c of circles.slice(-4)) later(delay, () => bsAddFx3({ kind: 'quake', m, th, tx: c.x, ty: c.y, dur: 1.0 }));
      } else {
        let x = 0, y = 0;
        const far = circles.slice(-4);
        for (const c of far) { x += c.x; y += c.y; }
        later(delay, () => bsAddFx3({ kind: 'beam', m, th, at: 'emit', tx: x / far.length, ty: y / far.length, wide: 1.9, dur: 0.95 }));
      }
      return true;
    }
    case 'spikes':
      bsAddFx3({ kind: 'charge', m, th, at: 'core', dur: delay });
      later(delay, () => bsAddFx3({ kind: 'burst', th, x: m.x, y: fy, r: 5, dur: 0.7 }));
      for (const c of circles) erupt(c, c.r, 1);
      return true;
    case 'rain':
      bsAddFx3({ kind: 'charge', m, th, at: def.skyAt || 'emit', dur: Math.min(1.2, delay), big: 1.3 });
      falls(circles, delay - 0.5);
      return true;
    case 'pools':
      bsAddFx3({ kind: 'charge', m, th, at: 'emit', dur: delay });
      falls(circles, delay - 0.5, th.deb === 'blob' ? 'blob' : th.proj === 'bolt' ? 'blob' : th.proj);
      return true;
    case 'cross': {
      bsAddFx3({ kind: 'charge', m, th, at: 'weapon', dur: delay });
      later(delay, () => bsAddFx3({ kind: 'burst', th, x: m.x, y: fy, r: 5, dur: 0.8 }));
      for (let a = 0; a < 4; a++) {
        const c = circles[Math.min(circles.length - 1, a * 5 + 4)];
        if (c) later(delay, () => bsAddFx3({ kind: 'quake', m, th, tx: c.x, ty: c.y, dur: 1.0 }));
      }
      return true;
    }
    case 'pull':
      bsAddFx3({ kind: 'charge', m, th, at: 'core', dur: delay, big: 1.3 });
      bsAddFx3({ kind: 'vortex', m, th, R: Math.min(14, (circles[0] ? circles[0].r : 380) * U3), dur: delay + 0.5 });
      return true;
    case 'chain': {
      bsAddFx3({ kind: 'charge', m, th, at: 'emit', dur: delay });
      const pts = circles.map((c) => [c.x, c.y]);
      later(delay, () => {
        bsAddFx3({ kind: 'chainfx', m, th, at: 'emit', pts, dur: 0.5 });
        for (const c of circles) bsAddFx3({ kind: 'burst', th, x: c.x, y: c.y, r: 3, dur: 0.6 });
      });
      return true;
    }
    case 'ringout':
    case 'qring': {
      const c0 = circles[0];
      bsAddFx3({ kind: 'charge', m, th, at: 'core', dur: delay, big: 1.5 });
      later(delay, () => bsAddFx3({ kind: 'burst', th, x: m.x, y: fy, r: 13, dur: 1.2 }));
      const n = kind === 'qring' ? 10 : 8;
      const R0 = (inner + Math.min(c0.r, 700)) / 2;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.3;
        erupt({ x: c0.x + Math.cos(a) * R0, y: c0.y + Math.sin(a) * R0 * 0.8 }, 90, 1.2);
      }
      return true;
    }
    case 'core':
    case 'qcore': {
      const c0 = circles[0];
      bsAddFx3({ kind: 'charge', m, th, at: 'core', dur: delay, big: 1.8 });
      later(delay, () => bsAddFx3({ kind: 'burst', th, x: c0.x, y: c0.y, r: Math.min(16, c0.r * U3 * 0.8), dur: 1.2 }));
      const n = kind === 'qcore' ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        erupt({ x: c0.x + Math.cos(a) * c0.r * 0.55, y: c0.y + Math.sin(a) * c0.r * 0.45 }, 100, 1.3);
      }
      return true;
    }
    case 'ult':
    case 'quarter': {
      // Vernichtung des Instanzbosses bzw. Viertelschlag: aufsteigen, Kraft sammeln, Brocken fallen überall, wo es
      // nicht sicher ist
      const [big, ...safe] = circles;
      const safeQ = kind === 'quarter' && inner < 0 ? -inner - 1 : -1;
      bsAddFx3({ kind: 'charge', m, th, at: def.skyAt || 'core', dur: delay, big: 2 });
      later(Math.min(0.3, delay * 0.1), () => bsAddFx3({ kind: 'burst', th, x: m.x, y: fy, r: 6, dur: 0.9 }));
      const spots = [];
      for (let tries = 0; spots.length < 10 && tries < 80; tries++) {
        const a = Math.random() * Math.PI * 2;
        const d = 120 + Math.random() * (kind === 'quarter' ? 620 : 480);
        const p = { x: big.x + Math.cos(a) * d, y: big.y + Math.sin(a) * d * 0.8 };
        if (safe.some((s2) => hyp(s2.x - p.x, s2.y - p.y) < s2.r + 50)) continue;
        if (safeQ >= 0 && typeof htSector === 'function' && htSector(p.x - big.x, (p.y - big.y) * 1.2) === safeQ) continue;
        spots.push(p);
      }
      later(delay, () => bsAddFx3({ kind: 'burst', th, x: m.x, y: fy, r: 16, dur: 1.4 }));
      for (const p of spots) later(delay - 0.45 + Math.random() * 0.5, () => bsAddFx3({ kind: 'fall', th, x: p.x, y: p.y, fall: 0.45, dur: 1.3 }));
      return true;
    }
    case 'volley':
      bsAddFx3({ kind: 'burst', th, x: m.x, y: fy, r: 4, dur: 0.7 });
      return true;
    default:
      return false;
  }
}
// Geschossring (instanzen.js, Salve der Dungeon-Bosse): nur Pose und kleine Druckwelle
function bossVolley3(m) {
  bossTelegraph(m, 'volley', [], 0, 0.12);
}
// Brüllen beim Phasenwechsel (raidRoarFx, auch beim Mitspieler)
function bossRoar(m) {
  m.bsRoar = game.time;
  bsRoarFx3(m);
  bsAddFx3({ kind: 'burst', th: bsTheme3(m), x: m.x, y: feetY(m), r: 8, dur: 1.2 });
}
// Verwandlung (Abaddor, zweite Form; hoellenthron.js): Brüllen, Glutsturm und Druckwelle in 3D statt Bildschirmblitz
function bossTransform3(m) {
  bossRoar(m);
  const th = bsTheme3(m);
  bsAddFx3({ kind: 'burst', th, x: m.x, y: feetY(m), r: 15, dur: 1.5 });
  bsAddFx3({ kind: 'vortex', m, th, R: 7, dur: 1.4 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    later(0.1 * i, () => bsAddFx3({ kind: 'erupt', th, x: m.x + Math.cos(a) * 210, y: feetY(m) + Math.sin(a) * 170, r: 90, big: 1.2, n: 5, dur: 1.4 }));
  }
}
// Tod: längere Leiche (eigene Todesanimation), Blickrichtung behalten
function bossCorpse(m, e) {
  e.dur = 4.6;
  const a = m.__k3 && actors3.get(m.__k3);
  if (a) e.heading3 = a.heading;
  if (typeof shakeScreen === 'function') shakeScreen(9);
}
// Leiche in 3D (syncCorpse3): Todesanimation, ab 1,6 s zerfällt er (Thema), am Ende versinkt er.
// seit 15.96: Er liegt danach still (die Leiche bleibt länger, BS_TOD3.dur) und versinkt erst dann – langsam und nur um
// seine Dicke, unter einer zweiten, ruhigeren Staubwolke. Vorher sank er schon ab 3,2 s um die halbe Höhe in den
// Boden (auch noch während des Umfallens), offene Flügel blieben dabei über dem Boden stehen.
const BS_TOD3 = { dur: 6.2, sinkAt: 4.5, sinkDur: 1.5, depth: 0.3 };
// Am Ende versinkt die Leiche; ein Großdrache liegt höher (Rücken, Hörner) und muss tiefer hinunter, bis nichts mehr übersteht
function bsSinkt3(a, u) {
  const sink = bsSmooth3((u - BS_TOD3.sinkAt) / BS_TOD3.sinkDur);
  if (sink > 0) a.group.position.y -= sink * a.model.height * a.model.scale * (a.model.gd ? 0.5 : BS_TOD3.depth);
}
function bossCorpse3(a, e) {
  if (e.heading3 != null) a.heading = e.heading3;
  if (!e.bsDur3) {
    e.bsDur3 = true;
    e.dur = Math.max(e.dur || 0, BS_TOD3.dur);
  }
  const dt = Math.min(0.1, Math.max(0, game.time - (a.bsT ?? game.time)));
  a.bsT = game.time;
  const S = bossAnim3(a, e, dt || 1 / 60, true);
  const def = BOSS3[a.model.boss3];
  const u = game.time - e.start;
  if (u > 1.6 && !e.bsDust) {
    e.bsDust = true;
    bsAddFx3({ kind: 'death', a, def, th: BS_FXT3[def.fx] || BS_FXT3.erde, dur: 1.8 });
    if (typeof shakeScreen === 'function') shakeScreen(7);
  }
  if (u > BS_TOD3.sinkAt - 0.2 && !e.bsDust2) {
    e.bsDust2 = true;
    bsAddFx3({ kind: 'death', a, def, th: BS_FXT3[def.fx] || BS_FXT3.erde, dur: BS_TOD3.sinkDur + 0.3, soft: true });
  }
  bsSinkt3(a, u);
  if (a.mats.glow && u > 1.6) a.mats.glow.color.setScalar(Math.max(0.3, 0.9 - (u - 1.6) * 0.5));
  if (a.mats.lit) a.mats.lit.emissive.setRGB(0, 0, 0);
  return S;
}
