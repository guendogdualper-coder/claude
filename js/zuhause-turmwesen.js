'use strict';
// =====================================================================
// Was auf den vier neuen Türmen lebt (seit 16.67, docs/zuhause.md Teil 21): kreisende Kupferreifen um die Blitzkugel, der Steinriese,
// der Drache und die Seele mit ihren Kristallschwingen. Die Türme selbst stehen in zuhause-turmneu.js, die Angriffe in
// zuhause-turmzauber.js.
//
// Jede Figur ist ein Modell mit Knochen (ein bis drei Zeichenaufrufe statt vieler Teile). tnHaltung3 stellt sie für einen
// Zeitpunkt hin: alt ist die Zeit seit dem letzten Angriff, cd der Abstand zwischen zwei Angriffen, wach (0 … 1), wie
// aufmerksam sie ist. Die Haltung hängt nur davon ab – so können die 2D-Bilder dieselben Haltungen malen
// (zuhause-turmneu2d.js).
// =====================================================================

// Knochen des Golems und der Seele
const TNG = { root: 0, huefte: 1, brust: 2, kopf: 3, kiefer: 4, armL: 5, unterL: 6, handL: 7, armR: 8, unterR: 9, handR: 10, fels: 11 };
const TNS = { root: 0, leib: 1, kopf: 2, armL: 3, handL: 4, armR: 5, handR: 6, s1: 7, s2: 8, s3: 9, kern: 10, fl: 11 }; // ab fl die Kristallschwingen
const TN_FL = [0, 2, 3, 4, 5, 6]; // Kristalle je Seite

// --- Modelle -------------------------------------------------------------------------------------------------------------------------
// Stein der Figuren: dasselbe Muster wie an Statuen, nur an den Knochen festgemacht statt an der Welt
const tnSteinMat = () => mat3('tnStein', () => {
  const m = toonMat({ skinning: true });
  m.extensions = { derivatives: true };
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('void main() {', 'attribute float shine;\nvarying float vBauT;\nvarying vec3 vBauW;\nvarying vec3 vBauN;\nvoid main() {\n\tvBauT = shine;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvBauW = transformed * 1.4 + 3.0;\n\tvBauN = normalize(normal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('void main() {', BAU3_FRAG_HEAD + 'void main() {')
      .replace('#include <color_fragment>', '#include <color_fragment>' + BAU3_FRAG);
  };
  m.customProgramCacheKey = () => 'bau3s';
  return addFade(m, 0.45);
});
const tnStein = (o) => Object.assign({ mat: 'bau', shine: BAU3_STATUE }, o);

// Kupferkugel mit zwei bis drei Reifen, die auf verschiedenen Achsen um sie kreisen (Mitte: Kugelhöhe). Seit 16.70 fliegen ab Form 3
// Kugelblitze herum (Knochen 5), Form 5 hat dazu einen weiten Goldreif mit Zacken (Knochen 6)
const TN_KBLITZ = [0, 0, 0, 0.8, 0.79, 0.83]; // Abstand der Kugelblitze je Form
function tnSpuleFigur(b, st) {
  const cu = st >= 5 ? ZT_GOLD : TN_KUPFER[0];
  const hell = st >= 5 ? '#ffe9a8' : TN_KUPFER[2];
  const rig = [{ pos: [0, 0, 0], parent: -1 }, { pos: [0, 0, 0], parent: 0 }, { pos: [0, 0, 0], parent: 0 }, { pos: [0, 0, 0], parent: 0 }, { pos: [0, 0, 0], parent: 0 }];
  if (st < 5) {
    b.add(sphere3(0.15, 14, 10), cu, { bone: 1, shine: 1 });
    b.add(torus3(0.148, 0.014, Math.PI * 2, 5, 20), hell, { bone: 1, r: [Math.PI / 2, 0, 0], shine: 1 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; b.add(sphere3(0.024, 6, 4), '#d8f2ff', { bone: 1, p: [Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15], mat: 'glow' }); }
    for (const s of [-1, 1]) b.add(cyl3(0.05, 0.066, 0.035, 9), '#3f3a46', { bone: 1, p: [0, s * 0.146, 0] });
  } else {
    // goldener Käfig, darin ein weißblauer Kern
    b.add(sphere3(0.115, 12, 9), '#e6f7ff', { bone: 1, mat: 'glow' });
    for (let i = 0; i < 6; i++) b.add(torus3(0.155, 0.014, Math.PI, 5, 12), cu, { bone: 1, r: [0, (i * Math.PI) / 3, Math.PI / 2], shine: 1 });
    for (const s of [-1, 1]) {
      b.add(cyl3(0.045, 0.06, 0.05, 9), cu, { bone: 1, p: [0, s * 0.156, 0], shine: 1 });
      b.add(horn3(0.12, 0.026, 6), hell, { bone: 1, p: [0, s * 0.17, 0], r: [s > 0 ? 0 : Math.PI, 0, 0], shine: 1 });
    }
  }
  const reif = (bone, r, d, n, f) => {
    b.add(torus3(r, d, Math.PI * 2, 5, 26), f, { bone, shine: 1 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      b.add(sphere3(d * 1.9, 7, 5), hell, { bone, p: [Math.cos(a) * r, Math.sin(a) * r, 0], shine: 1 });
      b.add(sphere3(d * 1.1, 6, 4), '#d8f2ff', { bone, p: [Math.cos(a) * r, Math.sin(a) * r, d * 1.5], mat: 'glow' });
    }
  };
  reif(2, 0.25, 0.02, 2, cu);
  if (st >= 2) reif(3, 0.315, 0.018, 3, st >= 4 ? '#6a7184' : TN_KUPFER[1]);
  if (st >= 4) reif(4, 0.375, 0.017, 4, cu);
  if (st >= 3) {
    rig.push({ pos: [0, 0, 0], parent: 0 });
    const n = [2, 3, 4][st - 3];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const Q = new THREE.Matrix4().makeTranslation(Math.sin(a) * TN_KBLITZ[st], 0.05 * (i % 2 ? 1 : -1.4), Math.cos(a) * TN_KBLITZ[st]);
      const r = +(0.066 + 0.007 * (st - 3)).toFixed(3);
      b.add(sphere3(r, 8, 6), '#f4fcff', { bone: 5, parent: Q, mat: 'glow' });
      // kurze Blitze kriechen um die Kugel, einer springt weg
      for (let k = 0; k < 3; k++) {
        const A = Q.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(k * 1.25 + i, k * 2.1 + i * 0.8, 0.4)));
        const P = [0, 1, 2, 3].map((j) => { const q = r * [1.1, 1.55, 1.2, k ? 1.7 : 2.5][j]; const w = j * (k ? 0.72 : 0.5); return [Math.cos(w) * q, 0.02 * Math.sin(j * 2.6 + k), Math.sin(w) * q]; });
        for (let j = 1; j < 4; j++) ztStab(b, A, P[j - 1], P[j], 0.013 - 0.003 * j, k ? '#8fd8ff' : '#c4ecff', { kant: true, o: { bone: 5, mat: 'glow' } });
      }
    }
  }
  if (st >= 5) {
    rig.push({ pos: [0, 0, 0], parent: 0 });
    b.add(torus3(0.5, 0.024, Math.PI * 2, 5, 30), cu, { bone: 6, r: [Math.PI / 2, 0, 0], shine: 1 });
    for (let i = 0; i < 6; i++) {
      const Q = new THREE.Matrix4().makeRotationY((i * Math.PI) / 3);
      b.add(horn3(0.13, 0.034, 4), hell, { bone: 6, parent: Q, p: [0, 0, 0.5], r: [Math.PI / 2, 0, 0], shine: 1 });
      b.add(sphere3(0.034, 6, 5), '#bfe9ff', { bone: 6, parent: Q, p: [0, 0.02, 0.49], mat: 'glow' });
    }
  }
  return { rig };
}

// Steinriese bis zur Hüfte: grobe Blöcke, in den Fugen glimmt es (ab Stufe 3). y = 0 ist der Boden der Plattform
function tnGolemFigur(b, st) {
  const G = TN_GOLEM[st];
  const P = (x, y, z, parent) => ({ pos: [x, y, z], parent });
  const rig = [P(0, 0, 0, -1), P(0, 0.02, -0.02, 0), P(0, 0.34, -0.03, 1), P(0, 0.8, 0.1, 2), P(0, 0.79, 0.16, 3),
    P(0.47, 0.66, -0.02, 2), P(0.47, 0.37, -0.02, 5), P(0.47, 0.04, -0.02, 6), P(-0.47, 0.66, -0.02, 2), P(-0.47, 0.37, -0.02, 8), P(-0.47, 0.04, -0.02, 9), P(0, 0.4, 0.4, 0)];
  const T = [G.s, G.h, mixColor(G.s, G.h, 0.5), mixColor(G.s, G.d, 0.4)];
  let n = 0;
  const S = (bone, p, s, r, f) => { b.add(fwStein(n % 6), f || T[n % 4], tnStein({ bone, p, s, r: r || [0.05 * Math.sin(n * 2.1), 0.12 * Math.sin(n * 1.7), 0.06 * Math.sin(n * 3.3)] })); n++; };
  const glut = G.glut;
  const R = (bone, y, r, x, z = -0.02) => b.add(torus3(r, 0.026, Math.PI * 2, 5, 12), G.eisen || '#c9b48a', { bone, p: [x, y, z], r: [Math.PI / 2, 0, 0], shine: G.eisen ? 0.7 : 0 });
  // Bauch und Brust
  S(1, [0, 0.12, -0.02], [0.56, 0.34, 0.46]);
  S(1, [0.15, 0.27, 0.13], [0.28, 0.2, 0.2]);
  S(1, [-0.15, 0.27, 0.13], [0.27, 0.2, 0.2]);
  S(2, [0, 0.52, -0.04], [0.78, 0.44, 0.5], [0, 0, 0]);
  S(2, [0.2, 0.55, 0.19], [0.36, 0.28, 0.18], [-0.12, 0.16, 0.05], G.h);
  S(2, [-0.2, 0.54, 0.19], [0.36, 0.29, 0.18], [-0.12, -0.16, -0.05], T[2]);
  S(2, [0, 0.67, -0.2], [0.62, 0.28, 0.32], [0.3, 0, 0], G.d);
  S(2, [0.21, 0.75, -0.27], [0.24, 0.18, 0.22]);
  S(2, [-0.2, 0.76, -0.28], [0.26, 0.17, 0.2]);
  // in den Gelenken glüht es (ab Stufe 3), davor sitzt dort dunkler Stein
  for (const [bone, x, y, z, r] of [[2, 0, 0.8, 0.03, 0.2], [2, 0.33, 0.74, -0.02, 0.14], [2, -0.33, 0.74, -0.02, 0.14], [TNG.unterL, 0.47, 0.41, -0.02, 0.105], [TNG.unterR, -0.47, 0.41, -0.02, 0.105], [1, 0, 0.32, 0, 0.27]]) {
    if (st >= 3) b.add(sphere3(1, 9, 6), glut, { bone, p: [x, y, z], s: [r, r * 0.72, r], mat: 'glow' });
    else b.add(sphere3(1, 8, 5), G.d, { bone, p: [x, y, z], s: [r, r * 0.72, r] });
  }
  // Kopf: breit und schwer, zwei schräge Brauen über tiefen Augenhöhlen, vorstehender Kiefer
  S(3, [0, 0.95, 0.1], [0.44, 0.32, 0.34], [0, 0, 0], G.s);
  S(3, [0, 1.085, 0.08], [0.3, 0.1, 0.26], [0.08, 0, 0.03], G.h);
  S(3, [0, 0.905, 0.3], [0.1, 0.17, 0.12], [-0.14, 0, 0], G.h);
  for (const s of [-1, 1]) {
    S(3, [s * 0.122, 1.035, 0.255], [0.25, 0.095, 0.13], [0.1, s * -0.14, s * 0.2], G.h);
    b.add(gmQ(0.17, 0.12, 0.04), '#17120f', { bone: 3, p: [s * 0.122, 0.945, 0.262], mat: 'face' });
    b.add(ztStumpf(0.125, 0.03, 0.088, 0.03, 0.078), G.auge, { bone: 3, p: [s * 0.122, 0.9, 0.288], r: [0, 0, s * 0.22], mat: 'glow' });
    S(3, [s * 0.205, 0.875, 0.2], [0.11, 0.2, 0.22], [0, s * 0.3, 0], G.s);
  }
  S(4, [0, 0.77, 0.23], [0.38, 0.13, 0.28], [0.06, 0, 0], st >= 4 ? undefined : T[2]);
  for (const x of [-0.12, 0.12]) b.add(fwStein(2), G.h, tnStein({ bone: 4, p: [x, 0.85, 0.335], s: [0.06, 0.085, 0.055] }));
  // Arme: runde Schulterblöcke, dicke Unterarme, Fäuste mit drei Fingern und Daumen
  for (const [s, arm, unter, hand] of [[1, TNG.armL, TNG.unterL, TNG.handL], [-1, TNG.armR, TNG.unterR, TNG.handR]]) {
    const x = s * 0.47;
    S(arm, [s * 0.5, 0.69, -0.03], [0.36, 0.32, 0.38], [0.1, s * 0.3, s * -0.12], G.h);
    S(arm, [x, 0.49, -0.02], [0.2, 0.24, 0.21]);
    S(unter, [x, 0.355, -0.02], [0.19, 0.12, 0.2]);
    S(unter, [x, 0.19, -0.01], [0.28, 0.29, 0.29], [0, s * 0.2, 0], G.s);
    S(hand, [x, -0.02, 0.0], [0.25, 0.15, 0.23], [0, 0, 0], T[2]);
    for (const [q, fx] of [[0, -0.085], [1, 0], [2, 0.085]]) S(hand, [x + fx, -0.12, 0.05], [0.076, 0.13, 0.11], [-0.25, 0, fx], q === 1 ? G.h : T[3]);
    S(hand, [x - s * 0.13, -0.05, 0.06], [0.08, 0.13, 0.1], [0, 0, s * -0.5]);
    if (st === 2) for (const y of [0.1, 0.15, 0.2]) b.add(torus3(0.155, 0.018, Math.PI * 2, 5, 11), '#c3a36a', { bone: unter, p: [x, y, -0.01], r: [Math.PI / 2 + 0.06, 0, 0] });
    if (st >= 3) for (const y of [0.1, 0.27]) { R(unter, y, 0.165, x); for (const a of [0.5, 2.6, 4.7]) b.add(sphere3(0.026, 6, 4), st === 5 ? '#fff0c0' : '#c5cdd8', { bone: unter, p: [x + Math.cos(a) * 0.185, y, -0.02 + Math.sin(a) * 0.185], mat: 'face' }); }
    if (st >= 4) {
      // Schulterpanzer mit Dorn
      b.add(sphere3(1, 12, 5), G.eisen, { bone: arm, p: [s * 0.53, 0.75, -0.03], s: [0.225, 0.16, 0.235], r: [0, 0, s * -0.35], shine: 0.8 });
      b.add(torus3(0.215, 0.022, Math.PI * 2, 5, 16), st === 5 ? '#fff0c0' : '#5a6472', { bone: arm, p: [s * 0.51, 0.735, -0.03], r: [Math.PI / 2, s * 0.35, 0], shine: 0.7 });
      for (const [dx, dz, g] of [[0, 0, 0.19], [0.09, 0.1, 0.12], [0.09, -0.1, 0.12]]) b.add(horn3(g, 0.036, 6), st === 5 ? '#fff0c0' : '#dfe7f0', { bone: arm, p: [s * (0.57 + dx * 0.6), 0.88 - dx * 0.5, -0.03 + dz], r: [dz * 3, 0, s * (-0.35 - dx * 3)], shine: 0.8 });
    }
  }
  // was auf ihm wächst oder sitzt
  if (G.moos) {
    for (const [bone, x, y, z, g] of [[TNG.armL, 0.5, 0.85, -0.03, 0.2], [TNG.armR, -0.52, 0.845, -0.05, 0.18], [3, 0.02, 1.13, 0.06, 0.17], [2, 0.03, 0.83, -0.27, 0.22]]) b.add(gmNarbe(n++ & 3), G.moos, { bone, p: [x, y, z], s: [g, 0.1, g * 0.85], r: [0, n, 0], mat: 'face' });
    // kleiner Baum auf der Schulter, Pilze auf dem Rücken
    b.add(limb3(0.2, 0.018, 0.028, 6), '#7a5a38', { bone: TNG.armL, p: [0.56, 1.05, -0.06] });
    for (const [x, y, z, g] of [[0.56, 1.1, -0.06, 0.1], [0.5, 1.06, -0.02, 0.07], [0.63, 1.05, -0.08, 0.065]]) b.add(rockGeo(1, 0), st === 1 ? '#7fb04a' : '#5f9a44', { bone: TNG.armL, p: [x, y, z], s: g });
    for (const [x, z, g] of [[-0.24, -0.26, 0.05], [-0.16, -0.32, 0.036]]) { b.add(cyl3(0.014, 0.018, 0.07, 6), '#f0e6d0', { bone: 2, p: [x, 0.87, z], mat: 'face' }); b.add(sphere3(g, 8, 4), '#d8503a', { bone: 2, p: [x, 0.895, z], s: [1, 0.7, 1] }); }
  }
  if (st >= 3) {
    // Glut in den Fugen der Brust, Gurt über den Leib
    for (const [x, y, l, r] of [[0, 0.56, 0.2, 0.05], [0.05, 0.44, 0.13, -0.7], [-0.06, 0.43, 0.13, 0.8], [0.19, 0.38, 0.12, 1.35], [-0.2, 0.38, 0.12, -1.3]]) b.add(gmQ(0.026, l, 0.03), glut, { bone: 2, p: [x, y, 0.262 - Math.abs(x) * 0.1], r: [0, 0, r], mat: 'glow' });
    b.add(torus3(0.33, 0.034, Math.PI * 2, 4, 14), G.eisen, { bone: 1, p: [0, 0.1, -0.02], r: [Math.PI / 2, 0, 0], s: [1, 0.86, 1.6], shine: 0.6 });
  }
  if (st === 3) {
    // Kopfschmuck: Stirnband aus Bronze, dahinter ein Fächer aus Sandstein und Jade
    b.add(ztFase(0.44, 0.075, 0.34, 0.02), G.eisen, { bone: 3, p: [0, 1.115, 0.09], shine: 0.8 });
    for (let i = -3; i <= 3; i++) b.add(ztStumpf(0.095, 0.05, 0.075, 0.035, [0.4, 0.37, 0.31, 0.22][Math.abs(i)]), i % 2 ? TN_JADE[0] : '#dcc48c', tnStein({ bone: 3, p: [i * 0.062, 1.1, -0.03 - Math.abs(i) * 0.008], r: [-0.22, 0, -i * 0.27] }));
    b.add(ztRaute(0.1, 0.13, 0.05), glut, { bone: 3, p: [0, 1.125, 0.268], mat: 'glow' });
  } else if (st === 4) {
    b.add(ztFase(0.42, 0.14, 0.12, 0.02), G.eisen, { bone: 4, p: [0, 0.77, 0.335], r: [0.06, 0, 0], shine: 0.8 });
    for (const x of [-0.14, 0, 0.14]) b.add(horn3(0.1, 0.028, 5), '#dfe7f0', { bone: 4, p: [x, 0.82, 0.395], r: [0.1, 0, 0], shine: 0.8 });
    b.add(ztFase(0.11, 0.06, 0.36, 0.015), G.eisen, { bone: 3, p: [0, 1.135, 0.1], shine: 0.8 });
    for (const z of [-0.05, 0.05, 0.15, 0.24]) b.add(horn3(0.15 - Math.abs(z - 0.08) * 0.25, 0.032, 5), '#dfe7f0', { bone: 3, p: [0, 1.15, z], shine: 0.8 });
  } else if (st === 5) {
    // Bergkönig: Krone aus Gold und Kristall, Kristall in der Brust, goldene Kettenglieder
    b.add(torus3(0.205, 0.04, Math.PI * 2, 6, 14), G.eisen, { bone: 3, p: [0, 1.12, 0.07], r: [Math.PI / 2, 0, 0], shine: 1 });
    for (const [i, [x, z, a]] of ztKreis(7, 0.21).entries()) {
      b.add(ztStumpf(0.085, 0.035, 0.01, 0.01, i === 0 ? 0.24 : 0.17), G.eisen, { bone: 3, p: [x, 1.13, 0.07 + z], r: [0, a, 0], shine: 1 });
      b.add(sphere3(0.026, 6, 4), i % 2 ? '#ff6a5a' : '#8fe0ff', { bone: 3, p: [x * 1.14, 1.125, 0.07 + z * 1.14], mat: 'glow' });
    }
    const K = kristallPal3('#ffd86a', '#7a4a08');
    b.add(cyl3(0.1, 0.1, 0.05, 10), G.eisen, { bone: 2, p: [0, 0.62, 0.27], r: [Math.PI / 2 - 0.12, 0, 0], shine: 1 });
    b.add(sphere3(0.07, 10, 7), '#fff2b8', { bone: 2, p: [0, 0.62, 0.295], s: [1, 1, 0.6], mat: 'glow' });
    for (const [x, y, z, rx, rz, r, h] of [[0.2, 0.82, -0.3, -0.75, -0.35, 0.06, 0.22], [-0.2, 0.82, -0.31, -0.8, 0.4, 0.055, 0.2], [0, 0.82, -0.34, -0.85, 0, 0.07, 0.3]]) {
      const M = ztLage(new THREE.Matrix4(), [x, y, z], [rx, 0, rz]);
      b.add(kristallGeo3('k', K, 1, 1, 0.88), null, { bone: 2, m: atM3(M, [0, 0, 0], null, [r, h, r]), mat: 'glow' });
      b.add(kristallGeo3('s', K, 1, 1, 0.88), null, { bone: 2, m: atM3(M, [0, h, 0], null, [r, r * 1.6, r]), mat: 'glow' });
    }
  }
  // der Fels in seinen Händen
  b.add(rockGeo(2, 1), G.fels || G.h, tnStein({ bone: TNG.fels, p: [0, 0.4, 0.4], s: 0.225 }));
  b.add(rockGeo(4, 0), G.fels2 || G.s, tnStein({ bone: TNG.fels, p: [0.1, 0.48, 0.46], s: 0.1 }));
  if (st >= 4) for (const [x, y, z] of [[0.05, 0.5, 0.58], [-0.12, 0.42, 0.57], [0.19, 0.36, 0.5]]) b.add(rockGeo(3, 0), glut, { bone: TNG.fels, p: [x, y, z], s: 0.045, mat: 'glow' });
  return { rig };
}

// Die Seele: ein Geist mit Kapuze, dessen Leib in einen glimmenden Schweif ausläuft; dahinter Kristalle wie Schwingen.
// y = 0 ist die Mitte der Seele (tnSeelenH über der Plattform)
const TN_SEELE = [null,
  { m: '#8a6ad0', h: '#c9b0ff', d: '#4a3290', auge: '#ffffff' },
  { m: '#7a58c8', h: '#c2a4ff', d: '#402a86', auge: '#ffffff' },
  { m: '#6a48b8', h: '#b894ff', d: '#36227a', auge: '#e8f4ff', z: '#dbe5ef' },
  { m: '#583a9e', h: '#a884f4', d: '#2a1a66', auge: '#bfe8ff', z: '#dbe5ef' },
  { m: '#4a2f8e', h: '#b48cff', d: '#22124e', auge: '#ffe9a0', z: '#dcb75c' }
];
// Mantel als Drehkörper mit Farbverlauf: L = [[Radius, Höhe, Farbe], …] von unten nach oben, zack: der Saum ist gezackt
const tnMantel = (key, L, zack, n = 14) => geo3('tnmantel' + key, () => {
  const pos = [];
  const nor = [];
  const col = [];
  const c = new THREE.Color();
  const P = (i, j) => { const a = (i / n) * Math.PI * 2; const [r, y] = L[j]; const q = j ? r : r * (i % 2 ? 1.08 : 0.86); return [Math.sin(a) * q, y - (j || !zack ? 0 : i % 2 ? zack : 0), Math.cos(a) * q * 0.86]; };
  for (let j = 0; j + 1 < L.length; j++) for (let i = 0; i < n; i++) {
    const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]];
    for (const [u, v] of Q) {
      const p = P(u, v);
      const a = (u / n) * Math.PI * 2;
      const [r0, y0] = L[Math.max(0, v - 1)];
      const [r1, y1] = L[Math.min(L.length - 1, v + 1)];
      const m = new THREE.Vector3(Math.sin(a) * (y1 - y0), r0 - r1, Math.cos(a) * (y1 - y0)).normalize();
      pos.push(...p);
      nor.push(m.x, m.y, m.z);
      c.set(L[v][2]);
      col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
});
const TN_SPLITTER = [0, 0, 0, 3, 4, 6]; // Zahl der schwebenden Splitter je Form
function tnSeeleFigur(b, st) {
  const C = TN_SEELE[st];
  const K = kristallPal3(st === 5 ? '#d9b0ff' : '#b98cff', '#1e1250');
  const nf = TN_FL[st];
  const P = (x, y, z, parent) => ({ pos: [x, y, z], parent });
  const rig = [P(0, 0, 0, -1), P(0, 0, 0, 0), P(0, 0.2, 0.01, 1), P(0.15, 0.12, 0.02, 1), P(0.19, -0.08, 0.1, 3), P(-0.15, 0.12, 0.02, 1), P(-0.19, -0.08, 0.1, 5), P(0, -0.16, 0, 1), P(0, -0.31, 0, 7), P(0, -0.44, 0, 8), P(0, -0.02, 0.2, 1)];
  for (let i = 0; i < nf; i++) for (const s of [1, -1]) rig.push(P(s * 0.1, 0.12, -0.13, 1));
  const mi = (a, c, k) => mixColor(a, c, k);
  // Leib: Schultern schmal, unten läuft er aus und beginnt zu glimmen
  b.add(tnMantel('leib', [[0.115, -0.17, mi(C.m, C.h, 0.35)], [0.15, -0.06, C.m], [0.175, 0.05, C.m], [0.165, 0.13, mi(C.m, C.d, 0.3)], [0.09, 0.19, C.d], [0.05, 0.21, C.d]].map((q) => q), 0), null, { bone: TNS.leib, ao: 0 });
  b.add(tnMantel('s1', [[0.085, -0.33, C.h], [0.115, -0.24, mi(C.m, C.h, 0.7)], [0.122, -0.15, mi(C.m, C.h, 0.3)]], 0), null, { bone: TNS.s1, ao: 0 });
  b.add(tnMantel('s2', [[0.05, -0.46, '#e6d8ff'], [0.075, -0.38, C.h], [0.09, -0.3, C.h]], 0, 12), null, { bone: TNS.s2, mat: 'glow' });
  b.add(horn3(0.24, 0.056, 8), '#efe6ff', { bone: TNS.s3, p: [0, -0.43, 0], r: [Math.PI, 0, 0], mat: 'glow' });
  // Fetzen am Mantel
  for (const [i, [x, z, a]] of ztKreis(5, 0.115, 0.6).entries()) b.add(horn3(0.17 + 0.03 * (i % 2), 0.036, 4), i % 2 ? C.m : mi(C.m, C.h, 0.4), { bone: TNS.s1, p: [x, -0.17, z * 0.9], r: [Math.PI - 0.16, a, 0], s: [1, 1, 0.5] });
  // Schulterkragen mit Zacken
  if (st >= 2) {
    b.add(tnMantel('kragen' + st, [[0.23, 0.05, C.h], [0.2, 0.12, C.m], [0.1, 0.19, C.d]], 0.045, 16), null, { bone: TNS.leib, ao: 0 });
    b.add(sphere3(0.034, 8, 6), C.z || C.h, { bone: TNS.leib, p: [0, 0.125, 0.165], shine: 1 });
    b.add(sphere3(0.02, 6, 5), '#ffffff', { bone: TNS.leib, p: [0, 0.125, 0.195], mat: 'glow' });
  }
  // Kapuze: vorn offen und dunkel, hinten eine Spitze; darin zwei schmale Augen
  b.add(sphere3(1, 14, 10), C.m, { bone: TNS.kopf, p: [0, 0.3, -0.01], s: [0.145, 0.16, 0.155], top: C.h, topK: 0.35 });
  b.add(horn3(0.2, 0.09, 8), C.m, { bone: TNS.kopf, p: [0, 0.36, -0.07], r: [-1.15, 0, 0] });
  b.add(sphere3(1, 12, 8), '#130a24', { bone: TNS.kopf, p: [0, 0.285, 0.062], s: [0.1, 0.112, 0.1], mat: 'face' });
  b.add(torus3(0.112, 0.022, Math.PI * 2, 5, 18), C.h, { bone: TNS.kopf, p: [0, 0.29, 0.1], s: [0.92, 1.08, 1], r: [-0.12, 0, 0] });
  for (const s of [-1, 1]) {
    b.add(sphere3(1, 8, 5), C.auge, { bone: TNS.kopf, p: [s * 0.04, 0.3, 0.152], s: [0.026, 0.015, 0.012], r: [0, 0, s * 0.34], mat: 'glow' });
    // Ärmel mit weiter Öffnung, daraus eine leuchtende Hand mit drei Fingern
    const [arm, hand] = s > 0 ? [TNS.armL, TNS.handL] : [TNS.armR, TNS.handR];
    const M = pointM3([s * 0.15, 0.12, 0.02], [s * 0.19, -0.08, 0.1]);
    b.add(tnMantel('arm', [[0.038, 0, C.d], [0.05, 0.08, C.m], [0.075, 0.2, C.h]], 0, 10), null, { bone: arm, m: M, ao: 0 });
    b.add(sphere3(0.036, 8, 6), '#e6d8ff', { bone: hand, p: [s * 0.194, -0.1, 0.112], mat: 'glow' });
    for (const k of [-1, 0, 1]) b.add(horn3(0.08, 0.012, 5), '#efe6ff', { bone: hand, p: [s * 0.194 + k * 0.018, -0.115, 0.122], r: [2.3, 0, k * -0.3], mat: 'glow' });
  }
  // Kern zwischen den Händen
  b.add(sphere3(0.06, 10, 7), '#f3e8ff', { bone: TNS.kern, p: [0, -0.02, 0.2], mat: 'glow' });
  if (C.z) {
    // Krone: drei bis fünf Zacken, an den Seiten geschwungene Hörner
    b.add(torus3(0.128, 0.016, Math.PI * 2, 5, 18), C.z, { bone: TNS.kopf, p: [0, 0.385, -0.01], r: [Math.PI / 2 - 0.16, 0, 0], s: [0.96, 1.04, 1], shine: 1 });
    const nz = st - 1;
    for (let i = 0; i <= nz; i++) {
      const a = (i / nz - 0.5) * 2.1;
      const m = 1 - Math.abs(i / nz - 0.5) * 1.1;
      b.add(ztStumpf(0.034, 0.016, 0.005, 0.005, +(0.07 + 0.09 * m).toFixed(3)), C.z, { bone: TNS.kopf, p: [Math.sin(a) * 0.125, 0.385 + 0.03 * m, Math.cos(a) * 0.13 - 0.01], r: [0.12, a, 0], shine: 1 });
    }
    if (st >= 4) for (const s of [-1, 1]) b.add(tubeProfile3([[s * 0.12, 0.37, 0.02], [s * 0.21, 0.4, 0.0], [s * 0.25, 0.5, -0.02], [s * 0.2, 0.6, -0.02]], [0.026, 0.024, 0.016, 0.003], 10, 6), C.z, { bone: TNS.kopf, shine: 1 });
  }
  // Kristallschwingen: je Seite nf lange Splitter, wie Federn gefächert
  for (let i = 0; i < nf; i++) for (const [q, s] of [[0, 1], [1, -1]]) {
    const k = nf > 1 ? i / (nf - 1) : 0;
    const l = (0.2 + 0.1 * Math.sin((0.25 + k * 0.6) * Math.PI) + 0.012 * st) * (st === 1 ? 0.8 : 1);
    const w = s * (2.35 - 1.75 * k); // von schräg unten bis fast nach oben
    const M = ztLage(new THREE.Matrix4(), [s * 0.1, 0.12, -0.13], [0, 0, -w]);
    const r = 0.032 + 0.004 * st;
    const an = 0.13;
    const bone = TNS.fl + i * 2 + q;
    b.add(kristallGeo3('k', K, i & 3, 1, 1), null, { bone, m: atM3(M, [0, an, 0], null, [r, l, r * 0.62]), mat: 'glow' });
    b.add(kristallGeo3('s', K, i & 3, 1, 1), null, { bone, m: atM3(M, [0, an + l, 0], null, [r, r * 3.4, r * 0.62]), mat: 'glow' });
    b.add(kristallGeo3('s', K, i & 3, 1, 1), null, { bone, m: atM3(M, [0, an, 0], null, [r, -r * 2.2, r * 0.62]), mat: 'glow' });
  }
  // ab Form 3 kreisen Splitter um die Seele (letzter Knochen); alle gleich groß, damit die vier Bilder in 2D nahtlos ineinander übergehen
  const ns = TN_SPLITTER[st];
  if (ns) {
    rig.push(P(0, 0.02, 0, 0));
    for (let i = 0; i < ns; i++) {
      const M = ztLage(ztDreh(new THREE.Matrix4(), (i / ns) * Math.PI * 2), [0, 0.1 * (i % 2 ? 1 : -1), [0, 0, 0, 0.6, 0.72, 0.8][st]], [0.2 * (i % 2 ? 1 : -1), 0, 0.3]);
      const r = 0.034 + 0.004 * st;
      for (const [teil, y, h] of [['k', -0.05, 0.1], ['s', 0.05, r * 3], ['s', -0.05, -r * 3]]) b.add(kristallGeo3(teil, K, i & 3, 1, 1), null, { bone: rig.length - 1, m: atM3(M, [0, y, 0], null, [r, h, r]), mat: 'glow' });
    }
  }
  return { rig, nf, ns };
}
// Matrix, die eine Form (wächst entlang +y) von a nach z legt
function pointM3(a, z) {
  const d = new THREE.Vector3(z[0] - a[0], z[1] - a[1], z[2] - a[2]).normalize();
  return new THREE.Matrix4().compose(new THREE.Vector3(...a), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), new THREE.Vector3(1, 1, 1));
}
// Bauplan einer Figur in eine Bake3: gibt { rig, … } zurück
function tnFigurBau(b, ai, st) {
  if (ai === 4) return tnSpuleFigur(b, st);
  if (ai === 5) return tnGolemFigur(b, st);
  if (ai === 7) return tnSeeleFigur(b, st);
  return typeof flugdrache3 === 'function' && typeof BLENDER3 !== 'undefined' && BLENDER3.flugdrache ? flugdrache3(b, TN_DRACHE[st]) : null;
}
function tnModell3(ai, st, fein) {
  if (TN.gen !== (V3.ctxGen || 0)) {
    TN.modelle.clear();
    TN.gen = V3.ctxGen || 0;
  }
  const key = ai * 10 + st + (fein ? 100 : 0);
  let m = TN.modelle.get(key);
  if (m !== undefined) return m;
  const b = new Bake3(true);
  const alt = GEO3_LOD;
  let info;
  GEO3_LOD = fein ? 1 : 0.6;
  try {
    info = tnFigurBau(b, ai, st);
  } finally {
    GEO3_LOD = alt;
  }
  if (info) {
    if (!b.lists.shadow) b.lists.shadow = [];
    const n = mergeFace3(b);
    delete b.lists.shadow;
    m = Object.assign({ geos: finishGeos3(b.build(), n) }, info, { key: 'tn' + key, scale: 1 });
    for (const g of Object.values(m.geos)) if (g) g.shared = true;
  } else m = null;
  TN.modelle.set(key, m);
  return m;
}
// eine Figur: eigenes Skelett, gemeinsame Materialien mit derselben Durchsicht wie die Türme
function tnFigur3(ai, st, low) {
  const m = tnModell3(ai, st, !low);
  if (!m) return null;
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
  };
  const G = m.geos;
  const linie = () => mat3('tnUmriss', () => addFade(outlineMat(0.016, true, FIG_OUTLINE_BIAS3), 0.45));
  if (G.bau) {
    add(G.bau, tnSteinMat());
    if (!low) add(G.bau, linie());
  }
  if (G.lit) {
    add(G.lit, mat3('twLit', () => addFade(addRimShine(toonMat({ skinning: true })), 0.45)));
    if (!low) add(G.outline || G.lit, linie());
  }
  if (G.glow) add(G.glow, mat3('twGlut', () => addFade(new THREE.MeshBasicMaterial({ vertexColors: true, skinning: true }), 0.45)));
  group.userData.tn = { group, bones, model: m, skeleton, rest: bones.map((q) => q.position.clone()), ai, st };
  return group;
}

// Stehende Figur für die Bilder im Bauladen und das Stück in der Hand (twStehend3, zuhause-turmwache.js): je Zweck nur eine, wird
// wiederverwendet
const TN_STEHT = new Map();
function tnStehend3(ai, st, zweck, low) {
  if (TN_STEHT.gen !== (V3.ctxGen || 0)) { TN_STEHT.clear(); TN_STEHT.gen = V3.ctxGen || 0; }
  const key = zweck + (low ? 'L' : '') + ai + st;
  let w = TN_STEHT.get(key);
  if (w === undefined) {
    w = tnFigur3(ai, st, low);
    if (w) {
      w.position.set(0, tnFigurY(ai, st), 0);
      w.scale.setScalar(tnFigurG(ai, st));
      w.rotation.set(0, ai === 4 ? 0 : 0.3, 0);
      tnHaltung3(w.userData.tn, 1, 1, ai === 6 ? { fest: 1, dt: 0, wach: 1, alt: 0.27, atem: 1.2, neig: 0.2 } : ai === 5 ? { fest: 1, dt: 0, wach: 0, alt: 9, cd: 3 } : { fest: 1, dt: 0, wach: 0, alt: 99 });
    }
    TN_STEHT.set(key, w);
  }
  return w;
}
// die Figur ragt über den Turm hinaus: Rahmen für das Kartenbild weiter machen
function tnKasten3(grp, bb) {
  const v = new THREE.Vector3();
  grp.updateMatrixWorld(true);
  grp.traverse((o) => {
    if (!o.userData.tn) return;
    const g = o.scale.x;
    for (const q of o.userData.tn.bones) {
      q.getWorldPosition(v);
      for (const s of [-1, 1]) bb.expandByPoint(new THREE.Vector3(v.x + s * 0.2 * g, v.y + s * 0.26 * g, v.z + s * 0.2 * g));
    }
  });
}

// --- Haltung ----------------------------------------------------------------------------------------------------------------------------
const _tnV = typeof THREE !== 'undefined' ? Array.from({ length: 8 }, () => new THREE.Vector3()) : null;
const _tnM = typeof THREE !== 'undefined' ? Array.from({ length: 4 }, () => new THREE.Matrix4()) : null;
const _tnQ = typeof THREE !== 'undefined' ? Array.from({ length: 4 }, () => new THREE.Quaternion()) : null;
const tnS = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const tnL = (a, b, k) => a + (b - a) * k;
const tnMix = (A, B, k) => A.map((v, i) => v + (B[i] - v) * k);
// Zeitplan aus Eckpunkten: L = [[Zeit, Wert oder Liste], …], dazwischen weich
function tnPlan(L, t) {
  if (t <= L[0][0]) return L[0][1];
  for (let i = 0; i + 1 < L.length; i++) if (t < L[i + 1][0]) {
    const k = tnS(L[i][0], L[i + 1][0], t);
    const [A, B] = [L[i][1], L[i + 1][1]];
    return Array.isArray(A) ? tnMix(A, B, k) : tnL(A, B, k);
  }
  return L[L.length - 1][1];
}
function tnRuhe(a) {
  const B = a.bones;
  for (let i = 0; i < B.length; i++) {
    B[i].position.copy(a.rest[i]);
    B[i].quaternion.identity();
    B[i].scale.set(1, 1, 1);
  }
  const RQ = a.model.restQ;
  if (RQ) for (const [i, q] of RQ) B[i].quaternion.copy(q);
}
// Drehung, deren y-Achse gegen e zeigt und deren x-Achse n ist
function tnBasis(q, n, e) {
  const y = _tnV[6].copy(e).negate();
  const z = _tnV[7].crossVectors(n, y);
  return q.setFromRotationMatrix(_tnM[3].makeBasis(n, y, z));
}
// Arm aus zwei Gliedern (hängt in Ruhe nach unten): Handgelenk an ziel, Ellbogen Richtung pol – beide im Raum der Figur.
// inv: Umkehrung der Matrix des Elternknochens; hand: Drehung der Hand gegenüber der Figur [x, y, z]
function tnArm(a, up, lo, ha, ziel, pol, inv, hand) {
  const B = a.bones;
  const R = a.model.rig;
  const l1 = Math.hypot(R[lo].pos[0] - R[up].pos[0], R[lo].pos[1] - R[up].pos[1], R[lo].pos[2] - R[up].pos[2]);
  const l2 = Math.hypot(R[ha].pos[0] - R[lo].pos[0], R[ha].pos[1] - R[lo].pos[1], R[ha].pos[2] - R[lo].pos[2]);
  const d = _tnV[0].set(...ziel).applyMatrix4(inv).sub(B[up].position);
  const L = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.002, d.length()));
  d.normalize();
  const p = _tnV[1].set(...pol).transformDirection(inv);
  p.addScaledVector(d, -p.dot(d)).normalize();
  const ca = Math.max(-1, Math.min(1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L)));
  const e = _tnV[2].copy(d).multiplyScalar(ca).addScaledVector(p, Math.sqrt(1 - ca * ca));
  const f = _tnV[3].copy(d).multiplyScalar(L).addScaledVector(e, -l1).normalize();
  const n = _tnV[4].crossVectors(d, p).normalize();
  tnBasis(B[up].quaternion, n, e);
  tnBasis(_tnQ[1], n, f);
  B[lo].quaternion.copy(B[up].quaternion).invert().multiply(_tnQ[1]);
  if (hand) {
    // Hand: Drehung im Raum der Figur → Raum der Brust → Raum des Unterarms
    _tnQ[2].setFromRotationMatrix(_tnM[2].extractRotation(inv)).multiply(_tnQ[3].setFromEuler(new THREE.Euler(hand[0], hand[1], hand[2], 'YXZ')));
    B[ha].quaternion.copy(_tnQ[1]).invert().multiply(_tnQ[2]);
  }
}

// Reifen drehen sich, nach einem Blitz schneller; die Kugel wippt ein wenig
function tnHaltungSpule(a, t, sd, o) {
  tnRuhe(a);
  const B = a.bones;
  const b = Math.exp(-o.alt * 3.2);
  const w = t * 1.1 + sd + 2.2 * (1 - b) * 0.4 + 0.5 * Math.sin(t * 0.7 + sd);
  B[1].rotation.set(0, w * 0.7, 0);
  B[1].scale.setScalar(1 + 0.14 * b);
  B[2].rotation.set(0.5 + w * 1.5, 0.2, 0, 'YXZ');
  B[3].rotation.set(-w * 1.15 + 1, w * 0.4, 0.4, 'YXZ');
  B[4].rotation.set(w * 0.8 + 2.2, -w * 0.55, 0.2, 'YXZ');
  if (B[5]) B[5].rotation.set(0.12, w * 1.3, 0.1, 'YXZ');
  if (B[6]) B[6].rotation.set(0.24, -w * 0.6, 0.12, 'XYZ');
}

// Golem: wirft bei alt 0,3 s, holt danach mit beiden Händen einen neuen Felsen aus dem Turm und hält ihn über dem Kopf.
// Ohne Ziel (wach = 0) stützt er die Fäuste auf den Kranz und schaut umher
const TN_WURF = 0.3; // so lange nach dem Schuss verlässt der Fels seine Hände
function tnHaltungGolem(a, t, sd, o) {
  tnRuhe(a);
  const B = a.bones;
  const { alt, cd, wach } = o;
  const g0 = Math.min(0.95, cd * 0.42); // greifen ab
  const g1 = Math.min(1.35, cd * 0.56); // Fels in den Händen
  const g2 = Math.min(1.9, cd * 0.84); // oben
  const atem = Math.sin(t * 1.5 + sd);
  // Hände: halber Abstand, Höhe, Tiefe; dazu Neigung des Rumpfs und Höhe des Felsens
  const H = tnPlan([[0, [0.2, 1.3, -0.06, -0.12]], [0.14, [0.2, 1.28, -0.26, -0.34]], [TN_WURF, [0.21, 1.22, 0.42, 0.24]], [0.46, [0.27, 0.62, 0.74, 0.46]], [g0, [0.3, 0.42, 0.5, 0.18]],
    [g1, [0.2, 0.02, 0.4, 0.42]], [(g1 + g2) / 2, [0.24, 0.66, 0.6, 0.06]], [g2, [0.2, 1.3, -0.06, -0.12]]], alt);
  const R = [0.52, 0.36, 0.36, -0.04 + 0.015 * atem];
  const k = wach;
  const [hx, hy, hz, nei] = tnMix(R, H, k);
  const lehn = nei;
  B[TNG.huefte].rotation.x = lehn * 0.55;
  B[TNG.brust].rotation.x = lehn * 0.45;
  B[TNG.brust].scale.setScalar(1 + 0.008 * atem);
  // schaut in Ruhe umher und verlagert das Gewicht, im Kampf bleibt der Blick am Ziel
  const um = (1 - k) * Math.sin(t * 0.33 + sd) * Math.sin(t * 0.19 + sd * 2);
  B[TNG.brust].rotation.y = 0.2 * um + k * 0.1 * Math.sin(alt * 2.1);
  B[TNG.huefte].rotation.z = 0.02 * Math.sin(t * 0.6 + sd);
  // die Kamera schaut von oben: der Kopf liegt im Nacken, sonst sähe man nur den Scheitel
  B[TNG.kopf].position.y += 0.03;
  B[TNG.kopf].position.z += 0.05;
  B[TNG.kopf].scale.setScalar(1.12);
  B[TNG.kopf].rotation.set(-lehn * 0.75 - 0.46 + 0.03 * atem + 0.1 * k, 0.75 * um, 0.05 * Math.sin(t * 0.4 + sd));
  const bruell = k * tnS(0.08, 0.2, alt) * (1 - tnS(0.42, 0.75, alt));
  B[TNG.kiefer].rotation.x = 0.08 + 0.05 * (1 - k) * Math.max(0, Math.sin(t * 0.5 + sd)) + 0.42 * bruell;
  // Brust im Raum der Figur
  _tnM[0].compose(B[1].position, B[1].quaternion, B[1].scale);
  _tnM[1].compose(B[2].position, B[2].quaternion, B[2].scale).premultiply(_tnM[0]);
  const inv = _tnM[0].copy(_tnM[1]).invert();
  const oben = tnS(0.7, 1.1, hy);
  const ruhH = [0.25, 0, 0]; // aufgestützte Faust
  const halt = oben > 0.01 ? [-2.7 * oben - 0.5 * (1 - oben), 0, 0] : [-0.6, 0, 0];
  for (const [s, up, lo, ha] of [[1, 5, 6, 7], [-1, 8, 9, 10]]) {
    const hand = tnMix(ruhH, halt, k);
    tnArm(a, up, lo, ha, [s * hx, hy, hz], [s * tnL(0.9, 1.0, k), tnL(-0.1, 0.1, oben), tnL(-0.6, 0.35, oben)], inv, [hand[0], 0, s * -0.35 * k]);
  }
  // Fels zwischen den Händen: sichtbar vom Greifen bis zum Loslassen
  const da = k > 0.5 && (alt < TN_WURF || alt > g1 - 0.02) ? 1 : 0.001;
  B[TNG.fels].position.set(0, hy + 0.12 * oben - 0.08 * (1 - oben), hz + 0.05);
  B[TNG.fels].rotation.set(alt * 0.8, 0.4, 0.2);
  B[TNG.fels].scale.setScalar(da);
}

// Drache: Bewegung aus drei-wolf.js (Atmen, Blinzeln, Schwanz, Flügel, Feuerstoß); hier kommen Kopf, Kauern und Flug dazu.
// o.kopf: Winkel zum Ziel neben der Blickrichtung des Leibs, o.neig: nach unten (Bogenmaß), o.atem: Dauer des Feuers, o.flug
const TN_ATEM = 0.32; // so lange holt er Luft
function tnHaltungDrache(a, t, sd, o) {
  tnRuhe(a);
  const B = a.bones;
  const { alt, wach } = o;
  const atem = o.atem || 1.2;
  let wind = 0;
  let atk = 0;
  let speit = 0;
  const e1 = TN_ATEM + atem;
  if (alt < TN_ATEM) wind = alt / TN_ATEM;
  else if (alt < e1 + 0.5) {
    const p = alt < TN_ATEM + 0.14 ? (0.3 * (alt - TN_ATEM)) / 0.14 : alt < e1 ? 0.3 + 0.05 * Math.sin((alt - TN_ATEM) * 9) : 0.3 + 0.7 * ((alt - e1) / 0.5);
    atk = Math.max(0.001, 1 - p);
    speit = tnS(TN_ATEM, TN_ATEM + 0.12, alt) * (1 - tnS(e1 - 0.05, e1 + 0.15, alt));
  }
  const flug = o.flug || 0;
  // in Ruhe kauert er im Horst, den Hals zurückgelegt; die Pfoten bleiben stehen (die Beine rechnet wolfAnim3)
  const kau = (1 - wach) * (1 - flug) * (wind || atk ? 0 : 1);
  B[BQ.body].position.y -= 0.13 * kau;
  B[BQ.neck].rotation.x -= 0.2 * kau;
  B[BQ.head].rotation.x += 0.28 * kau;
  a.want = a.heading = 0;
  a.wd3 = 0;
  if (o.fest) a.wolf3 = { ph: 0, v: 0, g: 0, m: 0, blink: 9, bl: 0, ohr: 9, ohrT: 0, ohrS: 1, seed: 1, rz: 9, rzT: 0, kf: 0, fs: 9, fsT: 0 };
  wolfAnim3(a, { id: Math.floor(sd * 7), state: wach > 0.5 ? 'chase' : 'idle' }, B, t, o.dt || 0, false, false, flug ? 0 : atk, flug ? 0 : wind, 0);
  // beim Luftholen gehen die Flügel hoch, beim Feuerspeien stehen sie offen und zittern, danach legt er sie wieder an
  const fo = flug ? 0 : alt < TN_ATEM ? tnS(0, 1, wind) : alt < e1 + 0.5 ? 1 - tnS(e1, e1 + 0.5, alt) : 0;
  if (fo > 0) flugdracheFluegel3(a, B, fo, 0.62 * fo, 0.07 * fo * Math.sin(alt * 21), -0.06 * fo * Math.cos(alt * 21), 0.1 * fo);
  const ky = Math.max(-1.25, Math.min(1.25, o.kopf || 0));
  const fe = speit * 0.12 * Math.sin(alt * 7.3);
  B[BQ.neck].rotation.y += ky * 0.55 + fe;
  B[BQ.head].rotation.y += ky * 0.45 + fe * 0.6;
  const nei = (o.neig || 0) * Math.max(wach * 0.5, speit, flug);
  B[BQ.neck].rotation.x += nei * 0.45;
  B[BQ.head].rotation.x += nei * 0.5;
  if (speit > 0) B[BQ_JAW].rotation.x = Math.max(B[BQ_JAW].rotation.x, 0.62 * speit);
  // der Schwanz hängt über den Rand des Horsts
  const h = 1 - flug;
  B[BQ.tail].rotation.x -= 0.18 * h;
  B[21].rotation.x -= 0.42 * h;
  B[22].rotation.x -= 0.5 * h;
  if (flug) {
    const s = Math.sin(t * 13);
    flugdracheFluegel3(a, B, 1, 0.28, 0.75 * s, -0.55 * Math.cos(t * 13), 0.05);
    B[BQ.body].position.y += 0.05 * Math.cos(t * 13);
    // Beine angezogen
    for (const i of [3, 4]) { B[i].rotation.x += 0.9; B[i + 10].rotation.x -= 1.2; }
    for (const i of [5, 6]) { B[i].rotation.x += 0.75; B[i + 10].rotation.x += 0.3; }
    B[BQ.neck].rotation.x += 0.2;
  }
  return speit;
}

// Seele: schwebt, der Schweif weht nach, die Schwingen atmen; beim Strahl beugt sie sich vor, streckt die Hände und breitet
// die Schwingen aus (o.kraft 0 … 1: wie stark der Strahl gerade ist)
function tnHaltungSeele(a, t, sd, o) {
  tnRuhe(a);
  const B = a.bones;
  const w = o.wach;
  const kr = o.kraft || 0;
  const s1 = Math.sin(t * 1.5 + sd);
  B[TNS.leib].position.y += 0.035 * s1 + 0.02 * w;
  B[TNS.leib].position.x += 0.012 * Math.sin(t * 0.9 + sd * 2);
  B[TNS.leib].rotation.set(0.05 + 0.2 * w, 0.1 * (1 - w) * Math.sin(t * 0.5 + sd), 0.04 * Math.sin(t * 1.1 + sd));
  B[TNS.kopf].rotation.set(0.04 * Math.sin(t * 1.3 + sd) - 0.02 - 0.1 * w, 0.45 * (1 - w) * Math.sin(t * 0.37 + sd * 3), 0.05 * Math.sin(t * 0.8 + sd));
  // Schweif: jedes Stück folgt etwas später
  for (const [k, i] of [[1, TNS.s1], [2, TNS.s2], [3, TNS.s3]]) {
    B[i].rotation.set(0.13 * Math.sin(t * 2.1 + sd - k * 0.8) * (0.6 + 0.3 * k) + 0.1 * w, 0, 0.17 * Math.sin(t * 1.7 + sd * 2 - k * 0.9) * (0.5 + 0.3 * k));
    B[i].scale.set(1 + 0.05 * Math.sin(t * 5 + k), 1 + 0.05 * Math.sin(t * 4 - k), 1 + 0.05 * Math.sin(t * 5 + k));
  }
  // Arme: in Ruhe halten sie den Kern, beim Strahl nach vorn
  const zit = kr * 0.05 * Math.sin(t * 31);
  for (const [s, i] of [[1, TNS.armL], [-1, TNS.armR]]) {
    B[i].rotation.set(-0.45 - 0.75 * w + 0.07 * Math.sin(t * 1.9 + s) + zit, s * -0.34, s * (0.06 - 0.22 * w), 'YXZ');
    B[i + 1].rotation.set(-0.5 - 0.4 * w, 0, 0);
  }
  const p = 1 + 0.12 * Math.sin(t * 6 + sd) + 0.12 * w + 0.22 * kr;
  B[TNS.kern].scale.setScalar(p);
  B[TNS.kern].position.z += 0.1 * w;
  B[TNS.kern].position.y += 0.05 * w;
  // Schwingen
  const nf = a.model.nf;
  for (let i = 0; i < nf; i++) for (const [q, s] of [[0, 1], [1, -1]]) {
    const f = B[TNS.fl + i * 2 + q];
    const u = Math.sin(t * 1.5 + sd - 0.5 - i * 0.35);
    f.rotation.set(0.1 * u, s * (0.28 - 0.4 * w - 0.12 * u), s * (0.1 * u + 0.16 - 0.32 * w * (0.4 + i / nf)), 'YXZ');
    const r = 0.02 + 0.03 * u + 0.09 * w + 0.03 * kr * Math.sin(t * 17 + i * 2);
    f.position.x += s * r;
    f.position.y += 0.015 * u + 0.03 * w;
  }
  const ns = a.model.ns;
  if (ns) {
    const q = B[B.length - 1];
    q.rotation.set(0.1, ((Math.PI * 2) / ns) * (t / 4.189) + sd, 0.06, 'YXZ'); // nach 4,2 s steht jeder Splitter dort, wo der nächste war
    q.position.y += 0.04 * Math.sin(t * 1.5 + sd + 1) + 0.05 * w;
    q.scale.setScalar(1 + 0.12 * w);
  }
}
// Figur der Art ai hinstellen
function tnHaltung3(a, t, sd, o) {
  if (a.ai === 4) return tnHaltungSpule(a, t, sd, o);
  if (a.ai === 5) return tnHaltungGolem(a, t, sd, o);
  if (a.ai === 6) return tnHaltungDrache(a, t, sd, o);
  return tnHaltungSeele(a, t, sd, o);
}
// Wo die Figur steht: Höhe über dem Boden und Größe
const tnFigurY = (ai, st) => ZT_PH[ai][st] + (ai === 4 ? tnKugelH(st) : ai === 6 ? 0.1 : ai === 7 ? tnSeelenH(st) : 0);
const tnFigurG = (ai, st) => (TN.gr[ai] ? TN.gr[ai][st] : ai === 7 ? [0, 0.9, 1, 1.08, 1.16, 1.26][st] : [0, 0.94, 1, 1.04, 1.08, 1.14][st]);
