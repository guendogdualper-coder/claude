'use strict';
// =====================================================================
// Besatzung der Türme (seit 16.60)
//
// Bis 16.59 stand auf jedem Pfeilturm dieselbe einfache Wache: Klotzbeine, Kittel, Kugelkopf mit zwei Punkten, fest mit
// der Armbrust verbacken – je Stufe nur anders gefärbt. Frost- und Feuerturm waren leer. Jetzt hat jeder Turm eine
// richtige Figur aus dem Baukasten der Spielfiguren (humanoid3): Gesicht, Bart, Hände, Gelenke, und je Stufe eine eigene
// Ausrüstung.
// - Pfeilturm: Späher (Steppwams, Lederkappe) → Armbrustschütze (Kettenhemd, Eisenhut) → Burgwache (Harnisch, Federbusch)
//   → Festungswache (dunkler Stahl, Umhang) → Königsgarde (Gold und Blau, Flügelhelm). Er kurbelt die Winde mit beiden
//   Händen, legt an, zielt und fängt den Rückstoß ab.
// - Frostturm: Eismagierin, hält den Kristall mit erhobener Hand in der Schwebe und stößt beim Schuss den Stab zum Ziel.
// - Feuerturm: Feuerhüter mit Lederschürze und Schürhaken, der in der Glut stochert und sie zum Ziel schleudert.
// Modelle: twModell3 (eines je Art und Stufe, gemeinsam für alle Türme), Haltung je Bild: twHaltung3. Aufgerufen aus
// ztTuerme3 (zuhause-turmkraft.js). 2D: zt2Wache, zt2Magierin und zt2Hueter (zuhause-tuerme2d.js).
// =====================================================================

const TURMW = {
  // Größe der Figuren je Turmart (Modell etwa 1,5 hoch) und fertige Modelle (gen: Zeichenkontext, siehe twModell3)
  gr: [0.8, 0.78, 0.78], modelle: new Map(), gen: -1
};

// --- Ausrüstung je Art und Stufe --------------------------------------------------------------------------------------------------
// Steppwams: Nähte senkrecht, ein breiter Saum
function twSteppung(A, g, farbe) {
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * Math.PI * 2 + 0.28;
    const pts = [[0.1, 0.162], [0.17, 0.19], [0.24, 0.222], [0.3, 0.238], [0.36, 0.212]].map(([y, r]) => [Math.sin(a) * r * g.bk, g.hipY + y, Math.cos(a) * r * 0.84 * g.bk]);
    A(tube3(pts, 0.007, 0.007, 6, 4), farbe, { bone: BH.chest, mat: 'face' });
  }
}
// Kettenhemd: Ringreihen auf Ärmeln und Schoß
function twKetten(A, g, farbe, dunkel) {
  for (const [sx, ab] of [[1, BH.armL], [-1, BH.armR]]) for (let k = 0; k < 6; k++) {
    A(torus3(+(g.armR * (1.16 - k * 0.035)).toFixed(4), 0.0085, Math.PI * 2, 3, 12), k % 2 ? farbe : dunkel, { bone: ab, p: [sx * g.shX, g.shY - 0.05 - k * 0.052, 0], r: [Math.PI / 2, 0, 0], mat: 'face' });
  }
}
// Köcher an der rechten Hüfte mit Bolzen
function twKoecher(A, g, leder, feder, metall) {
  const W = framed(A, partFrame([-0.235 * g.bk, g.hipY - 0.04, -0.07], [0.3, 0, 0.16]), BH.hips);
  W(lathe3('twkoecher', [[0, -0.2], [0.052, -0.2], [0.06, -0.06], [0.068, 0.1], [0, 0.101]], 10), leder, {});
  for (const y of [-0.17, 0.085]) W(torus3(y > 0 ? 0.068 : 0.056, 0.01, Math.PI * 2, 4, 12), metall, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], shine: 0.8 });
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    const p = [Math.cos(a) * 0.034, 0.15 + (k % 2) * 0.018, Math.sin(a) * 0.034];
    W(limb3(0.1, 0.006, 0.006, 3), '#d9c79a', { p: [p[0], p[1] - 0.05, p[2]] });
    for (const r of [0, Math.PI / 2]) W(roundBox(0.036, 0.05, 0.005, 0.002), k % 2 ? darker(feder, 0.18) : feder, { p, r: [0, r + a, 0] });
  }
}
// Waffenrock: Tuchbahnen vorn und hinten mit Borte und Zeichen
function twWaffenrock(A, g, tuch, borte, zeichen) {
  for (const s of [1, -1]) {
    const W = framed(A, partFrame([0, g.hipY - 0.13, s * 0.225 * g.bk], [-s * 0.17, s > 0 ? 0 : Math.PI, 0]), BH.hips);
    W(roundBox(0.21, 0.3, 0.018, 0.009), tuch, { shade: 0.18 });
    W(roundBox(0.215, 0.024, 0.024, 0.008), borte, { p: [0, -0.142, 0], shine: 0.5 });
    for (const x of [-1, 1]) W(roundBox(0.012, 0.28, 0.022, 0.005), borte, { p: [x * 0.1, 0, 0], mat: 'face' });
  }
  if (zeichen) zeichen(framed(A, partFrame([0, g.hipY + 0.2, 0.2 * g.bk + 0.004], [-0.06, 0, 0]), BH.chest));
}
// Brustbahn des Waffenrocks über dem Kettenhemd
function twBrustbahn(A, g, tuch, borte) {
  const pts = [[0.09, 0.168], [0.17, 0.196], [0.25, 0.224], [0.31, 0.236], [0.375, 0.204]];
  for (const s of [1, -1]) for (let i = 0; i < pts.length - 1; i++) {
    const [y0, r0] = pts[i];
    const [y1, r1] = pts[i + 1];
    const zm = ((r0 + r1) / 2) * 0.84 * g.bk + 0.004;
    A(roundBox(0.23, +(y1 - y0 + 0.018).toFixed(3), 0.03, 0.012), tuch, { bone: BH.chest, p: [0, g.hipY + (y0 + y1) / 2, s * zm], r: [-s * Math.atan2((r1 - r0) * 0.84, y1 - y0) * -1, 0, 0] });
    for (const x of [-1, 1]) A(roundBox(0.013, +(y1 - y0 + 0.014).toFixed(3), 0.034, 0.005), borte, { bone: BH.chest, p: [x * 0.113, g.hipY + (y0 + y1) / 2, s * (zm - 0.004)], r: [Math.atan2((r1 - r0) * 0.84, y1 - y0) * s, 0, 0], mat: 'face' });
  }
}
// Zeichen: gekreuzte Bolzen, Pfeil, Krone
const TW_ZEICHEN = {
  bolzen: (farbe) => (W) => {
    for (const s of [-1, 1]) {
      W(roundBox(0.016, 0.17, 0.014, 0.006), farbe, { p: [0, -0.005, 0.014], r: [0, 0, -s * 0.7], shine: 0.6 });
      W(horn3(0.05, 0.022, 4), farbe, { p: [s * 0.05, 0.06, 0.014], r: [0, 0, -s * 0.7], shine: 0.8 });
    }
  },
  pfeil: (farbe) => (W) => {
    W(roundBox(0.02, 0.15, 0.016, 0.007), farbe, { p: [0, -0.01, 0.014], shine: 0.6 });
    W(horn3(0.07, 0.036, 4), farbe, { p: [0, 0.055, 0.014], s: [1, 1, 0.5], shine: 0.9 });
    for (const s of [-1, 1]) for (const y of [-0.06, -0.03]) W(roundBox(0.045, 0.012, 0.012, 0.004), farbe, { p: [s * 0.02, y - 0.004, 0.014], r: [0, 0, s * 0.7] });
  },
  krone: (farbe) => (W) => {
    W(roundBox(0.12, 0.028, 0.018, 0.007), farbe, { p: [0, -0.03, 0.014], shine: 1 });
    for (const [x, h] of [[-0.05, 0.06], [0, 0.085], [0.05, 0.06]]) {
      W(horn3(h, 0.024, 4), farbe, { p: [x, -0.02, 0.014], s: [1, 1, 0.5], shine: 1 });
      W(sphere3(0.011, 6, 4), '#fff2c8', { p: [x, -0.02 + h, 0.016], shine: 1 });
    }
  }
};
// Helme (Kopfradius als Einheit, siehe headFrame3)
function twHelm(art, o) {
  return (A, hb, hc, hr) => {
    const W = headFrame3(A, hb, hc, hr);
    const dome = (col, k = 1.12, th = 0.54) => W(cap3(k, Math.PI * th, 0, Math.PI * 2, 18, 9), col, { p: [0, 0.05, -0.02], r: [-0.14, 0, 0], top: lighter(col, 0.3), topK: 0.4, shine: 0.9 });
    const reif = (r, t, y, col, rx = 0.14) => W(torus3(r, t, Math.PI * 2, 5, 24), col, { p: [0, y, 0], r: [Math.PI / 2 - rx, 0, 0], shine: 1 });
    if (art === 'haube') {
      // Kettenhaube bis auf die Schultern, darüber der Eisenhut mit Krempe und Kinnriemen
      W(hoodShell3(1.13, Math.PI * 0.9, 0.78), o.kette, { p: [0, 0.02, -0.03], shade: 0.2, shine: 0.35 });
      for (let k = 0; k < 5; k++) hArc3(W, 1.14 + (k > 2 ? 0.02 : 0), 0.022, 0.12 - k * 0.24, Math.PI, 4.3, k % 2 ? lighter(o.kette, 0.12) : darker(o.kette, 0.18), { mat: 'face' });
      W(lathe3('twkragen', [[0.62, 0.16], [0.86, 0.02], [1.14, -0.2], [1.2, -0.26]], 18), o.kette, { p: [0, -0.92, -0.04], s: [1, 1, 0.86], shade: 0.2, shine: 0.35 });
      W(cap3(1.18, Math.PI * 0.4, 0, Math.PI * 2, 18, 8), o.metall, { p: [0, 0.16, -0.04], r: [-0.12, 0, 0], top: lighter(o.metall, 0.3), topK: 0.4, shine: 1 });
      W(lathe3('twkrempe', [[1.08, 0.07], [1.32, 0.0], [1.52, -0.09], [1.5, -0.12], [1.28, -0.05], [1.06, 0.0]], 24), o.metall, { p: [0, 0.48, -0.06], r: [-0.12, 0, 0], shine: 1, top: lighter(o.metall, 0.22), topK: 0.5 });
      W(torus3(1.13, 0.045, Math.PI * 2, 4, 22), o.zier, { p: [0, 0.56, -0.07], r: [Math.PI / 2 - 0.12, 0, 0], shine: 1 });
      W(torus3(1.17, 0.035, Math.PI, 3, 14), darker(o.metall, 0.2), { p: [0, 0.16, -0.04], r: [-0.12, Math.PI / 2, 0], shine: 0.8 });
      return;
    }
    if (art === 'burg') {
      // Burgwache: Nasenschutz, Wangenklappen, Grat und ein hoher Federbusch
      dome(o.metall);
      reif(1.12, 0.075, 0.15, o.zier);
      W(roundBox(0.15, 0.56, 0.09, 0.035), o.metall, { p: [0, 0.02, 1.09], r: [-0.14, 0, 0], shine: 1 });
      W(torus3(1.15, 0.065, Math.PI, 4, 16), o.zier, { p: [0, 0.05, -0.02], r: [-0.14, Math.PI / 2, 0], shine: 1 });
      for (const sx of [-1, 1]) {
        W(roundBox(0.14, 0.62, 0.42, 0.07), o.metall, { p: [sx * 0.97, -0.24, 0.12], r: [0, sx * 0.12, sx * 0.06], shine: 0.8, top: lighter(o.metall, 0.2), topK: 0.3 });
        W(sphere3(0.07, 8, 6), o.zier, { p: [sx * 1.08, 0.02, 0.1], shine: 1 });
      }
      twBusch(W, o.busch, 7, 0.95);
      return;
    }
    if (art === 'festung') {
      // Festungswache: hochgeklapptes Visier, Nackenschirm, Kamm aus dunklem Rosshaar
      dome(o.metall, 1.14, 0.56);
      reif(1.13, 0.07, 0.12, o.zier);
      W(geo3('neckguard', () => new THREE.SphereGeometry(1, 16, 6, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.45, Math.PI * 0.28)), o.metall, { p: [0, 0.05, 0], s: 1.24, r: [0, Math.PI, 0], shine: 0.7 });
      // Stirnband mit Nieten, Nasenschutz, tiefe Wangenklappen mit Scheiben
      W(roundBox(0.15, 0.6, 0.09, 0.035), o.metall, { p: [0, 0.0, 1.1], r: [-0.14, 0, 0], shine: 1 });
      for (let k = 0; k < 7; k++) {
        const m = -1.2 + k * 0.4;
        W(sphere3(0.045, 6, 4), '#c9d0d8', { p: [Math.sin(m) * 1.19, 0.12 + 0.16 * Math.cos(m), Math.cos(m) * 1.19], shine: 1 });
      }
      for (const sx of [-1, 1]) {
        W(roundBox(0.16, 0.7, 0.5, 0.07), o.metall, { p: [sx * 0.98, -0.28, 0.14], r: [0, sx * 0.14, sx * 0.07], shine: 0.8 });
        W(G3.disc(), o.zier, { p: [sx * 1.13, 0.1, 0.06], r: [0, (sx * Math.PI) / 2, 0], s: [0.13, 0.13, 0.7], shine: 1 });
      }
      // Bürste aus Rosshaar längs über den Helm: Schiene und zwei Reihen Büschel
      W(torus3(1.17, 0.07, Math.PI * 0.86, 4, 18), o.zier, { p: [0, 0.05, -0.02], r: [-0.1, Math.PI / 2, 0], shine: 1 });
      for (let k = 0; k < 12; k++) {
        const f = 0.62 + k * 0.2;
        for (const s of [-1, 1]) coneAlong(W, horn3(1, 0.5, 5), [s * 0.05, 0.05 + Math.sin(f) * 1.14, -0.02 + Math.cos(f) * 1.14], [s * 0.16, Math.sin(f), Math.cos(f) - 0.25], 0.62 - Math.abs(k - 5) * 0.03, 0.3, (k + (s > 0)) % 2 ? darker(o.busch, 0.14) : o.busch, { shade: 0.15 });
      }
      return;
    }
    // Königsgarde: goldener Flügelhelm mit blauem Busch und Stirnjuwel
    dome(o.metall);
    reif(1.12, 0.08, 0.14, o.zier);
    W(torus3(1.15, 0.06, Math.PI, 4, 16), o.zier, { p: [0, 0.05, -0.02], r: [-0.14, Math.PI / 2, 0], shine: 1 });
    W(roundBox(0.13, 0.42, 0.08, 0.03), o.metall, { p: [0, 0.05, 1.1], r: [-0.14, 0, 0], shine: 1 });
    W(G3.gem(), '#6fb4ff', { p: [0, 0.42, 1.12], s: [0.13, 0.18, 0.08], mat: 'glow' });
    for (const sx of [-1, 1]) {
      W(roundBox(0.14, 0.6, 0.42, 0.07), o.metall, { p: [sx * 0.97, -0.24, 0.12], r: [0, sx * 0.12, sx * 0.06], shine: 1, top: lighter(o.metall, 0.25), topK: 0.3 });
      wing3(W, [sx * 1.06, 0.2, 0.0], sx, 5, 1.15, '#fdf6e4', o.zier, {});
    }
    twBusch(W, o.busch, 9, 1.12);
  };
}
// Federbusch: Federn in zwei Reihen, die nach hinten überhängen
function twBusch(W, farbe, n, lg) {
  for (let k = 0; k < n; k++) {
    const u = k / (n - 1);
    const s = (k % 2 ? 1 : -1) * 0.09;
    const z = 0.34 - u * 0.75;
    const h = lg * (0.95 - Math.abs(u - 0.4) * 0.5);
    const c = k % 3 === 0 ? lighter(farbe, 0.16) : k % 3 === 1 ? farbe : darker(farbe, 0.12);
    W(tube3([[s * 0.4, 1.02 - Math.abs(z) * 0.18, z], [s, 1.02 + h * 0.62, z - 0.06], [s * 1.5, 1.02 + h * 0.86, z - 0.34], [s * 1.7, 1.02 + h * 0.62, z - 0.72]], 0.115, 0.035, 7, 5), c, { shade: 0.12 });
  }
  W(cyl3(0.12, 0.16, 0.14, 8), darker(farbe, 0.45), { p: [0, 1.1, 0.02], shine: 0.6 });
}
// Umhang außen am Rücken mit Borte; Fellkragen auf Wunsch
const TW_HAUT = ['', '#e2ad82', '#edc49c', '#d29a70', '#c98f68', '#efc8a4'];

// Pfeilturm
function twSchuetze(st) {
  const c = {
    male: true, oval: true, neckUp: 0.045, headR: 0.214, legLen: 0.5, armLen: 0.43, bulk: [0, 1.06, 1.1, 1.12, 1.18, 1.12][st], jaw: 1.16, squareJaw: true, blush: false, pouch: false, noBuckle: false,
    skin: TW_HAUT[st], covered: true, padStyle: 'plate'
  };
  if (st === 1) {
    Object.assign(c, {
      torso: '#8c8a50', sleeve: '#e3d2a6', skirt: '#7a7844', flap: '#7a7844', pants: '#5b4632', boots: '#4b3423', gloves: '#6b4a2e', belt: '#4a301c', buckle: '#c9a35a', bracer: '#7a5030', legWraps: '#c9b184', scarf: '#c4532c', scarfTails: false,
      eyeColor: '#4a6a3a', hair: { style: 0, color: '#7a4a26' }, beard: '#7a4a26', beardKind: 'short', mark: 1, gesicht: { nase: { k: 0.98 }, mund: { laecheln: 1 } }
    });
    c.headgear = kriegerHelm3(0, '#8d6238', '#c8402f', '#c9a35a');
    c.gear = (A, g) => {
      twSteppung(A, g, darker('#8c8a50', 0.26));
      twKoecher(A, g, '#7a5030', '#efe8da', '#c9a35a');
      // Umhängetasche mit Riemen quer über die Brust
      A(roundBox(0.036, 0.52, 0.43, 0.016), '#5a3a20', { bone: BH.chest, p: [0, g.chestY + 0.02, 0], r: [0, 0, 0.68], noOutline: true });
      A(roundBox(0.12, 0.11, 0.06, 0.024), '#8a5a34', { bone: BH.hips, p: [0.22 * g.bk, g.hipY - 0.05, 0.08], r: [0, -0.9, 0] });
      A(roundBox(0.125, 0.05, 0.068, 0.02), '#6b4426', { bone: BH.hips, p: [0.223 * g.bk, g.hipY - 0.02, 0.083], r: [0, -0.9, 0] });
    };
  } else if (st === 2) {
    Object.assign(c, {
      torso: '#7f8791', sleeve: '#7f8791', skirt: '#6d757f', flap: '#b7392a', pants: '#4a3c34', boots: '#3c2c20', gloves: '#6b4a2e', belt: '#3f2a1a', buckle: '#d8b45c', cuff: '#59616b', collar: '#6d757f', kneePads: '#8d6238',
      eyeColor: '#5a6a7a', hair: null, beard: '#b0702e', beardKind: 'mustache', gesicht: { nase: { k: 1.05, b: 1.12, knolle: 1 }, braue: { d: 1.2 } }
    });
    c.headgear = twHelm('haube', { kette: '#8b939d', metall: '#b4bcc6', zier: '#c9a35a' });
    c.gear = (A, g) => {
      twKetten(A, g, '#aab2bc', '#5d656f');
      twBrustbahn(A, g, '#c03c2c', '#f1dcae');
      twWaffenrock(A, g, '#c03c2c', '#f1dcae', TW_ZEICHEN.bolzen('#fbeed0'));
      twKoecher(A, g, '#5a3a22', '#d24a34', '#b4bcc6');
    };
  } else if (st === 3) {
    Object.assign(c, {
      torso: '#7f8791', sleeve: '#7f8791', skirt: '#a5281f', flap: '#a5281f', pants: '#4d525a', boots: '#3a3f47', gloves: '#5a4030', belt: '#4a2c1c', buckle: '#e8c46a', cuff: '#59616b', collar: '#c9a35a',
      cuirass: '#b9c2cd', cuirassRim: '#d6ac50', pads: '#b9c2cd', padTrim: '#d6ac50', padBig: 0.82, greaves: '#aeb7c2', bracer: '#aeb7c2', gauntlets: '#aeb7c2',
      eyeColor: '#3e5a78', hair: null, beard: '#3b281c', beardKind: 'short', gesicht: { nase: { l: 1.08, haken: 0.08 }, braue: { d: 1.25, w: -0.04 } }
    });
    c.headgear = twHelm('burg', { metall: '#bcc5d0', zier: '#d6ac50', busch: '#d2392a' });
    c.gear = (A, g) => {
      twKetten(A, g, '#aab2bc', '#5d656f');
      twWaffenrock(A, g, '#c5352a', '#e2b95c', null);
      TW_ZEICHEN.pfeil('#e8c46a')(framed(A, partFrame([0, g.hipY + 0.25, 0.235 * g.bk], [-0.02, 0, 0]), BH.chest));
      twKoecher(A, g, '#4a2c1c', '#d24a34', '#d6ac50');
    };
  } else if (st === 4) {
    Object.assign(c, {
      torso: '#3a3f48', sleeve: '#4a515c', skirt: '#4a1620', flap: '#5e1c28', pants: '#2f333b', boots: '#23262c', gloves: '#2c2a2e', belt: '#241a16', buckle: '#b9c2cd', cuff: '#2c3038', collar: '#8f2a38', wideBelt: true,
      cuirass: '#5b6471', cuirassRim: '#a83a46', pads: '#5b6471', padTrim: '#8e97a3', padBig: 0.96, greaves: '#525a66', gauntlets: '#525a66', bracer: '#525a66',
      cape: '#7a2231', lining: '#35121a', capeTier: 2, capeMetal: '#8e97a3', capeCls: 'krieger',
      eyeColor: '#7a5a34', hair: null, beard: '#241c1a', beardKind: 'long', mark: 2, angry: false, eyeShape: 3, gesicht: { nase: { k: 1.08, b: 1.12, hoecker: 1 }, braue: { d: 1.4, w: -0.08 }, falten: 0.3 }
    });
    c.headgear = twHelm('festung', { metall: '#606a77', zier: '#a83a46', busch: '#a02c3a' });
    c.gear = (A, g) => {
      twKetten(A, g, '#717a86', '#33383f');
      twWaffenrock(A, g, '#7d2430', '#8e97a3', null);
      TW_ZEICHEN.bolzen('#c9d0d8')(framed(A, partFrame([0, g.hipY + 0.25, 0.235 * g.bk], [-0.02, 0, 0]), BH.chest));
      twKoecher(A, g, '#2c211d', '#9c2f38', '#8e97a3');
    };
  } else {
    Object.assign(c, {
      torso: '#27509c', sleeve: '#e9edf4', skirt: '#2f5db0', flap: '#2f5db0', pants: '#e9edf4', boots: '#c99a34', gloves: '#e9edf4', belt: '#8a5a24', buckle: '#fff2c0', cuff: '#f0cc66', collar: '#f0cc66', wideBelt: true,
      cuirass: '#f0c755', cuirassRim: '#fff0bc', pads: '#f0c755', padTrim: '#fff0bc', padBig: 0.92, greaves: '#eec04a', gauntlets: '#eec04a', bracer: '#eec04a', padGem: '#7ab8ff',
      cape: '#2f5fc0', lining: '#1c3a7c', capeTier: 7, capeMetal: '#f0cc66', capeCls: 'krieger',
      eyeColor: '#2f6ab8', hair: null, beard: '#d9a24a', beardKind: 'short', gesicht: { nase: { l: 1.02 }, braue: { d: 1.05 } }
    });
    c.headgear = twHelm('garde', { metall: '#f2ca5a', zier: '#fff0bc', busch: '#3a72d8' });
    c.gear = (A, g) => {
      twWaffenrock(A, g, '#2f5fc0', '#f0cc66', null);
      TW_ZEICHEN.krone('#fff6d8')(framed(A, partFrame([0, g.hipY + 0.26, 0.235 * g.bk], [-0.02, 0, 0]), BH.chest));
      twKoecher(A, g, '#27509c', '#f0f4fa', '#f0cc66');
    };
  }
  return c;
}

// Frostturm: Eismagierin
function twEismagierin(st) {
  const robe = ['', '#7fa6c6', '#6a9ccb', '#4f8fd0', '#3c74c4', '#2d5cb4'][st];
  const saum = st >= 5 ? '#f4e6b0' : st >= 3 ? '#e6eef6' : '#dfe9f2';
  const fell = '#f4f9fd';
  const c = {
    female: true, oval: true, neckUp: 0.045, headR: 0.21, legLen: 0.52, armLen: 0.41, bulk: 0.96, jaw: 0.94, blush: false, pouch: false,
    skin: ['', '#f0cfb4', '#eccbb2', '#f3d6c2', '#e9c8b4', '#f6dccb'][st], eyeColor: '#3f9ad8', lips: true,
    torso: robe, sleeve: robe, robe, hemTrim: saum, wideSleeves: true, cuff: saum, collar: saum, gloves: null, belt: st >= 3 ? '#dfe7ef' : '#8a6a4a', buckle: st >= 5 ? '#f0cc66' : '#dff4ff', sash: false, robeShine: 0.12,
    hair: { style: st >= 4 ? 2 : 4, color: ['', '#c9a368', '#dcb766', '#a9512c', '#33272c', '#dfe8f4'][st] }, earrings: '#9fe0ff', furCollar: fell,
    cape: st >= 2 ? darker(robe, 0.14) : null, lining: '#dcebf6', capeTier: [0, 0, 1, 2, 6, 7][st], capeMetal: saum, capeCls: 'magier',
    gesicht: { augen: { k: 1.05 }, nase: { k: 0.9 }, mund: { laecheln: st < 4 ? 1 : 0 } }
  };
  c.gloves = c.skin;
  c.covered = st === 1 ? 'hood' : 'band';
  if (st === 1) c.hair = null;
  c.braid = st === 1 ? '#c9b08a' : null;
  c.headgear = (A, hb, hc, hr) => {
    const W = headFrame3(A, hb, hc, hr);
    if (st === 1) {
      // Kapuze mit Fellrand
      W(hoodShell3(1.16, Math.PI * 0.86, 0.82), robe, { p: [0, 0.04, -0.05], shade: 0.2 });
      W(hoodInner3(1.12, Math.PI * 0.86, 0.82), darker(robe, 0.4), { p: [0, 0.04, -0.05] });
      for (let k = 0; k < 13; k++) {
        const a = -0.35 + (k / 12) * (Math.PI + 0.7);
        W(sphere3(1, 7, 5), k % 2 ? fell : '#dfeaf3', { p: [Math.cos(a) * 1.0, 0.08 + Math.sin(a) * 1.02, 0.5 + 0.12 * Math.sin(a)], s: [0.17, 0.17, 0.15] });
      }
      return;
    }
    // Reif mit Eiszacken, je Stufe höher
    W(torus3(1.09, 0.055, Math.PI * 2, 4, 24), st >= 5 ? '#f0cc66' : '#c9d8e6', { p: [0, 0.36, -0.02], r: [Math.PI / 2 - 0.14, 0, 0], shine: 1 });
    const n = [0, 0, 3, 5, 7, 9][st];
    for (let k = 0; k < n; k++) {
      const m = (k - (n - 1) / 2) * (st >= 4 ? 0.36 : 0.4);
      const h = (0.34 + st * 0.12) * (1 - Math.abs(k - (n - 1) / 2) * (0.62 / Math.max(1, n - 1)) * 1.25);
      coneAlong(W, horn3(1, 0.5, 4), [Math.sin(m) * 1.08, 0.38 + 0.14 * Math.cos(m), Math.cos(m) * 1.08], [Math.sin(m) * 0.35, 1, Math.cos(m) * 0.25], h, 0.2, k % 2 ? '#8fdcff' : '#d8f6ff', { mat: 'glow' });
    }
    W(G3.gem(), '#5fc8ff', { p: [0, 0.5, 1.12], s: [0.1, 0.15, 0.07], mat: 'glow' });
  };
  c.gear = (A, g) => {
    // Eisstab in der linken Hand (rechts hält sie den Kristall in der Schwebe)
    const hand = [g.shX, g.shY - g.armLen - g.armR * 0.5, 0.02];
    const W = framed(A, partFrame(hand, [0.22, 0, -0.08]), BH.handL);
    const holz = st >= 4 ? '#c9d8e6' : '#7a8ea2';
    W(cyl3(0.016, 0.02, 1.3, 7), holz, { p: [0, 0.03, 0], shine: st >= 4 ? 0.8 : 0.2 });
    for (const y of [-0.05, 0.05, 0.6, -0.56]) W(torus3(0.024, 0.009, Math.PI * 2, 4, 10), st >= 5 ? '#f0cc66' : '#e6eef6', { p: [0, y, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
    for (const s of [-1, 1]) W(tube3([[s * 0.012, 0.66, 0], [s * 0.08, 0.74, 0], [s * 0.095, 0.87, 0], [s * 0.04, 0.99, 0]], 0.018, 0.006, 7, 5), holz, { shine: 0.8 });
    coneAlong(W, horn3(1, 0.5, 6), [0, 0.8, 0], [0, 1, 0], 0.17 + st * 0.012, 0.09 + st * 0.006, '#8fdcff', { shine: 1, top: '#f2fcff', topK: 0.6 });
    coneAlong(W, horn3(1, 0.5, 6), [0, 0.8, 0], [0, -1, 0], 0.09, 0.09 + st * 0.006, '#4fb4ec', { shine: 1 });
    W(sphere3(0.022, 7, 5), '#eafcff', { p: [0, 0.8, 0.045], mat: 'glow' });
    // Eisstern auf der Brust, Schärpe mit Schneezeichen
    const B = framed(A, partFrame([0, g.neckY - 0.13, 0.2 * g.bk], [-0.2, 0, 0]), BH.chest);
    for (let k = 0; k < 3; k++) B(roundBox(0.1, 0.013, 0.012, 0.004), '#eafaff', { r: [0, 0, (k * Math.PI) / 3], mat: 'glow' });
    if (st >= 3) {
      const S = framed(A, partFrame([0, g.hipY - 0.12, 0.2 * g.bk], [-0.2, 0, 0]), BH.hips);
      S(roundBox(0.13, 0.34, 0.016, 0.007), '#eaf3fa', { shade: 0.15 });
      S(roundBox(0.135, 0.022, 0.022, 0.006), saum, { p: [0, -0.16, 0], shine: 0.6 });
      for (const y of [0.05, -0.06]) for (let k = 0; k < 3; k++) S(roundBox(0.06, 0.009, 0.012, 0.003), robe, { p: [0, y, 0.008], r: [0, 0, (k * Math.PI) / 3], mat: 'face' });
    }
  };
  return c;
}

// Feuerturm: Feuerhüter
function twFeuerhueter(st) {
  const haar = ['', '#a8401c', '#c04a1a', '#8a2f14', '#d0581c', '#e0682a'][st];
  const metall = st >= 5 ? '#f0c755' : st >= 3 ? '#6a6460' : '#5a5048';
  const c = {
    male: true, oval: true, neckUp: 0.045, headR: 0.216, legLen: 0.48, armLen: 0.43, bulk: 1.18 + (st >= 4 ? 0.04 : 0), jaw: 1.18, squareJaw: true, blush: false, pouch: false,
    skin: ['', '#d79a70', '#c98a62', '#b87a54', '#cf9068', '#d99c74'][st], eyeColor: '#c8641e',
    torso: '#6b3a28', sleeve: null, skirt: '#4a2a1e', flap: '#4a2a1e', pants: '#3a2a24', boots: '#2a201c', gloves: '#3a2c26', belt: '#2a1c16', buckle: metall, wideBelt: true, collar: '#3a2018',
    hair: st <= 2 ? { style: 5, color: haar } : null, beard: haar, beardKind: st >= 3 ? 'braid' : 'long', covered: st >= 3,
    eyeShape: 3, gesicht: { augen: { k: 0.94 }, nase: { k: 1.06, b: 1.2, knolle: 1 }, braue: { d: 1.4, w: 0.05 }, falten: 0.3 },
    padStyle: 'plate'
  };
  c.sleeve = c.skin;
  if (st >= 3) Object.assign(c, { pads: metall, padTrim: st >= 5 ? '#fff0bc' : '#c8602a', padBig: 0.72 });
  if (st >= 4) Object.assign(c, { gauntlets: metall, cape: st >= 5 ? '#a32a18' : '#5a1e16', lining: '#2c0f0c', capeTier: 5, capeMetal: metall, capeCls: 'krieger' });
  c.headgear = (A, hb, hc, hr) => {
    const W = headFrame3(A, hb, hc, hr);
    if (st <= 2) {
      // Schutzbrille auf der Stirn (Stufe 1), Kopftuch mit Knoten (Stufe 2)
      if (st === 2) {
        W(cap3(1.07, Math.PI * 0.44, 0, Math.PI * 2, 18, 8), '#c8361e', { p: [0, 0.1, -0.05], r: [-0.3, 0, 0], shade: 0.2 });
        W(torus3(1.05, 0.06, Math.PI * 2, 4, 22), '#8f2414', { p: [0, 0.26, -0.03], r: [Math.PI / 2 - 0.3, 0, 0] });
        W(sphere3(0.15, 8, 6), '#8f2414', { p: [0, 0.0, -1.06] });
        for (const s of [-1, 1]) coneAlong(W, horn3(1, 0.5, 5), [0, 0.0, -1.06], [s * 0.4, -1, -0.35], 0.62, 0.3, '#c8361e', {});
      }
      const y = st === 2 ? 0.52 : 0.46;
      W(torus3(1.04, 0.045, Math.PI * 2, 4, 22), '#3a2418', { p: [0, y - 0.02, -0.02], r: [Math.PI / 2 - 0.3, 0, 0] });
      for (const s of [-1, 1]) {
        W(cyl3(0.24, 0.26, 0.16, 12), '#8a6a3a', { p: [s * 0.31, y + 0.18, 0.95], r: [Math.PI / 2 - 0.42, 0, s * -0.2], shine: 0.8 });
        W(cyl3(0.17, 0.17, 0.04, 12), '#ffb44a', { p: [s * 0.325, y + 0.215, 1.035], r: [Math.PI / 2 - 0.42, 0, s * -0.2], mat: 'glow' });
      }
      return;
    }
    // Eisenhaube mit Hörnern (Stufe 3 und 4), goldene Flammenkrone (Stufe 5)
    W(cap3(1.12, Math.PI * 0.54, 0, Math.PI * 2, 18, 9), metall, { p: [0, 0.05, -0.02], r: [-0.14, 0, 0], top: lighter(metall, 0.25), topK: 0.4, shine: 0.9 });
    W(torus3(1.12, 0.075, Math.PI * 2, 5, 24), st >= 5 ? '#fff0bc' : '#c8602a', { p: [0, 0.15, 0], r: [Math.PI / 2 - 0.14, 0, 0], shine: 1 });
    for (const s of [-1, 1]) {
      W(roundBox(0.14, 0.52, 0.38, 0.07), metall, { p: [s * 0.97, -0.18, 0.1], r: [0, s * 0.12, s * 0.06], shine: 0.8 });
      if (st < 5) curvedHorn3(W, [[s * 0.86, 0.52, 0.05], [s * 1.28, 0.7, 0.05], [s * 1.5, 1.02, 0.1], [s * 1.42, 1.42, 0.2]], 0.2, '#e6d8b8', { shine: 0.4 });
    }
    if (st >= 5) for (let k = 0; k < 9; k++) {
      const m = -1.5 + k * 0.375;
      const h = 0.75 - Math.abs(k - 4) * 0.09;
      coneAlong(W, horn3(1, 0.5, 5), [Math.sin(m) * 1.06, 0.36 + 0.14 * Math.cos(m), Math.cos(m) * 1.06], [Math.sin(m) * 0.4, 1, Math.cos(m) * 0.25], h, 0.26, k % 2 ? '#ff7a2a' : '#ffc24a', { mat: 'glow' });
    }
    W(G3.gem(), '#ff7a2a', { p: [0, 0.42, 1.13], s: [0.12, 0.17, 0.08], mat: 'glow' });
  };
  c.gear = (A, g) => {
    // Lederschürze: Latz und Schoß mit Nähten, Trägern und Brandflecken
    const leder = ['', '#8a5a34', '#7d4f2e', '#6a4028', '#5a3422', '#5e2a1e'][st];
    const pts = [[0.09, 0.168], [0.17, 0.196], [0.25, 0.224], [0.33, 0.232]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [y0, r0] = pts[i];
      const [y1, r1] = pts[i + 1];
      A(roundBox(0.27 - i * 0.02, +(y1 - y0 + 0.018).toFixed(3), 0.03, 0.012), leder, { bone: BH.chest, p: [0, g.hipY + (y0 + y1) / 2, ((r0 + r1) / 2) * 0.84 * g.bk + 0.008], r: [Math.atan2((r1 - r0) * 0.84, y1 - y0), 0, 0] });
    }
    const S = framed(A, partFrame([0, g.hipY - 0.16, 0.235 * g.bk], [-0.15, 0, 0]), BH.hips);
    S(roundBox(0.36, 0.38, 0.022, 0.01), leder, { shade: 0.2 });
    for (const x of [-1, 1]) S(roundBox(0.012, 0.36, 0.028, 0.004), darker(leder, 0.3), { p: [x * 0.168, 0, 0], mat: 'face' });
    S(roundBox(0.34, 0.012, 0.028, 0.004), darker(leder, 0.3), { p: [0, -0.18, 0], mat: 'face' });
    S(roundBox(0.12, 0.09, 0.03, 0.01), darker(leder, 0.14), { p: [0.08, 0.03, 0.006] });
    for (const x of [-1, 1]) {
      A(tube3([[x * 0.1, g.hipY + 0.33, 0.2 * g.bk], [x * 0.125, g.hipY + 0.405, 0.1], [x * 0.12, g.hipY + 0.4, -0.07], [x * 0.1, g.hipY + 0.28, -0.2 * g.bk]], 0.018, 0.018, 8, 5), darker(leder, 0.22), { bone: BH.chest });
      A(sphere3(0.018, 7, 5), metall, { bone: BH.chest, p: [x * 0.1, g.hipY + 0.32, 0.205 * g.bk], shine: 1 });
    }
    // Zange am Gürtel
    const Z = framed(A, partFrame([0.235 * g.bk, g.hipY - 0.08, 0.02], [0, 0, -0.12]), BH.hips);
    for (const s of [-1, 1]) Z(tube3([[0, 0.1, s * 0.03], [0, 0, 0], [0, -0.12, s * 0.025], [0, -0.17, 0]], 0.009, 0.007, 7, 4), '#4a4642', { shine: 0.7 });
    // glühende Armreife
    for (const [sx, ab] of [[1, BH.armL], [-1, BH.armR]]) {
      A(torus3(g.armR * 1.14, 0.018, Math.PI * 2, 4, 14), metall, { bone: ab, p: [sx * g.shX, g.shY - g.armLen * 0.34, 0], r: [Math.PI / 2, 0, 0], shine: 0.8 });
      if (st >= 2) A(torus3(g.armR * 1.16, 0.007, Math.PI * 2, 3, 14), '#ff8a3a', { bone: ab, p: [sx * g.shX, g.shY - g.armLen * 0.34, 0], r: [Math.PI / 2, 0, 0], mat: 'glow' });
    }
    // langer Schürhaken mit glühender Spitze (hängt an der rechten Hand, die linke führt ihn)
    const hand = [-g.shX, g.shY - g.armLen - g.armR * 0.5, 0.02];
    const W = framed(A, partFrame(hand, [0.22, 0, 0.08]), BH.handR);
    W(cyl3(0.015, 0.017, 1.0, 7), '#4a484e', { p: [0, 0.28, 0], shine: 0.7 });
    W(cyl3(0.024, 0.024, 0.3, 7), '#7a4c2a', { p: [0, -0.06, 0] });
    W(sphere3(0.034, 8, 6), metall, { p: [0, -0.23, 0], shine: 0.9 });
    W(tube3([[0, 0.74, 0], [0, 0.84, 0], [0, 0.88, 0.06], [0, 0.82, 0.12]], 0.018, 0.008, 7, 5), '#ff7a2a', { mat: 'glow' });
    W(horn3(0.13, 0.03, 5), '#ffc24a', { p: [0, 0.8, 0], mat: 'glow' });
  };
  return c;
}
const twFigur = (ai, st) => (ai === 1 ? twEismagierin(st) : ai === 2 ? twFeuerhueter(st) : twSchuetze(st));

// --- Modelle und Figuren ----------------------------------------------------------------------------------------------------------
// Modell je Art und Stufe: Körper und Gesicht in einem Zeichenaufruf (mergeFace3), mit der einfachen Detailstufe der
// Monster gebaut (auf dem Turm ist die Figur selten höher als 100 Bildpunkte). fein: volles Modell für große Bilder
function twModell3(ai, st, fein) {
  if (TURMW.gen !== (V3.ctxGen || 0)) {
    TURMW.modelle.clear();
    TURMW.gen = V3.ctxGen || 0;
  }
  const key = ai * 10 + st + (fein ? 100 : 0);
  let m = TURMW.modelle.get(key);
  if (m) return m;
  const b = new Bake3(true);
  b.autoInner = 0.6;
  const alt = GEO3_LOD;
  let info;
  GEO3_LOD = fein ? 1 : 0.6;
  try {
    info = humanoid3(b, twFigur(ai, st));
  } finally {
    GEO3_LOD = alt;
  }
  const n = mergeFace3(b);
  delete b.lists.shadow;
  delete b.lists.wglow;
  m = Object.assign({ geos: finishGeos3(b.build(), n) }, info, { key: 'tw' + key, scale: 1 });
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
    if (!low) add(m.geos.outline || m.geos.lit, mat3('twUmriss', () => addFade(outlineMat(0.022, true, FIG_OUTLINE_BIAS3), 0.45)));
  }
  if (m.geos.face) add(m.geos.face, mat3('twLit', () => addFade(addRimShine(toonMat({ skinning: true })), 0.45)));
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
// Hand so drehen, dass das, was sie hält (Stab in partFrame mit [0,22, 0, ∓0,08]), in der Figur nach (x, y, z) zeigt
function twGriff3(a, side, x, y, z) {
  const B = a.bones;
  const ai = side ? BH.armR : BH.armL;
  const hi = side ? BH.handR : BH.handL;
  _twQ.copy(B[BH.hips].quaternion).multiply(B[BH.chest].quaternion).multiply(B[ai].quaternion).invert();
  _twV.set(x, y, z).normalize().applyQuaternion(_twQ);
  _twW.set(side ? -0.08 : 0.08, 0.973, 0.217).normalize();
  B[hi].quaternion.copy(_twR.setFromUnitVectors(_twW, _twV));
}
const twGlatt = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
// Grundhaltung: Knochen zurück, Beine leicht gegrätscht, Atem
function twGrund3(a, t, sd, drop, gr) {
  const B = a.bones;
  for (let i = 0; i < B.length; i++) {
    B[i].position.copy(a.rest[i]);
    B[i].quaternion.identity();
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
  }
  twUmhang3(a, t, sd, -0.08 * stoss);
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
  twHand3(a, 1, mix(sx + dx * l, -0.2), mix(sy + dy * l, 0.88 + 0.16 * wurf) + 0.02 * w - 0.06 * wurf * v, mix(dz * l, 0.3 + 0.06 * wurf), -0.9, -0.55, -0.2);
  // Stab links
  const x = 0.36 - 0.12 * wurf;
  const y = 0.71 + 0.17 * wurf;
  const z = 0.15 + 0.24 * wurf;
  twHand3(a, 0, x, y, z, 0.9, -0.4, -0.4);
  twGriff3(a, 0, 0.1 * (1 - wurf), 1 - 0.5 * wurf, 0.06 + 0.9 * wurf);
  twUmhang3(a, t, sd, 0.05 * wurf);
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
  twGriff3(a, 1, dx, dy, dz);
  twHand3(a, 0, hx + dx * 0.24 + 0.03, hy + dy * 0.24 + 0.01, hz + dz * 0.24 - 0.04, 0.9, -0.5, -0.2);
  twUmhang3(a, t, sd, 0);
}
// Besatzung auf der Kanzel (ZT_KANZEL): Eismagierin am Frostturm, Feuerhüter am Feuerturm; yk Höhe des Kristalls bzw. der
// Glut. In Ruhe halb zur Turmmitte und halb nach Süden gewandt (von der Kamera zu sehen), beim Schuss zum Ziel
function twKanzel3(h, t, dt, low, pr, R, S, alt, x, z, sd, yk) {
  const frost = R.ai === 1;
  const gr = TURMW.gr[R.ai];
  const kx = x + ZT_KANZEL.x;
  const kz = z + ZT_KANZEL.z;
  const boden = ZT_PH[R.ai][R.st] + (frost ? 0.042 : 0.067);
  const m = S && S.m && alt < (frost ? 2.4 : 0.95) ? S.m : null;
  const ziel = m ? Math.atan2(m.x * U3 - kx, ztFuss(m) * U3 - kz) : (frost ? -0.62 : -0.95) + 0.08 * Math.sin(t * 0.31 + sd);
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
