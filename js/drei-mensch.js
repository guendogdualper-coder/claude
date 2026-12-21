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
// Brocken (seit 16.33): Oger, Yetis, Trolle, Ghule, Minotauren und Riesen behalten ihren Bauch, bekommen aber dieselben
// Gelenke, Augen mit Lid, nackte Füße mit Zehen (Minotauren Hufe) und einen schweren, breitbeinigen Gang mit festen
// Füßen; jede Art greift auf ihre Weise an: Fausthammer, Keule, Klaue, Hörnerstoß
// Golems (seit 16.34): Ellbogen und Knie als glühende Fugen zwischen den Felsbrocken (golem3); sie stampfen steif und
// schwer – der Fuß hebt sich, schwebt und kracht flach herunter, der ganze Leib sackt beim Aufsetzen nach – und
// schlagen mit der rechten Steinfaust gerade nach vorn
// Dämonen, Harpyien und Gargoyles (seit 16.35): kleinerer Kopf statt Kinderkopf, Gelenke, glühende Augen mit Lid und
// Brauenwulst (vorher schwebende Brauen), Krallenfüße; Flügel mit Gelenken nach dem Muster der Bossflügel: Arm,
// Handgelenk mit Daumenkralle und vier Finger (Harpyien: Federflügel), die sich im Gehen auf dem Rücken falten, im
// Stand ab und zu strecken, im Lauf halb öffnen und beim Angriff weit spreizen; der Schwanz biegt sich in drei
// Gliedern und peitscht beim Hieb; Klauenhieb mit beiden Händen, die Harpyien schlagen beim Wurf mit den Flügeln

// Gangprofile, Werte je [Gehen, Laufen]: schritt Doppelschritt (in Hüfthöhen), duty Bodenanteil je Fuß, hub Fußhub,
// tief Hüfte tiefer, wipp Auf und Ab (Anteile der Hüfthöhe), vor Vorneigung, arm Armschwung, ell Ellbogen, dreh Drehen
// und kipp Kippen der Hüfte (rad), ferse Spitze hoch beim Auftreten, ballen Ferse hoch beim Abstoßen. Dazu spur und
// stand Fußabstand im Gang und im Stand (Anteil der Hüftbreite), lauf Übergang zum Laufen (Hüfthöhen je Sekunde),
// buckel Grundneigung, breit Arme abgespreizt, zeh Fußspitzen auswärts, zack ruckartig (Skelette), wieg seitliches
// Wiegen über dem Standbein (Vielfaches), atem Atmen im Stand (rad), stampf Stampfen (Golems: Fuß spät und schnell
// herunter, Leib sackt beim Aufsetzen)
const MENSCH3_PR = {
  schritt: [1.25, 2.05], duty: [0.6, 0.34], hub: [0.1, 0.26], tief: [0, 0.035], steh: 0.004, wipp: [0.03, 0.025], vor: [0.04, 0.2],
  arm: [0.34, 0.62], ell: [0.25, 1.25], dreh: [0.11, 0.17], kipp: [0.05, 0.03], ferse: [0.22, 0.06], ballen: [0.38, 0.55],
  spur: 0.8, stand: 1.05, lauf: [2.7, 3.9], buckel: 0, breit: 0.03, zeh: 0.1, zack: 0, wieg: 1, atem: 0.018
};
const ORK3_PR = Object.assign({}, MENSCH3_PR, {
  schritt: [1.15, 1.95], duty: [0.62, 0.37], hub: [0.09, 0.22], tief: [0.025, 0.06], steh: 0.022, wipp: [0.035, 0.03], vor: [0.06, 0.24],
  arm: [0.3, 0.55], ell: [0.42, 1.15], dreh: [0.15, 0.2], kipp: [0.07, 0.04], spur: 1.15, stand: 1.3, buckel: 0.17, breit: 0.17, zeh: 0.24
});
const SKELETT3_PR = Object.assign({}, MENSCH3_PR, {
  schritt: [1.2, 2.0], hub: [0.12, 0.26], tief: [0.008, 0.04], steh: 0.006, vor: [0.08, 0.22], arm: [0.42, 0.7], ell: [0.12, 0.9], dreh: [0.15, 0.22],
  kipp: [0.08, 0.05], zeh: 0.16, zack: 1
});
// Brocken: kurze, schwere Schritte mit viel Bodenzeit, breite Spur, tiefe Hüfte, wiegen über dem Standbein, gebeugt
// mit abgespreizten Armen; laufen erst spät
const BROCKEN3_PR = Object.assign({}, MENSCH3_PR, {
  schritt: [1.0, 1.75], duty: [0.64, 0.42], hub: [0.08, 0.2], tief: [0.03, 0.07], steh: 0.03, wipp: [0.05, 0.035], vor: [0.06, 0.2],
  arm: [0.3, 0.5], ell: [0.32, 0.95], dreh: [0.17, 0.22], kipp: [0.1, 0.06], ferse: [0.16, 0.05], ballen: [0.3, 0.45],
  spur: 1.2, stand: 1.4, lauf: [2.2, 3.4], buckel: 0.2, breit: 0.2, zeh: 0.22, wieg: 2.2, atem: 0.035
});
// Golems: steif aus Stein – kaum Drehen in der Hüfte, schweres Wiegen von einem Bein aufs andere, flache Füße ohne
// Abrollen, die Arme hängen schwer und schwingen wenig; sie atmen nicht und laufen nie richtig
const GOLEM3_PR = Object.assign({}, MENSCH3_PR, {
  schritt: [1.0, 1.45], duty: [0.64, 0.5], hub: [0.12, 0.16], tief: [0.035, 0.06], steh: 0.012, wipp: [0.015, 0.015], vor: [0.03, 0.08],
  arm: [0.16, 0.26], ell: [0.3, 0.55], dreh: [0.05, 0.07], kipp: [0.09, 0.07], ferse: [0.03, 0.02], ballen: [0.08, 0.1],
  spur: 1.2, stand: 1.3, lauf: [3.4, 5.0], buckel: 0.12, breit: 0.14, zeh: 0.14, wieg: 2.6, atem: 0, stampf: 1
});
// Dämonen: federnd und lauernd – leicht gebeugt, die Klauen etwas vom Körper, weiter Schritt im Lauf
const DAEMON3_PR = Object.assign({}, MENSCH3_PR, {
  schritt: [1.2, 2.2], duty: [0.58, 0.33], hub: [0.11, 0.28], tief: [0.025, 0.06], steh: 0.02, wipp: [0.035, 0.03], vor: [0.08, 0.26],
  arm: [0.28, 0.5], ell: [0.5, 1.2], dreh: [0.13, 0.18], kipp: [0.06, 0.04], ferse: [0.12, 0.04], ballen: [0.4, 0.6],
  spur: 0.9, stand: 1.25, lauf: [2.4, 3.6], buckel: 0.12, breit: 0.12, zeh: 0.18, wieg: 1.2, atem: 0.025
});
// Harpyien: kurze, hohe Schritte wie ein Vogel am Boden, kaum Armschwung
const HARPYIE3_PR = Object.assign({}, DAEMON3_PR, {
  schritt: [1.05, 2.0], duty: [0.55, 0.32], hub: [0.13, 0.3], tief: [0.03, 0.06], vor: [0.1, 0.3], arm: [0.2, 0.36], ell: [0.6, 1.0],
  dreh: [0.08, 0.12], buckel: 0.08, breit: 0.08, zeh: 0.05, wieg: 1.4
});
// Gargoyles: schwerer und tiefer gebeugt, breite Spur
const GARGOYLE3_PR = Object.assign({}, DAEMON3_PR, {
  schritt: [1.05, 1.9], duty: [0.62, 0.38], hub: [0.09, 0.22], tief: [0.04, 0.07], steh: 0.035, vor: [0.08, 0.22], arm: [0.25, 0.45],
  ell: [0.55, 1.0], dreh: [0.14, 0.18], kipp: [0.08, 0.05], buckel: 0.22, breit: 0.18, zeh: 0.22, wieg: 1.8, atem: 0
});
// Unterart je Bild (auch über look und raid.art): Harpyien und Lichtfalke als Vögel, Gargoyles aus Stein, sonst Dämon
const DAEMON3_ART = { harpyie: 'vogel', nebelharpyie: 'vogel', i_lichtfalke: 'vogel', gargoyle: 'stein', schattengargoyle: 'stein' };
function daemonArt3(t, id) {
  return DAEMON3_ART[id] || (t.look && DAEMON3_ART[t.look]) || (t.raid && DAEMON3_ART[t.raid.art]) || 'daemon';
}

// Welche Menschenart (für buildMonster3): 'ork', 'skelett', 'mensch', 'brocken', 'daemon' (seit 16.35: Dämonen,
// Harpyien, Gargoyles – Gestalt demon mit Flügeln) – oder null für Golems (eigener Bau golem3, danach menschNachbau3
// mit 'golem')
function menschArt3(t, h, o) {
  if (!t || h.golem) return null;
  if (t.shape === 'demon') return o.wings && !o.belly ? 'daemon' : null;
  if (o.wings || o.tail) return null;
  if (t.shape === 'brute') return o.belly ? 'brocken' : null;
  if (o.belly) return null;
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
  } else if (art === 'brocken') {
    // etwas längere Beine (vorher 0,3: unter der Hose sah man kaum ein Knie)
    c.legLen = 0.36;
  } else if (art === 'daemon') {
    const dk = daemonArt3(t, id);
    const h = (typeof HEAD3 !== 'undefined' && (HEAD3[id] || (t.look && HEAD3[t.look]) || (t.raid && HEAD3[t.raid.art]))) || {};
    c.daemonArt = dk;
    c.feuer = !!h.flame;
    // Flügel und Schwanz baut daemonBau3 (nach humanoid3), Harpyien bekommen statt des Schwanzes Schwanzfedern
    c.fluegel = c.wings;
    c.schweif = dk === 'vogel' ? null : c.tail;
    c.wings = null;
    c.tail = null;
    c.flK = dk === 'vogel' ? 0.46 : dk === 'stein' ? 0.42 : 0.4;
    // längere Beine und ein kleinerer Kopf (vorher Kinderkopf auf kurzen Beinen)
    c.legLen = dk === 'stein' ? 0.36 : 0.38;
    c.headR = dk === 'vogel' ? 0.27 : dk === 'stein' ? 0.29 : 0.28;
    c.headZ = 0.03;
    c.headForm = dk === 'vogel' ? { w: 0.94, h: 1.02, jaw: 0.74 } : dk === 'stein' ? { w: 1.08, h: 0.95, jaw: 1.2 } : { w: 1.0, h: 1.0, jaw: 1.06 };
    c.handK = dk === 'stein' ? 1.3 : 1.15;
    c.gloves = null;
    if (dk === 'stein') c.bulk = 1.12;
    if (dk === 'vogel') {
      c.noEars = true;
      c.pointEars = false;
      // Gesicht im Gefieder (seit 16.39.7): eigene Farbe aus HEAD3 statt heller Menschenhaut unter dem Schnabel
      if (h.gesicht) c.skin = h.gesicht;
    }
    // Augen: Dämonen und Gargoyles glühen in der Farbe ihrer Runen, Harpyien wie alle erst ab Stufe 50
    if (dk !== 'vogel') c.augenGlut = c.runes || c.augenGlut || '#ffb04a';
    // Vögel ohne Kopffedern im Bild bekommen einen Federkamm
    c.kamm = dk === 'vogel' && !h.feathers;
    c.knochenPlus = (bones, m) => daemonKnochen3(bones, m, c);
    c.krallenFuss = (A, bone, x, legR, sx) => daemonFuss3(A, bone, x, legR, sx, c);
  }
}
// nach humanoid3: Gangprofil und Maße für den Gang
function menschNachbau3(res, art, c, b) {
  res.mensch = art === 'ork' ? ORK3_PR : art === 'skelett' ? SKELETT3_PR : art === 'brocken' ? BROCKEN3_PR : art === 'golem' ? GOLEM3_PR : MENSCH3_PR;
  if (art === 'daemon') {
    res.mensch = c.daemonArt === 'vogel' ? HARPYIE3_PR : c.daemonArt === 'stein' ? GARGOYLE3_PR : DAEMON3_PR;
    res.daemon = c.daemonArt;
    if (b) daemonBau3(b, res, c);
  }
  res.brocken = art === 'brocken';
  res.knochen = art === 'skelett';
  // Golems tragen keine Waffe (golem3 baut keine), auch wenn das Bild eine zeigt
  res.wkind = c.weapon && art !== 'golem' ? c.weapon.kind : null;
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
// Brocken (seit 16.33) ebenso, mit runder Pupille, noch breiterer Nase und Maul, Hauern nur bei Ogern und Trollen
// (o.tusks), unter dem Bart der Riesen kein Mund; Minotauren (o.schnauze) mit Augen weiter oben und außen über der
// Schnauze, ohne Nase und Mund;
// Skelette: dunkle Augenhöhlen mit glühendem Punkt, Nasenloch, Zahnreihen oben (Kopf) und unten (Unterkiefer)
function menschGesicht3(A0, hb, hc, hr, o) {
  const A = (g, col, oo) => A0(g, col, oo.mat ? oo : Object.assign(oo, { mat: 'face' }));
  const art = o.monAuge;
  const skin = o.skin || '#d9b896';
  const eyeY = hc[1] - hr * 0.1;
  const lid = o.lidBone >= 0 ? o.lidBone : hb;
  if (art === 'daemon') return daemonGesicht3(A, hb, lid, hc, hr, o);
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
  const brk = art === 'brocken';
  const wild = ork || brk;
  const sn = brk && !!o.schnauze;
  const ink = '#1a120c';
  const glut = o.augenGlut;
  const iris = glut || (ork ? '#d8901c' : brk ? '#c8541e' : o.eyeColor || '#5a3a1a');
  const brow = wild ? darker(skin, 0.45) : o.browColor || darker(o.hairColor || '#3a2418', 0.25);
  const f = hr * 0.92;
  const ey = eyeY + (sn ? hr * 0.12 : 0);
  for (const sx of [-1, 1]) {
    const ex = hc[0] + sx * hr * (sn ? 0.44 : brk ? 0.33 : ork ? 0.36 : 0.35);
    const ez = hc[2] + f * (sn ? 0.9 : brk ? 0.94 : ork ? 0.9 : 0.95);
    // Augenhöhle: dunklere Haut ums Auge (Tiefe), bei Orks und Brocken tief unter dem Wulst
    A(ball(10), darker(skin, wild ? 0.42 : 0.2), { bone: hb, p: [ex, ey + hr * 0.01, ez - hr * 0.035], s: [hr * 0.2, hr * 0.15, hr * (brk ? 0.09 : 0.07)] });
    A(ball(12), ork ? '#e4d49a' : brk ? '#e6d2a0' : '#f2ece0', { bone: lid, p: [ex, ey, ez], s: [hr * 0.15, hr * 0.105, hr * 0.07] });
    A(ball(10), iris, { bone: lid, p: [ex - sx * hr * 0.012, ey - hr * 0.008, ez + hr * 0.045], s: [hr * 0.088, hr * 0.088, hr * 0.04], shine: 0.5, mat: glut ? 'glow' : 'face' });
    if (!glut) A(ball(8), '#0c0806', { bone: lid, p: [ex - sx * hr * 0.012, ey - hr * 0.008, ez + hr * 0.07], s: [hr * (ork ? 0.026 : brk ? 0.034 : 0.036), hr * (ork ? 0.052 : brk ? 0.034 : 0.04), hr * 0.02] });
    A(sphere3(1, 6, 4), '#ffffff', { bone: lid, p: [ex - sx * hr * 0.04, ey + hr * 0.03, ez + hr * 0.085], s: [hr * 0.022, hr * 0.022, hr * 0.012], mat: 'glow' });
    // Oberlid: Haut über dem oberen Drittel, zur Nase hin tiefer (grimmig), mit dunkler Lidkante
    A(ball(10), darker(skin, 0.08), { bone: lid, p: [ex, ey + hr * 0.075, ez + hr * 0.012], s: [hr * 0.165, hr * 0.06, hr * 0.075], r: [0, 0, sx * 0.3] });
    A(roundBox(hr * 0.3, hr * 0.032, hr * 0.04, hr * 0.015), ink, { bone: lid, p: [ex, ey + hr * 0.04, ez + hr * 0.052], r: [0, 0, sx * 0.3] });
    A(roundBox(hr * 0.2, hr * 0.02, hr * 0.03, hr * 0.01), darker(skin, 0.3), { bone: hb, p: [ex, ey - hr * 0.1, ez + hr * 0.035] });
    // Braue schräg zur Nase (zornig); unter dem Wulst der Orks und Brocken nur ein dunkler Schatten
    A(roundBox(hr * 0.3, hr * (wild ? 0.05 : 0.06), hr * 0.06, hr * 0.025), brow, { bone: hb, p: [ex + sx * hr * 0.01, ey + hr * (wild ? 0.17 : 0.21), ez + hr * (wild ? 0.05 : 0.01)], r: [0, 0, sx * 0.4] });
  }
  if (!o.noNose && !sn) {
    if (wild) {
      // flache breite Nase; Brocken noch breiter, mit Nasenrücken
      const nk = brk ? 1.2 : 1;
      A(ball(10), darker(skin, 0.1), { bone: hb, p: [hc[0], hc[1] - hr * 0.27, hc[2] + f * 0.98], s: [hr * 0.17 * nk, hr * 0.1 * nk, hr * 0.1 * nk] });
      for (const sx of [-1, 1]) A(sphere3(1, 6, 4), darker(skin, 0.5), { bone: hb, p: [hc[0] + sx * hr * 0.07 * nk, hc[1] - hr * (brk ? 0.35 : 0.32), hc[2] + f * (brk ? 1.08 : 1.04)], s: [hr * 0.035, hr * 0.025, hr * 0.02] });
      if (brk) A(ball(8), darker(skin, 0.06), { bone: hb, p: [hc[0], hc[1] - hr * 0.14, hc[2] + f * 0.97], s: [hr * 0.08, hr * 0.12, hr * 0.08] });
    } else {
      A(ball(8), darker(skin, 0.08), { bone: hb, p: [hc[0], hc[1] - hr * 0.2, hc[2] + f * 1.01], s: [hr * 0.065, hr * 0.13, hr * 0.07] });
      A(sphere3(hr * 0.065, 8, 6), darker(skin, 0.13), { bone: hb, p: [hc[0], hc[1] - hr * 0.29, hc[2] + f * 1.03] });
    }
  }
  if (!o.noMouth && !sn && !(brk && o.beard)) {
    if (wild) {
      // breiter Mund, vorgeschobener Unterkiefer mit Zahnreihe vor der Oberlippe
      const mk = brk ? 1.15 : 1;
      A(roundBox(hr * 0.5 * mk, hr * 0.06, hr * 0.06, hr * 0.03), '#2a0e0c', { bone: hb, p: [hc[0], hc[1] - hr * 0.46, hc[2] + f * 0.97] });
      A(ball(10), skin, { bone: hb, p: [hc[0], hc[1] - hr * 0.56, hc[2] + f * 0.9], s: [hr * 0.36 * mk, hr * 0.12, hr * 0.14] });
      for (const k of brk ? [-1.5, -0.5, 0.5, 1.5] : [-1, 1]) A(horn3(hr * 0.08, hr * 0.03, 4), '#efe4c4', { bone: hb, p: [hc[0] + k * hr * (brk ? 0.09 : 0.07), hc[1] - hr * 0.5, hc[2] + f * 1.0], r: [0.1, 0, 0] });
      // Hauer: aus den Ecken des Unterkiefers nach oben, etwas vor und auswärts (Brocken: nur Oger und Trolle, größer)
      const tk = brk ? 1.3 : 1;
      if (ork || o.tusks) for (const sx of [-1, 1]) A(horn3(hr * 0.27 * tk, hr * 0.075 * tk, 6), '#f4ecd8', { bone: hb, p: [hc[0] + sx * hr * 0.21 * mk, hc[1] - hr * 0.55, hc[2] + f * 0.9 + hr * 0.07], r: [0.22, 0, -sx * 0.22], shine: 0.4 });
    } else {
      A(roundBox(hr * 0.2, hr * 0.035, hr * 0.04, hr * 0.016), '#4a1a14', { bone: hb, p: [hc[0], hc[1] - hr * 0.45, hc[2] + f * 0.97], r: [0, 0, 0] });
      for (const sx of [-1, 1]) A(roundBox(hr * 0.06, hr * 0.03, hr * 0.03, hr * 0.012), '#4a1a14', { bone: hb, p: [hc[0] + sx * hr * 0.11, hc[1] - hr * 0.47, hc[2] + f * 0.955], r: [0, 0, sx * 0.5] });
    }
  }
}

// Fuß der Brocken (seit 16.33, vorher ein Stiefelkasten): nackter, breiter Fuß in der Farbe der Hände, vier dicke Zehen
// mit Nägeln (mit Krallen: spitz), um den Knöchel ein Fußlappen in der Stiefelfarbe; Minotauren (c.schnauze) stehen auf
// gespaltenen Hufen mit Fellkranz. Alles am Fußknochen bzw. (Lappen) zwischen Fuß und Schienbein.
function brockenFuss3(A, bone, x, legR, z0, z1, c) {
  const k = legR / 0.12;
  const fl = z1 - z0;
  const fz = (z0 + z1) / 2;
  const sx = x >= 0 ? 1 : -1;
  const wrap = c.boots || '#3a2a1c';
  if (c.schnauze) {
    A(shoeGeo3({ len: fl * 0.8, w: legR * 2.05, back: 0.1 * k, toe: 0.08 * k, spring: 0, heel: 0, point: false }), wrap, { bone, p: [x, 0, fz - fl * 0.06], top: lighter(wrap, 0.14), topK: 0.4, shine: 0.5 });
    A(roundBox(0.014 * k, 0.075 * k, fl * 0.3, 0.005), darker(wrap, 0.7), { bone, p: [x, 0.04 * k, z1 - fl * 0.24] });
    A(torus3(legR * 0.9, 0.026 * k, Math.PI * 2, 4, 12), c.skin, { bone, p: [x, 0.11 * k, 0], r: [Math.PI / 2, 0, 0], shade: 0.2 });
    return;
  }
  const sk = c.gloves || c.skin;
  A(shoeGeo3({ len: fl * 0.94, w: legR * 2.05, back: 0.088 * k, toe: 0.05 * k, spring: 0.006, heel: 0, point: false }), sk, { bone, p: [x, 0, fz - fl * 0.03], shade: 0.12 });
  // Zehen von innen (großer Zeh) nach außen, im Bogen nach hinten
  const nail = c.claws ? '#f0e6cc' : lighter(sk, 0.22);
  for (let i = 0; i < 4; i++) {
    const big = i === 0;
    const tx = x - sx * legR * (0.62 - i * 0.4);
    const tz = z1 - legR * (0.2 + i * 0.07 + (big ? 0 : 0.04));
    const r = legR * (big ? 0.27 : 0.21 - i * 0.012);
    A(ball(8), sk, { bone, p: [tx, r * 0.85, tz], s: [r, r * 0.85, r * 1.2], shade: 0.1 });
    if (c.claws) A(horn3(r * 0.9, r * 0.32, 5), nail, { bone, p: [tx, r * 0.75, tz + r * 1.05], r: [Math.PI / 2 + 0.35, 0, 0], shine: 0.5 });
    else A(ball(6), nail, { bone, p: [tx, r * 1.25, tz + r * 0.62], s: [r * 0.55, r * 0.22, r * 0.45], r: [0.5, 0, 0], shine: 0.4 });
  }
  // Fußlappen: zwei Wickel um den Knöchel, der obere etwas schräg
  for (let j = 0; j < 2; j++) A(torus3(legR * (0.92 - j * 0.04), 0.022 * k, Math.PI * 2, 4, 12), j ? darker(wrap, 0.15) : wrap, { bone, p: [x, (0.1 + j * 0.045) * k, -0.004], r: [Math.PI / 2 + (j ? 0.18 : -0.08), 0, 0], shade: 0.2 });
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

// --- Dämonen, Harpyien, Gargoyles (seit 16.35) ----------------------------------------------------------------
// Fledermausflügel wie die der Bosse (bsWing3, bosse3d-modelle.js), auf Monstergröße verkleinert (c.flK): Handgelenk
// vom Ansatz aus und vier Finger vom Handgelenk aus; angelegt (DAEMON3_FOLD, ähnlich BS_BAT_FOLD3) steht der Arm schräg
// nach außen oben, sodass die Kralle am Handgelenk neben dem Kopf aufragt, und die geschlossenen Finger hängen hinter der
// Schulter. Die Federflügel der Harpyien legen sich ebenso an (DAEMON3_VFOLD), die Schwungfedern hängen am Rücken.
const DAEMON3_W2 = [0.85, 0.5, -0.15];
const DAEMON3_F = [[0.8, 0.6, -0.1], [1.15, 0.0, -0.2], [0.85, -0.68, -0.25], [0.3, -1.05, -0.2]];
const DAEMON3_FOLD = { arm: [0.55, 0.8, -0.3], armN: [1, 0.05, -0.3], bun: [0.3, -0.95, -0.2], bunN: [1, 0, -0.15], close: 0.92 };
// Federflügel: Fächer der Hand (vom Handgelenk zu den Spitzen der Schwungfedern) und angelegt am Rücken
const DAEMON3_VF = [[1.35, 0.25, -0.45], [1.15, -0.05, -0.55], [0.95, -0.4, -0.65], [0.75, -0.75, -0.75]];
const DAEMON3_VFOLD = { arm: [0.35, 0.7, -0.45], armN: [1, 0, -0.1], bun: [0.15, -0.95, -0.3], bunN: [1, 0, -0.1], close: 0 };
// Knochen (über c.knochenPlus vor rigOf): je Flügel Handgelenk und (Fledermaus) vier Finger, beim Schwanz zwei weitere
// Glieder hinter BH.tail
function daemonKnochen3(bones, m, c) {
  const k = c.flK;
  const P = { fl: [], sw: null };
  if (c.fluegel) for (const [sx, wb] of [[1, BH.wingL], [-1, BH.wingR]]) {
    const W1 = bones[wb][0].slice();
    const W2 = [W1[0] + sx * DAEMON3_W2[0] * k, W1[1] + DAEMON3_W2[1] * k, W1[2] + DAEMON3_W2[2] * k];
    const hand = bones.push([W2, wb]) - 1;
    const fing = c.daemonArt === 'vogel' ? [] : DAEMON3_F.map(() => bones.push([W2, hand]) - 1);
    P.fl.push({ sx, wb, hand, fing, W1, W2 });
  }
  if (c.schweif) {
    const hy = m.hipY;
    const T = [bones[BH.tail][0].slice(), [0, hy - 0.1, -0.42], [0, hy - 0.15, -0.66], [0, hy - 0.08, -0.9]];
    const t2 = bones.push([T[1], BH.tail]) - 1;
    const t3 = bones.push([T[2], t2]) - 1;
    P.sw = { T, bones: [BH.tail, t2, t3] };
  }
  return P;
}
// Flügel, Schwanz bzw. Schwanzfedern (nach humanoid3, braucht den Bossbaukasten aus bosse3d.js)
function daemonBau3(b, res, c) {
  const P = res.plus;
  if (!P || typeof bsSheet3 !== 'function' || typeof bsFoldQ3 !== 'function') return;
  const A = adder(b, null);
  const dk = c.daemonArt;
  const k = c.flK;
  const hy = res.hipY;
  const wc = c.fluegel || '#4a1a20';
  const key = 'dae:' + dk + ':' + k + ':' + hy.toFixed(3) + ':' + res.shY.toFixed(3) + ':' + wc + ':';
  const claw = dk === 'stein' ? '#5a5a62' : '#ece2cc';
  if (dk === 'vogel') {
    // Federflügel wie bei der Sturmkönigin (bsFeatherWing3): Arm, Hand mit Schwungfedern, gefiederter Hinterrand
    const tip = lighter(wc, 0.28);
    const feB = darker(wc, 0.1);
    const col = (u, v, s2) => (s2 > 0 ? mixColor(wc, tip, v * v) : mixColor(feB, tip, v * v * 0.8));
    const jag = (u) => 1 - 0.13 * Math.abs(Math.sin(u * Math.PI * 8));
    for (const f of P.fl) {
      const { sx, wb, hand, W1, W2 } = f;
      const kb = key + sx + ':' + wb + ',' + hand + ':';
      const T0 = [W2[0] + sx * 1.35 * k, W2[1] + 0.25 * k, W2[2] - 0.45 * k];
      const T1 = [W2[0] + sx * 0.75 * k, W2[1] - 0.75 * k, W2[2] - 0.75 * k];
      const T2 = [sx * 0.14, hy + 0.1, -0.26];
      A(tubeProfile3([W1, bsLerp3(W1, W2, 0.5), W2], [0.032, 0.027, 0.022], 10, 6), darker(wc, 0.15), { bone: wb });
      A(tubeProfile3([W2, bsLerp3(W2, T0, 0.5), bsLerp3(W2, T0, 0.8)], [0.022, 0.016, 0.009], 10, 6), darker(wc, 0.15), { bone: hand, noShadow: true });
      bsSheetAdd3(b, A, bsSheet3(kb + 'fo', 9, 6, (u, v) => bsLerp3(W2, bsLerp3(T0, T1, u), v * jag(u)), () => [[hand, 1]], col, 0.005), true);
      bsSheetAdd3(b, A, bsSheet3(kb + 'fi', 9, 6, (u, v) => bsLerp3(bsLerp3(W1, W2, u), bsLerp3(T2, T1, u), v * jag(u + 0.3)),
        (u, v) => [[BH.chest, (1 - u) * v * 0.9], [wb, (1 - u) * (1 - v * 0.9) + u * (1 - u) * 2], [hand, u * u]], col, 0.005), true);
      // Schwungfedern über dem Hinterrand, Armfedern innen, Deckfedern am Arm
      for (let i = 0; i < 7; i++) {
        const E = bsLerp3(T0, T1, i / 6);
        pointAt3(A, horn3(+(0.42 * k).toFixed(3), 0.026, 4), i % 2 ? tip : wc, bsLerp3(W2, E, 0.72), [E[0] - W2[0], E[1] - W2[1], E[2] - W2[2]], { bone: hand, s: [1, 1, 0.22], noShadow: true });
      }
      for (let i = 0; i < 5; i++) {
        const u = 0.15 + i * 0.18;
        const top = bsLerp3(W1, W2, u);
        const bot = bsLerp3(T2, T1, u);
        pointAt3(A, horn3(+(0.34 * k).toFixed(3), 0.022, 4), i % 2 ? wc : tip, bsLerp3(top, bot, 0.62), [bot[0] - top[0], bot[1] - top[1], bot[2] - top[2]], { bone: u < 0.5 ? wb : hand, s: [1, 1, 0.22], noShadow: true });
      }
      for (let i = 0; i < 6; i++) pointAt3(A, horn3(0.07, 0.022, 4), tip, bsLerp3(W1, W2, 0.1 + i * 0.16), [sx * 0.2, -0.4, -1], { bone: i < 3 ? wb : hand, s: [1, 1, 0.3], noShadow: true });
    }
    // Faltlage wie bei den Fledermausflügeln, nur ohne Finger
    const f0 = P.fl[0];
    if (f0) res.flD = bsFoldQ3(DAEMON3_W2, bsCross3(DAEMON3_W2, [0.14 - f0.W1[0], hy + 0.1 - f0.W1[1], -0.26 - f0.W1[2]]), DAEMON3_VF, DAEMON3_VFOLD);
    // Schwanzfedern: Fächer unten am Rücken
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.24;
      pointAt3(A, horn3(0.3, 0.035, 4), i % 2 ? tip : wc, [0, hy + 0.04, -0.14], [Math.sin(a), -0.6, -1], { bone: BH.tail, s: [1, 1, 0.25], noShadow: true });
    }
  } else if (P.fl.length) {
    const boneC = darker(wc, 0.3);
    const edge = darker(wc, 0.4);
    const back = lighter(wc, 0.1);
    const mem = (u, v, s2) => (s2 > 0 ? mixColor(wc, edge, v * v) : mixColor(back, edge, v * v * 0.7));
    for (const f of P.fl) {
      const { sx, wb, hand, fing, W1, W2 } = f;
      const kb = key + sx + ':' + wb + ',' + hand + ',' + fing.join(',') + ':';
      const F = DAEMON3_F.map((d) => [W2[0] + sx * d[0] * k, W2[1] + d[1] * k, W2[2] + d[2] * k]);
      const Bt = [sx * 0.1, hy + 0.12, W1[2] + 0.01];
      A(tubeProfile3([W1, bsLerp3(W1, W2, 0.5), W2], [0.032, 0.027, 0.022], 10, 6), boneC, { bone: wb });
      A(ball(8), boneC, { bone: hand, p: W2, s: 0.028 });
      bsSpike3(A, 0.09, 0.016, claw, W2, [sx * 0.2, 1, 0.3], { bone: hand, shine: 0.5 });
      F.forEach((T, i) => {
        A(tubeProfile3([W2, bsLerp3(W2, T, 0.5), T], [0.02, 0.014, 0.006], 10, 5), boneC, { bone: fing[i], noShadow: true });
        if (i < 2) bsSpike3(A, 0.05, 0.009, claw, T, [T[0] - W2[0], T[1] - W2[1], T[2] - W2[2]], { bone: fing[i] });
      });
      // Haut zwischen den Fingern (quer zwischen beiden gewichtet), innen zwischen Rücken, Arm und letztem Finger
      for (let i = 0; i < 3; i++) bsSheetAdd3(b, A, bsSheet3(kb + 'fl' + i, 6, 6, (u, v) => {
        const e = bsLerp3(F[i], F[i + 1], u);
        return bsLerp3(W2, e, v * (1 - 0.2 * Math.sin(Math.PI * u)));
      }, (u) => [[fing[i], 1 - u], [fing[i + 1], u]], mem, 0.004), i === 1);
      bsSheetAdd3(b, A, bsSheet3(kb + 'fi', 8, 6, (u, v) => {
        const top = bsLerp3(W1, W2, u);
        const bot = bsLerp3(Bt, F[3], u);
        return bsLerp3(top, bot, v * (1 - 0.18 * Math.sin(Math.PI * u) * v));
      }, (u, v) => [[BH.chest, (1 - u) * v * 0.9], [wb, (1 - u) * (1 - v * 0.9) + u * (1 - u) * 2], [fing[3], u * u]], mem, 0.004), true);
      // Feuerdämonen: glühende Adern in der Haut
      if (c.feuer && c.runes) for (let i = 0; i < 3; i++) {
        const e = bsLerp3(F[i], F[i + 1], 0.5);
        A(bsSkin3(kb + 'ader' + i, tube3([W2, bsLerp3(W2, e, 0.5), bsLerp3(W2, e, 0.85)], 0.006, 0.002, 8, 4), () => [[fing[i], 0.5], [fing[i + 1], 0.5]]), c.runes, { mat: 'glow', noShadow: true });
      }
    }
    // Faltlage einmal je Modell (Drehungen für Arm, Hand, Finger; rechts gespiegelt)
    const f0 = P.fl[0];
    res.flD = bsFoldQ3(DAEMON3_W2, bsCross3(DAEMON3_W2, [0.1 - f0.W1[0], hy + 0.12 - f0.W1[1], 0.01]), DAEMON3_F, DAEMON3_FOLD);
  }
  // Schwanz in drei Gliedern (Gewichte entlang der Kette), Spitze: Pfeilspitze bzw. Steinkeil
  if (P.sw) {
    const { T, bones: tb } = P.sw;
    const sc = c.schweif;
    const chain = [[tb[0], T[0]], [tb[1], T[1]], [tb[2], T[2]], [tb[2], T[3]]];
    const pts = [[0, T[0][1] - 0.02, -0.12], T[1], T[2], T[3]];
    A(bsSkin3(key + 'schweif:' + sc + ':' + tb.join(','), tubeProfile3(pts, [0.05, 0.04, 0.028, 0.015], 18, 8), (x, y, z) => aelChainW3(chain, x, y, z)), sc, { shade: 0.1 });
    const tipC = darker(sc, dk === 'stein' ? 0.2 : 0.3);
    const E = T[3];
    pointAt3(A, horn3(dk === 'stein' ? 0.1 : 0.12, dk === 'stein' ? 0.06 : 0.05, 4), tipC, E, [E[0] - T[2][0], E[1] - T[2][1], E[2] - T[2][2]], { bone: tb[2], s: [1, 1, 0.4] });
    for (const sx of [-1, 1]) pointAt3(A, horn3(0.09, 0.035, 4), tipC, [E[0] + sx * 0.02, E[1], E[2] + 0.03], [sx * 0.9, -0.2, 0.55], { bone: tb[2], s: [1, 1, 0.45] });
  }
}
// Füße (über c.krallenFuss statt des Stiefels): Knöchel über dem Hosenende, drei Zehen nach vorn mit Krallen; Dämonen
// und Gargoyles mit Sporn an der Ferse, Harpyien mit langen, schuppigen Vogelzehen und einer Zehe nach hinten.
// Alles am Beinknochen: die Gelenkhaut (jointSkin3) legt es unter dem Knöchel auf den Fuß.
function daemonFuss3(A, bone, x, legR, sx, c) {
  const dk = c.daemonArt;
  const L = legR / 0.082;
  const vogel = dk === 'vogel';
  const col = vogel ? '#d8a848' : darker(c.skin, dk === 'stein' ? 0.12 : 0.18);
  const claw = vogel ? '#2a2018' : dk === 'stein' ? '#4a4a52' : '#ece2cc';
  A(ball(10), col, { bone, p: [x, 0.105, 0], s: [legR * 0.9, legR * 0.95, legR * 0.9] });
  if (!vogel) A(ball(12), col, { bone, p: [x, 0.05, 0.035 * L], s: [0.062 * L, 0.048, 0.1 * L], r: [0.25, 0, 0] });
  const tl = (vogel ? 0.15 : dk === 'stein' ? 0.09 : 0.1) * L;
  const tr = (vogel ? 0.014 : dk === 'stein' ? 0.026 : 0.021) * L;
  const z0 = (vogel ? 0.01 : 0.06) * L;
  for (const a of [-0.5, 0, 0.5]) {
    const d = [Math.sin(a), 0, Math.cos(a)];
    const B0 = [x + d[0] * 0.015 * L, 0.04, z0];
    const T = [B0[0] + d[0] * tl, 0.02, B0[2] + d[2] * tl];
    const M = [(B0[0] + T[0]) / 2, 0.042, (B0[2] + T[2]) / 2];
    A(tubeProfile3([B0, M, T], [tr, tr * 0.85, tr * 0.6], 8, 6), col, { bone });
    pointAt3(A, horn3(+((vogel ? 0.05 : 0.045) * L).toFixed(3), +(tr * 0.6).toFixed(3), 5), claw, T, [d[0], -0.5, d[2]], { bone, shine: 0.4 });
  }
  if (vogel) {
    const B0 = [x, 0.04, 0];
    const T = [x, 0.02, -0.08 * L];
    A(tubeProfile3([B0, [x, 0.035, -0.04 * L], T], [tr, tr * 0.85, tr * 0.6], 8, 6), col, { bone });
    pointAt3(A, horn3(+(0.045 * L).toFixed(3), +(tr * 0.6).toFixed(3), 5), claw, T, [0, -0.5, -1], { bone, shine: 0.4 });
  } else pointAt3(A, horn3(+(0.05 * L).toFixed(3), +(0.012 * L).toFixed(3), 5), claw, [x, 0.05, -0.035 * L], [0, -0.45, -1], { bone, shine: 0.4 });
}
// Gesicht: tiefe Augenhöhlen unter einem Brauenwulst, der fest am Schädel sitzt; Augapfel, Pupille, Glanz und Oberlid
// am Lidknochen (blinzeln). Dämonen: glühend mandelförmig mit senkrechtem Schlitz, flache Nase mit Schlitzen, breites
// Grinsen mit Zahnreihe und zwei Fängen; Gargoyles glühend ohne Pupille mit offenem Maul und Fängen oben und unten;
// Harpyien: runde Vogelaugen mit dunklem Streif darunter, gebogener Schnabel mit Haken, auf Wunsch ein Federkamm
function daemonGesicht3(A, hb, lid, hc, hr, o) {
  const dk = o.daemonArt;
  const skin = o.skin || '#a8343f';
  const glut = o.augenGlut;
  const f = hr * 0.92;
  const ey = hc[1] - hr * 0.08;
  const vogel = dk === 'vogel';
  for (const sx of [-1, 1]) {
    const ex = hc[0] + sx * hr * (vogel ? 0.36 : 0.34);
    const ez = hc[2] + f * (vogel ? 0.9 : 0.93);
    A(ball(10), darker(skin, 0.5), { bone: hb, p: [ex, ey, ez - hr * 0.04], s: [hr * 0.19, hr * (vogel ? 0.16 : 0.13), hr * 0.08] });
    if (vogel) {
      const iris = glut || '#e0a020';
      const fed = o.fluegel || skin;
      A(ball(12), '#f2e2a8', { bone: lid, p: [ex, ey, ez], s: [hr * 0.14, hr * 0.13, hr * 0.07] });
      A(ball(10), iris, { bone: lid, p: [ex, ey, ez + hr * 0.035], s: [hr * 0.12, hr * 0.12, hr * 0.05], mat: glut ? 'glow' : 'face', shine: 0.6 });
      A(ball(8), '#0c0806', { bone: lid, p: [ex, ey, ez + hr * 0.07], s: [hr * 0.06, hr * 0.06, hr * 0.022] });
      A(sphere3(1, 6, 4), '#ffffff', { bone: lid, p: [ex - sx * hr * 0.04, ey + hr * 0.04, ez + hr * 0.085], s: [hr * 0.022, hr * 0.022, hr * 0.012], mat: 'glow' });
      A(ball(10), darker(skin, 0.12), { bone: lid, p: [ex, ey + hr * 0.075, ez + hr * 0.012], s: [hr * 0.16, hr * 0.055, hr * 0.075], r: [0, 0, sx * 0.35] });
      A(ball(10), darker(fed, 0.05), { bone: hb, p: [ex + sx * hr * 0.03, ey + hr * 0.15, ez + hr * 0.01], s: [hr * 0.22, hr * 0.07, hr * 0.11], r: [0, 0, sx * 0.45] });
      for (let i = 0; i < 2; i++) pointAt3(A, horn3(+(hr * (0.4 - i * 0.08)).toFixed(3), +(hr * 0.1).toFixed(3), 4), i ? lighter(fed, 0.2) : fed,
        [hc[0] + sx * hr * 0.8, hc[1] - hr * (0.12 + i * 0.2), hc[2] + hr * (0.05 - i * 0.05)], [sx * 0.7, -0.2 - i * 0.2, -0.75], { bone: hb, s: [1, 1, 0.35] });
    } else {
      A(ball(12), glut, { bone: lid, p: [ex, ey, ez], s: [hr * 0.15, hr * 0.085, hr * 0.06], r: [0, 0, sx * 0.3], mat: 'glow' });
      if (dk !== 'stein') A(roundBox(hr * 0.03, hr * 0.13, hr * 0.02, hr * 0.012), '#1a0604', { bone: lid, p: [ex - sx * hr * 0.01, ey, ez + hr * 0.055] });
      A(sphere3(1, 6, 4), lighter(glut, 0.6), { bone: lid, p: [ex - sx * hr * 0.045, ey + hr * 0.02, ez + hr * 0.06], s: [hr * 0.02, hr * 0.02, hr * 0.01], mat: 'glow' });
      A(ball(10), darker(skin, 0.12), { bone: lid, p: [ex, ey + hr * 0.06, ez + hr * 0.012], s: [hr * 0.17, hr * 0.05, hr * 0.07], r: [0, 0, sx * 0.42] });
      A(ball(10), darker(skin, dk === 'stein' ? 0.1 : 0.04), { bone: hb, p: [ex + sx * hr * 0.03, ey + hr * 0.15, ez + hr * 0.01], s: [hr * 0.22, hr * 0.075, hr * 0.11], r: [0, 0, sx * 0.5] });
    }
  }
  if (vogel) {
    // Schnabel (seit 16.39.7 kräftiger Greifvogelschnabel statt des dünnen Hakens, der wie eine lange gelbe Nase im
    // Gesicht stand): breite Wurzel mit Wachshaut und Nasenlöchern zwischen den Augen, kurz und stark gebogen mit
    // dunkler Hakenspitze, darunter der kürzere Unterschnabel; der Schnabelspalt zieht bis unter die Augen, an den
    // Wangen liegen Federbüschel
    const bc = '#e0b040';
    const P = (x, y, z) => [hc[0] + x * hr, hc[1] + y * hr, hc[2] + z * f];
    A(ball(10), '#d4943a', { bone: hb, p: P(0, -0.03, 0.97), s: [hr * 0.21, hr * 0.15, hr * 0.12] });
    for (const sx of [-1, 1]) A(sphere3(1, 6, 4), '#3a2414', { bone: hb, p: P(sx * 0.07, -0.01, 1.07), s: [hr * 0.024, hr * 0.016, hr * 0.012] });
    const tipP = P(0, -0.4, 1.34);
    A(tube3([P(0, -0.03, 0.92), P(0, -0.07, 1.18), P(0, -0.2, 1.37), tipP], hr * 0.2, hr * 0.028, 14, 10), bc, { bone: hb, s: [1.3, 1, 1], shine: 0.45 });
    A(ball(8), '#3a2a18', { bone: hb, p: tipP, s: hr * 0.04, shine: 0.5 });
    A(tube3([P(0, -0.2, 0.9), P(0, -0.27, 1.07), P(0, -0.31, 1.18)], hr * 0.11, hr * 0.03, 8, 8), darker(bc, 0.16), { bone: hb, s: [1.25, 1, 1] });
    for (const sx of [-1, 1]) {
      A(tube3([P(sx * 0.13, -0.21, 0.98), P(sx * 0.21, -0.18, 0.92), P(sx * 0.29, -0.12, 0.8)], hr * 0.026, hr * 0.012, 6, 5), '#5a3818', { bone: hb });
    }
    if (o.kamm) for (let i = 0; i < 3; i++) pointAt3(A, horn3(+(hr * 0.9).toFixed(3), +(hr * 0.12).toFixed(3), 4), i % 2 ? lighter(o.fluegel || skin, 0.25) : o.fluegel || skin,
      [hc[0] + (i - 1) * hr * 0.22, hc[1] + hr * 0.75, hc[2] - hr * 0.25], [(i - 1) * 0.35, 0.8, -1], { bone: hb, s: [1, 1, 0.3] });
    return;
  }
  // Nase flach mit zwei Schlitzen
  A(ball(8), darker(skin, 0.08), { bone: hb, p: [hc[0], hc[1] - hr * 0.24, hc[2] + f * 1.0], s: [hr * 0.11, hr * 0.08, hr * 0.07] });
  for (const sx of [-1, 1]) A(roundBox(hr * 0.045, hr * 0.02, hr * 0.02, hr * 0.008), darker(skin, 0.6), { bone: hb, p: [hc[0] + sx * hr * 0.05, hc[1] - hr * 0.27, hc[2] + f * 1.06], r: [0, 0, -sx * 0.5] });
  const my = hc[1] - hr * 0.47;
  const mz = hc[2] + f * 0.95;
  if (dk === 'stein') {
    A(ball(10), '#1a0c0a', { bone: hb, p: [0, my - hr * 0.03, mz - hr * 0.02], s: [hr * 0.24, hr * 0.11, hr * 0.09] });
    for (const sx of [-1, 1]) {
      A(horn3(+(hr * 0.16).toFixed(3), +(hr * 0.04).toFixed(3), 5), '#e8e0d0', { bone: hb, p: [sx * hr * 0.13, my + hr * 0.05, mz + hr * 0.04], r: [Math.PI, 0, 0] });
      A(horn3(+(hr * 0.12).toFixed(3), +(hr * 0.035).toFixed(3), 5), '#e8e0d0', { bone: hb, p: [sx * hr * 0.17, my - hr * 0.1, mz + hr * 0.02] });
    }
    return;
  }
  A(roundBox(hr * 0.36, hr * 0.045, hr * 0.05, hr * 0.02), '#2a0a0a', { bone: hb, p: [0, my, mz] });
  for (const sx of [-1, 1]) A(roundBox(hr * 0.12, hr * 0.04, hr * 0.045, hr * 0.016), '#2a0a0a', { bone: hb, p: [sx * hr * 0.2, my + hr * 0.035, mz - hr * 0.02], r: [0, -sx * 0.3, sx * 0.45] });
  for (let i = -2; i <= 2; i++) A(horn3(+(hr * 0.05).toFixed(3), +(hr * 0.018).toFixed(3), 4), '#f0e6d0', { bone: hb, p: [i * hr * 0.055, my + hr * 0.02, mz + hr * 0.035], r: [Math.PI, 0, 0] });
  for (const sx of [-1, 1]) A(horn3(+(hr * 0.13).toFixed(3), +(hr * 0.03).toFixed(3), 5), '#f4ecd8', { bone: hb, p: [sx * hr * 0.15, my + hr * 0.03, mz + hr * 0.025], r: [Math.PI - 0.12, 0, sx * 0.1], shine: 0.4 });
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
  const swayX = ((0.03 * (1 - g) + 0.012 * g) * m * c1 * pr.wieg + 0.016 * wg * ruhe) * hy;
  // Brocken: Fausthammer und Keule kaum Ausfall, dafür geben die Knie beim Aufschlag nach (sack); der Hörnerstoß
  // springt weit vor
  const brk = !!M.brocken;
  // Golems: Steinfaust mit kurzem, schwerem Schritt vor
  const gol = !!M.golem;
  // Dämonen, Harpyien, Gargoyles: Klauenhieb mit Satz nach vorn
  const dae = M.daemon;
  const lungeK = st === 'shoot' ? 0.03 : st === 'cast' ? 0.12 : brk ? (st === 'charge' ? 0.62 : st === 'claw' ? 0.3 : 0.16) : gol ? 0.24 : dae ? 0.42 : 0.35;
  const sack = brk && atk > 0 ? (st === 'charge' ? 0.02 : st === 'claw' ? 0.04 : 0.11) * hit : gol && atk > 0 ? 0.045 * hit : 0;
  const hipZ = (0.05 * g * m + lungeK * hit - (brk && st === 'charge' ? 0.1 : 0.04) * w * (atk > 0 ? 0 : 1)) * hy;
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
      // Stampfen (Golems): der Fuß ist früh vorn, schwebt und kracht zum Schluss fast senkrecht herunter
      const qz = pr.stampf ? Math.min(1, q / 0.78) : q;
      const q2 = qz * qz;
      const q3 = q2 * qz;
      f.x += (o0[0] * (1 - 3 * q2 + 2 * q3) + o1[0] * (3 * q2 - 2 * q3)) * sw;
      f.z = (2 * q3 - 3 * q2 + 1) * z0 + (q3 - 2 * q2 + qz) * tan + (3 * q2 - 2 * q3) * z1 + (q3 - q2) * tan;
      const lift = pr.stampf ? sstep3(0, 0.38, q) * (q > 0.7 ? 1 - Math.pow((q - 0.7) / 0.3, 2) : 1) : Math.sin(Math.PI * Math.pow(q, 1 - 0.3 * g));
      f.y = ay + o0[1] * (1 - q) + o1[1] * q + H * lift;
      f.pit = p0 * (1 - sstep3(0, 0.45, q)) + (0.2 + 0.4 * g) * m * Math.sin(Math.PI * sstep3(0, 0.7, q)) * (1 - sstep3(0.5, 0.85, q)) - a0 * sstep3(0.55, 1, q);
      f.stand = m < 0.5;
    }
    // Stand: linker Fuß etwas vor; Kampf: Ausfallstellung (links vor, rechts zurück, etwas breiter)
    f.z += ((i ? -0.05 : 0.075) + (i ? -0.2 : 0.25) * kampf) * ruhe * hy;
    f.x += sx * 0.05 * kampf * ruhe * hy;
    F.push(f);
  }
  // Stoß beim Aufsetzen (Golems): kurz nach dem Aufsetzen eines Fußes sackt der Leib nach, Brust, Kopf und Arme rucken
  let stoss = 0;
  if (pr.stampf && m > 0.02) {
    for (let i = 0; i < 2; i++) {
      const z = ((ph + i * 0.5) % 1) / 0.035;
      stoss += z * Math.exp(1 - z);
    }
    stoss *= pr.stampf * m;
  }
  // Hüfthöhe: gewünscht (im Gehen oben über dem Standbein, im Laufen unten), aber nie höher, als die Standbeine reichen
  const reach = 0.997 * L;
  const bobA = (pr.wipp[0] * (1 - g) - pr.wipp[1] * g) * m;
  let hY = hy * (1 - mx(pr.tief) * m - pr.steh * ruhe - 0.055 * kampf * ruhe - sack - 0.04 * stoss + bobA * Math.cos(2 * TAU * (ph - duty / 2)));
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
  cr.set(lean + pr.atem * atm * ruhe + 0.05 * stoss, -yaw * 1.6, -roll * 0.75);
  // Kopf hält den Blick; im Stand schaut er alle paar Sekunden zur Seite
  const gp = (t + sd * 7.3) / 4.7;
  const gn = Math.floor(gp);
  const gs = (gp - gn) * 4.7;
  const gh = Math.sin(gn * 12.9898 + sd * 78.233) * 43758.5453;
  const gd = (gh - Math.floor(gh)) * 2 - 1;
  const glance = Math.abs(gd) > 0.25 ? gd * 0.55 * sstep3(0.2, 0.7, gs) * (1 - sstep3(1.9, 2.5, gs)) * ruhe * (1 - kampf) : 0;
  const hd = head.rotation;
  hd.set(hd.x - lean * 0.75 - 0.012 * atm * ruhe + 0.05 * stoss, hd.y + yaw * 0.5 + glance, hd.z + roll * 0.3 - glance * 0.1);
  // Arme schwingen gegen die Beine (Waffenarm weniger, Stab kaum), Ellbogen beugen sich beim Vorschwingen, im Lauf
  // angewinkelt; sie hängen trotz Vorneigung senkrecht
  const armL = B[BH.armL].rotation;
  const armR = B[BH.armR].rotation;
  const handR = B[BH.handR].rotation;
  const kind = M.wkind;
  const staff = kind === 'skullstaff' || kind === 'staff';
  const bow = kind === 'bow';
  // Oger: der Keulenarm geht kaum mit, die Keule schleift (ogerKeule3)
  const ogre = !!M.ogre;
  const wK = !kind ? 1 : staff ? 0.3 : ogre ? 0.2 : 0.6;
  const swA = mx(pr.arm) * m;
  const aw = Math.cos(TAU * (ph - 0.05));
  const abd = pr.breit + 0.035 + 0.04 * g * m + 0.01 * atm * ruhe;
  armL.set(-lean + swA * aw, 0, abd + 0.035 * stoss);
  armR.set(-lean - swA * aw * wK, 0, -abd - 0.035 * stoss);
  const elB = mx(pr.ell) * (0.5 + 0.5 * m) + 0.1 * stoss;
  let elL = elB + 0.4 * (1 - g) * m * Math.max(0, -aw) + 0.15 * ruhe;
  let elR = elB + 0.4 * (1 - g) * m * Math.max(0, aw) * wK + (kind ? 0.2 : 0.15 * ruhe) + (staff ? 0.25 : 0);
  let keepR = staff ? 1 : kind ? 0.5 : 0;
  if (ogre) {
    armR.x += 0.1;
    elR = 0.12 + 0.08 * m;
    keepR = 0;
  }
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
    } else if (brk && ogre) {
      // Keule: wuchtet sie hinter den Kopf (Oberkörper lehnt zurück, die freie Hand geht als Gegengewicht vor) – dann
      // im Bogen über den Kopf vor ihm in den Boden, die Knie geben nach; die Richtung der Keule folgt unten
      armR.x = mix(armR.x, mix(-2.9, -0.6, sch), K);
      armR.z = mix(armR.z, mix(-0.3, -0.06, sch), K);
      elR = mix(elR, mix(0.85, 0.12, sch), K);
      armL.x = mix(armL.x, mix(-0.95, 0.3, sch), K);
      armL.z = mix(armL.z, 0.32, K);
      elL = mix(elL, mix(0.7, 0.35, sch), K);
      cr.x += mix(-0.32, 0.5, sch) * K;
      cr.y += mix(-0.38, 0.45, sch) * K;
      hd.x += mix(0.2, -0.32, sch) * K;
    } else if (brk && st === 'claw') {
      // Klaue (Ghule): rechte Pranke weit nach hinten außen, der Oberkörper dreht mit – dann quer vor dem Körper durch,
      // die linke Hand kommt schon nach
      armR.x = mix(armR.x, mix(0.45, -1.35, sch), K);
      armR.z = mix(armR.z, mix(-0.95, 0.5, sch), K);
      elR = mix(elR, mix(1.15, 0.35, sch), K);
      armL.x = mix(armL.x, mix(-0.85, -0.35, sch), K);
      armL.z = mix(armL.z, mix(0.45, 0.3, sch), K);
      elL = mix(elL, mix(0.9, 1.25, sch), K);
      cr.y += mix(-0.55, 0.6, sch) * K;
      cr.x += mix(-0.05, 0.3, sch) * K;
      hd.y -= mix(-0.35, 0.4, sch) * K;
    } else if (brk && st === 'charge') {
      // Hörnerstoß (Minotauren): Kopf tief, Hörner nach vorn, Arme zurück – dann mit einem Satz vor und den Kopf
      // hochreißen
      const toss = sstep3(0.35, 1, sch);
      armL.x = mix(armL.x, mix(0.55, 0.15, sch), K);
      armR.x = mix(armR.x, mix(0.55, 0.15, sch), K);
      armL.z = mix(armL.z, 0.42, K);
      armR.z = mix(armR.z, -0.42, K);
      elL = mix(elL, 0.85, K);
      elR = mix(elR, 0.85, K);
      cr.x += mix(0.42, 0.3, sch) * K;
      hd.x += (0.6 - 0.85 * toss) * K;
    } else if (brk) {
      // Fausthammer (Yetis, Trolle, Riesen): beide Fäuste über den Kopf, Oberkörper zurück – dann mit ganzem Gewicht vor
      // dem Körper in den Boden, die Knie geben nach
      armL.x = mix(armL.x, mix(-3.0, -0.85, sch), K);
      armR.x = mix(armR.x, mix(-3.0, -0.85, sch), K);
      armL.z = mix(armL.z, mix(-0.42, -0.28, sch), K);
      armR.z = mix(armR.z, mix(0.42, 0.28, sch), K);
      elL = mix(elL, mix(1.1, 0.2, sch), K);
      elR = mix(elR, mix(1.1, 0.2, sch), K);
      cr.x += mix(-0.35, 0.55, sch) * K;
      hd.x += mix(0.25, -0.38, sch) * K;
    } else if (dae && st === 'claw') {
      // Klauenhieb (Dämonen, Gargoyles): rechte Klaue hoch über die Schulter, der Leib dreht zurück, die linke lauert
      // seitlich – dann schräg von oben quer vor dem Körper durch, die linke Klaue gleich hinterher
      const s1 = sstep3(0, 0.6, sch);
      const s2 = sstep3(0.3, 1, sch);
      armR.x = mix(armR.x, mix(-2.5, -0.35, s1), K);
      armR.z = mix(armR.z, mix(-0.7, 0.55, s1), K);
      elR = mix(elR, mix(1.3, 0.3, s1), K);
      armL.x = mix(armL.x, mix(-0.9, -1.3, s2), K);
      armL.z = mix(armL.z, mix(0.6, -0.35, s2), K);
      elL = mix(elL, mix(1.4, 0.35, s2), K);
      cr.y += mix(-0.55, 0.5, sch) * K;
      cr.x += mix(-0.15, 0.32, sch) * K;
      hd.y -= mix(-0.35, 0.3, sch) * K;
      hd.x += mix(0.1, -0.1, sch) * K;
    } else if (gol) {
      // Steinfaust (Golems): rechte Faust weit zurück, der Leib dreht mit, die linke deckt vor der Brust – dann mit dem
      // ganzen Gewicht gerade nach vorn gestoßen, der Leib dreht durch, die linke Faust geht zurück
      armR.x = mix(armR.x, mix(0.7, -1.45, sch), K);
      armR.z = mix(armR.z, mix(-0.4, -0.02, sch), K);
      elR = mix(elR, mix(1.55, 0.1, sch), K);
      armL.x = mix(armL.x, mix(-1.05, 0.35, sch), K);
      armL.z = mix(armL.z, mix(0.15, 0.3, sch), K);
      elL = mix(elL, mix(1.35, 0.45, sch), K);
      cr.y += mix(-0.6, 0.55, sch) * K;
      cr.x += mix(-0.1, 0.3, sch) * K;
      hd.y -= mix(-0.4, 0.35, sch) * K;
      hd.x += mix(0.05, -0.12, sch) * K;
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
  // Keule der Oger: Richtung im Raum der Figur (ogerKeule3 stellt danach das Handgelenk) – im Stand ruht ihr Kopf neben
  // dem Fuß, im Gehen schleift sie hinterher und hüpft dabei über den Boden; im Schlag fährt sie von hinter dem Kopf
  // (147°) im Bogen über ihn vor ihm in den Boden (−46°) und wird danach außen herum zurückgezogen
  if (ogre && typeof BROCKEN3 !== 'undefined') {
    const d = a.brDir || (a.brDir = new THREE.Vector3());
    const S = BROCKEN3.stand;
    const G = BROCKEN3.gang;
    d.set(mix(S[0], G[0], m), mix(S[1], G[1], m), mix(S[2], G[2], m)).normalize();
    a.brBoden = kampf < 0.15;
    a.brHupf = a.brBoden ? Math.max(0, Math.sin(2 * TAU * ph + 0.6)) * 0.05 * m : 0;
    if (kampf > 0) {
      const ret = atk > 0 ? sstep3(0.55, 1, pA) : 0;
      const th = (147 - 193 * sch) * Math.PI / 180;
      const tx = -0.08 - 0.75 * Math.sin(Math.PI * ret);
      const ty = Math.sin(th);
      const tz = Math.cos(th);
      const l = Math.hypot(tx, ty, tz) || 1;
      d.set(mix(d.x, tx / l, kampf), mix(d.y, ty / l, kampf), mix(d.z, tz / l, kampf)).normalize();
    }
  }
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
  if (dae) daemonGlieder3(B, M, s, t, step, m, g, ruhe, kampf, w, sch, atk, flash, ph, st);
}
// Flügel und Schwanz der Dämonen, Harpyien und Gargoyles (seit 16.35). Flügel: im Stand angelegt mit leisem Atmen,
// alle paar Sekunden gestreckt mit zwei, drei Schlägen; im Gehen angelegt, im Laufen halb offen mit einem Schlag je
// Schritt; beim Ausholen weit gespreizt und hoch, beim Hieb ein Abschlag nach vorn (Harpyien beim Wurf kräftiger); bei
// Treffern zucken sie auf. Die Hand folgt dem Arm etwas später. Fledermausflügel drehen zwischen der ausgebreiteten
// und der angelegten Lage (flD, wie die Bossflügel), Federflügel mit festen Winkeln. Der Schwanz pendelt in drei
// Gliedern (jedes etwas später), hebt sich im Kampf und peitscht beim Hieb zur Seite; Schwanzfedern wippen.
let _daeQ3 = null;
function daemonGlieder3(B, M, s, t, step, m, g, ruhe, kampf, w, sch, atk, flash, ph, st) {
  const P = M.plus;
  if (!P) return;
  const Q = _daeQ3 || (_daeQ3 = { a: new THREE.Quaternion(), b: new THREE.Quaternion(), i: new THREE.Quaternion(), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) });
  const TAU = Math.PI * 2;
  const mix = (x0, x1, k) => x0 + (x1 - x0) * k;
  const sd = s.seed;
  const cast = st === 'cast';
  const sp = (t + sd * 3.1) / 8.3;
  const sn = Math.floor(sp);
  const ss = (sp - sn) * 8.3;
  const sh = Math.sin(sn * 78.233 + sd * 12.9898) * 43758.5453;
  const streck = sh - Math.floor(sh) > 0.45 ? sstep3(0.2, 0.9, ss) * (1 - sstep3(2.4, 3.2, ss)) * ruhe * (1 - kampf) : 0;
  const atm = Math.sin(t * 1.6 + sd);
  let open = 0.04 + 0.03 * atm * ruhe + 0.95 * streck + 0.4 * g * m;
  let fA = streck * 0.35 * Math.sin((ss - 0.6) * 5.5) + g * m * 0.3 * Math.sin(TAU * ph * 2);
  let fY = 0;
  if (kampf > 0) {
    const up = cast ? 0.75 : 0.5;
    open = mix(open, 1.08, kampf);
    fA = mix(fA, atk > 0 ? mix(up, cast ? -0.6 : -0.35, sch) : up * w, kampf);
    fY = (atk > 0 ? mix(0.25, cast ? -0.6 : -0.3, sch) : 0.25 * w) * kampf;
  }
  open = Math.max(0, Math.min(1.1, open + 0.3 * flash));
  const fold = Math.max(0, Math.min(1, 1 - open));
  const over = Math.max(0, open - 1);
  // Hand folgt dem Arm (geglättet); im Aufschlag halb eingeklappt
  if (s.fH == null) {
    s.fH = fA;
    s.fA0 = fA;
  }
  if (step > 0) s.fH += (fA - s.fH) * Math.min(1, step * 9);
  const fH = (s.fH - fA) * 0.9;
  const vA = step > 0 ? (fA - s.fA0) / step : 0;
  s.fA0 = fA;
  const upF = Math.max(0, Math.min(0.6, vA * 0.08));
  for (const f of P.fl) {
    const si = f.sx > 0 ? 0 : 1;
    const sx = f.sx;
    const wb = B[f.wb];
    const hb = B[f.hand];
    if (!wb || !hb) continue;
    if (!M.flD) continue;
    const D = M.flD;
    Q.a.copy(Q.i).slerp(D.qA[si], fold);
    Q.b.setFromAxisAngle(Q.z, sx * (fA + 0.25 * over));
    wb.quaternion.copy(Q.b).multiply(Q.a);
    Q.b.setFromAxisAngle(Q.y, sx * (0.1 * fA + fY));
    wb.quaternion.premultiply(Q.b);
    Q.a.copy(Q.i).slerp(D.qH[si], Math.min(1, fold + 0.28 * upF));
    Q.b.setFromAxisAngle(Q.z, sx * fH);
    hb.quaternion.copy(Q.b).multiply(Q.a);
    for (let i = 0; i < f.fing.length; i++) if (B[f.fing[i]]) B[f.fing[i]].quaternion.copy(Q.i).slerp(D.qF[si][i], Math.min(1, fold + 0.35 * upF));
  }
  if (P.sw) {
    const tb = P.sw.bones;
    const peitsch = atk > 0 ? Math.sin(Math.PI * sstep3(0, 0.7, sch)) : 0;
    for (let i = 0; i < 3; i++) {
      const r = B[tb[i]] && B[tb[i]].rotation;
      if (!r) continue;
      const d = i * 0.9;
      const amp = 1 + i * 0.35;
      r.y = amp * (0.2 * ruhe * Math.sin(t * 1.3 + sd - d) + 0.14 * m * Math.sin(TAU * ph + 0.6 - d * 0.6)) + (0.6 + 0.4 * i) * (0.55 * peitsch - 0.3 * w * kampf);
      r.x = (i ? 0.22 : 0.3) * kampf + (i ? 0 : 0.08 * m) + 0.05 * Math.sin(t * 1.1 + sd - d);
      r.z = 0;
    }
  } else if (B[BH.tail]) B[BH.tail].rotation.set(0.1 * m * Math.sin(TAU * ph * 2) - 0.15 * kampf, 0.12 * ruhe * Math.sin(t * 1.2 + sd) + 0.1 * m * Math.sin(TAU * ph), 0);
}
