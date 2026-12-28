'use strict';
// Zuhause, Teil 13 (seit 16.59): Mainbase mit zwanzig Stufen, Bauzeiten mit Bauarbeitern, Goldmine mit zwanzig Stufen, Wasserblöcke –
// und alles lässt sich antippen und gleich verbessern (Regeln, Spielstand und Karte; Aussehen in zuhause-werk.js)
//
// Mainbase: Das Haus ist das Herz des Zuhauses. Stufe 1 ist eine kleine Hütte (4 × 4 Kacheln). Mit jeder Stufe wird sie
//   schöner, hält mehr aus und erlaubt mehr und bessere Türme, Mauern und Goldminen. Seit 16.64 sind es zwanzig Stufen statt
//   zehn, und das Haus bleibt klein (höchstens 6 × 6 statt 14 × 10). Jede Stufe ab der zweiten braucht auch eine Stufe der
//   eigenen Figur (zaLv): die zwanzigste gibt es ab Stufe 80. (Bis 16.58 gab es die freie Größe, und die Wohnstufe schaltete
//   Türme und Mauern frei; sie zählt jetzt nur noch für Möbel und fürs Ausruhen.)
// Bauzeit: Jeder Ausbau kostet nur Gold und dauert: die ersten Stufen 10 und 20 Sekunden, die letzten Stunden. Jeder Bau
//   braucht einen Bauarbeiter (ZA.bauer je Mainbase-Stufe). Solange gebaut wird, bleibt alles auf der alten Stufe in Betrieb.
//   Gebaut wird auch weiter, wenn man weg ist (gemerkt ist der Zeitpunkt).
// Goldmine: sammelt von selbst Gold, auch wenn man nicht spielt, bis ihr Lager voll ist (ZA.mine.lager Stunden).
// Wasserblock: wie in Minecraft tränkt Wasser die Erde daneben: jeder Block (und jede Kachel gemaltes Wasser) bis zu fünf
//   Pflanzkästen – die nächsten zuerst, von einem Kasten zum angrenzenden weiter.
//
// Spielstand (p.zuhause): mb (Stufe der Mainbase; mb20 dieselbe Zahl, fehlt sie, ist der Stand von vor 16.64: zaUmrechnen), mbG (Gold, das darin steckt), gm [Stufe, seit (ms), Rest] der Goldmine (sie selbst steht in bau),
//   jobs [{ a, z, s, e, g, x?, y?, hs? }] – a: 'mb' Mainbase, 'ms' alle Mauern, 'gm' Goldmine, 'hf' Bauernhof, 't' Turm auf (x, y);
//   z: Zielstufe (1 = Neubau); s, e: Beginn und Ende (ms); g: bezahltes Gold; hs: Platz der Mainbase nach dem Ausbau
// Besuch: dasselbe geht mit dem Land mit (zgPaket), die Zeiten als Abstand zu jetzt (rel), damit keine falsche Uhr stört.

const ZA = {
  // Preise (seit 16.70 deutlich höher): was eine Stunde Farmen auf dem Level einbringt, ab dem es die Stufe gibt (zaLv; docs/gold-beute.md),
  // mal eine Zahl, die mit jeder Stufe wächst – am Anfang Minuten, Stufe 10 gut zwei Stunden, Stufe 20 knapp fünfzehn.
  // Türme, Mauern, Mine, Hof und Fähigkeiten steigen genauso (docs/zuhause.md, Teil 24)
  // w × h: Außenmaß; gold und s: Preis und Sekunden bis zu dieser Stufe. Zwei Stufen teilen sich einen Baustoff (ZF_STOFF, zfStoffAb in
  // zuhause-baustoff.js): die ungerade bringt ihn, die gerade neuen Schmuck am Haus (zwGrad in zuhause-werk.js)
  base: [
    { name: 'Holzhütte', w: 4, h: 4, gold: 0, s: 10 },
    { name: 'Blockhütte', w: 4, h: 4, gold: 800, s: 15 },
    { name: 'Bretterhaus', w: 4, h: 4, gold: 2500, s: 20 },
    { name: 'Landhaus', w: 4, h: 4, gold: 6000, s: 40 },
    { name: 'Fachwerkhaus', w: 6, h: 4, gold: 14000, s: 60 },
    { name: 'Gutshaus', w: 6, h: 4, gold: 30000, s: 150 },
    { name: 'Steinhaus', w: 6, h: 4, gold: 60000, s: 300 },
    { name: 'Rittersitz', w: 6, h: 4, gold: 110000, s: 600 },
    { name: 'Backsteinhaus', w: 6, h: 5, gold: 170000, s: 900 },
    { name: 'Backsteinburg', w: 6, h: 5, gold: 250000, s: 1800 },
    { name: 'Eisenfeste', w: 6, h: 5, gold: 350000, s: 2700 },
    { name: 'Eisenburg', w: 6, h: 5, gold: 470000, s: 4500 },
    { name: 'Stahlburg', w: 6, h: 5, gold: 620000, s: 7200 },
    { name: 'Stahlbastion', w: 6, h: 6, gold: 800000, s: 10800 },
    { name: 'Marmorschloss', w: 6, h: 6, gold: 1000000, s: 14400 },
    { name: 'Königsschloss', w: 6, h: 6, gold: 1300000, s: 21600 },
    { name: 'Goldpalast', w: 6, h: 6, gold: 1650000, s: 28800 },
    { name: 'Kaiserpalast', w: 6, h: 6, gold: 2050000, s: 36000 },
    { name: 'Seelenpalast', w: 6, h: 6, gold: 2500000, s: 43200 },
    { name: 'Thron der Seelen', w: 6, h: 6, gold: 3000000, s: 57600 }
  ],
  bauer: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5],
  // Bauzeit in Sekunden bis zur Stufe (Stelle 0: Neubau)
  turm: [10, 15, 20, 30, 45, 60, 90, 150, 240, 420, 600, 900, 1200, 1800, 2400, 3000, 3600, 4500, 5400, 7200],
  mauer: [0, 20, 60, 300, 900, 2700, 7200, 14400],
  mine: {
    // seit 16.70 bringt sie ab Stufe 3 mehr und kostet mehr; alt: Preise bis 16.69 (fürs Abreißen, zaBauWert)
    std: [100, 160, 240, 340, 460, 600, 770, 960, 1180, 1420, 1700, 2050, 2450, 2900, 3450, 4050, 4750, 5600, 6600, 8000],
    gold: [500, 1000, 2000, 4000, 7000, 12000, 19000, 28000, 40000, 55000, 78000, 105000, 140000, 180000, 230000, 300000, 380000, 480000, 620000, 800000],
    alt: [500, 800, 1400, 2400, 3800, 5800, 8500, 12000, 16000, 21000, 30000, 38000, 50000, 62000, 80000, 100000, 125000, 155000, 210000, 300000],
    s: [10, 20, 40, 90, 180, 300, 480, 720, 1200, 1800, 2700, 3600, 5400, 7200, 10800, 14400, 18000, 21600, 25200, 28800],
    lager: 24
  },
  // ein Wasserblock: so viele Kästen, höchstens so weit weg (Kacheln dazwischen)
  wasser: { beete: 5, weit: 3 }
};
const zaKlemm = (v, a, b) => Math.max(a, Math.min(b, v));
const zaBase = (n) => ZA.base[zaKlemm(n | 0, 1, ZA.base.length) - 1];
const zaMb = (Z) => zaKlemm((Z && Z.mb) | 0, 1, ZA.base.length);
const zaBauer = (Z) => ZA.bauer[zaMb(Z) - 1];
const zaHausHp = (mb) => ZU.haus.hp + ZU.haus.proWs * mb;
// Gold, das in Mainbase (Z.mbG), Goldmine und Bauernhof steckt: Abreißen gibt die Hälfte davon zurück (zgWert). Mine und Hof zählen nur
// halb und mit den Preisen bis 16.69 (alt): Niemand soll mehr herausbekommen, als er damals bezahlt hat
const zaBauWert = (Z) => (Z.hs ? Z.mbG || 0 : 0) + (Z.gm && zaMineTeil(Z) ? ZA.mine.alt.slice(1, Z.gm[0]).reduce((a, g) => a + g, 0) / 2 : 0) +
  (Z.hof && zaHofTeil(Z) ? HOF.alt.slice(1, Z.hof[0]).reduce((a, g) => a + g, 0) / 2 : 0);
// höchste Stufe der Goldmine: immer eine über der Mainbase
const zaMineBei = (mb) => Math.min(ZA.mine.std.length, mb + 1);
const zaMineMax = (Z) => zaMineBei(zaMb(Z));
// So viele Stufen braucht die eigene Figur für diese Stufe der Mainbase (seit 16.64): Stufe 12 ab 48, 15 ab 60, 20 ab 80. Wer
// schon weiter war, behält sein Haus
const zaLv = (n) => (n < 5 ? [0, 10, 10, 12, 16][Math.max(0, n)] : n * 4);
const zaLvFehlt = (p, n) => (p && p.level < zaLv(n) ? zaLv(n) : 0);

// === Umrechnen: aus zehn Stufen werden zwanzig, aus dem großen Haus ein kleines (seit 16.64) ================================
// Bis 16.63 hatte die Mainbase zehn Stufen und war am Ende 14 × 10 Kacheln groß. Aus Stufe n wird 2n − 1: derselbe Baustoff, und was
// freigeschaltet war, bleibt es. Das Haus schrumpft um seine Tür herum, die Möbel rücken zusammen; was nicht mehr hineinpasst, wird zum
// vollen Preis zurückgezahlt (mbNeu, zaNeuesHaus). Gilt auch für Gastgeber mit einer älteren Version (zgPaketPruefen)
const ZA_MASS10 = [[4, 4], [6, 4], [6, 5], [8, 6], [8, 7], [10, 7], [10, 8], [12, 8], [12, 9], [14, 10]];
const zaAltStufe = (hs) => ZA_MASS10.reduce((n, [w, h], i) => (hs[2] >= w && hs[3] >= h ? i + 1 : n), 1);
function zaUmrechnen(d) {
  if (!d || typeof d !== 'object' || Number.isInteger(d.mb20)) return d;
  const Q = Object.assign({}, d, { mb20: 1 });
  const hs = Array.isArray(d.hs) && d.hs.length >= 4 && d.hs.slice(0, 4).every(Number.isInteger) ? d.hs : null;
  if (!hs) return Q;
  // Häuser von vor 16.59 hatten keine Stufe, nur eine Größe (höchstens Stufe 6 von zehn)
  const ohne = !(Number.isInteger(d.mb) && d.mb >= 1);
  const n = ohne ? Math.min(6, zaAltStufe(hs)) : Math.min(ZA_MASS10.length, d.mb);
  if (ohne) Q.mbG = zgHausWert(hs);
  Q.mb20 = 2 * n - 1;
  const rest = hs.slice(4);
  const klein = (B) => [Math.min(hs[2], B.w), Math.min(hs[3], B.h)];
  const [w, h] = klein(zaBase(Q.mb20));
  // die Haustür bleibt, wo sie ist
  const an = (A, b, t) => [A[0] + zgHausTuer(A) - zgHausTuer([0, 0, b, t].concat(rest)), A[1] + A[3] - t, b, t];
  Q.hs = an(hs, w, h).concat(rest);
  // bleibt das Haus, wie es war, bleibt auch darin alles stehen
  const M = hs[2] > w || hs[3] > h ? zaMoebelRuecken(Array.isArray(d.bau) ? d.bau : [], hs, Q.hs) : { bau: d.bau, gold: 0, weg: 0 };
  Q.bau = M.bau;
  // Wird gerade an ihr gebaut, geht es mit derselben Restzeit weiter
  Q.jobs = (Array.isArray(d.jobs) ? d.jobs : []).map((J) => {
    if (!J || J.a !== 'mb' || !(J.z > 1)) return J;
    const z = 2 * Math.min(ZA_MASS10.length, J.z) - 1;
    const B = zaBase(z);
    return Object.assign({}, J, { z, hs: an(Q.hs, Math.max(w, B.w), Math.max(h, B.h)) });
  });
  Q.mbNeu = { von: n, gold: M.gold, weg: M.weg, klein: hs[2] > w || hs[3] > h ? 1 : 0 };
  return Q;
}
// Möbel aus dem alten Haus A ins neue N: jedes möglichst dorthin, wo es im Zimmer stand; das schönste Stück jeder Gruppe zuerst.
// Rüstungsständer und Trophäen, die drinnen keinen Platz mehr haben, stehen danach neben dem Haus, wo vorher das alte war
function zaMoebelRuecken(bau, A, N) {
  const [ax0, ay0, ax1, ay1] = zgHausInnen(A);
  const [x0, y0, x1, y1] = zgHausInnen(N);
  const out = [];
  const L = [];
  bau.forEach((e, i) => {
    const S = Array.isArray(e) ? zgSt(e[0]) : null;
    const [w, h] = S ? zgMass(S, e[3]) : [1, 1];
    const drin = S && (S.art === 'furn' || ((S.art === 'puppe' || S.art === 'tro') && e[1] >= A[0] && e[2] >= A[1] && e[1] + w <= A[0] + A[2] && e[2] + h <= A[1] + A[3]));
    if (drin && Number.isFinite(e[1]) && Number.isFinite(e[2])) L.push({ e, S, i });
    else out.push([i, e]);
  });
  // das beste Stück je Gruppe vor allen anderen, dann nach Preis
  const best = {};
  for (const T of L) if (T.S.grp && (!best[T.S.grp] || T.S.g > best[T.S.grp].S.g)) best[T.S.grp] = T;
  const rang = (T) => (T.S.art !== 'furn' ? 3e9 : best[T.S.grp] === T ? 2e9 : 0) + (T.S.preis || 0) - T.i / 1000;
  L.sort((a, b) => rang(b) - rang(a));
  const ebene = (S) => (S.flach ? 0 : S.grp === 'wand' ? 2 : 1);
  const da = [];
  const tuer = N[0] + zgHausTuer(N);
  const weg = [];
  for (const T of L) {
    const { e, S } = T;
    const E = S.art === 'furn' ? ebene(S) : 1;
    let wahl = null;
    let k0 = 1e9;
    for (const rot of S.dreh ? [e[3] | 0, (e[3] | 0) + 1 & 3] : [e[3] | 0]) {
      const [w, h] = zgMass(S, rot);
      const schritt = S.art === 'furn' ? 0.5 : 1;
      const zx = ax1 - ax0 > w ? ((e[1] - ax0) / (ax1 - ax0 - w)) * (x1 - x0 - w) + x0 : x0;
      const zy = ay1 - ay0 > h ? ((e[2] - ay0) / (ay1 - ay0 - h)) * (y1 - y0 - h) + y0 : y0;
      for (let y = y0; y <= (S.wand ? y0 : y1 - h); y += schritt) {
        for (let x = x0; x <= x1 - w; x += schritt) {
          const k = Math.hypot(x - zx, y - zy) + (rot === (e[3] | 0) ? 0 : 1.5);
          if (k >= k0) continue;
          // gleich hinter der Tür bleibt frei
          if (E === 1 && x < tuer + 2 && x + w > tuer && y + h > y1 - 1 && y1 - y0 > 2) continue;
          if (da.some((D) => x < D.x + D.w && D.x < x + w && y < D.y + D.h && D.y < y + h && (D.E === E || (E === 2 && D.E === 1 && D.wand) || (D.E === 2 && E === 1 && S.wand)))) continue;
          k0 = k;
          wahl = { x, y, w, h, rot, E, wand: !!S.wand };
        }
      }
    }
    if (wahl) {
      da.push(wahl);
      out.push([T.i, wahl.rot ? [e[0], wahl.x, wahl.y, wahl.rot] : [e[0], wahl.x, wahl.y]]);
    } else weg.push(T);
  }
  // Ständer und Trophäen: neben das Haus (nicht vor die Tür)
  const frei = [];
  for (let y = A[1]; y < A[1] + A[3]; y++) for (let x = A[0]; x < A[0] + A[2]; x++) if (x < N[0] - 1 || x > N[0] + N[2] || y < N[1] - 1) frei.push([x, y]);
  const nochDa = weg.filter((T) => T.S.art !== 'furn' && frei.length && out.push([T.i, [T.e[0], ...frei.splice(Math.floor(frei.length / 2), 1)[0]].concat(T.e[3] ? [T.e[3]] : [])]));
  const fort = weg.filter((T) => !nochDa.includes(T));
  const zahl = (id, l) => l.reduce((n, T) => n + ((T.e || T[1])[0] === id ? 1 : 0), 0);
  let gold = 0;
  for (const id of new Set(fort.map((T) => T.e[0]))) {
    const bleibt = zahl(id, out);
    for (let k = 0; k < zahl(id, fort); k++) gold += zgPreis(zgSt(id), bleibt + k);
  }
  return { bau: out.sort((a, b) => a[0] - b[0]).map((e) => e[1]), gold, weg: fort.length };
}

// === Zeiten als Text =======================================================================================================
// Dauer auf dem Knopf: „20 Sek.“, „5 Min.“, „1 Std. 30 Min.“
function zaDauer(sek) {
  if (sek < 60) return `${Math.max(1, Math.round(sek))} Sek.`;
  const m = Math.round(sek / 60);
  if (sek < 3600) return sek % 60 && sek < 600 ? `${Math.floor(sek / 60)}:${String(Math.round(sek % 60)).padStart(2, '0')} Min.` : `${m} Min.`;
  return `${Math.floor(m / 60)} Std.` + (m % 60 ? ` ${m % 60} Min.` : '');
}
// Restzeit als Uhr: 0:14, 12:05, 3:20:00
function zaUhr(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const z = (n) => String(n).padStart(2, '0');
  return s < 3600 ? `${Math.floor(s / 60)}:${z(s % 60)}` : `${Math.floor(s / 3600)}:${z(Math.floor(s / 60) % 60)}:${z(s % 60)}`;
}

// === Spielstand prüfen =====================================================================================================
// aus zgPaketPruefen (zuhause-grund.js): eigener Stand und der des Gastgebers. rel: Zeiten als Abstand zu jetzt
function zaPruefen(d, land, hs, bau) {
  const now = Date.now();
  const rel = d && d.rel ? now : 0;
  // ältere Stände sind hier schon umgerechnet (zaUmrechnen)
  const mb = hs && Number.isInteger(d.mb20) ? zaKlemm(d.mb20, 1, ZA.base.length) : 1;
  const mbG = hs && Number.isFinite(d.mbG) && d.mbG > 0 ? Math.min(Math.round(d.mbG), 1e8) : 0;
  let gm = null;
  if (bau.some((e) => e[0] === 'goldmine')) {
    const g = d && Array.isArray(d.gm) ? d.gm : [];
    const st = Number.isInteger(g[0]) && g[0] >= 1 ? Math.min(g[0], ZA.mine.std.length) : 1;
    const t = Number.isFinite(g[1]) ? g[1] + rel : now;
    gm = [st, t > 0 ? t : now, Number.isFinite(g[2]) && g[2] > 0 ? Math.min(g[2], ZA.mine.std[st - 1] * ZA.mine.lager) : 0];
  }
  const hof = zaHofPruefen(d, bau, now, rel);
  const jobs = [];
  for (const J of d && Array.isArray(d.jobs) ? d.jobs.slice(0, 24) : []) {
    if (!J || typeof J !== 'object' || !Number.isInteger(J.z) || J.z < 1 || !Number.isFinite(J.s) || !Number.isFinite(J.e) || J.e < J.s) continue;
    const Q = { a: J.a, z: J.z, s: J.s + rel, e: J.e + rel, g: Number.isFinite(J.g) && J.g > 0 ? Math.round(J.g) : 0 };
    if (J.a === 'mb') {
      if (!hs || J.z > ZA.base.length || (J.z > 1 && J.z <= mb)) continue;
      if (J.z > 1) {
        const h = zgHausPruefen(Array.isArray(J.hs) ? J.hs.concat(hs.slice(J.hs.length)) : null, land);
        if (!h) continue;
        Q.hs = h.slice(0, 4);
      }
    } else if (J.a === 'ms') {
      if (J.z > ZU.stufen.length) continue;
    } else if (J.a === 'gm') {
      if (!gm || J.z > ZA.mine.std.length) continue;
    } else if (J.a === 'hf') {
      if (!hof || J.z > HOF.std.length) continue;
    } else if (J.a === 't') {
      // v 20: zählt in zwanzig Stufen (seit 16.70). Ältere Aufträge zählen bis fünf: aus Stufe 3 wird Stufe 10
      Q.z = J.v === 20 ? J.z : ZU.formAb[J.z - 1] || 0;
      if (!Number.isInteger(J.x) || !Number.isInteger(J.y) || Q.z < 1 || Q.z > ZA.turm.length) continue;
      Q.v = 20;
      Q.x = J.x;
      Q.y = J.y;
    } else continue;
    jobs.push(Q);
  }
  // mbNeu: gerade umgerechnet (Hinweis und Rückzahlung beim ersten Heimkommen, zaNeuesHaus)
  return Object.assign({ mb, mb20: mb, mbG, gm, hof, jobs }, hs && d.mbNeu ? { mbNeu: d.mbNeu } : null);
}
// Was gehört zum Aussehen? (Kennung in zhDekoAnwenden; ohne die laufenden Zeiten)
function zaSig(Q) {
  // seit 16.63 mit dem Baustoff des Ziels (Gerüst und Bauhof, zuhause-bauhof.js)
  return [Q.mb || 1, Q.gm ? zaMineBild(Q) : '', Q.hof ? zaHofBild(Q) : '', (Q.jobs || []).map((J) => [J.a, J.z === 1 ? 1 : 2, J.x, J.y, J.hs, bhStoff(J)].join(',')).join(';')].join('/');
}

// was ein Gast davon wissen muss (zgPaket): Stufe, Füllung der Mine, Baustellen – Zeiten als Abstand zu jetzt
function zaPaket(Z) {
  const now = Date.now();
  return {
    // mb für Gäste mit einer Version vor 16.64: die alte Zählung mit zehn Stufen
    rel: 1, mb: Math.ceil(zaMb(Z) / 2), mb20: zaMb(Z), gm: Z.gm ? [Z.gm[0], Math.round(Z.gm[1] - now), Math.round(Z.gm[2])] : null, hof: zaHofPaket(Z, now),
    jobs: zaJobs(Z).map((J) => Object.assign({}, J, { s: Math.round(J.s - now), e: Math.round(J.e - now), g: 0 }))
  };
}
// Gerüst einer Baustelle (zgZiel): { x, y, w, h, bild } in Kacheln ab der Mitte, bild 'Breite,Tiefe,Höhe,Tür,Baustoff' (zuhause-bauhof.js);
// null: keins (Mauern) oder das Stück hängt gerade am Finger (weg)
function zaGeruest(Q, J, weg) {
  const fort = (k) => !!(weg && weg.has(k));
  if (J.a === 'mb') {
    if (!Q.hs || fort('haus')) return null;
    const hs = (J.hs || Q.hs.slice(0, 4)).concat(Q.hs.slice(4));
    return { x: hs[0], y: hs[1], w: hs[2], h: hs[3], bild: [hs[2], hs[3], +(0.55 + 1.75 * (zaBase(J.z).hoch || 1)).toFixed(2), zgHausTuer(hs), bhStoff(J)].join() };
  }
  if (J.a === 'gm') {
    const e = zaMineTeil(Q);
    return e && !fort(zgKey(e)) ? { x: e[1], y: e[2], w: 3, h: 3, bild: '3,3,1.9,-1,' + bhStoff(J) } : null;
  }
  if (J.a === 'hf') {
    const e = zaHofTeil(Q);
    if (!e || fort(zgKey(e))) return null;
    const [x, y, w, h] = zaHofKasten(e);
    return { x, y, w, h, bild: `${w},${h},1.9,-1,${bhStoff(J)}` };
  }
  return J.a !== 't' || fort('t|' + J.x + '|' + J.y) ? null : { x: J.x, y: J.y, w: 1, h: 1, bild: '1,1,2.6,-1,' + bhStoff(J) };
}

// === Bauarbeiter und Bauzeiten =============================================================================================
const zaJobs = (Z) => (Array.isArray(Z.jobs) ? Z.jobs : (Z.jobs = []));
const zaJob = (Z, a, x, y) => (Z.jobs || []).find((J) => J.a === a && (a !== 't' || (J.x === x && J.y === y))) || null;
// Baustelle der Mainbase: Platz, den sie nach dem Ausbau braucht (bis dahin frei gehalten)
const zaBaustelle = (Z) => { const J = zaJob(Z, 'mb'); return J && J.hs ? J.hs : null; };
function zaFrei(Z) {
  return Math.max(0, zaBauer(Z) - zaJobs(Z).length);
}
// Kann jetzt gebaut werden? '' oder der Grund (Gold und Bauarbeiter)
function zaGeht(p, Z, gold) {
  if (typeof ZUL !== 'undefined' && ZUL) return 'Gebaut wird erst wieder nach dem Überfall.';
  if (!zaFrei(Z)) {
    const e = Math.min(...zaJobs(Z).map((J) => J.e));
    return `Alle Bauarbeiter sind beschäftigt – in ${zaUhr(e - Date.now())} ist wieder jemand frei.`;
  }
  if (p.gold < gold) return `Zu wenig Gold – es fehlen ${zhGold(gold - p.gold)}.`;
  return '';
}
// Auftrag anlegen (J: a, z, x, y, hs); das Gold ist schon geprüft
function zaAuftrag(p, Z, J, gold, sek) {
  const now = Date.now();
  p.gold -= gold;
  Z.jobs = zaJobs(Z).concat([Object.assign({}, J, { s: now, e: now + sek * 1000, g: gold })]);
}
// Aufträge ohne ihr Bauwerk (abgerissen) fallen weg, die Hälfte ihres Goldes kommt zurück
function zaJobsPutzen(p, Z) {
  let geld = 0;
  Z.jobs = zaJobs(Z).filter((J) => {
    const da = J.a === 'mb' ? !!Z.hs : J.a === 'gm' ? !!Z.gm : J.a === 'hf' ? !!Z.hof : J.a === 't' ? (Z.turm || []).some((e) => e[0] === J.x && e[1] === J.y) : true;
    if (!da) geld += Math.round(J.g / 2);
    return da;
  });
  p.gold += geld;
  return geld;
}
// Ein Turm zieht um (Baukasten, Platz für die Mainbase): sein Auftrag zieht mit
function zaZug(Z, ax, ay, bx, by) {
  Z.jobs = zaJobs(Z).map((J) => (J.a === 't' && J.x === ax && J.y === ay ? Object.assign({}, J, { x: bx, y: by }) : J));
}
// Neuer Turm (zuTurmBauen): zehn Sekunden Gerüst, er schießt aber gleich
function zaTurmNeu(Z, x, y) {
  const now = Date.now();
  Z.jobs = zaJobs(Z).concat([{ a: 't', z: 1, v: 20, x, y, s: now, e: now + ZA.turm[0] * 1000, g: 0 }]);
}
// Abreißen im Baukasten: Zum halben Wert (zgWert) kommen der Inhalt der Goldmine, was der Bauernhof im Lager hat (es wird verkauft),
// und die Hälfte laufender Aufträge dazu
function zaAbrissPlus(Z, keys) {
  const e = zaMineTeil(Z);
  const mine = !!(e && Z.gm && keys.has(zgKey(e)));
  const h = zaHofTeil(Z);
  const hof = !!(h && Z.hof && keys.has(zgKey(h)));
  let g = (mine ? zaMine(Z).menge : 0) + (hof ? zaHofWert(Z) : 0);
  for (const J of zaJobs(Z)) if (J.a === 'mb' ? keys.has('haus') : J.a === 'gm' ? mine : J.a === 'hf' ? hof : J.a === 't' && keys.has('t|' + J.x + '|' + J.y)) g += Math.round(J.g / 2);
  return g;
}
// … und danach fängt eine neue Mainbase wieder bei Stufe 1 an
function zaAbgerissen(p, Z) {
  if (!Z.hs) {
    Z.mb = 1;
    Z.mbG = 0;
  }
  if (Z.gm && !zaMineTeil(Z)) {
    p.gold += zaMine(Z).menge;
    Z.gm = null;
  }
  if (Z.hof && !zaHofTeil(Z)) {
    p.gold += zaHofWert(Z);
    Z.hof = null;
  }
  zaJobsPutzen(p, Z);
}
// Anzeige und Welt neu, speichern
function zaNeu() {
  if (typeof zbkNeu === 'function') zbkNeu();
  zaK.key = '';
  const p = game.player;
  if (p && zhSlotAt(p.x, p.y) === zhSlotOf(p.name)) zuNeuStellen();
  else if (typeof saveGame === 'function') saveGame();
}
const zaDaheim = (p) => !!p && game.running && zhSlotAt(p.x, p.y) === zhSlotOf(p.name) && !zh.besuch;

// Fertig gebaut: neue Stufe eintragen; zurück kommt { titel, text, x, y, w, h } für Meldung und Funken
function zaFertig(p, Z, J) {
  if (J.a === 'mb') {
    if (!Z.hs) return null;
    if (J.z > 1) {
      const B = zaBase(J.z);
      if (J.hs) {
        // Wandstücke rücken an die neue Rückwand
        const drin = new Set(zaDrin(Z));
        Z.bau = Z.bau.map((e) => (drin.has(zgKey(e)) && zgSt(e[0]).wand ? [e[0], e[1], J.hs[1] + 1].concat(e.slice(3)) : e));
        Z.hs = J.hs.slice(0, 4).concat(Z.hs.slice(4));
      }
      Z.mb = J.z;
      Z.mbG = (Z.mbG || 0) + J.g;
      delete Z.hausHp;
      const neu = zaFreiAb(J.z);
      return { titel: `Mainbase Stufe ${J.z}`, text: `${B.name}${neu.length ? ` · Neu: ${neu.slice(0, 3).join(', ')}` : ''}`, ort: Z.hs, st: J.z, max: ZA.base.length, look: ZA_LOOK.mb.includes(J.z) };
    }
    return { titel: 'Mainbase fertig', text: 'Tippe sie an, um sie zu verbessern', ort: Z.hs };
  }
  if (J.a === 'ms') {
    if (J.z <= (Z.ms || 1) || !ZU.stufen[J.z - 1]) return null;
    Z.ms = J.z;
    return { titel: 'Mauern verbessert', text: `${ZU.stufen[J.z - 1].name} · ${ZU.stufen[J.z - 1].hp} Treffer je Stück`, mauern: true, st: J.z, max: ZU.stufen.length, look: true };
  }
  if (J.a === 'gm') {
    if (!Z.gm) return null;
    zaMineRechnen(Z, J.e);
    if (J.z > 1) Z.gm[0] = J.z;
    const e = zaMineTeil(Z);
    const std = zhGold(ZA.mine.std[Z.gm[0] - 1]);
    return { titel: J.z > 1 ? `Goldmine Stufe ${J.z}` : 'Goldmine fertig', text: `${std} Gold in der Stunde`, ort: e ? [e[1], e[2], 3, 3] : null, st: J.z, max: ZA.mine.std.length, look: ZA_LOOK.gm.includes(J.z) };
  }
  if (J.a === 'hf') return zaHofFertig(Z, J);
  const i = (Z.turm || []).findIndex((e) => e[0] === J.x && e[1] === J.y);
  if (i < 0) return null;
  const e = Z.turm[i];
  // der Ausbau macht den Turm auch wieder heil
  const vor = zuTSt(e[2]);
  if (J.z > 1) Z.turm[i] = [e[0], e[1], zuCodeStufe(e[2], Math.min(zuTMax(e[2]), Math.max(J.z, zuTStufe(e[2]))))];
  const W = zuTWerte(Z.turm[i][2]);
  const N = zuTDef(Z.turm[i][2]);
  return {
    titel: J.z > 1 ? `${N.name} · Stufe ${N.st}` : `${N.name} fertig`,
    text: W.giess ? `gießt ${ztKomma(W.giess)} Kacheln weit` : `${ztKomma(W.reich)} Kacheln weit · ${N.hp} Treffer`, ort: [J.x, J.y, 1, 1], hoch: 2.4, st: N.st, max: zuTMax(Z.turm[i][2]), look: N.form > vor
  };
}
function zaTick(p) {
  const Z = zhState(p);
  const now = Date.now();
  // Uhr zurückgestellt: der Bau beginnt jetzt, die Mine zählt ab jetzt
  for (const J of zaJobs(Z)) {
    if (J.s <= now + 60000) continue;
    J.e = now + (J.e - J.s);
    J.s = now;
  }
  if (Z.gm && Z.gm[1] > now + 60000) Z.gm[1] = now;
  if (Z.hof && Z.hof[1] > now + 60000) Z.hof[1] = now;
  if (typeof ZUL !== 'undefined' && ZUL) return;
  const da = Z.jobs.filter((J) => J.e <= now);
  if (!da.length) return;
  Z.jobs = Z.jobs.filter((J) => J.e > now);
  const F = da.sort((a, b) => a.e - b.e).map((J) => zaFertig(p, Z, J)).filter(Boolean);
  const daheim = zaDaheim(p);
  zaNeu();
  if (!F.length) return;
  for (const f of F) if (f.look) f.text = `Neuer Look! ${f.text}`;
  const E = F[F.length - 1];
  if (daheim && typeof ui !== 'undefined' && ui.banner && !(ZBK.an && ZBK.hilfe)) ui.banner(E.titel, E.text);
  zhMsg(F.length > 1 ? `Zuhause · fertig gebaut: ${F.map((f) => f.titel).join(', ')}` : `${daheim ? '' : 'Zuhause · '}${E.titel} · ${E.text}`, 'level');
  if (!daheim) return;
  for (const f of F) zaFertigFunken(Z, f);
  // seit 16.69: Karte gleich neu, der neue Stein springt auf, dazu Klang und Vibration (zuhause-glanz.js)
  if (zaK.sel) zaKarte();
  zgxBau(E.st || 1, E.max || 1, E.look);
}
function zaFertigFunken(Z, f) {
  if (typeof particles !== 'function') return;
  const R = zhRect(zuMeinS());
  const F = ['#ffe7a0', '#ffd27a', '#fff6d8', '#d8c8a0'];
  if (f.mauern) {
    const fk = Z.ms >= 8 ? ['#b98cff', '#e0c8ff', '#fff2d0'] : Z.ms >= 6 ? ['#c8d2de', '#8a96a6', '#fff2d0'] : ['#d8d2c4', '#9aa1ac', '#fff2d0'];
    for (const [x, y] of Z.mauer || []) zuFunken(x, y, fk, 4);
    return;
  }
  if (!f.ort) return;
  const [x, y, w, h] = f.ort;
  // neuer Look: drei Schübe Goldfunken von oben nach unten
  if (f.look) {
    for (let k = 0; k < 3; k++) {
      setTimeout(() => particles((R.cx + x + w / 2) * TILE, (R.cy + y + h * (0.1 + 0.35 * k)) * TILE, {
        count: Math.min(46, 18 + w * h), color: ['#ffe27a', '#ffc23a', '#fff6d8', '#ff9f2a'], angle: -Math.PI / 2, spread: 3.4, speed: [50, 150], life: [0.7, 1.7], size: [2, 4.2], drag: 1.3, jitter: Math.max(w, h) * 12, shape: 'spark'
      }), 150 + 230 * k);
    }
  }
  particles((R.cx + x + w / 2) * TILE, (R.cy + y + h * 0.8) * TILE, { count: Math.min(60, 16 + w * h), color: F, angle: -Math.PI / 2, spread: 2.8, speed: [30, 90], life: [0.5, 1.2], size: [1.8, 3.4], drag: 1.6, jitter: Math.max(w, h) * 14, shape: 'spark' });
  particles((R.cx + x + w / 2) * TILE, (R.cy + y + h) * TILE, { count: 24, color: ['#d8c8a0', '#a8916a'], angle: -Math.PI / 2, spread: 3, speed: [14, 46], life: [0.4, 1], size: [1.6, 3], drag: 2, jitter: Math.max(w, h) * 16 });
}

// Beim ersten Heimkommen nach dem Umrechnen (zaUmrechnen): sagen, was sich geändert hat, und Möbel ohne Platz bezahlen
function zaNeuesHaus(p, Z) {
  const U = Z.mbNeu;
  delete Z.mbNeu;
  if (!U || typeof U !== 'object' || !Z.hs) return;
  const gold = Number.isFinite(U.gold) ? zaKlemm(Math.round(U.gold), 0, 5e6) : 0;
  p.gold = (p.gold || 0) + gold;
  zhMsg(`Dein Zuhause · Die Mainbase hat jetzt ${ZA.base.length} Stufen${U.klein ? ' und ist viel kleiner' : ''}. Deine steht auf Stufe ${zaMb(Z)} (${zaBase(zaMb(Z)).name}), alles Freigeschaltete bleibt.`, 'level');
  if (U.weg > 0) zhMsg(`${U.weg === 1 ? 'Ein Möbelstück passte' : `${U.weg} Möbelstücke passten`} nicht mehr hinein.${gold ? ` Dafür bekommst du ${zhGold(gold)} Gold zurück.` : ''}`, 'level');
  if (typeof saveGame === 'function') saveGame();
}

// === Mainbase ==============================================================================================================
// Kennungen der Stücke, die im Haus stehen (wie zbkImHaus, aber ohne den gemerkten Stand des Baukastens)
function zaDrin(Z) {
  if (!Z.hs) return [];
  const [x0, y0, x1, y1] = zgHausInnen(Z.hs);
  const out = [];
  for (const e of Z.bau || []) {
    const S = zgSt(e[0]);
    if (!S) continue;
    const [w, h] = zgMass(S, e[3]);
    if (S.art === 'furn' || (e[1] >= x0 && e[2] >= y0 && e[1] + w <= x1 && e[2] + h <= y1)) out.push(zgKey(e));
  }
  return out;
}
// Was gibt es ab dieser Stufe neu? (Türme, Mauern, Bauernhof)
function zaFreiAb(st) {
  const out = [];
  for (const A of ZU.arten) A.stufen.forEach((T, i) => { if (T.ws === st) out.push(i ? T.name : A.name); });
  ZU.stufen.forEach((S) => { if (S.ws === st && st > 1) out.push(S.name); });
  const h = HOF.mb.indexOf(st);
  if (h >= 0) out.push(h ? `Bauernhof Stufe ${h + 1}` : 'Bauernhof');
  return out;
}
// Platz für die nächste Stufe suchen: Die Haustür bleibt, wo sie ist, das Haus wächst zu beiden Seiten und nach hinten; geht das
// nicht, wird ringsum geschaut (es bleibt immer über seinem alten Platz). Kleinkram und Türme im Weg rücken zur Seite.
// → { hs, bau, lage, turm, gerueckt: [Namen] } oder { grund }
function zaHausZiel(Z, n) {
  const B = zaBase(n);
  const [x, y, w0, h0] = Z.hs;
  const w = Math.max(w0, B.w);
  const h = Math.max(h0, B.h);
  const rest = Z.hs.slice(4);
  const xTuer = x + zgHausTuer(Z.hs) - zgHausTuer([0, 0, w, h].concat(rest));
  const K = [];
  for (let dy = 0; dy <= h - h0; dy++) for (let hx = x + w0 - w; hx <= x; hx++) K.push([hx, y + h0 + dy - h, dy * 1.5 + Math.abs(hx - xTuer)]);
  K.sort((a, b) => a[2] - b[2]);
  const drin = zaDrin(Z);
  let grund = '';
  // erst ohne etwas zu verrücken, dann mit
  for (const mit of [false, true]) {
    for (const [hx, hy] of K) {
      const hs = [hx, hy, w, h].concat(rest);
      const Q = zaPlatz(Z, hs, drin, mit);
      if (!Q.grund) return Object.assign(Q, { hs });
      if (mit && !grund) grund = Q.grund;
    }
  }
  return { grund: grund || 'Rings um das Haus ist zu wenig Platz.' };
}
function zaPlatz(Z, hs, drin, mit) {
  const [x, y, w, h] = hs;
  const d = zgHausTuer(hs);
  if (!zgImLand(Z.land, x, y) || !zgImLand(Z.land, x + w - 1, y + h)) return { grund: 'Das Haus stünde über dem Rand deines Landes – kauf dort Land dazu oder versetze es.' };
  const ohne = new Set(['haus', ...drin]);
  const neu = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) neu.push([x + i, y + j]);
  neu.push([x + d, y + h], [x + d + 1, y + h]);
  const M = zgBelegung(Object.assign({}, Z, { jobs: [] }), ohne);
  const weg = new Set();
  for (const [a, b] of neu) { const k = M.get(a + ',' + b); if (k) weg.add(k); }
  const G = zgBdLesen(Z.bd);
  const nass = neu.filter(([a, b]) => { const t = G.get(a + ',' + b); return t === 'f' || t === 'g'; });
  const out = { bau: Z.bau, lage: Z.lage, turm: Z.turm, bd: Z.bd, gerueckt: [] };
  if (!weg.size && !nass.length) return out;
  if (!mit) return { grund: 'voll' };
  for (const k of weg) {
    if (k[0] === 'm') return { grund: 'Eine Mauer steht im Weg – versetze sie im Baukasten.' };
    if (/^p\|tor\|/.test(k)) return { grund: 'Der Ausgang steht im Weg – versetze ihn im Baukasten.' };
  }
  if (nass.length) {
    for (const [a, b] of nass) G.delete(a + ',' + b);
    out.bd = zgBdSchreiben(G);
  }
  for (const [k, v] of [...M]) if (weg.has(v)) M.delete(k);
  for (const [a, b] of neu) M.set(a + ',' + b, 'haus');
  out.bau = Z.bau.slice();
  out.lage = Object.assign({}, Z.lage);
  out.turm = (Z.turm || []).slice();
  const frei = (ox, oy, bw, bh) => {
    for (let j = 0; j < bh; j++) {
      for (let i = 0; i < bw; i++) {
        const q = ox + i + ',' + (oy + j);
        const t = G.get(q);
        if (!zgImLand(Z.land, ox + i, oy + j) || M.has(q) || t === 'f' || t === 'g') return false;
      }
    }
    return true;
  };
  const suche = (ox, oy, bw, bh) => {
    let best = null;
    let bd = 1e9;
    for (let r = 1; r <= 14 && !best; r++) {
      for (let j = -r; j <= r; j++) {
        for (let i = -r; i <= r; i++) {
          if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
          const e = i * i + j * j;
          if (e < bd && frei(ox + i, oy + j, bw, bh)) { bd = e; best = [ox + i, oy + j]; }
        }
      }
    }
    return best;
  };
  const setz = (o, bw, bh, k) => { for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) M.set(o[0] + i + ',' + (o[1] + j), k); };
  for (const k of weg) {
    if (/^b\d+$/.test(k)) {
      const [bw, bh] = zhBeetMass(zhBeetLang(Z, +k.slice(1)));
      const o = suche(out.lage[k][0], out.lage[k][1], bw, bh);
      if (!o) return { grund: 'Ein Beet steht im Weg, und ringsum ist kein Platz dafür.' };
      out.lage[k] = o;
      setz(o, bw, bh, k);
      out.gerueckt.push('Beet');
      continue;
    }
    if (k[0] === 't') {
      const i = out.turm.findIndex((e) => 't|' + e[0] + '|' + e[1] === k);
      const o = i >= 0 && suche(out.turm[i][0], out.turm[i][1], 1, 1);
      if (!o) return { grund: 'Ein Turm steht im Weg, und ringsum ist kein Platz für ihn.' };
      out.gerueckt.push(zuTDef(out.turm[i][2]).name);
      (out.zug = out.zug || []).push([out.turm[i][0], out.turm[i][1], o[0], o[1]]);
      out.turm[i] = [o[0], o[1]].concat(out.turm[i].slice(2));
      setz(o, 1, 1, 't');
      continue;
    }
    const i = out.bau.findIndex((e) => zgKey(e) === k);
    if (i < 0) return { grund: 'Rings um das Haus ist zu wenig Platz.' };
    const S = zgSt(out.bau[i][0]);
    const [bw, bh] = zgMass(S, out.bau[i][3]);
    const o = suche(out.bau[i][1], out.bau[i][2], bw, bh);
    if (!o) return { grund: `${S.name} steht im Weg, und ringsum ist kein Platz.` };
    out.bau[i] = [out.bau[i][0], o[0], o[1]].concat(out.bau[i].slice(3));
    setz(o, bw, bh, k);
    out.gerueckt.push(S.name);
  }
  return out;
}
// Mainbase auf die nächste Stufe bringen (Karte und Baukasten). true, wenn der Bau beginnt
function zaBaseAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  if (!Z.hs) return zaNein('Erst muss deine Mainbase stehen.');
  const st = zaMb(Z);
  const N = ZA.base[st];
  if (!N) return zaNein('Deine Mainbase hat schon die höchste Stufe.');
  if (zaJob(Z, 'mb')) return zaNein('An der Mainbase wird schon gebaut.');
  if (zaLvFehlt(p, st + 1)) return zaNein(`Mainbase Stufe ${st + 1} gibt es ab Charakterstufe ${zaLv(st + 1)} – du bist Stufe ${p.level}.`);
  const G = zaGeht(p, Z, N.gold);
  if (G) return zaNein(G);
  const Q = zaHausZiel(Z, st + 1);
  if (Q.grund) return zaNein(Q.grund);
  Z.bau = Q.bau;
  Z.lage = Q.lage;
  Z.turm = Q.turm;
  Z.bd = Q.bd;
  for (const z of Q.zug || []) zaZug(Z, ...z);
  zaAuftrag(p, Z, { a: 'mb', z: st + 1, hs: Q.hs.slice(0, 4) }, N.gold, N.s);
  if (Q.gerueckt.length) zhMsg(`Platz gemacht: ${[...new Set(Q.gerueckt)].join(', ')} ${Q.gerueckt.length > 1 ? 'rücken' : 'rückt'} zur Seite.`);
  zaBauBeginn(Q.hs);
  return true;
}
const zaNein = (t) => { zhMsg(t, 'warn'); zaK.meld = { t, bis: performance.now() + 4200 }; zaK.key = ''; return false; };
function zaBauBeginn(ort) {
  if (ort && typeof particles === 'function') {
    const R = zhRect(zuMeinS());
    const [x, y, w, h] = ort;
    particles((R.cx + x + w / 2) * TILE, (R.cy + y + h) * TILE, { count: Math.min(40, 14 + w * h), color: ['#d8c8a0', '#a8916a', '#fff6d8'], angle: -Math.PI / 2, spread: 2.8, speed: [16, 50], life: [0.4, 0.9], size: [1.6, 3], drag: 1.8, jitter: 10 + Math.max(w, h) * 14 });
  }
  if (typeof anTon === 'function') anTon('amboss', { vol: 0.32, clip: 0 }, 'item');
  zaNeu();
}
// Neue Mainbase gesetzt (Baukasten): Stufe 1, zehn Sekunden Bauzeit – sie steht schon, das Gerüst drumherum fällt danach
function zaHausNeu(Z) {
  const now = Date.now();
  Z.mb = 1;
  Z.mbG = 0;
  Z.jobs = zaJobs(Z).filter((J) => J.a !== 'mb').concat([{ a: 'mb', z: 1, s: now, e: now + ZA.base[0].s * 1000, g: 0 }]);
}

// === Goldmine ==============================================================================================================
const zaMineTeil = (Z) => (Z.bau || []).find((e) => e[0] === 'goldmine') || null;
const zaLager = (st) => ZA.mine.std[st - 1] * ZA.mine.lager;
// Was liegt drin? { st, std, max, menge, voll, k }
function zaMine(Z, now = Date.now()) {
  if (!Z.gm) return null;
  const [st, t, r] = Z.gm;
  const std = ZA.mine.std[st - 1];
  const max = zaLager(st);
  const v = Math.min(max, r + (Math.max(0, now - t) / 3600000) * std);
  return { st, std, max, menge: Math.floor(v), voll: v >= max, k: v / max };
}
// Gefördertes bis zu einem Zeitpunkt festhalten (vor dem Leeren und vor einer neuen Stufe)
function zaMineRechnen(Z, bis) {
  const [st, t, r] = Z.gm;
  if (bis <= t) return;
  Z.gm = [st, bis, Math.min(zaLager(st), r + ((bis - t) / 3600000) * ZA.mine.std[st - 1])];
}
function zaMineLeeren() {
  const p = game.player;
  const Z = zhState(p);
  const M = zaMine(Z);
  if (!M || M.menge < 1) return zaNein('Die Goldmine hat noch nichts gefördert.');
  const now = Date.now();
  zaMineRechnen(Z, now);
  Z.gm[1] = Math.max(Z.gm[1], now);
  Z.gm[2] = Math.max(0, Z.gm[2] - M.menge);
  p.gold += M.menge;
  Z.gmSum = Math.min(1e12, (Number.isFinite(Z.gmSum) ? Z.gmSum : 0) + M.menge);
  const e = zaMineTeil(Z);
  if (e && zaDaheim(p)) {
    const R = zhRect(zuMeinS());
    const x = (R.cx + e[1] + 1.5) * TILE;
    const y = (R.cy + e[2] + 2.4) * TILE;
    if (typeof particles === 'function') particles(x, y, { count: Math.min(46, 12 + Math.round(M.k * 40)), color: ['#ffd84a', '#ffe98a', '#e8a828', '#fff6c8'], angle: -Math.PI / 2, spread: 1.5, speed: [70, 170], life: [0.5, 1.1], size: [2.2, 4], drag: 0.8, jitter: 26, gravity: 240, shape: 'spark' });
    if (typeof addText === 'function') addText(x, y - 40, `+${zhGold(M.menge)} Gold`, 'gold');
  }
  if (typeof anTon === 'function') anTon('gold', { vol: 0.45 }, 'coin');
  zhMsg(`Goldmine · ${zhGold(M.menge)} Gold eingesammelt.`);
  zaNeu();
  return true;
}
function zaMineAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  if (!Z.gm) return zaNein('Du hast noch keine Goldmine.');
  const st = Z.gm[0];
  if (st >= ZA.mine.std.length) return zaNein('Die Goldmine hat schon die höchste Stufe.');
  if (zaJob(Z, 'gm')) return zaNein('An der Goldmine wird schon gebaut.');
  if (st >= zaMineMax(Z)) return zaNein(`Goldmine Stufe ${st + 1} gibt es ab Mainbase Stufe ${st}.`);
  const gold = ZA.mine.gold[st];
  const G = zaGeht(p, Z, gold);
  if (G) return zaNein(G);
  zaAuftrag(p, Z, { a: 'gm', z: st + 1 }, gold, ZA.mine.s[st]);
  const e = zaMineTeil(Z);
  zaBauBeginn(e ? [e[1], e[2], 3, 3] : null);
  return true;
}
// Neue Goldmine gesetzt (Baukasten)
function zaMineNeu(Z) {
  const e = Date.now() + ZA.mine.s[0] * 1000;
  Z.gm = [1, e, 0];
  Z.jobs = zaJobs(Z).filter((J) => J.a !== 'gm').concat([{ a: 'gm', z: 1, s: Date.now(), e, g: 0 }]);
}
// Bild der Mine: 'L<Stufe>F<Füllung 0–3>' (zuhause-goldmine.js)
function zaMineBild(Q) {
  if (!Q || !Q.gm) return 'L1F2';
  const M = zaMine(Q);
  return `L${M.st}F${M.menge < 1 ? 0 : M.k < 0.34 ? 1 : M.k < 0.8 ? 2 : 3}`;
}

// === Wasserblöcke ==========================================================================================================
// Kacheln zwischen einer Kachel und einem Kasten [x, y, Breite, Tiefe] (0: sie berühren sich, auch über Eck)
const zaAbstand = (x, y, o) => Math.max(o[0] - x, x - (o[0] + o[2] - 1), o[1] - y, y - (o[1] + o[3] - 1)) - 1;
const zaNachbar = (a, b) => a[0] < b[0] + b[2] + 1 && b[0] < a[0] + a[2] + 1 && a[1] < b[1] + b[3] + 1 && b[1] < a[1] + a[3] + 1;
// Welche Kästen tränkt Wasser bei (x, y)? schon: Kästen, die schon Wasser haben (sie zählen nicht mit)
function zaTraenkt(Z, x, y, schon) {
  const L = [];
  for (let i = 0; i < ZH.beete.n; i++) {
    const o = zhBeetKasten(Z, i);
    if (o && zhBeetDa(i, Z.plus) && !(schon && schon.has(i))) L.push([i, o, zaAbstand(x, y, o)]);
  }
  // die nächsten zuerst; an einen getränkten Kasten grenzende bekommen es weitergereicht
  const out = [];
  while (out.length < ZA.wasser.beete && L.length) {
    let b = -1;
    let bw = 1e9;
    L.forEach(([i, o, d], k) => {
      let w = d <= ZA.wasser.weit ? d : 1e9;
      for (const q of out) if (zaNachbar(zhBeetKasten(Z, q), o)) w = Math.min(w, ZA.wasser.weit + 1 + d * 0.01);
      if (w < bw - 1e-6) { bw = w; b = k; }
    });
    if (b < 0) break;
    out.push(L[b][0]);
    L.splice(b, 1);
  }
  return out;
}
// Alle Wasserstellen: erst die Blöcke, dann gemaltes Wasser in der Nähe von Kästen
function zaWasserStellen(Z) {
  const out = [];
  for (const e of Z.bau || []) if (e[0] === 'wasserblock') out.push([e[1], e[2]]);
  if (Z.bd && Z.lage) {
    const O = [];
    for (let i = 0; i < ZH.beete.n; i++) if (zhBeetDa(i, Z.plus) && Z.lage['b' + i]) O.push(zhBeetKasten(Z, i));
    if (O.length) {
      for (const [k, t] of zgBdLesen(Z.bd)) {
        if (t !== 'f') continue;
        const [x, y] = k.split(',').map(Number);
        if (O.some((o) => zaAbstand(x, y, o) <= ZA.wasser.weit)) out.push([x, y]);
      }
    }
  }
  return out;
}
// … und was tränkte ein Block an dieser Stelle? (Vorschau im Baukasten; ohne: der Block, der gerade versetzt wird)
function zaWasserProbe(Z, x, y, ohne) {
  const S = new Set();
  for (const [a, b] of zaWasserStellen(Z)) if (!(ohne && a === ohne.x && b === ohne.y)) for (const i of zaTraenkt(Z, a, b, S)) S.add(i);
  return zaTraenkt(Z, x, y, S);
}
const _zaWasser = { k: '', set: new Set() };
function zaWasserBeete(Z, schon) {
  if (!Z || !Z.lage || !(Z.bd || (Z.bau || []).some((e) => e[0] === 'wasserblock'))) return new Set();
  const k = [Z.bd, (Z.bau || []).filter((e) => e[0] === 'wasserblock').join(';'), JSON.stringify(Z.lage), Z.plus, Z.bl | 0, [...(schon || [])].join()].join('|');
  if (_zaWasser.k === k) return _zaWasser.set;
  const S = new Set(schon || []);
  const neu = new Set();
  for (const [x, y] of zaWasserStellen(Z)) for (const i of zaTraenkt(Z, x, y, S)) { S.add(i); neu.add(i); }
  _zaWasser.k = k;
  _zaWasser.set = neu;
  return neu;
}
if (typeof zuGiessBeete === 'function') {
  const _zaGiess = zuGiessBeete;
  // eslint-disable-next-line no-global-assign
  zuGiessBeete = function (s, Z) {
    const out = _zaGiess(s, Z);
    if (Z && (Z.bd || Z.bau)) for (const i of zaWasserBeete(Z, out)) out.add(i);
    return out;
  };
}

// === Was lässt sich verbessern? ============================================================================================
// Angaben für Karte und Baukasten zu einem Stück T (zbkTeile): { a, name, st, max, unter, bild, job, zeilen: [[Text, jetzt, dann]],
// n: { st, name, gold, s, zu } (nächste Stufe; zu: Grund, warum noch nicht), neu: [neu ab der nächsten Stufe] }
// seit 16.70: look – Stufen mit neuem Aussehen, kommt: das nächste davon { ab, name, bild }
const ZA_LOOK = { mb: [5, 10, 15, 20], gm: [5, 9, 13, 17], hf: [3, 5, 7, 9], ms: ZU.stufen.slice(1).map((e, i) => i + 2) };
const zaLookVon = (a, c) => (a === 't' ? ZU.formAb.slice(1, zuTArt(c).stufen.length) : ZA_LOOK[a] || []);
const zaMalText = (B) => `${B.w} × ${B.h}`;
function zaInfo(p, Z, T) {
  const I = zaInfoWerte(p, Z, T);
  if (!I) return I;
  I.look = zaLookVon(I.a, T.e && T.e[2]);
  const ab = I.look.find((st) => st > I.st);
  if (!ab) return I;
  if (I.a === 'mb') {
    const hs = Z.hs.slice();
    [hs[2], hs[3], hs[4]] = [zaBase(ab).w, zaBase(ab).h, 0];
    I.kommt = { ab, name: zaBase(ab).name, bild: ['haus@' + ab, hs] };
  } else if (I.a === 'ms') I.kommt = { ab, name: ZU.stufen[ab - 1].name, bild: [T.art + '@' + ab] };
  else if (I.a === 't') I.kommt = { ab, name: zuTArt(T.e[2]).stufen[zuFormBei(ab) - 1].name, bild: [`turm${zuTAi(T.e[2])}:${zuFormBei(ab)}`] };
  else I.kommt = { ab, name: '', bild: [I.a === 'gm' ? `goldmine:L${ab}F3` : `hof:L${ab}F3`] };
  return I;
}
function zaInfoWerte(p, Z, T) {
  const mb = zaMb(Z);
  if (T.art === 'haus') {
    const N = ZA.base[mb];
    const J = zaJob(Z, 'mb');
    const zeilen = [['Leben', zaHausHp(mb), N && zaHausHp(mb + 1)], ['Türme', ZU.turm.max[mb - 1], N && ZU.turm.max[mb]],
      ['Goldmine bis', zaMineBei(mb), N && zaMineBei(mb + 1)]];
    if (N && ZA.bauer[mb] !== ZA.bauer[mb - 1]) zeilen.push(['Bauarbeiter', ZA.bauer[mb - 1], ZA.bauer[mb]]);
    const stoff = (n) => ZF_STOFF[zfStoffAb(n)].name;
    zeilen.unshift(N && stoff(mb) === stoff(mb + 1) ? ['Baustoff', stoff(mb)] : ['Baustoff', stoff(mb), N && stoff(mb + 1)]);
    return { a: 'mb', name: 'Mainbase', st: mb, max: ZA.base.length, unter: zaBase(mb).name, bild: ['haus', Z.hs], job: J, zeilen, neu: N ? zaFreiAb(mb + 1) : [],
      n: N && { st: mb + 1, name: N.name, gold: N.gold, s: N.s, zu: zaLvFehlt(p, mb + 1) ? `ab Charakterstufe ${zaLv(mb + 1)}` : '', figur: 1, lv: zaLv(mb + 1) } };
  }
  if (T.art === 'mauer' || T.art === 'mtor') {
    const st = Z.ms || 1;
    const A = ZU.stufen[st - 1];
    const N = ZU.stufen[st];
    const f = T.art === 'mtor' ? ZU.tor.hp : 1;
    const zz = zuZaehlen(Z.mauer || []);
    return { a: 'ms', name: T.art === 'mtor' ? 'Tor' : 'Mauer', st, max: ZU.stufen.length, unter: A.name, bild: [T.art === 'mtor' ? 'mtor' : 'mauer'], job: zaJob(Z, 'ms'),
      zeilen: [['Hält aus', `${Math.round(A.hp * f)} Treffer`, N && `${Math.round(N.hp * f)}`], ['Gilt für', `${zz.mauer} Mauern, ${zz.tore} ${zz.tore === 1 ? 'Tor' : 'Tore'}`]], neu: [],
      n: N && { st: st + 1, name: N.name, gold: N.auf, s: ZA.mauer[st], alle: true, zu: mb < N.ws ? `ab Mainbase Stufe ${N.ws}` : '' } };
  }
  if (T.art === 'turm') {
    const c = T.e[2];
    const st = zuTStufe(c);
    const A = zuTArt(c);
    const N = zuTTafel(zuTAi(c))[st];
    const W = zuTWerte(c);
    const V = N ? zuTWerte(zuCodeStufe(c, st + 1)) : null;
    const zeilen = W.giess ? [['Gießt', `${ztKomma(W.giess)} Kacheln weit`, V && ztKomma(V.giess)]]
      : [['Reichweite', ztKomma(W.reich), V && ztKomma(V.reich)], ['Schaden', `${ztKomma(W.dmg * 100)} %`, V && `${ztKomma(V.dmg * 100)} %`], ['Schuss alle', `${ztKomma(W.cd, 2)} s`, V && `${ztKomma(V.cd, 2)} s`]];
    // das Besondere der neuen Arten (16.67)
    if (W.kette) zeilen.push(['Springt auf', `${W.kette} weitere`, V && V.kette !== W.kette && V.kette]);
    else if (W.atem) zeilen.push(['Speit Feuer', `${ztKomma(W.atem)} s`, V && ztKomma(V.atem)]);
    else if (W.strahl) zeilen.push(['Wird stärker', `bis ×${ztKomma(W.strahl, 2)}`, V && `×${ztKomma(V.strahl, 2)}`]);
    else if (W.flaeche && zuTAi(c) > 3) zeilen.push(['Trifft im Umkreis', `${ztKomma(W.flaeche, 2)}`, V && ztKomma(V.flaeche, 2)]);
    zeilen.push(['Hält aus', zuTDef(c).hp, N && N.hp]);
    return { a: 't', name: A.name, st, max: zuTMax(c), unter: zuTDef(c).name, bild: ['turm' + zuTAi(c) + ':' + zuTSt(c)], job: zaJob(Z, 't', T.e[0], T.e[1]), zeilen, neu: [],
      n: N && { st: st + 1, name: N.form > zuTSt(c) ? N.name : '', gold: N.preis, s: ZA.turm[st], zu: mb < N.ws ? `ab Mainbase Stufe ${N.ws}` : '' } };
  }
  if (T.id === 'goldmine') {
    const M = zaMine(Z) || { st: 1, std: ZA.mine.std[0], max: zaLager(1), menge: 0, k: 0 };
    const auf = ZA.mine.std[M.st];
    return { a: 'gm', name: 'Goldmine', st: M.st, max: ZA.mine.std.length, unter: `${zhGold(M.std)} Gold in der Stunde`, bild: ['goldmine:' + zaMineBild(Z)], job: zaJob(Z, 'gm'), mine: M,
      zeilen: [['Gold je Stunde', zhGold(M.std), auf && zhGold(auf)], ['Lager', zhGold(M.max), auf && zhGold(zaLager(M.st + 1))]], neu: [],
      n: auf ? { st: M.st + 1, name: '', gold: ZA.mine.gold[M.st], s: ZA.mine.s[M.st], zu: M.st >= zaMineMax(Z) ? `ab Mainbase Stufe ${M.st}` : '' } : null };
  }
  if (T.id === 'hof') return zaHofInfo(Z);
  return null;
}
// Warum es die nächste Stufe N (zaInfo) noch nicht gibt, als Satz
const zaZuSatz = (p, N) => (N && N.zu ? `Stufe ${N.st}${N.name ? ` „${N.name}“` : ''} gibt es ${N.zu}. ${N.figur ? `Du bist Stufe ${p.level} – sammle draußen Erfahrung.` : 'Verbessere zuerst deine Mainbase.'}` : '');
// Verbessern (Karte und Baukasten): true, wenn der Bau beginnt
function zaVerbessern(T) {
  if (!T) return false;
  if (T.art === 'haus') return zaBaseAusbauen();
  if (T.art === 'mauer' || T.art === 'mtor') return zuAusbauen();
  if (T.id === 'goldmine') return zaMineAusbauen();
  if (T.id === 'hof') return zaHofAusbauen();
  if (T.art === 'turm') {
    ZUB.wahl = T.e[0] + ',' + T.e[1];
    return zuTurmAusbauen();
  }
  return false;
}

// === Antippen ==============================================================================================================
// zaK: sel – Kennung des angetippten Stücks (zbkTeile), seite 'fk': Fähigkeiten des Turms, 'farbe': Mainbase streichen (reiter: 8 Wände,
// 6 Dach, 4 Baustoff), alle: Samen in alle freien Kästen,
// meld: Meldung in der Karte, druck: gerade liegt ein Finger auf der Karte (dann nichts neu aufbauen)
const zaK = { el: null, sel: '', seite: '', reiter: 8, alle: false, meld: null, key: '', druck: 0 };
// Stelle auf dem Bildschirm (CSS-Pixel), h: Höhe in Kacheln; false: hinter der Kamera
function zaSchirm(wx, wy, h, out) {
  if (typeof V3 !== 'undefined' && V3.on) {
    v3Project(wx, wy, h, out);
    return out.z < 1;
  }
  worldToScreen2d(wx, wy, out);
  out.y -= h * TILE * 0.8 * (typeof TILT !== 'undefined' && TILT.on ? TILT.zoom : renderer.zoom) * (out.s || 1);
  return true;
}
// Umriss eines Kastens über seiner Grundfläche auf dem Bildschirm (konvexe Hülle), null: nicht zu sehen
function zaHuelle(R, x, y, w, h, hoch) {
  const P = [];
  for (const [a, b] of [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]) {
    for (const z of [0, hoch]) {
      const o = {};
      if (!zaSchirm((R.cx + a) * TILE, (R.cy + b) * TILE, z, o)) return null;
      P.push([o.x, o.y]);
    }
  }
  P.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const seite = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const halb = (L) => {
    const H = [];
    for (const p of L) {
      while (H.length > 1 && seite(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop();
      H.push(p);
    }
    H.pop();
    return H;
  };
  return halb(P).concat(halb(P.slice().reverse()));
}
// Abstand eines Punkts zum Umriss (0: darin)
function zaWeit(H, px, py) {
  let drin = true;
  let d = Infinity;
  for (let i = 0; i < H.length; i++) {
    const [ax, ay] = H[i];
    const [bx, by] = H[(i + 1) % H.length];
    const vx = bx - ax;
    const vy = by - ay;
    if (vx * (py - ay) - vy * (px - ax) < 0) drin = false;
    const u = zaKlemm(((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
    d = Math.min(d, Math.hypot(px - ax - vx * u, py - ay - vy * u));
  }
  return drin ? 0 : d;
}
// Bäume, Büsche, Möbel und der Ausgang haben keine Karte
const zaKlickbar = (T) => T.art !== 'moebel' && !(T.S && (T.S.fest || T.S.flach || T.S.art === 'baum' || T.S.art === 'busch' || T.S.art === 'tor'));
const zaHoch = (T) => (T.art === 'haus' ? 0.75 + 1.75 * (zaBase(zaMb(zbkZ())).hoch || 1) : T.id === 'goldmine' ? 2.4 : T.id === 'hof' ? 1.4 : T.id === 'presse' ? 1.7 : T.art === 'beet' ? 0.7 : zbkHoch(T));
// Welches Stück liegt unter dem Finger? Das vorderste, das er trifft
function zaTreffer(cx, cy, touch) {
  const s = zbkEigen();
  if (s < 0) return null;
  const p = game.player;
  const Z = zhState(p);
  const R = zhRect(s);
  const drei = zbkDrei();
  const cam = drei ? V3.camera.position : null;
  const innen = Z.hs && zhHausRect(s) && houseAt(p.x, p.y) === zhHausRect(s);
  // Die Münze über der Goldmine und die Balken über den Baustellen gehören zu ihrem Stück
  const zu = touch ? 6 : 1;
  for (const [x0, y0, x1, y1, key] of ZAZ.punkte) {
    if (cx < x0 - zu || cx > x1 + zu || cy < y0 - zu || cy > y1 + zu) continue;
    const T = zbkTeile(Z).find((q) => q.key === key);
    if (T && zaKlickbar(T)) return T;
  }
  // Haustür: mit der Maus geht man dort hinein
  if (Z.hs && !touch) {
    const H = zaHuelle(R, Z.hs[0] + zgHausTuer(Z.hs), Z.hs[1] + Z.hs[3] - 0.5, 2, 0.5, drei ? 1.6 : 0.8);
    if (H && !zaWeit(H, cx, cy)) return null;
  }
  let best = null;
  let bd = Infinity;
  for (const T of zbkTeile(Z)) {
    if (!zaKlickbar(T)) continue;
    // im Haus: der Boden ist zum Gehen da
    if (innen && T.art === 'haus') {
      const w = screenToWorld(cx, cy);
      const [x0, y0, x1, y1] = zgHausInnen(Z.hs);
      const fx = w.x / TILE - R.cx;
      const fy = w.y / TILE - R.cy;
      if (fx > x0 && fx < x1 && fy > y0 && fy < y1 + 1) continue;
    }
    const H = zaHuelle(R, T.x, T.y, T.w, T.h, zaHoch(T));
    if (!H) continue;
    const d = zaWeit(H, cx, cy);
    if (d > (touch ? 10 : 2)) continue;
    const mx = R.cx + T.x + T.w / 2;
    const my = R.cy + T.y + T.h / 2;
    const tief = (cam ? Math.hypot(mx - cam.x, cam.y, my - cam.z) : -(T.y + T.h)) + (d > 0 ? 4 : 0) + (T.art === 'haus' ? 1.5 : 0);
    if (tief < bd) {
      bd = tief;
      best = T;
    }
  }
  return best;
}
function zaAntippen(cx, cy) {
  if (ZBK.an || (typeof ZUL !== 'undefined' && ZUL) || game.aim || zbkEigen() < 0 || zbkFenster()) return false;
  if (typeof MAPLOAD !== 'undefined' && MAPLOAD.on) return false;
  const T = zaTreffer(cx, cy, !!input.touchUi);
  if (!T) {
    zaZu();
    return false;
  }
  zaOeffnen(T);
  return true;
}
function zaOeffnen(T) {
  if (zaK.sel !== T.key) {
    zaK.sel = T.key;
    zaK.seite = '';
    zaK.meld = null;
    if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.16 }, 'item');
  }
  ZUB.wahl = T.art === 'turm' ? T.e[0] + ',' + T.e[1] : null;
  zaK.key = '';
  // die Goldmine leert sich beim Antippen gleich
  if (T.id === 'goldmine') {
    const M = zaMine(zhState(game.player));
    if (M && M.menge > 0) zaMineLeeren();
  }
  // … und der Bauernhof auch
  if (T.id === 'hof') {
    const H = zaHof(zhState(game.player));
    if (H && H.summe > 0) zaHofLeeren();
  }
  zaKarte();
}
function zaZu() {
  if (!zaK.sel && (!zaK.el || zaK.el.hidden)) return;
  zaK.sel = '';
  zaK.key = '';
  zaK.druck = 0;
  if (zaK.el) zaK.el.hidden = true;
  if (!ZBK.an) ZUB.wahl = null;
}
if (typeof selectAt === 'function') {
  const _zaSelectAt = selectAt;
  // eslint-disable-next-line no-global-assign
  selectAt = function (cx, cy) {
    const r = _zaSelectAt.apply(this, arguments);
    if (r) {
      zaZu();
      return r;
    }
    try {
      if (zaAntippen(cx, cy)) return 'npc';
    } catch (err) {
      console.warn('Zuhause antippen:', err);
    }
    return r;
  };
}

// === Karte ================================================================================================================
const zaSvg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ZA_SVG = {
  hammer: zaSvg('<path d="M13.4 10.6 5 19a1.8 1.8 0 0 1-2.6-2.6l8.4-8.4" fill="currentColor" fill-opacity=".35"/><path d="M9.6 6.8 13 3.4c2.4-.8 5 0 6.6 1.8l1.6 1.6-4.6 4.6-1.4-1.6-1.6.8z" fill="currentColor"/>'),
  uhr: zaSvg('<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>'),
  zu: zaSvg('<path d="M6 6l12 12M18 6 6 18"/>'),
  platz: zaSvg('<path d="M12 3v18M3 12h18M12 3 9.6 5.4M12 3l2.4 2.4M12 21l-2.4-2.4M12 21l2.4-2.4M3 12l2.4-2.4M3 12l2.4 2.4M21 12l-2.4-2.4M21 12l-2.4 2.4"/>'),
  dreh: zaSvg('<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.8 3.4v4h-4"/>'),
  tuer: zaSvg('<path d="M6.5 20.5V5A1.8 1.8 0 0 1 8.3 3.2h7.4A1.8 1.8 0 0 1 17.500 5v15.5" fill="currentColor" fill-opacity=".3"/><path d="M4 20.500h16M14.300 12.400v.200"/>'),
  farbe: zaSvg('<path d="M12 3.2a8.8 8.8 0 1 0 0 17.6c1.5 0 2.1-1 1.8-2.2-.4-1.6.5-2.7 2.1-2.7h1.7c2 0 3.3-1.4 3.3-3.6C20.9 7 17 3.2 12 3.2z" fill="currentColor" fill-opacity=".25"/><path d="M7.6 11.4h.01M10.4 7.4h.01M15.2 7.6h.01" stroke-width="3.4"/>'),
  stern: zaSvg('<path d="M12 3.4l2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.4l-5.2 2.9L8 13.5l-4.4-4 5.9-.7z" fill="currentColor" fill-opacity=".4"/>'),
  tropfen: zaSvg('<path d="M12 3c3.6 4.4 5.8 7.2 5.8 10.6a5.8 5.8 0 0 1-11.6 0C6.2 10.2 8.4 7.4 12 3z" fill="currentColor" fill-opacity=".45"/>'),
  auf: zaSvg('<path d="M12 20V6M5.6 12 12 5.4 18.4 12" stroke-width="3"/>')
};
const ZA_MUENZE = '<i class="za-mz"></i>';
function zaCss() {
  if (zaCss.da) return;
  zaCss.da = true;
  const st = document.createElement('style');
  st.textContent = `
#zaKarte{position:fixed;z-index:6;left:50%;bottom:12px;width:min(400px,calc(100vw - 16px));transform:translateX(-50%);padding:9px 11px 11px;border-radius:14px;pointer-events:auto;box-sizing:border-box;
 background:linear-gradient(180deg,rgba(56,66,40,.96),rgba(24,29,17,.97));border:1.5px solid #c9a35a;box-shadow:0 6px 22px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,240,190,.16);color:#f4ecd0;font-size:13px;line-height:1.3;
 -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;animation:za-auf .16s ease-out}
@keyframes za-auf{from{transform:translateX(-50%) translateY(14px);opacity:0}}
#zaKarte[hidden]{display:none}#zaKarte *{box-sizing:border-box}
#zaKarte svg{width:15px;height:15px;flex:none;display:block}
#zaKarte button{font:inherit;margin:0;cursor:pointer;color:#2a2010;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#zaKarte .za-kopf{display:flex;align-items:center;gap:9px}
#zaKarte .za-bild,#zaKarte .za-kopf .za-leer{width:50px;height:44px;object-fit:contain;flex:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
#zaKarte .za-kopf>div{flex:1;min-width:0}
#zaKarte .za-kopf b{display:block;font-size:16px;color:#ffe6a0;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zaKarte .za-kopf small{display:block;font-size:12px;opacity:.92;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#zaKarte .za-leute{display:flex;align-items:center;gap:4px;padding:3px 7px;border-radius:9px;background:rgba(0,0,0,.32);font-weight:700;font-size:12px;color:#f0dfae;white-space:nowrap}
#zaKarte .za-leute.voll{color:#ffb79a}
#zaKarte .za-x{width:30px;height:30px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.34);color:#f0dfae;display:flex;align-items:center;justify-content:center;flex:none}
#zaKarte .za-werte{display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:7px}
#zaKarte .za-werte span{padding:2px 8px;border-radius:8px;background:rgba(0,0,0,.28);font-size:12px;white-space:nowrap}
#zaKarte .za-werte i{font-style:normal;opacity:.75;margin-right:3px}#zaKarte .za-werte b{color:#a8f08a;margin-left:4px}
#zaKarte .za-neu{margin-top:5px;font-size:12px;color:#cfe8ff}
:is(#zhHud,#zbkDock,#zaKarte) .za-look{display:flex;align-items:center;gap:9px;margin-top:6px;padding:3px 10px 3px 4px;border-radius:10px;background:rgba(20,13,8,.42);box-shadow:inset 0 0 0 1px rgba(255,226,160,.16);text-align:left;line-height:1.2}
:is(#zhHud,#zbkDock,#zaKarte) .za-look :is(img,.za-leer){display:block;width:62px;height:50px;flex:none;object-fit:contain;margin:0;padding:2px;box-sizing:border-box;border-radius:7px;background:linear-gradient(180deg,#9fd6f2 0,#dff3ea 52%,#a8d26e 53%,#74ac45 100%);box-shadow:inset 0 0 0 1px rgba(40,22,6,.5)}
:is(#zhHud,#zbkDock,#zaKarte) .za-look b{display:block;font-size:12.5px;color:#f3e3b4}:is(#zhHud,#zbkDock,#zaKarte) .za-look small{display:block;font-size:12px;opacity:.85;margin:0}
:is(#zhHud,#zbkDock,#zaKarte) .za-look.dran{background:linear-gradient(90deg,rgba(255,196,70,.34),rgba(255,196,70,.08));box-shadow:inset 0 0 0 1.5px rgba(255,212,110,.75)}:is(#zhHud,#zbkDock,#zaKarte) .za-look.dran b{color:#ffe27a}
#zbkDock .za-look{flex:none;align-self:center;margin:0}
#zaKarte .za-bar{position:relative;height:20px;margin-top:8px;border-radius:7px;overflow:hidden;background:rgba(0,0,0,.45);border:1px solid rgba(0,0,0,.6)}
#zaKarte .za-bar>i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,#ffe27a,#e0a02e);transition:width .25s linear}
#zaKarte .za-bar.gruen>i{background:linear-gradient(180deg,#b8e86a,#5a9a3a)}#zaKarte .za-bar.gold>i{background:linear-gradient(180deg,#ffd84a,#c98a1e)}
#zaKarte .za-bar.steht>i{background:linear-gradient(180deg,#b3a58a,#7d6f57)}#zaKarte .za-bar.wasser>i{background:linear-gradient(180deg,#8fd6ff,#3782cc)}
#zaKarte .za-bar.wasser{margin-top:4px}#zaKarte .za-bar.wasser.leer{border-color:#c8763a;background:rgba(70,30,8,.6)}#zaKarte .za-bar.wasser svg{width:13px;height:13px;color:#bfe8ff}
#zaKarte .za-bar>span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:5px;font-weight:700;font-size:12px;color:#fff;text-shadow:0 1px 2px #000,0 0 2px #000}
#zaKarte .za-tun{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}
#zaKarte .za-k{display:flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:5px 11px;border-radius:10px;border:1px solid #6a6250;background:linear-gradient(180deg,#e8e0cc,#b9ae92);font-weight:700}
#zaKarte .za-k:active{transform:translateY(1px)}
#zaKarte .za-ja{flex:1 1 150px;border-color:#3f6a1c;background:linear-gradient(180deg,#d6f28a,#7fb83a);flex-direction:column;gap:0;line-height:1.2}
#zaKarte .za-tun.viel .za-ja{flex-basis:100%;order:-1}#zaKarte .za-tun.viel .za-k{flex-grow:1}
#zaKarte .za-tun.zwei .za-k{flex:1 1 42%}#zaKarte .za-tun.drei .za-k{flex:1 1 28%}
#zaKarte .za-ja small{display:flex;align-items:center;gap:4px;font-size:12px;font-weight:700}
#zaKarte .za-ja small svg{width:13px;height:13px;margin-left:4px}
#zaKarte .za-ja.arm small u{color:#b01808}
#zaKarte .za-gold{border-color:#8a6a2a;background:linear-gradient(180deg,#ffe9a8,#e8b840)}
#zaKarte .za-blau{border-color:#2a5a86;background:linear-gradient(180deg,#d4efff,#7fbdea)}
#zaKarte u{text-decoration:none}
#zaKarte .za-k[disabled]{filter:grayscale(.75);opacity:.7;cursor:default}
#zaKarte .za-mz{display:inline-block;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff0b0,#e0a83a 60%,#9a6a1a);box-shadow:0 0 0 1px #5a3e10;flex:none}
#zaKarte .za-satz{margin-top:7px;font-size:12px;color:#ffd9a8}#zaKarte .za-satz.gut{color:#c8f0a0}#zaKarte .za-satz.ruhig{color:#e8dfc0;opacity:.92}
#zaKarte .za-saat{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
#zaKarte .za-chip{position:relative;min-width:52px;height:56px;padding:1px 3px 0;border-radius:10px;border:1.5px solid #7a6032;background:linear-gradient(180deg,#f7ecc9,#d9c08a)}
#zaKarte .za-chip img{width:36px;height:36px;display:block;margin:0 auto}
#zaKarte .za-chip em{display:block;font-style:normal;font-size:9.5px;font-weight:700;line-height:1.1;white-space:nowrap}
#zaKarte .za-chip b{position:absolute;right:2px;top:1px;min-width:16px;padding:0 3px;border-radius:8px;background:#2c3a1e;color:#fff6d0;font-size:11px;line-height:16px;text-align:center}
#zaKarte .za-bunt{border-color:#7a4a8a;background:linear-gradient(100deg,#ffd0d8,#ffe9a8 34%,#c8f0b0 64%,#bfe0ff)}
#zaKarte .za-reiter{display:flex;gap:5px;margin-top:8px}
#zaKarte .za-reiter button{flex:1;min-height:32px;padding:3px 6px;border-radius:9px;border:1px solid rgba(214,200,140,.4);background:rgba(0,0,0,.28);color:#f0dfae;font-weight:700}
#zaKarte .za-reiter button.an{background:linear-gradient(180deg,#ffe9a8,#e0b552);border-color:#8a6a2a;color:#2a2010}
#zaKarte .zf-reihe{display:grid;grid-template-columns:repeat(8,1fr);gap:5px;margin-top:8px}
#zaKarte .zf-f{height:36px}
#zaKarte .za-stoffe{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
#zaKarte .za-stoffe button{min-height:32px;padding:3px 10px;border-radius:9px;border:1px solid #6a6250;background:linear-gradient(180deg,#e8e0cc,#b9ae92);font-weight:700;font-size:12px}
#zaKarte .za-stoffe button.an{background:linear-gradient(180deg,#ffe9a8,#e0b552);border-color:#8a6a2a;box-shadow:0 0 0 1.5px #ffd76a}
#zaKarte .za-haken{display:flex;align-items:center;gap:7px;margin-top:8px;padding:4px 9px;border-radius:9px;border:1px solid rgba(214,200,140,.4);background:rgba(0,0,0,.26);color:#f4ecd0;font-size:12px;font-weight:600}
#zaKarte .za-haken i{width:15px;height:15px;border-radius:4px;border:1.5px solid #c9a35a;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;line-height:1;color:#2a2010}
#zaKarte .za-haken.an i{background:#ffd76a}
#zaKarte .zt-fks{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 0;max-width:none}
#zaKarte.eng{padding:7px 9px 8px;font-size:12px;border-radius:12px}
#zaKarte.eng .za-bild,#zaKarte.eng .za-kopf .za-leer{width:40px;height:34px}
#zaKarte.eng .za-kopf{gap:7px}#zaKarte.eng .za-kopf b{font-size:14.5px}#zaKarte.eng .za-kopf small{font-size:11px}
#zaKarte.eng .za-werte{margin-top:5px;gap:3px 4px}#zaKarte.eng .za-werte span{font-size:11px;padding:1px 6px}
#zaKarte.eng .za-neu,#zaKarte.eng .za-satz{font-size:11px;margin-top:4px}
#zaKarte.eng .za-tun{margin-top:6px;gap:5px}#zaKarte.eng .za-k{min-height:34px;padding:3px 9px}#zaKarte.eng .za-ja{flex-basis:120px}
#zaKarte.eng .za-saat{margin-top:6px;gap:4px}#zaKarte.eng .za-chip{min-width:45px;height:48px}#zaKarte.eng .za-chip img{width:30px;height:30px}#zaKarte.eng .za-chip em{font-size:8.5px}
#zaKarte.eng .za-reiter,#zaKarte.eng .zf-reihe,#zaKarte.eng .za-stoffe{margin-top:6px;gap:4px}#zaKarte.eng .za-reiter button{min-height:28px}#zaKarte.eng .zf-f{height:31px}
#zaKarte.eng .za-stoffe button{min-height:28px;padding:2px 8px;font-size:11px}#zaKarte.eng .za-bunt+.za-k span{display:none}
#zaKarte.eng .za-bar{height:18px;margin-top:6px}#zaKarte.eng .za-haken{margin-top:6px;padding:3px 8px;font-size:11px}
#zhHud .za-box{margin-top:3px;font-size:12px}#zhHud .za-box div{display:flex;align-items:center;gap:5px;color:#ffe2a0}#zhHud .za-box svg{width:13px;height:13px;flex:none}
`;
  document.head.appendChild(st);
}
// Bild des Stücks (kleines Foto des Modells wie im Baukasten). Ändert sich das Aussehen, bleibt das alte Bild stehen, bis das
// neue gezeichnet ist – sonst blinkte es kurz weg
const ZA_ALT = { sel: '', u: '' };
function zaBildHtml(id, hs) {
  let u = '';
  try { u = id ? zbvIcon(id, hs) : ''; } catch (err) { u = ''; }
  if (!u) return '';
  if (u[0] !== '?') Object.assign(ZA_ALT, { sel: zaK.sel, u });
  else if (zaK.sel && ZA_ALT.sel === zaK.sel) u = ZA_ALT.u;
  return u[0] === '?' ? `<span class="za-leer" data-ic="${zhEsc(u.slice(1))}"></span>` : `<img class="za-bild" alt="" src="${u}">`;
}
const zaKnopf = (a, t, cls = '', o = '') => `<button type="button" class="za-k ${cls}" data-za="${a}"${o}>${t}</button>`;
// „Umstellen“ und, wenn das Stück eine Vorderseite hat, „Drehen“ (bei der Mainbase wandert die Tür)
const zaUmstellenKnopf = (T) => (zqDrehbar(T) ? zaKnopf('dreh', T.art === 'haus' ? `${ZA_SVG.tuer}<span>Tür versetzen</span>` : `${ZA_SVG.dreh}<span>Drehen</span>`) : '') + zaKnopf('platz', `${ZA_SVG.platz}<span>Umstellen</span>`);
// Knopf „Verbessern“ mit Preis und Bauzeit
const zaJaKnopf = (p, N, titel) => zaKnopf('auf', `<span>${titel}</span><small>${ZA_MUENZE}<u>${zhGold(N.gold)}</u>${ZA_SVG.uhr}${zaDauer(N.s)}</small>`, 'za-ja' + (p.gold < N.gold ? ' arm' : ''));
// Z: mit Anzeige der freien Bauarbeiter (nur bei Stücken, die man ausbauen kann)
function zaKopfHtml(bild, name, unter, Z) {
  const n = Z ? zaFrei(Z) : 0;
  return `<div class="za-kopf">${bild}<div><b>${zhEsc(name)}</b><small>${zhEsc(unter)}</small></div>` +
    (Z ? `<span class="za-leute${n ? '' : ' voll'}" title="Bauarbeiter: ${n} von ${zaBauer(Z)} frei">${ZA_SVG.hammer}${n}/${zaBauer(Z)}</span>` : '') +
    `<button type="button" class="za-x" data-za="zu" aria-label="Schließen">${ZA_SVG.zu}</button></div>`;
}
const zaSatz = (t, cls = '') => (t ? `<div class="za-satz ${cls}">${zhEsc(t)}</div>` : '');
// Mainbase streichen: Reiter Wände, Dach, Baustoff; jeder Tipp gilt sofort und kostet nichts
function zaFarbHtml(Z) {
  const mb = zaMb(Z);
  const r = zaK.reiter;
  const L = [[8, 'Wände'], [6, 'Dach']].concat(mb > 1 ? [[4, 'Baustoff']] : []);
  return `<div class="za-reiter">${L.map(([i, t]) => `<button type="button" class="${r === i ? 'an' : ''}" data-za="reiter:${i}">${t}</button>`).join('')}</div>` +
    (r === 4 ? `<div class="za-stoffe">${zfWahl(mb).map(([n, t]) => `<button type="button" class="${Z.hs[4] === n ? 'an' : ''}" data-za="ha:4,${n}">${t}</button>`).join('')}</div>` : `<div class="zf-reihe">${zfFarbKnoepfe(Z.hs, mb, r, 'data-za')}</div>`) +
    `<div class="za-tun">${zaKnopf('farbe', 'Fertig', 'za-ja')}</div>`;
}
// Aussehen der eigenen Mainbase ändern (außerhalb des Baukastens): i – Stelle in hs, n – Wert
function zaHausStil(i, n) {
  const Z = zhState(game.player);
  if (!Z.hs || Z.hs[i] === n) return;
  Z.hs = Z.hs.slice();
  Z.hs[i] = n;
  const [x, y, w, h] = Z.hs;
  const R = zhRect(zuMeinS());
  const C = zfFarben(zfLook(Z.hs, zaMb(Z)));
  const f = i === 6 ? zfDachF(Z.hs, zaMb(Z)) : C.face;
  if (typeof particles === 'function') particles((R.cx + x + w / 2) * TILE, (R.cy + y + h * 0.7) * TILE, { count: 20 + w, color: [f, lighter(f, 0.35), darker(f, 0.2)], angle: -Math.PI / 2, spread: 2.8, speed: [20, 70], life: [0.4, 0.9], size: [1.6, 3.2] });
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.2 }, 'item');
  zaNeu();
}
// Karte für alles, was Stufen hat
// Zeile mit Bild: So sieht das Stück ab der nächsten großen Stufe aus. Bringt schon die nächste Stufe den Look, leuchtet sie
function zaLookHtml(I) {
  const K = I.kommt;
  if (!K) return '';
  zaCss(); // im Baumenü war vielleicht noch keine Karte offen
  const dran = (I.job ? I.job.z : I.n ? I.n.st : 0) >= K.ab;
  let u = '';
  try { u = zbvIcon(K.bild[0], K.bild[1]); } catch (err) { u = ''; }
  const bild = !u ? '' : u[0] === '?' ? `<span class="za-leer" data-ic="${zhEsc(u.slice(1))}"></span>` : `<img alt="" src="${u}">`;
  return `<div class="za-look${dran ? ' dran' : ''}">${bild}<span><b>${dran ? `Neuer Look mit Stufe ${K.ab}` : `Neuer Look ab Stufe ${K.ab}`}</b>${K.name ? `<small>${zhEsc(K.name)}</small>` : ''}</span></div>`;
}
function zaStufenHtml(p, Z, T, I) {
  const S = zuSchaden(p);
  const kaputt = T.art === 'haus' ? S.haus < 100 : T.art === 'turm' ? T.e[3] != null : (T.art === 'mauer' || T.art === 'mtor') && S.liste.some((e) => e.art === 'mauer' || e.art === 'tor');
  const kopf = zaKopfHtml(zaBildHtml(I.bild[0], I.bild[1]), I.name, `Stufe ${I.st} von ${I.max} · ${I.unter}`, Z);
  if (zaK.seite === 'farbe' && T.art === 'haus') return kopf + zaFarbHtml(Z);
  if (zaK.seite === 'fk' && T.art === 'turm') return kopf + ztFkHtml(p, T.e) + `<div class="za-tun">${zaKnopf('fk', 'Zurück')}</div>`;
  const N = I.n;
  let h = kopf + zgxLeiste(I.st, I.max, I.job ? I.job.z > I.st : N && !N.zu, I.look);
  h += '<div class="za-werte">' + I.zeilen.map(([t, a, b]) => `<span><i>${t}</i> ${a}${N && b && String(b) !== String(a) ? `<b>→ ${b}</b>` : ''}</span>`).join('') +
    (T.art === 'haus' && S.haus < 100 ? `<span><i>Zustand</i> ${S.haus} %</span>` : T.art === 'turm' && T.e[3] != null ? `<span><i>Zustand</i> ${T.e[3]} %</span>` : '') + '</div>';
  h += zaLookHtml(I);
  if (N && I.neu.length) h += `<div class="za-neu">Neu mit Stufe ${N.st}: ${zhEsc(I.neu.join(', '))}</div>`;
  if (I.mine) h += `<div class="za-bar gold"><i data-za-live="mk"></i><span data-za-live="mt"></span></div>`;
  if (I.hof) h += zaHofLagerHtml(I.hof) + zaHofBalkenHtml();
  if (I.job) h += `<div class="za-bar"><i data-za-live="jk"></i><span>${ZA_SVG.hammer}<span data-za-live="jt"></span></span></div>`;
  let tun = '';
  if (I.mine) tun += zaKnopf('geld', `${ZA_MUENZE}Einsammeln`, 'za-gold');
  if (I.hof) tun += zaKnopf('hofein', `${ZA_EI}Einsammeln`, 'za-gold');
  if (N && !I.job && !N.zu) tun += zaJaKnopf(p, N, N.alle ? `Alle auf Stufe ${N.st}` : `Verbessern auf Stufe ${N.st}`);
  if (kaputt) tun += zaKnopf('rep', `Reparieren · ${zhGold(S.summe)}${ZA_MUENZE}`, 'za-gold');
  if (T.art === 'turm') tun += zaKnopf('fk', `${ZA_SVG.stern}<span>Skills</span>`);
  if (T.art === 'haus') tun += zaKnopf('farbe', `${ZA_SVG.farbe}<span>Farben</span>`, 'za-bunt');
  tun += zaUmstellenKnopf(T);
  h += `<div class="za-tun${N && !I.job && !N.zu && tun.split('<button').length > 4 ? ' viel' : ''}">${tun}</div>`;
  if (!N) h += zaSatz('Höchste Stufe erreicht.', 'gut');
  else if (N.zu && !I.job) h += zaSatz(zaZuSatz(p, N));
  return h;
}
// Knöpfe ohne „Verbessern“: ab vier in gleichmäßigen Zeilen
const zaTunHtml = (tun) => {
  const n = tun.split('<button').length - 1;
  return `<div class="za-tun${n === 4 ? ' zwei' : n > 4 ? ' drei' : ''}">${tun}</div>`;
};
// Beet: Samen aus dem Vorrat, Gießen, Ernten
function zaBeetHtml(p, Z, T) {
  const b = Z.beet && Z.beet[T.i];
  const gs = zhGs(Z);
  const G = zhBeetGedeckt(p, Z);
  const nass = !!(G && G.has(T.i));
  const frei = [];
  let reif = 0;
  let durst = 0;
  for (let i = 0; i < ZH.beete.n; i++) {
    if (!zhBeetDa(i, Z.plus)) continue;
    const q = Z.beet[i];
    if (!q) { frei.push(i); continue; }
    const S = zhBeetStand(q);
    if (S.reif) reif++;
    else if (zhDurst(q, S)) durst++;
  }
  const block = nass || (b && b.gz) ? null : zaBlockEintrag();
  const blockKnopf = block ? zaKnopf('wblock', `${ZA_SVG.tropfen}Wasserblock · ${block.preis ? zhGold(block.preis) + ZA_MUENZE : 'gratis'}`, 'za-blau') : '';
  if (!b) {
    const L = ZH.saat.filter((c) => zsOffen(c, gs) && zsZahl(Z, c.id) > 0);
    const alle = zaK.alle && frei.length > 1;
    return zaKopfHtml(zaBildHtml('beet'), `Beet ${T.i + 1}`, nass ? 'frei · die Erde ist feucht' : 'frei · noch kein Wasser') +
      (L.length ? `<div class="za-satz ruhig">${alle ? `Was soll in alle ${frei.length} freien Beete?` : 'Was möchtest du einpflanzen?'}</div><div class="za-saat">` + L.map((c) =>
        `<button type="button" class="za-chip" data-za="saat" data-c="${c.id}" title="${zhEsc(c.name)} einpflanzen · reif in ${zhDauerText(zhWachsZeit(c, Z) * 60000)}" aria-label="${zhEsc(c.name)} einpflanzen, ${zsSamenText(zsZahl(Z, c.id))}">` +
        `<img src="${zsIcon(c.id)}" alt=""><em>${zhEsc(c.name)}</em><b>${zsZahl(Z, c.id)}</b></button>`).join('') + '</div>' : zaSatz(`Keine Samen mehr. ${zsWo}`)) +
      (L.length && frei.length > 1 ? `<button type="button" class="za-haken${alle ? ' an' : ''}" data-za="alle"><i>${alle ? '✓' : ''}</i>in alle ${frei.length} freien Beete auf einmal</button>` : '') +
      zaTunHtml(`${reif ? zaKnopf('alleernten', `Alles ernten (${reif})`, 'za-gold') : ''}${blockKnopf}${zaKnopf('saatgut', 'Garten')}${zaUmstellenKnopf(T)}`) +
      (nass ? '' : zaSatz(`Ohne Wasser wächst hier nichts. Ein Wasserblock daneben hält die Erde immer feucht, einmal gießen reicht ${zhDauerText(ZH.wasser.dauer)}`, 'ruhig'));
  }
  const S = zhBeetStand(b);
  const bild = `<img class="za-bild" alt="" src="${zsIcon(S.c.id)}">`;
  const unter = S.reif ? 'reif – bereit zum Ernten' : S.trocken ? 'kein Wasser – wächst nicht' : 'die Erde ist feucht, es wächst';
  let tun = '';
  if (S.reif) tun += zaKnopf('ernten', 'Ernten', 'za-gold');
  else if (zhDurst(b, S)) tun += zaKnopf('giessen', `${ZA_SVG.tropfen}Gießen`, 'za-blau');
  if (reif > (S.reif ? 1 : 0)) tun += zaKnopf('alleernten', `Alles ernten (${reif})`, 'za-gold');
  if (durst > 1) tun += zaKnopf('allegiessen', `${ZA_SVG.tropfen}Alle gießen (${durst})`, 'za-blau');
  if (!S.reif) tun += blockKnopf;
  tun += zaUmstellenKnopf(T);
  return zaKopfHtml(bild, S.c.name, `Beet ${T.i + 1} · ${unter}`) + zaBeetBalken(S) + zaTunHtml(tun) +
    (S.reif || b.gz ? '' : zaSatz(`Einmal gießen hält ${zhDauerText(ZH.wasser.dauer)} Ein Wasserblock daneben hält die Erde immer feucht.`, 'ruhig'));
}
// zwei Balken (seit 16.66): wie weit es gewachsen ist, und wie feucht die Erde ist (die Zahlen zählt zaKarteLive)
function zaBeetBalken(S) {
  return `<div class="za-bar ${S.trocken ? 'steht' : 'gruen'}"><i data-za-live="bk"></i><span data-za-live="bt"></span></div>` +
    (S.reif ? '' : `<div class="za-bar wasser${S.trocken ? ' leer' : ''}"><i data-za-live="wk"></i><span>${ZA_SVG.tropfen}<span data-za-live="wt"></span></span></div>`);
}
// Lässt sich noch ein Wasserblock aufstellen? Sein Eintrag im Baukasten (Name, Preis …), sonst null
function zaBlockEintrag() {
  const E = typeof zbkEintrag === 'function' ? zbkEintrag('wasserblock') : null;
  return E && !E.zu && !(E.max != null && E.n >= E.max) ? E : null;
}
// Bester freier Platz für einen Wasserblock an Beet i: wo er viele Beete tränkt, dabei nah am Beet, am liebsten seitlich
function zaBlockPlatz(Z, i) {
  const o = zhBeetKasten(Z, i);
  if (!o) return null;
  const [x0, y0, w, h] = o;
  const weit = Math.ceil(ZA.wasser.weit);
  let best = null;
  for (let y = y0 - weit; y < y0 + h + weit; y++) {
    for (let x = x0 - weit; x < x0 + w + weit; x++) {
      if (!zbkStueckPruef(Z, 'wasserblock', x, y, 0, null).ok) continue;
      const L = zaWasserProbe(Z, x, y);
      if (!L.includes(i)) continue;
      const wert = L.length * 3 - zaAbstand(x, y, o) * 2 + (y >= y0 && y < y0 + h ? 0.6 : 0) - (y < y0 ? 0.3 : 0);
      if (!best || wert > best.wert) best = { x, y, n: L.length, wert };
    }
  }
  return best;
}
// „Wasserblock“ auf der Karte eines Beets ohne Wasser: stellt ihn gleich daneben. Gibt die Meldung zurück
function zaBlockDaneben(T) {
  const p = game.player;
  if (typeof ZUL !== 'undefined' && ZUL) return 'Während eines Überfalls wird nichts gebaut.';
  const B = zaBlockEintrag();
  if (!B) return 'Mehr Wasserblöcke gehen nicht. Versetz einen mit „Umstellen“.';
  if (B.preis > p.gold) return `Zu wenig Gold – ein Wasserblock kostet ${zhGold(B.preis)}.`;
  const P = zaBlockPlatz(zhState(p), T.i);
  if (!P) return 'Neben diesem Beet ist kein Platz für einen Wasserblock.';
  const { ok, grund } = zqDraussen('', () => zbkBaueStueck(zbkSetzVorschau('wasserblock', P.x + 0.5, P.y + 0.5, 0)));
  if (!ok) return grund || 'Das geht gerade nicht.';
  // gleich nachsehen, welche Beete jetzt Wasser haben
  ZH_GARTEN.at = 0;
  zhGartenTick();
  return `Wasserblock steht · ${P.n === 1 ? 'das Beet ist' : `${P.n} Beete sind`} jetzt immer feucht`;
}
// Was tränkt dieser Wasserblock? (für Karte und Markierung: alle Wasserstellen davor werden mitgerechnet)
function zaBlockBeete(Z, x, y) {
  const S = new Set();
  for (const [a, b] of zaWasserStellen(Z)) {
    const L = zaTraenkt(Z, a, b, S);
    if (a === x && b === y) return L;
    for (const i of L) S.add(i);
  }
  return [];
}
function zaAnderesHtml(p, Z, T) {
  const kopf = (u) => zaKopfHtml(zaBildHtml(T.id), T.name, u);
  if (T.id === 'wasserblock') {
    const n = zaBlockBeete(Z, T.x, T.y).length;
    return kopf(`bewässert ${n} von ${ZA.wasser.beete} Beeten`) +
      zaSatz(n >= ZA.wasser.beete ? 'Mehr als fünf schafft ein Block nicht. Für mehr Beete stell einen zweiten auf.' : `Setz Beete daneben: Das Wasser fließt von einem Beet ins nächste, bis zu ${ZA.wasser.beete} insgesamt.`, 'ruhig') +
      `<div class="za-tun">${zaUmstellenKnopf(T)}</div>`;
  }
  if (T.id === 'presse' && typeof saftKarteHtml === 'function') return saftKarteHtml(p, Z, T);
  return kopf(T.S && T.S.art === 'tro' ? 'Trophäe' : T.S && T.S.g ? `Schmuck · ${T.S.g} Gemütlichkeit` : 'Schmuck') + `<div class="za-tun">${zaUmstellenKnopf(T)}</div>`;
}
function zaKarte() {
  const p = game.player;
  if (!zaK.sel) return;
  const s = !p || ZBK.an || (typeof ZUL !== 'undefined' && ZUL) || (typeof ui !== 'undefined' && ui.anyPanelOpen && ui.anyPanelOpen()) ? -1 : zbkEigen();
  const Z = s >= 0 ? zhState(p) : null;
  const T = Z ? zbkTeile(Z).find((q) => q.key === zaK.sel) : null;
  if (!T) return zaZu();
  const R = zhRect(s);
  // zu weit weggelaufen
  if (Math.max(Math.abs(p.x / TILE - R.cx - T.x - T.w / 2) - T.w / 2, Math.abs(p.y / TILE - R.cy - T.y - T.h / 2) - T.h / 2) > 18) return zaZu();
  zaCss();
  zuCss();
  let el = zaK.el;
  if (!el) {
    el = zaK.el = document.createElement('div');
    el.id = 'zaKarte';
    el.hidden = true;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      zaK.druck = 0;
      const b = e.target.closest('[data-za]');
      if (!b || b.disabled) return;
      e.stopPropagation();
      try { zaTun(b); } catch (err) { console.warn('Zuhause Karte:', err); }
    });
    for (const t of ['pointerdown', 'touchstart', 'mousedown', 'wheel']) el.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'pointerdown') zaK.druck = performance.now(); }, { passive: true });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => { if (zaK.druck) zaK.druck = performance.now() - 1200; }, { passive: true });
  }
  if (zaK.meld && performance.now() > zaK.meld.bis) zaK.meld = null;
  // liegt gerade ein Finger auf einem Knopf, wird nichts neu aufgebaut (der Klick ginge sonst verloren)
  if (!zaK.druck || performance.now() - zaK.druck > 1500) {
    const I = zaInfo(p, Z, T);
    const klein = zhhKlein();
    if (klein) zhhCss();
    if (el.classList.contains('handy') !== klein) {
      el.classList.toggle('handy', klein);
      zaK.platz = '';
    }
    // seit 16.61 am Handy: Name und große Tasten (zuhause-handy.js)
    let html = klein ? zhhKarteHtml(p, Z, T, I) : I ? zaStufenHtml(p, Z, T, I) : T.art === 'beet' ? zaBeetHtml(p, Z, T) : zaAnderesHtml(p, Z, T);
    if (zaK.meld) html += zaSatz(zaK.meld.t, zaK.meld.gut ? 'gut' : '');
    if (html !== zaK.key) {
      zaK.key = html;
      el.innerHTML = html;
    }
  }
  if (el.hidden) el.hidden = false;
  zaKarteLive(p, Z, T);
  zaKartePlatz(el);
}
// Zeiten, Balken und Füllstand (ändern sich laufend, ohne die Knöpfe neu aufzubauen)
function zaKarteLive(p, Z, T) {
  const now = Date.now();
  const set = (id, v, breite) => {
    const e = zaK.el.querySelector(`[data-za-live="${id}"]`);
    if (!e) return;
    if (breite) e.style.width = (zaKlemm(v, 0, 1) * 100).toFixed(1) + '%';
    else if (e.textContent !== v) e.textContent = v;
  };
  const I = zaInfo(p, Z, T);
  if (I && I.job) {
    set('jk', (now - I.job.s) / Math.max(1, I.job.e - I.job.s), true);
    set('jt', `${I.job.z > 1 ? `Stufe ${I.job.z}` : 'wird gebaut'} · noch ${zaUhr(I.job.e - now)}`);
  }
  if (I && I.mine) {
    set('mk', I.mine.k, true);
    set('mt', I.mine.voll ? `Lager voll · ${zhGold(I.mine.max)} Gold` : `${zhGold(I.mine.menge)} von ${zhGold(I.mine.max)} Gold`);
  }
  if (I && I.hof) zaHofLive(I.hof, set);
  if (T.id === 'presse' && typeof saftLive === 'function') saftLive(p, set);
  const b = T.art === 'beet' && Z.beet[T.i];
  if (b) {
    const S = zhBeetStand(b, now);
    set('bk', S.reif ? 1 : S.k, true);
    set('bt', S.reif ? 'reif' : S.trocken ? `Wachstum steht · noch ${zaUhr(S.rest)}` : `reif in ${zaUhr(S.rest)}`);
    set('wk', S.feucht, true);
    const eng = zaK.el.classList.contains('handy');
    set('wt', b.gz ? `Feuchtigkeit 100 %${eng ? '' : ' · Wasser daneben'}` : S.trocken ? 'Feuchtigkeit 0 %' : `Feuchtigkeit ${Math.ceil(S.feucht * 100)} % · ${eng ? '' : 'noch '}${zaUhr(S.wRest)}`);
  }
}
// Wo ist Platz? Am Handy quer zwischen Steuerknüppel und Fähigkeiten, sonst über der Leiste
function zaKartePlatz(el) {
  if (el.classList.contains('handy')) return zhhKartePlatz(el);
  const W = innerWidth;
  const H = innerHeight;
  const touch = !!input.touchUi;
  const sig = [W, H, touch].join();
  const now = performance.now();
  if (zaK.platz === sig && now - (zaK.platzT || 0) < 1500) return;
  zaK.platz = sig;
  zaK.platzT = now;
  const box = (e) => {
    if (!e || e.hidden || e.closest('[hidden]')) return null;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };
  let links = 8;
  let rechts = W - 8;
  let unten = 12;
  const eng = touch && (H < 480 || W < 480);
  if (touch) {
    const K = [...document.querySelectorAll('#skillBar .slot,#btnAttack,#quick1,#quick2,#hud .touch-btn')].map(box).filter(Boolean);
    const st = box(document.getElementById('stickBase')) || box(document.getElementById('stick'));
    if (W > H) {
      // quer: unten in der Mitte
      const re = Math.min(W, ...K.filter((r) => r.left > W * 0.4).map((r) => r.left));
      const li = st ? st.right : 0;
      if (re - li > 300) { links = li + 10; rechts = re - 10; } else { links = Math.max(8, re - 320); rechts = re - 10; }
      if (rechts - links < 250) links = Math.max(8, rechts - 250);
    } else {
      // hoch: über Knüppel und Fähigkeiten
      const top = Math.min(H, ...K.filter((r) => r.top > H * 0.4).map((r) => r.top), st ? st.top : H);
      unten = Math.max(12, H - top + 10);
    }
  } else {
    const r = box(document.querySelector('#hud .hud-bottom'));
    if (r && r.top > H * 0.5) unten = H - r.top + 12;
  }
  const breit = Math.min(eng ? 330 : 400, rechts - links);
  el.classList.toggle('eng', eng);
  el.style.width = Math.round(breit) + 'px';
  // Saftpresse am PC: die Karte rückt daneben, damit man beim Pressen zusehen kann (zuhause-saft.js)
  const neben = !touch && typeof saftKarteNeben === 'function' ? saftKarteNeben(el, breit, unten) : null;
  el.style.left = Math.round(neben == null ? (links + rechts) / 2 : neben) + 'px';
  el.style.bottom = Math.round(unten) + 'px';
  el.style.maxHeight = Math.round(H - unten - 10) + 'px';
  el.style.overflowY = 'auto';
}
// Knöpfe der Karte
function zaTun(b) {
  const a = b.dataset.za;
  const p = game.player;
  if (a === 'zu') return zaZu();
  if (zbkEigen() < 0 || ZBK.an) return zaZu();
  const Z = zhState(p);
  const T = zbkTeile(Z).find((q) => q.key === zaK.sel);
  if (!T) return zaZu();
  const sag = (t) => {
    if (!t) return;
    const gut = /^(Gesät|Geerntet|Gegossen|Wasserblock steht)/.test(t);
    zhMsg(t, gut ? 'level' : 'warn');
    zaK.meld = { t, bis: performance.now() + 4200, gut };
  };
  zaK.meld = null;
  if (a === 'auf') {
    if (zaVerbessern(T) && zhhKlein()) zaK.seite = '';
  }
  else if (a === 'rep') zuReparieren();
  else if (a === 'geld') zaMineLeeren();
  else if (a === 'hofein') zaHofLeeren();
  else if (a === 'fk' || a === 'farbe' || a === 'werte') zaK.seite = zaK.seite === a ? '' : a;
  else if (a.startsWith('reiter:')) zaK.reiter = +a.slice(7);
  else if (a.startsWith('ha:')) zaHausStil(...a.slice(3).split(',').map(Number));
  else if (a === 'platz') return zaUmstellen(T);
  else if (a === 'dreh') sag(zqDreheDraussen(T));
  else if (a === 'alle') zaK.alle = !zaK.alle;
  else if (a === 'saat') sag(zaK.alle && zaFreieBeete(Z) > 1 ? zhAllesSaeen(b.dataset.c) : zhSaeen(T.i, b.dataset.c));
  else if (a === 'ernten') sag(zhErnten(T.i));
  else if (a === 'alleernten') sag(zhAllesErnten().join(' · '));
  else if (a === 'giessen') sag(zhGiessen(T.i));
  else if (a === 'allegiessen') sag(zhAllesGiessen());
  else if (a === 'wblock') sag(zaBlockDaneben(T));
  else if (T.id === 'presse' && typeof saftTun === 'function') {
    // seit 16.68: Saft wählen, pressen, trinken (zuhause-saft.js)
    const t = saftTun(a, b.dataset.c);
    if (typeof t === 'string' && t) zaK.meld = { t, bis: performance.now() + 5200, gut: /^(Gepresst|Getrunken)/.test(t) };
  }
  else if (a === 'saatgut') {
    zaZu();
    return zhGartenOeffnen();
  }
  zhShowUpdate();
  zaK.key = '';
  zaKarte();
}
const zaFreieBeete = (Z) => {
  let n = 0;
  for (let i = 0; i < ZH.beete.n; i++) if (zhBeetDa(i, Z.plus) && !Z.beet[i]) n++;
  return n;
};
// „Umstellen“: Das Stück hängt gleich am Zeiger, sonst ändert sich nichts (zuhause-umstellen.js)
function zaUmstellen(T) {
  zaZu();
  zumStart(T);
}
if (typeof window !== 'undefined') {
  // Esc schließt die Karte (nicht gleich das Menü öffnen), R dreht das Stück (seit 16.66)
  window.addEventListener('keydown', (e) => {
    if (!zaK.sel || ZBK.an || (e.code !== 'Escape' && e.code !== 'KeyR')) return;
    if (e.code === 'KeyR') {
      if (e.ctrlKey || e.metaKey || e.altKey || !zaK.el || zaK.el.hidden || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target && e.target.tagName) || !zaK.el.querySelector('[data-za="dreh"]')) return;
      if (!e.repeat) zaTun({ dataset: { za: 'dreh' } });
    } else zaZu();
    e.stopPropagation();
    e.preventDefault();
  }, true);
}

// === Anzeige daheim und Takt ===============================================================================================
// Bauarbeiter und laufende Bauten in der Anzeige oben links
if (typeof zhHud === 'function') {
  const _zaHud = zhHud;
  // eslint-disable-next-line no-global-assign
  zhHud = function () {
    const r = _zaHud.apply(this, arguments);
    const el = zh.el;
    const p = game.player;
    if (!el || el.hidden || !p) return r;
    let box = el.querySelector('.za-box');
    const Z = zbkEigen() >= 0 ? zhState(p) : null;
    const L = Z ? zaJobs(Z).slice().sort((a, b) => a.e - b.e) : [];
    if (!L.length) {
      if (box) box.remove();
      return r;
    }
    zaCss();
    if (!box) {
      box = document.createElement('div');
      box.className = 'za-box';
      box.innerHTML = `<div>${ZA_SVG.hammer}<span></span></div>`;
      const vor = el.querySelector('.zh-b');
      el.insertBefore(box, vor || null);
    }
    const t = L.slice(0, 2).map((J) => `${zaJobName(Z, J)} ${zaUhr(J.e - Date.now())}`).join(' · ') + (L.length > 2 ? ` · +${L.length - 2}` : '');
    const q = box.querySelector('span');
    if (q.textContent !== t) q.textContent = t;
    return r;
  };
}
function zaJobName(Z, J) {
  if (J.a === 'mb') return 'Mainbase';
  if (J.a === 'ms') return 'Mauern';
  if (J.a === 'gm') return 'Goldmine';
  if (J.a === 'hf') return 'Bauernhof';
  const e = (Z.turm || []).find((q) => q[0] === J.x && q[1] === J.y);
  return e ? zuTArt(e[2]).name : 'Turm';
}
// Viermal je Sekunde: Bauzeiten überall, Karte daheim
if (typeof zhTick === 'function') {
  const _zaZhTick = zhTick;
  // eslint-disable-next-line no-global-assign
  zhTick = function () {
    const r = _zaZhTick.apply(this, arguments);
    const p = game.player;
    if (!p || !game.running || (typeof WAECHTER !== 'undefined' && WAECHTER)) {
      zaZu();
      return r;
    }
    if (p.level >= ZH.minLevel && p.zuhause && p.zuhause.v === 2) {
      zaTick(p);
      const Z = p.zuhause;
      // einmal sagen, was neu ist (nicht mitten in der Anleitung)
      if (!Z.zaTipp && Z.hs && Z.tut === 9 && zaDaheim(p) && !ZBK.an) {
        Z.zaTipp = 1;
        zhMsg('Dein Zuhause · Tippe Mainbase, Türme, Mauern oder Beete an: Dort steht, was du verbessern oder einpflanzen kannst.', 'level');
        if (!Z.gm) zhMsg('Neu unter „Bauen → Ressourcen“: die Goldmine (sammelt von selbst Gold) und der Wasserblock für deine Beete – beide umsonst.', 'level');
        delete Z.mbAlt;
      }
      // seit 16.68: der Bauernhof, sobald es ihn gibt (wer noch keinen hat)
      if (!Z.hofTipp && Z.hs && Z.tut === 9 && zaHofBei(zaMb(Z)) && zaDaheim(p) && !ZBK.an) {
        Z.hofTipp = 1;
        if (!Z.hof) zhMsg('Neu unter „Bauen → Ressourcen“: der Bauernhof. Hühner, Bienen und Kühe liefern Eier, Honig und Milch, auch wenn du nicht spielst.', 'level');
      }
      if (Z.mbNeu && zaDaheim(p) && !p.dead && !ZBK.an) zaNeuesHaus(p, Z);
    }
    zaKarte();
    return r;
  };
}

// === Über den Baustellen: Balken mit Restzeit, Münze über der Goldmine, Ei über dem Hof, Ecken um das angetippte Stück ======================
// punkte: wo Balken und Münze zuletzt standen, [x0, y0, x1, y1, Kennung des Stücks] – sie zählen beim Antippen mit
const ZAZ = { at: 0, da: false, punkte: [] };
// In 2D stehen Türme und Mine höher im Bild, als zaSchirm rechnet (ihre Bilder kommen aus den 3D-Modellen, B2.H)
const zaHoch2 = (h) => (typeof V3 !== 'undefined' && V3.on ? h : h * 1.2);
// Höhe der Münze über der Goldmine: ab Stufe 17 über Kuppel und Kristallen
const zaMineHoch = (Q) => zaHoch2(Q.gm && Q.gm[0] > 16 ? 3.8 : 2.7);
// Baustelle als Rechteck in Kacheln ab der Mitte mit Höhe des Balkens
function zaBauOrt(Q, J) {
  if (J.a === 'mb') {
    const h = J.hs || Q.hs;
    return h && [h[0], h[1], h[2], h[3], 1.75 + 1.75 * (zaBase(J.z).hoch || 1) + (J.z > 6 ? 1.6 : 0)];
  }
  if (J.a === 'gm') {
    const e = zaMineTeil(Q);
    return e && [e[1], e[2], 3, 3, zaMineHoch(Q) + 0.2];
  }
  if (J.a === 'hf') {
    const e = zaHofTeil(Q);
    return e && zaHofKasten(e).concat(2.9);
  }
  if (J.a === 't') {
    const e = (Q.turm || []).find((q) => q[0] === J.x && q[1] === J.y);
    const ai = e ? zuTAi(e[2]) : 0;
    return [J.x, J.y, 1, 1, e ? Math.max(3.7, zaHoch2(zuSpitzeH(e[2]) + (ai === 7 ? 1.6 : ai > 3 ? 1.1 : 0.85))) : 3.7];
  }
  // Mauern: am ersten Tor, sonst am südlichsten Stück nahe der Mitte
  const M = Q.mauer || [];
  const e = M.find((q) => q[2]) || M.reduce((a, q) => (!a || q[1] - Math.abs(q[0]) * 0.2 > a[1] - Math.abs(a[0]) * 0.2 ? q : a), null);
  return e && [e[0], e[1], 1, 1, e[2] ? 3.1 : 1.9];
}
function zaKasten(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function zaBalken(ctx, x, y, k, t) {
  const w = 76;
  const h = 10;
  zaKasten(ctx, x - w / 2 - 1.5, y - 1.5, w + 3, h + 3, 6);
  ctx.fillStyle = 'rgba(18,12,8,.9)';
  ctx.fill();
  zaKasten(ctx, x - w / 2, y, w, h, 5);
  ctx.fillStyle = '#4a4030';
  ctx.fill();
  if (k > 0.02) {
    ctx.save();
    zaKasten(ctx, x - w / 2, y, w, h, 5);
    ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#ffe88a');
    g.addColorStop(1, '#e09a26');
    ctx.fillStyle = g;
    ctx.fillRect(x - w / 2, y, w * k, h);
    ctx.restore();
  }
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(18,12,8,.92)';
  ctx.strokeText(t, x, y - 5);
  ctx.fillStyle = '#fff6d8';
  ctx.fillText(t, x, y - 5);
}
// Sprechblase über einem Stück; darin eine Münze (Goldmine) oder ein Ei (Bauernhof, zaHofBlase)
function zaBlase(ctx, x, y, voll) {
  ctx.fillStyle = 'rgba(18,12,8,.9)';
  zaKasten(ctx, x - 19.5, y - 38.5, 39, 34, 11);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 7);
  ctx.lineTo(x + 8, y - 7);
  ctx.lineTo(x, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = voll ? '#ffd24a' : '#fff4d2';
  zaKasten(ctx, x - 17.5, y - 36.5, 35, 30, 9.5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 5.5, y - 7);
  ctx.lineTo(x + 5.5, y - 7);
  ctx.lineTo(x, y + 0.5);
  ctx.closePath();
  ctx.fill();
}
function zaMuenze(ctx, x, y, voll) {
  zaBlase(ctx, x, y, voll);
  const g = ctx.createRadialGradient(x - 3, y - 25, 1, x, y - 21.5, 11);
  g.addColorStop(0, '#fff3b8');
  g.addColorStop(0.55, '#f0b83a');
  g.addColorStop(1, '#a8701a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y - 21.5, 10, 0, 7);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#6a4410';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 21.5, 6.6, 0, 7);
  ctx.strokeStyle = 'rgba(122,78,16,.75)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}
// Ecken um eine Grundfläche
function zaEcken(ctx, R, x, y, w, h, farbe) {
  const r = 0.14;
  const P = [[x - r, y - r], [x + w + r, y - r], [x + w + r, y + h + r], [x - r, y + h + r]].map(([a, b]) => {
    const o = {};
    return zaSchirm((R.cx + a) * TILE, (R.cy + b) * TILE, 0.03, o) ? o : null;
  });
  if (P.some((q) => !q)) return;
  const zug = () => {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = P[i];
      const v = P[(i + 3) % 4];
      const n = P[(i + 1) % 4];
      const f = (q) => Math.min(0.34, 26 / Math.max(1, Math.hypot(q.x - a.x, q.y - a.y)));
      ctx.moveTo(a.x + (v.x - a.x) * f(v), a.y + (v.y - a.y) * f(v));
      ctx.lineTo(a.x, a.y);
      ctx.lineTo(a.x + (n.x - a.x) * f(n), a.y + (n.y - a.y) * f(n));
    }
    ctx.stroke();
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(18,12,8,.7)';
  ctx.lineWidth = 6;
  zug();
  ctx.strokeStyle = farbe;
  ctx.lineWidth = 3;
  zug();
}
// Was ist gerade zu zeichnen? null: nichts
function zaBilder() {
  const p = game.player;
  if (!p || !game.running || (typeof WAECHTER !== 'undefined' && WAECHTER)) return null;
  const s = zhSlotAt(p.x, p.y);
  if (s < 0) return null;
  const B = zhBesuchHier(p, s);
  const Q = B ? B.dat : zhSlotOf(p.name) === s ? p.zuhause : null;
  if (!Q || !Q.land) return null;
  const jobs = Q.jobs || [];
  const M = !B && Q.gm && !ZBK.an && !zaJob(Q, 'gm') ? zaMine(Q) : null;
  const muenze = M && (M.voll || M.k * ZA.mine.lager >= 0.5) ? M : null;
  const T = !B && zaK.sel && !ZBK.an ? zbkTeile(Q).find((q) => q.key === zaK.sel) : null;
  const hof = !B && !ZBK.an && typeof zaHofReif === 'function' ? zaHofReif(Q) : null;
  return jobs.length || muenze || hof || T ? { s, Q, jobs, muenze, hof, T } : null;
}
function zaZeichnen(ctx) {
  const A = zaBilder();
  ZAZ.da = !!A;
  ZAZ.punkte = [];
  if (!A) return;
  const now = Date.now();
  const R = zhRect(A.s);
  const d = renderer.dpr;
  const T0 = ctx.getTransform();
  ctx.save();
  ctx.setTransform(d, 0, 0, d, 0, 0);
  ctx.globalAlpha = 1;
  if (A.T) {
    zaEcken(ctx, R, A.T.x, A.T.y, A.T.w, A.T.h, '#ffffff');
    if (A.T.id === 'wasserblock') {
      for (const i of zaBlockBeete(A.Q, A.T.x, A.T.y)) {
        zaEcken(ctx, R, ...zhBeetKasten(A.Q, i), '#6fd0ff');
      }
    }
  }
  const o = {};
  for (const J of A.jobs) {
    const O = zaBauOrt(A.Q, J);
    if (!O || !zaSchirm((R.cx + O[0] + O[2] / 2) * TILE, (R.cy + O[1] + O[3] / 2) * TILE, O[4], o)) continue;
    if (o.x < -60 || o.y < -60 || o.x > renderer.w + 60 || o.y > renderer.h + 60) continue;
    const y = Math.max(24, o.y);
    zaBalken(ctx, o.x, y, zaKlemm((now - J.s) / Math.max(1, J.e - J.s), 0, 1), zaUhr(J.e - now));
    const mine = J.a === 'gm' ? zaMineTeil(A.Q) : J.a === 'hf' && zaHofTeil(A.Q);
    ZAZ.punkte.push([o.x - 40, y - 18, o.x + 40, y + 12, J.a === 'mb' ? 'haus' : mine ? zgKey(mine) : (J.a === 't' ? 't|' : 'm|') + O[0] + '|' + O[1]]);
  }
  if (A.muenze) {
    const e = zaMineTeil(A.Q);
    if (e && zaSchirm((R.cx + e[1] + 1.5) * TILE, (R.cy + e[2] + 1.5) * TILE, zaMineHoch(A.Q), o)) {
      const y = o.y > -60 ? Math.max(46, o.y) : o.y; // ragt die Mine oben aus dem Bild, bleibt die Münze am Rand sichtbar
      zaMuenze(ctx, o.x, y + (ZAZ.ruhig ? 0 : Math.sin(performance.now() / 320) * 2.5), A.muenze.voll);
      ZAZ.punkte.push([o.x - 21, y - 41, o.x + 21, y + 6, zgKey(e)]);
    }
  }
  if (A.hof) {
    const e = zaHofTeil(A.Q);
    const [x, y, w, h] = zaHofKasten(e);
    if (zaSchirm((R.cx + x + w / 2) * TILE, (R.cy + y + h / 2) * TILE, 2.15, o)) {
      zaHofBlase(ctx, o.x, o.y + (ZAZ.ruhig ? 0 : Math.sin(performance.now() / 320 + 1.6) * 2.5), A.hof.voll);
      ZAZ.punkte.push([o.x - 21, o.y - 41, o.x + 21, o.y + 6, zgKey(e)]);
    }
  }
  ctx.restore();
  ctx.setTransform(T0);
}
if (typeof drawTexts === 'function') {
  const _zaDrawTexts = drawTexts;
  // eslint-disable-next-line no-global-assign
  drawTexts = function (ctx) {
    try { zaZeichnen(ctx); } catch (err) { if (!ZAZ.err) { ZAZ.err = 1; console.warn('Zuhause Baustellen:', err); } }
    return _zaDrawTexts.apply(this, arguments);
  };
}
// Sparsame Anzeige (Grafik „Niedrig“): Solange hier etwas zu sehen ist, wird sie viermal je Sekunde neu gemalt, die Münze wippt nicht
if (typeof ov3Live === 'function') {
  const _zaOv3Live = ov3Live;
  // eslint-disable-next-line no-global-assign
  ov3Live = function (players, skip, spar) {
    if (_zaOv3Live.apply(this, arguments)) return true;
    ZAZ.ruhig = !!spar;
    const da = zaBilder();
    if (!da && !ZAZ.da) return false;
    const now = performance.now();
    if (spar && now - ZAZ.at < 240) return false;
    ZAZ.at = now;
    return true;
  };
}
// Bilder der Karte entstehen wie die der Leiste: höchstens eins je Bild (zbvIconArbeit)
if (typeof render === 'function') {
  const _zaRender = render;
  // eslint-disable-next-line no-global-assign
  render = function () {
    if (!ZBK.an && zaK.sel && (ZBV.warte.length || (ZBV.ic && ZBV.ic.voll.length))) {
      try { zbvIconArbeit(); } catch (err) { ZBV.warte = []; }
    }
    return _zaRender.apply(this, arguments);
  };
}
// Hammerschläge: Staub und Späne an jeder Baustelle, in den ersten zwei Minuten auch leise zu hören
const ZA_SCHLAG = { at: 0, n: 0 };
if (typeof zhTick === 'function') {
  const _zaZhTick2 = zhTick;
  // eslint-disable-next-line no-global-assign
  zhTick = function () {
    const r = _zaZhTick2.apply(this, arguments);
    const now = performance.now();
    if (now - ZA_SCHLAG.at < 700 || document.hidden) return r;
    ZA_SCHLAG.at = now;
    const A = zaBilder();
    if (!A || !A.jobs.length || typeof particles !== 'function') return r;
    ZA_SCHLAG.n++;
    const R = zhRect(A.s);
    const jetzt = Date.now();
    let laut = false;
    for (const J of A.jobs) {
      const O = zaBauOrt(A.Q, J);
      if (!O) continue;
      const k = Math.random();
      const x = (R.cx + O[0] + (O[2] < 2 ? 0.5 : 0.4 + k * (O[2] - 0.8))) * TILE;
      const y = (R.cy + O[1] + O[3]) * TILE;
      particles(x, y - (O[2] < 2 ? 18 : 10 + Math.random() * 22), { count: 6, color: ['#e8d6a8', '#b98a56', '#fff2d0'], angle: -Math.PI / 2, spread: 2.4, speed: [22, 60], life: [0.25, 0.55], size: [1.3, 2.4], drag: 1.6, jitter: 5, gravity: 130 });
      if (jetzt - J.s < 120000) laut = true;
    }
    if (laut && ZA_SCHLAG.n % 2 === 0 && typeof anTon === 'function') anTon('amboss', { vol: 0.07, clip: 0 }, 'item');
    return r;
  };
}
// Ratgeber und Ladetipps
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: typeof RATGEBER_KATEGORIEN !== 'undefined' && RATGEBER_KATEGORIEN.some((k) => k.id === 'karten') ? 'karten' : 'angeln',
    q: 'Wie verbessere ich meine Mainbase, Türme und Mauern?',
    a: () => 'Zu Hause tippst du einfach an, was du verbessern willst: die <b>Mainbase</b> (dein Haus), einen <b>Turm</b>, eine <b>Mauer</b>, die <b>Goldmine</b> oder ein <b>Beet</b>. ' +
      `Auf der Karte steht, was die nächste Stufe bringt, was sie kostet und wie lange gebaut wird. Alles kostet nur Gold, und jede Stufe mehr als die davor. Die Mainbase beginnt als kleine Hütte aus Holz und hat ${ZA.base.length} Stufen bis zum „${ZA.base[ZA.base.length - 1].name}“ (${zhGold(ZA.base[1].gold)} Gold für Stufe 2, ${zhGold(ZA.base[9].gold)} für Stufe 10, ${zhGold(ZA.base[ZA.base.length - 1].gold)} für die letzte); ` +
      `mit jeder Stufe sieht sie besser aus und hält mehr aus, und es gibt mehr und bessere Türme, Mauern und Goldminen-Stufen. Höhere Stufen brauchen auch eine Stufe deiner Figur: Stufe 10 gibt es ab ${zaLv(10)}, Stufe 15 ab ${zaLv(15)} und Stufe ${ZA.base.length} ab ${zaLv(ZA.base.length)}. ` +
      `Die ersten Stufen dauern 10 bis 20 Sekunden, später Minuten und Stunden – gebaut wird auch, wenn du nicht spielst. Jeder Bau braucht einen <b>Bauarbeiter</b>: Am Anfang hast du ${ZA.bauer[0]}, mit höherer Mainbase bis zu ${ZA.bauer[ZA.bauer.length - 1]}.`,
    k: 'mainbase base basis haus stufe level verbessern ausbauen upgrade kosten preis teuer bauzeit bauarbeiter antippen anklicken turm mauer goldmine clash zuhause hütte palast'
  }, {
    c: typeof RATGEBER_KATEGORIEN !== 'undefined' && RATGEBER_KATEGORIEN.some((k) => k.id === 'karten') ? 'karten' : 'angeln',
    q: 'Wie stelle ich zu Hause etwas um?',
    a: () => 'Tippe das Stück an und dann auf <b>Umstellen</b>. Es hängt gleich an deinem Mauszeiger: Ein Klick stellt es ab, <b>R</b> dreht es, <b>Esc</b> bricht ab. Am Handy ziehst du es mit dem Finger an den neuen Platz und tippst auf <b>✓</b>. ' +
      'Grün heißt, es passt; ist es rot, steht oben, warum nicht. Das kostet nichts. Die Mainbase nimmt alles mit, was in ihr steht. Willst du viel auf einmal umräumen, geht das auch unter <b>Bauen → Versetzen</b>.',
    k: 'umstellen verschieben versetzen bewegen verrücken platz ändern haus turm mauer goldmine beet möbel deko zuhause'
  }, {
    c: typeof RATGEBER_KATEGORIEN !== 'undefined' && RATGEBER_KATEGORIEN.some((k) => k.id === 'karten') ? 'karten' : 'angeln',
    q: 'Wie drehe ich zu Hause etwas?',
    a: () => 'Tippe das Stück an und dann auf <b>Drehen</b> (am PC auch Taste <b>R</b>): Es dreht sich auf der Stelle um eine Vierteldrehung, so oft du willst und umsonst. Das geht mit Türmen, der Goldmine, Beeten, der Kochstelle, den meisten Möbeln und fast allem Schmuck. ' +
      'Ein gedrehtes Beet liegt längs und braucht dann drei Felder nach hinten statt zur Seite. Bei der Mainbase heißt der Knopf <b>Tür versetzen</b>: Die Haustür wandert nach links, in die Mitte oder nach rechts, das Haus selbst schaut immer nach vorn. ' +
      'Auch beim Bauen und Umstellen dreht <b>R</b> oder der Knopf <b>Drehen</b>, was du gerade in der Hand hast. Mauern, Bäume, Laternen und der Wasserblock sehen von allen Seiten gleich aus, sie haben keinen Knopf dafür.',
    k: 'drehen rotieren richtung ausrichten seite längs quer umdrehen tür versetzen haus turm goldmine beet möbel deko zuhause taste r'
  }, {
    c: typeof RATGEBER_KATEGORIEN !== 'undefined' && RATGEBER_KATEGORIEN.some((k) => k.id === 'karten') ? 'karten' : 'angeln',
    q: 'Wie streiche ich mein Haus?',
    a: () => `Tippe zu Hause deine <b>Mainbase</b> an und dann auf <b>Farben</b>. Für Wände und Dach gibt es je ${ZF_WAND.length - 1} Farben, dazu „Natur“, die Farbe des Baustoffs. Das kostet nichts und geht, so oft du willst. ` +
      `Alle zwei Stufen wird dein Haus aus etwas Besserem gebaut: ${ZF_STOFF.slice(1, -1).map((S) => S.name).join(', ')} und ${ZF_STOFF[ZF_STOFF.length - 1].name}. Gefällt dir ein früherer Baustoff besser, wähle ihn unter Farben → Baustoff.`,
    k: 'haus farbe farben streichen anmalen malen bunt wand wände dach baustoff material holz stein metall eisen stahl marmor gold mainbase zuhause aussehen'
  }, {
    c: typeof RATGEBER_KATEGORIEN !== 'undefined' && RATGEBER_KATEGORIEN.some((k) => k.id === 'karten') ? 'karten' : 'angeln',
    q: 'Wie funktioniert die Goldmine?',
    a: () => `Die <b>Goldmine</b> (Bauen → Ressourcen, eine je Zuhause, umsonst) sammelt von selbst Gold, auch wenn du nicht spielst. Auf Stufe 1 sind es ${zhGold(ZA.mine.std[0])} Gold in der Stunde, auf Stufe 10 ${zhGold(ZA.mine.std[9])} und auf Stufe ${ZA.mine.std.length} ` +
      `${zhGold(ZA.mine.std[ZA.mine.std.length - 1])}. Ihr Lager fasst ${ZA.mine.lager} Stunden: Schwebt die Münze über der Mine, tippe sie an und das Gold gehört dir. Die Mine geht immer eine Stufe höher als deine Mainbase.`,
    k: 'goldmine mine gold passiv sammeln verdienen geld einsammeln lager zuhause stunde'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => 'Zuhause: Tippe Mainbase, Türme und Mauern an, um sie zu verbessern.', ZH.minLevel],
    ['', () => 'Die Goldmine in deinem Zuhause sammelt weiter Gold, auch wenn du nicht spielst.', ZH.minLevel],
    ['', () => 'Dein Haus gibt es in vielen Farben: Tippe die Mainbase an und wähle „Farben“.', ZH.minLevel],
    ['', () => 'Ohne Wasser wächst zu Hause nichts: Ein Wasserblock hält bis zu fünf Beete neben sich immer feucht.', ZH.minLevel],
    ['', () => 'Zu Hause lässt sich fast alles drehen: antippen und auf „Drehen“, am PC auch mit R.', ZH.minLevel]);
}
