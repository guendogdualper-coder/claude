'use strict';
// Zuhause, Teil 13 (seit 16.59): wie die neuen Sachen aussehen, jeweils in 3D (PROP3) und 2D (PROP_ART).
//   Mainbase   mit jeder Stufe kommt etwas dazu: 2 Schornstein, 3 Blumenkästen, 4 Dachgauben, Stufe und Laternen, 5 Vordach mit
//              Säulen, 6 zwei Ecktürme, 7 Obergeschoss und Banner, 8 vier Ecktürme, 9 Dachreiter mit Fahne, 10 goldene Firste, Wappen
//   zhmine     Goldmine, 3 × 3, roof 'L<Stufe>F<Füllung 0–3>'; fünf Ausbauformen (je vier Stufen)
//   zhwasserblock  gefasster Wasserblock mit Rinnen nach allen Seiten
//   zhgeruest  Holzgerüst an einer Baustelle, roof 'Breite,Tiefe,Höhe,Tür' (Tür: Lücke für die Haustür, −1 keine)
//   zhbeet     Beete in drei Bauweisen (Holz, Stein, Marmor mit Gold – je nach Gartenstufe, zhRahmen)
// Regeln, Karte beim Antippen und Bauzeiten: zuhause-ausbau.js.
const ZW = {
  gold: '#f0c040', goldH: '#ffe48a', goldD: '#b9811e', lila: '#a878ff', lilaH: '#dcc4ff',
  blumen: { kasten: '#7a5434', kraut: '#3f8a38', blumen: ['#e8506a', '#ffd24a', '#ffffff', '#c87ae0'] }
};
const zwStufe = (h) => (h && h.look && h.look.stufe) | 0;
const zwForm = (st) => Math.max(1, Math.min(5, 1 + Math.floor((st - 1) / 4)));
const zwMineRoof = (roof) => { const m = /^L(\d+)F(\d)$/.exec(roof || ''); return m ? [+m[1], +m[2]] : [1, 2]; };
const zwGeruestRoof = (roof) => { const a = String(roof || '1,1,2.6,-1').split(',').map(Number); return a.length === 4 && a.every(Number.isFinite) ? a : [1, 1, 2.6, -1]; };

// === 3D ====================================================================================================================
let ZW_ID = null;
const zwM = (M) => M || ZW_ID || (ZW_ID = new THREE.Matrix4());
// runde Stange zwischen zwei Punkten
function zwStab(b, M, a, c, r, farbe, o) {
  const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const l = d.length();
  if (l < 0.01) return;
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2),
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, l, 1));
  b.add(cyl3(r, r, 1, 6), farbe, Object.assign({ parent: M, m }, o));
}
// Haufen aus Klumpen (Gold in der Lore, vor der Mine)
function zwHaufen3(b, M, x, y, z, r, h, n, gross = 0.075) {
  for (let k = 0; k < n; k++) {
    const q = (k + 0.5) / n;
    const d = r * Math.sqrt(q);
    const a = k * 2.399;
    const s = gross * (0.85 + ((k * 37) % 10) * 0.035);
    b.add(rockGeo(k % 5, 0), k % 4 === 1 ? ZW.goldH : k % 4 === 3 ? '#e0a42c' : ZW.gold, { parent: M, p: [x + Math.cos(a) * d, y + h * (1 - q) + 0.02, z + Math.sin(a) * d], r: [0, k * 1.7, 0], s, shine: 1, mat: k % 3 ? undefined : 'detail' });
  }
}
// kleiner Giebel, First nach vorn (Gauben, Vordach): Mitte x, Unterkante y, von z0 (hinten) bis z1 (vorn)
function zwGiebel3(b, M, x, y, z0, z1, br, hg, farbe, C, ov = 0.12) {
  const len = z1 - z0;
  const RM = M.clone().multiply(placeAt(x, (z0 + z1) / 2, -Math.PI / 2, 1, y));
  b.add(prismGeo(), C.face, haus3Wand(C, { parent: RM, s: [len, hg, br], shade: 0.1 }));
  const a = Math.atan2(hg, br / 2);
  const half = br / 2 + ov;
  const Ls = +(half / Math.cos(a)).toFixed(3);
  const L = +(len + ov * 1.4).toFixed(3);
  for (const sz of [-1, 1]) {
    b.add(wbox(L, 0.07, Ls + 0.02, 0.02), farbe, haus3Dach(C, {
      parent: RM, p: [ov * 0.7, hg - Math.tan(a) * half / 2 + Math.cos(a) * 0.035, sz * (half / 2 + Math.sin(a) * 0.035)], r: [sz * a, 0, 0], shade: 0.12, top: lighter(farbe, 0.15), topK: 0.6
    }));
  }
  b.add(wbox(+(L + 0.05).toFixed(3), 0.08, 0.12, 0.03), C.first || darker(farbe, 0.4), { parent: RM, p: [ov * 0.7, hg + 0.05, 0] });
}

// --- Mainbase: Zubehör je Stufe --------------------------------------------------------------------------------------------
// b bleibt stehen, S (Hülle) verschwindet, wenn man im Haus ist
function zwHaus3(b, S, h, st) {
  const L = h.look;
  const C = haus3C(L);
  const W = h.w;
  const D = h.h;
  const M = placeAt(h.x + W / 2, h.y + D / 2);
  const wh = 1.75 * (L.tall || 1);
  const fz = D / 2 - 0.25;
  const d0 = h.enter.door - W / 2;
  const d1 = d0 + 2;
  const dm = d0 + 1;
  const fein = opts.graphics !== 'niedrig';
  const form = L.roof || 'pagode';
  const rise = form === 'pagode' ? 1.3 : form === 'walm' ? 1.1 : form === 'flach' ? 0.25 : Math.min(1.25, 0.45 + (form === 'giebel' ? W : D) * 0.24);
  const saeule = C.saeule || (L.wall === 'holz' || L.wall === 'fachwerk' ? C.trim : '#d8d0c0');
  const nr = C.nr || 0;
  const stufe = nr >= 6 ? C.base : '#a8a296';
  // blankes Metall und Gold glänzt
  const glanz = nr >= 7 ? 0.9 : 0;
  // 1–4: Brennholz neben der Tür
  if (st < 5) {
    const re = W / 2 - 0.35 - d1 > 0.62;
    const x = re ? W / 2 - 0.62 : -W / 2 + 0.62;
    const n = st > 1 ? [3, 2, 1] : [3, 2];
    n.forEach((m, r) => {
      for (let k = 0; k < m; k++) {
        const p = [x + (k - (m - 1) / 2) * 0.17, 0.09 + r * 0.145, fz + 0.16];
        S.add(cyl3(0.082, 0.086, 0.34, 7), k % 2 ? '#7a5434' : '#6b4a2e', { parent: M, p, r: [Math.PI / 2, 0, 0], shade: 0.15 });
        S.add(cyl3(0.062, 0.062, 0.012, 7), '#d8b488', { parent: M, p: [p[0], p[1], p[2] + 0.17], r: [Math.PI / 2, 0, 0], mat: 'detail' });
      }
    });
  }
  if (st < 3) return;
  // 3: Blumenkästen unter den Fenstern
  if (fein && typeof blumenkasten3 === 'function') {
    const hh = C.fh || (L.wall === 'stein' || L.wall === 'lehm' ? 0.38 : 0.45);
    for (const [a, c] of [[-W / 2 + 0.25, d0], [d1, W / 2 - 0.25]]) {
      if (c - a < 0.1) continue;
      const n = Math.round((c - a) / 1.1);
      for (let k = 0; k < n; k++) blumenkasten3(S, M, ZW.blumen, a + ((c - a) * (k + 0.5)) / n, 0.3 + wh * 0.58 - hh / 2 - 0.05, fz + 0.12, (L.wall === 'lehm' ? 0.36 : 0.5) + 0.14, k);
    }
  }
  if (st < 4) return;
  // 4: Steinstufe vor der Tür, zwei Laternen
  b.add(wbox(2.3, 0.07, 0.42, 0.02), stufe, { parent: M, p: [dm, 0.035, D / 2 + 0.16], shade: 0.2 });
  for (const sx of [-1, 1]) {
    const x = dm + sx * 1.42;
    if (Math.abs(x) > W / 2 - (st >= 6 ? 1.2 : 0.1)) continue;
    b.add(wbox(0.24, 0.12, 0.24, 0.03), '#8e887c', { parent: M, p: [x, 0.06, D / 2 - 0.04] });
    b.add(cyl3(0.035, 0.045, 1.02, 6), '#3a322a', { parent: M, p: [x, 0.62, D / 2 - 0.04] });
    b.add(tinyBox(0.2, 0.035, 0.2), '#2e2822', { parent: M, p: [x, 1.13, D / 2 - 0.04] });
    b.add(wbox(0.15, 0.2, 0.15, 0.03), '#ffd27a', { parent: M, p: [x, 1.25, D / 2 - 0.04], mat: 'glow' });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(tinyBox(0.022, 0.2, 0.022), '#2e2822', { parent: M, p: [x + dx * 0.08, 1.25, D / 2 - 0.04 + dz * 0.08], mat: 'detail' });
    b.add(horn3(0.14, 0.15, 4), '#2e2822', { parent: M, p: [x, 1.35, D / 2 - 0.04], r: [0, Math.PI / 4, 0] });
  }
  if (st >= 5) {
    // 5: Vordach mit zwei Säulen
    const z = D / 2 + 0.3;
    for (const x of [d0 + 0.06, d1 - 0.06]) {
      S.add(wbox(0.28, 0.14, 0.28, 0.03), stufe, { parent: M, p: [x, 0.1, z] });
      S.add(cyl3(0.085, 0.105, 1.42, 10), saeule, { parent: M, p: [x, 0.86, z], shade: 0.15, shine: nr === 7 ? glanz : 0 });
      if (nr >= 8) for (const y of [0.24, 1.47]) S.add(cyl3(0.12, 0.12, 0.07, 12), ZW.gold, { parent: M, p: [x, y, z], shine: 1 });
      S.add(wbox(0.27, 0.09, 0.27, 0.02), nr ? C.trim : '#c8c0ae', { parent: M, p: [x, 1.6, z], shine: glanz });
    }
    S.add(tinyBox(2.32, 0.13, 0.2), nr >= 8 ? saeule : C.trim, { parent: M, p: [dm, 1.7, z], shine: nr === 7 ? glanz : 0 });
    zwGiebel3(S, M, dm, 1.75, D / 2 - 0.42, D / 2 + 0.42, 2.24, 0.62, h.roof, C, 0.17);
    S.add(cyl3(0.13, 0.13, 0.05, 12), st >= 10 ? ZW.gold : C.trim, { parent: M, p: [dm, 1.97, D / 2 + 0.44], r: [Math.PI / 2, 0, 0] });
    S.add(cyl3(0.085, 0.085, 0.06, 10), C.win, { parent: M, p: [dm, 1.97, D / 2 + 0.45], r: [Math.PI / 2, 0, 0], mat: 'glowWin' });
  }
  // 4: Dachgauben, 6: zwei Ecktürme vorn (7: mit Bannern), 7: Obergeschoss, 8: vier Ecktürme, 9: Dachreiter mit Fahne
  zwGauben3(S, M, h, C, form, W, D, wh, rise, st);
  if (st >= 6) for (const sx of [-1, 1]) for (const sz of st >= 8 ? [-1, 1] : [1]) zwEckturm3(S, M, h, C, sx, sx * (W / 2 - 0.36), sz * (D / 2 - 0.36), wh, st, sz > 0);
  let oben = [wh, rise, 0, W, D];
  if (st >= 7) oben = zwOberstock3(S, M, h, C, form, W, D, wh, rise, st);
  if (st >= 9) zwDachreiter3(S, M, h, C, oben[0] + oben[1] - (form === 'flach' ? 0.3 : 0.36), oben[2]);
  if (st >= 10) {
    // 10: goldene Firste, Wappen mit Seelenstein über der Tür
    zwFirst3(S, M, form, 0, wh, rise, W, D);
    zwFirst3(S, M, form, oben[2], oben[0], oben[1], oben[3], oben[4]);
    const z = D / 2 + 0.58;
    S.add(wbox(0.5, 0.46, 0.06, 0.03), ZW.gold, { parent: M, p: [dm, 1.98, z], shine: 1 });
    S.add(tinyBox(0.33, 0.33, 0.055), ZW.gold, { parent: M, p: [dm, 1.75, z], r: [0, 0, Math.PI / 4], shine: 1 });
    S.add(wbox(0.38, 0.36, 0.05, 0.02), '#4a2a7a', { parent: M, p: [dm, 1.99, z + 0.02] });
    S.add(sphere3(0.12, 6, 4), ZW.lila, { parent: M, p: [dm, 1.97, z + 0.05], s: [0.8, 1.35, 0.5], mat: 'glow' });
  }
}
// Eckturm aus Stein mit spitzem Dach, vorn mit Banner (ab Stufe 7); sx: linke (−1) oder rechte (1) Seite
function zwEckturm3(S, M, h, C, sx, x, z, wh, st, vorn) {
  const hoch = wh + 0.62;
  const nr = C.nr || 0;
  const sockel = nr ? darker(C.base, 0.06) : '#7d766a';
  const glanz = nr >= 7 ? { shine: 0.9 } : nr === 6 ? { shine: 0.35 } : null;
  const mauer = (o) => (nr ? bauArt3(C.artT, o) : bauStone3(o));
  S.add(cyl3(0.72, 0.8, 0.34, 14), sockel, mauer({ parent: M, p: [x, 0.17, z], shade: 0.3 }));
  S.add(cyl3(0.6, 0.65, hoch, 14), C.turmF || '#a59d8e', mauer({ parent: M, p: [x, hoch / 2, z], shade: 0.2 }));
  S.add(cyl3(0.76, 0.62, 0.2, 14), C.ring || '#bdb5a5', Object.assign({ parent: M, p: [x, hoch, z] }, glanz));
  if (nr) S.add(cyl3(0.68, 0.68, 0.09, 14), C.ring, Object.assign({ parent: M, p: [x, wh * 0.34 + 0.1, z] }, glanz));
  S.add(cyl3(0.02, 0.96, 1.25, 14), nr ? h.roof : darker(h.roof, 0.2), haus3Dach(C, { parent: M, p: [x, hoch + 0.7, z], shade: 0.2, top: nr ? lighter(h.roof, 0.12) : darker(h.roof, 0.05), topK: 0.5 }));
  if (st >= 10) S.add(cyl3(0.97, 0.99, 0.07, 10), ZW.gold, { parent: M, p: [x, hoch + 0.11, z], shine: 1 });
  // Seelenstein: ein Kristall als Spitze, sonst eine Kugel
  if (nr === 10 && typeof kristall3 === 'function') {
    S.add(cyl3(0.13, 0.09, 0.1, 10), ZW.gold, { parent: M, p: [x, hoch + 1.3, z], shine: 1 });
    kristall3(S, M.clone().multiply(new THREE.Matrix4().makeTranslation(x, hoch + 1.32, z)), 0.13, 0.62, kristallPal3('#b48cff', '#6a3ad0'), { lod: 1, tip: 1.5 });
  } else S.add(sphere3(st >= 8 ? 0.12 : 0.09, 9, 7), st >= 8 ? ZW.gold : '#d8d0c0', { parent: M, p: [x, hoch + 1.34, z], shine: st >= 8 ? 1 : 0 });
  // erleuchtete Schlitze außen und vorn (dort hängt ab Stufe 7 das Banner)
  const fenster = (dx, dz, a) => {
    S.add(wbox(0.3, 0.56, 0.06, 0.02), C.ring || '#7d766a', Object.assign({ parent: M, p: [x + dx, wh * 0.66, z + dz], r: [0, a, 0] }, glanz));
    S.add(tinyBox(0.17, 0.42, 0.07), '#ffdf94', { parent: M, p: [x + dx * 1.015, wh * 0.66, z + dz * 1.015], r: [0, a, 0], mat: 'glowWin' });
  };
  fenster(sx * 0.62, 0, Math.PI / 2);
  if (!vorn) return;
  if (st < 7) {
    fenster(0, 0.62, 0);
    return;
  }
  const stoff = C.tuch || darker(h.roof, 0.1);
  const zb = z + 0.72;
  const y = hoch - 0.16;
  S.add(cyl3(0.024, 0.024, 0.62, 6), '#d8b060', { parent: M, p: [x, y, zb], r: [0, 0, Math.PI / 2], shine: 0.8 });
  S.add(tinyBox(0.46, 0.95, 0.025), stoff, { parent: M, p: [x, y - 0.48, zb] });
  for (const q of [-1, 1]) S.add(tinyBox(0.035, 0.95, 0.03), '#e8c050', { parent: M, p: [x + q * 0.212, y - 0.48, zb + 0.002], mat: 'detail' });
  S.add(tinyBox(0.325, 0.325, 0.024), stoff, { parent: M, p: [x, y - 0.955, zb], r: [0, 0, Math.PI / 4] });
  S.add(sphere3(0.1, 8, 6), ZW.lila, { parent: M, p: [x, y - 0.46, zb + 0.015], s: [0.8, 1.25, 0.25], mat: 'glow' });
}
// Obergeschoss mitten auf dem Dach, mit eigenem Dach in derselben Form; gibt [Traufe, Dachhöhe, z, Breite, Tiefe] zurück
function zwOberstock3(S, M, h, C, form, W, D, wh, rise, st) {
  const w = +(W * (st >= 9 ? 0.5 : st === 8 ? 0.46 : 0.42)).toFixed(2);
  const d = +(D * 0.5).toFixed(2);
  const cz = -D * 0.05;
  const y0 = wh + 0.05;
  const y1 = wh + rise + (st >= 8 ? 1 : 0.8);
  const bx = w / 2 - 0.25;
  const bz = d / 2 - 0.2;
  S.add(wbox(+(bx * 2).toFixed(2), +(y1 - y0).toFixed(3), +(bz * 2).toFixed(2), 0.05), C.face, haus3Wand(C, { parent: M, p: [0, (y0 + y1) / 2, cz], shade: 0.12 }));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.add(tinyBox(0.17, +(y1 - y0).toFixed(3), 0.17), C.trim, { parent: M, p: [sx * bx, (y0 + y1) / 2, cz + sz * bz] });
  // Kranz unter der Traufe: knapp unter der Dachfläche, sonst schaut er als heller Strich durchs Dach
  S.add(tinyBox(+(bx * 2 + 0.1).toFixed(2), 0.1, +(bz * 2 + 0.1).toFixed(2)), C.trim, { parent: M, p: [0, y1 - 0.07, cz] });
  const n = Math.max(2, Math.round(bx * 2 / 0.95));
  for (let k = 0; k < n; k++) house3Window(S, M, h.look, C, -bx + (bx * 2 * (k + 0.5)) / n, y1 - (form === 'giebel' ? 0.42 : 0.74), cz + bz + 0.03, 0.42, h.roof);
  for (const sx of [-1, 1]) for (const z of [-0.5, 0.5]) {
    S.add(tinyBox(0.05, 0.5, 0.5), C.trim, { parent: M, p: [sx * (bx + 0.01), y1 - 0.42, cz + z * bz] });
    S.add(tinyBox(0.06, 0.4, 0.4), C.win, { parent: M, p: [sx * (bx + 0.02), y1 - 0.42, cz + z * bz], mat: 'glowWin' });
  }
  return [y1, house3Roof(S, M, h.look, h.roof, 0, cz, w, d, y1, C), cz, w, d];
}
// Dachreiter: achteckiges Türmchen mit Fahne, Unterkante y
function zwDachreiter3(S, M, h, C, y, z) {
  const hoch = 1.05;
  S.add(cyl3(0.5, 0.54, hoch, 8), C.face, (C.nr ? bauArt3(C.artT, { parent: M, p: [0, y + hoch / 2, z], r: [0, Math.PI / 8, 0], shade: 0.12 }) : bauStone3({ parent: M, p: [0, y + hoch / 2, z], r: [0, Math.PI / 8, 0], shade: 0.12 })));
  S.add(cyl3(0.6, 0.6, 0.09, 8), C.trim, { parent: M, p: [0, y + hoch, z], r: [0, Math.PI / 8, 0] });
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2;
    S.add(wbox(0.27, 0.42, 0.05, 0.02), C.trim, { parent: M, p: [Math.sin(a) * 0.49, y + hoch - 0.32, z + Math.cos(a) * 0.49], r: [0, a, 0] });
    S.add(tinyBox(0.18, 0.32, 0.06), C.win, { parent: M, p: [Math.sin(a) * 0.5, y + hoch - 0.32, z + Math.cos(a) * 0.5], r: [0, a, 0], mat: 'glowWin' });
  }
  S.add(cyl3(0.03, 0.8, 0.95, 8), C.nr ? h.roof : darker(h.roof, 0.2), haus3Dach(C, { parent: M, p: [0, y + hoch + 0.5, z], r: [0, Math.PI / 8, 0], shade: 0.15, top: C.nr ? lighter(h.roof, 0.12) : darker(h.roof, 0.05), topK: 0.5 }));
  const f = y + hoch + 0.92;
  S.add(cyl3(0.024, 0.03, 0.95, 6), '#d8d0c0', { parent: M, p: [0, f + 0.42, z] });
  S.add(sphere3(0.06, 8, 6), ZW.gold, { parent: M, p: [0, f + 0.92, z], shine: 1 });
  S.add(tinyBox(0.7, 0.4, 0.02), '#7a4ad0', { parent: M, p: [0.37, f + 0.64, z], r: [0, 0.14, 0] });
  S.add(tinyBox(0.7, 0.08, 0.024), '#ffd76a', { parent: M, p: [0.37, f + 0.64, z], r: [0, 0.14, 0], mat: 'detail' });
}
// goldener First mit Spitzen auf einem Dach (Mitte z, Traufe y, Maße wie beim Dach)
function zwFirst3(S, M, form, cz, y, rise, W, D) {
  if (form === 'flach') return;
  const quer = form !== 'giebel';
  const l = form === 'sattel' ? W + 0.68 : form === 'giebel' ? D + 0.68 : Math.max(0.6, W - D + 0.6);
  const q = y + (form === 'pagode' ? 1.35 : form === 'walm' ? 1.16 : rise + 0.14);
  S.add(quer ? tinyBox(+l.toFixed(2), 0.09, 0.13) : tinyBox(0.13, 0.09, +l.toFixed(2)), ZW.gold, { parent: M, p: [0, q, cz], shine: 1 });
  for (const s of [-1, 1]) S.add(horn3(0.44, 0.08, 8), ZW.gold, { parent: M, p: quer ? [s * l / 2, q, cz] : [0, q, cz + s * l / 2], r: quer ? [0, 0, -s * 0.35] : [s * 0.35, 0, 0], shine: 1 });
}
// Dachgauben mit erleuchteten Fenstern: auf der vorderen Dachfläche; zeigt der Giebel nach vorn, auf beiden Seiten
function zwGauben3(S, M, h, C, form, W, D, wh, rise, st) {
  if (form === 'flach') {
    // Flachdach: Kübel mit Grün auf der Dachterrasse
    for (const sx of [-1, 1]) for (const sz of st >= 6 ? [-1] : [-1, 1]) {
      const p = [sx * (W / 2 - 0.75), wh + 0.32, sz * (D / 2 - 0.75)];
      S.add(wbox(0.5, 0.34, 0.5, 0.04), '#c8a070', { parent: M, p });
      S.add(sphere3(0.34, 9, 7), '#4f8f3c', { parent: M, p: [p[0], p[1] + 0.36, p[2]], top: '#7ab85a', topK: 0.6 });
    }
    return;
  }
  const dach = darker(h.roof, C.nr ? 0.04 : 0.12);
  const eine = (Q, x, tief) => {
    // tief: Abstand der Traufe von der Mitte; die Vorderseite steht kurz dahinter
    const zf = tief - 0.5;
    const y = wh - 0.05;
    const hk = 0.86;
    const zh = Math.max(0.2, zf - 2.3);
    S.add(wbox(0.92, hk, +(zf - zh).toFixed(2), 0.03), C.face, haus3Wand(C, { parent: Q, p: [x, y + hk / 2, (zf + zh) / 2], shade: 0.1 }));
    for (const sx of [-1, 1]) S.add(tinyBox(0.09, hk, 0.09), C.trim, { parent: Q, p: [x + sx * 0.43, y + hk / 2, zf] });
    S.add(tinyBox(1.0, 0.08, 0.1), C.trim, { parent: Q, p: [x, y + hk, zf] });
    S.add(tinyBox(0.5, 0.46, 0.05), C.win, { parent: Q, p: [x, y + 0.5, zf + 0.01], mat: 'glowWin' });
    S.add(tinyBox(0.03, 0.46, 0.06), C.trim, { parent: Q, p: [x, y + 0.5, zf + 0.02] });
    S.add(tinyBox(0.5, 0.03, 0.06), C.trim, { parent: Q, p: [x, y + 0.52, zf + 0.02] });
    S.add(tinyBox(0.6, 0.05, 0.12), C.trim, { parent: Q, p: [x, y + 0.25, zf + 0.04] });
    zwGiebel3(S, Q, x, y + hk, zh, zf + 0.02, 1.0, 0.5, dach, C, 0.14);
  };
  const n = (w) => (st < 5 ? [0] : st >= 7 ? [-0.31, 0.31] : [-0.24, 0.24]).map((k) => k * w);
  if (form === 'giebel') {
    for (const s of [-1, 1]) for (const x of n(D)) eine(M.clone().multiply(placeAt(0, 0, s * Math.PI / 2)), x, W / 2);
    // rundes Fenster im Giebel über der Tür
    const y = wh + rise * 0.42;
    S.add(cyl3(0.3, 0.3, 0.07, 16), C.trim, { parent: M, p: [0, y, D / 2 - 0.22], r: [Math.PI / 2, 0, 0] });
    S.add(cyl3(0.23, 0.23, 0.08, 16), C.win, { parent: M, p: [0, y, D / 2 - 0.21], r: [Math.PI / 2, 0, 0], mat: 'glowWin' });
    S.add(tinyBox(0.46, 0.03, 0.09), C.trim, { parent: M, p: [0, y, D / 2 - 0.2] });
    S.add(tinyBox(0.03, 0.46, 0.09), C.trim, { parent: M, p: [0, y, D / 2 - 0.2] });
  } else for (const x of n(W)) eine(M, x, D / 2);
}
if (typeof house3Open === 'function') {
  const _zwHouse3Open = house3Open;
  // eslint-disable-next-line no-global-assign
  house3Open = function (b, S, h) {
    const r = _zwHouse3Open.apply(this, arguments);
    const st = zwStufe(h);
    if (st > 0) {
      try { zwHaus3(b, S || b, h, st); } catch (err) { console.warn('Mainbase:', err); }
    }
    return r;
  };
}

// --- Gerüst: Ursprung Mitte der Vorderkante, nach hinten −z ----------------------------------------------------------------
function zwGeruest3(b, M, w, h, hoch, d) {
  const holz = '#b48c58';
  const brett = '#d0aa74';
  const x0 = -w / 2 + 0.05;
  const x1 = w / 2 - 0.05;
  const z0 = -h + 0.05;
  const z1 = -0.05;
  const y1 = hoch * 0.47;
  const y2 = hoch * 0.92;
  const da = d >= 0 ? -w / 2 + d : null;
  const st = (a, c, r = 0.034, f = holz) => zwStab(b, M, a, c, r, f);
  // Pfosten vorn (die Haustür bleibt frei), an den Seiten und hinten
  const F = da == null ? [x0, x1] : [x0, x1, da - 0.04, da + 2.04].filter((x, i) => i < 2 || (x > x0 + 0.4 && x < x1 - 0.4));
  const n = Math.max(1, Math.round(w / 2.3));
  for (let k = 1; k < n; k++) {
    const x = -w / 2 + (w * k) / n;
    if ((da == null || x < da - 0.4 || x > da + 2.4) && F.every((q) => Math.abs(q - x) > 0.6)) F.push(x);
  }
  F.forEach((x, k) => st([x, 0, z1], [x, hoch + 0.16 + (k % 2) * 0.16, z1], 0.042));
  const m = Math.max(1, Math.round(h / 2.3));
  for (const x of [x0, x1]) for (let k = 0; k < m; k++) {
    const z = z0 + ((z1 - z0) * k) / m;
    st([x, 0, z], [x, hoch + 0.14 + (k % 2) * 0.14, z], 0.042);
  }
  // Querstangen und Bretter
  const V = da == null ? [[x0, x1]] : [[x0, da - 0.04], [da + 2.04, x1]].filter(([a, c]) => c - a > 0.45);
  for (const [a, c] of V) {
    st([a - 0.1, y1, z1], [c + 0.1, y1, z1]);
    b.add(tinyBox(+(c - a + 0.12).toFixed(2), 0.035, 0.17), brett, { parent: M, p: [(a + c) / 2, y1 + 0.05, z1 - 0.05] });
    if (c - a > 1.1) st([a, 0.12, z1 + 0.03], [Math.min(c, a + y1 * 1.2), y1 - 0.02, z1 + 0.03], 0.026);
  }
  st([x0 - 0.12, y2, z1], [x1 + 0.12, y2, z1]);
  st([x0 - 0.1, y2, z0], [x1 + 0.1, y2, z0]);
  if (w > 1.5) b.add(tinyBox(+(w * 0.55).toFixed(2), 0.035, 0.17), brett, { parent: M, p: [x0 + w * 0.28, y2 + 0.05, z1 - 0.05] });
  for (const x of [x0, x1]) {
    for (const y of [y1, y2]) st([x, y, z0 - 0.1], [x, y, z1 + 0.1]);
    b.add(tinyBox(0.17, 0.035, +(h - 0.1).toFixed(2)), brett, { parent: M, p: [x - Math.sign(x) * 0.05, y1 + 0.05, (z0 + z1) / 2] });
    if (h > 1.5) st([x, 0.12, z1], [x, y1, z1 - Math.min(h - 0.2, 1.5)], 0.026);
  }
  // Seile an den Knoten
  for (const x of F) for (const y of [y1, y2]) if (y === y2 || da == null || V.some(([a, c]) => x >= a - 0.1 && x <= c + 0.1)) b.add(cyl3(0.056, 0.056, 0.07, 7), '#e8dab0', { parent: M, p: [x, y, z1], mat: 'detail' });
  // Leiter
  const lx = w > 1.5 ? x1 - 0.42 : 0;
  const lh = y1 + 0.42;
  for (const s of [-1, 1]) st([lx + s * 0.13, 0, z1 + 0.3], [lx + s * 0.13, lh, z1 + 0.04], 0.022, '#8a6440');
  for (let k = 1; k < 6; k++) b.add(tinyBox(0.27, 0.028, 0.03), '#a87c4c', { parent: M, p: [lx, (lh * k) / 6, z1 + 0.3 - 0.26 * (k / 6)], mat: 'detail' });
  // Seilzug mit Eimer, Ziegel und Mörtel auf dem Brett
  const kx = x0 + (w > 1.5 ? 0.02 : 0);
  st([kx, hoch + 0.1, z1 - 0.1], [kx + 0.1, hoch + 0.34, z1 + 0.42], 0.032);
  b.add(cyl3(0.05, 0.05, 0.05, 9), '#5a5e68', { parent: M, p: [kx + 0.1, hoch + 0.3, z1 + 0.42], r: [0, 0, Math.PI / 2] });
  st([kx + 0.1, hoch + 0.28, z1 + 0.42], [kx + 0.1, hoch * 0.36, z1 + 0.42], 0.011, '#e8dab0');
  b.add(cyl3(0.1, 0.075, 0.15, 9), '#8a929e', { parent: M, p: [kx + 0.1, hoch * 0.36 - 0.06, z1 + 0.42], shine: 0.5 });
  if (w > 1.5 && V.length) {
    const [a] = V[0];
    for (const [k, x, y] of [[0, 0.32, 0], [1, 0.52, 0], [2, 0.42, 0.085]]) b.add(tinyBox(0.18, 0.08, 0.13), k === 1 ? '#a8a296' : '#b8b0a2', { parent: M, p: [a + x, y1 + 0.11 + y, z1 - 0.05] });
  }
}

// --- Goldmine --------------------------------------------------------------------------------------------------------------
// Felsen: [Form, x, y, z, Größe, Drehung, Farbe]; zwEcke sucht den Eckpunkt, der einer Richtung am nächsten liegt
// (a: Winkel um die Hochachse, 0 = nach vorn, rechts positiv; e: Höhenwinkel) – dort sitzen Goldadern, Moos und Kristalle
const ZW_FELS = [
  [1, 0.05, -0.1, -0.74, [0.88, 1.85, 0.6], 0.3, '#7d766a'],
  [2, -0.8, -0.1, -0.62, [0.55, 1.4, 0.56], 1.1, '#6f695e'],
  [3, 0.86, -0.1, -0.66, [0.52, 1.25, 0.54], 2.2, '#857e71'],
  [4, -0.98, -0.08, -0.02, [0.4, 0.9, 0.44], 0.7, '#817a6d'],
  [0, 1.0, -0.08, -0.06, [0.4, 0.82, 0.42], 1.9, '#736c61'],
  [3, -0.44, 0.58, -0.14, [0.46, 0.66, 0.36], 0.4, '#898275'],
  [2, 0.42, 0.56, -0.16, [0.46, 0.74, 0.36], 2.8, '#787165'],
  [0, 0.0, 1.05, -0.66, [0.42, 0.5, 0.32], 1.2, '#8b8477']
];
function zwEcke(F, g, a, e) {
  const [v, x, y, z, s, r] = F;
  const pos = rockGeo(v).attributes.position;
  const ce = Math.cos(e);
  const dx = Math.sin(a - r) * ce;
  const dy = Math.sin(e);
  const dz = Math.cos(a - r) * ce;
  let best = -9;
  let k = 0;
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i);
    const Y = pos.getY(i);
    const Z = pos.getZ(i);
    const q = (X * dx + Y * dy + Z * dz) / Math.sqrt(X * X + Y * Y + Z * Z);
    if (q > best) {
      best = q;
      k = i;
    }
  }
  const lx = pos.getX(k) * s[0] * g;
  const ly = pos.getY(k) * s[1] * g;
  const lz = pos.getZ(k) * s[2] * g;
  const c = Math.cos(r);
  const q = Math.sin(r);
  return [x * g + lx * c + lz * q, y * g + ly, z * g - lx * q + lz * c];
}
// Kristall, der von P in Richtung d (muss nicht normiert sein) wächst
function zwDorn(b, M, P, d, l, r, farbe) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...P), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()), new THREE.Vector3(1, 1, 1));
  b.add(horn3(l, r, 5), farbe, { parent: M, m, mat: 'glow' });
}
function zwMine3(b, M, lv, f) {
  const t = zwForm(lv);
  const holz = '#8a6038';
  const eisen = '#5a5e68';
  const g = 0.93 + t * 0.03;
  for (const [v, x, y, z, s, r, c] of ZW_FELS) b.add(rockGeo(v), c, { parent: M, p: [x * g, y * g, z * g], s: s.map((q) => q * g), r: [0, r, 0], top: lighter(c, 0.1), topK: 0.4, shade: 0.4 });
  for (const [v, x, z, s] of [[4, -1.26, 0.5, 0.2], [0, 1.28, 0.42, 0.22], [2, -1.08, 0.74, 0.13], [3, 1.38, 0.76, 0.11]]) b.add(rockGeo(v, 0), '#847d71', { parent: M, p: [x, 0, z], s, r: [0, v, 0], shade: 0.3 });
  // Moos auf den Kuppen, ein paar Halme
  for (const [k, a, e, r] of [[0, 2.6, 1.2, 0.3], [0, -1.2, 1.1, 0.2], [1, -1.6, 1.0, 0.26], [2, 1.7, 1.0, 0.24], [3, -2.0, 1.1, 0.19], [4, 2.0, 1.1, 0.18], [7, 3.0, 1.2, 0.17]]) {
    const P = zwEcke(ZW_FELS[k], g, a, e);
    b.add(sphere3(r, 9, 6), k % 2 ? '#5f7f3a' : '#547434', { parent: M, p: [P[0], P[1] - r * 0.06, P[2]], s: [1.1, 0.3, 0.9], r: [0, a, 0], top: '#6d8f44', topK: 0.6 });
    for (const [dx, l, n] of [[-0.05, 0.12, 0.3], [0.02, 0.16, -0.05], [0.07, 0.11, -0.4]]) b.add(horn3(l, 0.016, 4), '#6d9a44', { parent: M, p: [P[0] + dx, P[1] + r * 0.12, P[2] + 0.04], r: [0.2, 0, n], mat: 'detail' });
  }
  // Goldadern im Fels: mit jeder zweiten Stufe eine mehr
  const adern = [[5, -0.2, 0.55], [6, 0.25, 0.5], [3, 0.1, 0.75], [4, 0.0, 0.7], [7, 0.1, 0.7], [1, 0.3, 0.9], [2, -0.1, 0.9], [5, 0.7, 1.0], [6, -0.6, 1.0], [3, -0.7, 0.35], [4, 0.8, 0.4], [0, 0.6, 0.9]];
  adern.slice(0, 5 + Math.min(7, Math.floor(lv / 2))).forEach(([k, a, e], i) => {
    const P = zwEcke(ZW_FELS[k], g, a, e);
    for (const [dx, dy, dz, s] of [[0, 0, 0, 0.115], [0.12, -0.05, 0.04, 0.075], [-0.09, 0.02, 0.06, 0.065], [0.03, 0.05, -0.1, 0.055]]) {
      b.add(rockGeo((i + Math.round(s * 100)) % 5, 0), s < 0.07 ? ZW.goldH : ZW.gold, { parent: M, p: [P[0] + dx, P[1] + dy - s * 0.2, P[2] + dz], s: [s, s * 1.1, s], r: [0, i * 1.3, 0], shine: 1, mat: s > 0.1 ? 'glow' : undefined });
    }
  });
  // Eingang: dunkle Öffnung, Balken, schmales Vordach
  b.add(wbox(0.94, 1.02, 0.7, 0.05), '#17110d', { parent: M, p: [0, 0.49, 0.1] });
  for (const sx of [-1, 1]) {
    if (t >= 3) {
      for (let k = 0; k < 3; k++) b.add(wbox(0.26, 0.33, 0.28, 0.03), k % 2 ? '#a39b8b' : '#8f887a', { parent: M, p: [sx * 0.54, 0.17 + k * 0.335, 0.44], shade: 0.15 });
    } else b.add(wbox(0.16, 1.06, 0.18, 0.03), holz, { parent: M, p: [sx * 0.52, 0.53, 0.46], shade: 0.15 });
    if (t >= 2) zwStab(b, M, [sx * 0.68, 0, 0.7], [sx * 0.55, 0.94, 0.52], 0.045, '#7a5434');
  }
  b.add(wbox(1.4, 0.2, 0.24, 0.03), t >= 3 ? '#7a5434' : holz, { parent: M, p: [0, 1.13, 0.46], top: '#b08250', topK: 0.4 });
  if (t >= 4) for (const x of [-0.52, 0, 0.52]) b.add(tinyBox(0.07, 0.22, 0.26), t >= 5 ? ZW.gold : eisen, { parent: M, p: [x, 1.13, 0.46], shine: 0.8 });
  for (let k = 0; k < 6; k++) b.add(tinyBox(0.225, 0.035, 0.34), k % 2 ? '#a87c4c' : '#8c6238', { parent: M, p: [-0.6 + k * 0.24, 1.29, 0.36], r: [0.55, 0, 0] });
  b.add(sphere3(0.05, 7, 5), '#ffb84a', { parent: M, p: [0.26, 0.76, 0.46], mat: 'glow' });
  if (t >= 5) b.add(sphere3(0.11, 6, 4), ZW.lila, { parent: M, p: [0, 1.16, 0.62], s: [0.85, 1.3, 0.6], mat: 'glow' });
  // Laternen
  for (const sx of t >= 2 ? [-1, 1] : [1]) {
    zwStab(b, M, [sx * 0.64, 1.13, 0.5], [sx * 0.84, 1.13, 0.6], 0.02, '#2e2822');
    b.add(wbox(0.14, 0.18, 0.14, 0.03), '#ffd27a', { parent: M, p: [sx * 0.84, 0.97, 0.6], mat: 'glow' });
    b.add(tinyBox(0.18, 0.035, 0.18), '#2e2822', { parent: M, p: [sx * 0.84, 1.075, 0.6] });
    b.add(tinyBox(0.18, 0.03, 0.18), '#2e2822', { parent: M, p: [sx * 0.84, 0.87, 0.6] });
  }
  // Schienen
  for (let k = 0; k < 6; k++) b.add(tinyBox(0.62, 0.04, 0.1), '#6b4a2e', { parent: M, p: [0, 0.03, 0.46 + k * 0.185] });
  for (const sx of [-1, 1]) b.add(tinyBox(0.045, 0.05, 1.1), '#9aa0aa', { parent: M, p: [sx * 0.2, 0.07, 0.93], shine: 0.7 });
  zwLore3(b, M, 0, 1.02, t, f);
  // Hacke am Fels, Fass und Kiste
  zwStab(b, M, [-0.92, 0.02, 0.98], [-0.8, 0.74, 0.62], 0.028, '#a87c4c');
  for (const s of [-1, 1]) b.add(horn3(0.24, 0.045, 6), '#b8c0cc', { parent: M, p: [-0.8, 0.72, 0.63], r: [0, 0, -s * 1.75], shine: 0.9 });
  if (t >= 2 && typeof deco3Barrel === 'function') deco3Barrel(b, M, -1.2, 1.06, 0.8);
  if (t >= 3 && typeof stCrate3 === 'function') stCrate3(b, M, -0.76, 0, 1.24, 0.34, '#a07a4a');
  // Goldhaufen rechts vorn, je nach Füllung
  if (f >= 2) zwHaufen3(b, M, 0.98, 0, 1.0, 0.26, 0.2, 14, 0.09);
  if (f >= 3) {
    zwHaufen3(b, M, 1.16, 0, 0.7, 0.2, 0.14, 8, 0.085);
    zwHaufen3(b, M, 0.66, 0, 1.24, 0.16, 0.1, 7, 0.08);
    for (const [x, z, n] of [[1.3, 1.18, 4], [0.92, 1.34, 3]]) for (let k = 0; k < n; k++) b.add(cyl3(0.075, 0.075, 0.03, 10), k % 2 ? ZW.goldH : ZW.gold, { parent: M, p: [x + (k % 2) * 0.012, 0.018 + k * 0.032, z], shine: 1 });
  }
  if (t >= 3) {
    // Förderturm über dem Berg: breit auf dem Fels, oben das Seilrad
    const z = -0.3;
    const y0 = 0.86;
    const top = 2.5 + (t - 3) * 0.16;
    const bk = t >= 4 ? '#6a707c' : '#9a6e42';
    const bei = (y) => 0.17 + (0.62 - 0.17) * (1 - (y - y0) / (top - y0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) zwStab(b, M, [sx * bei(y0), y0, z + sz * bei(y0) * 0.7], [sx * bei(top), top, z + sz * bei(top) * 0.7], 0.055, bk);
    const Y = [1.45, 1.98];
    for (const y of Y) {
      const x = bei(y);
      for (const s of [-1, 1]) {
        zwStab(b, M, [-x, y, z + s * x * 0.7], [x, y, z + s * x * 0.7], 0.035, bk);
        zwStab(b, M, [s * x, y, z - x * 0.7], [s * x, y, z + x * 0.7], 0.035, bk);
      }
    }
    for (const s of [-1, 1]) zwStab(b, M, [-s * bei(Y[0]), Y[0], z + bei(Y[0]) * 0.7], [s * bei(Y[1]), Y[1], z + bei(Y[1]) * 0.7], 0.026, bk);
    b.add(tinyBox(0.5, 0.05, 0.4), '#a87c4c', { parent: M, p: [0, top - 0.02, z] });
    const rz = z + 0.24;
    b.add(torus3(0.32, 0.042, Math.PI * 2, 6, 18), t >= 5 ? ZW.gold : '#8a909c', { parent: M, p: [0, top + 0.18, rz], shine: 0.9 });
    for (let k = 0; k < 3; k++) b.add(tinyBox(0.6, 0.04, 0.03), t >= 5 ? '#d8a838' : '#6a707a', { parent: M, p: [0, top + 0.18, rz], r: [0, 0, k * Math.PI / 3] });
    b.add(cyl3(0.06, 0.06, 0.14, 8), '#3a3a40', { parent: M, p: [0, top + 0.18, rz], r: [Math.PI / 2, 0, 0] });
    zwStab(b, M, [0.32, top + 0.18, rz], [0.32, 1.2, 0.46], 0.014, '#e8dab0');
    if (t >= 4) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) zwStab(b, M, [sx * 0.17, top, z + sz * 0.12], [sx * 0.36, top + 0.56, z + sz * 0.24], 0.032, bk);
      b.add(roofGeo(0.98, 0.74, 0.36, 0.02), t >= 5 ? '#6a3ab0' : '#7a3a2a', bauRoof3({ parent: M, p: [0, top + 0.54, z - 0.04], top: t >= 5 ? '#9a6ae0' : '#a8553a', topK: 0.5 }));
    }
  }
  if (t >= 5) {
    // Seelensteine wachsen aus dem Berg
    for (const [k, a, e, l] of [[1, -1.1, 0.75, 0.95], [1, -0.3, 0.6, 0.6], [2, 1.1, 0.75, 0.9], [2, 0.3, 0.6, 0.55], [3, -1.2, 0.6, 0.62], [4, 1.2, 0.6, 0.6], [0, -0.6, 1.0, 0.6]]) {
      const P = zwEcke(ZW_FELS[k], g, a, e);
      const d = [Math.sin(a) * 0.9, 0.95, Math.cos(a) * 0.5];
      zwDorn(b, M, [P[0] - d[0] * 0.08, P[1] - 0.1, P[2] - d[2] * 0.08], d, l, 0.16, ZW.lila);
      zwDorn(b, M, [P[0] + 0.1, P[1] - 0.1, P[2] + 0.06], [d[0] + 0.6, 0.8, d[2] + 0.3], l * 0.62, 0.11, ZW.lilaH);
      zwDorn(b, M, [P[0] - 0.1, P[1] - 0.1, P[2] + 0.04], [d[0] - 0.6, 0.8, d[2] + 0.2], l * 0.5, 0.1, ZW.lila);
    }
  }
}
// Lore auf Schienen, Mitte (x, z)
function zwLore3(b, M, x, z, t, f) {
  const kasten = t >= 3 ? '#5e6470' : '#7a5434';
  const rand = t >= 5 ? ZW.gold : t >= 3 ? '#8a929e' : '#4a4a50';
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.add(cyl3(0.1, 0.1, 0.055, 12), '#3a3a40', { parent: M, p: [x + sx * 0.21, 0.18, z + sz * 0.18], r: [0, 0, Math.PI / 2] });
    b.add(cyl3(0.035, 0.035, 0.07, 8), '#a8b0bc', { parent: M, p: [x + sx * 0.21, 0.18, z + sz * 0.18], r: [0, 0, Math.PI / 2], shine: 0.8 });
  }
  b.add(tinyBox(0.34, 0.07, 0.62), '#3a3230', { parent: M, p: [x, 0.24, z] });
  // Wände leicht schräg, oben offen
  for (const sx of [-1, 1]) b.add(wbox(0.05, 0.33, 0.62, 0.015), kasten, { parent: M, p: [x + sx * 0.25, 0.42, z], r: [0, 0, -sx * 0.16], shade: 0.2 });
  for (const sz of [-1, 1]) b.add(wbox(0.52, 0.33, 0.05, 0.015), kasten, { parent: M, p: [x, 0.42, z + sz * 0.31], r: [sz * 0.12, 0, 0], shade: 0.2 });
  b.add(tinyBox(0.48, 0.04, 0.58), '#1e1814', { parent: M, p: [x, 0.33, z] });
  for (const sx of [-1, 1]) b.add(tinyBox(0.05, 0.045, 0.72), rand, { parent: M, p: [x + sx * 0.285, 0.59, z], shine: 0.7 });
  for (const sz of [-1, 1]) b.add(tinyBox(0.6, 0.045, 0.05), rand, { parent: M, p: [x, 0.59, z + sz * 0.335], shine: 0.7 });
  for (const sx of [-1, 1]) b.add(tinyBox(0.05, 0.32, 0.02), rand, { parent: M, p: [x + sx * 0.14, 0.42, z + 0.345], r: [0.12, 0, 0], shine: 0.6 });
  if (f > 0) {
    b.add(sphere3(0.25, 10, 6), '#d89a28', { parent: M, p: [x, 0.42 + f * 0.035, z], s: [0.92, 0.36 + f * 0.1, 1.08], shine: 0.6 });
    zwHaufen3(b, M, x, 0.46 + f * 0.035, z, 0.21, 0.04 + f * 0.045, 7 + f * 3, 0.078);
  }
}

// --- Wasserblock: gefasstes Becken mit Quelle, Rinnen nach allen vier Seiten -----------------------------------------------
function zwWasser3(b, M) {
  const stein = ['#857e71', '#767064', '#918a7c'];
  b.add(wbox(0.98, 0.09, 0.98, 0.03), '#7a7468', { parent: M, p: [0, 0.045, 0], shade: 0.2 });
  // Mauer aus Steinen, in der Mitte jeder Seite eine Rinne
  for (let s = 0; s < 4; s++) {
    const Q = M.clone().multiply(placeAt(0, 0, s * Math.PI / 2));
    for (const [x, w, k] of [[-0.31, 0.3, s % 3], [0.31, 0.3, (s + 1) % 3]]) {
      b.add(wbox(w, 0.3, 0.14, 0.025), stein[k], { parent: Q, p: [x, 0.24, 0.4], shade: 0.2 });
      b.add(wbox(w + 0.02, 0.06, 0.19, 0.02), k ? '#a09889' : '#948d7f', { parent: Q, p: [x, 0.41, 0.4] });
    }
    b.add(wbox(0.34, 0.2, 0.13, 0.02), stein[(s + 2) % 3], { parent: Q, p: [0, 0.17, 0.4], shade: 0.2 });
    // Holzrinne nach außen, darin Wasser
    b.add(tinyBox(0.24, 0.035, 0.24), '#7a5434', { parent: Q, p: [0, 0.275, 0.46] });
    for (const sx of [-1, 1]) b.add(tinyBox(0.035, 0.085, 0.24), '#94693e', { parent: Q, p: [sx * 0.115, 0.31, 0.46] });
    b.add(tinyBox(0.19, 0.02, 0.24), '#7fd0f6', { parent: Q, p: [0, 0.302, 0.455], mat: 'glow' });
    b.add(tinyBox(0.17, 0.24, 0.02), '#a8e2ff', { parent: Q, p: [0, 0.19, 0.578], r: [-0.06, 0, 0], mat: 'glow' });
    // Eckpfeiler
    b.add(wbox(0.19, 0.46, 0.19, 0.03), '#6f695e', { parent: Q, p: [0.41, 0.23, 0.41], shade: 0.2 });
    b.add(horn3(0.15, 0.15, 4), '#a8a091', { parent: Q, p: [0.41, 0.46, 0.41], r: [0, Math.PI / 4, 0] });
  }
  // Wasser: tief in der Mitte, heller am Rand, Wellen und Lichtpunkte
  b.add(tinyBox(0.7, 0.03, 0.7), '#3f9fdc', { parent: M, p: [0, 0.31, 0], mat: 'glow' });
  b.add(tinyBox(0.42, 0.032, 0.42), '#58b8ee', { parent: M, p: [0, 0.312, 0], mat: 'glow' });
  for (const [x, z, l, r] of [[-0.24, 0.22, 0.16, 0.3], [0.22, 0.24, 0.13, -0.2], [0.25, -0.2, 0.15, 0.5], [-0.22, -0.25, 0.12, -0.5]]) b.add(tinyBox(l, 0.034, 0.022), '#d2f2ff', { parent: M, p: [x, 0.313, z], r: [0, r, 0], mat: 'glow' });
  // Quelle: Säule mit Schale, vier Strahlen
  b.add(cyl3(0.06, 0.085, 0.3, 8), '#a59e90', { parent: M, p: [0, 0.42, 0] });
  b.add(lathe3('zwschale', [[0, 0], [0.06, 0], [0.15, 0.06], [0.18, 0.1], [0.15, 0.1], [0, 0.07]], 12), '#c8c1b2', { parent: M, p: [0, 0.55, 0] });
  b.add(cyl3(0.14, 0.14, 0.02, 12), '#7fd0f6', { parent: M, p: [0, 0.64, 0], mat: 'glow' });
  b.add(limb3(0.2, 0.03, 0.045, 7), '#c8f0ff', { parent: M, p: [0, 0.82, 0], mat: 'glow' });
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4;
    const c = Math.cos(a);
    const s = Math.sin(a);
    b.add(tube3([[c * 0.03, 0.8, s * 0.03], [c * 0.12, 0.84, s * 0.12], [c * 0.22, 0.66, s * 0.22], [c * 0.26, 0.33, s * 0.26]], 0.02, 0.014, 8, 5), '#bfeaff', { parent: M, mat: 'glow' });
  }
}

// --- Beete -----------------------------------------------------------------------------------------------------------------
// Erde auf 0,18 (ZH_BEET3_Y), darauf stehen Furchen und Pflanzen (zuhause-pflanzen.js); z liegt eine Viertelkachel südlich (siehe PROP3.zhbeet)
function zwBeet3(b, M, art) {
  const z = 0.25;
  const A = (geo, c, p, o) => b.add(geo, c, Object.assign({ parent: M, p: [p[0], p[1], z + p[2]] }, o));
  A(wbox(2.7, 0.18, 0.74, 0.02), '#4a3222', [0, 0.09, 0]);
  const gras = (x, zz, k) => {
    for (const [dx, l, r] of [[-0.03, 0.13, 0.35], [0.01, 0.17, -0.05], [0.045, 0.12, -0.4]]) A(horn3(l, 0.018, 4), k % 2 ? '#6fa048' : '#5b8f3c', [x + dx, 0, zz], { r: [0.12, 0, r], mat: 'detail' });
  };
  if (art === 'stein') {
    // Trockenmauer: einzelne Steine, Deckplatten, Moos und Efeu
    const F = ['#857e71', '#736d62', '#928b7d', '#7c7568', '#8a8376'];
    const K = ['#a09889', '#8c8577', '#aba393', '#958e80'];
    A(wbox(2.98, 0.06, 1.0, 0.02), '#5e5950', [0, 0.03, 0]);
    for (const sz of [-1, 1]) {
      let x = -1.3;
      let k = sz > 0 ? 0 : 3;
      while (x < 1.28) {
        const w = [0.42, 0.34, 0.5, 0.38, 0.46][k % 5];
        const br = Math.min(w, 1.3 - x);
        A(wbox(+(br - 0.02).toFixed(2), 0.19, 0.13, 0.025), F[k % 5], [x + br / 2, 0.13, sz * 0.42], { shade: 0.2 });
        x += br;
        k++;
      }
      [[-1.05, 0.5], [-0.48, 0.6], [0.12, 0.56], [0.62, 0.4], [1.06, 0.46]].forEach(([q, w], i) => A(wbox(w, 0.055, 0.18, 0.025), K[(i + (sz > 0 ? 0 : 2)) % 4], [q, 0.25, sz * 0.42], { r: [0, (i % 2 ? 1 : -1) * 0.015, 0] }));
    }
    for (const sx of [-1, 1]) {
      A(wbox(0.13, 0.19, 0.74, 0.025), F[sx > 0 ? 1 : 2], [sx * 1.4, 0.13, 0], { shade: 0.2 });
      A(wbox(0.18, 0.05, 0.72, 0.02), K[sx > 0 ? 1 : 3], [sx * 1.4, 0.25, 0]);
      for (const sz of [-1, 1]) {
        A(wbox(0.24, 0.36, 0.24, 0.03), '#6f695e', [sx * 1.4, 0.18, sz * 0.42], { shade: 0.2 });
        A(wbox(0.3, 0.06, 0.3, 0.02), '#a59d8e', [sx * 1.4, 0.385, sz * 0.42]);
        A(sphere3(0.1, 9, 7), '#918a7c', [sx * 1.4, 0.47, sz * 0.42], { shade: 0.2 });
      }
    }
    for (const [x, y, s] of [[-1.02, 0.2, 0.07], [-0.94, 0.12, 0.055], [0.62, 0.21, 0.065], [0.7, 0.14, 0.05], [0.54, 0.27, 0.045]]) A(sphere3(s, 6, 5), s > 0.055 ? '#6a9a42' : '#84b454', [x, y, 0.49], { s: [1.25, 1, 0.45], mat: 'detail' });
    for (const [x, zz, s] of [[-1.2, -0.42, 0.11], [0.34, -0.42, 0.09], [0.9, 0.42, 0.1], [-0.2, 0.43, 0.075], [1.4, 0.1, 0.08]]) A(sphere3(s, 7, 5), s > 0.09 ? '#54782f' : '#5f8438', [x, 0.272, zz], { s: [1.3, 0.24, 0.8], top: '#6f9545', topK: 0.6 });
    gras(-1.62, 0.36, 0);
    gras(1.6, 0.5, 1);
    return;
  }
  if (art === 'edel') {
    // heller Marmor mit Goldleisten, Feldern und Kugeln
    A(wbox(3.0, 0.07, 1.02, 0.02), '#b8ae98', [0, 0.035, 0]);
    for (const sz of [-1, 1]) {
      A(wbox(2.86, 0.22, 0.13, 0.02), '#e4dcc8', [0, 0.15, sz * 0.42], { shade: 0.18 });
      A(wbox(2.9, 0.05, 0.18, 0.02), '#f4eedd', [0, 0.27, sz * 0.42]);
      A(tinyBox(2.84, 0.022, 0.19), ZW.gold, [0, 0.237, sz * 0.42], { shine: 1 });
    }
    for (let k = 0; k < 4; k++) {
      const x = -0.99 + k * 0.66;
      A(tinyBox(0.5, 0.115, 0.012), '#c4b99e', [x, 0.145, 0.489], { mat: 'detail' });
      A(tinyBox(0.085, 0.085, 0.02), k % 2 ? '#4ab87a' : ZW.lila, [x, 0.145, 0.492], { r: [0, 0, Math.PI / 4], mat: 'glow' });
    }
    for (const sx of [-1, 1]) {
      A(wbox(0.13, 0.22, 0.74, 0.02), '#dcd3be', [sx * 1.4, 0.15, 0], { shade: 0.18 });
      A(wbox(0.18, 0.05, 0.72, 0.02), '#f4eedd', [sx * 1.4, 0.27, 0]);
      for (const sz of [-1, 1]) {
        A(wbox(0.25, 0.4, 0.25, 0.03), '#ece5d3', [sx * 1.4, 0.2, sz * 0.42], { shade: 0.15 });
        A(wbox(0.31, 0.055, 0.31, 0.02), ZW.gold, [sx * 1.4, 0.42, sz * 0.42], { shine: 1 });
        A(sphere3(0.085, 10, 8), ZW.gold, [sx * 1.4, 0.52, sz * 0.42], { shine: 1 });
      }
    }
    return;
  }
  // Holz: zwei Lagen Bohlen, Eckpfosten mit Kappe, Eisenbänder mit Nieten, ein Schildchen mit Blatt
  for (const sz of [-1, 1]) {
    for (let k = 0; k < 2; k++) A(wbox(2.88 - k * 0.04, 0.135, 0.1 - k * 0.01, 0.02), k ? '#a5743f' : '#8a5e34', [0, 0.075 + k * 0.145, sz * 0.42], { shade: 0.15, top: '#c08e54', topK: 0.45 });
    for (const x of [-0.72, 0.72]) {
      A(tinyBox(0.07, 0.29, 0.02), '#4a4a50', [x, 0.15, sz * 0.478], { shine: 0.5 });
      for (const y of [0.07, 0.22]) A(sphere3(0.018, 5, 4), '#a8b0bc', [x, y, sz * 0.49], { mat: 'detail' });
    }
  }
  // Maserung und Astlöcher vorn
  for (const [x, y, l] of [[-1.05, 0.09, 0.4], [-0.3, 0.06, 0.55], [0.35, 0.095, 0.4], [1.08, 0.07, 0.34], [-0.98, 0.235, 0.34], [0.05, 0.21, 0.6], [1.0, 0.24, 0.36]]) A(tinyBox(l, 0.009, 0.006), '#6b4524', [x, y, y > 0.15 ? 0.467 : 0.471], { mat: 'detail' });
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 2; k++) A(wbox(0.1, 0.135, 0.78, 0.02), k ? '#a5743f' : '#8a5e34', [sx * 1.4, 0.075 + k * 0.145, 0], { shade: 0.15, top: '#c08e54', topK: 0.45 });
    for (const sz of [-1, 1]) {
      A(wbox(0.17, 0.4, 0.17, 0.025), '#7a5230', [sx * 1.4, 0.2, sz * 0.42], { shade: 0.15 });
      A(horn3(0.1, 0.15, 4), '#b8864e', [sx * 1.4, 0.4, sz * 0.42], { r: [0, Math.PI / 4, 0] });
    }
  }
  A(tinyBox(0.04, 0.42, 0.03), '#7a5230', [-1.12, 0.3, 0.36]);
  A(wbox(0.3, 0.17, 0.035, 0.012), '#d8b67e', [-1.12, 0.47, 0.375], { r: [-0.2, 0, 0.05] });
  A(sphere3(0.052, 6, 5), '#5a9a3c', [-1.12, 0.47, 0.398], { s: [1.35, 0.72, 0.2], r: [-0.2, 0, 0.6], mat: 'detail' });
  // Steinchen und Gras am Fuß
  for (const [x, zz, s, v] of [[1.18, 0.56, 0.055, 1], [1.28, 0.53, 0.04, 2], [0.2, 0.55, 0.045, 3]]) A(rockGeo(v, 0), '#9a9488', [x, 0, zz], { s, mat: 'detail' });
  gras(-1.6, 0.4, 0);
  gras(1.58, 0.28, 1);
  gras(-0.42, 0.56, 2);
}

if (typeof PROP3 !== 'undefined') {
  PROP3.zhgeruest = (b, M, pr) => zwGeruest3(b, zwM(M), ...zwGeruestRoof(pr && pr.roof));
  PROP3.zhmine = (b, M, pr) => zwMine3(b, zwM(M), ...zwMineRoof(pr && pr.roof));
  PROP3.zhwasserblock = (b, M) => zwWasser3(b, zwM(M));
  PROP3.zhbeet = (b, M, pr) => zwBeet3(b, zwM(M), (pr && pr.roof) || '');
}
if (typeof PROP_CASTER3 !== 'undefined') Object.assign(PROP_CASTER3, { zhmine: [1.4, 1.25, 0.8], zhwasserblock: [0.5, 0.5, 0.4], zhbeet: [0.28, 0.8, 0.15] });

// === 2D ====================================================================================================================
// Ein Haufen Gold: Klumpen in drei Lagen um (x, y), r: halbe Breite
function zwHaufen2(ctx, x, y, r, n) {
  oval(ctx, x, y + 1, r + 1.5, r * 0.42, '#8a5e1a');
  for (let k = 0; k < n; k++) {
    const q = k / Math.max(1, n - 1);
    const d = r * (1 - q);
    const a = k * 2.399;
    const s = 2.6 + ((k * 37) % 10) * 0.09;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.36 - q * r * 0.55;
    oval(ctx, px, py, s, s * 0.8, k % 3 === 1 ? '#e0a42c' : ZW.gold);
    dot(ctx, px - s * 0.3, py - s * 0.3, s * 0.36, s * 0.28, ZW.goldH);
  }
}
// Mainbase: Zubehör je Stufe über dem Hausbild (houseArt, Ursprung Mitte der unteren Kante)
function zwHaus2(ctx, h, st) {
  const L = h.look;
  const C = haus2C(L);
  const wand = (x, y, b, t, r) => { box(ctx, x, y, b, t, r, C.face); zfMuster2(ctx, C.m2.wand, x + 0.5, y + 0.5, x + b - 0.5, y + t - 0.5, C.face); };
  const W = h.w * TILE;
  const H = h.h * TILE;
  const wallTop = -Math.min(H * 0.52, 58) - ((L.tall || 1) - 1) * 26 - 6;
  const eave = wallTop + 8;
  const ridge = Math.min(-H - 16, wallTop - 40);
  const dx = houseDoorX(h);
  const form = L.roof || 'pagode';
  if (st < 5) {
    // Brennholz neben der Tür
    const re = W / 2 - 12 - (dx + 32) > 18;
    const x = re ? W / 2 - 20 : -W / 2 + 20;
    (st > 1 ? [3, 2, 1] : [3, 2]).forEach((m, r) => {
      for (let k = 0; k < m; k++) {
        const px = x + (k - (m - 1) / 2) * 6.2;
        oval(ctx, px, -2.5 - r * 5.2, 3.3, 3, '#6b4a2e');
        dot(ctx, px, -2.5 - r * 5.2, 2.2, 2, '#d8b488');
      }
    });
  }
  if (st >= 4) {
    box(ctx, dx - 34, -4, 68, 6, 1.5, '#a8a296');
    box(ctx, dx - 34, -4, 68, 2, 1, '#c8c1b2');
    for (const s of [-1, 1]) {
      const x = dx + s * 46;
      if (Math.abs(x) > W / 2 - (st >= 6 ? 34 : 4)) continue;
      box(ctx, x - 3.5, -4, 7, 5, 1, '#8e887c');
      box(ctx, x - 1.2, -34, 2.4, 31, 0.6, '#3a322a');
      box(ctx, x - 3.6, -44, 7.2, 9, 1.2, '#ffd27a');
      stroke(ctx, '#2e2822', 0.9, [[x, -44], [x, -35]]);
      box(ctx, x - 4.4, -35.6, 8.8, 2, 0.6, '#2e2822');
      poly(ctx, [[x - 5, -44], [x + 5, -44], [x, -49.5]], '#2e2822');
    }
  }
  if (st >= 5) {
    // Vordach mit Säulen
    const s0 = C.saeule;
    const kopf = C.nr > 7 ? ZW.gold : C.nr === 7 ? C.tuch : C.nr > 3 ? lighter(s0, 0.12) : '#c8c0ae';
    for (const s of [-1, 1]) {
      const x = dx + s * 31;
      box(ctx, x - 5, -5, 10, 6, 1, '#a8a296');
      box(ctx, x - 3, -48, 6, 44, 1.5, s0);
      box(ctx, x - 3, -48, 1.8, 44, 0.8, lighter(s0, 0.2));
      box(ctx, x - 5, -51, 10, 4, 1, kopf);
    }
    box(ctx, dx - 38, -55, 76, 5, 1, C.trim);
    zfInPfad2(ctx, zfPfad2(ctx, [[dx - 36, -55], [dx + 36, -55], [dx, -80]]), () => zfMuster2(ctx, C.m2.wand, dx - 36, -80, dx + 36, -54, C.face));
    poly(ctx, [[dx - 44, -53], [dx, -84], [dx, -76.5], [dx - 34, -53]], C.first);
    poly(ctx, [[dx + 44, -53], [dx, -84], [dx, -76.5], [dx + 34, -53]], darker(C.first, 0.14));
    oval(ctx, dx, -63, 5.6, 5.4, C.nr >= 8 ? ZW.gold : C.trim);
    oval(ctx, dx, -63, 3.8, 3.6, C.win);
  }
  const gaube = (x, y) => {
    wand(x - 13, y - 23, 26, 23, 1);
    for (const s of [-1, 1]) box(ctx, x + s * 12 - 1.5, y - 23, 3, 23, 0.6, C.trim);
    box(ctx, x - 7, y - 18, 14, 13, 1, C.win);
    stroke(ctx, C.trim, 1.2, [[x, y - 18], [x, y - 5]]);
    stroke(ctx, C.trim, 1.2, [[x - 7, y - 12], [x + 7, y - 12]]);
    box(ctx, x - 9, y - 5, 18, 2.4, 0.6, C.trim);
    zfSpitz2(ctx, C, x, y - 21, 18, 18, darker(h.roof, 0.06));
    stroke(ctx, darker(C.first, 0.35), 3.4, [[x - 18, y - 20.4], [x, y - 39], [x + 18, y - 20.4]]);
    stroke(ctx, C.first, 2, [[x - 18, y - 20.8], [x, y - 39], [x + 18, y - 20.8]]);
  };
  // Eckturm: unten Mitte (x, y), Höhe bis zum Zinnenring
  const turm = (x, y, hoch, vorn) => {
    const yo = y - hoch;
    const f = C.turmF;
    box(ctx, x - 13, yo, 26, hoch, 1.5, f);
    zfMuster2(ctx, C.m2.turm, x - 12.6, yo, x + 12.6, y, f);
    // rund: links Licht, zum rechten Rand hin Schatten
    for (const [a, b, c] of [[-12.6, 3, 'rgba(20,14,40,0.14)'], [-9, 5, 'rgba(255,255,255,0.2)'], [4.5, 8.1, 'rgba(20,14,40,0.14)'], [8.6, 4, 'rgba(20,14,40,0.2)']]) {
      ctx.fillStyle = c;
      ctx.fillRect(x + a, yo, b, hoch);
    }
    if (vorn) {
      box(ctx, x - 16, y - 8, 32, 9, 1.5, C.base);
      if (C.nr === 10) for (const q of [-13, 13]) zfKristall2(ctx, x + q, y + 2, 13);
    }
    box(ctx, x - 16, yo - 5, 32, 6, 1.2, C.ring);
    const d = darker(h.roof, 0.1);
    zfSpitz2(ctx, C, x, yo - 4, 20, 38, d);
    box(ctx, x - 20.5, yo - 5.4, 41, 2.6, 1, C.nr > 7 ? ZW.gold : C.first);
    if (C.nr === 10) zfKristall2(ctx, x, yo - 38, 17);
    else {
      oval(ctx, x, yo - 43, st >= 8 ? 3.6 : 2.6, st >= 8 ? 3.6 : 2.6, st >= 8 ? ZW.gold : C.trim);
      if (st >= 8) dot(ctx, x - 1, yo - 44, 1.2, 1.1, '#fff6d0');
    }
    if (st < 7 || !vorn) {
      box(ctx, x - 3.4, yo + 9, 6.8, 14, 3, C.trim);
      box(ctx, x - 2, yo + 11, 4, 11, 2, C.win);
      return;
    }
    const stoff = C.tuch;
    box(ctx, x - 9, yo + 5, 18, 2, 0.8, '#d8b060');
    poly(ctx, [[x - 7.4, yo + 6], [x + 7.4, yo + 6], [x + 7.4, yo + 32], [x, yo + 41], [x - 7.4, yo + 32]], stoff);
    stroke(ctx, '#e8c050', 1.2, [[x - 6.6, yo + 7], [x - 6.6, yo + 31.6], [x, yo + 39.6], [x + 6.6, yo + 31.6], [x + 6.6, yo + 7]]);
    poly(ctx, [[x, yo + 12], [x + 3.6, yo + 19], [x, yo + 27], [x - 3.6, yo + 19]], ZW.lila);
    poly(ctx, [[x, yo + 12], [x, yo + 27], [x - 3.6, yo + 19]], ZW.lilaH);
  };
  const RH = eave - ridge;
  // 8: hintere Ecktürme (hinter Gauben und Obergeschoss)
  if (st >= 8) for (const s of [-1, 1]) turm(s * (W / 2 - 14), ridge + 46, 58, false);
  if (st >= 4 && form !== 'flach') for (const k of st < 5 ? [0] : st >= 7 ? [-0.33, 0.33] : [-0.24, 0.24]) gaube(W * k, st < 5 ? eave - RH * 0.3 : eave - 6);
  else if (st >= 4) for (const s of [-1, 1]) {
    const x = s * (W / 2 - (st >= 6 ? 44 : 26));
    box(ctx, x - 9, eave - 22, 18, 12, 2, '#c8a070');
    oval(ctx, x, eave - 27, 11, 8, '#4f8f3c');
    oval(ctx, x - 3, eave - 30, 6, 4, '#7ab85a');
  }
  let first = ridge;
  if (st >= 7) {
    // 7: Obergeschoss mit eigenem Dach
    const w = W * (st >= 9 ? 0.5 : st === 8 ? 0.46 : 0.42);
    const yb = eave - RH * 0.36;
    const hw = st >= 8 ? 38 : 32;
    const x0 = -w / 2 + 8;
    const x1 = w / 2 - 8;
    wand(x0, yb - hw, x1 - x0, hw, 1.5);
    box(ctx, x0, yb - 3, x1 - x0, 3, 1, darker(C.face, 0.3));
    for (const x of [x0, x1 - 4]) box(ctx, x, yb - hw, 4, hw, 0.8, C.trim);
    const n = Math.max(2, Math.round((x1 - x0) / 30));
    for (let k = 0; k < n; k++) {
      const x = x0 + ((x1 - x0) * (k + 0.5)) / n;
      box(ctx, x - 8, yb - hw + 12, 16, 16, 1.4, C.trim);
      box(ctx, x - 6, yb - hw + 14, 12, 12, 1, C.win);
      stroke(ctx, C.trim, 1.2, [[x, yb - hw + 14], [x, yb - hw + 26]]);
      stroke(ctx, C.trim, 1.2, [[x - 6, yb - hw + 20], [x + 6, yb - hw + 20]]);
    }
    first = yb - hw - Math.max(34, RH * 0.36);
    houseRoof2(ctx, L, C, h.roof, x0, x1, yb - hw + 6, first);
    if (st >= 10 && form !== 'flach') goldFirst2(ctx, form, w, first);
  }
  if (st >= 9) {
    // 9: Dachreiter mit Fahne
    const y = first + 14;
    wand(-15, y - 40, 30, 40, 2);
    for (const x of [-15, 12]) box(ctx, x, y - 40, 3, 40, 0.6, C.trim);
    box(ctx, -5.6, y - 31, 11.2, 16, 5, C.trim);
    box(ctx, -4, y - 29, 8, 13, 4, C.win);
    stroke(ctx, C.trim, 1, [[0, y - 29], [0, y - 16]]);
    box(ctx, -18, y - 43, 36, 4.5, 1, C.trim);
    zfSpitz2(ctx, C, 0, y - 42, 23, 34, darker(h.roof, 0.1));
    stroke(ctx, '#d8d0c0', 1.8, [[0, y - 74], [0, y - 104]]);
    poly(ctx, [[1, y - 103], [24, y - 100], [18, y - 93.5], [24, y - 87], [1, y - 89]], '#7a4ad0');
    stroke(ctx, '#ffd76a', 1.8, [[1, y - 96], [19, y - 94]]);
    oval(ctx, 0, y - 105, 2.6, 2.6, ZW.gold);
  }
  // 6: vordere Ecktürme
  if (st >= 6) for (const s of [-1, 1]) turm(s * (W / 2 - 12), 0, -wallTop + 14, true);
  if (st >= 10) {
    // 10: goldener First und Wappen
    if (form !== 'flach') goldFirst2(ctx, form, W, ridge);
    poly(ctx, [[dx - 9, -76], [dx + 9, -76], [dx + 9, -64], [dx, -54], [dx - 9, -64]], ZW.gold);
    poly(ctx, [[dx - 6.6, -73.6], [dx + 6.6, -73.6], [dx + 6.6, -65], [dx, -57.4], [dx - 6.6, -65]], '#4a2a7a');
    poly(ctx, [[dx, -73], [dx + 3.6, -66.5], [dx, -60], [dx - 3.6, -66.5]], ZW.lila);
    poly(ctx, [[dx, -73], [dx, -60], [dx - 3.6, -66.5]], ZW.lilaH);
  }
}
// goldene Leiste am First eines Dachs der Breite W; beim Giebel nach vorn ein Knauf an der Spitze
function goldFirst2(ctx, form, W, ridge) {
  if (form === 'giebel') {
    oval(ctx, 0, ridge - 3, 4, 4, ZW.gold);
    dot(ctx, -1.2, ridge - 4.2, 1.4, 1.2, '#fff6d0');
    return;
  }
  const l = form === 'sattel' ? W / 2 - 1 : W / 2 - 14;
  box(ctx, -l, ridge - 6, l * 2, 4, 1.5, ZW.gold);
  for (const s of [-1, 1]) poly(ctx, [[s * (l - 3), ridge - 3], [s * (l + 9), ridge - 16], [s * (l + 3), ridge - 2]], ZW.gold);
}
if (typeof houseSprite === 'function' && typeof houseArt === 'function') {
  const _zwHouseSprite = houseSprite;
  // eslint-disable-next-line no-global-assign
  houseSprite = function (h) {
    const st = zwStufe(h);
    if (!st) return _zwHouseSprite.apply(this, arguments);
    const W = h.w * TILE;
    const H = h.h * TILE;
    const L = h.look;
    const oben = st >= 9 ? 190 : st >= 7 ? 110 : 74;
    const kaputt = (h.zuhause != null && game.world && game.world.zuHaus && game.world.zuHaus[h.zuhause]) || 0;
    const key = `hz:${h.w}:${h.h}:${h.roof}:${L.roof || ''}:${L.wall || ''}${zfSig(L)}:${L.chimney ?? ''}:${L.tall || ''}:${h.enter ? h.enter.door : ''}:${st}${kaputt ? ':x' + kaputt : ''}`;
    h.__sk = key;
    houseArtKey = key;
    if (st >= 3) {
      HAUS2_THEMA = ZW.blumen;
      HAUS2_FENSTER = 0;
    }
    try {
      return getSprite(key, { x: -W / 2 - 28, y: -H - oben, w: W + 56, h: H + oben + 10 }, (ctx) => {
        ZF_BRETT.n = kaputt > 1 ? kaputt : 0;
        ZF_BRETT.k = 0;
        try {
          houseArt(ctx, h);
        } finally {
          ZF_BRETT.n = 0;
        }
        zwHaus2(ctx, h, st);
        if (kaputt) zfLoecher2(ctx, h, st, kaputt);
      });
    } finally {
      houseArtKey = null;
      HAUS2_THEMA = null;
    }
  };
}
// Goldmine: Ursprung eine Viertelkachel vor der Mitte (8 Pixel), der Platz reicht von −56 bis 40
function zwMine2(ctx, lv, f) {
  const t = zwForm(lv);
  const holz = '#8a6038';
  const eisen = '#6a707c';
  if (t >= 3) {
    // Förderturm hinter dem Berg
    const bk = t >= 4 ? eisen : holz;
    const y = -98 - (t - 3) * 4;
    for (const s of [-1, 1]) stroke(ctx, bk, 3.4, [[s * 16, -48], [s * 5, y]]);
    for (const [q, x] of [[-64, 13], [-80, 9.5]]) stroke(ctx, bk, 2.4, [[-x, q], [x, q]]);
    stroke(ctx, bk, 1.8, [[-13, -64], [9.5, -80]]);
    stroke(ctx, bk, 1.8, [[13, -64], [-9.5, -80]]);
    if (t >= 4) {
      const d = t >= 5 ? '#7a4ac8' : '#a04a34';
      poly(ctx, [[-20, y - 7], [0, y - 24], [0, y - 7]], d);
      poly(ctx, [[20, y - 7], [0, y - 24], [0, y - 7]], darker(d, 0.18));
      for (const s of [-1, 1]) stroke(ctx, bk, 2, [[s * 5, y], [s * 11, y - 8]]);
    }
    const rad = t >= 5 ? ZW.gold : '#a0a8b4';
    ctx.strokeStyle = '#2a2420';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(0, y + 2, 8.5, 0, 7);
    ctx.stroke();
    ctx.strokeStyle = rad;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, y + 2, 8.5, 0, 7);
    ctx.stroke();
    for (let k = 0; k < 3; k++) stroke(ctx, rad, 1.4, [[Math.cos(k * 1.047) * 8, y + 2 + Math.sin(k * 1.047) * 8], [-Math.cos(k * 1.047) * 8, y + 2 - Math.sin(k * 1.047) * 8]]);
    dot(ctx, 0, y + 2, 2, 2, '#3a3a40');
  }
  // Berg: hinten hoch, links und rechts niedriger; je Kuppe Schatten, Fels, helle Kante, Moos
  const g = 0.94 + t * 0.03;
  const P = (L) => L.map(([x, y]) => [x * g, y * g + (1 - g) * 4]);
  const kuppe = (U, hell, moos, c) => {
    poly(ctx, P(U), c);
    poly(ctx, P(hell), lighter(c, 0.14));
    poly(ctx, P(moos), '#73964a');
  };
  kuppe([[-35, 4], [-42, -18], [-35, -42], [-21, -60], [-4, -69], [14, -66], [29, -52], [39, -32], [42, -12], [36, 4]],
    [[-35, 4], [-42, -18], [-35, -42], [-24, -56], [-14, -40], [-20, -18], [-16, 4]],
    [[-36, -41], [-21, -60], [-4, -69], [14, -66], [29, -52], [31, -47], [22, -51], [12, -58], [4, -55], [-6, -61], [-14, -53], [-24, -50], [-30, -40]], '#857e71');
  if (t >= 5) for (const [x, y, l, a] of [[-39, -22, 24, -0.5], [-31, -30, 32, -0.2], [38, -20, 22, 0.55], [31, -28, 30, 0.22]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    poly(ctx, [[-4.5, 0], [-3.4, -l * 0.7], [0, -l], [3.4, -l * 0.7], [4.5, 0]], ZW.lila);
    poly(ctx, [[-4.5, 0], [-3.4, -l * 0.7], [0, -l], [-0.6, 0]], ZW.lilaH);
    ctx.restore();
  }
  kuppe([[-50, 8], [-55, -6], [-49, -27], [-37, -37], [-25, -29], [-20, -8], [-23, 8]],
    [[-50, 8], [-55, -6], [-49, -27], [-41, -33], [-38, -16], [-42, 8]], [[-50, -26], [-37, -37], [-25, -29], [-23, -22], [-31, -28], [-38, -26], [-44, -22]], '#7c7569');
  kuppe([[22, 8], [20, -10], [27, -27], [39, -33], [50, -23], [55, -5], [50, 8]],
    [[22, 8], [20, -10], [27, -27], [33, -30], [32, -12], [30, 8]], [[26, -26], [39, -33], [50, -23], [52, -17], [44, -22], [37, -26], [31, -21]], '#8f887b');
  // Goldadern
  const ad = [[-20, -36], [21, -34], [-41, -17], [41, -14], [3, -48], [-9, -46], [30, -8], [-32, -8], [14, -46], [-46, -2]];
  ad.slice(0, 4 + Math.min(6, Math.floor(lv / 2))).forEach(([x, y], k) => {
    poly(ctx, [[x * g - 4, y * g + 1], [x * g - 1, y * g - 3.4], [x * g + 4, y * g - 1], [x * g + 2.4, y * g + 3]], ZW.goldD);
    poly(ctx, [[x * g - 3, y * g + 0.6], [x * g - 0.8, y * g - 2.6], [x * g + 3, y * g - 0.8], [x * g + 1.6, y * g + 2]], k % 2 ? ZW.gold : '#ffd65a');
    dot(ctx, x * g - 0.8, y * g - 1, 1, 0.9, '#fff6d0');
  });
  // Eingang
  box(ctx, -15, -27, 30, 34, 3, '#17110d');
  dot(ctx, 7, -15, 6, 5, 'rgba(255,176,80,0.25)');
  dot(ctx, 7, -15, 1.8, 2, '#ffc46a');
  for (const s of [-1, 1]) {
    if (t >= 3) for (let k = 0; k < 3; k++) box(ctx, s * 17 - 4.5, -4 - k * 10.5, 9, 10, 1.2, k % 2 ? '#b8b0a0' : '#a29a8b');
    else box(ctx, s * 17 - 3, -28, 6, 36, 1, holz);
    if (t >= 2) stroke(ctx, '#7a5434', 2.6, [[s * 22, 10], [s * 18, -22]]);
  }
  box(ctx, -23, -34, 46, 7, 1.2, t >= 3 ? '#7a5434' : holz);
  box(ctx, -23, -34, 46, 2, 1, '#b08250');
  if (t >= 4) for (const x of [-17, 0, 17]) box(ctx, x - 1.4, -34.5, 2.8, 8, 0.4, t >= 5 ? ZW.gold : eisen);
  for (let k = 0; k < 6; k++) poly(ctx, [[-24 + k * 8, -45], [-16.4 + k * 8, -45], [-16.6 + k * 8.4, -34], [-25 + k * 8.4, -34]], k % 2 ? '#a87c4c' : '#94693e');
  if (t >= 5) {
    poly(ctx, [[0, -38], [3.6, -31], [0, -24], [-3.6, -31]], ZW.lila);
    poly(ctx, [[0, -38], [0, -24], [-3.6, -31]], ZW.lilaH);
  }
  for (const s of t >= 2 ? [-1, 1] : [1]) {
    stroke(ctx, '#2e2822', 1.2, [[s * 22, -31], [s * 28, -31]]);
    box(ctx, s * 28 - 3, -29.5, 6, 8, 1.2, '#ffd27a');
    box(ctx, s * 28 - 3.8, -31, 7.6, 2, 0.5, '#2e2822');
    box(ctx, s * 28 - 3.8, -22, 7.6, 1.8, 0.5, '#2e2822');
  }
  // Schienen
  for (let k = 0; k < 6; k++) box(ctx, -11 - k * 0.3, 8 + k * 5.6, 22 + k * 0.6, 3, 0.6, '#6b4a2e');
  for (const s of [-1, 1]) {
    stroke(ctx, '#5a606a', 2.4, [[s * 6.4, 7], [s * 7.4, 39]]);
    stroke(ctx, '#c0c8d2', 1, [[s * 6.2, 7], [s * 7.2, 39]]);
  }
  // Lore mit Gold
  const kasten = t >= 3 ? '#646a76' : '#7a5434';
  const rand = t >= 5 ? ZW.gold : t >= 3 ? '#98a0ac' : '#4a4a50';
  for (const s of [-1, 1]) {
    oval(ctx, s * 7, 29, 3, 3.4, '#33333a');
    dot(ctx, s * 7, 29, 1.2, 1.4, '#a8b0bc');
  }
  poly(ctx, [[-11.5, 11], [11.5, 11], [9, 28], [-9, 28]], kasten);
  poly(ctx, [[-11.5, 11], [-5, 11], [-4.6, 28], [-9, 28]], lighter(kasten, 0.12));
  for (const x of [-4.4, 4.4]) stroke(ctx, rand, 1.4, [[x * 1.1, 12], [x, 28]]);
  box(ctx, -12.5, 5, 25, 7, 2, '#1e1814');
  if (f > 0) zwHaufen2(ctx, 0, 8.5 - f, 7.5 + f * 0.6, 8 + f * 4);
  box(ctx, -13, 10, 26, 2.8, 0.8, rand);
  // Hacke, Fass, Kiste
  stroke(ctx, '#a87c4c', 2, [[-30, 22], [-25, 0]]);
  stroke(ctx, '#b8c0cc', 2.2, [[-32.5, 2.6], [-28, -1.4], [-24, -1], [-18.5, 3.6]]);
  if (t >= 2) {
    box(ctx, -44, 14, 13, 17, 3, '#7a5434');
    for (const y of [17.5, 26]) box(ctx, -44.4, y, 13.8, 2, 0.6, '#4a4a50');
    oval(ctx, -37.5, 14.4, 6.2, 2.2, '#a07a4a');
  }
  if (t >= 3) {
    box(ctx, -29, 27, 11, 10, 1, '#a07a4a');
    stroke(ctx, '#6b4a2e', 1.2, [[-28.4, 27.6], [-18.6, 36.4]]);
    box(ctx, -29, 27, 11, 1.8, 0.5, '#c09a64');
  }
  if (f >= 2) zwHaufen2(ctx, 31, 24, 8, 16);
  if (f >= 3) {
    zwHaufen2(ctx, 40, 13, 6, 10);
    zwHaufen2(ctx, 21, 33, 5, 8);
    for (const [x, y, n] of [[42, 32, 4], [32, 37, 3]]) for (let k = 0; k < n; k++) {
      oval(ctx, x, y - k * 1.8, 3, 1.6, ZW.goldD);
      oval(ctx, x, y - 0.6 - k * 1.8, 2.8, 1.3, k % 2 ? ZW.goldH : ZW.gold);
    }
  }
}
// Wasserblock: seine Kachel reicht von −24 bis 8
function zwWasser2(ctx) {
  box(ctx, -16, -8, 32, 15, 2, '#857e70');
  for (const [x, y, w, c] of [[-15, -6, 9, '#a59e90'], [-5, -6, 11, '#978f81'], [7, -6, 8, '#b0a99a'], [-15, 0, 6, '#978f81'], [-8, 0, 10, '#b0a99a'], [3, 0, 12, '#a59e90']]) box(ctx, x, y, w - 1, 5.2, 1, c);
  box(ctx, -16.5, -26, 33, 21, 2.5, '#c8c1b2');
  box(ctx, -16.5, -7, 33, 2, 1, '#9a9385');
  box(ctx, -12.6, -22.6, 25.2, 14, 2, '#3f9fdc');
  box(ctx, -8, -20, 16, 8.4, 2, '#5cbcf0');
  for (const [x, y, l] of [[-10, -11.6, 6], [4, -11, 6], [6, -20.4, 5], [-10.4, -19.4, 4]]) box(ctx, x, y, l, 1.1, 0.5, '#d8f4ff');
  // Rinnen nach links, rechts und vorn
  for (const s of [-1, 1]) {
    box(ctx, s > 0 ? 12 : -20, -18.5, 8, 7, 1, '#7a5434');
    box(ctx, s > 0 ? 11 : -19.6, -16.8, 8.6, 3.6, 0.8, '#8ad8fc');
    box(ctx, s > 0 ? 17.6 : -19.8, -15, 2.2, 8, 1, '#bfeaff');
  }
  box(ctx, -5, -9.4, 10, 6, 1, '#7a5434');
  box(ctx, -3.2, -10, 6.4, 5, 0.8, '#8ad8fc');
  box(ctx, -2.8, -5.6, 5.6, 11.6, 1.4, '#a8e2ff');
  box(ctx, -1.2, -5, 1.4, 10, 0.6, '#e4f8ff');
  // Eckpfosten
  for (const s of [-1, 1]) {
    box(ctx, s * 14.6 - 3.2, -12, 6.4, 19, 1.2, '#8e887c');
    poly(ctx, [[s * 14.6 - 4, -11.6], [s * 14.6 + 4, -11.6], [s * 14.6, -16.6]], '#d0c9ba');
    poly(ctx, [[s * 14.6 - 3.4, -24.6], [s * 14.6 + 3.4, -24.6], [s * 14.6, -29]], '#d0c9ba');
  }
  // Quelle mit Strahlen
  box(ctx, -2.6, -28, 5.2, 11, 1, '#a59e90');
  oval(ctx, 0, -28.6, 7.4, 2.9, '#c8c1b2');
  oval(ctx, 0, -29.4, 5.6, 1.9, '#7fd0f6');
  box(ctx, -1.6, -38, 3.2, 9, 1.5, '#d2f4ff');
  for (const s of [-1, 1]) {
    stroke(ctx, '#bfeaff', 1.7, [[0, -37.6], [s * 4, -39], [s * 7.6, -34], [s * 9.2, -24], [s * 9.4, -18]]);
    stroke(ctx, '#e6f9ff', 1.2, [[0, -36.6], [s * 2.4, -36], [s * 4.4, -28], [s * 4.8, -13]]);
  }
}
// Gerüst: Ursprung 8 Pixel vor der Vorderkante; gezeichnet wird die vordere Reihe
function zwGeruest2(ctx, w, h, hoch, d) {
  const k = 30;
  const x0 = -w * 16 + 2;
  const x1 = w * 16 - 2;
  const Y = -8;
  const y1 = Y - hoch * 0.47 * k;
  const y2 = Y - hoch * 0.92 * k;
  const y3 = Y - hoch * k - 6;
  const holz = '#b48c58';
  const dunkel = '#8a6640';
  const brett = '#d0aa74';
  // die Seiten nach hinten lägen in dieser Ansicht genau übereinander (eine einzige lange Stange): nur kurze Riegel nach hinten
  if (h > 1.5) for (const y of [y1, y2]) for (const [x, s] of [[x0, -1], [x1, 1]]) stroke(ctx, dunkel, 2, [[x, y], [x + s * 5, y - 7]]);
  const da = d >= 0 ? -w * 16 + d * 32 : null;
  const F = da == null ? [x0, x1] : [x0, x1, da - 1, da + 65].filter((x, i) => i < 2 || (x > x0 + 12 && x < x1 - 12));
  const n = Math.max(1, Math.round(w / 2.3));
  for (let q = 1; q < n; q++) {
    const x = -w * 16 + (w * 32 * q) / n;
    if ((da == null || x < da - 12 || x > da + 76) && F.every((z) => Math.abs(z - x) > 20)) F.push(x);
  }
  const V = da == null ? [[x0, x1]] : [[x0, da - 1], [da + 65, x1]].filter(([a, c]) => c - a > 14);
  for (const [a, c] of V) if (c - a > 36) stroke(ctx, dunkel, 1.8, [[a, Y - 3], [Math.min(c, a + 44), y1]]);
  for (const x of F) stroke(ctx, holz, 3, [[x, Y], [x, y3 - ((x | 0) % 3) * 2]]);
  for (const [a, c] of V) {
    box(ctx, a - 4, y1 - 3, c - a + 8, 4, 1, brett);
    stroke(ctx, dunkel, 1, [[a - 4, y1 + 1], [c + 4, y1 + 1]]);
  }
  stroke(ctx, holz, 2.6, [[x0 - 4, y2], [x1 + 4, y2]]);
  if (w > 1.5) box(ctx, x0 - 2, y2 - 4, (x1 - x0) * 0.55, 4, 1, brett);
  for (const x of F) for (const y of [y1, y2]) if (y === y2 || V.some(([a, c]) => x >= a - 2 && x <= c + 2)) box(ctx, x - 2.4, y - 1.8, 4.8, 3.6, 1, '#e8dab0');
  // Leiter
  const lx = w > 1.5 ? x1 - 14 : 0;
  for (const s of [-1, 1]) stroke(ctx, dunkel, 1.6, [[lx + s * 4, Y + 7], [lx + s * 4, y1 - 11]]);
  for (let q = 1; q < 6; q++) stroke(ctx, '#c89a60', 1.4, [[lx - 4, Y + 7 + ((y1 - 18 - Y) * q) / 6], [lx + 4, Y + 7 + ((y1 - 18 - Y) * q) / 6]]);
  // Seilzug mit Eimer, Ziegel
  stroke(ctx, holz, 2.4, [[x0, y3 + 4], [x0 + 4, y3 - 5]]);
  stroke(ctx, '#e8dab0', 1, [[x0 + 5, y3 - 4], [x0 + 5, y1 + 10]]);
  poly(ctx, [[x0 + 1.4, y1 + 9], [x0 + 8.6, y1 + 9], [x0 + 7.6, y1 + 15], [x0 + 2.4, y1 + 15]], '#8a929e');
  if (w > 1.5 && V.length) for (const [x, y] of [[11, 0], [17, 0], [14, -3]]) box(ctx, V[0][0] + x, y1 - 6 + y, 5.4, 3, 0.5, y ? '#c0b8aa' : '#a8a296');
}
// Beete (Ursprung Mitte, 96 × 32), Erde von −42 bis 42; Pflanzen und Furchen kommen darüber
function zwBeet2(ctx, art) {
  const erde = () => {
    box(ctx, -43.5, -11.4, 87, 15.9, 1.5, '#6b4a32');
    box(ctx, -43.5, -11.4, 87, 2.4, 1, '#4a3222');
    for (const y of [-6.6, -2.4, 1.6]) for (const x of [-34, -17, 0, 17, 34]) box(ctx, x - 7 + (y > -4 ? 4 : 0), y, 13, 1.2, 0.6, '#553924');
  };
  const gras = (x, y) => { for (const [a, l] of [[-0.5, 5], [0, 7], [0.45, 5]]) stroke(ctx, a ? '#5b8f3c' : '#7aae50', 1.2, [[x, y], [x + a * 6, y - l]]); };
  if (art === 'stein') {
    box(ctx, -49, 6, 98, 10, 2, '#6e685e');
    const F = ['#a39c8e', '#8f897c', '#b1aa9b', '#9a9384', '#a8a092'];
    let x = -47;
    let k = 0;
    while (x < 46) {
      const w = Math.min([13, 10, 16, 12, 14][k % 5], 47 - x);
      box(ctx, x, 6.6, w - 1, 8, 1.4, F[k % 5]);
      box(ctx, x + 1, 7, w - 3, 1.4, 0.6, lighter(F[k % 5], 0.18));
      x += w;
      k++;
    }
    box(ctx, -48, -15.5, 96, 22, 2, '#b8b1a2');
    erde();
    for (let i = 0; i < 6; i++) box(ctx, -47 + i * 15.8, 3.4, 15, 3.6, 1, i % 2 ? '#c8c1b2' : '#bcb5a6');
    for (let i = 0; i < 6; i++) box(ctx, -47 + i * 15.8, -15, 15, 3.4, 1, i % 2 ? '#bcb5a6' : '#c8c1b2');
    for (const [a, c] of [[-36, 9.6], [-32, 7.6], [20, 8.4], [23.4, 10.6]]) oval(ctx, a, c, 3.4, 2.2, a % 3 ? '#6a9a42' : '#84b454');
    for (const s of [-1, 1]) {
      box(ctx, s * 45.5 - 4, -20, 8, 8, 1, '#8a8478');
      box(ctx, s * 45.5 - 5, -22.4, 10, 3.6, 1, '#d0c9ba');
      box(ctx, s * 45.5 - 4, -2, 8, 18, 1, '#8a8478');
      box(ctx, s * 45.5 - 5, -4.6, 10, 3.6, 1, '#d0c9ba');
      poly(ctx, [[s * 45.5 - 3.6, -4.4], [s * 45.5 + 3.6, -4.4], [s * 45.5, -8]], '#bcb5a6');
    }
    gras(-52, 14);
    gras(51, 16);
    return;
  }
  if (art === 'edel') {
    box(ctx, -49.5, 12.4, 99, 4, 1.2, '#b8ae98');
    box(ctx, -48, 6, 96, 8, 1.2, '#e4dcc8');
    for (let k = 0; k < 4; k++) {
      const x = -34.5 + k * 23;
      box(ctx, x - 9, 7.6, 18, 5, 0.8, '#c8bda4');
      poly(ctx, [[x, 7.4], [x + 2.6, 10.1], [x, 12.8], [x - 2.6, 10.1]], k % 2 ? '#4ab87a' : ZW.lila);
    }
    box(ctx, -48, -15.5, 96, 22, 2, '#f0e9d8');
    erde();
    box(ctx, -45, 5.4, 90, 1.6, 0.6, ZW.gold);
    box(ctx, -45, -15.6, 90, 1.4, 0.6, ZW.gold);
    for (const s of [-1, 1]) for (const [y, hh] of [[-20, 8], [-2, 18]]) {
      box(ctx, s * 45.5 - 4, y, 8, hh, 1, '#ece5d3');
      box(ctx, s * 45.5 - 5, y - 2.4, 10, 3.2, 1, ZW.gold);
      oval(ctx, s * 45.5, y - 5, 3, 3, ZW.gold);
      dot(ctx, s * 45.5 - 1, y - 6, 1, 0.9, '#fff6d0');
    }
    return;
  }
  box(ctx, -48, 11, 96, 5, 1, '#94683c');
  box(ctx, -48, 6, 96, 5, 1, '#b07c46');
  for (const [x, y, w] of [[-40, 8, 16], [-14, 9, 20], [14, 8, 14], [34, 9, 9], [-34, 13.4, 14], [2, 13, 22], [32, 13.6, 10]]) box(ctx, x, y, w, 0.8, 0.3, '#7a5230');
  box(ctx, -48, -15.5, 96, 22, 2, '#c08c52');
  box(ctx, -47, -15, 94, 1.4, 0.7, '#e0b070');
  erde();
  box(ctx, -47, 4.4, 94, 1.6, 0.6, '#e0b070');
  for (const x of [-23, 23]) {
    box(ctx, x - 1.6, 4, 3.2, 12, 0.6, '#4a4a50');
    for (const y of [8.4, 13.4]) dot(ctx, x, y, 0.8, 0.8, '#c0c8d2');
    box(ctx, x - 1.6, -15.5, 3.2, 4.6, 0.6, '#4a4a50');
  }
  for (const s of [-1, 1]) for (const [y, hh] of [[-20, 9], [-2, 18]]) {
    box(ctx, s * 45.5 - 3.4, y, 6.8, hh, 1, '#8a5e36');
    box(ctx, s * 45.5 - 3.4, y, 2.4, hh, 0.8, '#b07c46');
    poly(ctx, [[s * 45.5 - 4.6, y + 0.8], [s * 45.5 + 4.6, y + 0.8], [s * 45.5, y - 4]], '#e0b070');
  }
  // Schildchen mit Blatt
  box(ctx, -37, -6, 1.8, 13, 0.4, '#7a5230');
  box(ctx, -42, -11, 12, 7.4, 1.2, '#e0c088');
  oval(ctx, -36, -7.4, 3.4, 1.9, '#5a9a3c');
  stroke(ctx, '#3f7a34', 0.8, [[-39, -6.6], [-33, -8.2]]);
  gras(-52, 15);
  gras(51.6, 13);
  gras(-12, 18);
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhgeruest = (ctx, pr) => zwGeruest2(ctx, ...zwGeruestRoof(pr && pr.roof));
  PROP_ART.zhmine = (ctx, pr) => zwMine2(ctx, ...zwMineRoof(pr && pr.roof));
  PROP_ART.zhwasserblock = (ctx) => zwWasser2(ctx);
  PROP_ART.zhbeet = (ctx, pr) => zwBeet2(ctx, (pr && pr.roof) || '');
  Object.assign(PROP_BOUNDS, {
    zhmine: { x: -62, y: -134, w: 124, h: 180 }, zhwasserblock: { x: -24, y: -44, w: 48, h: 56 }, zhbeet: { x: -56, y: -27, w: 112, h: 48 }, zhgeruest: { x: -26, y: -130, w: 52, h: 142 }
  });
}
// Das Gerüst ist so groß wie seine Baustelle: Bild und Rand richten sich danach
if (typeof propSprite === 'function') {
  const _zwPropSprite = propSprite;
  // eslint-disable-next-line no-global-assign
  propSprite = function (pr) {
    if (!pr || pr.type !== 'zhgeruest') return _zwPropSprite.apply(this, arguments);
    const [w, , hoch] = zwGeruestRoof(pr.roof);
    const oben = hoch * 30 + 34;
    return getSprite('p:zhgeruest:' + pr.roof, { x: -w * 16 - 14, y: -oben, w: w * 32 + 28, h: oben + 6 }, (ctx) => PROP_ART.zhgeruest(ctx, pr));
  };
}
