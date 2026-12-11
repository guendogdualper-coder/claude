// Menschenartige Monster (seit 16.31): Banditen, Schützen, Hexen, Wachen, Leerenritter, Orks und Skelette
// – Knie, Ellbogen und Füße wie bei den Spielfiguren (joints3; humanoid3 mit c.gel): Arme und Beine biegen sich in
//   den Gelenken, statt als steife Stäbe zu pendeln
// – Augen mit Lid an einem eigenen Knochen: sie blinzeln und kneifen bei Treffern (vorher leuchtende „Spiegelei“-Augen)
// – Orks breiter, mit kleinerem Kopf, tief liegenden Augen unter dem Brauenwulst, flacher Nase und Unterbiss; sie gehen
//   gebeugt mit abgespreizten Armen
// – Skelette aus Knochen: Schädel mit Unterkiefer am eigenen Knochen, Wirbelsäule, Rippen, Becken, Arm-, Bein-, Hand-
//   und Fußknochen; sie bewegen sich ruckartig und klappern mit dem Kiefer
// – eigener Gang (menschGang3): Die Füße stehen beim Auftreten fest (Zwei-Knochen-IK), rollen über Ferse und Ballen ab;
//   Gehen und Laufen je nach Tempo, die Hüfte dreht und kippt, Schultern und Arme schwingen dagegen; Angriffe mit
//   Ausfallschritt, Ellbogen und Handgelenk

// Gangprofile, Werte je [Gehen, Laufen]: schritt Doppelschritt (in Hüfthöhen), duty Bodenanteil je Fuß, hub Fußhub,
// tief Hüfte tiefer, wipp Auf und Ab (Anteile der Hüfthöhe), vor Vorneigung, arm Armschwung, ell Ellbogen, dreh Drehen
// und kipp Kippen der Hüfte (rad), ferse Spitze hoch beim Auftreten, ballen Ferse hoch beim Abstoßen. Dazu spur und
// stand Fußabstand im Gang und im Stand (Anteil der Hüftbreite), lauf Übergang zum Laufen (Hüfthöhen je Sekunde),
// buckel Grundneigung, breit Arme abgespreizt, zeh Fußspitzen auswärts, zack ruckartig (Skelette)
const MENSCH3_PR = {
  schritt: [1.25, 2.05], duty: [0.6, 0.34], hub: [0.1, 0.26], tief: [0, 0.035], steh: 0.004, wipp: [0.03, 0.025], vor: [0.04, 0.2],
  arm: [0.34, 0.62], ell: [0.25, 1.25], dreh: [0.11, 0.17], kipp: [0.05, 0.03], ferse: [0.22, 0.06], ballen: [0.38, 0.55],
  spur: 0.8, stand: 1.05, lauf: [2.7, 3.9], buckel: 0, breit: 0.03, zeh: 0.1, zack: 0
};
const ORK3_PR = Object.assign({}, MENSCH3_PR, {
  schritt: [1.15, 1.95], duty: [0.62, 0.37], hub: [0.09, 0.22], tief: [0.025, 0.06], steh: 0.022, wipp: [0.035, 0.03], vor: [0.06, 0.24],
  arm: [0.3, 0.55], ell: [0.42, 1.15], dreh: [0.15, 0.2], kipp: [0.07, 0.04], spur: 1.15, stand: 1.3, buckel: 0.17, breit: 0.17, zeh: 0.24
});
const SKELETT3_PR = Object.assign({}, MENSCH3_PR, {
  schritt: [1.2, 2.0], hub: [0.12, 0.26], tief: [0.008, 0.04], steh: 0.006, vor: [0.08, 0.22], arm: [0.42, 0.7], ell: [0.12, 0.9], dreh: [0.15, 0.22],
  kipp: [0.08, 0.05], zeh: 0.16, zack: 1
});

// Welche Menschenart (für buildMonster3): 'ork', 'skelett', 'mensch' – oder null für Brocken, Dämonen und Golems, die
// ihren Bau vorerst behalten
function menschArt3(t, h, o) {
  if (!t || o.belly || h.golem || o.wings || o.tail) return null;
  if (t.shape === 'orc') return 'ork';
  if (t.shape !== 'humanoid') return null;
  return h.bone ? 'skelett' : 'mensch';
}
// vor humanoid3: Gelenke, Augenart und Körperbau einstellen
function menschVorbau3(c, art, t, id) {
  c.gel = true;
  c.monAuge = art;
  c.beastEyes = false;
  c.narrow = false;
  // starke Gegner (ab Stufe 50) mit glühender Iris in der Farbe ihres Gebiets
  if (t.level >= 50 && art !== 'skelett' && typeof monsterTheme3 === 'function') c.augenGlut = monsterTheme3(id).glow;
  if (art === 'ork') {
    c.bulk = 1.2;
    c.headR = 0.3;
    c.handK = 1.3;
    c.jaw = 1.15;
    c.headForm = { w: 1.06, h: 0.94 };
  } else if (art === 'skelett') {
    c.knochen = { col: c.skin, tuch: c.pants || '#3a3428', band: c.belt || '#2a2018' };
    c.hair = null;
    c.beard = null;
    c.noEars = true;
    c.brow = false;
    c.tusks = false;
    c.pointEars = false;
    // Gurte und Gürtel hingen um den dünnen Knochenleib in der Luft: Lendentuch mit Strick statt dessen
    c.straps = null;
    c.belt = null;
    c.pouch = false;
  }
}
// nach humanoid3: Gangprofil und Maße für den Gang
function menschNachbau3(res, art, c) {
  res.mensch = art === 'ork' ? ORK3_PR : art === 'skelett' ? SKELETT3_PR : MENSCH3_PR;
  res.knochen = art === 'skelett';
  res.wkind = c.weapon ? c.weapon.kind : null;
  res.footK = (res.legR || 0.082) / 0.082;
}
// nach dem Monster-Schmuck: was monsterFlair3 an Arme, Beine und Brust gehängt hat (Armschienen, Bemalung, Stacheln),
// biegt sich in Ellbogen, Knie und Taille mit wie der Körper
function menschHaut3(b, J) {
  if (!J || !b.lists) return;
  const sk = { [BH.armL]: jointSkin3(J, 0, true), [BH.armR]: jointSkin3(J, 1, true), [BH.legL]: jointSkin3(J, 0, false), [BH.legR]: jointSkin3(J, 1, false), [BH.chest]: waistSkin3(J) };
  for (const k in b.lists) for (const it of b.lists[k]) if (!it.tpl && !it.skin && sk[it.bone]) it.skin = sk[it.bone];
}

// --- Gesichter -------------------------------------------------------------------------------------------------
// Augen mit Lid: Augapfel, Iris, Pupille, Glanz und Oberlid sitzen am Lidknochen (o.lidBone), der zum Blinzeln in der
// Höhe gestaucht wird; Augenhöhle, Unterlid und Braue bleiben am Kopf. Menschen: grimmig schräges Oberlid; Orks:
// gelbliche Augäpfel mit Bernstein-Iris tief unter dem Brauenwulst, flache breite Nase, breiter Mund mit Unterbiss;
// Skelette: dunkle Augenhöhlen mit glühendem Punkt, Nasenloch, Zahnreihen oben (Kopf) und unten (Unterkiefer)
function menschGesicht3(A0, hb, hc, hr, o) {
  const A = (g, col, oo) => A0(g, col, oo.mat ? oo : Object.assign(oo, { mat: 'face' }));
  const art = o.monAuge;
  const skin = o.skin || '#d9b896';
  const eyeY = hc[1] - hr * 0.1;
  const lid = o.lidBone >= 0 ? o.lidBone : hb;
  if (art === 'skelett') {
    const hole = '#140c10';
    const glow = o.glowEyes || '#a774e0';
    for (const sx of [-1, 1]) {
      const ex = hc[0] + sx * hr * 0.28;
      A(ball(10), hole, { bone: hb, p: [ex, hc[1] - hr * 0.06, hc[2] + hr * 0.78], s: [hr * 0.17, hr * 0.16, hr * 0.09] });
      A(sphere3(1, 8, 6), glow, { bone: lid, p: [ex, hc[1] - hr * 0.07, hc[2] + hr * 0.86], s: [hr * 0.055, hr * 0.055, hr * 0.03], mat: 'glow' });
    }
    // Nasenloch: dunkles, nach unten spitzes Dreieck
    A(horn3(hr * 0.17, hr * 0.075, 3), hole, { bone: hb, p: [hc[0], hc[1] - hr * 0.2, hc[2] + hr * 0.86], r: [Math.PI, 0, 0], s: [1, 1, 0.45] });
    // Zähne: oben am Kopf, unten am Unterkiefer
    const jb = o.jawBone >= 0 ? o.jawBone : hb;
    const tooth = lighter(o.knochen ? o.knochen.col : skin, 0.18);
    for (let k = -3; k <= 3; k++) {
      const an = k * 0.2;
      A(roundBox(hr * 0.065, hr * 0.1, hr * 0.05, hr * 0.02), tooth, { bone: hb, p: [hc[0] + Math.sin(an) * hr * 0.3, hc[1] - hr * 0.6, hc[2] + hr * 0.5 + Math.cos(an) * hr * 0.3], r: [0, an, 0] });
      A(roundBox(hr * 0.06, hr * 0.09, hr * 0.05, hr * 0.02), tooth, { bone: jb, p: [hc[0] + Math.sin(an) * hr * 0.27, hc[1] - hr * 0.68, hc[2] + hr * 0.48 + Math.cos(an) * hr * 0.27], r: [0, an, 0] });
    }
    return;
  }
  const ork = art === 'ork';
  const ink = '#1a120c';
  const glut = o.augenGlut;
  const iris = glut || (ork ? '#d8901c' : o.eyeColor || '#5a3a1a');
  const brow = ork ? darker(skin, 0.45) : o.browColor || darker(o.hairColor || '#3a2418', 0.25);
  const f = hr * 0.92;
  for (const sx of [-1, 1]) {
    const ex = hc[0] + sx * hr * (ork ? 0.36 : 0.35);
    const ez = hc[2] + f * (ork ? 0.9 : 0.95);
    // Augenhöhle: dunklere Haut ums Auge (Tiefe), bei Orks tief unter dem Wulst
    A(ball(10), darker(skin, ork ? 0.42 : 0.2), { bone: hb, p: [ex, eyeY + hr * 0.01, ez - hr * 0.035], s: [hr * 0.2, hr * 0.15, hr * 0.07] });
    A(ball(12), ork ? '#e4d49a' : '#f2ece0', { bone: lid, p: [ex, eyeY, ez], s: [hr * 0.15, hr * 0.105, hr * 0.07] });
    A(ball(10), iris, { bone: lid, p: [ex - sx * hr * 0.012, eyeY - hr * 0.008, ez + hr * 0.045], s: [hr * 0.088, hr * 0.088, hr * 0.04], shine: 0.5, mat: glut ? 'glow' : 'face' });
    if (!glut) A(ball(8), '#0c0806', { bone: lid, p: [ex - sx * hr * 0.012, eyeY - hr * 0.008, ez + hr * 0.07], s: [hr * (ork ? 0.026 : 0.036), hr * (ork ? 0.052 : 0.04), hr * 0.02] });
    A(sphere3(1, 6, 4), '#ffffff', { bone: lid, p: [ex - sx * hr * 0.04, eyeY + hr * 0.03, ez + hr * 0.085], s: [hr * 0.022, hr * 0.022, hr * 0.012], mat: 'glow' });
    // Oberlid: Haut über dem oberen Drittel, zur Nase hin tiefer (grimmig), mit dunkler Lidkante
    A(ball(10), darker(skin, 0.08), { bone: lid, p: [ex, eyeY + hr * 0.075, ez + hr * 0.012], s: [hr * 0.165, hr * 0.06, hr * 0.075], r: [0, 0, sx * 0.3] });
    A(roundBox(hr * 0.3, hr * 0.032, hr * 0.04, hr * 0.015), ink, { bone: lid, p: [ex, eyeY + hr * 0.04, ez + hr * 0.052], r: [0, 0, sx * 0.3] });
    A(roundBox(hr * 0.2, hr * 0.02, hr * 0.03, hr * 0.01), darker(skin, 0.3), { bone: hb, p: [ex, eyeY - hr * 0.1, ez + hr * 0.035] });
    // Braue schräg zur Nase (zornig); unter dem Orkwulst nur ein dunkler Schatten
    A(roundBox(hr * 0.3, hr * (ork ? 0.05 : 0.06), hr * 0.06, hr * 0.025), brow, { bone: hb, p: [ex + sx * hr * 0.01, eyeY + hr * (ork ? 0.17 : 0.21), ez + hr * (ork ? 0.05 : 0.01)], r: [0, 0, sx * 0.4] });
  }
  if (!o.noNose) {
    if (ork) {
      A(ball(10), darker(skin, 0.1), { bone: hb, p: [hc[0], hc[1] - hr * 0.27, hc[2] + f * 0.98], s: [hr * 0.17, hr * 0.1, hr * 0.1] });
      for (const sx of [-1, 1]) A(sphere3(1, 6, 4), darker(skin, 0.5), { bone: hb, p: [hc[0] + sx * hr * 0.07, hc[1] - hr * 0.32, hc[2] + f * 1.04], s: [hr * 0.035, hr * 0.025, hr * 0.02] });
    } else {
      A(ball(8), darker(skin, 0.08), { bone: hb, p: [hc[0], hc[1] - hr * 0.2, hc[2] + f * 1.01], s: [hr * 0.065, hr * 0.13, hr * 0.07] });
      A(sphere3(hr * 0.065, 8, 6), darker(skin, 0.13), { bone: hb, p: [hc[0], hc[1] - hr * 0.29, hc[2] + f * 1.03] });
    }
  }
  if (!o.noMouth) {
    if (ork) {
      // breiter Mund, vorgeschobener Unterkiefer mit Zahnreihe vor der Oberlippe
      A(roundBox(hr * 0.5, hr * 0.06, hr * 0.06, hr * 0.03), '#2a0e0c', { bone: hb, p: [hc[0], hc[1] - hr * 0.46, hc[2] + f * 0.97] });
      A(ball(10), skin, { bone: hb, p: [hc[0], hc[1] - hr * 0.56, hc[2] + f * 0.9], s: [hr * 0.36, hr * 0.12, hr * 0.14] });
      for (const k of [-1, 1]) A(horn3(hr * 0.08, hr * 0.03, 4), '#efe4c4', { bone: hb, p: [hc[0] + k * hr * 0.07, hc[1] - hr * 0.5, hc[2] + f * 1.0], r: [0.1, 0, 0] });
      // Hauer: aus den Ecken des Unterkiefers nach oben, etwas vor und auswärts
      for (const sx of [-1, 1]) A(horn3(hr * 0.27, hr * 0.075, 6), '#f4ecd8', { bone: hb, p: [hc[0] + sx * hr * 0.21, hc[1] - hr * 0.55, hc[2] + f * 0.9 + hr * 0.07], r: [0.22, 0, -sx * 0.22], shine: 0.4 });
    } else {
      A(roundBox(hr * 0.2, hr * 0.035, hr * 0.04, hr * 0.016), '#4a1a14', { bone: hb, p: [hc[0], hc[1] - hr * 0.45, hc[2] + f * 0.97], r: [0, 0, 0] });
      for (const sx of [-1, 1]) A(roundBox(hr * 0.06, hr * 0.03, hr * 0.03, hr * 0.012), '#4a1a14', { bone: hb, p: [hc[0] + sx * hr * 0.11, hc[1] - hr * 0.47, hc[2] + f * 0.955], r: [0, 0, sx * 0.5] });
    }
  }
}

// --- Skelett ---------------------------------------------------------------------------------------------------
// Rumpf: Wirbelsäule (leicht gebogen), sechs Rippenbögen vorn offen und nach vorn abfallend, Brustbein, Schlüsselbeine,
// Schulterblätter, Becken mit Kreuz- und Schambein, Halswirbel; Lendentuch mit Strick in der Hosenfarbe
function skelettRumpf3(A, K, m) {
  const { hipY, chestY, shY, shX, neckY, hipX, bk } = m;
  const col = K.col;
  const dk = darker(col, 0.22);
  for (let k = 0; k < 9; k++) {
    const u = k / 8;
    A(ball(8), k % 2 ? col : dk, { bone: BH.chest, p: [0, hipY - 0.02 + u * (neckY - hipY + 0.02), -0.045 - Math.sin(u * Math.PI) * 0.03], s: [0.034, 0.024, 0.032] });
  }
  for (let k = 0; k < 6; k++) {
    const u = k / 5;
    const r = (0.125 + 0.055 * Math.sin(Math.PI * (0.25 + 0.6 * u))) * bk;
    const gap = 0.5 + 0.9 * u;
    A(torus3(r, 0.014, Math.PI * 2 - gap, 4, 18), k % 2 ? col : lighter(col, 0.06), { bone: BH.chest, p: [0, shY - 0.07 - u * 0.24, 0.02], r: [Math.PI / 2 + 0.3, 0, Math.PI / 2 + gap / 2], s: [1, 0.7, 1] });
  }
  A(roundBox(0.036, 0.17, 0.022, 0.01), col, { bone: BH.chest, p: [0, chestY - 0.01, 0.135 * bk], r: [0.22, 0, 0] });
  for (const sx of [-1, 1]) {
    limbBetween(A, [sx * 0.03, shY - 0.035, 0.1], [sx * shX * 0.88, shY + 0.005, 0.0], 0.015, 0.013, col, { bone: BH.chest, seg: 5 });
    A(ball(8), dk, { bone: BH.chest, p: [sx * 0.1 * bk, shY - 0.1, -0.1], s: [0.065, 0.08, 0.014], r: [0.25, sx * 0.4, 0] });
    // Darmbeinschaufeln
    A(ball(10), col, { bone: BH.hips, p: [sx * 0.1 * bk, hipY + 0.04, -0.01], s: [0.075 * bk, 0.07, 0.035], r: [0.25, sx * 0.55, sx * 0.3], shade: 0.15 });
  }
  A(ball(8), dk, { bone: BH.hips, p: [0, hipY, -0.06], s: [0.05, 0.07, 0.03] });
  limbBetween(A, [hipX * 0.9, hipY - 0.03, 0.05], [-hipX * 0.9, hipY - 0.03, 0.05], 0.018, 0.018, col, { bone: BH.hips, seg: 5 });
  for (let k = 0; k < 3; k++) A(ball(8), k % 2 ? dk : col, { bone: BH.head, p: [0, neckY + 0.005 + k * 0.036, -0.02], s: [0.03, 0.02, 0.03] });
  // Lendentuch: Strick um das Becken, zerrissene Bahnen vorn und hinten
  A(torus3(0.15 * bk, 0.013, Math.PI * 2, 4, 16), K.band, { bone: BH.hips, p: [0, hipY + 0.005, 0], r: [Math.PI / 2, 0, 0], s: [1, 0.8, 1] });
  for (const sz of [1, -1]) for (let k = 0; k < 3; k++) {
    const len = 0.13 + ((k + (sz > 0 ? 0 : 1)) % 2) * 0.06;
    A(roundBox(0.055, len, 0.012, 0.006), k % 2 ? K.tuch : darker(K.tuch, 0.12), { bone: BH.hips, p: [(k - 1) * 0.055, hipY - len * 0.5, sz * 0.12 * bk], r: [sz * 0.1, 0, (k - 1) * 0.06], shade: 0.2 });
  }
}
// Arm: Oberarmknochen mit Kopf, Ellbogenknorren, Elle und Speiche bis zum Handgelenk (die Gelenkhaut verteilt die Teile
// auf Ober- und Unterarm)
function skelettArm3(A, ab, sh, wrist, sx, J, K) {
  const col = K.col;
  const dk = darker(col, 0.2);
  const ey = J.elbowY;
  const el = [sh[0], ey, -0.005];
  A(ball(8), col, { bone: ab, p: [sh[0], sh[1] - 0.005, 0], s: [0.042, 0.042, 0.042] });
  limbBetween(A, [sh[0], sh[1] - 0.03, 0], [el[0], el[1] + 0.012, el[2]], 0.021, 0.016, col, { bone: ab, seg: 6 });
  A(ball(8), dk, { bone: ab, p: el, s: [0.03, 0.026, 0.03] });
  limbBetween(A, [sh[0] + sx * 0.012, ey - 0.02, 0.004], [wrist[0] + sx * 0.012, wrist[1] + 0.02, 0.012], 0.012, 0.01, col, { bone: ab, seg: 5 });
  limbBetween(A, [sh[0] - sx * 0.012, ey - 0.02, -0.004], [wrist[0] - sx * 0.008, wrist[1] + 0.02, 0.004], 0.011, 0.012, dk, { bone: ab, seg: 5 });
}
// Hand: Handwurzel, vier gekrümmte Finger (zur Handfläche innen), Daumen
function skelettHand3(A, hb, hand, sx, K) {
  const col = K.col;
  A(ball(8), col, { bone: hb, p: [hand[0], hand[1] + 0.015, hand[2]], s: [0.034, 0.03, 0.036] });
  for (let k = 0; k < 4; k++) {
    const dz = (k - 1.5) * 0.017;
    const p1 = [hand[0] - sx * 0.004, hand[1] - 0.005, hand[2] + dz];
    const p2 = [hand[0] - sx * 0.018, hand[1] - 0.05, hand[2] + dz + 0.01];
    const p3 = [hand[0] - sx * 0.036, hand[1] - 0.062, hand[2] + dz + 0.028];
    limbBetween(A, p1, p2, 0.0075, 0.0065, col, { bone: hb, seg: 4 });
    limbBetween(A, p2, p3, 0.0065, 0.0055, col, { bone: hb, seg: 4 });
  }
  limbBetween(A, [hand[0] - sx * 0.02, hand[1] + 0.005, hand[2] + 0.03], [hand[0] - sx * 0.04, hand[1] - 0.03, hand[2] + 0.046], 0.008, 0.006, col, { bone: hb, seg: 4 });
}
// Bein: Oberschenkelkopf, Oberschenkelknochen, Knorren und Kniescheibe, Schienbein und Wadenbein, Knöchel
function skelettBein3(A, bone, sx, J, m, K) {
  const col = K.col;
  const dk = darker(col, 0.2);
  const x = sx * m.hipX;
  const kn = [x * 1.02, J.kneeY, 0.012];
  A(ball(8), col, { bone, p: [x * 0.92, m.hipY + 0.005, 0], s: [0.04, 0.04, 0.04] });
  limbBetween(A, [x * 0.95, m.hipY - 0.02, 0], [kn[0], kn[1] + 0.03, kn[2]], 0.026, 0.02, col, { bone, seg: 6 });
  A(ball(8), col, { bone, p: [kn[0], kn[1] + 0.012, kn[2]], s: [0.04, 0.03, 0.036] });
  A(ball(6), lighter(col, 0.08), { bone, p: [kn[0], kn[1] + 0.005, kn[2] + 0.034], s: [0.022, 0.026, 0.014] });
  limbBetween(A, [kn[0], kn[1] - 0.02, kn[2]], [x, J.ankleY + 0.03, 0.004], 0.021, 0.016, col, { bone, seg: 6 });
  limbBetween(A, [kn[0] + sx * 0.028, kn[1] - 0.03, kn[2] - 0.012], [x + sx * 0.022, J.ankleY + 0.035, -0.008], 0.011, 0.01, dk, { bone, seg: 4 });
  A(ball(8), dk, { bone, p: [x, J.ankleY + 0.012, 0], s: [0.032, 0.026, 0.03] });
}
// Fuß: Ferse, Fußwurzel, vier Mittelfußknochen mit Zehengliedern (alles unter dem Knöchel: gehört zum Fußknochen)
function skelettFuss3(A, bone, x, legR, K) {
  const col = K.col;
  const dk = darker(col, 0.2);
  const k = legR / 0.082;
  A(ball(8), col, { bone, p: [x, 0.04, -0.035 * k], s: [0.032 * k, 0.035, 0.045 * k] });
  A(ball(8), col, { bone, p: [x, 0.052, 0.03 * k], s: [0.042 * k, 0.03, 0.055 * k] });
  for (let i = 0; i < 4; i++) {
    const dx = (i - 1.5) * 0.019 * k;
    limbBetween(A, [x + dx * 0.8, 0.045, 0.06 * k], [x + dx * 1.15, 0.022, 0.15 * k], 0.009 * k, 0.008 * k, col, { bone, seg: 4 });
    A(ball(6), dk, { bone, p: [x + dx * 1.2, 0.016, 0.172 * k], s: [0.01 * k, 0.01, 0.016 * k] });
  }
}
// Schädel: Hirnschale hinten ausladend, Gesichtsschädel, Brauenbögen über den Augenhöhlen, Jochbeine, Oberkiefer, ein
// Riss; Unterkiefer als Bogen mit Kinn und zwei aufsteigenden Ästen am eigenen Knochen (klappert, öffnet sich im Angriff)
function skelettKopf3(A, hb, hc, hr, K, jb) {
  const col = K.col;
  const dk = darker(col, 0.18);
  const jaw = jb >= 0 ? jb : hb;
  A(ball(18), col, { bone: hb, p: [hc[0], hc[1] + hr * 0.1, hc[2] - hr * 0.06], s: [hr * 0.84, hr * 0.84, hr * 0.92], shade: 0.22 });
  A(ball(14), col, { bone: hb, p: [hc[0], hc[1] - hr * 0.2, hc[2] + hr * 0.3], s: [hr * 0.66, hr * 0.5, hr * 0.6] });
  for (const sx of [-1, 1]) {
    A(ball(8), col, { bone: hb, p: [hc[0] + sx * hr * 0.28, hc[1] + hr * 0.1, hc[2] + hr * 0.74], s: [hr * 0.21, hr * 0.06, hr * 0.1], r: [0, 0, sx * 0.15] });
    A(ball(8), col, { bone: hb, p: [hc[0] + sx * hr * 0.52, hc[1] - hr * 0.3, hc[2] + hr * 0.42], s: [hr * 0.2, hr * 0.12, hr * 0.26] });
  }
  A(ball(10), col, { bone: hb, p: [hc[0], hc[1] - hr * 0.5, hc[2] + hr * 0.5], s: [hr * 0.4, hr * 0.15, hr * 0.32] });
  A(ball(8), '#1a1012', { bone: hb, p: [hc[0], hc[1] - hr * 0.62, hc[2] + hr * 0.42], s: [hr * 0.3, hr * 0.08, hr * 0.24] });
  A(roundBox(hr * 0.04, hr * 0.32, hr * 0.03, hr * 0.015), dk, { bone: hb, p: [hc[0] + hr * 0.3, hc[1] + hr * 0.52, hc[2] + hr * 0.5], r: [-0.6, 0.4, 0.5] });
  A(torus3(hr * 0.33, hr * 0.065, Math.PI, 4, 10), col, { bone: jaw, p: [hc[0], hc[1] - hr * 0.7, hc[2] + hr * 0.18], r: [Math.PI / 2, 0, 0], s: [1, 1.12, 1] });
  A(ball(8), col, { bone: jaw, p: [hc[0], hc[1] - hr * 0.72, hc[2] + hr * 0.52], s: [hr * 0.16, hr * 0.09, hr * 0.1] });
  for (const sx of [-1, 1]) limbBetween(A, [hc[0] + sx * hr * 0.33, hc[1] - hr * 0.7, hc[2] + hr * 0.18], [hc[0] + sx * hr * 0.42, hc[1] - hr * 0.38, hc[2] + hr * 0.04], hr * 0.06, hr * 0.05, col, { bone: jaw, seg: 5 });
}

// --- Gang ------------------------------------------------------------------------------------------------------
// Fuß abrollen: Versatz des Knöchels (z, y), wenn der Fuß um die Ferse (Spitze hoch, a) bzw. um den Ballen (Ferse
// hoch, p) kippt; hl, bl Abstand von Ferse und Ballen zum Knöchel, ay Knöchelhöhe. Ferse bzw. Ballen bleiben dabei
// liegen.
function menschRoll3(a, p, hl, bl, ay) {
  return [hl * Math.cos(a) - ay * Math.sin(a) - hl - bl * Math.cos(p) + ay * Math.sin(p) + bl, hl * Math.sin(a) + ay * Math.cos(a) + bl * Math.sin(p) + ay * Math.cos(p) - 2 * ay];
}

function menschGang3(a, e, B, t, dt, moving, frozen, atk, wind, flash) {
  const M = a.model;
  const J = M.joints;
  const pr = M.mensch;
  if (!J || !pr) return;
  const s = a.mensch3 || (a.mensch3 = {
    ph: typeof e.id === 'number' ? (e.id * 0.618) % 1 : 0, v: 0, g: 0, m: 0, bl: 0, blink: 0.5 + Math.random() * 3,
    seed: Math.random() * 50, zt: 0, zx: 0, zy: 0, zz: 0
  });
  const TAU = Math.PI * 2;
  const ez = (u) => 1 - Math.pow(1 - u, 3);
  const mix = (x0, x1, k) => x0 + (x1 - x0) * k;
  const step = frozen ? 0 : Math.min(0.1, Math.max(0, dt));
  const sc = a.group.scale.x || 1;
  const hy = M.hipY;
  const L = J.l1 + J.l2;
  const ay = J.ankleY;
  // Tempo im Modellmaß (Weg seit dem letzten Bild durch Zeit und Größe), geglättet; in Hüfthöhen je Sekunde
  // entscheidet es zwischen Gehen und Laufen (Umherstreifen ≈ 1,9, Verfolgen ≈ 5)
  const vNow = moving && step > 0 ? (a.wd3 || 0) / step / sc : 0;
  s.v += (Math.min(vNow, 9 * hy) - s.v) * Math.min(1, step * 6);
  const v = s.v;
  const vL = v / hy;
  s.m += ((vL > 0.15 ? 1 : 0) - s.m) * Math.min(1, step * 6);
  s.g += (sstep3(pr.lauf[0], pr.lauf[1], vL) - s.g) * Math.min(1, step * 3);
  const g = s.g;
  const m = s.m;
  const ruhe = 1 - m;
  const mx = (q) => q[0] + (q[1] - q[0]) * g;
  const duty = mx(pr.duty);
  // langsam kürzere Schritte, im Lauf weite
  const D = hy * (Math.min(pr.schritt[0], Math.max(0.8, 0.55 + 0.38 * vL)) * (1 - g) + pr.schritt[1] * g);
  if (step > 0 && v > 0.003) s.ph = (s.ph + (v * step) / D) % 1;
  const ph = s.ph;
  const E = D * duty * m;
  const sd = s.seed;
  // Angriff: Ausholen (w), Schlag (sch läuft von der Aushol- zur Endhaltung), kampf mischt die Kampfhaltung ein und
  // führt am Ende zurück; hit ist der Ruck des Schlags
  const st = M.style;
  const pA = atk > 0 ? 1 - atk : 0;
  const w = wind > 0 ? ez(Math.min(1, wind)) : 0;
  const sch = atk > 0 ? (pA < 0.3 ? ez(pA / 0.3) : 1) : 0;
  const hit = atk > 0 ? (pA < 0.3 ? ez(pA / 0.3) : 1 - (pA - 0.3) / 0.7) : 0;
  const kampf = atk > 0 ? 1 - sstep3(0.55, 1, pA) : w;
  // Hüfte: dreht mit dem vorderen Bein, kippt über dem Standbein und schwingt dorthin; im Stand Atmen und Gewicht
  // verlagern
  const c1 = Math.cos(TAU * (ph - duty / 2));
  const atm = Math.sin(t * 2.1 + sd);
  const wg = Math.sin(t * 0.43 + sd * 1.7);
  const yaw = -mx(pr.dreh) * m * Math.cos(TAU * ph);
  const roll = mx(pr.kipp) * m * c1 + 0.045 * wg * ruhe;
  const swayX = ((0.03 * (1 - g) + 0.012 * g) * m * c1 + 0.016 * wg * ruhe) * hy;
  const lungeK = st === 'shoot' ? 0.03 : st === 'cast' ? 0.12 : 0.35;
  const hipZ = (0.05 * g * m + lungeK * hit - 0.04 * w * (atk > 0 ? 0 : 1)) * hy;
  // Füße: im Stand fest auf dem Boden (gleiten mit dem Tempo nach hinten), Auftreten mit der Ferse, Abrollen über den
  // Ballen; im Schwung ein Bogen nach vorn, der beim Laufen früh hoch geht (Ferse zum Gesäß) und vor dem Aufsetzen
  // mit dem Boden mitläuft
  const fk = M.footK || 1;
  const hl = 0.06 * fk;
  const bl = 0.08 * fk;
  const a0 = mx(pr.ferse) * m;
  const p0 = mx(pr.ballen) * m;
  const H = mx(pr.hub) * hy * m;
  const tan = (-E * (1 - duty) / Math.max(0.2, duty)) * 0.55;
  const F = [];
  for (let i = 0; i < 2; i++) {
    const sx = i ? -1 : 1;
    const u = (ph + i * 0.5) % 1;
    // Fußspitze auswärts: das Abrollen über Ferse und Ballen läuft entlang des Fußes, nicht geradeaus
    const yw = sx * (pr.zeh + 0.1 * kampf * ruhe);
    const cw = Math.cos(yw);
    const sw = Math.sin(yw);
    const f = { x: sx * J.hipX * (pr.spur * m + pr.stand * ruhe), y: ay, z: 0, pit: 0, yaw: yw, stand: true };
    if (u < duty) {
      const q = u / duty;
      const aT = a0 * Math.pow(Math.max(0, 1 - q / 0.22), 2);
      const pT = p0 * Math.pow(sstep3(0.5, 1, q), 1.5);
      const o = menschRoll3(aT, pT, hl, bl, ay);
      f.z = E * (0.5 - q) + o[0] * cw;
      f.x += o[0] * sw;
      f.y = ay + o[1];
      f.pit = pT - aT;
    } else {
      const q = (u - duty) / (1 - duty);
      const o0 = menschRoll3(0, p0, hl, bl, ay);
      const o1 = menschRoll3(a0, 0, hl, bl, ay);
      const z0 = -E / 2 + o0[0] * cw;
      const z1 = E / 2 + o1[0] * cw;
      const q2 = q * q;
      const q3 = q2 * q;
      f.x += (o0[0] * (1 - 3 * q2 + 2 * q3) + o1[0] * (3 * q2 - 2 * q3)) * sw;
      f.z = (2 * q3 - 3 * q2 + 1) * z0 + (q3 - 2 * q2 + q) * tan + (3 * q2 - 2 * q3) * z1 + (q3 - q2) * tan;
      f.y = ay + o0[1] * (1 - q) + o1[1] * q + H * Math.sin(Math.PI * Math.pow(q, 1 - 0.3 * g));
      f.pit = p0 * (1 - sstep3(0, 0.45, q)) + (0.2 + 0.4 * g) * m * Math.sin(Math.PI * sstep3(0, 0.7, q)) * (1 - sstep3(0.5, 0.85, q)) - a0 * sstep3(0.55, 1, q);
      f.stand = m < 0.5;
    }
    // Stand: linker Fuß etwas vor; Kampf: Ausfallstellung (links vor, rechts zurück, etwas breiter)
    f.z += ((i ? -0.05 : 0.075) + (i ? -0.2 : 0.25) * kampf) * ruhe * hy;
    f.x += sx * 0.05 * kampf * ruhe * hy;
    F.push(f);
  }
  // Hüfthöhe: gewünscht (im Gehen oben über dem Standbein, im Laufen unten), aber nie höher, als die Standbeine reichen
  const reach = 0.997 * L;
  const bobA = (pr.wipp[0] * (1 - g) - pr.wipp[1] * g) * m;
  let hY = hy * (1 - mx(pr.tief) * m - pr.steh * ruhe - 0.055 * kampf * ruhe + bobA * Math.cos(2 * TAU * (ph - duty / 2)));
  for (let i = 0; i < 2; i++) {
    const f = F[i];
    if (!f.stand) continue;
    const hx = (i ? -1 : 1) * J.hipX;
    const dx = f.x - hx - swayX;
    const dz = f.z - hipZ + hx * Math.sin(yaw);
    const lim = f.y + Math.sqrt(Math.max(0, reach * reach - dx * dx - dz * dz)) - hx * Math.sin(roll);
    if (lim < hY) hY = lim;
  }
  const hips = B[BH.hips];
  hips.position.x += swayX;
  hips.position.y = hY;
  hips.position.z += hipZ;
  hips.rotation.set(0, yaw, roll);
  for (let i = 0; i < 2; i++) {
    const f = F[i];
    legIK3(a, i, f.x, f.y, f.z, 1);
    footFlat3(a, i, f.yaw, f.pit, 1);
  }
  // Oberkörper: Vorneigung (im Lauf mehr, Orks gebeugt), Schultern drehen gegen die Hüfte, bleiben waagrecht
  const chest = B[BH.chest];
  const head = B[BH.head];
  const lean = mx(pr.vor) * m + pr.buckel;
  const cr = chest.rotation;
  cr.set(lean + 0.018 * atm * ruhe, -yaw * 1.6, -roll * 0.75);
  // Kopf hält den Blick; im Stand schaut er alle paar Sekunden zur Seite
  const gp = (t + sd * 7.3) / 4.7;
  const gn = Math.floor(gp);
  const gs = (gp - gn) * 4.7;
  const gh = Math.sin(gn * 12.9898 + sd * 78.233) * 43758.5453;
  const gd = (gh - Math.floor(gh)) * 2 - 1;
  const glance = Math.abs(gd) > 0.25 ? gd * 0.55 * sstep3(0.2, 0.7, gs) * (1 - sstep3(1.9, 2.5, gs)) * ruhe * (1 - kampf) : 0;
  const hd = head.rotation;
  hd.set(hd.x - lean * 0.75 - 0.012 * atm * ruhe, hd.y + yaw * 0.5 + glance, hd.z + roll * 0.3 - glance * 0.1);
  // Arme schwingen gegen die Beine (Waffenarm weniger, Stab kaum), Ellbogen beugen sich beim Vorschwingen, im Lauf
  // angewinkelt; sie hängen trotz Vorneigung senkrecht
  const armL = B[BH.armL].rotation;
  const armR = B[BH.armR].rotation;
  const handR = B[BH.handR].rotation;
  const kind = M.wkind;
  const staff = kind === 'skullstaff' || kind === 'staff';
  const bow = kind === 'bow';
  const wK = !kind ? 1 : staff ? 0.3 : 0.6;
  const swA = mx(pr.arm) * m;
  const aw = Math.cos(TAU * (ph - 0.05));
  const abd = pr.breit + 0.035 + 0.04 * g * m + 0.01 * atm * ruhe;
  armL.set(-lean + swA * aw, 0, abd);
  armR.set(-lean - swA * aw * wK, 0, -abd);
  const elB = mx(pr.ell) * (0.5 + 0.5 * m);
  let elL = elB + 0.4 * (1 - g) * m * Math.max(0, -aw) + 0.15 * ruhe;
  let elR = elB + 0.4 * (1 - g) * m * Math.max(0, aw) * wK + (kind ? 0.2 : 0.15 * ruhe) + (staff ? 0.25 : 0);
  let keepR = staff ? 1 : kind ? 0.5 : 0;
  // Klinge im Stand und Gehen schräg nach vorn oben (bei den Spielfiguren flacher)
  if (kind && !staff && !bow) handR.x += (IDLE_WRIST3[kind] || 0) * 0.55 * (1 - kampf);
  if (kampf > 0) {
    const K = kampf;
    if (st === 'shoot') {
      // Bogenarm (rechts) zum Ziel, die linke Hand zieht die Sehne bis ans Kinn, die Schultern drehen seitlich; beim
      // Lösen schnellt die Zughand zurück
      armR.x = mix(armR.x, -1.5, K);
      armR.z = mix(armR.z, -0.08, K);
      elR = mix(elR, 0.06, K);
      armL.x = mix(armL.x, mix(-1.42, -1.12, sch), K);
      armL.z = mix(armL.z, mix(-0.52, -0.12, sch), K);
      elL = mix(elL, mix(1.9, 1.4, sch), K);
      cr.y += 0.6 * K;
      hd.y -= 0.55 * K;
      keepR = mix(keepR, 0, K);
    } else if (st === 'cast') {
      // Stab hoch, die freie Hand sammelt vor der Brust – dann beide nach vorn gestoßen
      armR.x = mix(armR.x, mix(-1.5, -1.25, sch), K);
      elR = mix(elR, mix(1.1, 0.25, sch), K);
      armL.x = mix(armL.x, mix(-1.2, -1.5, sch), K);
      armL.z = mix(armL.z, mix(-0.25, 0.05, sch), K);
      elL = mix(elL, mix(1.35, 0.08, sch), K);
      cr.x += mix(-0.14, 0.2, sch) * K;
      hd.x += mix(-0.12, 0.05, sch) * K;
    } else {
      // Hieb: Waffe hoch hinter den Kopf, Ellbogen tief gebeugt, rechte Schulter zurück – dann mit gestrecktem Arm
      // über den Kopf nach vorn unten durch, Oberkörper dreht und neigt sich mit, die linke Hand schwingt zurück
      armR.x = mix(armR.x, mix(-2.85, -0.45, sch), K);
      armR.z = mix(armR.z, mix(-0.25, -0.1, sch), K);
      elR = mix(elR, mix(1.9, 0.1, sch), K);
      armL.x = mix(armL.x, mix(-0.7, 0.3, sch), K);
      armL.z = mix(armL.z, 0.18, K);
      elL = mix(elL, mix(1.0, 0.4, sch), K);
      cr.y += mix(-0.4, 0.45, sch) * K;
      cr.x += mix(-0.1, 0.25, sch) * K;
      hd.y -= mix(-0.3, 0.32, sch) * K;
      if (kind && !staff && !bow) handR.x += wristExt3(kind) * K;
      keepR = mix(keepR, 0, K);
    }
  }
  // Stab und Bogen bleiben senkrecht, egal wie der Arm steht
  if (staff || bow) handR.x -= armR.x + lean * 0.5;
  // Treffer: kurz zurückzucken
  if (flash > 0) {
    cr.x -= 0.14 * flash;
    hd.x -= 0.12 * flash;
  }
  // Skelette: ruckartig – Kopf, Schultern und Arme zucken in kleinen, zufälligen Sprüngen; der Kopf hängt schief
  if (pr.zack) {
    if (step > 0 && (s.zt -= step) <= 0) {
      s.zt = 0.07 + Math.random() * 0.14;
      s.zx = Math.random() * 2 - 1;
      s.zy = Math.random() * 2 - 1;
      s.zz = Math.random() * 2 - 1;
    }
    const zk = 0.5 + 0.5 * ruhe;
    hd.set(hd.x + 0.05 * s.zx * zk, hd.y + 0.08 * s.zy * zk, hd.z + 0.1 * s.zz * zk + 0.1);
    cr.z += 0.025 * s.zz;
    armL.z += 0.04 * s.zx;
    armR.z -= 0.04 * s.zy;
  }
  bendArm3(a, 0, elL, 0);
  bendArm3(a, 1, elR, keepR);
  // Umhang hängt senkrecht, der Saum folgt der Hüfte, weht im Lauf
  const cape = B[BH.cape].rotation;
  cape.set(-lean + 0.1 + (0.22 + 0.38 * g) * m + 0.035 * Math.sin(t * 7.3 + sd) * m + 0.01 * atm * ruhe, yaw * 1.6, roll * 0.75);
  // Blinzeln alle 2–6 s, bei Treffern zusammenkneifen
  if (step > 0) {
    s.blink -= step;
    if (s.blink <= 0) {
      s.bl = 0.16;
      s.blink = 2 + Math.random() * 4;
    }
    if (s.bl > 0) s.bl = Math.max(0, s.bl - step);
  }
  if (M.lid >= 0 && B[M.lid] && !pr.zack) {
    const bz = s.bl > 0 ? Math.sin(Math.PI * (1 - s.bl / 0.16)) : 0;
    B[M.lid].scale.y = Math.max(0.08, 1 - 0.95 * Math.max(bz, flash > 0.25 ? 0.75 : 0));
  }
  // Unterkiefer der Skelette: klappert ab und zu, wippt im Schritt, reißt beim Angriff auf
  if (M.kiefer >= 0 && B[M.kiefer]) {
    const ch = sstep3(0.78, 0.96, Math.sin(t * 0.61 + sd * 2.3));
    B[M.kiefer].rotation.x = 0.03 + 0.22 * ch * Math.abs(Math.sin(t * 24)) + 0.05 * m * Math.abs(Math.sin(TAU * ph * 2)) + 0.4 * (atk > 0 ? hit : w);
  }
}
