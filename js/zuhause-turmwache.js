'use strict';
// =====================================================================
// Besatzung der Türme (seit 16.60)
//
// Haltung und Bewegung der Figuren auf den Türmen. Bis 16.59 stand auf jedem Pfeilturm dieselbe einfache Wache, Frost- und
// Feuerturm waren leer. Seit 16.62 kommen die Körper aus zuhause-besatzung.js (von Hand gebaut), vorher aus dem Baukasten
// der Spielfiguren.
// - Pfeilturm: Waldläufer → Armbruster → Burgwache → Festungswache im Wolfspelz → Königsgarde. Er kurbelt die Winde mit
//   beiden Händen, legt an, zielt und fängt den Rückstoß ab.
// - Frostturm: Eismagierin, hält den Kristall mit erhobener Hand in der Schwebe und stößt beim Schuss den Stab zum Ziel.
// - Feuerturm: Feuerhüter mit Lederschürze und Schürhaken, der in der Glut stochert und sie zum Ziel schleudert.
// Modelle: twModell3 (eines je Art und Stufe, gemeinsam für alle Türme), Haltung je Bild: twHaltung3. Aufgerufen aus
// ztTuerme3 (zuhause-turmkraft.js). 2D (zuhause-tuerme2d.js): zt2Wache gemalt, die beiden anderen aus denselben Modellen (zt2wFigur).
// =====================================================================

const TURMW = {
  // Größe der Figuren je Turmart (Modell etwa 1,5 hoch) und fertige Modelle (gen: Zeichenkontext, siehe twModell3)
  gr: [0.8, 0.78, 0.78], modelle: new Map(), gen: -1
};

// --- Modelle und Figuren ----------------------------------------------------------------------------------------------------------
// Modell je Art und Stufe (Körper aus zuhause-besatzung.js): ein Zeichenaufruf für Körper und Gesicht, einer für den Umriss
// (eigene, verschweißte Hülle nur um die großen Teile) und einer für alles, was leuchtet. fein: runde Teile feiner
function twModell3(ai, st, fein) {
  if (TURMW.gen !== (V3.ctxGen || 0)) {
    TURMW.modelle.clear();
    TURMW.gen = V3.ctxGen || 0;
  }
  const key = ai * 10 + st + (fein ? 100 : 0);
  let m = TURMW.modelle.get(key);
  if (m) return m;
  const b = new Bake3(true);
  const alt = GEO3_LOD;
  let info;
  GEO3_LOD = fein ? 1 : 0.6;
  try {
    info = (ai === 1 ? bzMagierin : ai === 2 ? bzHueter : bzSchuetze)(b, st);
  } finally {
    GEO3_LOD = alt;
  }
  m = Object.assign({ geos: finishGeos3(b.build(), -1) }, info, { key: 'tw' + key, scale: 1 });
  for (const g of Object.values(m.geos)) if (g) g.shared = true;
  TURMW.modelle.set(key, m);
  return m;
}
// eine Figur (eigenes Skelett, gemeinsame Materialien mit derselben Durchsicht wie die Türme)
function twFigur3(m, low) {
  const group = new THREE.Group();
  const bones = m.rig.map(() => new THREE.Bone());
  m.rig.forEach((r, i) => {
    const pp = r.parent >= 0 ? m.rig[r.parent].pos : [0, 0, 0];
    bones[i].position.set(r.pos[0] - pp[0], r.pos[1] - pp[1], r.pos[2] - pp[2]);
    if (r.parent >= 0) bones[r.parent].add(bones[i]);
  });
  group.add(bones[0]);
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const add = (geo, mat) => {
    const o = new THREE.SkinnedMesh(geo, mat);
    o.bind(skeleton);
    group.add(o);
    return o;
  };
  if (m.geos.lit) {
    add(m.geos.lit, mat3('twLit', () => addFade(addRimShine(toonMat({ skinning: true })), 0.45)));
    if (!low && m.geos.umriss) add(m.geos.umriss, mat3('twUmriss', () => addFade(outlineMat(0.012, true, FIG_OUTLINE_BIAS3), 0.45)));
  }
  if (m.geos.glow) add(m.geos.glow, mat3('twGlut', () => addFade(new THREE.MeshBasicMaterial({ vertexColors: true, skinning: true }), 0.45)));
  group.userData.tw = { group, bones, model: m, skeleton, rest: bones.map((q) => q.position.clone()) };
  return group;
}

// --- Haltung je Bild --------------------------------------------------------------------------------------------------------------
const _twA = typeof THREE !== 'undefined' ? new THREE.Matrix4() : null;
const _twB = typeof THREE !== 'undefined' ? new THREE.Matrix4() : null;
const _twE = typeof THREE !== 'undefined' ? new THREE.Vector3(1, 1, 1) : null;
const _twV = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _twW = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _twQ = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null;
const _twR = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null;
// Handgelenk side (0 links, 1 rechts) an den Punkt (x, y, z) im Raum der Figur; pole: Richtung des Ellbogens
function twHand3(a, side, x, y, z, px, py, pz) {
  const B = a.bones;
  const hi = side ? BH.handR : BH.handL;
  // Raum der Brust: Wurzel · Hüfte · Brust
  _twA.compose(B[BH.hips].position, B[BH.hips].quaternion, _twE);
  _twB.compose(B[BH.chest].position, B[BH.chest].quaternion, _twE);
  _twA.multiply(_twB);
  _twB.copy(_twA).invert();
  _twV.set(x, y, z).applyMatrix4(_twB);
  _twW.set(px, py, pz);
  B[hi].position.copy(a.rest[hi]);
  B[hi].quaternion.identity();
  anArmIK3(a, side, _twV, _twW);
}
const twGlatt = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
// Grundhaltung: Knochen zurück, Beine leicht gegrätscht, Atem
function twGrund3(a, t, sd, drop, gr) {
  const B = a.bones;
  for (let i = 0; i < B.length; i++) {
    B[i].position.copy(a.rest[i]);
    B[i].quaternion.identity();
    B[i].scale.set(1, 1, 1);
  }
  const J = a.model.joints;
  const w = Math.sin(t * 0.7 + sd);
  B[BH.hips].position.y -= drop;
  B[BH.hips].position.x += 0.012 * w;
  if (J && J.shin) {
    const hx = J.hipX + (J.robe ? 0.01 : gr);
    legIK3(a, 0, hx, J.ankleY, 0.05, 1);
    legIK3(a, 1, -hx, J.ankleY, -0.05, 1);
    footFlat3(a, 0, 0.24, 0, 1);
    footFlat3(a, 1, -0.3, 0, 1);
  }
  B[BH.chest].rotation.x = 0.012 * Math.sin(t * 1.9 + sd);
}
// Umhang: hängt am Rücken, weht leicht mit dem Wind und dreht etwas nach
function twUmhang3(a, t, sd, vor) {
  const c = a.bones[BH.cape];
  if (!c) return;
  c.rotation.x = 0.07 + 0.05 * Math.sin(t * 1.6 + sd) + 0.03 * Math.sin(t * 3.7 + sd * 2) + (vor || 0);
  c.rotation.z = 0.05 * Math.sin(t * 1.1 + sd);
  const J = a.model.joints;
  if (J && J.capeLo != null) a.bones[J.capeLo].rotation.x = 0.06 + 0.07 * Math.sin(t * 1.6 + sd - 0.8);
}
// Zöpfe der Magierin und Federbusch der Schützen: hinken der Bewegung nach und wehen im Wind; Flammen des Feuerhüters
// flackern (alles eigene Knochen, siehe bzGeruest zusatz)
function twWippen3(a, t, sd, ruck) {
  const B = a.bones;
  const art = a.model.zusatz;
  if (art === 'zopf') for (const [i, s] of [[BH.wingL, 1], [BH.wingR, -1]]) {
    B[i].rotation.set(-B[BH.chest].rotation.x * 0.8 + 0.05 * Math.sin(t * 1.7 + sd + s) - 0.18 * ruck, 0, 0.045 * Math.sin(t * 1.3 + sd * 2 + s * 0.6) + s * 0.02);
  } else if (art === 'busch') {
    B[BH.tail].rotation.set(-0.06 + 0.09 * Math.sin(t * 1.9 + sd) + 0.04 * Math.sin(t * 4.3 + sd) + 0.35 * ruck, 0, 0.07 * Math.sin(t * 1.4 + sd * 3));
  } else if (art === 'glut') for (const [i, k] of [[BH.tail, 0], [BH.wingL, 1], [BH.wingR, 2]]) {
    const f = 1 + 0.13 * Math.sin(t * 9.1 + k * 2 + sd) + 0.08 * Math.sin(t * 15.7 + k * 5 + sd);
    B[i].scale.set(1 - 0.25 * (f - 1), f + 0.3 * ruck, 1 - 0.25 * (f - 1));
    B[i].rotation.set(0.05 * Math.sin(t * 6.3 + k), 0, 0.06 * Math.sin(t * 5.1 + k * 3 + sd));
  }
}
// Schütze: o { ph (Zeit seit dem letzten Schuss, 1 = wieder schussbereit), kurbel (Winkel der Winde), kx (halber Abstand der
// Kurbeln), ziel, alt }. Er kurbelt mit beiden Händen, beugt sich dann über den Schaft und zielt; ohne Ziel schaut er umher.
// Die Punkte der Armbrust (Drehpunkt ZT_DREH) werden in den Raum der Figur umgerechnet
function twSchuetze3(a, t, sd, o) {
  const B = a.bones;
  const k = 1 / TURMW.gr[0];
  const yA = (ZT_DREH.fuss - ZT_DREH.dick) * k;
  const zA = (ZT_DREH.vor + ZT_DREH.hinten) * k;
  const wind = o.ph < 0.06 ? 0 : o.ph < 0.76 ? twGlatt((o.ph - 0.06) / 0.07) : 1 - twGlatt((o.ph - 0.76) / 0.1);
  const stoss = o.alt < 0.6 ? Math.exp(-o.alt * 9) : 0;
  const frei = (1 - wind) * (o.ziel ? 0 : 1);
  twGrund3(a, t, sd, 0.03 + 0.03 * wind + 0.02 * stoss, 0.05);
  const c = B[BH.chest].rotation;
  const kopf = B[BH.head].rotation;
  const kr = o.kurbel;
  c.x += 0.2 + 0.03 * wind * Math.sin(kr * 2) - 0.1 * frei - 0.26 * stoss;
  c.y = 0.12 * wind * Math.cos(kr) + 0.12 * (1 - wind) * (1 - frei);
  B[BH.hips].position.z -= 0.03 * stoss;
  // Kopf hoch: das Gesicht bleibt von schräg oben zu sehen
  kopf.x = -0.34 + 0.06 * wind + 0.1 * frei + 0.14 * stoss + 0.04 * frei * Math.sin(t * 0.8 + sd);
  kopf.y = -c.y * 0.8 + frei * 0.6 * Math.sin(t * 0.53 + sd * 1.7);
  kopf.z = -0.1 * (1 - wind) * (1 - frei);
  for (const side of [0, 1]) {
    const s = side ? -1 : 1;
    // Griff der Kurbel (ztKurbel) und Griff beim Zielen: rechts am Abzug, links vorn unter dem Schaft
    const gx = s * (o.kx + 0.045);
    const gy = 0.02 - s * 0.1 * Math.sin(kr);
    const gz = -0.33 - s * 0.1 * Math.cos(kr);
    const f = 1 - wind;
    const x = (gx + ((side ? -0.03 : 0.035) - gx) * f) * k;
    const y = yA + (gy + ((side ? -0.06 : -0.075) - gy) * f) * k;
    const z = zA + (gz + ((side ? -0.37 : -0.21) - gz) * f) * k;
    twHand3(a, side, x, y + 0.02, z - 0.05, s * 0.9, -0.5, -0.45);
    // Kurbelgriff liegt quer; beim Zielen rechts die Faust am Abzug, links die Hand unter dem Schaft
    const w2 = 1 - f;
    if (side) bzGriff3(a, 1, w2, 0.95 * f + 0.05, -0.3 * f);
    else bzGriff3(a, 0, -w2, 0.12 * f, 0.99 * f + 0.01);
  }
  twUmhang3(a, t, sd, -0.08 * stoss);
  twWippen3(a, t, sd, stoss);
}
// Eismagierin: o { alt, ziel, x, y, z (Kristall im Raum der Figur) }. Rechts hält sie den Kristall in der Schwebe, links den
// Stab: im Stand aufgestützt, beim Schuss stößt sie ihn zum Ziel
function twMagierin3(a, t, sd, o) {
  const B = a.bones;
  const J = a.model.joints;
  const wurf = o.alt < 0.75 ? twGlatt(o.alt / 0.09) * (1 - twGlatt((o.alt - 0.3) / 0.45)) : 0;
  twGrund3(a, t, sd, 0, 0.01);
  const w = Math.sin(t * 1.3 + sd);
  B[BH.chest].rotation.x += -0.03 + 0.2 * wurf;
  B[BH.chest].rotation.y = -0.12 - 0.22 * wurf;
  B[BH.head].rotation.x = -0.2 + 0.08 * wurf + 0.02 * w;
  B[BH.head].rotation.y = 0.1 + 0.2 * wurf + (o.ziel ? 0 : -0.22 + 0.3 * Math.sin(t * 0.41 + sd));
  B[BH.head].rotation.z = 0.04 * Math.sin(t * 0.6 + sd);
  // rechte Hand zum Kristall; steht er hinter ihr (sie schaut zum Ziel), streckt sie die Hand offen nach vorn
  const v = twGlatt((o.z - 0.02) / 0.4);
  const sx = -a.model.shX || -0.24;
  const sy = a.model.shY || 0.95;
  const dx = o.x - sx;
  const dy = Math.max(0.25, o.y - sy);
  const dz = Math.max(0.16, o.z);
  const l = 0.37 / Math.hypot(dx, dy, dz);
  const mix = (p, q) => q + (p - q) * v;
  twHand3(a, 1, mix(sx + dx * l, -0.2), mix(sy + dy * l, 0.88 + 0.16 * wurf) + 0.02 * w - 0.06 * wurf * v, mix(dz * l, 0.3 + 0.06 * wurf), -0.55, -0.9, -0.25);
  // Handteller nach oben unter die Splitter; beim Wurf stößt sie die Hand offen nach vorn
  bzZeig3(a, 1, -0.25 * (1 - v) + dx * l * v * 1.2, 0.25 + 0.5 * v, 0.9, 0.15, -1, 0.35);
  if (wurf > 0) bzZeig3(a, 1, 0, 1, 0.25, 0, 0.1, -1, wurf);
  // Stab links
  const x = 0.36 - 0.12 * wurf;
  const y = 0.71 + 0.17 * wurf;
  const z = 0.15 + 0.24 * wurf;
  twHand3(a, 0, x, y, z, 0.9, -0.4, -0.4);
  bzGriff3(a, 0, -0.03 * (1 - wurf), 1 - 0.5 * wurf, 0.06 + 0.9 * wurf);
  twUmhang3(a, t, sd, 0.05 * wurf);
  twWippen3(a, t, sd, wurf);
}
// Feuerhüter: o { alt, ziel, x, y, z (Glut im Raum der Figur) }. Er stochert mit dem Haken in der Glut und schaut zwischen-
// durch hinaus; beim Schuss reißt er den Haken hoch und schleudert die Glut zum Ziel
function twHueter3(a, t, sd, o) {
  const B = a.bones;
  const wurf = o.alt < 0.85 ? twGlatt(o.alt / 0.1) * (1 - twGlatt((o.alt - 0.32) / 0.5)) : 0;
  twGrund3(a, t, sd, 0.02, 0.055);
  const p = (t * 0.21 + sd) % 1;
  const st = p < 0.6 ? Math.sin(p * 44) * twGlatt(p / 0.06) * (1 - twGlatt((p - 0.54) / 0.06)) : 0;
  const rast = p < 0.6 ? 0 : Math.sin(((p - 0.6) / 0.4) * Math.PI);
  B[BH.chest].rotation.x += 0.13 + 0.05 * st - 0.36 * wurf - 0.06 * rast;
  B[BH.chest].rotation.y = -0.2 + 0.34 * wurf;
  B[BH.head].rotation.x = -0.26 + 0.03 * st + 0.1 * wurf;
  B[BH.head].rotation.y = 0.22 - 0.3 * wurf + 0.7 * rast * (1 - wurf);
  // rechte Hand am Griff, der Haken zeigt in die Glut
  const hx = -0.17 + 0.1 * wurf;
  const hy = 0.76 + 0.02 * st + 0.3 * wurf;
  const hz = 0.2 + 0.06 * st + 0.08 * wurf;
  let dx = o.x - hx;
  let dy = o.y - 0.03 - hy;
  let dz = Math.max(0.2, o.z - hz);
  const l = 1 / Math.hypot(dx, dy, dz);
  // steht die Schale nicht vor ihm (er schaut zum Ziel), hält er den Haken schräg nach oben
  const v = twGlatt((o.z - 0.1) / 0.45) * (1 - wurf);
  dx = dx * l * v + 0.14 * (1 - v);
  dy = dy * l * v + 0.86 * (1 - v);
  dz = dz * l * v + 0.48 * (1 - v);
  twHand3(a, 1, hx, hy, hz - 0.04, -0.9, -0.35, -0.4);
  bzGriff3(a, 1, dx, dy, dz);
  twHand3(a, 0, hx + dx * 0.24 + 0.03, hy + dy * 0.24 + 0.01, hz + dz * 0.24 - 0.04, 0.9, -0.5, -0.2);
  bzGriff3(a, 0, dx, dy, dz);
  twUmhang3(a, t, sd, 0);
  twWippen3(a, t, sd, wurf);
}
// Besatzung auf der Kanzel (ZT_KANZEL): Eismagierin am Frostturm, Feuerhüter am Feuerturm; yk Höhe des Kristalls bzw. der
// Glut. In Ruhe halb zur Turmmitte und halb nach Süden gewandt (von der Kamera zu sehen), beim Schuss zum Ziel
function twKanzel3(h, t, dt, low, pr, R, S, alt, x, z, sd, yk) {
  const frost = R.ai === 1;
  const gr = TURMW.gr[R.ai];
  const rq = zuDreh(pr.zuCode);
  const [ox, oz] = zuUm(ZT_KANZEL.x, ZT_KANZEL.z, rq);
  const kx = x + ox;
  const kz = z + oz;
  const boden = ZT_PH[R.ai][R.st] + (frost ? 0.042 : 0.067);
  const m = S && S.m && alt < (frost ? 2.4 : 0.95) ? S.m : null;
  const ziel = m ? Math.atan2(m.x * U3 - kx, ztFuss(m) * U3 - kz) : rq * (Math.PI / 2) + (frost ? -0.62 : -0.95) + 0.08 * Math.sin(t * 0.31 + sd);
  pr.twW = pr.twW == null ? ziel : ztWinkelZu(pr.twW, ziel, Math.min(1, dt * (m ? 10 : 2.6)));
  const w = twHole3(h, R.ai, R.st, low);
  w.position.set(kx, boden, kz);
  w.rotation.set(0, pr.twW, 0);
  w.scale.setScalar(gr);
  const c = Math.cos(pr.twW);
  const s = Math.sin(pr.twW);
  const wx = x - kx;
  const wz = z - kz;
  const o = { alt, ziel: !!m, x: (wx * c - wz * s) / gr, y: (yk - boden) / gr, z: (wx * s + wz * c) / gr };
  (frost ? twMagierin3 : twHueter3)(w.userData.tw, t, sd, o);
  ztZierLauf(h, t, low, R, alt, x, z, sd, rq); // kleine Flammen und Splitter der höheren Formen (zuhause-tuerme.js)
}
// Figur aus dem Effekt-Vorrat holen (ein Vorrat je Art und Stufe)
function twHole3(h, ai, st, low) {
  const m = twModell3(ai, st);
  return fx3Own(h, 'tw' + (low ? 'L' : '') + m.key + ':' + TURMW.gen, () => twFigur3(m, low));
}
// Stehende Figur für die Bilder in der Leiste und das Stück in der Hand (zuhause-bauansicht.js), zweck: 'bild' | 'hand'.
// Jede Figur gibt es je Zweck nur einmal, sie wird wiederverwendet
function twStehend3(code, zweck, low) {
  const R = { ai: zuTAi(code), st: zuTSt(code) };
  if (R.ai > 3 && typeof tnStehend3 === 'function') return tnStehend3(R.ai, R.st, zweck, low);
  if (R.ai > 2) return null;
  if (!TURMW.steht || TURMW.steht.gen !== (V3.ctxGen || 0)) TURMW.steht = Object.assign(new Map(), { gen: V3.ctxGen || 0 });
  const key = zweck + (low ? 'L' : '') + R.ai + R.st;
  let w = TURMW.steht.get(key);
  if (!w) {
    w = twFigur3(twModell3(R.ai, R.st), low);
    const g = R.st <= 2 ? 0.92 : 0.96;
    if (R.ai === 0) {
      w.position.set(-Math.sin(0.5) * ZT_DREH.hinten * g, zuSpitzeH(code) - ZT_DREH.fuss + ZT_DREH.dick * g, -Math.cos(0.5) * ZT_DREH.hinten * g);
      w.rotation.set(0, 0.5, 0);
      w.scale.setScalar(TURMW.gr[0] * g);
      twSchuetze3(w.userData.tw, 0, 1, { ph: 9, kurbel: 0, kx: ztKurbelX(1), ziel: true, alt: 99 });
    } else {
      const boden = ZT_PH[R.ai][R.st] + (R.ai === 1 ? 0.042 : 0.067);
      const yk = R.ai === 1 ? zuSpitzeH(code) : ZT_PH[2][R.st] + 0.48;
      const a = R.ai === 1 ? -0.62 : -0.95;
      const gr = TURMW.gr[R.ai];
      w.position.set(ZT_KANZEL.x, boden, ZT_KANZEL.z);
      w.rotation.set(0, a, 0);
      w.scale.setScalar(gr);
      const o = { alt: 99, ziel: false, x: (-ZT_KANZEL.x * Math.cos(a) + ZT_KANZEL.z * Math.sin(a)) / gr, y: (yk - boden) / gr, z: (-ZT_KANZEL.x * Math.sin(a) - ZT_KANZEL.z * Math.cos(a)) / gr };
      (R.ai === 1 ? twMagierin3 : twHueter3)(w.userData.tw, 0, 1, o);
    }
    TURMW.steht.set(key, w);
  }
  return w;
}
