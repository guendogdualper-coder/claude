'use strict';
// Zuhause, Teil 14 (seit 16.60): Baustoffe und Farben der Mainbase.
//   Baustoff   Alle zwei Stufen (seit 16.64, vorher jede) wird das Haus aus etwas Besserem gebaut: 1 Holz mit Strohdach, 2 Bretter,
//              3 Fachwerk, 4 Stein, 5 Backstein mit Kupferdach, 6 Eisen, 7 Stahl, 8 Marmor, 9 Gold, 10 Seelenstein. Wände, Sockel,
//              Dach, Fenster, Ecken, Säulen und Türme gehören dazu. Wer einen früheren Baustoff schöner findet, nimmt den.
//   Farben     Wände und Dach lassen sich streichen (umsonst): eine Farbe über dem Muster des Baustoffs, 0 = natürlich
// Gespeichert in hs: [x, y, b, t, Baustoff (0 = immer der neueste), Dachform, Dachfarbe, Tür, Wandfarbe] – neun Einträge; ältere Stände
// haben acht, dort war Stelle 4 die frühere Wandart (zgHausPruefen in zuhause-grund.js stellt sie um).
// Haken: haus3C, haus3Wand, haus3Dach (drei-welt.js), haus2C (umgebung.js), zwHaus3/zwHaus2 (zuhause-werk.js). Vorsilbe: zf.

// deck: wie stark eine gewählte Wandfarbe den Baustoff überdeckt · dachF: natürliche Farbe des Dachs · tuch: Banner, Läden, Türschmuck,
// wenn das Dach natürlich ist · first: Farbe von First und Ortgang · turmF: Ecktürme · boden, boden2: Fliesen im Haus · schlot: Schornstein
// (fehlt er, ist er aus Feldstein)
const ZF_STOFF = [null,
  { name: 'Holz', dach: 'Stroh', wall: 'holz', deck: 0.68, face: '#ac7c4c', base: '#8f887c', trim: '#6b4628', inner: '#b0824f', win: '#f8dc98', saeule: '#7e5432', dachF: '#c9a653', first: '#a8873f', tuch: '#9a3f2c', turmF: '#94683e', ring: '#6b4628' },
  { name: 'Bretter', dach: 'Schindeln', wall: 'holz', deck: 0.9, face: '#c3935c', base: '#8f887c', trim: '#f0e2c4', inner: '#c69d6a', win: '#f8dc98', saeule: '#f0e2c4', dachF: '#704a31', first: '#e6d3ae', tuch: '#3b6f74', turmF: '#b98a55', ring: '#f0e2c4' },
  { name: 'Fachwerk', dach: 'Tonziegel', wall: 'fachwerk', deck: 0.95, face: '#efe0be', base: '#8f887b', trim: '#5c3b24', inner: '#dfd0ae', win: '#f6e2a8', saeule: '#5c3b24', dachF: '#9e402a', first: '#6e2c1e', tuch: '#3f6d4a', turmF: '#a9a192', ring: '#5c3b24', turmStein: true },
  { name: 'Stein', dach: 'Schiefer', wall: 'stein', deck: 0.74, face: '#aca597', base: '#7d776c', trim: '#d6cebc', inner: '#c9bda6', win: '#f6dfa0', saeule: '#d0c8b6', dachF: '#495c7a', first: '#323f55', tuch: '#8a3a30', turmF: '#a39c8e', ring: '#cbc3b1' },
  { name: 'Backstein', dach: 'Kupfer', wall: 'stein', deck: 0.86, face: '#b35a40', base: '#8c8377', trim: '#ecdfc6', inner: '#dcc2a2', win: '#f8dc98', saeule: '#ecdfc6', dachF: '#3c7a69', first: '#96582f', tuch: '#2f6458', turmF: '#ab543b', ring: '#ecdfc6', schlot: '#9c5a44', boden: '#b26a49', boden2: '#985339' },
  { name: 'Eisen', dach: 'Eisenblech', wall: 'stein', deck: 0.78, face: '#85868b', base: '#505158', trim: '#3d3e46', inner: '#a49d94', win: '#ffc36a', saeule: '#464750', dachF: '#6d615b', first: '#3d3e46', tuch: '#a04a28', turmF: '#7a7b81', ring: '#3d3e46', schlot: '#5c5d64', boden: '#74757d', boden2: '#5e5f67' },
  { name: 'Stahl', dach: 'Stahlblech', wall: 'stein', deck: 0.74, face: '#9dacbd', base: '#566375', trim: '#dbe4ec', inner: '#b7c3d1', win: '#cdeeff', saeule: '#d5dfe9', dachF: '#7389a1', first: '#dfe8f0', tuch: '#2c66ac', turmF: '#93a3b5', ring: '#dbe4ec', schlot: '#7f8da0', boden: '#a9b6c6', boden2: '#7c8ca2' },
  { name: 'Marmor', dach: 'Königsblau', wall: 'stein', deck: 0.64, face: '#f8f6f2', base: '#ddd8ce', trim: '#e0ba5e', inner: '#e0d9ca', win: '#ffe6a6', saeule: '#fbf8f2', dachF: '#33559f', first: '#e6bd52', tuch: '#33559f', turmF: '#f4f1eb', ring: '#e6bd52', boden: '#dbd3c3', schlot: '#e6e1d8', boden2: '#65728f' },
  { name: 'Gold', dach: 'Goldblech', wall: 'stein', deck: 0.74, face: '#e9be52', base: '#f0e7d4', trim: '#fbf3e0', inner: '#ecd7a0', win: '#fff0b8', saeule: '#fbf3e0', dachF: '#e2a72e', first: '#fff0b4', tuch: '#a02c38', turmF: '#f4ecda', ring: '#f0c24a', boden: '#e8d8ab', schlot: '#efe6d2', boden2: '#b98a34' },
  { name: 'Seelenstein', dach: 'Seelenstein', wall: 'stein', deck: 0.68, face: '#6a54ae', base: '#33285e', trim: '#efc95e', inner: '#a694d2', win: '#e6c8ff', saeule: '#a08ae6', dachF: '#4a3a8c', first: '#efc95e', tuch: '#8a56e0', turmF: '#5f4aa2', ring: '#efc95e', boden: '#ab98d8', schlot: '#4a3a86', boden2: '#6a56a9' }
];
// Wandfarben (hs[8]) und Dachfarben (hs[6]); Stelle 0: natürlich, also die Farbe des Baustoffs. Stellen 1–5 der Dachfarben wie seit 16.57
const ZF_WAND = [['', 'Natur'], ['#f4f0e6', 'Schneeweiß'], ['#ead6a0', 'Sandgelb'], ['#edbd3c', 'Sonnengelb'], ['#e08a42', 'Orange'], ['#b8553c', 'Ziegelrot'], ['#a8323c', 'Rubinrot'], ['#e294ac', 'Rosa'],
  ['#8d66c4', 'Violett'], ['#3f68bc', 'Königsblau'], ['#7fb8e0', 'Himmelblau'], ['#3fa8a0', 'Türkis'], ['#86a656', 'Moosgrün'], ['#3d7250', 'Tannengrün'], ['#8f959f', 'Steingrau'], ['#3a3a48', 'Nachtschwarz']];
const ZF_DACH = [['', 'Natur'], ['#3e5470', 'Schieferblau'], ['#56683a', 'Moosgrün'], ['#8a6434', 'Schindelbraun'], ['#4c4452', 'Schiefergrau'], ['#2f5f5a', 'Grünspan'], ['#8c3c2a', 'Ziegelrot'], ['#b02f3a', 'Rubinrot'],
  ['#d07a2e', 'Orange'], ['#dcae3c', 'Sonnengelb'], ['#2f58b0', 'Königsblau'], ['#5a9ad0', 'Himmelblau'], ['#7048b4', 'Violett'], ['#cc6c92', 'Rosa'], ['#2b2a36', 'Nachtschwarz'], ['#e2e6ec', 'Schneeweiß']];
const zfMax = ZF_STOFF.length - 1;
// Baustoff einer Stufe der Mainbase: 1 und 2 Holz, 3 und 4 Bretter … 19 und 20 Seelenstein
const zfStoffAb = (stufe) => Math.max(1, Math.min(zfMax, Math.ceil((stufe | 0) / 2)));
// Baustoff eines Hauses: der gewählte, höchstens der seiner Stufe
const zfStoffNr = (hs, stufe) => { const st = zfStoffAb(stufe); return hs && hs[4] > 0 ? Math.min(hs[4], st) : st; };
const zfDachF = (hs, stufe) => (hs[6] > 0 && ZF_DACH[hs[6]] ? ZF_DACH[hs[6]][0] : ZF_STOFF[zfStoffNr(hs, stufe)].dachF);
// Angaben fürs Haus (look) aus dem Spielstand
function zfLook(hs, stufe) {
  const n = zfStoffNr(hs, stufe);
  const eigen = hs[6] > 0 && !!ZF_DACH[hs[6]];
  return { stoff: n, wall: ZF_STOFF[n].wall, wandF: ZF_WAND[hs[8]] ? hs[8] : 0, dachC: eigen ? ZF_DACH[hs[6]][0] : '' };
}
// Kennung für Bilder im Vorrat
const zfSig = (L) => (L && L.stoff ? `:s${L.stoff}.${L.wandF || 0}.${L.dachC || ''}` : '');
// Farben eines Baustoffs mit der gewählten Wandfarbe, gemeinsam für 3D und 2D
function zfFarben(L) {
  const S = ZF_STOFF[L.stoff];
  const w = ZF_WAND[L.wandF] && ZF_WAND[L.wandF][0];
  const C = Object.assign({ nr: L.stoff }, S);
  if (w) {
    C.face = mixColor(S.face, w, S.deck);
    C.turmF = S.turmStein ? mixColor(S.turmF, w, 0.5) : darker(mixColor(S.turmF, w, S.deck), 0.04);
  }
  if (L.dachC) {
    C.tuch = darker(L.dachC, 0.08);
    // First und Ortgang gehen mit, außer sie sind gestrichen (Bretter) oder aus Metall
    if ([1, 3, 4, 5].includes(L.stoff)) C.first = darker(L.dachC, L.stoff === 1 ? 0.16 : 0.38);
  }
  return C;
}

// Knöpfe zum Streichen für Karte und Baukasten: i = 8 Wände, 6 Dach; attr: data-Wort der Knöpfe. „Natur“ zeigt die Farbe des Baustoffs
function zfFarbKnoepfe(hs, stufe, i, attr) {
  if (!zfFarbKnoepfe.css) {
    zfFarbKnoepfe.css = document.createElement('style');
    zfFarbKnoepfe.css.textContent = `.zf-f{position:relative;padding:0!important;border-radius:8px;border:2px solid rgba(0,0,0,.55)}.zf-f.an{border-color:#fff2c0;box-shadow:0 0 0 2px #ffd76a}
.zf-f.nat span{position:absolute;left:1px;right:1px;bottom:1px;border-radius:5px;background:rgba(14,12,8,.66);color:#fff6d8;font-size:9px;font-weight:700;line-height:12px;text-align:center}`;
    document.head.appendChild(zfFarbKnoepfe.css);
  }
  const S = ZF_STOFF[zfStoffNr(hs, stufe)];
  const was = i === 8 ? 'Wände' : 'Dach';
  return (i === 8 ? ZF_WAND : ZF_DACH).map(([c, name], n) => {
    const f = c || (i === 8 ? S.face : S.dachF);
    return `<button type="button" class="zf-f${n ? '' : ' nat'}${hs[i] === n ? ' an' : ''}" style="background:linear-gradient(180deg,${lighter(f, 0.22)},${f} 55%,${darker(f, 0.25)})" ${attr}="ha:${i},${n}" title="${name}" aria-label="${was}: ${name}">${n ? '' : '<span>Natur</span>'}</button>`;
  }).join('');
}
// Baustoffe zur Wahl: [Stelle, Name]; der neueste wächst mit jeder Stufe mit
const zfWahl = (stufe) => [[0, 'Neuester']].concat(ZF_STOFF.slice(1, zfStoffAb(stufe) + 1).map((S, k) => [k + 1, S.name]));

// === 3D ====================================================================================================================
const ZF_3 = new Map();
function zfStoff3(L) {
  const key = zfSig(L);
  let C = ZF_3.get(key);
  if (C) return C;
  C = zfFarben(L);
  const n = L.stoff;
  // Muster: Wand, Sockel, Dach (null: Ziegel), Türme, Dach der Türme
  const M = [null,
    [BAU3_BALKEN, BAU3_QUADER, BAU3_STROH, BAU3_BRETTER], [BAU3_BRETTER, BAU3_QUADER, 0, BAU3_BRETTER], [0, BAU3_QUADER, 0, BAU3_RUND], [BAU3_QUADER, BAU3_QUADER, 0, BAU3_RUND], [BAU3_ZIEGEL, BAU3_QUADER, BAU3_BLECH, BAU3_RUNDZIEGEL],
    [BAU3_EISEN, BAU3_EISEN, BAU3_ROSTBLECH, BAU3_RUNDEISEN], [BAU3_STAHL, BAU3_STAHL, BAU3_BLECH, BAU3_RUNDSTAHL], [BAU3_MARMOR, BAU3_MARMOR, 0, BAU3_RUNDMARMOR], [BAU3_STAHL, BAU3_MARMOR, BAU3_BLECH, BAU3_RUNDMARMOR], [BAU3_SEELE, BAU3_SEELE, BAU3_SEELE, BAU3_RUNDSEELE]
  ][n];
  Object.assign(C, { art: M[0], artU: M[1], artD: M[2], artT: M[3], artF: [0, BAU3_BRETTER, BAU3_BRETTER, BAU3_QUADER, BAU3_QUADER, BAU3_QUADER, BAU3_EISEN, BAU3_STAHL, BAU3_MARMOR, BAU3_STAHL, BAU3_SEELE][n], seiten: zfSeiten3, unterDach: zfUnterDach, zier: ZF_ZIER3[n], ecken: ZF_ECKEN3[n], fenster: ZF_FENSTER3[n], dachZier: zfDachZier3, fh: [0, 0.36, 0.44, 0.45, 0.46, 0.5, 0.4, 0.56, 0.6, 0.6, 0.58][n], dick: n === 1 ? 0.22 : 0 });
  if (ZF_3.size > 60) ZF_3.clear();
  ZF_3.set(key, C);
  return C;
}
const zfR = (v) => +v.toFixed(3);
// Felder einer Wand zwischen x0 und x1: gleich breit wie die Abstände der Fenster in house3Open. kanten: Grenzen, mitten: Fenster
function zfFelder(x0, x1) {
  const a = x0 - 0.08;
  const c = x1 + 0.08;
  const n = Math.max(1, Math.round((c - a) / 1.1));
  const b = (c - a) / n;
  return { n, b, kanten: Array.from({ length: n + 1 }, (_, k) => a + b * k), mitten: Array.from({ length: n }, (_, k) => a + b * (k + 0.5)) };
}
// Balken in der Wandebene von (xa, ya) nach (xb, yb), Breite br, Tiefe t
function zfSchraeg3(b, M, xa, ya, xb, yb, z, br, t, farbe, o) {
  const l = Math.hypot(xb - xa, yb - ya);
  b.add(tinyBox(br, zfR(l), t), farbe, Object.assign({ parent: M, p: [(xa + xb) / 2, (ya + yb) / 2, z], r: [0, 0, -Math.atan2(xb - xa, yb - ya)] }, o));
}
const zfHolz = (o) => bauArt3(BAU3_HOLZ, o);

// --- Wandschmuck der Vorderseite: x0 … x1, Höhe 0,3 … 0,3 + wh, Fläche bei z -----------------------------------------------
const ZF_ZIER3 = [null,
  // Holz: runde Stämme übereinander
  (b, M, C, x0, x1, z, wh) => {
    const n = Math.max(4, Math.round(wh / 0.245));
    const h = wh / n;
    for (let k = 0; k < n; k++) b.add(cyl3(zfR(h * 0.56), zfR(h * 0.56), zfR(x1 - x0 + 0.14), 9), k & 1 ? darker(C.face, 0.1) : C.face, bauArt3(BAU3_BALKEN, { parent: M, p: [(x0 + x1) / 2, 0.3 + h * (k + 0.5), z - h * 0.24], r: [0, 0, Math.PI / 2] }));
  },
  // Bretter: helle Leisten oben und unten, in jedem Feld eine schräge Strebe unter dem Fenster
  (b, M, C, x0, x1, z, wh) => {
    const F = zfFelder(x0, x1);
    const yF = 0.3 + (wh + 0.3) * 0.58 - 0.34;
    b.add(tinyBox(zfR(x1 - x0 + 0.1), 0.1, 0.06), C.trim, { parent: M, p: [(x0 + x1) / 2, 0.35, z + 0.01] });
    b.add(tinyBox(zfR(x1 - x0 + 0.1), 0.1, 0.06), C.trim, { parent: M, p: [(x0 + x1) / 2, 0.3 + wh - 0.03, z + 0.01] });
    for (const x of F.kanten) b.add(tinyBox(0.1, zfR(wh), 0.06), C.trim, { parent: M, p: [Math.max(x0 + 0.02, Math.min(x1 - 0.02, x)), 0.3 + wh / 2, z + 0.012] });
    F.mitten.forEach((x, k) => zfSchraeg3(b, M, x + (k & 1 ? -1 : 1) * (F.b / 2 - 0.1), 0.42, x - (k & 1 ? -1 : 1) * (F.b / 2 - 0.1), yF, z + 0.004, 0.075, 0.045, darker(C.trim, 0.05)));
  },
  // Fachwerk: Ständer an den Feldgrenzen, Riegel, Andreaskreuze unter den Fenstern
  (b, M, C, x0, x1, z, wh) => {
    const F = zfFelder(x0, x1);
    const yF = 0.3 + (wh + 0.3) * 0.58 - 0.3;
    const o = (p) => zfHolz({ parent: M, p });
    for (const x of F.kanten) b.add(wbox(0.14, zfR(wh + 0.05), 0.13, 0.03), C.trim, o([Math.max(x0 + 0.02, Math.min(x1 - 0.02, x)), 0.3 + wh / 2, z]));
    for (const y of [0.35, yF, 0.3 + wh - 0.04]) b.add(tinyBox(zfR(x1 - x0 + 0.1), 0.1, 0.12), C.trim, { parent: M, p: [(x0 + x1) / 2, y, z] });
    for (const x of F.mitten) for (const s of [-1, 1]) zfSchraeg3(b, M, x - s * (F.b / 2 - 0.05), 0.38, x + s * (F.b / 2 - 0.05), yF, z + (s > 0 ? 0.004 : 0), 0.085, 0.1, C.trim);
  },
  // Stein: heller Eckverband, Gesims oben, Sohlbank über dem Sockel
  (b, M, C, x0, x1, z, wh) => {
    zfEckverband3(b, M, C.trim, x0, x1, z, wh, 4);
    b.add(wbox(zfR(x1 - x0 + 0.14), 0.1, 0.16, 0.03), C.trim, { parent: M, p: [(x0 + x1) / 2, 0.3 + wh - 0.05, z + 0.02] });
    b.add(wbox(zfR(x1 - x0 + 0.14), 0.07, 0.14, 0.02), darker(C.trim, 0.12), { parent: M, p: [(x0 + x1) / 2, 0.33, z + 0.02] });
  },
  // Backstein: Eckverband und Bänder aus Sandstein, Zahnfries unter der Traufe
  (b, M, C, x0, x1, z, wh) => {
    const l = zfR(x1 - x0 + 0.12);
    const mx = (x0 + x1) / 2;
    zfEckverband3(b, M, C.trim, x0, x1, z, wh, 5);
    b.add(tinyBox(l, 0.07, 0.1), C.trim, { parent: M, p: [mx, 0.3 + (wh + 0.3) * 0.58 - 0.4, z + 0.01] });
    b.add(wbox(l, 0.08, 0.18, 0.02), C.trim, { parent: M, p: [mx, 0.3 + wh - 0.03, z + 0.03] });
    const n = Math.max(3, Math.round((x1 - x0) / 0.2));
    for (let k = 0; k < n; k++) b.add(tinyBox(0.09, 0.08, 0.09), darker(C.trim, 0.1), { parent: M, p: [x0 + ((x1 - x0) * (k + 0.5)) / n, 0.3 + wh - 0.11, z + 0.03] });
  },
  // Eisen: Rippen an den Feldgrenzen, Bänder mit dicken Nieten
  (b, M, C, x0, x1, z, wh, seite) => {
    const F = zfFelder(x0, x1);
    const mx = (x0 + x1) / 2;
    const l = zfR(x1 - x0 + 0.12);
    for (const y of [0.37, 0.3 + wh - 0.06]) {
      b.add(tinyBox(l, 0.14, 0.08), C.trim, { parent: M, p: [mx, y, z + 0.01], shine: 0.35 });
      const n = seite ? 0 : Math.max(3, Math.round((x1 - x0) / 0.26));
      for (let k = 0; k < n; k++) b.add(sphere3(0.027, 6, 4), '#a9acb4', { parent: M, p: [x0 + ((x1 - x0) * (k + 0.5)) / n, y, z + 0.052], mat: 'detail' });
    }
    for (const x of F.kanten) {
      const px = Math.max(x0 + 0.04, Math.min(x1 - 0.04, x));
      b.add(wbox(0.15, zfR(wh), 0.12, 0.02), C.trim, { parent: M, p: [px, 0.3 + wh / 2, z + 0.02], shine: 0.35 });
      if (!seite) for (let k = 1; k < 4; k++) b.add(sphere3(0.03, 6, 4), '#a9acb4', { parent: M, p: [px, 0.3 + (wh * k) / 4, z + 0.082], mat: 'detail' });
    }
  },
  // Stahl: schlanke, blanke Rippen, oben ein blaues Emailleband
  (b, M, C, x0, x1, z, wh) => {
    const F = zfFelder(x0, x1);
    const mx = (x0 + x1) / 2;
    const l = zfR(x1 - x0 + 0.12);
    b.add(tinyBox(l, 0.09, 0.1), C.trim, { parent: M, p: [mx, 0.36, z + 0.01], shine: 0.9 });
    b.add(tinyBox(l, 0.17, 0.09), C.tuch, { parent: M, p: [mx, 0.3 + wh - 0.1, z + 0.01], shine: 0.6 });
    for (const y of [0.3 + wh - 0.2, 0.3 + wh]) b.add(tinyBox(l, 0.035, 0.12), C.trim, { parent: M, p: [mx, y, z + 0.015], shine: 0.9 });
    for (const x of F.kanten) for (const s of F.n > 1 || F.b > 0.9 ? [-1, 1] : [0]) b.add(tinyBox(0.055, zfR(wh), 0.13), C.trim, { parent: M, p: [Math.max(x0 + 0.08, Math.min(x1 - 0.08, x)) + s * 0.055, 0.3 + wh / 2, z + 0.02], shine: 0.9 });
  },
  (b, M, C, x0, x1, z, wh) => zfSaeulen3(b, M, C, x0, x1, z, wh, false),
  (b, M, C, x0, x1, z, wh) => zfSaeulen3(b, M, C, x0, x1, z, wh, true),
  // Seelenstein: Pfeiler mit goldenen Köpfen, am Fuß wachsen Kristalle (an den Seiten nur bei jedem zweiten)
  (b, M, C, x0, x1, z, wh, seite) => {
    const F = zfFelder(x0, x1);
    const mx = (x0 + x1) / 2;
    const l = zfR(x1 - x0 + 0.12);
    b.add(wbox(l, 0.12, 0.17, 0.03), C.base, { parent: M, p: [mx, 0.3 + wh - 0.03, z + 0.03] });
    b.add(tinyBox(l, 0.035, 0.18), C.trim, { parent: M, p: [mx, 0.3 + wh - 0.11, z + 0.03], shine: 1 });
    F.kanten.forEach((x, k) => {
      const px = Math.max(x0 + 0.06, Math.min(x1 - 0.06, x));
      b.add(wbox(0.15, zfR(wh - 0.1), 0.13, 0.03), C.saeule, { parent: M, p: [px, 0.3 + wh / 2, z + 0.02], shade: 0.2 });
      b.add(tinyBox(0.23, 0.08, 0.19), C.trim, { parent: M, p: [px, 0.3 + wh - 0.17, z + 0.02], shine: 1 });
      b.add(tinyBox(0.23, 0.1, 0.19), C.trim, { parent: M, p: [px, 0.36, z + 0.02], shine: 1 });
      if (!seite || k % 2) zfKristalle3(b, M, px, 0.05, z + 0.24, 0.34, Math.round(px * 10));
    });
  }
];
// abwechselnd breite und schmale Ecksteine an beiden Enden der Wand
function zfEckverband3(b, M, farbe, x0, x1, z, wh, n) {
  for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
    const br = k & 1 ? 0.19 : 0.29;
    b.add(tinyBox(br, zfR(wh / n - 0.025), 0.08), k & 1 ? darker(farbe, 0.09) : farbe, { parent: M, p: [(s < 0 ? x0 - 0.04 : x1 + 0.04) - s * br / 2, 0.3 + (wh * (k + 0.5)) / n, z + 0.005] });
  }
}
// Marmor und Gold: Halbsäulen mit goldenen Kapitellen, schweres Gesims; gold: Rauten in den Feldern
function zfSaeulen3(b, M, C, x0, x1, z, wh, gold) {
  const F = zfFelder(x0, x1);
  const mx = (x0 + x1) / 2;
  const l = zfR(x1 - x0 + 0.14);
  const G = ZW.gold;
  b.add(wbox(l, 0.13, 0.2, 0.03), C.saeule, { parent: M, p: [mx, 0.3 + wh - 0.03, z + 0.04] });
  b.add(tinyBox(l, 0.035, 0.2), G, { parent: M, p: [mx, 0.3 + wh - 0.115, z + 0.04], shine: 1 });
  b.add(tinyBox(l, 0.06, 0.13), C.saeule, { parent: M, p: [mx, 0.33, z + 0.02] });
  for (const x of F.kanten) {
    const px = Math.max(x0 + 0.05, Math.min(x1 - 0.05, x));
    b.add(cyl3(0.075, 0.09, zfR(wh - 0.24), 12), C.saeule, { parent: M, p: [px, 0.3 + wh / 2 - 0.02, z + 0.06], shade: 0.12 });
    b.add(tinyBox(0.25, 0.1, 0.22), C.saeule, { parent: M, p: [px, 0.36, z + 0.05] });
    b.add(cyl3(0.12, 0.08, 0.1, 10), G, { parent: M, p: [px, 0.3 + wh - 0.18, z + 0.06], shine: 1 });
  }
  if (!gold) return;
  // Rauten mitten im Feld unter den Blumenkästen
  const y = (0.36 + 0.3 + (wh + 0.3) * 0.58 - 0.5) / 2;
  for (const x of F.mitten) {
    b.add(tinyBox(0.2, 0.2, 0.03), '#fff2bc', { parent: M, p: [x, y, z + 0.012], r: [0, 0, Math.PI / 4], shine: 1 });
    b.add(tinyBox(0.11, 0.11, 0.05), C.tuch, { parent: M, p: [x, y, z + 0.014], r: [0, 0, Math.PI / 4] });
  }
}
// kleine Gruppe leuchtender Kristalle am Boden oder auf dem Dach
function zfKristalle3(b, M, x, y, z, h, saat = 0) {
  if (typeof kristall3 !== 'function') return;
  const pal = kristallPal3('#b48cff', '#6a3ad0');
  for (const [dx, dz, k, nx, nz] of [[0, 0, 1, 0.08, 0], [0.09, 0.03, 0.62, -0.4, 0.2], [-0.09, 0.02, 0.7, 0.42, 0.1]]) {
    const Q = M.clone().multiply(new THREE.Matrix4().makeTranslation(x + dx * h * 3, y, z + dz * h * 3)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(nz, saat * 0.7, nx)));
    kristall3(b, Q, zfR(h * 0.2 * (0.7 + 0.3 * k)), zfR(h * k), pal, { lod: 1, tip: 1.5 });
  }
}

// Rückseite und Seiten bekommen denselben Wandschmuck wie vorn, dazu Fenster (nicht bei Grafik „Niedrig“; die Hütte aus Stämmen
// braucht ihn immer, sonst wären ihre Ecken leer). An Ecken mit Türmen bleibt das Fenster weg
// Unter der Traufe fällt das Dach nach außen: So viel tiefer liegt es weit (Kacheln) vor der Stelle, an der es auf Wandhöhe ist. Kleine
// Häuser haben steile Dächer; ohne das stießen Gesimse und Eckpfosten hindurch (seit 16.64)
const zfUnterDach = (L, W, D, weit) => {
  const span = L.roof === 'giebel' ? W : D;
  return L.roof === 'giebel' || L.roof === 'sattel' ? weit * Math.min(1.25, 0.45 + span * 0.24) / ((span - 0.7) / 2) : 0;
};
function zfSeiten3(b, M, C, W, D, wh, L) {
  const stufe = L.stufe;
  const fein = opts.graphics !== 'niedrig';
  if (!fein && C.nr !== 1) return;
  for (const [dreh, br, t] of [[Math.PI, W, D], [Math.PI / 2, D, W], [-Math.PI / 2, D, W]]) {
    // die Traufe: beim Giebel nach vorn die beiden Seiten, beim Satteldach die Rückwand
    const ab = (L.roof === 'giebel') === (dreh !== Math.PI) ? zfUnterDach(L, W, D, 0.28) : 0;
    const Q = M.clone().multiply(placeAt(0, 0, dreh));
    const x0 = -br / 2 + 0.33;
    const x1 = br / 2 - 0.33;
    const z = t / 2 - 0.25;
    C.zier(b, Q, C, x0, x1, z, zfR(wh - 0.3 - ab), true);
    const F = zfFelder(x0, x1).mitten;
    if (fein) F.forEach((x, k) => { if (zwGrad(stufe) < 6 || (k > 0 && k < F.length - 1)) C.fenster(b, Q, C, x, 0.3 + wh * 0.58, z + 0.03, 0.5); });
  }
}

// --- Ecken des Hauses (b bleibt stehen, S verschwindet mit der Vorderwand) -------------------------------------------------
const zfVierEcken = (W, D, fn, ein = 0.25) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) fn(sx, sz, sx * (W / 2 - ein), sz * (D / 2 - ein)); };
const ZF_ECKEN3 = [null,
  // Holz: Seitenwände aus Stämmen, an den Ecken über Kreuz mit hellen Schnittflächen
  (b, S, M, C, W, D, wh) => {
    const n = Math.max(4, Math.round((wh - 0.3) / 0.245));
    const h = (wh - 0.3) / n;
    const r = zfR(h * 0.56);
    zfVierEcken(W, D, (sx, sz, x, z) => {
      const Q = sz > 0 ? S : b;
      for (let k = 0; k < n; k++) {
        const y = 0.3 + h * (k + 0.5);
        const f = k & 1 ? darker(C.face, 0.1) : C.face;
        // Stamm der Vorder- bzw. Rückwand, der seitlich übersteht
        Q.add(cyl3(r, r, 0.42, 9), f, bauArt3(BAU3_BALKEN, { parent: M, p: [x - sx * 0.02, y, z - sz * h * 0.24], r: [0, 0, Math.PI / 2] }));
        Q.add(cyl3(zfR(r * 0.8), zfR(r * 0.8), 0.02, 9), '#e8c896', { parent: M, p: [x + sx * 0.19, y, z - sz * h * 0.24], r: [0, 0, Math.PI / 2], mat: 'detail' });
        // Stamm der Seitenwand, der nach vorn übersteht
        const y2 = y + h * 0.5 > wh ? y : y + h * 0.5;
        if (k === n - 1) continue;
        Q.add(cyl3(r, r, 0.42, 9), darker(f, 0.04), bauArt3(BAU3_BALKEN, { parent: M, p: [x - sx * h * 0.24, y2, z - sz * 0.02], r: [Math.PI / 2, 0, 0] }));
        Q.add(cyl3(zfR(r * 0.8), zfR(r * 0.8), 0.02, 9), '#e8c896', { parent: M, p: [x - sx * h * 0.24, y2, z + sz * 0.19], r: [Math.PI / 2, 0, 0], mat: 'detail' });
      }
    });
  },
  (b, S, M, C, W, D, wh) => zfVierEcken(W, D, (sx, sz, x, z) => (sz > 0 ? S : b).add(wbox(0.2, zfR(wh), 0.2, 0.03), C.trim, { parent: M, p: [x, wh / 2, z] })),
  (b, S, M, C, W, D, wh) => zfVierEcken(W, D, (sx, sz, x, z) => (sz > 0 ? S : b).add(wbox(0.2, zfR(wh), 0.2, 0.03), C.trim, zfHolz({ parent: M, p: [x, wh / 2, z] }))),
  (b, S, M, C, W, D, wh) => zfQuaderEcken3(b, S, M, C, W, D, wh, 6),
  (b, S, M, C, W, D, wh) => zfQuaderEcken3(b, S, M, C, W, D, wh, 7),
  // Eisen: schwere Pfosten mit Fuß- und Kopfplatte
  (b, S, M, C, W, D, wh) => zfVierEcken(W, D, (sx, sz, x, z) => {
    const Q = sz > 0 ? S : b;
    Q.add(wbox(0.3, zfR(wh), 0.3, 0.03), C.trim, bauArt3(BAU3_EISEN, { parent: M, p: [x, wh / 2, z] }));
    for (const y of [0.34, wh - 0.06]) Q.add(wbox(0.4, 0.12, 0.4, 0.03), darker(C.trim, 0.12), { parent: M, p: [x, y, z], shine: 0.35 });
  }),
  // Stahl: achteckige blanke Säulen
  (b, S, M, C, W, D, wh) => zfVierEcken(W, D, (sx, sz, x, z) => {
    const Q = sz > 0 ? S : b;
    Q.add(cyl3(0.17, 0.19, zfR(wh), 8), C.saeule, { parent: M, p: [x, wh / 2, z], r: [0, Math.PI / 8, 0], shine: 0.9 });
    for (const y of [0.36, wh * 0.55, wh - 0.08]) Q.add(cyl3(0.22, 0.22, 0.08, 8), C.tuch, { parent: M, p: [x, y, z], r: [0, Math.PI / 8, 0], shine: 0.6 });
  }),
  (b, S, M, C, W, D, wh) => zfRundEcken3(b, S, M, C, W, D, wh),
  (b, S, M, C, W, D, wh) => zfRundEcken3(b, S, M, C, W, D, wh),
  (b, S, M, C, W, D, wh) => zfVierEcken(W, D, (sx, sz, x, z) => {
    const Q = sz > 0 ? S : b;
    Q.add(wbox(0.26, zfR(wh), 0.26, 0.04), C.saeule, { parent: M, p: [x, wh / 2, z], shade: 0.2 });
    for (const y of [0.38, wh - 0.08]) Q.add(wbox(0.34, 0.1, 0.34, 0.03), C.trim, { parent: M, p: [x, y, z], shine: 1 });
  })
];
function zfQuaderEcken3(b, S, M, C, W, D, wh, n) {
  zfVierEcken(W, D, (sx, sz, x, z) => {
    for (let k = 0; k < n; k++) {
      const g = k & 1 ? 0.2 : 0.3;
      const h = (wh - 0.3) / n;
      // breite und schmale Steine im Wechsel, außen bündig
      (sz > 0 ? S : b).add(tinyBox(g, zfR(h - 0.02), zfR(0.5 - g)), k & 1 ? darker(C.trim, 0.09) : C.trim, { parent: M, p: [x + sx * (0.03 - g / 2 + 0.03), 0.3 + h * (k + 0.5), z + sz * (0.06 - (0.5 - g) / 2)] });
    }
  });
}
function zfRundEcken3(b, S, M, C, W, D, wh) {
  zfVierEcken(W, D, (sx, sz, x, z) => {
    const Q = sz > 0 ? S : b;
    Q.add(cyl3(0.14, 0.16, zfR(wh - 0.2), 12), C.saeule, { parent: M, p: [x, wh / 2, z], shade: 0.12 });
    Q.add(wbox(0.4, 0.14, 0.4, 0.03), C.saeule, { parent: M, p: [x, 0.35, z] });
    Q.add(cyl3(0.22, 0.14, 0.14, 12), ZW.gold, { parent: M, p: [x, wh - 0.12, z], shine: 1 });
    Q.add(wbox(0.42, 0.08, 0.42, 0.02), C.saeule, { parent: M, p: [x, wh - 0.02, z] });
  });
}

// --- Fenster (Mitte x, y, Fläche z) ----------------------------------------------------------------------------------------
// o: w, h, form 'eck' | 'bogen' | 'spitz', rahmen, dick (Rahmenbreite), kreuz (Sprossenfarbe), gitter, laden, bank, shine
function zfFenster3(b, M, C, x, y, z, o) {
  const { w, h } = o;
  const r = o.dick || 0.05;
  const A = (g, c, p, q) => b.add(g, c, Object.assign({ parent: M, p }, q));
  const glanz = o.shine ? { shine: o.shine } : null;
  const oben = y + h / 2;
  // Rahmen, dahinter die leuchtende Scheibe; beim Bogen sitzt oben eine halb verdeckte Scheibe, beim Spitzbogen eine Raute
  A(tinyBox(zfR(w + r * 2), zfR(h + r * 2), 0.07), o.rahmen, [x, y, z], glanz);
  if (o.form === 'bogen') {
    A(cyl3(zfR(w / 2 + r), zfR(w / 2 + r), 0.07, 12), o.rahmen, [x, oben, z], Object.assign({ r: [Math.PI / 2, 0, 0] }, glanz));
    A(cyl3(zfR(w / 2), zfR(w / 2), 0.09, 12), C.win, [x, oben, z], { r: [Math.PI / 2, 0, 0], mat: 'glowWin' });
  } else if (o.form === 'spitz') {
    const q = (w / 2 + r) * Math.SQRT2;
    A(tinyBox(zfR(q), zfR(q), 0.07), o.rahmen, [x, oben + r * 0.2, z], Object.assign({ r: [0, 0, Math.PI / 4] }, glanz));
    A(tinyBox(zfR((w / 2) * Math.SQRT2), zfR((w / 2) * Math.SQRT2), 0.09), C.win, [x, oben, z], { r: [0, 0, Math.PI / 4], mat: 'glowWin' });
  }
  A(tinyBox(zfR(w), zfR(h), 0.09), C.win, [x, y, z], { mat: 'glowWin' });
  if (o.kreuz) {
    const hoch = h + (o.form ? w * 0.5 : 0);
    A(tinyBox(0.03, zfR(hoch), 0.11), o.kreuz, [x, y + (hoch - h) / 2, z]);
    A(tinyBox(zfR(w), 0.03, 0.11), o.kreuz, [x, y + h * 0.08, z]);
  }
  if (o.gitter) {
    for (const k of [-1, 0, 1]) A(cyl3(0.016, 0.016, zfR(h + 0.04), 5), o.gitter, [x + (k * w) / 3.4, y, z + 0.06]);
    for (const k of [-0.25, 0.25]) A(tinyBox(zfR(w + 0.04), 0.03, 0.02), o.gitter, [x, y + k * h, z + 0.06]);
  }
  if (o.bank) A(tinyBox(zfR(w + r * 2 + 0.1), 0.06, 0.15), o.bank, [x, y - h / 2 - r - 0.02, z + 0.03], glanz);
  if (o.laden) for (const s of [-1, 1]) {
    const lw = Math.min(0.2, w * 0.52);
    const lx = x + s * (w / 2 + r + lw / 2);
    A(tinyBox(zfR(lw), zfR(h + 0.06), 0.045), o.laden, [lx, y, z + 0.015]);
    for (const k of [-0.3, 0, 0.3]) A(tinyBox(zfR(lw * 0.74), 0.028, 0.03), darker(o.laden, 0.28), [lx, y + k * h, z + 0.03], { mat: 'detail' });
  }
}
const zfBr = (ww, max) => Math.min(ww, max);
const ZF_FENSTER3 = [null,
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y, z + 0.055, { w: zfBr(ww, 0.38), h: 0.34, rahmen: C.trim, kreuz: C.trim, laden: C.tuch, bank: C.trim }),
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y, z, { w: zfBr(ww, 0.4), h: 0.42, rahmen: C.trim, kreuz: C.trim, laden: C.tuch, bank: C.trim }),
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y, z, { w: zfBr(ww, 0.44), h: 0.42, rahmen: C.trim, kreuz: '#8a6a44', bank: C.trim }),
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y - 0.03, z, { w: zfBr(ww, 0.34), h: 0.38, form: 'bogen', rahmen: C.trim, dick: 0.07, kreuz: '#5a4a3a', laden: C.tuch, bank: C.trim }),
  (b, M, C, x, y, z, ww) => {
    zfFenster3(b, M, C, x, y - 0.03, z, { w: zfBr(ww, 0.4), h: 0.42, form: 'bogen', rahmen: C.trim, dick: 0.055, kreuz: '#f8f0dc', bank: C.trim });
    b.add(tinyBox(0.1, 0.15, 0.1), C.trim, { parent: M, p: [x, y + 0.42, z + 0.01] });
  },
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y, z, { w: zfBr(ww, 0.4), h: 0.36, rahmen: C.trim, dick: 0.07, gitter: '#26272c', bank: C.trim, shine: 0.35 }),
  (b, M, C, x, y, z, ww) => { for (const s of [-1, 1]) zfFenster3(b, M, C, x + s * 0.14, y, z, { w: zfBr(ww, 0.42) * 0.42, h: 0.54, rahmen: C.trim, dick: 0.04, shine: 0.9 }); },
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y - 0.06, z, { w: zfBr(ww, 0.36), h: 0.5, form: 'bogen', rahmen: C.trim, kreuz: C.trim, bank: C.saeule, shine: 1 }),
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y - 0.04, z, { w: zfBr(ww, 0.38), h: 0.46, form: 'bogen', rahmen: C.trim, dick: 0.06, kreuz: '#c98f2a', bank: C.saeule }),
  (b, M, C, x, y, z, ww) => zfFenster3(b, M, C, x, y - 0.05, z, { w: zfBr(ww, 0.34), h: 0.5, form: 'spitz', rahmen: C.trim, kreuz: C.trim, bank: C.trim, shine: 1 })
];

// --- Dachrand (aufgerufen aus house3Roof, gleiche Lage) --------------------------------------------------------------------
function zfDachZier3(b, M, L, C, color, form, cx, cz, W, D, ry) {
  if (form === 'flach') return;
  if (form === 'pagode' || form === 'walm') {
    // Leisten auf den vier Graten und an der Traufe (Maße wie in house3Roof, Verlauf wie in roofGeo)
    const pg = form === 'pagode';
    const [w, d, h, l] = pg ? [W + 0.9, D + 0.8, 1.35, 0.42] : [W + 0.7, D + 0.7, 1.15, 0.02];
    const p = [cx, ry + (L.stufe ? Math.max(0, (Math.max(W, D) - 6) * 0.022) : 0) - (pg ? 0.06 : 0.05), cz];
    const stroh = C.nr === 1;
    const c = stroh ? darker(color, 0.1) : C.first;
    const r = stroh ? 0.12 : 0.06;
    const o = Object.assign({ parent: M, p }, C.nr >= 7 ? { shine: 0.9 } : null);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const G = [0, 0.14, 0.32, 0.54, 0.76, 0.95].map((t) => [zfR((sx * w * (1 - t)) / 2), zfR(h * Math.pow(t, 1.55) + l * Math.pow(1 - t, 2.4) + 0.015), zfR((sz * d * (1 - t)) / 2)]);
      b.add(tube3(G, r, r * 0.85, 10, 6), c, o);
      b.add(sphere3(r * 1.45, 7, 6), c, Object.assign({}, o, { p: [p[0] + G[0][0], p[1] + G[0][1], p[2] + G[0][2]] }));
    }
    const T = [-1, -0.82, -0.55, 0, 0.55, 0.82, 1];
    for (const s of [-1, 1]) {
      b.add(tube3(T.map((q) => [zfR((q * w) / 2), zfR(l * Math.pow(Math.abs(q), 3)), zfR((s * d) / 2)]), r * 0.75, r * 0.75, 12, 5), c, o);
      b.add(tube3(T.map((q) => [zfR((s * w) / 2), zfR(l * Math.pow(Math.abs(q), 3)), zfR((q * d) / 2)]), r * 0.75, r * 0.75, 12, 5), c, o);
    }
    return;
  }
  const front = form === 'giebel';
  const len = front ? D : W;
  const span = front ? W : D;
  const rise = Math.min(1.25, 0.45 + span * 0.24);
  const RM = M.clone().multiply(placeAt(cx, cz, front ? -Math.PI / 2 : 0, 1, ry));
  const a = Math.atan2(rise, (span - 0.7) / 2);
  const half = (span - 0.7) / 2 + 0.42;
  const Ls = half / Math.cos(a);
  const dick = C.dick || 0.11;
  const n = C.nr;
  const fein = opts.graphics !== 'niedrig';
  if (n === 1) {
    // Stroh: dicker First mit Bindungen, gekreuzte Stangen an den Giebeln, Fransen an der Traufe
    const yf = rise + dick + 0.03;
    b.add(cyl3(0.17, 0.17, zfR(len + 0.72), 9), darker(color, 0.1), bauArt3(BAU3_HOLZ, { parent: RM, p: [0, yf, 0], r: [0, 0, Math.PI / 2] }));
    for (let x = -len / 2; x <= len / 2 + 0.01; x += len / Math.max(3, Math.round(len / 0.9))) b.add(cyl3(0.185, 0.185, 0.07, 9), C.trim, { parent: RM, p: [x, yf, 0], r: [0, 0, Math.PI / 2] });
    for (const sx of [-1, 1]) for (const s of [-1, 1]) {
      const l = 1.1;
      b.add(cyl3(0.04, 0.045, l, 6), C.trim, zfHolz({ parent: RM, p: [sx * (len / 2 + 0.33), rise + 0.14 + s * 0.001, 0], r: [s * (Math.PI / 2 - a), 0, 0] }));
    }
    if (fein) for (const sz of [-1, 1]) {
      const m = Math.round((len + 0.5) / 0.19);
      for (let k = 0; k < m; k++) {
        const x = -(len + 0.5) / 2 + ((len + 0.5) * (k + 0.5)) / m;
        b.add(horn3(0.17 + (k % 3) * 0.03, 0.075, 5), k % 2 ? darker(color, 0.14) : lighter(color, 0.06), { parent: RM, p: [x, rise - Math.tan(a) * half + 0.05, sz * (half - 0.03)], r: [Math.PI - sz * 0.35, 0, 0], mat: 'detail' });
      }
    }
    return;
  }
  // Ortgang: Leiste entlang der Giebelkanten, darunter der Giebel in der Art des Baustoffs
  const farbe = C.first;
  const metall = n >= 7 ? { shine: 0.9 } : n === 6 ? { shine: 0.35 } : null;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const zc = sz * half / 2;
      const yc = rise - Math.tan(a) * half / 2;
      b.add(wbox(0.075, zfR(dick + 0.1), zfR(Ls + 0.07), 0.02), farbe, Object.assign({ parent: RM, p: [sx * (len / 2 + 0.31), yc + Math.cos(a) * dick * 0.5, zc + sz * Math.sin(a) * dick * 0.5], r: [sz * a, 0, 0] }, metall));
    }
    const x = sx * ((len - 0.5) / 2 + 0.012);
    const br = span - 0.7;
    if (n <= 3) {
      // Balken im Giebel: Ständer, Kehlbalken, beim Fachwerk zwei Streben
      const holz = n === 2 ? C.trim : C.trim;
      b.add(tinyBox(0.05, zfR(rise * 0.86), 0.1), holz, { parent: RM, p: [x, rise * 0.43, 0] });
      b.add(tinyBox(0.05, 0.09, zfR(br * 0.62)), holz, { parent: RM, p: [x, rise * 0.36, 0] });
      if (n === 3) for (const s of [-1, 1]) {
        const l = rise * 0.62;
        b.add(tinyBox(0.05, zfR(l), 0.085), holz, { parent: RM, p: [x + sx * 0.002, rise * 0.24, s * br * 0.17], r: [s * 0.75, 0, 0] });
      }
    } else {
      // Rosette im Giebel (vorn beim Giebeldach sitzt dort ab Stufe 4 das runde Fenster aus zwGauben3)
      b.add(tinyBox(0.05, 0.08, zfR(br + 0.1)), C.trim, Object.assign({ parent: RM, p: [x, 0.03, 0] }, metall));
    }
  }
  if (n === 10 && fein) for (const x of [-0.36, 0, 0.36]) zfKristalle3(b, RM, x * len, rise + 0.06, 0, 0.42, Math.round(x * 9 + len));
}

// === 2D ====================================================================================================================
// Schaden am Haus (seit 16.60 auch in 2D): Löcher im Dach [Anteil der Breite ab der Mitte, Anteil vom Dachfuß zum First,
// Größe] zwischen Gauben und Obergeschoss, ab Stufe 2 Bretter vor den Fenstern (ZF_BRETT, beim Malen der Fenster),
// zerstört mit Ruß
const ZF_BRETT = { n: 0, k: 0 };
const ZF_LOCH2 = [[0.17, 0.5, 1], [-0.26, 0.43, 1.1], [-0.13, 0.72, 0.95], [0.32, 0.36, 0.9], [-0.03, 0.4, 1.15]];
const ZF_LOCH2G = [[0.31, 0.5, 1.15], [-0.32, 0.4, 1.25], [-0.17, 0.22, 1], [0.16, 0.25, 1.1], [0.3, 0.74, 0.95]];
function zfLoecher2(ctx, h, st, n) {
  const W = h.w * TILE;
  const H = h.h * TILE;
  const L = h.look;
  const wallTop = -Math.min(H * 0.52, 58) - ((L.tall || 1) - 1) * 26 - 6;
  const eave = wallTop + 8;
  const ridge = Math.min(-H - 16, wallTop - 40) + (L.roof === 'flach' ? 22 : 0);
  const g0 = Math.min(1.35, 0.62 + W / 420);
  (st >= 7 ? ZF_LOCH2G : ZF_LOCH2).slice(0, n === 3 ? 5 : n).forEach(([fx, fy, s], k) => {
    const x = fx * W;
    const y = eave + (ridge - eave) * fy;
    const r = 17 * s * g0;
    const rand = (m, q) => Array.from({ length: 11 }, (_, i) => {
      const w = (i / 11) * Math.PI * 2;
      const d = r * m * (0.72 + 0.42 * zfZ2(k * 3 + q, i));
      return [x + Math.cos(w) * d, y + Math.sin(w) * d * 0.74];
    });
    if (n === 3) zfSchatten2(ctx, rand(1.9, 7), 0.4);
    poly(ctx, rand(1.2, 1), darker(h.roof, 0.42));
    const loch = rand(1, 1);
    poly(ctx, loch, '#1a1310');
    // gebrochene Sparren im Loch, lose Stücke am Rand
    zfInPfad2(ctx, zfPfad2(ctx, loch), () => {
      stroke(ctx, '#6b4a2e', 2.6, [[x - r * 0.5, y - r], [x - r * 0.38, y + r * (k % 2 ? 0.05 : 0.8)]]);
      stroke(ctx, '#5a3d26', 2.6, [[x + r * 0.32, y + r], [x + r * 0.2, y - r * (k % 2 ? 0.8 : 0.1)]]);
      stroke(ctx, '#7a5636', 2, [[x - r, y + r * 0.16], [x + r * 0.05, y + r * 0.24]]);
    });
    for (let i = 0; i < 6; i++) {
      const w = i * 1.13 + k;
      const d = r * (1.12 + 0.3 * zfZ2(i, k + 5));
      ctx.save();
      ctx.translate(x + Math.cos(w) * d, y + Math.sin(w) * d * 0.74);
      ctx.rotate(w * 2.1);
      box(ctx, -3.4, -1.9, 6.8, 3.8, 0.8, i % 2 ? lighter(h.roof, 0.12) : darker(h.roof, 0.2));
      ctx.restore();
    }
  });
  if (n === 3) {
    // Ruß über der Tür und an der Traufe
    const dx = houseDoorX(h);
    zfSchatten2(ctx, [[dx - 26, -34], [dx - 17, -56], [dx - 6, -50], [dx + 4, -60], [dx + 15, -52], [dx + 27, -34]], 0.42);
    for (const s of [-1, 1]) zfSchatten2(ctx, [[s * W * 0.34, eave + 4], [s * W * 0.31, eave + 26], [s * W * 0.27, eave + 14], [s * W * 0.22, eave + 30], [s * W * 0.18, eave + 4]], 0.38);
  }
}
// Bretter kreuz und quer vor einem Fenster (Stufe 2 vor jedem dritten, zerstört vor fast allen)
function zfBretter2(ctx, x, y, w) {
  const k = ZF_BRETT.k++;
  if (ZF_BRETT.n === 2 ? k % 3 !== 1 : k % 4 === 3) return;
  const b = Math.max(9, w / 2 + 3);
  stroke(ctx, '#4a3422', 4.4, [[x - b, y - 2], [x + b, y + 13]]);
  stroke(ctx, '#8a6440', 3, [[x - b, y - 2], [x + b, y + 13]]);
  stroke(ctx, '#4a3422', 4.4, [[x - b, y + 12], [x + b, y + 1]]);
  stroke(ctx, '#7a5636', 3, [[x - b, y + 12], [x + b, y + 1]]);
}
// Muster je Baustoff: Wand (wand), Türme (turm), Dach (dach); deck. Zufall aus der Lage, damit jedes Bild gleich aussieht
const ZF_2 = [null,
  { wand: 'stamm', turm: 'brett', dach: 'stroh' }, { wand: 'brett', turm: 'brett', dach: 'schindel' }, { wand: 'putz', turm: 'quader', dach: 'schindel' }, { wand: 'quader', turm: 'quader', dach: 'schindel' }, { wand: 'ziegel', turm: 'ziegel', dach: 'blech' },
  { wand: 'eisen', turm: 'eisen', dach: 'rost' }, { wand: 'stahl', turm: 'stahl', dach: 'blech' }, { wand: 'marmor', turm: 'marmor', dach: 'schindel' }, { wand: 'stahl', turm: 'marmor', dach: 'blech' }, { wand: 'seele', turm: 'seele', dach: 'seele' }
];
const zfZ2 = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
const ZF_2C = new Map();
function zfStoff2(L) {
  const key = zfSig(L);
  let C = ZF_2C.get(key);
  if (C) return C;
  C = Object.assign(zfFarben(L), { m2: ZF_2[L.stoff], zier2: ZF_ZIER2[L.stoff], fenster2: ZF_FENSTER2[L.stoff] });
  if (ZF_2C.size > 60) ZF_2C.clear();
  ZF_2C.set(key, C);
  return C;
}
const zfHell = (c) => { const v = parseInt(c.slice(1), 16); return Math.max(0, ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255 - 0.12); };
const zfAuf2 = (c, k) => (k > 0 ? lighter(c, k) : k < 0 ? darker(c, -k) : c);
// Wandmuster im Rechteck; ctx darf schon beschnitten sein (Giebel)
function zfMuster2(ctx, art, x0, y0, x1, y1, f) {
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 1 || h < 1) return;
  const F = (c, x, y, b, t) => { ctx.fillStyle = c; ctx.fillRect(x, y, b, t); };
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();
  if (art === 'stamm') {
    // runde Stämme: oben hell, unten dunkel
    const n = Math.max(2, Math.round(h / 7.4));
    const t = h / n;
    for (let k = 0; k < n; k++) {
      const c = k & 1 ? darker(f, 0.09) : f;
      const y = y0 + t * k;
      F(darker(c, 0.42), x0, y, w, t);
      F(c, x0, y + 0.7, w, t - 2);
      F(lighter(c, 0.2), x0, y + 1.1, w, t * 0.24);
      F(darker(c, 0.16), x0, y + t * 0.62, w, t * 0.2);
      for (let x = x0 + zfZ2(k, 2) * 18; x < x1; x += 14 + zfZ2(x, k) * 14) F(darker(c, 0.22), x, y + t * (0.32 + 0.2 * zfZ2(k, x)), 5 + zfZ2(x, 9) * 6, 0.7);
    }
  } else if (art === 'brett') {
    for (let k = 0, x = x0; x < x1; k++, x += 5.4) {
      const c = zfAuf2(f, (zfZ2(k, 1) - 0.5) * 0.26);
      F(c, x, y0, 5.4, h);
      F(darker(f, 0.42), x + 4.7, y0, 0.9, h);
      F(lighter(c, 0.14), x + 0.4, y0, 0.7, h);
      F(darker(c, 0.16), x + 2.4 + zfZ2(k, 4), y0 + zfZ2(k, 5) * h * 0.6, 0.6, h * 0.35);
    }
  } else if (art === 'putz') {
    F(f, x0, y0, w, h);
    F(darker(f, 0.09), x0, y1 - h * 0.16, w, h * 0.16);
    for (let k = 0; k < (w * h) / 170; k++) F(k & 1 ? darker(f, 0.07) : lighter(f, 0.2), x0 + zfZ2(k, 1) * w, y0 + zfZ2(k, 2) * h, 2 + zfZ2(k, 3) * 4, 0.8);
  } else if (art === 'quader' || art === 'ziegel' || art === 'seele') {
    const [bw, bh] = art === 'ziegel' ? [8.5, 4.3] : [13, 7];
    const fuge = art === 'ziegel' ? mixColor(f, '#f0e2cc', 0.62) : art === 'seele' ? '#c79bff' : darker(f, 0.34);
    F(fuge, x0, y0, w, h);
    for (let r = 0, y = y0; y < y1; r++, y += bh) for (let k = 0, x = x0 - (r & 1) * bw * 0.5; x < x1; k++, x += bw) {
      const c = zfAuf2(f, (zfZ2(k + 0.3, r) - 0.5) * (art === 'ziegel' ? 0.3 : 0.24));
      const g = art === 'ziegel' ? 0.8 : 0.9;
      F(c, x + g / 2, y + g / 2, bw - g, bh - g);
      if (art !== 'ziegel') {
        F(lighter(c, 0.16), x + g / 2, y + g / 2, bw - g, 0.9);
        F(darker(c, 0.15), x + g / 2, y + bh - g / 2 - 0.9, bw - g, 0.9);
      }
    }
  } else if (art === 'eisen' || art === 'stahl') {
    const [bw, bh] = [17, 13];
    const st = art === 'stahl';
    F(darker(f, st ? 0.3 : 0.42), x0, y0, w, h);
    for (let r = 0, y = y0; y < y1; r++, y += bh) for (let k = 0, x = x0; x < x1; k++, x += bw) {
      const c = zfAuf2(f, (zfZ2(k, r + 0.4) - 0.5) * (st ? 0.12 : 0.22));
      F(c, x + 0.4, y + 0.4, bw - 0.8, bh - 0.8);
      F(lighter(c, st ? 0.4 : 0.18), x + 0.4, y + 0.4, bw - 0.8, 0.8);
      if (!st && zfZ2(k, r * 3 + 1) > 0.52) {
        // Rost läuft von der Kante herab
        ctx.fillStyle = 'rgba(176,86,42,0.4)';
        const rx = x + 1 + zfZ2(k, r + 7) * 9;
        ctx.fillRect(rx, y + 1, 5, 3 + zfZ2(r, k) * 8);
        ctx.fillRect(rx + 2, y + 1, 5.5, 2.4);
      }
      if (st) {
        // schräger Glanz, auf dunkler Farbe schwach
        ctx.fillStyle = `rgba(255,255,255,${(0.34 * zfHell(f)).toFixed(2)})`;
        const q = ((k * 7 + r * 11) % 17) * 0.6;
        ctx.beginPath();
        ctx.moveTo(x + q + 4, y + 0.4);
        ctx.lineTo(x + q + 8, y + 0.4);
        ctx.lineTo(x + q + 2, y + bh - 0.4);
        ctx.lineTo(x + q - 2, y + bh - 0.4);
        ctx.fill();
      }
      for (const [dx, dy] of [[1.6, 1.8], [bw - 2.8, 1.8], [1.6, bh - 3], [bw - 2.8, bh - 3]]) F(lighter(c, 0.42), x + dx, y + dy, 1.1, 1.1);
    }
  } else if (art === 'marmor') {
    F(f, x0, y0, w, h);
    for (let r = 0, y = y0; y < y1; r++, y += 13) {
      for (let k = 0, x = x0 - (r & 1) * 11; x < x1; k++, x += 22) {
        F(zfAuf2(f, (zfZ2(k, r) - 0.6) * 0.08), x, y, 21.4, 12.5);
        ctx.strokeStyle = 'rgba(120,130,165,0.38)';
        ctx.lineWidth = 0.7;
        const a = 3 + zfZ2(k, r + 3) * 14;
        ctx.beginPath();
        ctx.moveTo(x + a, y);
        ctx.quadraticCurveTo(x + a + 5, y + 5, x + a - 2 + zfZ2(r, k) * 7, y + 12.5);
        ctx.stroke();
        F('rgba(126,116,104,0.45)', x + 21.4, y, 0.6, 12.6);
      }
      F('rgba(126,116,104,0.45)', x0, y + 12.4, w, 0.6);
    }
  }
  ctx.restore();
}
// Muster auf einer Fläche beliebiger Form (path beschneidet), Bereich x0 … x1, y0 … y1
function zfInPfad2(ctx, path, fn) {
  ctx.save();
  path();
  ctx.clip();
  fn();
  ctx.restore();
}
const zfPfad2 = (ctx, pts) => () => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};
// Dachfläche: M bildet (u längs des Firsts, v den Hang hinab) auf das Bild ab; dort wird das Muster gemalt
function zfDach2(ctx, art, path, f, M, u0, u1, v1, gross = 1) {
  const F = (c, x, y, b, t) => { ctx.fillStyle = c; ctx.fillRect(x, y, b, t); };
  ctx.save();
  path();
  ctx.clip();
  ctx.transform(...M);
  const w = u1 - u0;
  if (art === 'stroh') {
    const rv = 9 * gross;
    F(f, u0, 0, w, v1);
    for (let r = 0, v = 0; v < v1; r++, v += rv) {
      for (let k = 0, u = u0 + (r % 3); u < u1; k++, u += 2.3) {
        const z = zfZ2(k, r);
        F(z > 0.62 ? lighter(f, 0.2) : z > 0.3 ? darker(f, 0.1) : darker(f, 0.2), u, v + z * 2, 0.9, rv * (0.72 + 0.3 * zfZ2(r, k)));
      }
      ctx.strokeStyle = darker(f, 0.42);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let u = u0, k = 0; u <= u1 + 6; u += 6, k++) {
        const y = v + rv - 0.6 + (zfZ2(k, r + 5) - 0.5) * 2.2;
        if (k) ctx.quadraticCurveTo(u - 3, y + 1.8, u, y);
        else ctx.moveTo(u, y);
      }
      ctx.stroke();
    }
  } else if (art === 'schindel' || art === 'seele') {
    const seele = art === 'seele';
    const rv = (seele ? 9 : 7.4) * gross;
    const ru = (seele ? 13 : 8.2) * gross;
    F(seele ? '#c79bff' : darker(f, 0.4), u0, 0, w, v1);
    for (let r = 0, v = 0; v < v1; r++, v += rv) for (let k = 0, u = u0 - (r & 1) * ru * 0.5; u < u1; k++, u += ru) {
      const z = zfZ2(k + 0.7, r);
      const c = zfAuf2(f, z > 0.9 ? 0.16 : z < 0.1 ? -0.18 : (z - 0.5) * 0.14);
      F(c, u + 0.35, v, ru - 0.7, rv - (seele ? 0.9 : 1.1));
      F(lighter(c, 0.13), u + 0.35, v, ru - 0.7, 1.1);
      if (!seele) F(darker(c, 0.13), u + 0.35, v + rv - 2.5, ru - 0.7, 1.4);
    }
  } else {
    // Blechbahnen mit Stehfalz, bei 'rost' mit Rostfahnen
    const ru = 9.4 * gross;
    for (let k = 0, u = u0; u < u1; k++, u += ru) {
      const c = zfAuf2(f, (zfZ2(k, 1) - 0.5) * 0.16);
      F(c, u, 0, ru, v1);
      F(lighter(c, 0.3), u + 1.4, 0, 1.3, v1);
      if (art === 'rost') for (let v = zfZ2(k, 3) * 26; v < v1; v += 22 + zfZ2(k, v) * 34) {
        ctx.fillStyle = `rgba(184,90,44,${(0.28 + 0.3 * zfZ2(v, k)).toFixed(2)})`;
        ctx.fillRect(u + 1 + zfZ2(v, 2) * 2.4, v, 4.6, 9 + zfZ2(k, v + 1) * 16);
        ctx.fillRect(u + 2, v + 2, 6, 6);
      }
      for (let v = 12 + zfZ2(k, 8) * 60; v < v1; v += 74 * gross) if (zfZ2(k, v) > 0.45) F(darker(c, 0.26), u, v, ru, 0.8);
      F(darker(f, 0.42), u - 0.5, 0, 1.3, v1);
    }
  }
  // zur Traufe hin dunkler
  const g = ctx.createLinearGradient(0, 0, 0, v1);
  g.addColorStop(0, 'rgba(255,255,255,0.12)');
  g.addColorStop(0.35, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(20,14,40,0.2)');
  ctx.fillStyle = g;
  ctx.fillRect(u0 - 20, 0, w + 40, v1);
  ctx.restore();
}
const zfSchatten2 = (ctx, pts, a) => { zfPfad2(ctx, pts)(); ctx.fillStyle = `rgba(20,14,40,${a})`; ctx.fill(); };
// Spitzes Dach (Türme, Gauben, Dachreiter): Fuß bei y, halbe Breite br, Höhe hoch; die rechte Hälfte liegt im Schatten
function zfSpitz2(ctx, C, x, y, br, hoch, f) {
  const art = C.m2.dach;
  const path = zfPfad2(ctx, [[x - br, y], [x, y - hoch], [x + br, y]]);
  if (art === 'blech' || art === 'rost') {
    // Bahnen laufen zur Spitze zusammen
    path();
    ctx.fillStyle = f;
    ctx.fill();
    zfInPfad2(ctx, path, () => {
      for (const q of [-0.84, -0.5, -0.16, 0.18, 0.52, 0.86]) {
        stroke(ctx, lighter(f, 0.28), 1.5, [[x, y - hoch], [x + br * (q + 0.1), y]]);
        stroke(ctx, darker(f, 0.4), 1, [[x, y - hoch], [x + br * q, y]]);
      }
      if (art === 'rost') for (const [q, v, l] of [[-0.55, 0.5, 7], [0.1, 0.62, 9], [-0.2, 0.86, 5], [0.55, 0.8, 6]]) {
        ctx.fillStyle = 'rgba(184,90,44,0.45)';
        ctx.fillRect(x + br * q * v, y - hoch * (1 - v), 4, l);
      }
    });
  } else zfDach2(ctx, art, path, f, [1, 0, 0, 1, x, y - hoch], -br, br, hoch, 0.7);
  zfSchatten2(ctx, [[x, y], [x, y - hoch], [x + br, y]], 0.2);
  path();
  ctx.strokeStyle = darker(f, 0.5);
  ctx.lineWidth = 0.8;
  ctx.stroke();
}
// Dach der Mainbase, dieselben Formen wie houseRoof2 (umgebung.js); gibt wie dort die Höhe des Firsts zurück
function zfHausDach2(ctx, L, C, roof, x0, x1, eave, ridge) {
  const form = L.roof || 'pagode';
  const W = x1 - x0;
  const mx = (x0 + x1) / 2;
  const art = C.m2.dach;
  const gross = W > 300 ? 1.2 : 1;
  const first = C.first;
  const rand = (path, c, l = 0.8) => { path(); ctx.strokeStyle = darker(c, 0.55); ctx.lineWidth = l; ctx.stroke(); };
  const stroh = C.nr === 1;
  if (form === 'flach') {
    const top = ridge + 18;
    box(ctx, x0 - 4, top, W + 8, eave + 4 - top, 2, C.face);
    zfMuster2(ctx, C.m2.turm, x0 - 3.4, top + 0.6, x1 + 3.4, eave + 3.4, lighter(C.face, 0.05));
    const innen = zfPfad2(ctx, [[x0 + 2, top + 5], [x1 - 2, top + 5], [x1 - 2, eave - 3], [x0 + 2, eave - 3]]);
    zfInPfad2(ctx, innen, () => zfMuster2(ctx, C.nr < 3 ? 'brett' : C.m2.turm === 'ziegel' ? 'quader' : C.m2.turm, x0 + 2, top + 5, x1 - 2, eave - 3, roof));
    rand(innen, roof, 1.2);
    for (let x = x0 + 8; x < x1 - 4; x += 16) box(ctx, x, eave + 4, 4, 4, 0.5, C.trim);
    box(ctx, mx + W * 0.18, top - 8, 26, 16, 2, C.face);
    return top;
  }
  if (form === 'giebel') {
    // Giebel nach vorn: Dreieck aus dem Baustoff, zwei Dachflächen nach links und rechts
    const rise = 24;
    const apex = eave + 3 - rise;
    const drei = zfPfad2(ctx, [[x0 + 8, eave + 5], [x1 - 8, eave + 5], [mx, apex + 4]]);
    zfInPfad2(ctx, drei, () => zfMuster2(ctx, C.m2.wand, x0, apex, x1, eave + 6, C.face));
    if (C.nr < 4) {
      if (C.nr > 1) {
        stroke(ctx, C.trim, 2.4, [[mx, apex + 7], [mx, eave + 4]]);
        stroke(ctx, C.trim, 2.2, [[x0 + W * 0.2, eave - 1.5], [x1 - W * 0.2, eave - 1.5]]);
      }
    } else {
      oval(ctx, mx, apex + 16, 6, 5.6, C.trim);
      oval(ctx, mx, apex + 16, 4.2, 3.9, C.win);
      stroke(ctx, C.trim, 0.9, [[mx - 4, apex + 16], [mx + 4, apex + 16]]);
      stroke(ctx, C.trim, 0.9, [[mx, apex + 12.4], [mx, apex + 19.6]]);
    }
    for (const s of [-1, 1]) {
      const ex = s < 0 ? x0 - 8 : x1 + 8;
      const br = Math.abs(ex - mx);
      const path = zfPfad2(ctx, [[ex, eave + 3], [mx, apex], [mx, ridge], [ex, ridge + rise]]);
      zfDach2(ctx, art, path, s < 0 ? lighter(roof, 0.05) : darker(roof, 0.13), [0, 1, s, rise / br, mx, ridge], -4, apex - ridge + 4, br, gross);
      rand(path, roof);
      // Ortgang: Leiste entlang der Giebelkante, bei Stroh die dicke Kante der Halme
      const dick = stroh ? 6.4 : 4.6;
      const kante = zfPfad2(ctx, [[ex, eave + 2], [mx, apex - 1], [mx, apex - 1 + dick], [ex, eave + 2 + dick]]);
      kante();
      ctx.fillStyle = stroh ? darker(roof, 0.12) : first;
      ctx.fill();
      if (stroh) for (let q = 1; q < br / 3; q++) stroke(ctx, darker(roof, q % 3 ? 0.3 : 0.05), 0.7, [[ex - s * q * 3, eave + 2.4 - (rise * q * 3) / br], [ex - s * q * 3, eave + 1.6 + dick - (rise * q * 3) / br]]);
      rand(kante, first, 0.9);
    }
    if (stroh) {
      box(ctx, mx - 5.5, ridge - 3, 11, apex - ridge + 4, 5, darker(roof, 0.06));
      for (let y = ridge + 4; y < apex - 6; y += 26) box(ctx, mx - 6.2, y, 12.4, 3, 1.2, C.trim);
      for (const s of [-1, 1]) stroke(ctx, C.trim, 3, [[mx + s * 15, apex + 11], [mx - s * 11, apex - 11]]);
    } else {
      box(ctx, mx - 2.6, ridge - 2, 5.2, apex - ridge + 3, 1.4, first);
      stroke(ctx, lighter(first, 0.3), 1, [[mx - 1, ridge], [mx - 1, apex - 1]]);
    }
    return ridge;
  }
  let path;
  let oben;
  if (form === 'pagode') {
    const ext = 14;
    oben = ridge;
    path = () => {
      ctx.beginPath();
      ctx.moveTo(x0 - ext - 7, eave - 11);
      ctx.quadraticCurveTo(x0 - ext + 4, eave + 3, x0, eave + 3);
      ctx.lineTo(x1, eave + 3);
      ctx.quadraticCurveTo(x1 + ext - 4, eave + 3, x1 + ext + 7, eave - 11);
      ctx.quadraticCurveTo(x1 + 2, (eave + ridge) / 2, x1 - 12, ridge);
      ctx.lineTo(x0 + 12, ridge);
      ctx.quadraticCurveTo(x0 - 2, (eave + ridge) / 2, x0 - ext - 7, eave - 11);
      ctx.closePath();
    };
  } else if (form === 'walm') {
    oben = ridge + 5;
    path = zfPfad2(ctx, [[x0 - 9, eave + 3], [x1 + 9, eave + 3], [x1 - 14, ridge + 5], [x0 + 14, ridge + 5]]);
  } else {
    oben = ridge + 9;
    path = zfPfad2(ctx, [[x0 - 9, eave + 3], [x1 + 9, eave + 3], [x1 + 6, ridge + 9], [x0 - 6, ridge + 9]]);
    poly(ctx, [[x0 - 6, ridge + 9], [x1 + 6, ridge + 9], [x1 + 4, ridge], [x0 - 4, ridge]], darker(roof, 0.26));
  }
  zfDach2(ctx, art, path, roof, [1, 0, 0, 1, 0, oben], x0 - 24, x1 + 24, eave + 3 - oben, gross);
  if (form === 'walm') {
    // Grate: die Seitenflächen liegen im Schatten
    for (const s of [-1, 1]) {
      const a = s < 0 ? x0 : x1;
      zfSchatten2(ctx, [[a + s * 9, eave + 3], [a - s * 14, oben], [a - s * 8, eave + 3]], 0.18);
      stroke(ctx, stroh ? darker(roof, 0.25) : first, 2, [[a - s * 14, oben], [a + s * 9, eave + 2]]);
    }
  }
  rand(path, roof, 1);
  // Traufe: Leiste, bei Stroh Fransen
  if (stroh) for (let x = x0 - 6; x < x1 + 6; x += 4.4) poly(ctx, [[x, eave + 1], [x + 4.4, eave + 1], [x + 2.2, eave + 7 + zfZ2(x) * 2]], darker(roof, zfZ2(x, 3) * 0.25));
  else {
    const l = form === 'pagode' ? [x0 - 2, x1 + 2] : [x0 - 9, x1 + 9];
    box(ctx, l[0], eave + 0.6, l[1] - l[0], 3.6, 1.2, first);
  }
  if (form === 'pagode') {
    const c = stroh ? darker(roof, 0.12) : first;
    box(ctx, x0 + 8, ridge - 5, W - 16, 7, 2, c);
    for (const s of [-1, 1]) {
      const a = s < 0 ? x0 : x1;
      poly(ctx, [[a - s * 8, ridge - 5], [a - s * 2, ridge - 13], [a - s * 6, ridge - 13], [a - s * 13, ridge - 4]], c);
    }
    return ridge;
  }
  const [a, c, y] = form === 'walm' ? [x0 + 12, x1 - 12, ridge + 2] : [x0 - 6, x1 + 6, ridge + 6];
  if (stroh) {
    box(ctx, a, y - 3, c - a, 9, 4, darker(roof, 0.06));
    for (let x = a + 8; x < c - 4; x += 26) box(ctx, x, y - 3.6, 3, 10.2, 1.2, C.trim);
    if (form === 'sattel') for (const s of [-1, 1]) for (const q of [-1, 1]) stroke(ctx, C.trim, 2.6, [[(s < 0 ? a + 4 : c - 4) - 5 * q, y - 9], [(s < 0 ? a + 4 : c - 4) + 5 * q, y + 7]]);
  } else box(ctx, a, y, c - a, 5, 2, first);
  return form === 'walm' ? ridge + 5 : ridge;
}
// Halbe Leisten und Säulen vor der Wand: x0 … x1, oben top, unten −6
const zfFeld2 = (x0, x1) => { const n = Math.max(2, Math.round((x1 - x0) / 34)); return { n, b: (x1 - x0) / n, kanten: Array.from({ length: n + 1 }, (_, k) => x0 + ((x1 - x0) * k) / n), mitten: Array.from({ length: n }, (_, k) => x0 + ((x1 - x0) * (k + 0.5)) / n) }; };
const zfEck2 = (ctx, C, x0, x1, top) => {
  for (const s of [-1, 1]) for (let y = top, k = 0; y < -8; y += 7.4, k++) {
    const b = k & 1 ? 6 : 9;
    box(ctx, s < 0 ? x0 : x1 - b, y, b, 6.6, 0.6, k & 1 ? darker(C.trim, 0.1) : C.trim);
  }
};
const zfSaeule2 = (ctx, x, top, c, kopf, b = 5) => {
  box(ctx, x - b / 2, top + 4, b, -top - 9, 1.2, c);
  ctx.fillStyle = 'rgba(60,50,80,0.16)';
  ctx.fillRect(x + b / 2 - 1.8, top + 6, 1.5, -top - 14);
  box(ctx, x - b / 2 - 1.8, top + 2, b + 3.6, 4, 1, kopf);
  box(ctx, x - b / 2 - 1.6, -9.5, b + 3.2, 3.8, 0.8, kopf);
};
const zfKristall2 = (ctx, x, y, h) => {
  for (const [dx, k, n] of [[-3.4, 0.62, -1.6], [3.2, 0.7, 1.8], [0, 1, 0.3]]) {
    const t = h * k;
    poly(ctx, [[x + dx - 1.9, y], [x + dx + n - 1.9, y - t * 0.7], [x + dx + n, y - t], [x + dx + n + 1.9, y - t * 0.7], [x + dx + 1.9, y]], ZW.lila);
    poly(ctx, [[x + dx - 1.9, y], [x + dx + n - 1.9, y - t * 0.7], [x + dx + n, y - t], [x + dx, y]], ZW.lilaH);
  }
};
const ZF_ZIER2 = [null,
  // Holz: Stammenden an den Ecken
  (ctx, C, x0, x1, top) => {
    const n = Math.max(2, Math.round((-6 - top) / 7.4));
    const t = (-6 - top) / n;
    for (const x of [x0 + 0.5, x1 - 0.5]) for (let k = 0; k < n; k++) {
      oval(ctx, x, top + t * (k + 0.5), 4.4, t * 0.54, darker(C.face, 0.2));
      dot(ctx, x, top + t * (k + 0.5), 3.1, t * 0.38, '#e6c592');
      dot(ctx, x, top + t * (k + 0.5), 1.2, t * 0.15, '#c79a60');
    }
  },
  // Bretter: gestrichene Leisten und schräge Streben
  (ctx, C, x0, x1, top) => {
    const F = zfFeld2(x0, x1);
    F.mitten.forEach((x, k) => stroke(ctx, C.trim, 2.4, [[x + (k & 1 ? -1 : 1) * (F.b / 2 - 3), -9], [x - (k & 1 ? -1 : 1) * (F.b / 2 - 3), top + 27]]));
    for (const y of [top, top + 25.5, -9.6]) box(ctx, x0, y, x1 - x0, 3.6, 0.8, C.trim);
    for (const x of F.kanten) box(ctx, Math.max(x0, Math.min(x1 - 4, x - 2)), top - 1, 4, -top - 5, 0.8, C.trim);
  },
  // Fachwerk: Ständer, Riegel, Andreaskreuze
  (ctx, C, x0, x1, top) => {
    const F = zfFeld2(x0, x1);
    for (const x of F.mitten) for (const s of [-1, 1]) stroke(ctx, C.trim, 2.8, [[x - s * (F.b / 2 - 2), -9], [x + s * (F.b / 2 - 2), top + 28]]);
    for (const y of [top + 1, top + 25.5, -9.8]) box(ctx, x0, y, x1 - x0, 4, 0.8, C.trim);
    for (const x of F.kanten) box(ctx, Math.max(x0, Math.min(x1 - 5, x - 2.5)), top, 5, -top - 6, 1, C.trim);
  },
  (ctx, C, x0, x1, top) => {
    zfEck2(ctx, C, x0, x1, top);
    box(ctx, x0 - 1, top + 0.4, x1 - x0 + 2, 4, 0.8, C.trim);
    box(ctx, x0 - 1, -9.4, x1 - x0 + 2, 3.2, 0.8, darker(C.trim, 0.12));
  },
  (ctx, C, x0, x1, top) => {
    zfEck2(ctx, C, x0, x1, top);
    box(ctx, x0 - 1, top + 0.4, x1 - x0 + 2, 3.6, 0.8, C.trim);
    for (let x = x0 + 4; x < x1 - 4; x += 6.4) box(ctx, x, top + 4, 3, 2.6, 0.4, darker(C.trim, 0.1));
    box(ctx, x0 - 1, top + 27, x1 - x0 + 2, 2.6, 0.6, C.trim);
  },
  // Eisen: genietete Bänder und Rippen
  (ctx, C, x0, x1, top) => {
    for (const y of [top + 0.6, -11.2]) {
      box(ctx, x0 - 1, y, x1 - x0 + 2, 5, 0.6, C.trim);
      for (let x = x0 + 4; x < x1 - 2; x += 7) dot(ctx, x, y + 2.5, 1.1, 1.1, '#b4b7bf');
    }
    for (const x of zfFeld2(x0, x1).kanten) {
      const px = Math.max(x0, Math.min(x1 - 5, x - 2.5));
      box(ctx, px, top, 5, -top - 6, 0.6, C.trim);
      for (let y = top + 9; y < -14; y += 9) dot(ctx, px + 2.5, y, 1.1, 1.1, '#b4b7bf');
    }
  },
  // Stahl: blaues Emailleband, blanke Doppelrippen
  (ctx, C, x0, x1, top) => {
    box(ctx, x0 - 1, top + 0.6, x1 - x0 + 2, 6, 0.6, C.tuch);
    for (const y of [top - 0.4, top + 6, -9]) box(ctx, x0 - 1, y, x1 - x0 + 2, 2, 0.4, C.trim);
    for (const x of zfFeld2(x0, x1).kanten) for (const s of [-2.6, 1]) box(ctx, Math.max(x0 + s + 2.6, Math.min(x1 - 5 + s + 2.6, x + s)), top, 1.9, -top - 6, 0.4, C.trim);
  },
  (ctx, C, x0, x1, top) => zfSaeulen2(ctx, C, x0, x1, top, false),
  (ctx, C, x0, x1, top) => zfSaeulen2(ctx, C, x0, x1, top, true),
  // Seelenstein: Pfeiler mit Goldköpfen, Kristalle am Fuß
  (ctx, C, x0, x1, top) => {
    box(ctx, x0 - 2, top - 0.6, x1 - x0 + 4, 4, 0.8, C.base);
    box(ctx, x0 - 2, top + 3, x1 - x0 + 4, 1.8, 0.4, C.trim);
    for (const x of zfFeld2(x0, x1).kanten) {
      const px = Math.max(x0 + 2, Math.min(x1 - 2, x));
      zfSaeule2(ctx, px, top + 2, C.saeule, C.trim, 4.6);
      zfKristall2(ctx, px, 1, 11);
    }
  }
];
function zfSaeulen2(ctx, C, x0, x1, top, gold) {
  box(ctx, x0 - 2, top - 0.6, x1 - x0 + 4, 4.4, 0.8, C.saeule);
  box(ctx, x0 - 2, top + 3.2, x1 - x0 + 4, 1.8, 0.4, ZW.gold);
  const F = zfFeld2(x0, x1);
  if (gold) for (const x of F.mitten) {
    poly(ctx, [[x, top + 29], [x + 4.6, top + 34], [x, top + 39], [x - 4.6, top + 34]], '#fff2bc');
    poly(ctx, [[x, top + 31.2], [x + 2.6, top + 34], [x, top + 36.8], [x - 2.6, top + 34]], C.tuch);
  }
  for (const x of F.kanten) zfSaeule2(ctx, Math.max(x0 + 2, Math.min(x1 - 2, x)), top + 2, C.saeule, ZW.gold);
}
// Fenster in der Vorderwand: Mitte x, Oberkante y (Höhe 14), höchstens w breit
function zfFenster2(ctx, C, x, y, w, o) {
  const h = o.h || 13;
  const r = o.dick || 1.6;
  if (o.form) {
    const f = (e, c) => {
      ctx.beginPath();
      ctx.moveTo(x - w / 2 - e, y + h + e);
      ctx.lineTo(x - w / 2 - e, y + w * 0.42);
      if (o.form === 'spitz') { ctx.lineTo(x, y - 3 - e * 1.3); ctx.lineTo(x + w / 2 + e, y + w * 0.42); } else ctx.quadraticCurveTo(x - w / 2 - e, y - 1 - e, x, y - 1 - e), ctx.quadraticCurveTo(x + w / 2 + e, y - 1 - e, x + w / 2 + e, y + w * 0.42);
      ctx.lineTo(x + w / 2 + e, y + h + e);
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.fill();
    };
    f(r + 0.7, darker(o.rahmen, 0.55));
    f(r, o.rahmen);
    f(0, C.win);
  } else {
    box(ctx, x - w / 2 - r, y - r, w + r * 2, h + r * 2, 0.8, o.rahmen);
    box(ctx, x - w / 2, y, w, h, 0.5, C.win);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(x - w / 2 + 1.4, y + 3, 1.4, h - 5);
  if (o.kreuz) {
    stroke(ctx, o.kreuz, 1, [[x, y], [x, y + h]]);
    stroke(ctx, o.kreuz, 1, [[x - w / 2, y + h * 0.46], [x + w / 2, y + h * 0.46]]);
  }
  if (o.gitter) {
    for (const k of [-0.28, 0, 0.28]) stroke(ctx, o.gitter, 1.1, [[x + k * w, y], [x + k * w, y + h]]);
    for (const k of [0.34, 0.68]) stroke(ctx, o.gitter, 1, [[x - w / 2, y + h * k], [x + w / 2, y + h * k]]);
  }
  if (o.laden) for (const s of [-1, 1]) {
    const lx = x + s * (w / 2 + r + 2.8);
    box(ctx, lx - 2.6, y - 1, 5.2, h + 2, 0.6, o.laden);
    for (const k of [0.26, 0.52, 0.78]) stroke(ctx, darker(o.laden, 0.32), 0.8, [[lx - 1.7, y + h * k], [lx + 1.7, y + h * k]]);
  }
  if (o.bank) box(ctx, x - w / 2 - r - 1, y + h + r - 0.6, w + r * 2 + 2, 2.4, 0.5, o.bank);
}
const ZF_FENSTER2 = [null,
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y, Math.min(w, 12), { rahmen: C.trim, kreuz: C.trim, laden: C.tuch }),
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y, Math.min(w, 13), { rahmen: C.trim, kreuz: C.trim, laden: C.tuch }),
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y, Math.min(w, 15), { rahmen: C.trim, kreuz: '#8a6a44' }),
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y, Math.min(w, 11), { form: 'bogen', rahmen: C.trim, kreuz: '#5a4a3a', laden: C.tuch }),
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y, Math.min(w, 13), { form: 'bogen', rahmen: C.trim, kreuz: '#fff6e4' }),
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y, Math.min(w, 13), { rahmen: C.trim, dick: 2, gitter: '#26272c' }),
  (ctx, C, x, y, w) => { for (const s of [-1, 1]) zfFenster2(ctx, C, x + s * 4.6, y - 1, Math.min(w, 13) * 0.42, { h: 15, rahmen: C.trim, dick: 1.3 }); },
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y - 1, Math.min(w, 12), { h: 15, form: 'bogen', rahmen: C.trim, kreuz: C.trim }),
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y - 1, Math.min(w, 12), { h: 15, form: 'bogen', rahmen: C.trim, kreuz: '#c98f2a' }),
  (ctx, C, x, y, w) => zfFenster2(ctx, C, x, y - 1, Math.min(w, 11.5), { h: 15, form: 'spitz', rahmen: C.trim, kreuz: C.trim })
];
