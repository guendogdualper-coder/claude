'use strict';
// Zuhause, Teil 22: der Bauernhof arbeitet (seit 16.68, docs/zuhause.md). Zweite Farm neben der Goldmine:
//   Hühner legen Eier, ab Stufe 3 machen Bienen Honig, ab Stufe 5 geben Kühe Milch. Er arbeitet von selbst weiter, sein Lager
//   fasst einen Tag. Antippen sammelt alles in den Vorrat; daraus kocht man an der Kochstelle oder presst Säfte (zuhause-saft.js)
// Spielstand: Z.hof [Stufe, gerechnet bis (ms), Eier, Honig, Milch (Reste)]; Aufträge in Z.jobs mit a: 'hf' (zuhause-ausbau.js)
// Aussehen: Bauteil zhhof (zuhause-hof.js), Tiere (zuhause-hoftiere.js), 2D (zuhause-hof2d.js). Hier: Rechnen, Karte, Bilder je Takt

const HOF = {
  // Eier, Honig, Milch in der Stunde
  std: [[2, 0, 0], [3, 0, 0], [3, 1, 0], [4, 1, 0], [4, 2, 1], [5, 2, 2], [6, 3, 2], [7, 3, 4], [8, 4, 5], [10, 5, 6]],
  // ab dieser Stufe der Mainbase, Gold und Bauzeit (Sekunden) je Stufe
  mb: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
  gold: [1000, 4000, 15000, 40000, 90000, 180000, 320000, 500000, 750000, 1100000],
  alt: [1000, 3000, 8000, 18000, 36000, 70000, 120000, 190000, 280000, 400000], // bis 16.69, fürs Abreißen (zaBauWert)
  s: [10, 60, 300, 900, 2700, 5400, 10800, 16200, 21600, 28800],
  // so viele Stunden passen ins Lager
  lager: 24,
  ware: ['ei', 'honig', 'milch'],
  namen: ['Eier', 'Honig', 'Milch'],
  // was mit einer Stufe dazukommt (Karte)
  neu: { 2: 'drittes Huhn', 3: 'Bienen', 4: 'Hahn und zweiter Bienenkasten', 5: 'Scheune mit Kuh', 6: 'Perlhuhn', 7: 'dritter Bienenkasten', 8: 'zweite Kuh', 9: 'Silo und sechstes Huhn', 10: 'Kälbchen und goldenes Ei' }
};
const hofMax = HOF.std.length;

// === Waren im Vorrat =======================================================================================================
if (typeof FANG !== 'undefined') {
  Object.assign(FANG, {
    ei: { id: 'ei', art: 'zutat', name: 'Ei', form: 'ei', r: 0, preis: 35, text: 'Frisch aus dem Nest. Von den Hühnern auf deinem Bauernhof.' },
    honig: { id: 'honig', art: 'zutat', name: 'Honig', form: 'honig', r: 1, preis: 110, text: 'Goldgelb und zäh. Von den Bienen auf deinem Bauernhof (ab Stufe 3).' },
    milch: { id: 'milch', art: 'zutat', name: 'Milch', form: 'milch', r: 1, preis: 80, text: 'Noch warm. Von den Kühen auf deinem Bauernhof (ab Stufe 5).' }
  });
}
// Eiform um (x, y), h halbe Höhe: oben schmaler
function hofEiForm(g, x, y, h, dreh = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(dreh);
  g.beginPath();
  g.moveTo(0, -h);
  g.bezierCurveTo(h * 0.52, -h, h * 0.8, -h * 0.12, h * 0.78, h * 0.3);
  g.bezierCurveTo(h * 0.76, h * 0.78, h * 0.4, h, 0, h);
  g.bezierCurveTo(-h * 0.4, h, -h * 0.76, h * 0.78, -h * 0.78, h * 0.3);
  g.bezierCurveTo(-h * 0.8, -h * 0.12, -h * 0.52, -h, 0, -h);
  g.closePath();
  g.restore();
}
function hofEiMalen(g, x, y, h, dreh, F, lw = 1.4) {
  hofEiForm(g, x, y, h, dreh);
  const v = g.createRadialGradient(x - h * 0.28, y - h * 0.38, h * 0.1, x, y, h * 1.15);
  v.addColorStop(0, F[0]);
  v.addColorStop(0.55, F[1]);
  v.addColorStop(1, F[2]);
  g.fillStyle = v;
  g.fill();
  g.strokeStyle = 'rgba(38,24,14,.85)';
  g.lineWidth = lw;
  g.stroke();
}
if (typeof FANG_KUNST !== 'undefined' && typeof anOval === 'function' && typeof anPoly === 'function') {
  const halm = (g, x, y, a, l, f, w = 1.7) => { g.strokeStyle = f; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); };
  // Eier im Strohnest
  FANG_KUNST.ei = (g) => {
    anOval(g, 32, 50, 24, 9, 'rgba(0,0,0,.28)');
    anOval(g, 32, 45, 25, 12, '#a8762f', AN_UMRISS, 1.6);
    for (let i = 0; i < 26; i++) halm(g, 32 + Math.cos(i * 2.4) * 21, 44 + Math.sin(i * 2.4) * 8, i * 1.7, 9, ['#d9a94c', '#c08c36', '#8f6224'][i % 3]);
    anOval(g, 32, 41, 18, 7, '#5f3f1a');
    hofEiMalen(g, 20.5, 32, 12.5, -0.34, ['#fffaf0', '#f3dfc4', '#c9a07a']);
    hofEiMalen(g, 44, 32.5, 12, 0.36, ['#f6d2ac', '#d79a67', '#9d6238']);
    hofEiMalen(g, 32, 29.5, 14.5, 0.04, ['#ffffff', '#f8ead6', '#d0ae8a']);
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (const [x, y, rx, ry, r] of [[27.5, 23, 2.2, 4.2, 0.5], [17, 27.5, 1.5, 3, 0.2], [41.5, 27, 1.4, 2.8, 0.7]]) { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); }
    // vorderer Rand des Nests
    for (let i = 0; i < 30; i++) {
      const u = (i + 0.5) / 30;
      const x = 9 + u * 46;
      halm(g, x, 44 + Math.sin(u * Math.PI) * 9 - (i % 3) * 1.6, (i % 2 ? 0.25 : -0.3) + (i % 5) * 0.08, 10, ['#f0cd74', '#dcae50', '#b98436', '#e8bd60'][i % 4], 2);
    }
  };
  // Honigglas mit Tuchdeckel und Löffel
  FANG_KUNST.honig = (g) => {
    anOval(g, 32, 56, 19, 4.5, 'rgba(0,0,0,.3)');
    const v = g.createLinearGradient(14, 0, 50, 0);
    v.addColorStop(0, '#a85c08');
    v.addColorStop(0.28, '#f2a81c');
    v.addColorStop(0.55, '#ffc93c');
    v.addColorStop(1, '#a45606');
    g.beginPath();
    g.moveTo(17, 24);
    g.bezierCurveTo(12.500, 28, 12.500, 32, 13, 40);
    g.bezierCurveTo(13.500, 52, 16, 56, 22, 56);
    g.lineTo(42, 56);
    g.bezierCurveTo(48, 56, 50.500, 52, 51, 40);
    g.bezierCurveTo(51.500, 32, 51.500, 28, 47, 24);
    g.closePath();
    g.fillStyle = v;
    g.fill();
    g.strokeStyle = AN_UMRISS;
    g.lineWidth = 1.8;
    g.stroke();
    // Schild mit Wabe
    anPoly(g, [[20, 35], [44, 35], [44.500, 50], [19.500, 50]], '#fff3d6', 'rgba(110,66,16,.8)', 1.1);
    for (const [x, y] of [[27.500, 42.500], [32, 42.500], [36.500, 42.500], [29.700, 38.700], [34.300, 38.700], [29.700, 46.300], [34.300, 46.300]]) {
      const P = [];
      for (let i = 0; i < 6; i++) P.push([x + Math.cos(i * 1.047 + 0.524) * 2.35, y + Math.sin(i * 1.047 + 0.524) * 2.35]);
      anPoly(g, P, '#f6b72c', '#a8660e', 0.9);
    }
    g.strokeStyle = 'rgba(255,250,220,.75)';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(17.500, 31);
    g.quadraticCurveTo(16.500, 40, 18.500, 49);
    g.stroke();
    // Tuch mit Band
    anPoly(g, [[13, 22], [16, 13], [23, 10.500], [32, 9.500], [41, 10.500], [48, 13], [51, 22], [47, 27], [43, 24], [38, 28], [32, 24.500], [26, 28], [21, 24], [17, 27]], '#c8433a', AN_UMRISS, 1.6);
    g.strokeStyle = 'rgba(255,240,220,.75)';
    g.lineWidth = 1.5;
    for (const x of [21, 27, 32.500, 38, 43.500]) { g.beginPath(); g.moveTo(x + (x - 32) * -0.18, 11.500); g.lineTo(x, 24); g.stroke(); }
    g.beginPath();
    g.moveTo(16.500, 15.500);
    g.quadraticCurveTo(32, 12, 47.500, 15.500);
    g.stroke();
    anPoly(g, [[16, 20], [32, 18.500], [48, 20], [48, 22.500], [32, 21], [16, 22.500]], '#e8c46a', 'rgba(90,50,10,.7)', 0.9);
    anOval(g, 32, 21, 2.600, 2.600, '#f2d488', 'rgba(90,50,10,.8)', 0.9);
  };
  // Milchkanne und Flasche
  FANG_KUNST.milch = (g) => {
    anOval(g, 32, 56.500, 21, 4.500, 'rgba(0,0,0,.3)');
    const v = g.createLinearGradient(10, 0, 38, 0);
    v.addColorStop(0, '#7f8b98');
    v.addColorStop(0.3, '#eef4f8');
    v.addColorStop(0.62, '#b4c0cb');
    v.addColorStop(1, '#697581');
    // Kanne
    anPoly(g, [[11, 33], [14.500, 26], [17, 23], [17, 16], [32, 16], [32, 23], [34.500, 26], [38, 33], [38, 53], [36, 56], [13, 56], [11, 53]], v, AN_UMRISS, 1.7);
    anPoly(g, [[14.500, 12.500], [34.500, 12.500], [35.500, 17], [13.500, 17]], '#dfe7ee', AN_UMRISS, 1.4);
    anPoly(g, [[21, 8.500], [28, 8.500], [29, 12.500], [20, 12.500]], '#aeb9c4', AN_UMRISS, 1.2);
    g.strokeStyle = 'rgba(70,82,96,.7)';
    g.lineWidth = 1.4;
    for (const y of [35.500, 51]) { g.beginPath(); g.moveTo(11.500, y); g.quadraticCurveTo(24.500, y + 2.600, 37.500, y); g.stroke(); }
    g.strokeStyle = AN_UMRISS;
    g.lineWidth = 4.2;
    g.beginPath();
    g.moveTo(12, 34);
    g.quadraticCurveTo(5.500, 31, 9.500, 25);
    g.lineTo(15, 23);
    g.stroke();
    g.strokeStyle = '#c6d0da';
    g.lineWidth = 2.200;
    g.stroke();
    // Flasche mit Milch
    const w = g.createLinearGradient(36, 0, 56, 0);
    w.addColorStop(0, '#dfe6ee');
    w.addColorStop(0.35, '#ffffff');
    w.addColorStop(1, '#c4d0de');
    anPoly(g, [[37, 36], [41, 31], [42, 27], [42, 23], [51, 23], [51, 27], [52, 31], [56, 36], [56, 54], [54, 57], [39, 57], [37, 54]], w, AN_UMRISS, 1.6);
    anPoly(g, [[41, 19.500], [52, 19.500], [52.500, 24], [40.500, 24]], '#d8584a', AN_UMRISS, 1.3);
    anPoly(g, [[40, 41], [53, 41], [53, 50], [40, 50]], '#7fb4e4', 'rgba(40,70,110,.6)', 0.9);
    anOval(g, 46.500, 45.500, 3.300, 2.700, '#fffdf6');
    anOval(g, 44, 43.800, 1.300, 1, '#3a2a22');
    anOval(g, 48.400, 46.600, 1.500, 1.100, '#3a2a22');
    g.strokeStyle = 'rgba(255,255,255,.95)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(39.600, 38);
    g.lineTo(39.600, 53);
    g.stroke();
  };
}

// === Rechnen ===============================================================================================================
const zaHofTeil = (Z) => (Z.bau || []).find((e) => e[0] === 'hof') || null;
// Grundfläche [x, y, Breite, Tiefe] (gedreht steht er längs)
const zaHofKasten = (e) => { const [w, h] = zgMass(zgSt('hof'), e[3]); return [e[1], e[2], w, h]; };
// höchste Stufe, die es bei dieser Mainbase gibt (0: noch gar keinen Hof)
const zaHofBei = (mb) => HOF.mb.filter((m) => m <= mb).length;
const zaHofLager = (st) => HOF.std[st - 1].map((n) => n * HOF.lager);
// Was liegt im Lager? { st, std, max, menge: [Eier, Honig, Milch], summe, k (0–1), voll, bis (ms bis alles voll ist) }
function zaHof(Z, now = Date.now()) {
  if (!Z || !Z.hof) return null;
  const [st, t] = Z.hof;
  const std = HOF.std[st - 1];
  const max = zaHofLager(st);
  const h = Math.max(0, now - t) / 3600000;
  const roh = std.map((n, i) => Math.min(max[i], (Z.hof[2 + i] || 0) + h * n));
  const menge = roh.map((v) => Math.floor(v + 1e-6));
  const ganz = max.reduce((a, v) => a + v, 0);
  const da = roh.reduce((a, v) => a + v, 0);
  const rest = Math.max(...std.map((n, i) => (n ? (max[i] - roh[i]) / n : 0)));
  return { st, std, max, menge, summe: menge.reduce((a, v) => a + v, 0), k: da / ganz, voll: da >= ganz - 1e-6, bis: rest * 3600000 };
}
// Gelegtes bis zu einem Zeitpunkt festhalten (vor dem Leeren und vor einer neuen Stufe)
function zaHofRechnen(Z, bis) {
  const [st, t] = Z.hof;
  if (bis <= t) return;
  const h = (bis - t) / 3600000;
  const max = zaHofLager(st);
  Z.hof = [st, bis].concat(HOF.std[st - 1].map((n, i) => Math.min(max[i], (Z.hof[2 + i] || 0) + h * n)));
}
// aus zaPruefen: eigener Stand oder der des Gastgebers (rel: Zeit als Abstand zu jetzt)
function zaHofPruefen(d, bau, now, rel) {
  if (!bau.some((e) => e[0] === 'hof')) return null;
  const g = d && Array.isArray(d.hof) ? d.hof : [];
  const st = Number.isInteger(g[0]) && g[0] >= 1 ? Math.min(g[0], hofMax) : 1;
  const t = Number.isFinite(g[1]) ? g[1] + rel : now;
  return [st, t > 0 ? t : now].concat(zaHofLager(st).map((m, i) => (Number.isFinite(g[2 + i]) && g[2 + i] > 0 ? Math.min(g[2 + i], m) : 0)));
}
const zaHofPaket = (Z, now) => (Z.hof ? [Z.hof[0], Math.round(Z.hof[1] - now)].concat(Z.hof.slice(2).map((v) => +(+v || 0).toFixed(2))) : null);
// Bild des Hofs: 'L<Stufe>F<Füllung 0–3>' (hoRoof, zuhause-hof.js): schon nach den ersten Stunden liegt etwas auf dem Tisch
function zaHofBild(Q) {
  const H = zaHof(Q);
  return H ? `L${H.st}F${H.summe < 1 ? 0 : H.k < 0.17 ? 1 : H.k < 0.42 ? 2 : 3}` : 'L1F2';
}
// „12 Eier, 3 Honig und 2 Milch“; auch für die Menge je Stunde
function zaHofText(L) {
  const T = L.map((n, i) => (n ? `${zhGold(n)} ${i || n !== 1 ? HOF.namen[i] : 'Ei'}` : '')).filter(Boolean);
  return T.length > 1 ? T.slice(0, -1).join(', ') + ' und ' + T[T.length - 1] : T[0] || 'nichts';
}
// Verkaufswert dessen, was im Lager liegt (beim Abreißen wird es verkauft)
const zaHofWert = (Z) => { const H = zaHof(Z); return H ? H.menge.reduce((a, n, i) => a + n * fangPreis(fangDef(HOF.ware[i])), 0) : 0; };

function zaHofLeeren() {
  const p = game.player;
  const Z = zhState(p);
  const H = zaHof(Z);
  if (!H || H.summe < 1) return zaNein('Auf dem Bauernhof liegt noch nichts bereit.');
  const now = Date.now();
  zaHofRechnen(Z, now);
  Z.hof[1] = Math.max(Z.hof[1], now);
  H.menge.forEach((n, i) => {
    if (!n) return;
    Z.hof[2 + i] = Math.max(0, Z.hof[2 + i] - n);
    fangAdd(p, HOF.ware[i], n);
  });
  Z.hofSum = Math.min(1e12, (Number.isFinite(Z.hofSum) ? Z.hofSum : 0) + H.summe);
  const e = zaHofTeil(Z);
  if (e && zaDaheim(p)) {
    const R = zhRect(zuMeinS());
    const [ex, ey, w, h] = zaHofKasten(e);
    const x = (R.cx + ex + w / 2) * TILE;
    const y = (R.cy + ey + h * 0.6) * TILE;
    const F = [['#fffaf0', '#f3dfc4', '#e2b98c'], ['#ffc93c', '#f2a81c', '#ffe9a0'], ['#ffffff', '#dfe9f4', '#c4d8ee']];
    H.menge.forEach((n, i) => {
      if (!n) return;
      if (typeof particles === 'function') particles(x + (i - 1) * 26, y, { count: Math.min(18, 6 + n), color: F[i], angle: -Math.PI / 2, spread: 1.3, speed: [60, 150], life: [0.5, 1], size: [2.2, 4], drag: 0.8, jitter: 20, gravity: 240 });
      if (typeof addText === 'function') addText(x + (i - 1) * 46, y - 34 - (i % 2) * 14, `+${zhGold(n)} ${i || n > 1 ? HOF.namen[i] : 'Ei'}`, 'gold');
    });
  }
  if (typeof anTon === 'function') anTon('beute', { vol: 0.4 }, 'item');
  zhMsg(`Bauernhof · ${zaHofText(H.menge)} eingesammelt (im Vorrat).`);
  zaNeu();
  return true;
}
function zaHofAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  if (!Z.hof) return zaNein('Du hast noch keinen Bauernhof.');
  const st = Z.hof[0];
  if (st >= hofMax) return zaNein('Der Bauernhof hat schon die höchste Stufe.');
  if (zaJob(Z, 'hf')) return zaNein('Am Bauernhof wird schon gebaut.');
  if (st >= zaHofBei(zaMb(Z))) return zaNein(`Bauernhof Stufe ${st + 1} gibt es ab Mainbase Stufe ${HOF.mb[st]}.`);
  const gold = HOF.gold[st];
  const G = zaGeht(p, Z, gold);
  if (G) return zaNein(G);
  zaAuftrag(p, Z, { a: 'hf', z: st + 1 }, gold, HOF.s[st]);
  const e = zaHofTeil(Z);
  zaBauBeginn(e ? zaHofKasten(e) : null);
  return true;
}
// Neuer Hof gesetzt (Baukasten)
function zaHofNeu(Z) {
  const e = Date.now() + HOF.s[0] * 1000;
  Z.hof = [1, e, 0, 0, 0];
  Z.jobs = zaJobs(Z).filter((J) => J.a !== 'hf').concat([{ a: 'hf', z: 1, s: Date.now(), e, g: 0 }]);
}
// Auftrag fertig (zaFertig)
function zaHofFertig(Z, J) {
  if (!Z.hof) return null;
  zaHofRechnen(Z, J.e);
  if (J.z > 1) Z.hof[0] = Math.min(hofMax, J.z);
  const e = zaHofTeil(Z);
  const st = Z.hof[0];
  return { titel: J.z > 1 ? `Bauernhof Stufe ${st}` : 'Bauernhof fertig', text: `${zaHofText(HOF.std[st - 1])} in der Stunde`, ort: e ? zaHofKasten(e) : null, st, max: hofMax, look: J.z > 1 && ZA_LOOK.hf.includes(st) };
}

// === Karte beim Antippen ===================================================================================================
// Angaben für zaInfo
function zaHofInfo(Z) {
  const H = zaHof(Z) || { st: 1, std: HOF.std[0], max: zaHofLager(1), menge: [0, 0, 0], summe: 0, k: 0, voll: false, bis: 0 };
  const N = HOF.std[H.st];
  return {
    a: 'hf', name: 'Bauernhof', st: H.st, max: hofMax, unter: `${zaHofText(H.std)} je Stunde`, bild: ['hof:' + zaHofBild(Z)], job: zaJob(Z, 'hf'), hof: H,
    zeilen: HOF.namen.map((n, i) => [n + ' je Stunde', H.std[i], N && N[i]]).filter((z) => z[1] || z[2]).concat([['Lager', `${HOF.lager} Stunden`]]),
    neu: HOF.neu[H.st + 1] ? [HOF.neu[H.st + 1]] : [],
    n: N ? { st: H.st + 1, name: '', gold: HOF.gold[H.st], s: HOF.s[H.st], zu: H.st >= zaHofBei(zaMb(Z)) ? `ab Mainbase Stufe ${HOF.mb[H.st]}` : '' } : null
  };
}
const HOF_KARTE = { css: false };
function zaHofCss() {
  if (HOF_KARTE.css) return;
  HOF_KARTE.css = true;
  const s = document.createElement('style');
  s.textContent = `.za-hof{display:flex;gap:6px;margin:2px 0 6px}
.za-hof span{flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;padding:3px 6px;border-radius:9px;background:rgba(20,13,8,.42);box-shadow:inset 0 0 0 1px rgba(255,226,160,.16);font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
.za-hof img{width:26px;height:26px;flex:none;margin:-2px 0}
.za-hof small{opacity:.62;font-weight:600;font-size:.82em}
.za-hof .null{opacity:.45}
#zaKarte.handy .za-hof{margin:0 0 5px;justify-content:center}
#zaKarte.handy .za-hof span{flex:0 1 auto;min-width:72px;padding:2px 8px}
#zaKarte.handy .za-hof img{width:22px;height:22px}`;
  document.head.appendChild(s);
}
// Drei Schildchen: was liegt bereit (Zahlen ändern sich laufend, zaHofLive)
function zaHofLagerHtml(H) {
  zaHofCss();
  return '<div class="za-hof">' + HOF.ware.map((id, i) => (H.std[i] || H.menge[i] ? `<span title="${HOF.namen[i]}"><img alt="${HOF.namen[i]}" src="${fangIconUrl(id)}"><b data-za-live="h${i}"></b><small>/ ${H.max[i]}</small></span>` : '')).join('') + '</div>';
}
const zaHofBalkenHtml = () => '<div class="za-bar gold"><i data-za-live="hk"></i><span data-za-live="ht"></span></div>';
// set aus zaKarteLive
function zaHofLive(H, set) {
  H.menge.forEach((n, i) => set('h' + i, String(n)));
  set('hk', H.k, true);
  set('ht', H.voll ? 'Lager voll' : `Lager voll in ${zaUhr(H.bis)}`);
}
const ZA_EI = '<svg viewBox="0 0 24 24" class="za-ei" aria-hidden="true" style="width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:.3em"><path d="M12 2.500c4 0 7 6.300 7 11.200 0 4.700-3 7.800-7 7.800s-7-3.100-7-7.800C5 8.800 8 2.500 12 2.500z" fill="#fff4e0" stroke="#5a3a1e" stroke-width="1.600"/><path d="M8.300 12.500c.300-2.600 1.300-4.900 2.500-6.100" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>';
if (typeof ZHI !== 'undefined' && typeof zhiSvg === 'function') {
  ZHI.ei = zhiSvg('<ellipse class="o" cx="24" cy="36" rx="21" ry="9" fill="#a8762f"/><path class="o" fill="#f8d2ac" d="M14 13c5 0 9 8 9 14s-4 9-9 9-9-3-9-9 4-14 9-14z"/><path class="o" fill="#fff4e0" d="M30 7c6 0 11 9.500 11 17s-5 11-11 11-11-3.500-11-11S24 7 30 7z"/><path class="hl" d="M24 21c.6-4 2-7 4-9"/>' +
    '<path class="o" fill="#e0b04c" d="M3 35c6 3 13 4.500 21 4.500S39 38 45 35c0 6-9 10-21 10S3 41 3 35z"/><path class="d" d="M9 39l5 3M18 41l4 2.500M28 43.500l5-3M37 41l4-3"/>');
}

// === Blase über dem Hof: ein Ei, sobald etwas bereitliegt (wie die Münze über der Goldmine) ================================
// Ist etwas zu holen? Erst nach einer halben Stunde, damit die Blase nicht gleich nach dem Einsammeln wieder da ist
const zaHofReif = (Z) => { const H = Z.hof && !zaJob(Z, 'hf') && zaHofTeil(Z) ? zaHof(Z) : null; return H && H.summe && (H.voll || H.k * HOF.lager >= 0.5) ? H : null; };
function zaHofBlase(ctx, x, y, voll) {
  zaBlase(ctx, x, y, voll);
  hofEiMalen(ctx, x, y - 21.5, 11.5, 0.12, ['#ffffff', '#fbead2', '#cf9f70'], 1.6);
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath();
  ctx.ellipse(x - 3.2, y - 26.5, 1.6, 3.2, 0.5, 0, 7);
  ctx.fill();
}

// === 3D: Tiere je Bild =====================================================================================================
const HOF_AN = { aus: false };
// Im Überfall sind die Tiere im Stall: k geht in einer halben Sekunde auf 0, dabei stiebt Staub
function hoDa(pr, t) {
  const weg = typeof ZUL !== 'undefined' && ZUL && ZUL.ph === 'lauf';
  const dt = Math.min(0.1, Math.max(0, t - (pr.hoT == null ? t : pr.hoT)));
  pr.hoT = t;
  if (pr.hoK == null) pr.hoK = weg ? 0 : 1;
  pr.hoK = weg ? Math.max(0, pr.hoK - dt * 2.2) : Math.min(1, pr.hoK + dt * 1.6);
  return pr.hoK;
}
const hoBaustelle = (g, pr) => g.props.some((q) => q.type === 'zhgeruest' && Math.abs(q.x - pr.x) < 8 && Math.abs(q.y - pr.y) < 90);
function hoTick3(h, t, low) {
  const w = game.world;
  if (!w || !w.zg) return;
  for (const g of w.zg) {
    const pr = g && g.props.find((q) => q.type === 'zhhof');
    if (!pr || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 220))) continue;
    const [st, f] = hoRoof(pr.roof);
    const baut = hoBaustelle(g, pr);
    const da = baut ? 0 : hoDa(pr, t);
    const x = pr.x * U3;
    const z = (pr.y - 0.25 * TILE) * U3;
    const rot = pr.rot || 0;
    const [cs, sn] = [Math.cos(rot), Math.sin(rot)];
    const X = (a, c) => x + (a * cs + c * sn) * HO_G;
    const Z = (a, c) => z + (c * cs - a * sn) * HO_G;
    const Y = (v) => v * HO_G;
    if (da > 0) for (const art of ['schar', 'vieh']) {
      const m = hoModell3(art, st, !low);
      if (!m) continue;
      const o = fx3Own(h, (low ? 'L' : '') + m.key + ':' + HOT.gen, () => hoFigur3(art, st, low));
      o.position.set(x, 0, z);
      o.rotation.set(0, rot, 0);
      o.scale.setScalar(HO_G);
      hoLage3(o.userData.ho, t + (pr.x % 11), st, hoGlatt(da));
    }
    if (low) continue;
    if (da > 0 && da < 1) for (let i = 0; i < 6; i++) {
      const [a, c] = [-1.0 + (i % 3) * 0.85, 0.1 + (i > 2 ? 0.6 : 0)];
      ztRauch(h, X(a, c), Y(0.12 + 0.25 * (1 - da)), Z(a, c), Y(0.34 + 0.3 * (1 - da)), '#d9cba8', 0.34 * Math.sin(Math.PI * da));
    }
    // nachts leuchten die Laternen an Tor und Scheune
    const nacht = V3.nightK || 0;
    if (nacht > 0.05 && st >= 5) {
      const p = 0.5 + 0.3 * Math.sin(t * 8.3) + 0.2 * Math.sin(t * 14.7);
      for (const [a, y, c, r] of [[-0.51, 0.72, 1.45, 1.15], [0.51, 0.72, 1.45, 1.15], [0.39, 0.5, -0.12, 1.4]]) ztGlow(h, X(a, c), Y(y), Z(a, c), r, '#ffae4a', (0.42 + 0.1 * p) * nacht);
    }
    // Stufe 10: das goldene Ei blitzt
    if (st >= 10 && !baut) for (let i = 0; i < 3; i++) {
      const u = (t * 0.42 + i / 3) % 1;
      const n = Math.floor(t * 0.42 + i / 3) * 3 + i;
      ztFunke(h, X((zuHash(n, 5) - 0.5) * 0.16, 1.5), Y(1.1 + zuHash(n, 6) * 0.17), Z((zuHash(n, 5) - 0.5) * 0.16, 1.5), 0.18 * Math.sin(u * Math.PI), '#fff3c0', Math.sin(u * Math.PI));
    }
    // volle Honigwaben glänzen
    if (st >= 3 && f >= 2 && !baut) {
      const u = (t * 0.3) % 1;
      const n = Math.floor(t * 0.3);
      const K = HOF_BAU.beuten.filter((q) => st >= q[3]);
      const [a, c] = K[n % K.length];
      ztFunke(h, X(a + 0.12, c + 0.1), Y(0.34), Z(a + 0.12, c + 0.1), 0.12 * Math.sin(u * Math.PI), '#ffd96a', 0.8 * Math.sin(u * Math.PI));
    }
  }
}
if (typeof ztTuerme3 === 'function') {
  const _hoTuerme3 = ztTuerme3;
  // eslint-disable-next-line no-global-assign
  ztTuerme3 = function (h, t, low) {
    _hoTuerme3(h, t, low);
    if (HOF_AN.aus) return;
    try { hoTick3(h, t, low); } catch (err) { HOF_AN.aus = true; console.warn('Bauernhof:', err); }
  };
}
// Tiere, die still stehen: Bild im Laden, Stück in der Hand, Karte. Je Zweck nur eine Gruppe, sie wird weiterverwendet
const HO_STEHT = { gen: -1, m: new Map() };
function hoStehend3(st, zweck, low) {
  if (HO_STEHT.gen !== (V3.ctxGen || 0)) { HO_STEHT.m.clear(); HO_STEHT.gen = V3.ctxGen || 0; }
  const key = zweck + (low ? 'L' : '') + st;
  let G = HO_STEHT.m.get(key);
  if (!G) {
    G = new THREE.Group();
    G.scale.setScalar(HO_G);
    for (const f of hoTiere3(st, low)) {
      hoLage3(f.userData.ho, 3.3, st);
      G.add(f);
    }
    HO_STEHT.m.set(key, G);
  }
  return G;
}

// === 3D: Schatten am Boden =================================================================================================
// Stall, Scheune, Baum, Schober, Zaun, Kästen mit ihrer echten Form (PROP_CASTER3: kein eigener Fleck, nur damit der Boden nach einem
// Umbau neu gemalt wird); bei „Niedrig“ drei weiche Flecken (shadowCasters)
if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhhof = [0, 0.01, 0];
function hoWirft3(out, x, z, st, rot) {
  const r = Math.round((rot || 0) / (Math.PI / 2)) & 3;
  const O = (px, pz) => { const [a, c] = zuUm(px * HO_G, pz * HO_G, r); return [x + a, z + c]; };
  const t = hoForm(st);
  const K = 0.42;
  const S3 = ([px, y, pz]) => { const [a, c] = O(px, pz); return [a + SUN_DX * y * HO_G, c + SUN_DZ * y * HO_G]; };
  const huelle = (L, k = K) => shdBox3(out, L.map(S3), 0, k);
  const stab = (a, c, w) => shdSeg3(out, ...S3(a), ...S3(c), w * 0.5 * HO_G, K);
  const kasten = (px, pz, a, c, y0, y1, k = K) => { const L = []; for (const sx of [-a, a]) for (const sz of [-c, c]) L.push([px + sx, y0, pz + sz], [px + sx, y1, pz + sz]); huelle(L, k); };
  const saum = (px, pz, a, c) => shdBox3(out, ztViereck(...O(px, pz), (r & 1 ? c : a) * HO_G, (r & 1 ? a : c) * HO_G), 0, 0.3, 0.07);
  // Stall auf Stelzen: Körper und Dach schweben, darunter die Beine
  const S = HOF_BAU.stall;
  const h1 = t >= 3 ? 0.75 : 0.71;
  const rise = t === 1 ? 0.34 : 0.3;
  kasten(S.x, S.z, 0.46, 0.3, 0.27, h1);
  huelle([[S.x - 0.56, h1, S.z - 0.4], [S.x + 0.56, h1, S.z - 0.4], [S.x + 0.56, h1, S.z + 0.4], [S.x - 0.56, h1, S.z + 0.4], [S.x - 0.56, h1 + rise, S.z], [S.x + 0.56, h1 + rise, S.z]]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stab([S.x + sx * 0.4, 0, S.z + sz * 0.24], [S.x + sx * 0.4, 0.27, S.z + sz * 0.24], 0.06);
  saum(S.x, S.z, 0.44, 0.28);
  // Heuschober oder Scheune
  const B = HOF_BAU.scheune;
  if (t < 3) {
    const g = st >= 2 ? 1.06 : 0.82;
    const P = [];
    for (let i = 0; i < 8; i++) for (const [q, y] of [[0.45, 0.05], [0.44, 0.28], [0.2, 0.74]]) P.push([1.02 + Math.cos(i * 0.785) * q * g, y * g, -0.74 + Math.sin(i * 0.785) * q * g]);
    huelle(P);
    shdBox3(out, ztVieleck(...O(1.02, -0.74), 0.46 * g * HO_G, 8), 0, 0.3, 0.07);
    if (st >= 2) kasten(0.44, -0.78, 0.2, 0.28, 0, 0.3);
  } else {
    const g = st >= 9 ? 1 : st >= 7 ? 0.97 : 0.92;
    const W = 0.71 * g + 0.09;
    const L = [];
    for (const sz of [-0.62, 0.62]) for (const [a, y] of [[-W, 0], [W, 0], [-W, 0.57 * g], [W, 0.57 * g], [-W * 0.6, 1.02 * g], [W * 0.6, 1.02 * g], [0, 1.22 * g]]) L.push([B.x + a, y, B.z + sz]);
    huelle(L);
    saum(B.x, B.z, 0.72, 0.57);
    if (st >= 9) kasten(1.72, -1.16, 0.15, 0.15, 0, 1.2);
  }
  // Baum
  const A = HOF_BAU.baum;
  const bg = 0.5 + 0.035 * st;
  stab([A.x, 0, A.z], [A.x, 0.9 * bg, A.z], 0.09);
  for (const [a, y, c, q] of [[0, 1.45, 0, 0.42], [0.38, 1.25, 0.12, 0.33], [-0.38, 1.22, 0.1, 0.34], [0.04, 1.2, 0.36, 0.33], [0.06, 1.25, -0.34, 0.34]]) {
    const [px, pz] = S3([A.x + a * bg, y * bg, A.z + c * bg]);
    shdBox3(out, ztVieleck(px, pz, q * bg * 1.05 * HO_G, 8), 0, K);
  }
  // Tisch, Bienenkästen, Trog
  kasten(HOF_BAU.tisch.x, HOF_BAU.tisch.z, 0.42, 0.2, 0.2, 0.36);
  for (const [a, c, , ab] of HOF_BAU.beuten) if (st >= ab) { kasten(a, c, 0.14, 0.12, 0.05, 0.42); saum(a, c, 0.15, 0.13); }
  if (st >= 4) kasten(HOF_BAU.trog.x, HOF_BAU.trog.z, 0.3, 0.11, 0, 0.18);
  // Zaun: Pfosten und zwei Latten je Feld, der Torbogen
  for (const [ax, az, cx, cz] of hoFelder()) {
    stab([ax, 0, az], [ax, 0.38, az], 0.06);
    for (const y of [0.13, 0.29]) stab([ax, y, az], [cx, y, cz], 0.045);
  }
  if (t >= 2) {
    for (const s of [-1, 1]) stab([s * 0.38, 0, 1.42], [s * 0.38, 0.98, 1.42], 0.08);
    stab([-0.55, 1.01, 1.42], [0.55, 1.01, 1.42], 0.08);
  }
}
if (typeof shadowCasters === 'function') {
  const _hoEcken = shadowCasters;
  // eslint-disable-next-line no-global-assign
  shadowCasters = function (x0, y0, x1, y1) {
    const out = _hoEcken(x0, y0, x1, y1);
    const w = game.world;
    if (w && w.zg) for (const g of w.zg) {
      const pr = g && g.props.find((q) => q.type === 'zhhof');
      if (!pr) continue;
      const [x, z] = [pr.x * U3, pr.y * U3 - 0.25];
      if (x < x0 - 4 || x > x1 + 4 || z < y0 - 4 || z > y1 + 4) continue;
      const r = Math.round((pr.rot || 0) / (Math.PI / 2)) & 3;
      for (const [q, h, R, k] of [[HOF_BAU.stall, 0.7, 0.75, 0.36], [HOF_BAU.scheune, 0.95, 1.1, 0.4], [HOF_BAU.baum, 1.2, 0.65, 0.3]]) {
        const [a, c] = zuUm(q.x * HO_G, q.z * HO_G, r);
        out.push(x + a + SUN_DX * h, z + c + SUN_DZ * h, R, k, x + a, z + c, R * 0.6, k * 0.6);
      }
    }
    return out;
  };
}
if (typeof shadeCasters3 === 'function' && typeof shdBox3 === 'function') {
  const _hoWerfer = shadeCasters3;
  // eslint-disable-next-line no-global-assign
  shadeCasters3 = function (x0, y0, x1, y1) {
    const out = _hoWerfer(x0, y0, x1, y1);
    const w = game.world;
    if (w && w.zg) for (const g of w.zg) {
      const pr = g && g.props.find((q) => q.type === 'zhhof');
      if (!pr) continue;
      const [x, z] = [pr.x * U3, pr.y * U3 - 0.25];
      if (x > x0 - 5 && x < x1 + 5 && z > y0 - 5 && z < y1 + 5) hoWirft3(out, x, z, hoRoof(pr.roof)[0], pr.rot);
    }
    return out;
  };
}
