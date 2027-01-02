// Eigene Tiermodelle (seit Version 6.7) und sichtbare Angriffe aller Monster.
// Wildschwein, Dornenkeiler: niedriger Keil-Körper, hoher Widerrist mit Borstenkamm, langer Keilkopf mit
// Rüsselscheibe, Hauer im Unterkiefer, dünne Beine mit gespaltenen Hufen, dünner Schwanz mit Quaste.
// Hirsch und Donnerbock: lange Läufe mit Hufen, langer Hals, Geweih bzw. geriffelte Hörner.
// Mammut: Säulenbeine, Zottelfell, Rüssel und große gebogene Stoßzähne.
// Alle Tiere haben ein eigenes Kiefer-Glied (BQ.jaw), damit man beim Ausholen das Maul aufgehen sieht.
// Seit 7.9: zweifarbiges Fell (Rücken dunkler, Bauch heller), Augen mit Glanzpunkt, Büschel an der
// Schwanzspitze; topY gibt monsterFlair3 die Höhe der Rückenlinie für das Gebietszubehör, accTops (seit 16.21.1)
// die genauen Stellen auf dem Blender-Körper.

const BQ_JAW = 11;

function hooves3(A, bone, x, z, color) {
  // gespaltener Huf: zwei Zehen, dahinter kleine Afterklaue
  for (const dx of [-0.022, 0.022]) A(roundBox(0.036, 0.055, 0.06, 0.012), color, { bone, p: [x + dx, 0.028, z + 0.012], shine: 0.5 });
  A(sphere3(0.016, 6, 4), darker(color, 0.1), { bone, p: [x, 0.07, z - 0.04] });
}

function boar3(b, o) {
  // Keiler (seit 16.27): eigener Körper mit Skelett, Augen, Hauern und Gang wie Wolf, Katze und Bär (drei-keiler.js);
  // der alte Bau unten bleibt nur für den Fall, dass die Blender-Modelle fehlen
  if (typeof keiler3 === 'function' && typeof BLENDER3_AN !== 'undefined' && BLENDER3_AN && BLENDER3.eber && BLENDER3.eber.x) return keiler3(b, o);
  const A = adder(b, null);
  const seg = (a, z, r1, r2, color, x) => limbBetween(A, a, z, r1, r2, color, x);
  const fur = o.fur;
  const dark = darker(fur, 0.3);
  const bristle = o.bristle || darker(fur, 0.45);
  const legLen = 0.26;
  const bodyY = legLen + 0.2;
  const rig = rigOf([
    [[0, 0, 0], -1], [[0, bodyY, 0], 0], [[0, bodyY + 0.04, 0.42], 1],
    [[0.13, bodyY - 0.06, 0.2], 1], [[-0.13, bodyY - 0.06, 0.2], 1], [[0.12, bodyY - 0.06, -0.32], 1], [[-0.12, bodyY - 0.06, -0.32], 1],
    [[0, bodyY + 0.02, -0.5], 1], [[0.1, bodyY, 0], 1], [[-0.1, bodyY, 0], 1], [[0, bodyY + 0.04, 0.32], 1],
    [[0, bodyY - 0.06, 0.48], 2]
  ]);
  // Rumpf als Keil: mächtige Schultern vorn, Rücken fällt zur schmalen Hüfte ab
  const coat = { top: darker(fur, 0.3), topK: 0.55, shade: 0.3 };
  // seit 13.2 ein glatter Leib aus einem Stück (loft3) statt drei Kugeln: [z, y, Breite, oben, unten]
  const torso = [
    [-0.52, bodyY - 0.02, 0.04, 0.04, 0.04], [-0.44, bodyY - 0.01, 0.15, 0.17, 0.17], [-0.25, bodyY, 0.2, 0.22, 0.21],
    [0.0, bodyY + 0.02, 0.23, 0.26, 0.22], [0.18, bodyY + 0.06, 0.25, 0.3, 0.24], [0.34, bodyY + 0.06, 0.2, 0.24, 0.2], [0.44, bodyY + 0.05, 0.07, 0.08, 0.07]
  ];
  // seit 16.19: Rumpf, Nacken, Kopf und Beine als ein glattes Stück aus Blender (js/blender-modelle.js) mit eigenen
  // Knochengewichten; die ersetzten Grundformen (L) werfen nur noch ihren Schatten wie bisher
  const bl = typeof BLENDER3_AN !== 'undefined' && BLENDER3_AN ? blenderGeo3('keiler', { fell: fur, bauch: o.belly || lighter(fur, 0.15), dunkel: dark }) : null;
  const L = bl ? (geo, color, x) => shadowPart(b, geo, partMatrix(x), x) : A;
  if (bl) A(bl, null, { bone: BQ.body, top: darker(fur, 0.3), topK: 0.55, noShadow: true });
  L(loft3(torso), fur, Object.assign({ bone: BQ.body }, coat));
  L(loft3(torso.map(([z, y, rx, ru, rd]) => [z * 0.95, y - 0.012, rx * 0.78, ru * 0.5, rd])), o.belly || lighter(fur, 0.15), { bone: BQ.body });
  // graue Stichelhaare auf den Flanken (am glatten Blender-Leib stünden sie wie Stacheln ab)
  for (let k = 0; !bl && k < 10; k++) {
    const sx = k % 2 ? 1 : -1;
    const z = 0.2 - (k >> 1) * 0.12;
    A(horn3(0.07, 0.022, 4), lighter(fur, 0.22), { bone: BQ.body, p: [sx * 0.22, bodyY + 0.03 - (k % 3) * 0.04, z], r: [-2.4, 0, sx * 0.9] });
  }
  // Borstenkamm vom Nacken bis zur Rückenmitte, am Widerrist am höchsten (Dornen beim Dornenkeiler)
  for (let k = 0; k < 11; k++) {
    const z = 0.38 - k * 0.06;
    const h = (o.thorns ? 0.2 : 0.17) - Math.abs(z - 0.16) * 0.32;
    if (o.thorns) A(horn3(h, 0.035, 6), k % 2 ? o.thorns : darker(o.thorns, 0.2), { bone: BQ.body, p: [0, bodyY + 0.3 - Math.abs(z - 0.12) * 0.25, z], r: [-0.55, 0, (k % 3 - 1) * 0.25], shine: 0.3 });
    else A(horn3(h, 0.03, 5), bristle, { bone: BQ.body, p: [0, bodyY + 0.28 - Math.abs(z - 0.12) * 0.25, z], r: [-0.6, 0, 0] });
  }
  if (o.thorns) {
    // Moos und Ranken auf dem Rücken
    for (const [x, z, s] of [[0.1, -0.05, 0.1], [-0.12, -0.2, 0.09], [0.06, -0.32, 0.08], [-0.08, 0.05, 0.08]]) A(ball(10), o.moss || '#5a7a3a', { bone: BQ.body, p: [x, bodyY + 0.2, z], s: [s, s * 0.45, s * 1.2] });
    A(torus3(0.24, 0.018, Math.PI * 1.2, 4, 16), '#3e5a2a', { bone: BQ.body, p: [0, bodyY + 0.02, -0.12], r: [0, Math.PI / 2, 0.4] });
  }
  // kurzer, dicker Nacken
  L(ball(14), fur, { bone: BQ.neck, p: [0, bodyY + 0.05, 0.36], s: [0.19, 0.23, 0.16], shade: 0.25, top: darker(fur, 0.3), topK: 0.5 });
  // Kopf: Keil, der schräg nach vorn unten läuft
  const tilt = 0.38;
  const dir = [0, -Math.sin(tilt), Math.cos(tilt)];
  const hb = [0, bodyY + 0.03, 0.42];
  const at = (d, up = 0, side = 0) => [side, hb[1] + dir[1] * d + up, hb[2] + dir[2] * d];
  L(lathe3('boarhead', [[0, 0], [0.15, 0.02], [0.155, 0.1], [0.12, 0.22], [0.085, 0.33], [0.075, 0.38], [0, 0.385]], 14), fur, { bone: BQ.head, p: hb, r: [Math.PI / 2 + tilt, 0, 0], s: [1, 1, 0.92], shade: 0.25 });
  L(ball(12), fur, { bone: BQ.head, p: at(0.06, 0.08), s: [0.15, 0.12, 0.15], shade: 0.2 });
  for (const sx of [-1, 1]) L(ball(10), lighter(fur, 0.1), { bone: BQ.head, p: at(0.12, -0.04, sx * 0.1), s: [0.07, 0.1, 0.13] });
  // Rüsselscheibe mit Nasenlöchern
  const tip = at(0.385);
  A(cyl3(0.07, 0.074, 0.05, 16), o.snout || '#b88a7a', { bone: BQ.head, p: tip, r: [Math.PI / 2 + tilt, 0, 0], shine: 0.4 });
  for (const sx of [-1, 1]) A(sphere3(0.017, 6, 4), '#2a1410', { bone: BQ.head, p: [sx * 0.025, tip[1] - 0.005, tip[2] + 0.03] });
  // Maul innen (sieht man, wenn der Kiefer aufgeht)
  A(ball(10), '#5a1a18', { bone: BQ.head, p: at(0.22, -0.08), s: [0.06, 0.03, 0.12] });
  // Unterkiefer mit großen Hauern, die nach oben biegen
  const jaw = at(0.08, -0.1);
  A(lathe3('boarjaw', [[0, 0], [0.09, 0.02], [0.08, 0.14], [0.05, 0.25], [0, 0.26]], 10), lighter(fur, 0.05), { bone: BQ_JAW, p: jaw, r: [Math.PI / 2 + tilt + 0.15, 0, 0], s: [1, 1, 0.6] });
  const tusk = o.tusk || '#f2ead6';
  for (const sx of [-1, 1]) {
    const base = at(0.27, -0.12, sx * 0.055);
    const mid = [sx * 0.1, base[1] + 0.07, base[2] + 0.03];
    seg(base, mid, 0.024, 0.02, tusk, { bone: BQ_JAW, shine: 0.5 });
    A(horn3(0.1, 0.02, 6), tusk, { bone: BQ_JAW, p: mid, r: [-0.7, 0, -sx * 0.9], shine: 0.6 });
    // kleine obere Hauer
    A(horn3(0.07, 0.016, 5), tusk, { bone: BQ.head, p: at(0.3, -0.06, sx * 0.065), r: [-1.2, 0, -sx * 0.9], shine: 0.5 });
    // kleine, tiefliegende Augen hoch am Kopf, Borstenbraue
    const ep = at(0.13, 0.08, sx * 0.105);
    // seit 12.7 größer: glühende Iris mit Pupille und Glanzpunkt, auch von oben gut zu sehen
    A(ball(10), '#140c08', { bone: BQ.head, p: ep, s: [0.034, 0.026, 0.024], shine: 0.9 });
    A(sphere3(1, 8, 6), o.eye || '#ff5a2a', { bone: BQ.head, p: [ep[0] + sx * 0.01, ep[1] + 0.002, ep[2] + 0.01], s: [0.02, 0.017, 0.016], mat: 'glow' });
    A(sphere3(1, 6, 4), '#0c0806', { bone: BQ.head, p: [ep[0] + sx * 0.013, ep[1] + 0.002, ep[2] + 0.022], s: [0.008, 0.011, 0.006] });
    A(sphere3(0.006, 5, 4), '#ffffff', { bone: BQ.head, p: [ep[0] + sx * 0.005, ep[1] + 0.01, ep[2] + 0.026], mat: 'glow' });
    A(roundBox(0.08, 0.018, 0.03, 0.008), bristle, { bone: BQ.head, p: [ep[0], ep[1] + 0.045, ep[2] - 0.004], r: [0, sx * 0.3, sx * 0.5] });
    // aufrechte Ohrmuscheln (seit 12.7.1 gewölbt statt flacher Kegel) mit Haarbüschel
    A(earGeo3(false), dark, { bone: BQ.head, p: at(0.0, 0.14, sx * 0.09), r: [-0.1, sx * 0.4, -sx * 0.55], s: [0.1, 0.13, 0.08] });
    A(earGeo3(true), mixColor(dark, '#c89890', 0.4), { bone: BQ.head, p: at(0.0, 0.14, sx * 0.09), r: [-0.1, sx * 0.4, -sx * 0.55], s: [0.1, 0.13, 0.08] });
    A(horn3(0.05, 0.018, 4), bristle, { bone: BQ.head, p: at(-0.02, 0.27, sx * 0.15), r: [0, 0, -sx * 0.7] });
  }
  // dünne Beine mit gespaltenen Hufen
  for (const [bone, sx, sz] of [[BQ.legFL, 1, 1], [BQ.legFR, -1, 1], [BQ.legBL, 1, -1], [BQ.legBR, -1, -1]]) {
    const z0 = sz > 0 ? 0.2 : -0.32;
    const top = [sx * 0.13, bodyY - 0.06, z0];
    const mid = [sx * 0.13, legLen * 0.5, z0 + (sz > 0 ? 0.02 : -0.05)];
    const foot = [sx * 0.13, 0.07, z0 + 0.01];
    // ein durchgehender Lauf (seit 13.2): kräftige Keule oben, schlank zum Huf
    L(tubeProfile3([[top[0], top[1] + 0.08, top[2]], top, mid, foot], [sz < 0 ? 0.1 : 0.09, 0.066, 0.046, 0.038], 12, 10), fur, { bone, shade: 0.2, top: darker(fur, 0.3), topK: 0.5 });
    L(tubeProfile3([mid, foot], [0.048, 0.04], 6, 10), dark, { bone });
    hooves3(A, bone, foot[0], foot[2], o.hoof || '#1e1612');
  }
  // dünner Schwanz mit Quaste
  seg([0, bodyY + 0.03, -0.5], [0, bodyY - 0.12, -0.56], 0.022, 0.016, fur, { bone: BQ.tail });
  A(horn3(0.08, 0.03, 5), bristle, { bone: BQ.tail, p: [0, bodyY - 0.12, -0.56], r: [Math.PI, 0, 0] });
  return { rig, height: bodyY + 0.38, family: 'beast', bodyY, custom: true, jaw: true, crownAt: [0, bodyY + 0.3, 0.5], topY: bodyY + 0.3,
    accTops: bl ? blenderTops3('keiler', [[0.07, 0.1, 0.9], [-0.06, -0.2, 0.9]]) : null };
}

// Mammut: hoher Kopf, Säulenbeine, Zottelfell, Rüssel, große gebogene Stoßzähne
function mammoth3(b, o) {
  // seit 16.29 Wollmammut und Nachtmammut mit eigenem Körper, Skelett und Gang (js/drei-mammut.js); ohne das Modell
  // wollmammut bleibt es beim alten Gerüst unten
  if (typeof mammut3 === 'function' && typeof BLENDER3_AN !== 'undefined' && BLENDER3_AN && BLENDER3.wollmammut && BLENDER3.wollmammut.x) return mammut3(b, o);
  const A = adder(b, null);
  const seg = (a, z, r1, r2, color, x) => limbBetween(A, a, z, r1, r2, color, x);
  const fur = o.fur;
  const shag = o.shag || darker(fur, 0.15);
  const legLen = 0.4;
  const bodyY = legLen + 0.28;
  const rig = rigOf([
    [[0, 0, 0], -1], [[0, bodyY, 0], 0], [[0, bodyY + 0.12, 0.42], 1],
    [[0.17, bodyY - 0.1, 0.22], 1], [[-0.17, bodyY - 0.1, 0.22], 1], [[0.16, bodyY - 0.1, -0.26], 1], [[-0.16, bodyY - 0.1, -0.26], 1],
    [[0, bodyY + 0.05, -0.45], 1], [[0.1, bodyY, 0], 1], [[-0.1, bodyY, 0], 1], [[0, bodyY + 0.1, 0.32], 1],
    [[0, bodyY - 0.02, 0.56], 2]
  ]);
  // seit 16.21 Rumpf mit Buckel, Kopf mit Stirnkuppel, Rüssel und Säulenbeine als ein glattes Stück aus Blender
  // (tools/blender/mammut.py, Zottelfarbe als Maske); die alten Teile dafür werfen nur noch ihren groben Schatten
  const bl = typeof BLENDER3_AN !== 'undefined' && BLENDER3_AN ? blenderGeo3('mammut', { fell: fur, zottel: shag }) : null;
  const L = bl ? (geo, color, x) => shadowPart(b, geo, partMatrix(x), x) : A;
  if (bl) A(bl, null, { bone: BQ.body, top: shag, topK: 0.55, shade: 0.25, noShadow: true });
  L(ball(16), fur, { bone: BQ.body, p: [0, bodyY + 0.1, 0.12], s: [0.32, 0.36, 0.32], shade: 0.3, top: shag, topK: 0.55 });
  L(ball(16), fur, { bone: BQ.body, p: [0, bodyY, -0.18], s: [0.3, 0.3, 0.32], shade: 0.3, top: shag, topK: 0.55 });
  // Buckel und Nackenfell
  L(ball(12), shag, { bone: BQ.body, p: [0, bodyY + 0.36, 0.12], s: [0.18, 0.14, 0.2] });
  // Zottelfell hängt wie ein Rock an den Flanken (beim Blender-Körper Strähnen im Netz, ebenso die Beinzotteln)
  for (let k = 0; !bl && k < 18; k++) {
    const a = (k / 18) * Math.PI * 2;
    A(horn3(0.24, 0.06, 5), k % 2 ? shag : fur, { bone: BQ.body, p: [Math.cos(a) * 0.28, bodyY - 0.04, -0.04 + Math.sin(a) * 0.36], r: [Math.PI + Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25] });
  }
  // Kopf mit hoher Stirnkuppel, kleinen Ohren, Augen
  const hc = [0, bodyY + 0.24, 0.54];
  L(ball(14), fur, { bone: BQ.head, p: hc, s: [0.2, 0.26, 0.2], shade: 0.2 });
  L(ball(12), shag, { bone: BQ.head, p: [0, hc[1] + 0.22, hc[2] - 0.03], s: [0.15, 0.14, 0.15] });
  for (const sx of [-1, 1]) {
    A(ball(10), shag, { bone: BQ.head, p: [sx * 0.19, hc[1] + 0.04, hc[2] - 0.06], s: [0.05, 0.1, 0.08] });
    A(ball(10), '#140c08', { bone: BQ.head, p: [sx * 0.13, hc[1] + 0.05, hc[2] + 0.16], s: [0.034, 0.026, 0.024], shine: 0.9 });
    A(sphere3(1, 8, 6), o.eye || '#9fe8ff', { bone: BQ.head, p: [sx * 0.134, hc[1] + 0.05, hc[2] + 0.176], s: [0.02, 0.017, 0.012], mat: 'glow' });
    A(sphere3(1, 6, 4), '#0c0806', { bone: BQ.head, p: [sx * 0.135, hc[1] + 0.05, hc[2] + 0.186], s: [0.008, 0.011, 0.005] });
    A(sphere3(0.006, 5, 4), '#ffffff', { bone: BQ.head, p: [sx * 0.127, hc[1] + 0.059, hc[2] + 0.19], mat: 'glow' });
    // Stoßzähne (seit 12.7.1 ein glattes, gebogenes Stück ohne Ringe): weit nach vorn, dann nach oben und innen
    const p0 = [sx * 0.1, hc[1] - 0.12, hc[2] + 0.1];
    const p1 = [sx * 0.2, hc[1] - 0.34, hc[2] + 0.28];
    const p2 = [sx * 0.24, hc[1] - 0.3, hc[2] + 0.48];
    const p3 = [sx * 0.15, hc[1] - 0.08, hc[2] + 0.58];
    A(tube3([p0, p1, p2, p3], 0.05, 0.006, 20, 10), '#f2ead6', { bone: BQ.head, shine: 0.6 });
  }
  // Rüssel (seit 12.7.1 ein weicher Schlauch statt Gliedern): hängt am Kiefer-Glied, unten leicht nach vorn eingerollt
  const tr = [[0, hc[1] - 0.02, hc[2] + 0.13], [0, hc[1] - 0.16, hc[2] + 0.22], [0, hc[1] - 0.32, hc[2] + 0.26], [0, hc[1] - 0.46, hc[2] + 0.24], [0, hc[1] - 0.55, hc[2] + 0.28], [0, hc[1] - 0.56, hc[2] + 0.35]];
  L(tube3(tr, 0.085, 0.032, 24, 12), fur, { bone: BQ_JAW, shade: 0.2 });
  A(ball(10), darker(fur, 0.25), { bone: BQ_JAW, p: tr[tr.length - 1], s: [0.034, 0.03, 0.03] });
  // Säulenbeine mit breiten Fußplatten
  for (const [bone, sx, sz] of [[BQ.legFL, 1, 1], [BQ.legFR, -1, 1], [BQ.legBL, 1, -1], [BQ.legBR, -1, -1]]) {
    const z0 = sz > 0 ? 0.22 : -0.26;
    limbBetween(L, [sx * 0.17, bodyY - 0.1, z0], [sx * 0.17, legLen * 0.45, z0], 0.11, 0.1, fur, { bone, shade: 0.2 });
    limbBetween(L, [sx * 0.17, legLen * 0.45, z0], [sx * 0.17, 0.08, z0], 0.1, 0.1, shag, { bone });
    A(cyl3(0.11, 0.12, 0.08, 14), '#3a2e28', { bone, p: [sx * 0.17, 0.04, z0] });
    for (const dx of [-0.05, 0, 0.05]) A(sphere3(0.025, 6, 4), '#d8d0c0', { bone, p: [sx * 0.17 + dx, 0.04, z0 + 0.11] });
    for (let k = 0; !bl && k < 4; k++) A(horn3(0.12, 0.04, 4), shag, { bone, p: [sx * 0.17 + Math.cos(k * 1.6) * 0.1, legLen * 0.7, z0 + Math.sin(k * 1.6) * 0.1], r: [Math.PI, 0, 0] });
  }
  seg([0, bodyY + 0.06, -0.46], [0, bodyY - 0.2, -0.52], 0.03, 0.02, fur, { bone: BQ.tail });
  A(horn3(0.08, 0.035, 5), shag, { bone: BQ.tail, p: [0, bodyY - 0.2, -0.52], r: [Math.PI, 0, 0] });
  return { rig, height: bodyY + 0.6, family: 'beast', bodyY, custom: true, jaw: true, crownAt: [0, bodyY + 0.48, 0.48], topY: bodyY + 0.46,
    accTops: bl ? blenderTops3('mammut', [[0.07, 0.12, 1.1], [-0.06, -0.27, 1.1]]) : null };
}

// Hirsch (Geweih) und Donnerbock (Steinbock mit geriffelten Hörnern und Bart)
function deer3(b, o) {
  // seit 16.28 Hirsch und Steinbock mit eigenem Körper, Skelett und Gang (js/drei-hirsch.js)
  const hm = o.ibex ? 'alpenbock' : 'rothirsch';
  if (typeof hirsch3 === 'function' && typeof BLENDER3_AN !== 'undefined' && BLENDER3_AN && BLENDER3[hm] && BLENDER3[hm].x) return hirsch3(b, o);
  const A = adder(b, null);
  const seg = (a, z, r1, r2, color, x) => limbBetween(A, a, z, r1, r2, color, x);
  const fur = o.fur;
  const dark = darker(fur, 0.25);
  const ibex = !!o.ibex;
  const legLen = ibex ? 0.4 : 0.5;
  const bodyY = legLen + 0.2;
  const rig = rigOf([
    [[0, 0, 0], -1], [[0, bodyY, 0], 0], [[0, bodyY + 0.42, 0.46], 1],
    [[0.11, bodyY - 0.05, 0.22], 1], [[-0.11, bodyY - 0.05, 0.22], 1], [[0.11, bodyY - 0.05, -0.28], 1], [[-0.11, bodyY - 0.05, -0.28], 1],
    [[0, bodyY + 0.05, -0.42], 1], [[0.1, bodyY, 0], 1], [[-0.1, bodyY, 0], 1], [[0, bodyY + 0.1, 0.3], 1],
    [[0, bodyY + 0.4, 0.58], 2]
  ]);
  const bw = ibex ? 1.12 : 1;
  const coat = { top: darker(fur, 0.25), topK: 0.5, shade: 0.25 };
  // seit 16.20 Rumpf, Hals, Kopf und Läufe als ein glattes Stück aus Blender (tools/blender/hirsch.py, Masken für Bauch,
  // dunkle Hinterläufe und den hellen Spiegel); die alten Teile dafür werfen nur noch ihren groben Schatten
  const bl = typeof BLENDER3_AN !== 'undefined' && BLENDER3_AN ? blenderGeo3(ibex ? 'steinbock' : 'hirsch', { fell: fur, bauch: o.belly || '#f0e6d4', dunkel: dark, hell: '#f4ece0' }) : null;
  const L = bl ? (geo, color, x) => shadowPart(b, geo, partMatrix(x), x) : A;
  // shade wie beim alten Rumpf: nach unten dunkler, Läufe am dunkelsten
  if (bl) A(bl, null, { bone: BQ.body, top: darker(fur, 0.25), topK: 0.5, shade: 0.22, noShadow: true });
  // seit 13.2 ein glatter Leib aus einem Stück: tiefe Brust, schlanke Flanke, runde Keule
  const torso = [
    [-0.47, bodyY + 0.03, 0.04, 0.04, 0.04], [-0.39, bodyY + 0.03, 0.14 * bw, 0.17, 0.16], [-0.2, bodyY + 0.02, 0.17 * bw, 0.2, 0.18],
    [0.0, bodyY, 0.16 * bw, 0.19, 0.15], [0.2, bodyY + 0.03, 0.18 * bw, 0.22, 0.21], [0.32, bodyY + 0.07, 0.14 * bw, 0.17, 0.16], [0.4, bodyY + 0.12, 0.05, 0.05, 0.05]
  ];
  L(loft3(torso), fur, Object.assign({ bone: BQ.body }, coat));
  L(loft3(torso.map(([z, y, rx, ru, rd]) => [z * 0.95, y - 0.012, rx * 0.78, ru * 0.5, rd])), o.belly || '#f0e6d4', { bone: BQ.body });
  // heller Spiegel am Hinterteil
  if (!bl) A(ball(10), '#f4ece0', { bone: BQ.body, p: [0, bodyY + 0.04, -0.43], s: [0.1, 0.12, 0.05] });
  // Hals schräg nach oben, Halsmähne
  limbBetween(L, [0, bodyY + 0.08, 0.28], [0, bodyY + 0.4, 0.44], 0.11, 0.075, fur, { bone: BQ.neck, shade: 0.2 });
  for (let k = 0; k < 5; k++) A(horn3(0.12, 0.04, 5), o.mane || dark, { bone: BQ.neck, p: [0, bodyY + 0.06 + k * 0.06, 0.36 + k * 0.025], r: [Math.PI - 0.5, 0, 0] });
  // Kopf: schmaler Schädel, lange Schnauze schräg nach unten
  const hc = [0, bodyY + 0.46, 0.5];
  L(ball(14), fur, { bone: BQ.head, p: hc, s: [0.1, 0.1, 0.12], shade: 0.2 });
  L(lathe3('deersnout', [[0, 0], [0.075, 0.02], [0.07, 0.1], [0.05, 0.19], [0, 0.2]], 12), lighter(fur, 0.05), { bone: BQ.head, p: [0, hc[1] - 0.01, hc[2] + 0.04], r: [Math.PI / 2 + 0.55, 0, 0], s: [1, 1, 0.85] });
  A(ball(8), '#140c08', { bone: BQ.head, p: [0, hc[1] - 0.11, hc[2] + 0.2], s: [0.035, 0.028, 0.025], shine: 0.9 });
  A(roundBox(0.06, 0.015, 0.1, 0.006), lighter(fur, 0.1), { bone: BQ_JAW, p: [0, hc[1] - 0.1, hc[2] + 0.12], r: [0.5, 0, 0] });
  if (ibex) A(horn3(0.16, 0.035, 5), o.beard || dark, { bone: BQ_JAW, p: [0, hc[1] - 0.12, hc[2] + 0.12], r: [Math.PI - 0.2, 0, 0] });
  for (const sx of [-1, 1]) {
    // große, dunkle Augen seitlich, Ohren wie Blätter
    // seit 12.7 größer: dunkler Rand, warme Iris, Pupille, großer Glanzpunkt
    A(ball(10), '#140c08', { bone: BQ.head, p: [sx * 0.085, hc[1] + 0.025, hc[2] + 0.06], s: [0.036, 0.04, 0.03], shine: 0.9 });
    A(sphere3(1, 8, 6), o.eye || '#c8822e', { bone: BQ.head, p: [sx * 0.098, hc[1] + 0.025, hc[2] + 0.072], s: [0.022, 0.028, 0.018], mat: 'glow' });
    A(sphere3(1, 6, 4), '#0c0806', { bone: BQ.head, p: [sx * 0.106, hc[1] + 0.025, hc[2] + 0.08], s: [0.01, 0.014, 0.008] });
    A(sphere3(0.009, 5, 4), '#ffffff', { bone: BQ.head, p: [sx * 0.104, hc[1] + 0.04, hc[2] + 0.084], mat: 'glow' });
    // Ohren wie Blätter (seit 12.7.1 gewölbte Muscheln), seitlich abstehend
    A(earGeo3(false), fur, { bone: BQ.head, p: [sx * 0.07, hc[1] + 0.05, hc[2] - 0.04], r: [0, sx * 0.5, -sx * 1.15], s: [0.1, 0.15, 0.08] });
    A(earGeo3(true), mixColor(fur, '#d8b8a8', 0.6), { bone: BQ.head, p: [sx * 0.07, hc[1] + 0.05, hc[2] - 0.04], r: [0, sx * 0.5, -sx * 1.15], s: [0.1, 0.15, 0.08] });
    if (ibex) {
      // mächtige Hörner mit Querwülsten, nach hinten gebogen
      // seit 12.7.1: ein glatter, nach hinten geschwungener Hornbogen ohne Ringe
      const hpts = [[sx * 0.045, hc[1] + 0.08, hc[2] + 0.02]];
      for (let k = 0; k < 5; k++) {
        const a = 0.5 + k * 0.42;
        hpts.push([sx * (0.05 + k * 0.025), hc[1] + 0.08 + Math.sin(a) * 0.1 * (k + 1) * 0.6, hc[2] + 0.02 - (1 - Math.cos(a)) * 0.13 * (k + 1) * 0.6]);
      }
      A(tube3(hpts, 0.046, 0.01, 22, 9), o.horn || '#8a7a60', { bone: BQ.head, shine: 0.4 });
      const p0 = hpts[hpts.length - 1];
      if (o.spark) A(horn3(0.1, 0.02, 4), o.spark, { bone: BQ.head, p: p0, r: [2.2, 0, 0], mat: 'glow' });
    } else {
      // Geweih: Hauptstange schräg nach oben-außen-hinten, mit Enden
      const base = [sx * 0.05, hc[1] + 0.08, hc[2] - 0.02];
      const m1 = [sx * 0.15, hc[1] + 0.26, hc[2] - 0.08];
      const m2 = [sx * 0.22, hc[1] + 0.46, hc[2] - 0.04];
      const top = [sx * 0.2, hc[1] + 0.62, hc[2] + 0.06];
      const ant = o.antler || '#d8c8a8';
      seg(base, m1, 0.03, 0.026, ant, { bone: BQ.head, shine: 0.3 });
      seg(m1, m2, 0.026, 0.022, ant, { bone: BQ.head, shine: 0.3 });
      seg(m2, top, 0.022, 0.012, lighter(ant, 0.15), { bone: BQ.head, shine: 0.3 });
      for (const [p, r] of [[base, [1.0, 0, -sx * 0.3]], [m1, [0.9, 0, -sx * 0.2]], [m2, [0.6, 0, sx * 0.4]], [m2, [-0.4, 0, -sx * 0.6]]]) A(horn3(0.14, 0.018, 5), lighter(ant, 0.15), { bone: BQ.head, p, r, shine: 0.3 });
      if (o.glowTips) A(sphere3(0.025, 6, 5), o.glowTips, { bone: BQ.head, p: top, mat: 'glow' });
    }
  }
  // lange, dünne Läufe mit Fesseln und Hufen
  for (const [bone, sx, sz] of [[BQ.legFL, 1, 1], [BQ.legFR, -1, 1], [BQ.legBL, 1, -1], [BQ.legBR, -1, -1]]) {
    const z0 = sz > 0 ? 0.22 : -0.28;
    const top = [sx * 0.11 * bw, bodyY - 0.05, z0];
    const mid = [sx * 0.11 * bw, legLen * 0.48, z0 + (sz > 0 ? 0.02 : -0.08)];
    const foot = [sx * 0.11 * bw, 0.07, z0 + (sz > 0 ? 0.0 : -0.02)];
    // ein durchgehender, schlanker Lauf (seit 13.2), hinten mit kräftiger Keule
    L(tubeProfile3([[top[0], top[1] + 0.07, top[2]], top, mid, foot], [sz < 0 ? 0.1 : 0.075, 0.055, 0.032, 0.027], 14, 10), fur, { bone, shade: 0.15, top: darker(fur, 0.25), topK: 0.5 });
    L(tubeProfile3([mid, foot], [0.034, 0.029], 6, 10), sz > 0 ? fur : dark, { bone });
    hooves3(A, bone, foot[0], foot[2], '#241a14');
  }
  seg([0, bodyY + 0.08, -0.42], [0, bodyY + 0.04, -0.5], 0.035, 0.02, fur, { bone: BQ.tail });
  A(horn3(0.07, 0.03, 4), ibex ? dark : '#f4ece0', { bone: BQ.tail, p: [0, bodyY + 0.04, -0.5], r: [Math.PI - 0.6, 0, 0] });
  return { rig, height: bodyY + (ibex ? 0.75 : 1.05), family: 'beast', bodyY, custom: true, jaw: true, crownAt: [0, bodyY + 0.6, 0.48], topY: bodyY + 0.22,
    accTops: bl ? blenderTops3(ibex ? 'steinbock' : 'hirsch', [[0.04, 0.12, 0.85], [-0.04, -0.2, 0.85]]) : null };
}

// Eigene Bauweise je Monster (alles andere kommt aus den 2D-Zeichnungen)
const MON3_BUILD = {
  wildschwein: (b) => boar3(b, { fur: '#4e3a2c', belly: '#6a5444', bristle: '#2a1e16', snout: '#b88a7a', eye: '#ff6a2a', iris: '#4a2412' }),
  dornenkeiler: (b) => boar3(b, { fur: '#4a3a26', belly: '#6a5a3a', bristle: '#2a2416', snout: '#a88a6a', eye: '#c8ff6a', thorns: '#6a8a3a', moss: '#5a7a2e', tusk: '#e8e0b8' }),
  mammut: (b) => mammoth3(b, { fur: '#7a5a42', shag: '#5a4030', eye: '#9fe8ff', iris: '#4a2e1a' }),
  hirsch: (b) => deer3(b, { fur: '#9a6a3e', mane: '#6a4a2a', antler: '#e0d0b0', iris: '#3a2412' }),
  donnerbock: (b) => deer3(b, { fur: '#8a8a92', mane: '#5a5a66', ibex: true, horn: '#6a6458', beard: '#4a4a52', eye: '#9fd0ff', spark: '#9fd0ff' })
};

// --- Angriffsarten --------------------------------------------------------------------------------
// Jede Art hat ein Ausholen (Monster hält an, Maul auf, Arm hoch, Schwanz zurück …) und einen Schlag.
const ATTACK_STYLE = {
  hund: 'bite', wolf: 'bite', alphawolf: 'bite', eiswolf: 'bite', hoellenhund: 'bite', drachenbrut: 'bite', fuchs: 'bite',
  schakal: 'bite', hyaene: 'bite', warg: 'bite', moorwolf: 'bite',
  wildschwein: 'gore', dornenkeiler: 'gore', mammut: 'gore', hirsch: 'ram', donnerbock: 'ram',
  braunbaer: 'maul', eisbaer: 'maul', luchs: 'pounce', panther: 'pounce', glutkatze: 'pounce',
  waldspinne: 'fang', hoehlenspinne: 'fang', spinnenkoenigin: 'fang', giftspinne: 'spit',
  i_rankenkrake: 'claw', skorpion: 'sting', sandviper: 'snap', klapperschlange: 'snap', riesenpython: 'snap', kobra: 'spit',
  feuerdrache: 'breath', urdrache: 'breath',
  oger: 'slam', yeti: 'slam', trollkrieger: 'slam', steintitan: 'slam', lavagolem: 'slam', eisgolem: 'slam', titanenkoenig: 'slam',
  ghul: 'claw', daemon: 'claw', feuerdaemon: 'claw', gargoyle: 'claw',
  minotaurus: 'charge'
};
function attackStyle(id) {
  if (ATTACK_STYLE[id]) return ATTACK_STYLE[id];
  const t = MONSTER_TYPES[id];
  if (!t) return 'swing';
  if (t.raid && ATTACK_STYLE[t.raid.art]) return ATTACK_STYLE[t.raid.art];
  if (t.look && ATTACK_STYLE[t.look]) return ATTACK_STYLE[t.look];
  if (t.ranged) return t.bow ? 'shoot' : t.shape === 'snake' ? 'cast' : 'cast';
  if (t.shape === 'ghost') return 'haunt';
  if (t.shape === 'snake') return 'thrust';
  if (t.shape === 'beast') return 'bite';
  if (t.shape === 'brute') return 'slam';
  if (t.shape === 'demon') return 'claw';
  return 'swing';
}
// wie lange ein Monster ausholt (Sekunden): schwere Brocken länger, flinke Tiere kürzer
function windupTime(id) {
  const t = MONSTER_TYPES[id];
  const st = attackStyle(id);
  if (st === 'slam' || st === 'charge' || st === 'breath') return 0.55;
  if (st === 'maul' || st === 'gore' || st === 'ram') return 0.48;
  return t.speed >= 115 ? 0.34 : 0.4;
}

// Pose beim Ausholen (wind 0…1) und beim Schlag (hit 0…1…0); hit läuft schnell nach vorn und federt zurück
function creatureAttackPose(a, B, fam, style, wind, strike, t, noTint) {
  const p = strike > 0 ? 1 - strike : 0;
  const hit = strike > 0 ? (p < 0.3 ? easeOut(p / 0.3) : 1 - (p - 0.3) / 0.7) : 0;
  const w = wind > 0 ? easeOut(wind) : 0;
  if (!w && !hit) return;
  // Hiebe: vom Ausholpunkt in 0,3 s durch, kurz halten, dann zurück in die Ruhe
  const arc = strike > 0 ? (p < 0.3 ? easeOut(p / 0.3) : 1) : 0;
  const ret = strike > 0 && p > 0.6 ? (p - 0.6) / 0.4 : 0;
  const swing = (from, to) => (w > 0 ? from * w : (from + (to - from) * arc) * (1 - ret));
  const jaw = a.model.jaw && B[BQ_JAW];
  if (fam === 'beast' || fam === 'horse') {
    const body = B[BQ.body];
    const head = B[BQ.head];
    const fl = B[BQ.legFL], fr = B[BQ.legFR], bl = B[BQ.legBL], br = B[BQ.legBR];
    if (style === 'gore' || style === 'ram') {
      // Kopf tief, mit dem Vorderhuf scharren, dann vorpreschen und den Kopf hochreißen
      const down = style === 'ram' ? 0.75 : 0.5;
      body.position.z += -0.12 * w + 0.5 * hit;
      body.position.y -= 0.04 * w;
      head.rotation.x = down * w - 0.6 * hit;
      fr.rotation.x = Math.sin(t * 28) * 0.55 * w - 0.6 * hit;
      fl.rotation.x = -0.6 * hit;
      bl.rotation.x = br.rotation.x = 0.25 * w + 0.5 * hit;
      if (jaw) B[BQ_JAW].rotation.x = 0.15 * w + 0.35 * hit;
    } else if (style === 'maul') {
      // Bär richtet sich auf, Pranken hoch, dann krachen sie nach vorn
      const rise = w > 0 ? w : strike > 0 ? Math.max(0, 1 - p * 2.5) : 0;
      body.rotation.x = -0.6 * rise + 0.15 * hit;
      body.position.y += 0.16 * rise;
      fl.rotation.x = -1.3 * rise - 0.3 * hit;
      fr.rotation.x = -1.0 * rise - 0.5 * hit;
      bl.rotation.x = br.rotation.x = 0.6 * rise - 0.15 * hit;
      head.rotation.x = -0.25 * w + 0.3 * hit;
      body.position.z += 0.25 * hit;
      if (jaw) B[BQ_JAW].rotation.x = 0.6 * w + 0.5 * hit;
    } else if (style === 'pounce') {
      // Katze duckt sich tief, Schwanz zuckt, dann Sprung mit ausgestreckten Pranken
      body.position.y -= 0.1 * w;
      body.position.z -= 0.08 * w;
      head.rotation.x = 0.15 * w;
      B[BQ.tail].rotation.x = -0.5 * w;
      B[BQ.tail].rotation.y = Math.sin(t * 20) * 0.5 * w;
      bl.rotation.x = br.rotation.x = 0.35 * w - 0.4 * hit;
      body.position.y += 0.2 * Math.sin(Math.PI * Math.min(1, p * 1.6)) * (hit > 0 ? 1 : 0);
      body.position.z += 0.5 * hit;
      body.rotation.x = -0.25 * hit;
      fl.rotation.x = -1.2 * hit;
      fr.rotation.x = -1.0 * hit;
      if (jaw) B[BQ_JAW].rotation.x = 0.4 * w + 0.6 * hit;
    } else if (style === 'breath') {
      head.rotation.x = -0.5 * w + 0.25 * hit;
      body.position.z -= 0.08 * w;
      B[BQ.wingL].rotation.z = 0.6 * w - 0.5 * hit;
      B[BQ.wingR].rotation.z = -0.6 * w + 0.5 * hit;
      if (jaw) B[BQ_JAW].rotation.x = 0.4 * w + 0.7 * hit;
    } else {
      // Biss: zurückweichen, Kopf hoch, Maul weit auf – dann vorschnellen und zuschnappen
      body.position.z += -0.13 * w + 0.36 * hit;
      body.position.y -= 0.05 * w;
      head.rotation.x = -0.35 * w + 0.3 * hit;
      fl.rotation.x = fr.rotation.x = 0.25 * w - 0.75 * hit;
      bl.rotation.x = br.rotation.x = 0.4 * hit;
      if (jaw) B[BQ_JAW].rotation.x = 0.8 * w + (p < 0.25 ? 0.8 * (1 - p / 0.25) : 0) * (hit > 0 ? 1 : 0);
    }
  } else if (fam === 'spider') {
    // Vorderbeine hoch in die Luft, dann niederschlagen und zubeißen
    B[1].rotation.x = -0.3 * w + 0.2 * hit;
    B[1].position.z += -0.1 * w + 0.32 * hit;
    for (const k of [3, 4]) B[k].rotation.x = -1.1 * w + 0.3 * hit;
    for (const k of [5, 6]) B[k].rotation.x = -0.4 * w;
    B[2].rotation.x = -0.3 * w + 0.4 * hit;
  } else if (fam === 'scorpion') {
    // Stachel weit nach hinten spannen, Scheren auf, dann der Stich über den Kopf nach vorn
    B[3].rotation.x = 0.45 * w - 1.25 * hit;
    B[2].rotation.x = -0.25 * w + 0.15 * hit;
    B[2].scale.x = 1 + 0.25 * w;
    B[1].position.z += -0.06 * w + 0.15 * hit;
  } else if (fam === 'serpent') {
    // Hals hoch und zurück zum S, dann blitzschnell vorstoßen
    B[1].position.y += 0.16 * w - 0.05 * hit;
    B[1].position.z += -0.18 * w + 0.48 * hit;
    B[1].rotation.x = -0.5 * w + 0.35 * hit;
    if (B[2]) B[2].rotation.y = 0.5 * w;
    if (B[3]) B[3].rotation.y = -0.5 * w;
  } else if (fam === 'ghost') {
    B[4].rotation.z = 1.4 * w + 0.3 * hit;
    B[5].rotation.z = -1.4 * w - 0.3 * hit;
    B[4].rotation.x = B[5].rotation.x = -1.3 * hit;
    B[1].position.y += 0.15 * w;
    B[1].position.z += 0.3 * hit;
  } else if (fam === 'human') {
    const armR = B[BH.armR];
    const armL = B[BH.armL];
    const chest = B[BH.chest];
    const hips = B[BH.hips];
    if (a.model.ogre && typeof ogerSchlag3 === 'function') {
      // seit 15.32: Oger schlagen mit der Keule über den Kopf (brocken3d.js)
      ogerSchlag3(a, B, wind, strike);
    } else if (style === 'slam') {
      // beide Fäuste über den Kopf, Oberkörper zurück – dann mit ganzem Gewicht auf den Boden
      armR.rotation.set(swing(-2.8, 0.6), 0, -0.2 * w);
      armL.rotation.set(armR.rotation.x, 0, 0.2 * w);
      chest.rotation.x = -0.3 * w + 0.45 * hit;
      hips.position.y += 0.05 * w - 0.1 * hit;
      hips.position.z += 0.12 * hit;
    } else if (style === 'claw') {
      // Klaue weit zur Seite, dann quer durch
      armR.rotation.set(swing(-1.5, -1.3), 0, swing(-1.1, 0.7));
      chest.rotation.y = 0.5 * w - 0.6 * hit;
      hips.position.z += 0.18 * hit;
    } else if (style === 'cast' || style === 'shoot') {
      if (style === 'shoot') {
        armL.rotation.set(-1.5 * Math.max(w, hit), 0, 0.2);
        armR.rotation.set(-1.4 * w - 1.0 * hit, 0, 0.7 * w);
        chest.rotation.y = 0.5 * w;
      } else {
        armR.rotation.set(-2.2 * w - 1.5 * hit, 0, -0.3 * w);
        armL.rotation.set(-2.2 * w - 1.5 * hit, 0, 0.3 * w);
        chest.rotation.x = -0.15 * w + 0.15 * hit;
      }
    } else if (style === 'charge') {
      // Kopf runter, Hörner vor, dann rammen
      chest.rotation.x = 0.55 * w + 0.4 * hit;
      B[BH.head].rotation.x = 0.3 * w;
      armR.rotation.set(-0.6 * w, 0, -0.5 * w);
      armL.rotation.set(-0.6 * w, 0, 0.5 * w);
      hips.position.z += -0.1 * w + 0.45 * hit;
    } else {
      // Waffe weit hinter den Kopf, Oberkörper dreht ein – dann der Hieb nach vorn unten
      armR.rotation.set(swing(-2.7, 0.7), 0, -0.3 * w);
      chest.rotation.y = 0.45 * w - 0.5 * hit;
      chest.rotation.x = -0.12 * w + 0.18 * hit;
      hips.position.z += 0.16 * hit;
    }
  }
  // beim Ausholen glüht das Monster rötlich auf (Warnung)
  const mat = a.mats.lit;
  if (mat && w > 0 && !noTint) mat.emissive.setRGB(0.16 * w * (0.6 + 0.4 * Math.sin(t * 24)), 0.02 * w, 0.01 * w);
}
