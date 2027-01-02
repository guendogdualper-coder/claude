'use strict';
// Zuhause Teil 7 (16.51, docs/zuhause.md): Mauern und Tore, Überfälle in Wellen.
// - Mauern, Tore und Türme baut man im Baukasten (seit 16.57 zuhause-baukasten.js; hier: Werte, Aufstellen in der Welt,
//   Ausbauen, Reparieren). Durch ein Tor gehen die eigene Figur und Gäste, Plünderer nicht. Abreißen gibt die Hälfte zurück, bei Türmen ein Viertel.
//   Alle Stücke haben die Stufe der Mauer: Holzpalisade, Steinmauer, Festungsmauer, Bollwerk, Zitadellenmauer (je
//   fester, desto teurer; die letzten beiden seit 16.52).
// - Wellen startet man seit 16.65 selbst (Knopf „Welle“, zuhause-wellen.js: Auswahl, wer kommt, Lohn). Nur wer es
//   einschaltet, bekommt sie weiter von selbst, sobald die Zeit um ist und man daheim ist (Z.wauto, zuLeiste).
// - Welle n: Plünderer aus mehreren Richtungen, je Welle mehr (seit 16.65 nicht mehr stärker), ab Welle 3 mit
//   Elite, jede fünfte mit einem Anführer. Sie ziehen zu den bepflanzten Beeten und zertrampeln, was sie erreichen.
//   Mauern und Tore halten sie auf, bis sie sie eingeschlagen haben. Wer alle besiegt, bekommt Gold und Erfahrung, und
//   die nächste Welle wird größer. (Bis 16.51 standen danach alle Mauern wieder – seit 16.52 bleibt der Schaden.)
// - Mehrspieler: die Plünderer führt, wer die Monster führt (allein man selbst, im Kanal der Host bzw. der
//   Welt-Wächter). Mitspieler bitten den Host ('zur' mit Mauern und Beeten), der Host meldet den Stand ('zus'),
//   eingeschlagene Mauern ('zuw'), zertrampelte Beete ('zut'), die nächste Gruppe ('zug', seit 16.65), das Ende ('zue')
//   oder eine Absage ('zua').
// Teil 8 (16.52): Wachtürme (fünf Stufen) schießen Pfeile über die Mauern auf Plünderer in Reichweite. Größere Wellen in drei Gruppen; die Plünderer greifen auch
// das Haus (Leben 100 % … 0 %) und die Türme an. Der Schaden bleibt: eingeschlagene Stücke liegen als Schutt da, bis man
// sie repariert („Reparieren“ in der Anzeige daheim, kostet Gold). Ein zerstörtes Haus kostet die Welle nicht, aber
// bis zur Reparatur gibt es kein Ausruhen im Bett. Neue Meldungen: 'zuh' (Haus zerstört), 'zuf' (Schüsse der Türme, nur
// zum Ansehen); 'zus' trägt den Schaden (h, hh), 'zue' den ganzen Stand (wm, hh).
// Teil 9 (16.53): Turmarten – neben dem Pfeilturm der Frostturm (Eis bremst die Plünderer) und der Feuerturm (Feuerkugeln
// treffen alle um das Ziel); dazu der Wasserspender, der die Beete in seiner Nähe gießt
// (zuhause-garten.js). Drei Mauerstufen mehr bis Metall: Eisenmauer, Stahlmauer, Seelensteinmauer. Seit 16.59
// schaltet die Stufe der Mainbase Türme und Mauern frei, der Ausbau braucht Zeit (zuhause-ausbau.js). Geschosse von Frost- und Feuerturm fliegen im Bogen von der Turmspitze.
// Seit 16.54 liegen Aussehen und Geschosse in eigenen Dateien: zuhause-tuerme.js (3D), zuhause-tuerme2d.js (2D),
// zuhause-turmkraft.js (Fähigkeiten der Türme, Schüsse und ihre Bilder).
// Seit 16.57 (Teil 11, freies Grundstück): Haus, Beete und Land sind bei jedem anders. Plünderer kommen aus dem Waldrand.
// Führt ein Mitspieler den Überfall, schickt der Besitzer Land und Bauten mit ('zur'), und der Host baut sie so lange bei
// sich auf (zuHostLand).
// Seit 16.58 (Teil 12) stehen Mauern, Tore und Türme bis ans letzte Feld des Landes; ringsum liegt Unterholz (ZG_SAUM), durch
// das die Plünderer aus den Bäumen brechen (zuSpawn). Tore sind groß: drei Kacheln der Mauer, in der Mitte geht man hindurch
// (zuTorB, zuKacheln).
// Seit 16.95: Gäste sehen den Überfall mit – der Besitzer reicht ihnen weiter, was der Host meldet ('zhw' mit der Meldung in w,
// zuGaesteSagen → zuGastMeldung). Auch der Host selbst darf dabei zu Gast sein (zuHostGast). Wechselt mitten in der Welle der
// Host, bittet der Besitzer den neuen um die Plünderer, die noch fehlen ('zur' mit r, zuWeiter); solange der Kanal ohne Host ist,
// führt er sie selbst.
// Keine Bodenringe, Runen oder Sterne als Effekt – nur Partikel.

const ZU = {
  stufen: [
    { name: 'Holzpalisade', preis: 40, hp: 12, ws: 1, auf: 0, farbe: '#a07850' },
    { name: 'Steinmauer', preis: 100, hp: 24, ws: 3, auf: 8000, farbe: '#b0aa9e' },
    { name: 'Festungsmauer', preis: 180, hp: 40, ws: 5, auf: 45000, farbe: '#7d8590' },
    { name: 'Bollwerk', preis: 280, hp: 60, ws: 9, auf: 150000, farbe: '#5c636e' },
    { name: 'Zitadellenmauer', preis: 400, hp: 85, ws: 11, auf: 350000, farbe: '#d6cdb6' }
  ],
  // seit 16.58 drei Kacheln breit; weit: so weit neben der Mitte ist der Durchgang frei (Bildpunkte, zwischen den Pfeilern)
  tor: { preis: 500, hp: 2.5, weit: 28 },
  // seit 16.52: Wachtürme – preis: Bau bzw. Ausbau auf diese Stufe, dmg: Anteil am Leben eines Plünderers je Pfeil,
  // reich: Reichweite (Kacheln), cd: Sekunden je Schuss, ws: ab Stufe der Mainbase (bis 16.58: Wohnstufe), Bauzeit in ZA.turm
  turm: {
    stufen: [
      { name: 'Holzturm', preis: 1500, hp: 30, ws: 1, dmg: 0.1, reich: 6, cd: 1.2 },
      { name: 'Steinturm', preis: 6000, hp: 50, ws: 3, dmg: 0.14, reich: 6.5, cd: 1.1 },
      { name: 'Wehrturm', preis: 24000, hp: 75, ws: 7, dmg: 0.19, reich: 7, cd: 1.0 },
      { name: 'Bollwerkturm', preis: 75000, hp: 105, ws: 11, dmg: 0.25, reich: 7.5, cd: 0.9 },
      { name: 'Zitadellenturm', preis: 200000, hp: 140, ws: 15, dmg: 0.32, reich: 8, cd: 0.8 }
    ],
    max: [2]
  },
  // seit 16.52: das Haus hält hp + proWs × Stufe der Mainbase Treffer aus
  haus: { hp: 145, proWs: 15 },
  // Reparatur: Mauerstück und Tor ein Teil ihres Preises, Turm je Stufe, Haus je fehlendem Prozent
  // (höher von [0] und Stufe × [1], dazu [2] je Stufe der Mainbase: auf Charakterstufe 10 etwa 400 Gold für ein zerstörtes Haus, Stufe 80 etwa 2.800)
  // Der Ausbau kostet seit 16.66 mehr, das Reparieren nicht (Anteile entsprechend kleiner)
  rep: { mauer: 0.22, tor: 0.2, turm: 350, haus: [2, 0.2, 1] },
  // Abreißen: Mauern und Tore geben die Hälfte zurück, Türme seit 16.66 ein Viertel – seit 16.70 gerechnet mit den Preisen bis 16.69
  // (zuTurmWert), damit niemand an alten Türmen verdient
  max: 320, maxTore: 10, rueck: 0.5, rueckTurm: 0.25,
  warn: 12,                 // Sekunden Vorwarnung, wenn die Welle von selbst kommt
  seek: 8,                  // Plünderer jagen Spieler in dieser Nähe (Kacheln)
  trampel: 2.2,             // so lange (s) an einem Beet, dann ist es zertrampelt
  hit: { mob: 0.6, elite: 1.2, leader: 3 }, // je Schlag auf Mauer, Turm oder Haus (seit 16.65 weniger, es sind mehr)
  weg: 8,                   // so lange (s) darf man während des Überfalls weg sein
  warte: 10                 // so lange (s) wartet man als Mitspieler auf die Antwort des Hosts
};
// seit 16.53: drei Mauerstufen mehr, mehr Türme und Wasserspender (seit 16.59 je Stufe der Mainbase, seit 16.64 sind es zwanzig) und die Turmarten. Im Spielstand steht die Art in der Stufe: Art × 10 + Stufe (Pfeil 1–5 wie
// bisher, Frost 11–15, Feuer 21–25, Wasser 31–33) – so bleiben alte Spielstände und Meldungen gültig.
ZU.stufen.push(
  { name: 'Eisenmauer', preis: 540, hp: 115, ws: 13, auf: 700000, farbe: '#4a4f57' },
  { name: 'Stahlmauer', preis: 700, hp: 150, ws: 15, auf: 1300000, farbe: '#9aa6b6' },
  { name: 'Seelensteinmauer', preis: 900, hp: 200, ws: 19, auf: 2200000, farbe: '#4a3a62' }
);
ZU.turm.max = [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 12];
ZU.wasserMax = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 5];
// slow: so viel langsamer (Anteil), slowDur: so lange (s); flaeche: Radius der Feuerkugel (Kacheln); giess: Reichweite des
// Wasserspenders (Kacheln)
ZU.arten = [
  { id: 'pfeil', name: 'Pfeilturm', kurz: 'Pfeil', text: 'schießt Pfeile über die Mauern', stufen: ZU.turm.stufen },
  { id: 'frost', name: 'Frostturm', kurz: 'Frost', text: 'Eis bremst die Plünderer', stufen: [
    { name: 'Reifturm', preis: 4000, hp: 28, ws: 3, dmg: 0.04, reich: 5, cd: 1.6, slow: 0.35, slowDur: 2 },
    { name: 'Frostturm', preis: 12000, hp: 45, ws: 5, dmg: 0.05, reich: 5.5, cd: 1.45, slow: 0.42, slowDur: 2.2 },
    { name: 'Eisturm', preis: 40000, hp: 68, ws: 9, dmg: 0.07, reich: 6, cd: 1.3, slow: 0.5, slowDur: 2.5 },
    { name: 'Gletscherturm', preis: 110000, hp: 95, ws: 13, dmg: 0.09, reich: 6.5, cd: 1.15, slow: 0.56, slowDur: 2.8 },
    { name: 'Frostzitadelle', preis: 260000, hp: 125, ws: 17, dmg: 0.12, reich: 7, cd: 1.0, slow: 0.62, slowDur: 3 }
  ] },
  { id: 'feuer', name: 'Feuerturm', kurz: 'Feuer', text: 'Feuerkugeln treffen alle um das Ziel', stufen: [
    { name: 'Glutturm', preis: 7000, hp: 32, ws: 5, dmg: 0.08, reich: 5.5, cd: 2.2, flaeche: 1.2 },
    { name: 'Feuerturm', preis: 20000, hp: 50, ws: 7, dmg: 0.11, reich: 6, cd: 2.0, flaeche: 1.35 },
    { name: 'Flammenturm', preis: 60000, hp: 75, ws: 11, dmg: 0.14, reich: 6.5, cd: 1.85, flaeche: 1.5 },
    { name: 'Glutbastion', preis: 150000, hp: 105, ws: 15, dmg: 0.18, reich: 7, cd: 1.7, flaeche: 1.65 },
    { name: 'Feuerzitadelle', preis: 320000, hp: 140, ws: 19, dmg: 0.22, reich: 7.5, cd: 1.55, flaeche: 1.8 }
  ] },
  { id: 'wasser', name: 'Wasserspender', kurz: 'Wasser', text: 'gießt die Beete in seiner Nähe', stufen: [
    { name: 'Regentonne', preis: 2500, hp: 20, ws: 1, giess: 3.5 },
    { name: 'Wasserspender', preis: 12000, hp: 35, ws: 5, giess: 5 },
    { name: 'Sprühbrunnen', preis: 45000, hp: 55, ws: 9, giess: 7 }
  ] }
];
// Stufen der Türme (seit 16.70): zwanzig je Turm, beim Wasserspender zehn. Alle fünf Stufen bekommt er eine neue Form mit eigenem Namen
// und Aussehen – „stufen“ einer Art sind diese Formen, sie beginnen auf Stufe 1, 5, 10, 15 und 20 (formAb). Dazwischen wachsen die Werte
// gleichmäßig (zuTTafel). Im Code des Turms steht hinten wie bisher Art × 10 + Form, die achte Stelle (ZT_FEIN) zählt die Stufen über der
// ersten dieser Form. Türme von vor 16.70 (Stufe 1–5) stehen damit von selbst auf Stufe 1, 5, 10, 15 oder 20: gleich stark wie vorher
// preise: Gold je Stufe (docs/zuhause.md, Teil 24). „preis“ in den Formen ist der Preis bis 16.69 – nach ihm richtet sich, was das Abreißen
// bringt (zuTurmWert), sonst verdiente daran, wer noch zu alten Preisen gebaut hat
ZU.formAb = [1, 5, 10, 15, 20];
ZU.preise = {
  pfeil: [1500, 2200, 3200, 4800, 7000, 9500, 13000, 18000, 24000, 32000, 42000, 54000, 70000, 85000, 110000, 130000, 160000, 190000, 230000, 280000],
  frost: [4000, 5400, 7500, 10000, 14000, 18000, 24000, 30000, 40000, 52000, 65000, 80000, 100000, 120000, 150000, 180000, 210000, 250000, 300000, 360000],
  feuer: [7000, 9500, 12000, 17000, 22000, 28000, 36000, 46000, 58000, 75000, 90000, 110000, 140000, 160000, 200000, 240000, 280000, 320000, 380000, 450000],
  wasser: [2500, 4000, 6000, 9500, 15000, 21000, 29000, 40000, 54000, 75000],
  blitz: [20000, 23000, 27000, 32000, 36000, 44000, 52000, 60000, 75000, 90000, 110000, 130000, 150000, 180000, 220000, 260000, 300000, 360000, 420000, 500000],
  golem: [30000, 34000, 40000, 46000, 52000, 60000, 75000, 90000, 100000, 120000, 150000, 170000, 200000, 240000, 280000, 320000, 380000, 440000, 520000, 600000],
  drache: [50000, 56000, 65000, 70000, 80000, 95000, 110000, 130000, 150000, 180000, 210000, 240000, 280000, 320000, 380000, 440000, 500000, 580000, 650000, 750000],
  seele: [90000, 100000, 110000, 120000, 130000, 150000, 170000, 190000, 210000, 240000, 270000, 320000, 360000, 400000, 460000, 520000, 600000, 700000, 800000, 900000]
};
const ZT_FEIN = 1e7;
// Form (1–5) einer Stufe
const zuFormBei = (st) => ZU.formAb.reduce((f, ab, i) => (st >= ab ? i + 1 : f), 1);
// Werte je Stufe einer Art: { st, form, name, preis, ws, hp, dmg, … }, Stelle 0 ist Stufe 1
function zuTTafel(ai) {
  const A = ZU.arten[ai];
  if (A.tafel) return A.tafel;
  const n = A.stufen.length;
  const out = [];
  for (let st = 1; st <= ZU.formAb[n - 1]; st++) {
    const form = zuFormBei(st);
    const a = A.stufen[form - 1];
    const b = A.stufen[Math.min(n, form + 1) - 1];
    const k = form < n ? (st - ZU.formAb[form - 1]) / (ZU.formAb[form] - ZU.formAb[form - 1]) : 0;
    const W = Object.assign({}, a, { st, form, preis: ZU.preise[A.id][st - 1], ws: Math.floor(a.ws + (b.ws - a.ws) * k + 1e-9) });
    for (const [w, s] of [['hp', 0], ['dmg', 4], ['reich', 2], ['cd', 3], ['slow', 3], ['slowDur', 2], ['flaeche', 2], ['giess', 1], ['atem', 2], ['strahl', 2]]) if (a[w] != null) W[w] = +(a[w] + (b[w] - a[w]) * k).toFixed(s);
    out.push(W);
  }
  A.tafel = out;
  return out;
}
// seit 16.54 stehen über den letzten zwei Ziffern die Fähigkeiten des Turms (zuhause-turmkraft.js)
const zuTAi = (c) => { const a = Math.floor(((c | 0) % 100) / 10); return ZU.arten[a] ? a : 0; };
const zuTArt = (c) => ZU.arten[zuTAi(c)];
// Form (1–5: Name und Aussehen), Stufe (1–20), höchste Stufe der Art und die Werte dieser Stufe
const zuTSt = (c) => Math.max(1, Math.min(zuTArt(c).stufen.length, (c | 0) % 10 || 1));
const zuTFein = (c) => { const f = zuTSt(c); return f < zuTArt(c).stufen.length ? Math.min(Math.floor((c | 0) / ZT_FEIN) % 10, ZU.formAb[f] - ZU.formAb[f - 1] - 1) : 0; };
const zuTStufe = (c) => ZU.formAb[zuTSt(c) - 1] + zuTFein(c);
const zuTMax = (c) => ZU.formAb[zuTArt(c).stufen.length - 1];
const zuTDef = (c) => zuTTafel(zuTAi(c))[zuTStufe(c) - 1];
// Code einer Art in dieser Form (auf ihrer ersten Stufe) und auf dieser Stufe
const zuTCode = (ai, form) => ai * 10 + form;
const zuTCodeSt = (ai, st) => zuTCode(ai, zuFormBei(st)) + (st - ZU.formAb[zuFormBei(st) - 1]) * ZT_FEIN;
const zuIstWasser = (c) => zuTAi(c) === 3;
const zuTGueltig = (c) => Number.isInteger(c) && !!ZU.arten[Math.floor(c / 10)] && c % 10 >= 1 && c % 10 <= ZU.arten[Math.floor(c / 10)].stufen.length;
// Welche Beete gießen die Wasserspender (seit 16.53)? Ganze Spender (nicht zerstört), Abstand Spendermitte–Beetmitte in
// Kacheln höchstens „giess“. Lage der Beete wie gespeichert (auch unterwegs, zhGartenTick)
function zuGiessBeete(s, Z) {
  const out = new Set();
  if (!ZH.beete || !Array.isArray(Z.turm) || !Array.isArray(Z.beet)) return out;
  const sp = [];
  for (const e of Z.turm) {
    if (!zuIstWasser(e[2]) || e[3] === 0) continue;
    const T = zuTWerte(e[2]);
    if (T && T.giess) sp.push([e[0] + 0.5, e[1] + 0.5, T.giess]);
  }
  if (!sp.length) return out;
  for (let i = 0; i < ZH.beete.n; i++) {
    const o = zhBeetKasten(Z, i);
    if (!o || !zhBeetDa(i, Z.plus)) continue;
    const bx = o[0] + o[2] / 2;
    const by = o[1] + o[3] / 2;
    if (sp.some(([x, y, r]) => hyp(bx - x, by - y) <= r)) out.add(i);
  }
  return out;
}

// --- Stand -------------------------------------------------------------------------------------------------------------
// Z.mauer: [[ox, oy, t, h]] (Kachel ab der Mitte des Grundstücks, t: 0 Mauer, 1 Tor; h seit 16.52: Schaden in Prozent, der
// bleibt – 0 eingeschlagen, ohne h ist das Stück heil) · Z.ms: Stufe 1–8 (seit 16.53) · Z.welle: nächste Welle
// Z.ueb: seit wann sich die Leiste füllt (ms) · Z.siege: abgewehrte Überfälle · Z.uebMeld: Leiste schon gemeldet
// seit 16.52: Z.turm [[ox, oy, Stufe, h]] · Z.hausHp: Leben des Hauses in Prozent (fehlt: 100)
// seit 16.58: Tor [ox, oy, 1, h, b] über drei Kacheln – ox, oy ist die Mitte, b 1 in einer Mauer von West nach Ost, 2 in einer
// von Nord nach Süd; h steht dann immer da (100: heil). Ohne b ist es ein kleines Tor von früher (eine Kachel)
// Z.torGeld: Gold für Mauerstücke, die beim Vergrößern alter Tore weggefallen sind (zuTorGeld)
const zuH = (h) => (Number.isInteger(h) && h >= 0 && h < 100 ? h : null);
const zuMitH = (e, h) => (zuH(h) === null ? e : e.concat([h]));
const zuTorB = (e) => (e[2] === 1 && (e[4] === 1 || e[4] === 2) ? e[4] : 0);
// alle Kacheln eines Stücks (großes Tor: drei, sonst eine)
const zuKacheln = (e) => {
  const b = zuTorB(e);
  return b ? [-1, 0, 1].map((d) => (b === 1 ? [e[0] + d, e[1]] : [e[0], e[1] + d])) : [[e[0], e[1]]];
};
// dasselbe Stück mit diesem Schaden (null oder 100: heil)
const zuMitSchaden = (e, h) => (zuTorB(e) ? [e[0], e[1], 1, zuH(h) === null ? 100 : h, e[4]] : zuMitH(e.slice(0, 3), h));
function zuMauerPruefen(m) {
  if (!Array.isArray(m)) return [];
  const out = [];
  const seen = new Set();
  let tore = 0;
  for (const e of m) {
    if (!Array.isArray(e) || out.length >= ZU.max + ZU.maxTore) break;
    const [x, y, t] = e;
    if (!Number.isInteger(x) || !Number.isInteger(y) || Math.abs(x) > ZH.landMax[0] || Math.abs(y) > ZH.landMax[1]) continue;
    if (seen.has(x + ',' + y)) continue;
    const tor = t === 1 && tore < ZU.maxTore;
    let q = [x, y, tor ? 1 : 0];
    if (tor && zuTorB(e)) {
      const gross = [x, y, 1, zuH(e[3]) === null ? 100 : e[3], e[4]];
      if (!zuKacheln(gross).some(([a, c]) => seen.has(a + ',' + c))) q = gross;
    }
    if (!zuTorB(q)) q = zuMitH(q, e[3]);
    if (tor) tore++;
    for (const [a, c] of zuKacheln(q)) seen.add(a + ',' + c);
    out.push(q);
  }
  return out;
}
// Türme: je eine Kachel, nicht auf einem Mauerstück, höchstens so viele wie bei der höchsten Stufe der Mainbase
function zuTurmPruefen(m, mauer) {
  if (!Array.isArray(m)) return [];
  const out = [];
  const seen = new Set((mauer || []).flatMap(zuKacheln).map(([x, y]) => x + ',' + y));
  // seit 16.53: Türme und Wasserspender je für sich gezählt, die Art steckt in der Stufe (zuTCode)
  const maxT = ZU.turm.max[ZU.turm.max.length - 1];
  const maxW = ZU.wasserMax[ZU.wasserMax.length - 1];
  let nT = 0;
  let nW = 0;
  for (const e of m) {
    if (!Array.isArray(e) || out.length >= maxT + maxW) break;
    const [x, y, st] = e;
    if (!Number.isInteger(x) || !Number.isInteger(y) || Math.abs(x) > ZH.landMax[0] || Math.abs(y) > ZH.landMax[1]) continue;
    const k = x + ',' + y;
    if (seen.has(k)) continue;
    const c = zuCodePruefen(st);
    const w = zuIstWasser(c);
    if (w ? nW >= maxW : nT >= maxT) continue;
    if (w) nW++;
    else nT++;
    seen.add(k);
    out.push(zuMitH([x, y, c], e[3]));
  }
  return out;
}
// Tore bis 16.57 waren eine Kachel breit: einmal je Spielstart werden sie groß, in der Richtung ihrer Mauer. Mauerstücke, auf
// denen das große Tor steht, und Tore, die dabei zu einem zusammenwachsen, werden ganz erstattet. Ist kein Platz, bleibt das kleine
const ZU_BREIT = new WeakSet();
function zuToreBreiter(Z) {
  const klein = (e) => e[2] === 1 && !zuTorB(e);
  if (!Z.mauer.some(klein)) return;
  const C = zgKachelStand(Z);
  const an = new Map();
  const merk = (e) => { for (const [x, y] of zuKacheln(e)) an.set(x + ',' + y, e); };
  Z.mauer.forEach(merk);
  const at = (x, y) => an.get(x + ',' + y);
  const steht = (x, y) => (at(x, y) || (Z.turm || []).some((e) => e[0] === x && e[1] === y && !zuIstWasser(e[2])) ? 1 : 0);
  const frei = (x, y) => !zgImLand(Z.land, x, y) || !C.B.has(x + ',' + y) || C.B.get(x + ',' + y) === 'vor';
  let gold = 0;
  let n = 0;
  for (const e of Z.mauer.filter(klein).sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
    if (at(e[0], e[1]) !== e) continue;
    const quer = steht(e[0] - 1, e[1]) + steht(e[0] + 1, e[1]) >= steht(e[0], e[1] - 1) + steht(e[0], e[1] + 1);
    const [dx, dy] = quer ? [1, 0] : [0, 1];
    // bis zu drei kleine Tore nebeneinander werden eines
    const reihe = [e];
    while (reihe.length < 3) {
      const q = at(e[0] + dx * reihe.length, e[1] + dy * reihe.length);
      if (!q || !klein(q)) break;
      reihe.push(q);
    }
    for (const m of reihe.length === 3 ? [1] : reihe.length === 2 ? [0, 1] : [0, -1, 1]) {
      const neu = [e[0] + dx * m, e[1] + dy * m, 1, Math.min(...reihe.map((q) => (q[3] == null ? 100 : q[3]))), quer ? 1 : 2];
      const K = zuKacheln(neu);
      if (!K.every(([x, y]) => { const q = at(x, y); return zgImLand(Z.land, x, y) && (q ? !q[2] || reihe.includes(q) : zgKachelBau(Z, x, y, C)); })) continue;
      // verschoben nur, wenn man davor und dahinter weiterkommt
      if (m !== 0 && !(frei(neu[0] + dy, neu[1] + dx) && frei(neu[0] - dy, neu[1] - dx))) continue;
      const weg = new Set([...K.map(([x, y]) => at(x, y)).filter(Boolean), ...reihe]);
      for (const q of weg) {
        if (q !== e) gold += zuWerte(Z.ms || 1, q[2]);
        an.delete(q[0] + ',' + q[1]);
      }
      Z.mauer = Z.mauer.filter((q) => !weg.has(q)).concat([neu]);
      merk(neu);
      n++;
      break;
    }
  }
  if (n) Z.torGeld = { n: ((Z.torGeld && Z.torGeld.n) | 0) + n, gold: ((Z.torGeld && Z.torGeld.gold) | 0) + gold };
}
// Gold und Nachricht dazu, sobald die Figur daheim ist (zhTick)
function zuTorGeld(p) {
  const Z = p && p.zuhause;
  const G = Z && Z.torGeld;
  if (!G || !game.running || p.dead || !(zhSlotAt(p.x, p.y) >= 0)) return;
  delete Z.torGeld;
  const gold = Number.isFinite(G.gold) ? Math.max(0, Math.min(40000, Math.round(G.gold))) : 0;
  p.gold = (p.gold || 0) + gold;
  zhMsg(`${G.n === 1 ? 'Dein Tor ist' : 'Deine Tore sind'} jetzt groß: drei Felder breit, mit zwei Flügeln.` + (gold ? ` Für die ersetzten Stücke bekommst du ${zhGold(gold)} Gold.` : ''), 'level');
  if (typeof saveGame === 'function') saveGame();
}
function zuPruefen(Z) {
  Z.mauer = zuMauerPruefen(Z.mauer);
  Z.turm = zuTurmPruefen(Z.turm, Z.mauer);
  // seit 16.57 nur auf dem eigenen Land (sonst stünden sie im Wald)
  const drin = (e) => zuKacheln(e).every(([x, y]) => zgImLand(Z.land, x, y));
  if (Z.land) for (const k of ['mauer', 'turm']) if (!Z[k].every(drin)) Z[k] = Z[k].filter(drin);
  if (Z.land && !ZU_BREIT.has(Z)) {
    ZU_BREIT.add(Z);
    zuToreBreiter(Z);
  }
  if (zuH(Z.hausHp) === null) delete Z.hausHp;
  Z.ms = Number.isInteger(Z.ms) && Z.ms >= 1 ? Math.min(Z.ms, ZU.stufen.length) : 1;
  Z.welle = Number.isInteger(Z.welle) && Z.welle >= 1 ? Math.min(Z.welle, 999) : 1;
  Z.siege = Number.isInteger(Z.siege) && Z.siege >= 0 ? Math.min(Z.siege, 1e6) : 0;
  // seit 16.65: Minuten, wenn die Wellen von selbst kommen (0: aus); fehlt es, sagt zuTick einmal, wie es jetzt geht
  if (!WL.auto.includes(Z.wauto)) delete Z.wauto;
  if (!Number.isFinite(Z.ueb) || Z.ueb > Date.now() + 60e3) delete Z.ueb;
  if (!Number.isFinite(Z.uebMeld)) Z.uebMeld = 0;
  if (!Number.isFinite(Z.uebWarte)) Z.uebWarte = 0;
}
if (typeof zhDekoPruefen === 'function') {
  const _zuPruefen0 = zhDekoPruefen;
  // eslint-disable-next-line no-global-assign
  zhDekoPruefen = function (Z) {
    _zuPruefen0(Z);
    zuPruefen(Z);
  };
}
const zuStufe = (st) => ZU.stufen[Math.max(1, Math.min(ZU.stufen.length, st | 0)) - 1];
// Kommen die Wellen von selbst (Z.wauto Minuten): wie weit ist es?
function zuLeiste(Z, now = Date.now()) {
  if (!Number.isFinite(Z.ueb) || !Z.wauto) return { k: 0, voll: false, at: 0 };
  const dauer = Z.wauto * 60e3;
  const at = Z.ueb + dauer;
  return { k: Math.max(0, Math.min(1, (now - Z.ueb) / dauer)), voll: now >= at, at };
}
const zuUhr = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

// --- Mauern in der Welt aufstellen ---------------------------------------------------------------------------------------
// Tore sind feste Kacheln (PILLAR) wie Mauern – Monster suchen sich keinen Weg hindurch und rutschen auch nicht
// durch. Spieler (canStand ohne isMonster) gehen hindurch. Je Grundstück eine Menge (l: eigenes Bild, d: Überfall beim Host).
// Kachel → { b, x, y }: beim großen Tor (b 1, 2) ist nur der Streifen zwischen den Pfeilern frei (ZU.tor.weit um die Mitte x, y).
const ZU_TORE = new Map();
const zuTorFrei = (i, x, y) => {
  for (const L of ZU_TORE.values()) {
    const T = L.get(i);
    if (T) return !T.b || Math.abs(T.b === 1 ? x - T.x : y - T.y) <= ZU.tor.weit;
  }
  return false;
};
if (typeof canStand === 'function') {
  const _zuCanStand = canStand;
  // eslint-disable-next-line no-global-assign
  canStand = function (x, y, r, isMonster) {
    if (_zuCanStand(x, y, r, isMonster)) return true;
    if (isMonster || !ZU_TORE.size) return false;
    for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
      const tx = Math.floor((x + ox) / TILE);
      const ty = Math.floor((y + oy) / TILE);
      if (tileBlocked(tx, ty) && !zuTorFrei(ty * MAP_W + tx, x + ox, y + oy)) return false;
    }
    return true;
  };
}
// Woher kommen die Mauern dieses Grundstücks? Eigenes: eigener Stand; zu Besuch: was der Gastgeber geschickt hat
// (seit 16.52 auch Türme, das Leben des Hauses hh und während des Überfalls der Stand der Stücke hp)
function zuQuelle(s) {
  const p = game.player;
  const B = p && typeof zhBesuchHier === 'function' ? zhBesuchHier(p, s) : null;
  if (B) {
    const d = B.dat || {};
    const L = B.ueb || null;
    const hh = L && Number.isFinite(L.hh) ? L.hh : Number.isInteger(d.hh) ? d.hh : 100;
    return { m: d.mauer || [], st: d.ms || 1, turm: d.turm || [], hh, kaputt: L ? L.kaputt : null, hp: L ? L.hp : null };
  }
  // gerade steht dort das Land eines anderen (Überfall beim Host, zuHostLand): dessen Mauern führt zuHostMauern
  const g = game.world && game.world.zg && game.world.zg[s];
  if (p && zhSlotOf(p.name) === s && !(g && g.wer)) {
    const Z = zhState(p);
    const L = ZUL && ZUL.s === s ? ZUL : null;
    const hh = L && L.ph === 'lauf' && Number.isFinite(L.hh) ? L.hh : Number.isInteger(Z.hausHp) ? Z.hausHp : 100;
    // was gerade am Finger hängt, fehlt so lange an seinem Platz (zuhause-baukasten.js)
    const weg = zgWegSet();
    const da = (L2, art) => (weg.size ? (L2 || []).filter((e) => !weg.has(art + '|' + e[0] + '|' + e[1])) : L2 || []);
    return { m: da(Z.mauer, 'm'), st: Z.ms || 1, turm: da(Z.turm, 't'), hh, kaputt: L ? L.kaputt : null, hp: L ? L.hp : null };
  }
  return { m: [], st: 1, turm: [], hh: 100, kaputt: null, hp: null };
}
const zuKey3 = (x, y) => {
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  return Math.floor(x / TILE / C) + ':' + Math.floor(y / TILE / C);
};
// Kacheln, auf denen Mauer oder Tor stehen (auch eingeschlagene), je Grundstück: für zhKachelFrei und die Bodendeko
function zuBelegt(s) {
  const w = game.world;
  return (w && w.zuSet && w.zuSet[s]) || null;
}
// Tor am letzten Feld des Landes: draußen im Unterholz bleibt der Weg frei (Kachel → 1 Trampelpfad, 0 nur frei; zgZiel)
function zuTorVor(s, teile) {
  const M = new Map();
  const L = zgLandVon(s);
  for (const e of teile) {
    if (!e[2] || e[3] === 'x') continue;
    const b = zuTorB(e);
    const K = zuKacheln(e);
    for (const d of [1, -1]) {
      for (const [dx, dy] of b === 1 ? [[0, d]] : b === 2 ? [[d, 0]] : [[0, d], [d, 0]]) {
        if (zgImLand(L, e[0] + dx, e[1] + dy)) continue;
        for (let r = 1; r <= ZG_SAUM; r++) K.forEach(([x, y], i) => M.set(x + dx * r + ',' + (y + dy * r), K.length === 1 || i === 1 ? 1 : 0));
      }
    }
  }
  return M;
}
function zuAnwenden(s) {
  const w = game.world;
  // ist das Land gerade nicht gerodet (Wald), gibt es dort auch keine Mauern
  if (!w || !w.props || !w.zg || !w.zg[s]) return;
  const Q = zuQuelle(s);
  // Zustand je Stück (seit 16.52): 'x' eingeschlagen, 'd' beschädigt (unter der Hälfte), '' heil – nur das kommt ins Bild,
  // so wird nicht bei jedem Treffer neu gebacken; der Schaden bleibt auch nach dem Überfall, bis repariert ist
  const zust = (k, h) => {
    if ((Q.kaputt && Q.kaputt.has(k)) || h === 0) return 'x';
    const v = Q.hp && Q.hp.has(k) ? Q.hp.get(k) : h == null ? 100 : h;
    return v <= 0 ? 'x' : v < 50 ? 'd' : '';
  };
  // seit 16.58 mit der Lage großer Tore an fünfter Stelle (zuKacheln)
  const teile = Q.m.map((e) => [e[0], e[1], e[2], zust(e[0] + ',' + e[1], e[3]), zuTorB(e)]);
  const tuerme = Q.turm.map(([x, y, st, h]) => [x, y, st, zust(x + ',' + y, h)]);
  const hs = Q.hh <= 0 ? 3 : Q.hh < 35 ? 2 : Q.hh < 70 ? 1 : 0;
  const vor = zuTorVor(s, teile);
  const sig = JSON.stringify(teile) + '|' + Q.st + '|' + JSON.stringify(tuerme) + '|' + hs + '|' + [...vor].join(';');
  if (!w.zuSig) { w.zuSig = []; w.zuProps = []; w.zuBlk = []; w.zuSet = []; w.zuSetSig = []; w.zuVor = []; }
  if (w.zuSig[s] === sig) return;
  w.zuSig[s] = sig;
  const alt = w.zuProps[s] || [];
  if (alt.length) {
    const weg = new Set(alt);
    w.props = w.props.filter((pr) => !weg.has(pr));
  }
  for (const i of w.zuBlk[s] || []) if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
  const R = zhRect(s);
  const wo = ([x, y]) => x + ',' + y;
  // hier schließen Mauern an – beim großen Tor an seine Pfeiler, nicht an den Durchgang in der Mitte
  const da = new Set(teile.flatMap((e) => (zuTorB(e) ? [zuKacheln(e)[0], zuKacheln(e)[2]] : [e])).map(wo));
  // belegte Kacheln: Mauern, Tore und Türme (Mauern laufen auch an Türme heran, nicht an Wasserspender)
  const nb = new Set([...teile.flatMap(zuKacheln), ...tuerme].map(wo));
  // an Türme und an die Pfeiler großer Tore reichen sie bis an den Schaft
  const nbT = new Set([...tuerme.filter((e) => !zuIstWasser(e[2])), ...teile.filter((e) => zuTorB(e) && e[3] !== 'x').flatMap((e) => [zuKacheln(e)[0], zuKacheln(e)[2]])].map(wo));
  // Nachbarn, die das Ende einer Mauer nicht verdecken: Trümmer und der offene Holzturm (seit 16.54)
  const offen = new Set([...teile.filter((e) => e[3] === 'x').flatMap(zuKacheln), ...tuerme.filter((e) => e[3] === 'x' || zuBasis(e[2]) === 1)].map(wo));
  const props = [];
  const blk = [];
  const tore = new Map();
  for (const [ox, oy, t, z, b] of teile) {
    const tx = R.cx + ox;
    const ty = R.cy + oy;
    const kap = z === 'x';
    const nach = (L) => (L.has(ox + 1 + ',' + oy) ? 1 : 0) | (L.has(ox + ',' + (oy + 1)) ? 2 : 0) | (L.has(ox - 1 + ',' + oy) ? 4 : 0) | (L.has(ox + ',' + (oy - 1)) ? 8 : 0);
    const mt = nach(nbT);
    const mask = nach(da) | mt;
    const roof = t ? 't' + Q.st + (b ? (b === 1 ? 'h3' : 'v3') : (mask & 5) || !(mask & 10) ? 'h' : 'v') + z : 'm' + Q.st + '-' + (mask | (mt << 4) | ((nach(offen) & mask) << 8)) + ((mask === 5 || mask === 10) && (ox + oy + 300) % 3 === 0 ? 'p' : '') + z;
    const bau = { type: t ? 'zhtor' : 'zhmauer', roof, x: (tx + 0.5) * TILE, y: (ty + 0.75) * TILE, zuS: s, va: fwSpielart(ox, oy, t ? (b === 2 ? 10 : 5) : mask, !!t) };
    props.push(bau);
    // großes Tor: in 2D aus Teilen hinter und vor der Figur (zuhause-tuerme2d.js); in 3D zählt nur bau
    if (b) props.push({ type: 'zhtorh', roof, x: bau.x, y: (ty - 0.3) * TILE, zuS: s, tor: bau });
    if (b === 2) props.push({ type: 'zhtorv', roof, x: bau.x, y: (ty + 1.8) * TILE, zuS: s, tor: bau });
    if (kap) continue;
    for (const [kx, ky] of zuKacheln([ox, oy, t, z, b])) {
      const i = (R.cy + ky) * MAP_W + R.cx + kx;
      if (w.obj[i] !== OBJ.NONE) continue;
      w.obj[i] = OBJ.PILLAR;
      blk.push(i);
      if (t) tore.set(i, { b, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE });
    }
  }
  // Türme (seit 16.52): je eine Kachel, eingeschlagen liegt Schutt da
  for (const [ox, oy, st, z] of tuerme) {
    const tx = R.cx + ox;
    const ty = R.cy + oy;
    const i = ty * MAP_W + tx;
    props.push({ type: 'zhturm', roof: 'w' + zuBasis(st) + z, x: (tx + 0.5) * TILE, y: (ty + 0.75) * TILE, zuS: s, zuCode: st, va: fwSpielart(ox, oy, 5), rot: zgWinkel(zuDreh(st)) });
    if (z === 'x' || w.obj[i] !== OBJ.NONE) continue;
    w.obj[i] = OBJ.PILLAR;
    blk.push(i);
  }
  // Schaden am Haus (seit 16.52): Trümmer vor der Wand, links und rechts der Tür (nur Bild, sperrt nichts)
  const H = hs && typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (H) {
    const fs = hs === 1 ? [0.15] : hs === 2 ? [0.15, 0.82] : [0.12, 0.7, 0.93];
    fs.forEach((f, k) => props.push({ type: 'zhtruemmer', roof: 'h' + hs + k, x: (H.x + f * H.w) * TILE, y: (H.y + H.h + 1.1) * TILE, zuS: s }));
  }
  // Drehung der Armbrust und Stellung der Torflügel bleiben (seit 16.54, zuhause-turmkraft.js)
  const altBei = new Map(alt.map((pr) => [pr.type + pr.x + ',' + pr.y, pr]));
  for (const pr of props) {
    const a = altBei.get(pr.type + pr.x + ',' + pr.y);
    if (a) { pr.ztW = a.ztW; pr.ztAuf = a.ztAuf; pr.ztRi = a.ztRi; }
    w.props.push(pr);
  }
  w.zuProps[s] = props;
  w.zuBlk[s] = blk;
  w.zuSet[s] = nb;
  w.zuVor[s] = vor;
  if (tore.size) ZU_TORE.set('l' + s, tore);
  else ZU_TORE.delete('l' + s);
  // neu gebacken werden nur die Blöcke, in denen sich ein Stück geändert hat (sonst bei jedem Treffer alles)
  const keys = new Set();
  const art = (pr) => pr.type + ':' + pr.x + ':' + pr.y;
  // Dach und Drehung (Türme, seit 16.66): ändert sich eins davon, sieht das Stück anders aus
  const bild = (pr) => (pr.rot ? pr.rot.toFixed(1) + '@' : '') + pr.roof;
  const vorher = new Map(alt.map((pr) => [art(pr), bild(pr)]));
  const nachher = new Map(props.map((pr) => [art(pr), bild(pr)]));
  // Schattenbild am Boden (seit 16.54, zuhause-tuerme.js): neu, wenn ein Stück dazukommt, wegfällt oder einbricht
  const schatten = [];
  const grob = (r) => String(r || '').replace(/d$/, '');
  for (const [L, andere] of [[alt, nachher], [props, vorher]]) {
    for (const pr of L) {
      const r = andere.get(art(pr));
      if (r === bild(pr)) continue;
      keys.add(zuKey3(pr.x, pr.y));
      if (grob(r) !== grob(bild(pr))) schatten.push(pr);
    }
  }
  if (schatten.length && typeof ztSchattenNeu === 'function') ztSchattenNeu(schatten);
  // Bodendeko und die Sperren der Stücke neu, wenn sich die belegten Kacheln geändert haben (zhDekoAnwenden läuft dann
  // noch einmal durch: unter Mauern keine Blumen)
  const setSig = [...nb].join(';') + '|' + [...vor].join(';');
  if (w.zuSetSig[s] !== setSig) {
    w.zuSetSig[s] = setSig;
    if (w.zhSig) w.zhSig[s] = '';
  }
  // Dach des Hauses (Löcher, zuDachSchaden3): bei neuer Stufe auch den Block des Hauses neu backen
  if (!w.zuHaus) w.zuHaus = [];
  if ((w.zuHaus[s] || 0) !== hs) {
    w.zuHaus[s] = hs;
    const HH = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
    if (HH) keys.add(zuKey3((HH.x + HH.w / 2) * TILE, (HH.y + HH.h / 2) * TILE));
  }
  if (typeof zhRebake3 === 'function') zhRebake3(keys);
  // wer jetzt in einer Mauer steht, tritt heraus
  const p = game.player;
  if (p && zhSlotAt(p.x, p.y) === s && typeof canStand === 'function' && !canStand(p.x, p.y, 11, false)) {
    for (let k = 1; k <= 10; k++) {
      const d = k * 10;
      const ok = [[0, d], [0, -d], [d, 0], [-d, 0]].find(([dx, dy]) => canStand(p.x + dx, p.y + dy, 11, false));
      if (ok) {
        p.x += ok[0];
        p.y += ok[1];
        break;
      }
    }
  }
}
// erst das Land (Wald roden, Haus, Stücke), dann die Mauern darauf; danach das Land noch einmal, wenn sich ihre Kacheln
// geändert haben
if (typeof zhDekoAnwenden === 'function') {
  const _zuDeko = zhDekoAnwenden;
  // eslint-disable-next-line no-global-assign
  zhDekoAnwenden = function (s) {
    let r = _zuDeko.apply(this, arguments);
    try { zuAnwenden(s); } catch (err) { console.warn('Mauern:', err); }
    const w = game.world;
    if (w && w.zhSig && w.zg && w.zg[s] && w.zhSig[s] === '') r = _zuDeko.apply(this, arguments) || r;
    return r;
  };
}
// Mauern und Tore belegen ihre Kacheln: dort kein Beet und kein Schmuck
if (typeof zhKachelFrei === 'function') {
  const _zuFrei = zhKachelFrei;
  // eslint-disable-next-line no-global-assign
  zhKachelFrei = function (s, ox, oy, mein) {
    const B = zuBelegt(s);
    if (B && B.has(ox + ',' + oy)) return false;
    return _zuFrei(s, ox, oy, mein);
  };
}
// Darf hier eine Mauer, ein Tor oder ein Turm stehen? Eigenes Land bis ans letzte Feld (seit 16.58), sonst nichts da
// (zgBelegung: Haus, die Stelle vor der Haustür, Beete, Stücke, Ausgang, Mauern und Türme), kein Wasser
// C: Stand der Kacheln für viele Prüfungen hintereinander (zgKachelStand)
function zuKachelOk(s, ox, oy, C) {
  const p = game.player;
  if (!p || zhSlotOf(p.name) !== s) return false;
  const Z = zhState(p);
  return zgImLand(Z.land, ox, oy) && zgKachelBau(Z, ox, oy, C);
}

// --- Besuch: Gäste sehen die Mauern ----------------------------------------------------------------------------------
if (typeof zhBesuchStand === 'function') {
  const _zuStand = zhBesuchStand;
  // eslint-disable-next-line no-global-assign
  zhBesuchStand = function (p) {
    const S = _zuStand(p);
    const Z = zhState(p);
    if (Z.mauer && Z.mauer.length) {
      S.d.mauer = Z.mauer;
      S.d.ms = Z.ms || 1;
      S.sig += '|' + JSON.stringify(Z.mauer) + (Z.ms || 1);
    }
    // seit 16.52: Türme und der Schaden am Haus
    if (Z.turm && Z.turm.length) {
      S.d.turm = Z.turm;
      S.sig += '|t' + JSON.stringify(Z.turm);
    }
    if (Number.isInteger(Z.hausHp)) {
      S.d.hh = Z.hausHp;
      S.sig += '|h' + Z.hausHp;
    }
    // mitten in einer Welle (seit 16.95) mit dem Schaden bis jetzt und wie weit sie ist. Nicht in der Kennung: sonst ginge bei
    // jedem Treffer der ganze Stand hinaus – wer schon da ist, bekommt alles einzeln (zuGaesteSagen)
    const L = ZUL && ZUL.ph === 'lauf' ? ZUL : null;
    if (L) {
      if (S.d.mauer) S.d.mauer = S.d.mauer.map((e) => zuMitLauf(L, e));
      if (S.d.turm) S.d.turm = S.d.turm.map((e) => zuMitLauf(L, e));
      if (Number.isFinite(L.hh)) S.d.hh = L.hh;
      S.d.ueb = [L.n, L.rest, L.gesamt, Math.max(0, Math.round((L.endAt - Date.now()) / 1000))];
    }
    return S;
  };
}
if (typeof zhStandBekommen === 'function') {
  const _zuBekommen = zhStandBekommen;
  // eslint-disable-next-line no-global-assign
  zhStandBekommen = function (pid, name, d) {
    _zuBekommen(pid, name, d);
    const B = zh.besuch;
    if (!B || B.name !== name || !B.dat) return;
    B.dat.mauer = zuMauerPruefen(d && d.mauer);
    B.dat.ms = d && Number.isInteger(d.ms) && d.ms >= 1 && d.ms <= ZU.stufen.length ? d.ms : 1;
    B.dat.turm = zuTurmPruefen(d && d.turm, B.dat.mauer);
    B.dat.hh = d && Number.isInteger(d.hh) && d.hh >= 0 && d.hh <= 100 ? d.hh : 100;
    // läuft dort gerade eine Welle?
    const u = d && d.ueb;
    if (Array.isArray(u) && u.length === 4 && u.every(Number.isFinite)) {
      if (!B.ueb) zuGastBeginn(B, u[0]);
      zuZaehler(B.ueb, u[1], u[2], u[3]);
    } else if (B.ueb) B.ueb = null;
  };
}

// --- Kennung der Teile (Aussehen in 3D und 2D: seit 16.54 in zuhause-tuerme.js) ----------------------------------------
// pr.roof: 'm<Stufe>-<Maske>[p][d|x]', 't<Stufe><h|v>[3][d|x]' (3: großes Tor, seit 16.58) bzw. (Turm, seit 16.52) 'w<Code>[d|x]' (d beschädigt,
// x eingeschlagen). Maske: Nachbarn 1 Ost (+x), 2 Süd (+z), 4 West, 8 Nord; seit 16.54 dieselben Bits × 16, wenn der
// Nachbar ein Turm ist (die Mauer reicht dort bis an den Schaft), und × 256, wenn er das Mauerende nicht verdeckt
// (Trümmer, Holzturm); p: Strebepfeiler (jede dritte Kachel)
function zuRoof(roof) {
  const r = String(roof || 'm1-0');
  const kap = r.endsWith('x');
  const dmg = !kap && r.endsWith('d');
  // Turm (seit 16.53 mit Art): 'w<Code>' – Pfeil 1–5, Frost 11–15, Feuer 21–25, Wasser 31–33
  if (r[0] === 'w') {
    const c = parseInt(r.slice(1), 10) || 1;
    return { turm: true, code: c, ai: zuTAi(c), st: zuTSt(c), kap, dmg, mask: 0 };
  }
  const st = Math.max(1, Math.min(ZU.stufen.length, +r[1] || 1));
  if (r[0] === 't') return { tor: true, st, quer: r[2] !== 'v', gross: r[3] === '3', kap, dmg, mask: 0 };
  return { tor: false, st, mask: parseInt(r.slice(3), 10) || 0, pf: r.includes('p'), kap, dmg };
}
// Schaden am Dach des Zuhauses in 3D (seit 16.52; 2D seit 16.60: zfLoecher2, zuhause-baustoff.js): Stufe 1 ein Loch, 2 zwei Löcher und vernagelte Fenster, 3 (zerstört)
// fünf Löcher mit Ruß, mehr Bretter vor den Fenstern, Ruß über der Tür. Gebaut wie house3Open (drei-welt.js) mit dem
// Satteldach 'giebel' (First längs z); es kommt mit ins Dach-Mesh (S), das beim Betreten ausgeblendet wird.
const ZU_DACHLOCH = [[-1.3, 1.9, 1, 1], [0.8, 2.2, -1, 1.15], [1.9, 2.9, -1, 0.9], [-0.5, 1.1, -1, 1.3], [2.3, 2.6, 1, 0.85]];
// ab Mainbase 7 sitzt in der Mitte ein Obergeschoss: Löcher vorn davor und zwischen den Gauben (Anteile von Tiefe und Breite)
const ZU_DACHLOCH_GROSS = [[0.37, 0.17, -1, 1.25], [0.02, 0.36, -1, 1.3], [0.4, 0.07, 1, 1.1], [-0.05, 0.37, 1, 1.35], [0.33, 0.27, 1, 1]];
// seit 16.60: Stufe 4 hat eine Gaube je Seite in der Mitte, 5 und 6 je zwei – die Löcher sitzen daneben
const ZU_DACHLOCH_4 = [[0.31, 0.24, -1, 1.1], [0.3, 0.2, 1, 1.15], [-0.3, 0.27, 1, 1], [-0.28, 0.2, -1, 1.2], [0.36, 0.08, 1, 0.85]];
const ZU_DACHLOCH_5 = [[0.03, 0.27, -1, 1.15], [0.41, 0.2, 1, 1.05], [0.4, 0.15, -1, 1], [0.02, 0.31, 1, 1.1], [-0.12, 0.1, -1, 1.1]];
function zuDachSchaden3(S, h, hs) {
  const Lk = h.look || {};
  if (!hs) return;
  const W = h.w;
  const D = h.h;
  const M = placeAt(h.x + W / 2, h.y + D / 2);
  const wh = 1.75 * (Lk.tall || 1);
  const rise = Math.min(1.25, 0.45 + W * 0.24);
  const RM = M.clone().multiply(placeAt(0, 0, -Math.PI / 2, 1, wh));
  const a = Math.atan2(rise, (W - 0.7) / 2);
  const sa = Math.sin(a);
  const ca = Math.cos(a);
  // Punkt auf der Dachfläche: x längs des Firsts, u Abstand vom First, sz Seite, n Abstand über der Fläche, v längs der Neigung
  const auf = (x, u, sz, n, v = 0) => [x, rise - Math.tan(a) * u + n * ca - v * sa, sz * (u + n * sa + v * ca)];
  const n = hs === 1 ? 1 : hs === 2 ? 2 : 5;
  // die Löcher sind für ein Haus mit 8 × 6 Kacheln gesetzt; auf kleineren Dächern rücken sie zusammen (seit 16.59)
  const fu = Math.min(1, (W - 0.7) / 7.3);
  const fx = Math.min(1, (D - 0.5) / 5.5);
  const grad = zwGrad(Lk.stufe);
  const gross = grad >= 7 ? ZU_DACHLOCH_GROSS : grad >= 5 ? ZU_DACHLOCH_5 : grad === 4 ? ZU_DACHLOCH_4 : null;
  // Löcher nur im Giebeldach (First längs z); vernagelte Fenster und Ruß bekommt jedes Haus
  if (Lk.roof === 'giebel') (gross || ZU_DACHLOCH).slice(0, n).forEach(([x0, u0, sz, g0], k) => {
    const [x, u, g] = gross ? [x0 * D, u0 * W, g0] : [x0 * fx, u0 * fu, g0 * Math.max(0.55, Math.min(fu, fx))];
    const r = [sz * a, (k % 2 ? 0.22 : -0.18), 0];
    // zerstört: Brandflecken (drei verdrehte Flecken, kein Rahmen)
    if (hs === 3) {
      for (const [dx, dv, s, w] of [[-0.3, 0.12, 0.7, 0.5], [0.34, -0.1, 0.6, -0.4], [0.05, 0.28, 0.5, 1.1]]) {
        S.add(tinyBox(s * g, 0.03, s * 0.8 * g), w > 0 ? '#3a2b24' : '#45332a', { parent: RM, p: auf(x + dx * g, u, sz, 0.122, dv * g), r: [sz * a, w, 0] });
      }
    }
    S.add(tinyBox(0.9 * g, 0.05, 0.62 * g), '#1a1411', { parent: RM, p: auf(x, u, sz, 0.13), r });
    // gebrochene Sparren im Loch, lose Ziegel am Rand
    for (const [dx, l, t] of [[-0.18, 0.7, 0.1], [0.2, 0.42, -0.25]]) S.add(tinyBox(0.07, 0.06, l * g), '#5e4128', { parent: RM, p: auf(x + dx * g, u, sz, 0.12, t * g), r: [sz * a + t * 0.6, 0.1 * (k % 2 ? 1 : -1), 0] });
    for (let i = 0; i < 4; i++) {
      const w = (i * 1.7 + k) % 6.28;
      S.add(tinyBox(0.2, 0.035, 0.13), darker(h.roof, 0.12 + 0.05 * (i % 2)), { parent: RM, p: auf(x + Math.cos(w) * 0.5 * g, u, sz, 0.16, Math.sin(w) * 0.36 * g), r: [sz * a, w, 0.12] });
    }
  });
  if (hs < 2) return;
  // vernagelte Fenster (Fenster wie house3Open: vorn links und rechts der Tür, je drei)
  const zf = D / 2 - 0.5 + 0.25 + 0.11;
  const d0 = h.enter && h.enter.door != null ? h.enter.door - W / 2 : -1;
  const d1 = d0 + 2;
  const fen = [];
  for (const [a0, c0] of [[-W / 2 + 0.25, d0], [d1, W / 2 - 0.25]]) {
    const m = Math.round((c0 - a0) / 1.1);
    for (let k = 0; k < m; k++) fen.push(a0 + ((c0 - a0) * (k + 0.5)) / m);
  }
  const yF = 0.3 + wh * 0.58;
  fen.filter((_, i) => (hs === 2 ? i === 1 || i === 4 : i !== 2)).forEach((x, i) => {
    for (const r of [0.42, -0.42]) S.add(tinyBox(0.66, 0.08, 0.03), i % 2 ? '#7a5a3a' : '#86643f', { parent: M, p: [x, yF, zf], r: [0, 0, r] });
  });
  // zerstört: Ruß über der Tür und an den Ecken
  if (hs === 3) {
    S.add(tinyBox(1.7, 0.42, 0.012), '#2e2622', { parent: M, p: [(d0 + d1) / 2, 1.72, D / 2 - 0.25 + 0.012] });
    if (W > 5) for (const x of [-W / 2 + 0.9, W / 2 - 1.1]) S.add(tinyBox(0.9, 0.35, 0.012), '#3a302a', { parent: M, p: [x, wh - 0.2, D / 2 - 0.25 + 0.012] });
  }
}
if (typeof WORLD3 !== 'undefined' && typeof WORLD3.house === 'function') {
  const _zuHaus3 = WORLD3.house;
  WORLD3.house = function (b, h, shell) {
    _zuHaus3.call(this, b, h, shell);
    if (h && h.zuhause != null && game.world && game.world.zuHaus) {
      try { zuDachSchaden3(shell || b, h, game.world.zuHaus[h.zuhause] || 0); } catch (err) { console.warn('Haus:', err); }
    }
  };
}
// Trümmer vor dem beschädigten Haus (seit 16.52): Bretter, Dachziegel, ab Stufe 2 Steine, zerstört ein schräger Balken
function zuTruemmer3(b, M, stufe, k) {
  const holz = ['#7b5a3a', '#6f5132', '#5e4128', '#3a2a1e'];
  const n = stufe === 1 ? 3 : stufe === 2 ? 6 : 10;
  for (let i = 0; i < n; i++) {
    const a = (i * 2.4 + k * 1.3) % 6.28;
    const r = 0.12 + (i % 4) * 0.1;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r * 0.7;
    if (i % 3 === 2) b.add(tinyBox(0.14, 0.03, 0.1), i % 2 ? '#9a4a32' : '#7e3a28', { parent: M, p: [x, 0.02 + (i % 2) * 0.02, z], r: [0.2, a, 0.3] });
    else b.add(tinyBox(0.5 - (i % 3) * 0.1, 0.05, 0.07), holz[i % (stufe === 3 ? 4 : 3)], { parent: M, p: [x, 0.03 + (i % 3) * 0.025, z], r: [0, a, i % 2 ? 0.15 : -0.1] });
  }
  if (stufe >= 2) for (const [x, z, s] of [[-0.3, 0.1, 0.16], [0.28, -0.05, 0.13], [0.02, 0.22, 0.11]]) b.add(wbox(s, s * 0.75, s * 0.9, 0.015), '#8c867a', { parent: M, p: [x, s * 0.37, z], r: [0.15, x * 5 + k, 0.1], top: '#a39d90', topK: 0.45 });
  if (stufe === 3) b.add(tinyBox(0.08, 0.9, 0.08), '#3a2a1e', { parent: M, p: [0.1, 0.32, -0.05], r: [0.2, k, 0.95] });
}
if (typeof PROP3 !== 'undefined') {
  PROP3.zhtruemmer = function (b, M, pr) {
    const r = String((pr && pr.roof) || 'h10');
    zuTruemmer3(b, M || new THREE.Matrix4(), Math.max(1, Math.min(3, +r[1] || 1)), +r[2] || 0);
  };
}

// --- Aussehen: 2D (Ursprung am Fuß: Kachelmitte bei (0, -8), Kachel x −16…16, y −24…8) -----------------------------
// Mauern, Tore, Türme und Wasserspender malt seit 16.54 zuhause-tuerme2d.js.
// Trümmer vor dem Haus in 2D (seit 16.52)
function zuTruemmer2(ctx, stufe, k) {
  const holz = ['#7b5a3a', '#6f5132', '#5e4128', '#3a2a1e'];
  const n = stufe === 1 ? 3 : stufe === 2 ? 5 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i * 2.4 + k * 1.3) % 6.28;
    const x = Math.cos(a) * (4 + (i % 3) * 4);
    const y = -6 + Math.sin(a) * (2 + (i % 3) * 2);
    if (i % 3 === 2) box(ctx, x - 3, y - 2, 6, 3, 1, i % 2 ? '#9a4a32' : '#7e3a28');
    else box(ctx, x - 7, y - 2, 14 - (i % 3) * 3, 3, 1, holz[i % (stufe === 3 ? 4 : 3)]);
  }
  if (stufe >= 2) {
    for (const [x, y, w] of [[-10, -9, 6], [4, -10, 5], [-3, -12, 5]]) {
      box(ctx, x, y, w, w - 1, 1.5, '#8c867a');
      box(ctx, x, y, w, 1.5, 1, '#a39d90');
    }
  }
  if (stufe === 3) {
    ctx.save();
    ctx.translate(2, -6);
    ctx.rotate(-0.9);
    box(ctx, -2, -22, 4, 22, 1, '#3a2a1e');
    ctx.restore();
  }
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhtruemmer = (ctx, pr) => {
    const r = String((pr && pr.roof) || 'h10');
    zuTruemmer2(ctx, Math.max(1, Math.min(3, +r[1] || 1)), +r[2] || 0);
  };
  if (typeof PROP_BOUNDS !== 'undefined') PROP_BOUNDS.zhtruemmer = { x: -26, y: -34, w: 52, h: 44 };
}

// --- Bauen: Mauern, Tore, Türme und Wasserspender ----------------------------------------------------------------------------
// Bedienung, Markierung und Vorschau macht der Baukasten (zuhause-baukasten.js, seit 16.57); hier stehen Preise, Grenzen
// und was beim Bauen, Versetzen, Abreißen und Ausbauen passiert. ZUB.wahl: der gewählte Turm („x,y“ ab der Mitte)
const ZUB = { wahl: null };
const zuMeinS = () => (game.player ? zhSlotOf(game.player.name) : -1);
const zuWerte = (st, t) => (t ? ZU.tor.preis : zuStufe(st).preis);
// seit 16.59 schaltet die Mainbase Türme und Mauern frei (vorher die Wohnstufe)
const zuWsVon = (p) => zaMb(zhState(p));
const zuTurmMax = (p) => ZU.turm.max[Math.max(1, Math.min(ZU.turm.max.length, zuWsVon(p))) - 1];
const zuWasserMax = (p) => ZU.wasserMax[Math.max(1, Math.min(ZU.wasserMax.length, zuWsVon(p))) - 1];
// Wert eines Turms fürs Abreißen: alle Formen bis zur jetzigen zu den Preisen bis 16.69, von der nächsten der erreichte Teil
const zuTurmWert = (c) => {
  const S = zuTArt(c).stufen;
  const f = zuTSt(c);
  const teil = S[f] ? (S[f].preis * zuTFein(c)) / (ZU.formAb[f] - ZU.formAb[f - 1]) : 0;
  return S.slice(0, f).reduce((a, T) => a + T.preis, 0) + teil + ztFkWert(c);
};
const zuTurmZahl = (Z, wasser) => (Z.turm || []).filter((e) => zuIstWasser(e[2]) === wasser).length;
// Türme einer Art (seit 16.67 gibt es von den vier neuen Arten je Zuhause nur wenige: je)
const zuArtZahl = (Z, ai) => (Z.turm || []).filter((e) => zuTAi(e[2]) === ai).length;
const zuTuerme = (name) => name.replace(/turm$/, 'türme');
const zuAnteil = (h) => (h == null ? 1 : h / 100);
const zuTurmAt = (Z, x, y) => (Z.turm || []).findIndex(([a, b]) => a === x && b === y);
function zuZaehlen(m) {
  let tore = 0;
  for (const e of m) if (e[2]) tore++;
  return { mauer: m.length - tore, tore };
}
function zuNeuStellen(s = zuMeinS()) {
  if (typeof zuAnwenden === 'function') zuAnwenden(s);
  zh.key = '';
  zh.showKey = '';
  zhShowUpdate();
  if (typeof saveGame === 'function') saveGame();
}
function zuFunken(ox, oy, farben, n = 10, s = zuMeinS()) {
  const R = zhRect(s);
  if (typeof particles === 'function') particles((R.cx + ox + 0.5) * TILE, (R.cy + oy + 0.6) * TILE, { count: n, color: farben, angle: -Math.PI / 2, spread: 2.6, speed: [16, 46], life: [0.35, 0.8], size: [1.4, 2.8], drag: 1.8, jitter: 12 });
}
function zuMauernBauen(liste) {
  const p = game.player;
  const Z = zhState(p);
  const S = zuStufe(Z.ms || 1);
  const neu = [];
  const C = zgKachelStand(Z);
  for (const [x, y] of liste) {
    if (p.gold < S.preis || zuZaehlen(Z.mauer).mauer + neu.length >= ZU.max) break;
    if (!zuKachelOk(zuMeinS(), x, y, C)) continue;
    p.gold -= S.preis;
    neu.push([x, y, 0]);
  }
  if (!neu.length) {
    zhMsg(p.gold < S.preis ? `Zu wenig Gold – ein Stück ${S.name} kostet ${S.preis} Gold.`
      : zuZaehlen(Z.mauer).mauer >= ZU.max ? `Mehr als ${ZU.max} Mauerstücke gehen nicht.` : 'Hier kann keine Mauer stehen.');
    return 0;
  }
  Z.mauer = (Z.mauer || []).concat(neu);
  for (const [x, y] of neu) zuFunken(x, y, ['#c8b896', '#8e8270', '#fff2d0'], neu.length > 20 ? 3 : 6);
  if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
  zuNeuStellen();
  return neu.length;
}
// Großes Tor bauen: x, y ist die Mitte, b 1 quer (Mauer von West nach Ost), 2 längs. Mauerstücke, auf denen es steht, gehen
// darin auf; für sie kommt die Hälfte zurück wie beim Abreißen (Platz und Preis: zbkTorPruef, zuhause-baukasten.js)
function zuTorBauen(x, y, b) {
  const p = game.player;
  const Z = zhState(p);
  if (zuZaehlen(Z.mauer || []).tore >= ZU.maxTore) return zhMsg(`Mehr als ${ZU.maxTore} Tore gehen nicht.`);
  const Q = zbkTorPruef(Z, x, y, b, null);
  if (!Q.ok) return zhMsg('Hier kann kein Tor stehen.');
  if (p.gold < Q.preis) return zhMsg(`Zu wenig Gold – ein Tor kostet ${zhGold(ZU.tor.preis)} Gold.`);
  p.gold -= Q.preis;
  const weg = new Set(Q.weg);
  const neu = [x, y, 1, 100, b];
  Z.mauer = (Z.mauer || []).filter((e) => !weg.has(e)).concat([neu]);
  zhMsg('Tor gebaut · du und deine Gäste gehen hindurch, Plünderer nicht.');
  for (const [a, c] of zuKacheln(neu)) zuFunken(a, c, ['#a07850', '#d8c8a0', '#fff2d0'], 8);
  if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
  zuNeuStellen();
  return true;
}
// Was käme beim Abreißen zurück? (Vorschau im Baukasten)
function zuRueckgabe(Z, e, turm) {
  return Math.round((turm ? zuTurmWert(e[2]) * ZU.rueckTurm : zuWerte(Z.ms || 1, e[2]) * ZU.rueck) * zuAnteil(e[3]));
}
// liste: Kacheln [x, y]; gibt das zurückgezahlte Gold an
function zuAbreissen(liste) {
  const p = game.player;
  const Z = zhState(p);
  const weg = new Set(liste.map(([x, y]) => x + ',' + y));
  let geld = 0;
  let n = 0;
  // zurück kommt die Hälfte, bei Türmen ein Viertel – bei beschädigten Stücken entsprechend weniger, für Schutt nichts
  Z.mauer = (Z.mauer || []).filter((e) => {
    if (!weg.has(e[0] + ',' + e[1])) return true;
    geld += zuRueckgabe(Z, e, false);
    n++;
    for (const [x, y] of zuKacheln(e)) zuFunken(x, y, ['#8e8270', '#6a5a48', '#c8b896'], 8);
    return false;
  });
  Z.turm = (Z.turm || []).filter(([x, y, st, h]) => {
    if (!weg.has(x + ',' + y)) return true;
    geld += zuRueckgabe(Z, [x, y, st, h], true);
    if (ZUB.wahl === x + ',' + y) ZUB.wahl = null;
    n++;
    zuFunken(x, y, ['#8e8270', '#6a5a48', '#c8b896'], 14);
    return false;
  });
  if (!n) return 0;
  p.gold += geld;
  zuNeuStellen();
  return geld;
}
// Alle Mauern und Tore auf die nächste Stufe – seit 16.59 mit Bauzeit (zuhause-ausbau.js: zaFertig trägt sie ein); true, wenn
// der Bau beginnt
function zuAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  const st = Z.ms || 1;
  const N = ZU.stufen[st];
  if (!N) return zaNein('Deine Mauern haben schon die höchste Stufe.');
  if (zaJob(Z, 'ms')) return zaNein('An den Mauern wird schon gebaut.');
  if (zuWsVon(p) < N.ws) return zaNein(`${N.name} gibt es ab Mainbase Stufe ${N.ws}.`);
  const G = zaGeht(p, Z, N.auf);
  if (G) return zaNein(G);
  zaAuftrag(p, Z, { a: 'ms', z: st + 1 }, N.auf, ZA.mauer[st]);
  for (const [x, y] of Z.mauer || []) zuFunken(x, y, ['#d8c8a0', '#a8916a', '#fff6d8'], 3);
  zaBauBeginn(null);
  return true;
}

// --- Türme bauen, wählen, versetzen, verbessern (seit 16.52) ---------------------------------------------------------------
// ai: 0 Pfeilturm, 1 Frostturm, 2 Feuerturm, 3 Wasserspender, 4 Gewitterturm, 5 Golemturm, 6 Drachenturm, 7 Seelenturm
function zuTurmBauen(x, y, ai, rot) {
  const p = game.player;
  const Z = zhState(p);
  const wasser = ai === 3;
  const A = ZU.arten[ai];
  const T = zuTTafel(ai)[0];
  const ws = zuWsVon(p);
  if (ws < T.ws) return zhMsg(`${A.name} gibt es ab Mainbase Stufe ${T.ws}.`);
  const max = wasser ? zuWasserMax(p) : zuTurmMax(p);
  const alle = wasser ? ZU.wasserMax : ZU.turm.max;
  if (zuTurmZahl(Z, wasser) >= max) return zhMsg(`Höchstens ${max} ${wasser ? 'Wasserspender' : 'Türme'} bei Mainbase Stufe ${ws}${max < alle[alle.length - 1] ? ' – verbessere sie für mehr' : ''}.`);
  if (A.je && zuArtZahl(Z, ai) >= A.je) return zhMsg(`Mehr als ${A.je} ${zuTuerme(A.name)} gehen nicht – aber alle lassen sich verbessern.`);
  if (p.gold < T.preis) return zhMsg(`Zu wenig Gold – ${T.name} kostet ${zhGold(T.preis)} Gold.`);
  if (!zuKachelOk(zuMeinS(), x, y)) return zhMsg(wasser ? 'Hier kann kein Wasserspender stehen.' : 'Hier kann kein Turm stehen.');
  p.gold -= T.preis;
  Z.turm = (Z.turm || []).concat([[x, y, zuMitDreh(zuTCode(ai, 1), rot)]]);
  zaTurmNeu(Z, x, y);
  ZUB.wahl = x + ',' + y;
  zuFunken(x, y, ai > 3 ? TN.farben[ai] : wasser ? ['#9fd8ff', '#e8f6ff', '#c8b896'] : ai === 1 ? ['#bfe8ff', '#e8f6ff', '#c8b896'] : ai === 2 ? ['#ffb347', '#ffd36a', '#c8b896'] : ['#c8b896', '#8e8270', '#fff2d0'], 14);
  if (typeof anTon === 'function') anTon(wasser ? 'wasser' : 'amboss', { vol: 0.3, clip: 0 }, 'item');
  zhMsg(wasser ? `${T.name} gebaut · gießt die Beete bis ${String(T.giess).replace('.', ',')} Kacheln weit.`
    : `${T.name} gebaut · ${A.text} – bis ${String(T.reich).replace('.', ',')} Kacheln weit, auch über Mauern.`);
  zuNeuStellen();
  return true;
}
function zuTurmAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  const i = ZUB.wahl ? (Z.turm || []).findIndex(([x, y]) => x + ',' + y === ZUB.wahl) : -1;
  if (i < 0) return zaNein('Erst einen Turm antippen.');
  const e = Z.turm[i];
  const st = zuTStufe(e[2]);
  const N = zuTTafel(zuTAi(e[2]))[st];
  if (!N) return zaNein(zuIstWasser(e[2]) ? 'Der Wasserspender hat schon die höchste Stufe.' : 'Der Turm hat schon die höchste Stufe.');
  if (zaJob(Z, 't', e[0], e[1])) return zaNein(`${zuTDef(e[2]).name}: Hier wird schon gebaut.`);
  if (zuWsVon(p) < N.ws) return zaNein(`Stufe ${st + 1} gibt es ab Mainbase Stufe ${N.ws}.`);
  const G = zaGeht(p, Z, N.preis);
  if (G) return zaNein(G);
  // seit 16.59 mit Bauzeit: solange arbeitet er auf seiner alten Stufe weiter (zuhause-ausbau.js: zaFertig)
  zaAuftrag(p, Z, { a: 't', z: st + 1, v: 20, x: e[0], y: e[1] }, N.preis, ZA.turm[st]);
  zaBauBeginn([e[0], e[1], 1, 1]);
  return true;
}

// --- Schaden und Reparatur (seit 16.52) ----------------------------------------------------------------------------------
// Was ist kaputt und was kostet es? Reihenfolge: Haus, Türme, dann eingeschlagene vor beschädigten Mauern und Toren
function zuSchaden(p) {
  const Z = zhState(p);
  const ws = zuWsVon(p);
  const S = zuStufe(Z.ms || 1);
  const L = [];
  const haus = Number.isInteger(Z.hausHp) ? Z.hausHp : 100;
  if (haus < 100) {
    const je = Math.max(ZU.rep.haus[0], Math.round((p.level || 1) * ZU.rep.haus[1])) + ZU.rep.haus[2] * ws;
    L.push({ art: 'haus', fehlt: 100 - haus, je, kosten: (100 - haus) * je });
  }
  let kaputt = 0;
  let angeschlagen = 0;
  const zaehl = (h) => { if (h === 0) kaputt++; else angeschlagen++; };
  (Z.turm || []).forEach((e, i) => {
    if (e[3] == null) return;
    zaehl(e[3]);
    L.push({ art: 'turm', i, h: e[3], kosten: Math.max(1, Math.ceil((ZU.rep.turm * zuTSt(e[2]) * (100 - e[3])) / 100)) });
  });
  const m = [];
  (Z.mauer || []).forEach((e, i) => {
    if (zuH(e[3]) === null) return;
    zaehl(e[3]);
    const wert = e[2] ? ZU.tor.preis * ZU.rep.tor : S.preis * ZU.rep.mauer;
    m.push({ art: e[2] ? 'tor' : 'mauer', i, h: e[3], kosten: Math.max(1, Math.ceil((wert * (100 - e[3])) / 100)) });
  });
  m.sort((a, b) => a.h - b.h);
  const liste = L.concat(m);
  return { liste, summe: liste.reduce((a, e) => a + e.kosten, 0), haus, kaputt, angeschlagen };
}
function zuSchadenText(SD) {
  const t = [];
  if (SD.haus < 100) t.push(SD.haus <= 0 ? 'Mainbase zerstört' : `Mainbase ${SD.haus} %`);
  if (SD.kaputt) t.push(`${SD.kaputt} eingeschlagen`);
  if (SD.angeschlagen) t.push(`${SD.angeschlagen} beschädigt`);
  return t.join(', ');
}
function zuHausFunken(s) {
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (!H || typeof particles !== 'function') return;
  for (const f of [0.2, 0.5, 0.8]) particles((H.x + f * H.w) * TILE, (H.y + H.h + 0.6) * TILE, { count: 8, color: ['#e8dcc0', '#c8b896', '#fff2d0', '#a07850'], angle: -Math.PI / 2, spread: 2.4, speed: [20, 60], life: [0.4, 0.9], size: [1.6, 3], drag: 1.8, jitter: 16 });
}
// repariert, so weit das Gold reicht (das Haus auch in Prozent-Schritten)
function zuReparieren() {
  const p = game.player;
  if (!p) return;
  if (ZUL) return zhMsg('Repariert wird nach dem Überfall.');
  const s = zhSlotOf(p.name);
  const Z = zhState(p);
  const SD = zuSchaden(p);
  if (!SD.liste.length) return zhMsg('Alles ist heil.');
  let bezahlt = 0;
  let n = 0;
  let offen = 0;
  for (const e of SD.liste) {
    if (e.art === 'haus') {
      const k = Math.min(e.fehlt, Math.floor(p.gold / e.je));
      if (k < e.fehlt) offen++;
      if (k <= 0) continue;
      p.gold -= k * e.je;
      bezahlt += k * e.je;
      n++;
      if (SD.haus + k >= 100) delete Z.hausHp;
      else Z.hausHp = SD.haus + k;
      zuHausFunken(s);
      continue;
    }
    if (p.gold < e.kosten) {
      offen++;
      continue;
    }
    p.gold -= e.kosten;
    bezahlt += e.kosten;
    n++;
    const E = (e.art === 'turm' ? Z.turm : Z.mauer)[e.i];
    if (zuTorB(E)) E[3] = 100;
    else E.length = 3;
    zuFunken(E[0], E[1], ['#e8dcc0', '#c8b896', '#fff2d0'], 6, s);
  }
  if (!n) return zhMsg(`Zu wenig Gold – die Reparatur kostet ${zhGold(SD.summe)} Gold.`);
  if (typeof addText === 'function') addText(p.x + 12, p.y - 44, '−' + zhGold(bezahlt) + ' Gold', 'gold');
  if (typeof anTon === 'function') anTon('amboss', { vol: 0.4, clip: 1 }, 'item');
  zhMsg(offen ? `Repariert für ${zhGold(bezahlt)} Gold – für den Rest reicht das Gold nicht.` : `Alles repariert · ${zhGold(bezahlt)} Gold.`);
  zuNeuStellen(s);
}
if (typeof window !== 'undefined') {
  // Knöpfe der Anzeige und des Baukastens (data-zu): Ausbau, Reparieren, Fähigkeiten
  window.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('#zhHud [data-zu],#zbkDock [data-zu],#zaKarte [data-zu]') : null;
    if (!b) return;
    e.stopPropagation();
    const id = b.dataset.zu;
    // vorher, nicht nachher: sonst baute der nächste Takt die Karte neu auf, und der goldene Stein (zuhause-glanz.js) wäre weg
    zaK.key = '';
    if (id === 'aus') zuAusbauen();
    else if (id === 'rep') zuReparieren();
    else if (id === 'turmauf') zuTurmAusbauen();
    else if (/^fk\d$/.test(id)) ztFkAusbauen(+id[2]);
    if (typeof zbkNeu === 'function') zbkNeu();
  }, true);
}
// --- Überfall: eigener Stand (ZUL) -----------------------------------------------------------------------------------------
// ph: 'warn' (Glocke, Countdown), 'warte' (Mitspieler: Anfrage beim Host), 'lauf'
let ZUL = null;
// Überfälle, die dieses Gerät führt (allein bzw. als Host: s → R)
const ZUH = new Map();
let zuNextId = 1;
const zuJetzt = () => game.time;
const zuRand = (a) => a[Math.floor(Math.random() * a.length)];
const zuIstMein = (p, s) => !!p && zhSlotOf(p.name) === s && zhSlotAt(p.x, p.y) === s && !(typeof zhBesuchHier === 'function' && zhBesuchHier(p, s));
// Der Überfall auf diesem Grundstück: der eigene (ZUL) oder, zu Besuch, der des Gastgebers (zh.besuch.ueb, seit 16.95)
const zuGastUeb = () => (typeof zh !== 'undefined' && zh.besuch && zh.besuch.ueb) || null;
const zuLauf = (s) => (ZUL && ZUL.s === s ? ZUL : zuGastUeb() && zh.besuch.s === s ? zh.besuch.ueb : null);
// Wird hier gerade gekämpft (daheim oder zu Besuch)?
const zuImKampf = () => !!(ZUL && ZUL.ph === 'lauf') || !!zuGastUeb();
// Plünderer aus einer Liste; keiner, solange kein Überfall läuft. Mitspieler kennen die Rolle nicht (wlPluenderer)
const zuPluenderer = (liste) => (ZUH.size || ZUL || zuGastUeb() ? liste().filter((m) => !m.dead && wlPluenderer(m)) : []);
// Stück mit dem Schaden, den es im Überfall L schon hat
function zuMitLauf(L, e) {
  const k = e[0] + ',' + e[1];
  if (L.kaputt.has(k)) return zuMitSchaden(e, 0);
  return L.hp.has(k) ? zuMitSchaden(e, Math.max(0, Math.min(100, Math.round(L.hp.get(k))))) : e;
}
function zuZaehler(L, rest, gesamt, sek) {
  L.tot = (L.tot || 0) + Math.max(0, L.rest - Math.max(0, rest | 0));
  L.rest = Math.max(0, rest | 0);
  L.gesamt = Math.max(L.rest, gesamt | 0);
  L.endAt = Date.now() + Math.max(0, +sek || 0) * 1000;
  L.seen = Date.now();
}
// Wer führt gerade die Monster? 'self': dieses Gerät (allein, als Host oder bis der Kanal wieder einen hat), sonst die
// Verbindung zum Host
const zuFuehrer = () => (net.mode === 'client' ? net.hostConn : 'self');
// bepflanzte Beete (Kacheln ab der Mitte des Grundstücks) – dorthin ziehen die Plünderer
function zuBeeteListe(s, Z) {
  const R = zhRect(s);
  const out = [];
  if (!ZH.beete || !Array.isArray(Z.beet)) return out;
  for (let i = 0; i < Z.beet.length; i++) {
    if (!Z.beet[i] || !zhBeetDa(i, Z.plus)) continue;
    const B = zhBeetAt(s, i);
    // seit 16.66 die Richtung dazu (1: längs); ältere Hosts nehmen das Beet quer
    out.push(B.lang ? [i, B.tx - R.cx, B.ty - R.cy, 1] : [i, B.tx - R.cx, B.ty - R.cy]);
  }
  return out;
}
function zuBanner(t, sub) {
  if (typeof ui !== 'undefined' && ui.banner) ui.banner(t, sub);
}
function zuChat(t) {
  if (typeof ui !== 'undefined' && ui.chat) ui.chat('', t, 'g', 'level');
}
const zuRichtungName = { S: 'Süden', W: 'Westen', E: 'Osten', N: 'Norden' };
const zuVon = (dirs) => {
  const L = (Array.isArray(dirs) ? dirs : []).filter((k) => zuRichtungName[k]).slice(0, 4);
  return (L.length ? L : ['S']).map((k) => zuRichtungName[k]).join(', ').replace(/, ([^,]*)$/, ' und $1');
};
// Was der wissen muss, der die Welle führt (dieses Gerät oder der Host)
function zuAuftrag(p, Z, s) {
  const lauf = ZUL.ph === 'lauf' ? ZUL : null;
  // die Gäste, auch die, die sich nach einem Wechsel des Hosts erst wieder melden
  const gaeste = new Set(zh.gaeste ? zh.gaeste.keys() : []);
  for (const n of ZUL.gaeste || []) gaeste.add(n);
  const stand = (L) => (lauf ? (L || []).map((e) => zuMitLauf(lauf, e)) : L || []);
  // seit 16.52 mit Türmen (tu), dem Leben des Hauses (hh) und seiner Stufe (ws, seit 16.59 die der Mainbase: Treffer des Hauses)
  const d = { s, n: ZUL.n || Z.welle || 1, l: p.level, m: stand(Z.mauer), ms: Z.ms || 1, b: zuBeeteListe(s, Z), g: [...gaeste].slice(0, 8),
    tu: stand(Z.turm), hh: lauf && Number.isFinite(lauf.hh) ? lauf.hh : Number.isInteger(Z.hausHp) ? Z.hausHp : 100, ws: Math.ceil(zuWsVon(p) / 2), ws20: zuWsVon(p) };
  // seit 16.95 mitten in der Welle (neuer Host): so viele Plünderer fehlen noch
  if (lauf) d.r = Math.max(1, lauf.rest);
  // seit 16.57 mit Land und Bauten: beim Host steht dort sonst Wald (zuHostLand)
  if (net.mode === 'client') Object.assign(d, zgPaket(Z));
  return d;
}
function zuStarten(p, Z, s) {
  const d = zuAuftrag(p, Z, s);
  ZUL.wer = zuFuehrer();
  if (net.mode === 'client') {
    ZUL.ph = 'warte';
    ZUL.at = Date.now();
    netSocial('host', Object.assign({ k: 'zur' }, d));
    return;
  }
  ZUL.lokal = true;
  // zuHostStart meldet den Beginn gleich selbst ('zus' mit start)
  if (!zuHostStart(d, '', p)) {
    ZUL = null;
    Z.uebWarte = Date.now() + 60e3;
    zhMsg('Die Plünderer finden keinen Weg zu deinem Land.', 'warn');
  }
}
// Mitten in der Welle führt jetzt ein anderer den Kanal (seit 16.95): weiter mit den Plünderern, die noch fehlen, und dem
// Schaden bis jetzt. Bis dahin zogen sie nach 15 Sekunden ab, und die Welle war verloren
function zuWeiter(p, Z, s) {
  const d = zuAuftrag(p, Z, s);
  ZUL.wer = zuFuehrer();
  ZUL.neu = null;
  ZUL.frag = Date.now();
  ZUL.versuch = (ZUL.versuch || 0) + 1;
  const R = ZUH.get(s);
  if (R) zuHostLos(R);
  ZUL.lokal = net.mode !== 'client';
  if (!ZUL.lokal) netSocial('host', Object.assign({ k: 'zur' }, d));
  else if (!zuHostStart(d, '', p)) zuEnde(false, 'still');
}
function zuLaufBeginnt(n, gesamt, dirs) {
  if (!ZUL) return;
  ZUL.ph = 'lauf';
  ZUL.n = n;
  // für die Sterne (zuhause-sterne.js): war die Mainbase vorher schon Schutt? Bleibt beim Wechsel des Hosts stehen
  if (ZUL.hh0 === undefined) {
    const h = zhState(game.player).hausHp;
    ZUL.hh0 = Number.isInteger(h) ? h : 100;
  }
  ZUL.rest = gesamt;
  ZUL.gesamt = gesamt;
  ZUL.endAt = Date.now() + wlDauer(gesamt) * 1000;
  ZUL.seen = Date.now();
  zuBanner('Überfall!', `Welle ${n} · ${gesamt} Plünderer aus ${zuVon(dirs)}`);
  zh.key = '';
}
// --- Überfall: Gäste sehen mit (seit 16.95) ---------------------------------------------------------------------------
// Beim Besitzer: was der Host meldet, auch an die Gäste. L: der Überfall. Ist der Host selbst zu Gast, weiß er es schon
// (zuHostSagen) – nur das Ende nicht ganz: Die Sterne zählt der Besitzer
function zuGaesteSagen(d, L) {
  if (!zh.gaeste || !zh.gaeste.size || typeof netOnline !== 'function' || !netOnline()) return;
  L.gaeste = [...zh.gaeste.keys()];
  for (const g of zh.gaeste.values()) if (g.pid !== 'host' || L.lokal || d.k === 'zue') netSocial(g.pid, { k: 'zhw', w: d });
}
// Beim Gast: der Überfall steht in zh.besuch.ueb, aufgebaut wie ZUL – so zeigen ihn dieselben Funktionen (zuLauf)
function zuGastBeginn(B, n) {
  B.ueb = { s: B.s, n: Math.max(1, Math.min(999, n | 0)), ph: 'lauf', kaputt: new Set(), hp: new Map(), rest: 0, gesamt: 0, endAt: 0, seen: Date.now(),
    hh: B.dat && Number.isInteger(B.dat.hh) ? B.dat.hh : 100 };
  zh.key = '';
}
// vorbei: der Schaden bleibt im Bild, bis der neue Stand des Gastgebers da ist
function zuGastEnde(B, dat) {
  const L = B.ueb;
  if (!L) return;
  const Q = { mauer: B.dat.mauer, turm: B.dat.turm };
  zuSchadenMerken(Q, L, dat);
  B.dat.mauer = Q.mauer;
  B.dat.turm = Q.turm || [];
  B.dat.hh = Number.isInteger(Q.hausHp) ? Q.hausHp : 100;
  B.ueb = null;
  wlRufWeg();
  zh.key = '';
  zuAnwenden(B.s);
}
function zuGastMeldung(d) {
  const p = game.player;
  const B = zh.besuch;
  if (!p || !B || !B.dat || !d || d.s !== B.s || zhSlotAt(p.x, p.y) !== B.s || !/^zu[swthge]$/.test(d.k)) return;
  if (d.k === 'zue') {
    const L = B.ueb;
    if (!L) return;
    zuGastEnde(B, d);
    const st = d.win && Number.isInteger(d.st) ? zstZahl(d.st) : 0;
    zuBanner(d.win ? 'Überfall abgewehrt!' : 'Überfall verloren', `Welle ${L.n} bei ${B.name}` + (st ? ` · ${st} ${st === 1 ? 'Stern' : 'Sterne'}` : ''));
    zuChat(`${d.win ? 'Überfall abgewehrt' : 'Überfall verloren'} · Welle ${L.n} bei ${B.name}`);
    if (d.win && typeof anTon === 'function') anTon('stufe', { vol: 0.4 }, 'item');
    return;
  }
  if (d.k === 'zus' && (d.start || !B.ueb)) {
    zuGastBeginn(B, d.n);
    if (d.start) {
      zuBanner('Überfall!', `Welle ${B.ueb.n} · ${Math.max(1, d.g | 0)} Plünderer aus ${zuVon(d.dirs)}`);
      if (typeof anTon === 'function') anTon('kriegshorn', { vol: 0.5 }, 'item');
    }
  }
  if (B.ueb) zuOnMsg(d, false);
}
// Ende beim Besitzer (allein, als Host oder vom Host gemeldet); dat: der Stand vom Host ('zue' mit wm, hh)
function zuEnde(win, why, n, dat) {
  const L = ZUL;
  ZUL = null;
  const p = game.player;
  if (!L || !p) return;
  wlRufWeg();
  const Z = zhState(p);
  if (Z.wauto) Z.ueb = Date.now();
  Z.uebMeld = 0;
  if (win) L.tot = (L.tot || 0) + L.rest;
  // seit 16.52 bleibt der Schaden: eingeschlagene Stücke liegen als Schutt da, beschädigte behalten ihren Stand
  const schutt = zstSchutt(Z);
  zuSchadenMerken(Z, L, dat);
  // seit 17.07: bis zu drei Sterne (zuhause-sterne.js), die Gäste sehen sie auch
  if (win) L.st = zstWertung(Z, L, schutt);
  zuGaesteSagen({ k: 'zue', s: L.s, win: win ? 1 : 0, wm: dat && dat.wm, hh: dat && dat.hh, st: win ? L.st.b : 0 }, L);
  const SD = zuSchaden(p);
  const schaden = SD.summe ? ` · Schaden: ${zuSchadenText(SD)} · Reparieren kostet ${zhGold(SD.summe)} Gold` : '';
  if (win) {
    const w = n || L.n || Z.welle || 1;
    // seit 16.65: das erste Mal zahlt eine Welle am meisten, jede Wiederholung deutlich weniger (WL.lohn, zuhause-wellen.js)
    const neu = w >= (Z.welle || 1);
    const { gold, xp: ep } = wlLohn(p, w, neu);
    p.gold += gold;
    if (typeof ui !== 'undefined' && ui.loot && typeof lootIconUrl === 'function') ui.loot('Gold', gold, lootIconUrl('gold'), '#ffd96a');
    const xp = zstXp(p, ep);
    Z.welle = Math.max(Z.welle || 1, w + 1);
    Z.siege = (Z.siege || 0) + 1;
    const st = zstZahl(L.st.b);
    const E = zstEintragen(p, Z, w, L.st);
    zstKarteZeigen({ w, gold, xp, st: L.st, E });
    zuChat(`Überfall abgewehrt · Welle ${w} · ${st} ${st === 1 ? 'Stern' : 'Sterne'} · +${zhGold(gold)} Gold · +${zhGold(xp)} Erfahrung${neu ? ` · Welle ${w + 1} ist frei: ${wlZahl(w + 1)} Plünderer` : ''}${schaden}`);
  } else {
    const grund = why === 'tot' ? 'Du bist gefallen' : why === 'weg' ? 'Du hast dein Zuhause verlassen' : why === 'zeit' ? 'Die Zeit ist um' : 'Die Plünderer ziehen ab';
    zuBanner('Überfall verloren', `${grund} · Welle ${L.n || Z.welle}`);
    zuChat(`Überfall verloren · ${grund} · Welle ${L.n || Z.welle} kannst du jederzeit noch einmal starten${schaden}`);
  }
  if (Z.hausHp === 0) zhMsg('Deine Mainbase ist zerstört – repariere sie, um wieder im Bett auszuruhen.', 'warn');
  zh.key = '';
  zuAnwenden(L.s);
  if (typeof saveGame === 'function') saveGame();
}
// Schaden in den Stand schreiben: mit dem Stand vom Host (wm: alle Stücke unter 100 %), sonst aus dem, was gemeldet wurde
function zuSchadenMerken(Z, L, dat) {
  const wm = dat && dat.wm && typeof dat.wm === 'object' ? dat.wm : null;
  const neu = (e) => {
    const k = e[0] + ',' + e[1];
    let v;
    if (wm) v = Object.prototype.hasOwnProperty.call(wm, k) ? +wm[k] : 100;
    else if (L.kaputt.has(k)) v = 0;
    else if (L.hp.has(k)) v = L.hp.get(k);
    else return e;
    v = Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : 100;
    return zuMitSchaden(e, v);
  };
  Z.mauer = (Z.mauer || []).map(neu);
  if (Z.turm) Z.turm = Z.turm.map(neu);
  const hh = dat && typeof dat.hh === 'number' && Number.isFinite(dat.hh) ? dat.hh : Number.isFinite(L.hh) ? L.hh : null;
  if (hh === null) return;
  const v = Math.max(0, Math.min(100, Math.round(hh)));
  if (v >= 100) delete Z.hausHp;
  else Z.hausHp = v;
}
// eine Mauer ist gefallen (beim Besitzer: Schutt statt Mauer, frei zum Durchgehen)
function zuKaputt(s, k, turm) {
  const L = zuLauf(s);
  if (!L || L.kaputt.has(k)) return;
  L.kaputt.add(k);
  zuAnwenden(s);
  const R = zhRect(s);
  const E = turm ? null : zuQuelle(s).m.find((e) => e[0] + ',' + e[1] === k);
  for (const [x, y] of E ? zuKacheln(E) : [k.split(',').map(Number)]) if (typeof particles === 'function') particles((R.cx + x + 0.5) * TILE, (R.cy + y + 0.5) * TILE, { count: 22, color: ['#8e8270', '#6a5a48', '#c8b896', '#a07850'], angle: -Math.PI / 2, spread: 3, speed: [30, 90], life: [0.5, 1.1], size: [2, 4.5], drag: 2, jitter: 14 });
  if (typeof anTon === 'function') anTon(turm ? 'stein_bruch' : 'schwung_mittel', { vol: 0.35 }, 'item');
  const now = Date.now();
  if (turm || now - (L.wandMeld || 0) > 4000) {
    L.wandMeld = now;
    zhMsg(turm ? 'Ein Turm ist gefallen!' : E && E[2] ? 'Ein Tor ist gefallen!' : 'Eine Mauer ist gefallen!');
  }
}
// ein Beet wurde zertrampelt (die Pflanzen sind hin)
function zuZertrampelt(s, i) {
  const p = game.player;
  const L = zuLauf(s);
  if (!L || !p) return;
  const beete = L === ZUL ? zhState(p).beet : zh.besuch.dat.beet;
  const b = Array.isArray(beete) ? beete[i] : null;
  if (!b) return;
  const c = ZH.saatBy[b.c];
  beete[i] = null;
  L.zertreten = (L.zertreten || 0) + 1;
  zh.showKey = '';
  const B = zhBeetAt(s, i);
  if (typeof particles === 'function') particles(B.x, B.y, { count: 18, color: ['#5a8a3a', '#7a5a3a', '#3f6a2a', '#a8916a'], angle: -Math.PI / 2, spread: 3, speed: [20, 60], life: [0.4, 0.9], size: [1.6, 3.2], drag: 2, jitter: 26 });
  if (L !== ZUL) return;
  zuChat(`Plünderer haben Beet ${i + 1} zertrampelt${c ? ` (${c.name})` : ''}.`);
  if (typeof saveGame === 'function') saveGame();
}
// Beschädigte Mauern und Türme (Stand vom Host): splittern sichtbar, wenn sie Treffer einstecken (allein bzw. als Host
// macht das schon die Führung); seit 16.52 auch beim Host gemerkt (der Schaden bleibt) und im Bild (unter der Hälfte)
function zuWandStand(s, h, lokal) {
  const L = zuLauf(s);
  if (!L || !h || typeof h !== 'object') return;
  const alle = Object.keys(h);
  if (!alle.length) return;
  const R = zhRect(s);
  const holz = zuQuelle(s).st === 1;
  // heil, angeschlagen, eingestürzt: nur ein Wechsel kommt ins Bild (zuAnwenden)
  const art = (v) => (v <= 0 ? 2 : v < 50 ? 1 : 0);
  let bild = false;
  for (const k of alle.slice(0, ZU.max + 60)) {
    const v = +h[k];
    if (!Number.isFinite(v) || !/^-?\d+,-?\d+$/.test(k)) continue;
    const alt = L.hp.has(k) ? L.hp.get(k) : 100;
    L.hp.set(k, v);
    if (art(v) !== art(alt)) bild = true;
    if (!lokal && v < alt && typeof particles === 'function') {
      const [x, y] = k.split(',').map(Number);
      particles((R.cx + x + 0.5) * TILE, (R.cy + y + 0.4) * TILE, { count: 7, color: holz ? ['#a07850', '#7b5a3a', '#d8c8a0'] : ['#a39d90', '#c3bdb0', '#7f796d'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 10 });
    }
  }
  if (bild) zuAnwenden(s);
}
// Leben des Hauses vom Host (Prozent): bröckelt sichtbar, wenn es Treffer einsteckt (seit 16.52)
function zuHausStand(s, hh, lokal) {
  const L = zuLauf(s);
  if (!L || !Number.isFinite(hh)) return;
  const v = Math.max(0, Math.min(100, Math.round(hh)));
  const alt = Number.isFinite(L.hh) ? L.hh : 100;
  L.hh = v;
  if (v < alt && !lokal) {
    const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
    if (H && typeof particles === 'function') particles((H.x + H.w * (0.2 + Math.random() * 0.6)) * TILE, (H.y + H.h + 0.6) * TILE, { count: 8, color: ['#c8b896', '#8a6240', '#e8dcc0'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 16 });
  }
  if (v !== alt) {
    const art = (q) => (q <= 0 ? 3 : q < 35 ? 2 : q < 70 ? 1 : 0);
    if (art(v) !== art(alt)) zuAnwenden(s);
    zh.key = '';
  }
}
// Das Haus ist zerstört (0 %): die Welle läuft weiter, verloren ist nichts – aber es muss repariert werden
function zuHausWeg(s) {
  const L = zuLauf(s);
  if (!L) return;
  const mein = L === ZUL;
  L.hh = 0;
  if (mein) zhState(game.player).hausHp = 0;
  zuAnwenden(s);
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (H && typeof particles === 'function') for (const f of [0.2, 0.5, 0.8]) particles((H.x + f * H.w) * TILE, (H.y + H.h * 0.6) * TILE, { count: 18, color: ['#5a5550', '#8a6240', '#c8b896', '#3e3a36'], angle: -Math.PI / 2, spread: 2.2, speed: [30, 90], life: [0.6, 1.3], size: [2.5, 5], drag: 1.6, jitter: 20 });
  if (mein) {
    zuBanner('Deine Mainbase ist zerstört!', 'Der Überfall geht weiter · danach reparieren');
    zuChat('Deine Mainbase ist zerstört. Die Welle läuft weiter – repariere sie danach (bis dahin kein Ausruhen im Bett).');
  } else zuBanner('Die Mainbase ist zerstört!', 'Der Überfall geht weiter');
  if (typeof anTon === 'function') anTon('stein_bruch', { vol: 0.5 }, 'item');
  if (typeof shakeScreen === 'function') shakeScreen(6);
  zh.key = '';
}
// Rauch über dem beschädigten Haus (seit 16.52; nur Partikel, unter der Hälfte, zerstört mit Glut)
function zuRauch() {
  if (typeof game === 'undefined') return; // der Zeitgeber läuft schon, während die Seite noch lädt
  const p = game.player;
  if (!p || !game.running || typeof particles !== 'function') return;
  const s = zhSlotAt(p.x, p.y);
  if (!(s >= 0)) return;
  const Q = zuQuelle(s);
  if (Q.hh >= 50) return;
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (!H || Math.random() > (Q.hh <= 0 ? 0.9 : 0.5)) return;
  const x = (H.x + H.w * (0.25 + Math.random() * 0.5)) * TILE;
  const y = (H.y + H.h * 0.45) * TILE;
  particles(x, y, { count: Q.hh <= 0 ? 3 : 2, color: ['#5a5550', '#78716a', '#3e3a36'], angle: -Math.PI / 2, spread: 0.45, speed: [14, 30], life: [1.6, 2.6], size: [4, 8], drag: 0.5, glow: false, jitter: 12 });
  if (Q.hh <= 0 && Math.random() < 0.4) particles(x, y + 8, { count: 2, color: ['#ff9a3a', '#ffcf6a'], angle: -Math.PI / 2, spread: 0.6, speed: [20, 50], life: [0.4, 0.8], size: [1.4, 2.4], drag: 1.5, shape: 'ember' });
}

// --- Überfall: Führung (allein bzw. als Host) ------------------------------------------------------------------------------
function zuSpotFrei(s, ox, oy) {
  const R = zhRect(s);
  const x = (R.cx + ox + 0.5) * TILE;
  const y = (R.cy + oy + 0.5) * TILE;
  return zhImSaum(s, R.cx + ox, R.cy + oy) && canStand(x, y, 12, true) ? { x, y } : null;
}
// Anlaufpunkte: im Unterholz gleich vor dem letzten Feld des Landes (seit 16.58; dort steht nie etwas im Weg), je Seite irgendwo
// im mittleren Teil. nx, ny zeigt nach draußen in den Wald, aus dem die Plünderer dorthin brechen (zuSpawn)
function zuSpawnPunkte(s) {
  const out = {};
  const [W, N, O, S] = zgLandVon(s);
  const suche = (k, nx, ny, fest, von, bis) => {
    const m0 = Math.round((von + bis) / 2 + (Math.random() - 0.5) * (bis - von) * 0.45);
    for (let j = 0; j <= (bis - von) * 2; j++) {
      const q = m0 + (j & 1 ? -1 : 1) * Math.ceil(j / 2);
      if (q < von || q > bis) continue;
      const P = nx ? zuSpotFrei(s, fest, q) : zuSpotFrei(s, q, fest);
      if (P) { out[k] = Object.assign(P, { nx, ny }); return; }
    }
  };
  suche('S', 0, 1, S, -W + 3, O - 4);
  suche('W', -1, 0, -W - 1, -N + 3, S - 4);
  suche('E', 1, 0, O, -N + 3, S - 4);
  suche('N', 0, -1, -N - 1, -W + 3, O - 4);
  return out;
}
function zuBeetZiele(s, liste) {
  const R = zhRect(s);
  const out = [];
  for (const e of Array.isArray(liste) ? liste.slice(0, 24) : []) {
    if (!Array.isArray(e)) continue;
    const [i, ox, oy] = e;
    if (![i, ox, oy].every(Number.isInteger) || Math.abs(ox) > ZH.landMax[0] || Math.abs(oy) > ZH.landMax[1]) continue;
    const [breit, tief] = ZH.beete ? zhBeetMass(e[3] === 1 ? 1 : 0) : [3, 1];
    const x = (R.cx + ox + breit / 2) * TILE;
    const y = (R.cy + oy + tief / 2) * TILE;
    // Platz zum Hinlaufen: vor, hinter oder neben dem Beet
    let fx = x;
    const vor = tief / 2 + 0.55;
    let fy = y + TILE * vor;
    for (const [ax, ay] of [[0, vor], [0, -vor], [-(breit / 2 + 0.7), 0], [breit / 2 + 0.7, 0]]) {
      if (canStand(x + ax * TILE, y + ay * TILE, 10, true)) { fx = x + ax * TILE; fy = y + ay * TILE; break; }
    }
    out.push({ i, x, y, fx, fy, t: 0, weg: false });
  }
  return out;
}
// Sammelpunkt: vor der Haustür, ohne Haus die Mitte des Landes
const zuTuer = (s) => {
  const H = zhHausRect(s);
  if (H) return { x: (H.x + H.enter.door + 1) * TILE, y: (H.y + H.h + 1.2) * TILE };
  const R = zhRect(s);
  const L = zgLandVon(s);
  return { x: (R.cx + (L[2] - L[0]) / 2) * TILE, y: (R.cy + (L[3] - L[1]) / 2) * TILE };
};
const zuPct = (hp, max) => (hp <= 0 ? 0 : Math.max(1, Math.min(100, Math.round((hp / max) * 100))));
const zuSchlag = (m) => (m.zuRole === 'leader' ? ZU.hit.leader : m.zuRole === 'elite' ? ZU.hit.elite : ZU.hit.mob);
// Plätze am Haus, an denen Plünderer zuschlagen: vor der Vorderwand, an den Seiten (seit 16.52) und hinten (seit 16.57)
function zuHausSpots(s) {
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (!H) return [];
  const out = [];
  const add = (tx, ty, hx, hy) => {
    const x = (tx + 0.5) * TILE;
    const y = (ty + 0.5) * TILE;
    if (!zhImSaum(s, tx, ty) || !canStand(x, y, 10, true)) return false;
    out.push({ fx: x, fy: y, hx: (hx + 0.5) * TILE, hy: (hy + 0.5) * TILE });
    return true;
  };
  for (let x = H.x; x < H.x + H.w; x++) {
    if (!add(x, H.y + H.h + 1, x, H.y + H.h)) add(x, H.y + H.h, x, H.y + H.h);
    add(x, H.y - 1, x, H.y);
  }
  for (let y = H.y + 1; y <= H.y + H.h; y++) {
    add(H.x - 1, y, H.x, y);
    add(H.x + H.w, y, H.x + H.w - 1, y);
  }
  return out;
}
// Ziel eines Plünderers: ein bepflanztes Beet, das Haus oder ein Turm (seit 16.52; Elite und Anführer lieber das Haus)
function zuZielSetzen(R, m) {
  const offen = R.beds.filter((b) => !b.weg);
  const tuerme = [];
  for (const W of R.walls.values()) if (W.turm && W.hp > 0) tuerme.push(W);
  const haus = R.haus && R.haus.hp > 0 && R.haus.spots.length > 0;
  const gw = [offen.length ? 0.45 : 0, haus ? (m.zuRole === 'mob' ? 0.4 : 0.6) : 0, tuerme.length ? 0.15 : 0];
  let r = Math.random() * (gw[0] + gw[1] + gw[2]);
  const art = !(gw[0] + gw[1] + gw[2]) ? -1 : (r -= gw[0]) < 0 ? 0 : (r -= gw[1]) < 0 ? 1 : 2;
  const nah = (a, b) => hyp(a.fx - m.x, a.fy - m.y) - hyp(b.fx - m.x, b.fy - m.y);
  let Zl = null;
  if (art === 0) {
    offen.sort(nah);
    Zl = offen[Math.random() < 0.65 || offen.length < 2 ? 0 : 1];
  } else if (art === 1) {
    const sp = R.haus.spots.slice().sort(nah);
    const q = sp[Math.floor(Math.random() * Math.min(4, sp.length))];
    Zl = { haus: true, fx: q.fx, fy: q.fy, hx: q.hx, hy: q.hy };
  } else if (art === 2) {
    const RR = zhRect(R.s);
    const ort = (W) => ({ x: (RR.cx + W.x + 0.5) * TILE, y: (RR.cy + W.y + 0.5) * TILE });
    tuerme.sort((a, b) => hyp(ort(a).x - m.x, ort(a).y - m.y) - hyp(ort(b).x - m.x, ort(b).y - m.y));
    const W = tuerme[Math.random() < 0.7 || tuerme.length < 2 ? 0 : 1];
    const o = ort(W);
    const F = zuVorWand(W, o.x, o.y, m);
    Zl = { turm: W, fx: F.x, fy: F.y };
  }
  const T = Zl ? { x: Zl.fx, y: Zl.fy } : zuTuer(R.s);
  const streu = Zl && (Zl.haus || Zl.turm) ? 0.4 : 1;
  m.homeX = T.x + (Math.random() - 0.5) * TILE * streu;
  m.homeY = T.y + (Math.random() - 0.5) * TILE * 0.6 * streu;
  m.zuZiel = Zl;
  if (m.state !== 'chase') m.state = 'return';
  m.nav = null;
}
// Zusammenstellung, Leben und Lohn der Wellen: seit 16.65 in zuhause-wellen.js (zuWelleBauen, wlLeben, wlLohn)
function zuSpawn(R, q) {
  const t = MONSTER_TYPES[q.type];
  const P = R.spawns[q.dir] || R.spawns.S;
  if (!t || !P) return null;
  // Ziel des Anlaufs: vor dem Land, ein paar Kacheln neben dem Punkt; los geht es drei bis fünf Kacheln tiefer im Wald
  let zx = P.x;
  let zy = P.y;
  // seit 16.65 auf breiter Front (vorher 2,6 Kacheln zu jeder Seite)
  const weit = (q.role === 'leader' ? 0.6 : 4.6) * TILE;
  for (let k = 0; k < 12; k++) {
    const l = (Math.random() * 2 - 1) * weit;
    const a = (Math.random() - 0.5) * 0.2 * TILE;
    const x1 = P.x + (P.ny ? l : a);
    const y1 = P.y + (P.ny ? a : l);
    if (canStand(x1, y1, 12, true)) {
      zx = x1;
      zy = y1;
      break;
    }
  }
  const tief = (3 + Math.random() * 1.8) * TILE;
  const seit = (Math.random() - 0.5) * 1.6 * TILE;
  const x = zx + P.nx * tief + (P.ny ? seit : 0);
  const y = zy + P.ny * tief + (P.nx ? seit : 0);
  const m = createMonster(q.type, x, y, { level: R.L, respawn: false, zone: ZH_ZONE });
  const st = monsterStats(R.L);
  m.maxHp = m.hp = Math.max(1, Math.round(st.maxHp * wlLeben(q.type, q.role)));
  m.atk = Math.max(1, Math.round(st.atk * wlKraft(q.type, q.role)));
  m.def = st.def;
  if (q.role === 'elite') m.name = t.name + ' (Elite)';
  if (q.role === 'leader') {
    m.name = t.name + ' (Anführer)';
    m.level = R.L + 1;
  }
  m.zuR = R.id;
  m.zuRole = q.role;
  m.stun = 0.4;
  m.flank = (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6);
  zuZielSetzen(R, m);
  game.monsters.push(m);
  R.mons.add(m);
  zuKlettern(R, m, { x: zx, y: zy }, zuJetzt(), 0.36);
  if (typeof particles === 'function') particles(x, y - 14, { count: 14, color: ['#5a8a3a', '#7a9a4a', '#3f6a2a', '#a8916a'], angle: -Math.PI / 2, spread: 3, speed: [20, 70], life: [0.5, 1.0], size: [1.8, 4], drag: 2.5, jitter: 16 });
  return m;
}
// Bäume, Felsen, Wasser und Schmuck im Weg: seit 16.57 baut jeder sein Land selbst, auch dicht zu. Kommt ein Plünderer
// nicht weiter und ist keine Mauer schuld, schlägt er sich in gerader Linie hindurch; Mauern, Tore und Türme muss er
// einschlagen, durchs Haus geht es nicht
function zuKletterZiel(R, m, gx, gy) {
  const RR = zhRect(R.s);
  const w = game.world;
  const l = hyp(gx - m.x, gy - m.y) || 1;
  let drin = false;
  for (let d = 0.4; d <= Math.min(12, l / TILE); d += 0.25) {
    const x = m.x + ((gx - m.x) / l) * d * TILE;
    const y = m.y + ((gy - m.y) / l) * d * TILE;
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    const W = R.feld.get(tx - RR.cx + ',' + (ty - RR.cy));
    if ((W && W.hp > 0) || w.obj[ty * MAP_W + tx] === OBJ.HOUSE) return null;
    if (tileBlocked(tx, ty)) drin = true;
    else if (drin && canStand(x, y, 11, true)) return { x, y };
  }
  return null;
}
// je: Sekunden je Kachel
function zuKlettern(R, m, Z, now, je = 0.28) {
  m.zuBreach = null;
  m.zuFehl = 0;
  m.nav = null;
  m.zuKl = { x0: m.x, y0: m.y, x1: Z.x, y1: Z.y, t0: now, dur: Math.max(0.5, (hyp(Z.x - m.x, Z.y - m.y) / TILE) * je), staub: 0 };
}
// in jedem Bild: wer sich gerade durchschlägt
function zuKletterBild(R, now) {
  for (const m of R.mons) {
    const K = m.zuKl;
    if (!K || m.dead) continue;
    const k = Math.min(1, (now - K.t0) / K.dur);
    m.x = K.x0 + (K.x1 - K.x0) * k;
    m.y = K.y0 + (K.y1 - K.y0) * k;
    m.stun = Math.max(m.stun || 0, 0.12);
    // er läuft dabei (sonst glitte er im Stehen durch die Büsche)
    m.moving = true;
    if (Math.abs(K.x1 - K.x0) > 4) m.facing = K.x1 > K.x0 ? 1 : -1;
    if (now >= K.staub && typeof particles === 'function') {
      K.staub = now + 0.12;
      particles(m.x, m.y - 6, { count: 4, color: ['#5a8a3a', '#7a9a4a', '#8a7e6e', '#4a6a2e'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.6, 3.2], drag: 2, jitter: 10 });
    }
    if (k < 1) continue;
    m.zuKl = null;
    m.zuBestT = now;
    m.zuBestD = undefined;
  }
}
// Land und Bauten des Besitzers beim Host aufstellen (seit 16.57): dort steht sonst Wald, durch den kein Weg führt. Nach dem
// Überfall wächst der Wald wieder zu (zgAufforsten)
function zuHostLand(s, name, d) {
  zhDekoAnwenden(s, Object.assign({ wer: name || 'gast', gs: 1 }, zgPaketPruefen(d)));
}
// Ist der Host selbst dort zu Gast (seit 16.95)? Dann steht in seiner Welt schon das Land des Besitzers, und die Mauern führt
// zuAnwenden wie bei jedem Gast. namen: so heißt der Besitzer
function zuHostGast(s, namen) {
  const p = game.player;
  if (!p || (typeof WAECHTER !== 'undefined' && WAECHTER) || zhSlotAt(p.x, p.y) !== s) return false;
  const B = zhBesuchHier(p, s);
  return !!(B && B.dat && (!namen || namen.includes(B.name)));
}
// Der Host ist während des Überfalls zu Besuch gekommen oder gegangen
function zuHostWechsel(R, gast) {
  const w = game.world;
  R.gast = gast;
  if (gast) {
    zuHostMauern(R, false);
    if (w.zuSig) w.zuSig[R.s] = '';
    zuAnwenden(R.s);
    return;
  }
  if (zh.besuch && zh.besuch.s === R.s) {
    zh.besuch = null;
    zh.showKey = '';
  }
  zuHostLand(R.s, R.wer, R.d);
  zuHostMauern(R, true);
}
// Mitten in der Welle übernommen (seit 16.95): nur noch die letzten n Plünderer. Führt der Besitzer selbst weiter (sein Host ist
// eben gegangen), stehen die, die schon da waren, noch in seiner Welt und machen weiter
function zuHostRest(R, n) {
  const st = monsterStats(R.L);
  const da = R.lokal ? game.monsters.filter((m) => !m.dead && !m.zuR && wlPluenderer(m) && zhSlotAt(m.x, m.y) === R.s).slice(0, n) : [];
  for (const m of da) {
    const k = m.maxHp / Math.max(1, st.maxHp * wlLeben(m.typeId, 'mob'));
    m.zuR = R.id;
    m.zuRole = k > 3.5 ? 'leader' : k > 1.5 ? 'elite' : 'mob';
    m.atk = Math.max(1, Math.round(st.atk * wlKraft(m.typeId, m.zuRole)));
    m.def = st.def;
    m.respawn = false;
    R.mons.add(m);
    zuZielSetzen(R, m);
  }
  R.queue.splice(0, Math.max(0, R.queue.length - (n - da.length)));
  const vor = R.queue.length ? R.queue[0].at - R.t0 - 1 : 0;
  for (const q of R.queue) q.at -= vor;
  R.gAn = R.queue.length ? R.queue[0].g : R.gruppen.length;
  R.tot = Math.max(0, R.gesamt - n);
  R.dauer = wlDauer(n);
}
// Mauern des Mitspielers beim Host aufstellen (allein und als Host daheim stehen sie schon, zuAnwenden)
function zuHostMauern(R, an) {
  if (R.lokal || (an && R.gast)) return;
  const w = game.world;
  const RR = zhRect(R.s);
  if (an) {
    R.blk = [];
    const tore = new Map();
    for (const W of R.walls.values()) {
      if (W.hp <= 0) continue;
      for (const [x, y] of W.feld) {
        const i = (RR.cy + y) * MAP_W + RR.cx + x;
        if (w.obj[i] !== OBJ.NONE) continue;
        w.obj[i] = OBJ.PILLAR;
        R.blk.push(i);
        if (W.t) tore.set(i, { b: W.b, x: (RR.cx + W.x + 0.5) * TILE, y: (RR.cy + W.y + 0.5) * TILE });
      }
    }
    if (tore.size) ZU_TORE.set('d' + R.s, tore);
  } else {
    for (const i of R.blk || []) if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
    R.blk = [];
    ZU_TORE.delete('d' + R.s);
  }
}
function zuHostStart(d, pid, o) {
  const s = d && d.s;
  if (!Number.isInteger(s) || s < 0 || s >= ZH.slots || ZUH.has(s)) return null;
  const wer = (o && (o.realName || o.name)) || '';
  const gast = !!pid && zuHostGast(s);
  if (pid && !gast) zuHostLand(s, wer, d);
  const n = Number.isInteger(d.n) ? Math.max(1, Math.min(999, d.n)) : 1;
  const lvl = Math.max(1, Math.min(200, (o && o.level) || d.l || 1));
  const ms = Number.isInteger(d.ms) ? Math.max(1, Math.min(ZU.stufen.length, d.ms)) : 1;
  const S = zuStufe(ms);
  const walls = new Map();
  // seit 16.52 mit dem Schaden, der vom letzten Mal geblieben ist (h in Prozent, 0: eingeschlagen)
  const mauer = zuMauerPruefen(d.m);
  for (const e of mauer) {
    const [x, y, t, h] = e;
    const max = Math.round(S.hp * (t ? ZU.tor.hp : 1));
    walls.set(x + ',' + y, { x, y, t, b: zuTorB(e), feld: zuKacheln(e), hp: (max * (h == null ? 100 : h)) / 100, max });
  }
  // Türme stehen mit in der Liste (sperren und werden eingeschlagen wie Mauern) und schießen (zuTuermeSchiessen)
  // seit 16.53 mit Art (ai) und Code; Wasserspender stehen mit drin, schießen aber nicht
  for (const [x, y, c, h] of zuTurmPruefen(d.tu, mauer)) {
    const T = zuTDef(c);
    walls.set(x + ',' + y, { x, y, t: 0, feld: [[x, y]], turm: true, code: c, ai: zuTAi(c), st: zuTSt(c), hp: (T.hp * (h == null ? 100 : h)) / 100, max: T.hp, cdAt: 0 });
  }
  // Kachel → Stück (große Tore stehen auf dreien)
  const feld = new Map();
  for (const W of walls.values()) for (const [x, y] of W.feld) feld.set(x + ',' + y, W);
  // ws20: Stufe der Mainbase; ältere Versionen schicken nur ws, gezählt bis zehn
  const ws = zaKlemm(Number.isInteger(d.ws20) ? d.ws20 : Number.isInteger(d.ws) ? 2 * d.ws - 1 : 1, 1, ZA.base.length);
  const hh = typeof d.hh === 'number' && Number.isFinite(d.hh) ? Math.max(0, Math.min(100, d.hh)) : 100;
  const hmax = ZU.haus.hp + ZU.haus.proWs * ws;
  const L = wlStufe(lvl);
  const R = {
    id: zuNextId++, s, pid, lokal: !pid, n, L, ms, walls, feld, wer, gast, d, blk: [],
    beds: zuBeetZiele(s, d.b), mons: new Set(), queue: [], t0: zuJetzt(), end: 0, dauer: 0, gruppen: [], gAn: null, spawns: zuSpawnPunkte(s),
    gesamt: 0, tot: 0, tickAt: 0, seekAt: 0, tellAt: 0, wegAt: 0, hp: new Set(), ende: 0, tonAt: 0,
    haus: { hp: zhHausRect(s) ? (hmax * hh) / 100 : 0, max: hmax, spots: hh > 0 ? zuHausSpots(s) : [] }, turmDmg: 1
  };
  if (!zuWelleBauen(R)) {
    if (pid && !gast) zgAufforsten(s);
    return null;
  }
  // Turmschaden nach dem Leben der einfachen Plünderer dieser Welle: ein Holzturm braucht etwa 10 Treffer, ein
  // Zitadellenturm 3–4 (Elite doppelt so viele) – die Türme helfen, die Welle abwehren muss man selbst. Bis 16.64 hielten
  // die Plünderer späterer Wellen den Türmen immer mehr stand, jetzt sind es nur noch mehr
  const mobs = R.queue.filter((q) => q.role === 'mob');
  const leben = monsterStats(L).maxHp;
  R.turmDmg = mobs.length ? mobs.reduce((a, q) => a + leben * wlLeben(q.type, 'mob'), 0) / mobs.length : leben * WL.leben;
  // r: mitten in der Welle übernommen (seit 16.95)
  const rest = Number.isInteger(d.r) && d.r > 0 ? Math.min(R.gesamt, d.r) : 0;
  if (rest) zuHostRest(R, rest);
  R.end = R.t0 + R.dauer;
  zuHostMauern(R, true);
  ZUH.set(s, R);
  zuHostSagen(R, { k: 'zus', s, n, g: R.gesamt, r: rest || R.gesamt, t: R.dauer, dirs: R.dirs, start: rest ? 0 : 1, hh: zuPct(R.haus.hp, R.haus.max) });
  return R;
}
// Überfall abgeben, ohne dass er entschieden ist: ab jetzt führt ihn ein anderes Gerät (zuWeiter) oder keines mehr
function zuHostLos(R) {
  R.ende = zuJetzt();
  zuHostMauern(R, false);
  ZUH.delete(R.s);
  R.mons.clear();
  game.monsters = game.monsters.filter((m) => m.zuR !== R.id);
  if (!R.lokal && !(game.player && zhSlotAt(game.player.x, game.player.y) === R.s)) zgAufforsten(R.s);
}
// Meldung an den Besitzer (allein bzw. Host daheim: direkt)
function zuHostSagen(R, d) {
  if (R.lokal) zuOnMsg(d, true);
  else if (net.mode === 'host') {
    netSocial(R.pid, d);
    // seit 16.95: der Host ist selbst zu Gast. Nach einer abgewehrten Welle wartet er kurz auf den Besitzer, der zählt die Sterne (17.07)
    if (!zuHostGast(R.s)) return;
    if (d.k === 'zue' && d.win) setTimeout(() => zuGastMeldung(d), 1500);
    else zuGastMeldung(d);
  }
}
// Mitte der Kachel eines Stücks (Bildpunkte), die dem Plünderer am nächsten ist
function zuOrt(R, W, m) {
  const RR = zhRect(R.s);
  let best = null;
  let bd = Infinity;
  for (const [x, y] of W.feld) {
    const px = (RR.cx + x + 0.5) * TILE;
    const py = (RR.cy + y + 0.5) * TILE;
    const d = (px - m.x) * (px - m.x) + (py - m.y) * (py - m.y);
    if (d < bd) {
      bd = d;
      best = { x: px, y: py };
    }
  }
  return best;
}
// Bresche: unter den heilen Stücken bis 2,2 Kacheln um den Plünderer das, welches dem Ziel am nächsten liegt; steht keines
// so nah, das mit dem kürzesten Weg Plünderer → Stück → Ziel
function zuBresche(R, m, gx, gy) {
  let nah = null;
  let nd = 1e9;
  let weit = null;
  let wd = 1e9;
  for (const W of R.walls.values()) {
    if (W.hp <= 0) continue;
    const { x: wx, y: wy } = zuOrt(R, W, m);
    const d1 = hyp(wx - m.x, wy - m.y);
    const d2 = hyp(gx - wx, gy - wy);
    if (d1 <= 2.2 * TILE && d2 < nd) { nd = d2; nah = W; }
    if (d1 + d2 < wd) { wd = d1 + d2; weit = W; }
  }
  return nah || weit;
}
// Platz vor dem Stück auf der Seite des Plünderers
function zuVorWand(W, wx, wy, m) {
  const l = hyp(m.x - wx, m.y - wy) || 1;
  const ux = (m.x - wx) / l;
  const uy = (m.y - wy) / l;
  const kand = [[ux, uy], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ x: wx + a * TILE * 0.95, y: wy + b * TILE * 0.95 }));
  kand.sort((a, b) => hyp(a.x - m.x, a.y - m.y) - hyp(b.x - m.x, b.y - m.y));
  return kand.find((k) => canStand(k.x, k.y, 10, true)) || kand[0];
}
function zuWandBricht(R, W) {
  const k = W.x + ',' + W.y;
  W.hp = 0;
  if (!R.lokal) {
    const RR = zhRect(R.s);
    const w = game.world;
    const tore = ZU_TORE.get('d' + R.s);
    for (const [x, y] of W.feld) {
      const i = (RR.cy + y) * MAP_W + RR.cx + x;
      if (w.obj[i] === OBJ.PILLAR && R.blk && R.blk.includes(i)) w.obj[i] = OBJ.NONE;
      if (tore) tore.delete(i);
    }
  }
  for (const m of R.mons) {
    m.nav = null;
    if (m.zuBreach === W) {
      m.zuBreach = null;
      zuZielSetzen(R, m);
    }
    m.zuBestT = zuJetzt();
    m.zuBestD = undefined;
  }
  zuHostSagen(R, { k: 'zuw', s: R.s, w: k, tu: W.turm ? 1 : 0 });
}
// ein Plünderer schlägt aufs Haus (seit 16.52); bei 0 % ist es zerstört, die Welle läuft weiter
function zuHausTreffer(R, m) {
  const H = R.haus;
  if (!H || H.hp <= 0) return;
  H.hp = Math.max(0, H.hp - zuSchlag(m));
  const Zl = m.zuZiel;
  if (R.lokal && Zl && typeof particles === 'function') {
    particles(Zl.hx, Zl.hy - 6, { count: 7, color: ['#c8b896', '#8a6240', '#e8dcc0', '#6f5132'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 10 });
    const now = zuJetzt();
    if (typeof anTon === 'function' && now - R.tonAt > 0.35 && hyp(game.player.x - Zl.hx, game.player.y - Zl.hy) < 14 * TILE) {
      R.tonAt = now;
      anTon('treffer_stein', { vol: 0.2 }, 'item');
    }
  }
  if (H.hp > 0) return;
  H.spots = [];
  R.dirty = true;
  zuHostSagen(R, { k: 'zuh', s: R.s });
  for (const mm of R.mons) if (mm.zuZiel && mm.zuZiel.haus) zuZielSetzen(R, mm);
}
// Türme schießen, Geschosse, Wirkung und bewegte Bilder: seit 16.54 in zuhause-turmkraft.js (zuTuermeSchiessen, zuSchuss)
function zuHostEnde(R, win, why) {
  if (R.ende) return;
  R.ende = zuJetzt();
  zuHostMauern(R, false);
  // übrige Plünderer ziehen ab (Rauch), auch bei den Mitspielern
  const gone = [];
  game.monsters = game.monsters.filter((m) => {
    if (m.zuR !== R.id) return true;
    if (!m.dead && typeof particles === 'function') particles(m.x, m.y - 10, { count: 8, color: ['#d8cfc0', '#b8ad9a'], speed: [30, 90], life: [0.4, 0.8], size: [2, 4], drag: 3 });
    gone.push(m.id);
    return false;
  });
  if (game.target && game.target.zuR === R.id) game.target = null;
  if (gone.length && net.mode === 'host') netBroadcast({ t: 'gone', ids: gone });
  R.mons.clear();
  ZUH.delete(R.s);
  // das Land des Mitspielers wird beim Host wieder Wald (außer er steht gerade selbst dort)
  if (!R.lokal && !(game.player && zhSlotAt(game.player.x, game.player.y) === R.s)) zgAufforsten(R.s);
  // der ganze Schaden geht mit (seit 16.52 bleibt er beim Besitzer, bis er repariert)
  const wm = {};
  for (const [k, W] of R.walls) if (W.hp < W.max) wm[k] = zuPct(W.hp, W.max);
  zuHostSagen(R, { k: 'zue', s: R.s, n: R.n, win: win ? 1 : 0, why: why || '', wm, hh: zuPct(R.haus.hp, R.haus.max) });
}
function zuHostTick() {
  if (!ZUH.size) return;
  // eben noch Host, jetzt Mitspieler: die Plünderer führt der neue Host
  if (net.mode === 'client') {
    for (const R of [...ZUH.values()]) zuHostLos(R);
    return;
  }
  const now = zuJetzt();
  for (const R of [...ZUH.values()]) {
    // seit 16.54 schießen die Türme in jedem Bild (genaue Abstände), der Rest läuft viermal je Sekunde
    zuTuermeSchiessen(R, now);
    zuKletterBild(R, now);
    if (now < R.tickAt) continue;
    const dt = Math.min(0.5, now - (R.tickAt ? R.tickAt - 0.25 : now));
    R.tickAt = now + 0.25;
    // Besitzer: da, lebendig, daheim?
    const o = R.lokal ? game.player : net.players.get(R.pid);
    if (!o || o.gone) { zuHostEnde(R, false, 'weg'); continue; }
    if (o.dead) { zuHostEnde(R, false, 'tot'); continue; }
    if (zhSlotAt(o.x, o.y) !== R.s) {
      if (!R.wegAt) R.wegAt = now;
      else if (now - R.wegAt > ZU.weg) { zuHostEnde(R, false, 'weg'); continue; }
    } else R.wegAt = 0;
    // der Host geht selbst heim und hat denselben Platz: dort steht jetzt sein eigenes Land
    if (!R.lokal && game.player && !(typeof WAECHTER !== 'undefined' && WAECHTER) && zhSlotAt(game.player.x, game.player.y) === R.s && !zhBesuchHier(game.player, R.s)) {
      zuHostEnde(R, false, 'platz');
      continue;
    }
    if (!R.lokal) {
      const gast = zuHostGast(R.s);
      if (gast !== R.gast) zuHostWechsel(R, gast);
    }
    if (now > R.end) { zuHostEnde(R, false, 'zeit'); continue; }
    // neue Plünderer (höchstens so viele zugleich, wie das Gerät gut zeigt)
    let alive = 0;
    // noch in der Welt? Seit 16.65 im Verzeichnis nachgesehen (vorher je Plünderer und Bild alle rund 8.700 Monster)
    monsterIndex();
    for (const m of R.mons) {
      if (!m.dead && MON_INDEX.byId.get(m.id) === m) { alive++; continue; }
      R.mons.delete(m);
      R.dirty = true;
      if (m.dead) R.tot++;
      // nicht besiegt, die Welt wurde neu bevölkert (Kanal gewechselt): er kommt noch einmal (bis 16.94 zählte er als besiegt)
      else R.queue.push({ at: now + 1, type: m.typeId, role: m.zuRole || 'mob', g: R.gAn || 0, dir: R.dirs[0] });
    }
    const zugleich = wlZugleich();
    while (R.queue.length && R.queue[0].at <= now && alive < zugleich) {
      const q = R.queue.shift();
      wlGruppe(R, q.g);
      if (zuSpawn(R, q)) alive++;
      else { R.gesamt--; R.dirty = true; }
    }
    if (!R.queue.length && !alive) { zuHostEnde(R, true); continue; }
    // Ziele: Spieler in der Nähe jagen; sind alle Beete zertrampelt, auf dem ganzen Grundstück
    if (now >= R.seekAt) {
      R.seekAt = now + 0.5;
      const hunt = huntablePlayers().filter((h) => h && !h.dead && !h.gone && !playerHidden(h) && zhSlotAt(h.x, h.y) === R.s);
      // ist nichts mehr da (Beete zertrampelt, Haus zerstört, Türme gefallen), jagen sie auf dem ganzen Grundstück
      const nichts = R.beds.every((b) => b.weg) && !(R.haus.hp > 0) && ![...R.walls.values()].some((W) => W.turm && W.hp > 0);
      const weit = nichts ? 80 : ZU.seek;
      for (const m of R.mons) {
        if (m.zuBreach || (m.state === 'chase' && m.target && !m.target.dead && !m.target.gone)) continue;
        let best = null;
        let bd = weit * TILE;
        for (const h of hunt) {
          const d = hyp(h.x - m.x, h.y - m.y);
          if (d < bd) { bd = d; best = h; }
        }
        if (best) {
          m.state = 'chase';
          m.target = best;
          m.windup = 0;
        } else if (m.state === 'idle' && hyp(m.x - m.homeX, m.y - m.homeY) > 1.5 * TILE) m.state = 'return';
      }
    }
    // Mauern im Weg: wer seinem Ziel 2,5 s lang nicht näher kommt, sucht sich eine Bresche (das Stück nahe bei sich, das
    // am nächsten zum Ziel liegt), stellt sich davor und schlägt es ein. Danach geht es weiter zu den Beeten.
    for (const m of R.mons) {
      if (m.dead || m.zuKl || m.stun > 0 || m.windup > 0 || m.rush) continue;
      if (m.zuBreach && m.zuBreach.hp <= 0) {
        m.zuBreach = null;
        zuZielSetzen(R, m);
        m.zuBestT = now;
        m.zuBestD = 1e9;
      }
      const chase = m.state === 'chase' && m.target && !m.target.dead;
      const Zl = m.zuZiel;
      // seit 16.52: Ziel Turm – nah dran wird er eingeschlagen wie ein Mauerstück
      if (Zl && Zl.turm && !m.zuBreach && !chase) {
        if (Zl.turm.hp <= 0) {
          zuZielSetzen(R, m);
          continue;
        }
        const { x: wx, y: wy } = zuOrt(R, Zl.turm, m);
        if (hyp(wx - m.x, wy - m.y) <= 1.45 * TILE) {
          m.zuBreach = Zl.turm;
          m.zuBreachT = now;
        }
      }
      // seit 16.52: Ziel Haus – an der Wand angekommen schlägt er zu
      if (Zl && Zl.haus && !m.zuBreach && !chase) {
        if (!(R.haus.hp > 0)) {
          zuZielSetzen(R, m);
          continue;
        }
        if (hyp(Zl.fx - m.x, Zl.fy - m.y) <= 1.3 * TILE) {
          m.zuBestT = now;
          m.wanderAt = game.time + 5;
          m.wx = m.x;
          m.wy = m.y;
          if (now >= (m.zuHitAt || 0)) {
            m.zuHitAt = now + Math.max(0.9, m.type.cooldown || 1.2);
            m.facing = Zl.hx >= m.x ? 1 : -1;
            m.attackAnim = 0.25;
            if (typeof monsterStrikeFx === 'function') monsterStrikeFx(m, null);
            zuHausTreffer(R, m);
          }
          continue;
        }
      }
      const T = Zl ? { x: Zl.fx, y: Zl.fy } : zuTuer(R.s);
      const gx = chase ? m.target.x : T.x;
      const gy = chase ? m.target.y : T.y;
      const dg = hyp(gx - m.x, gy - m.y);
      if (m.zuBestD === undefined || dg < m.zuBestD - 0.75 * TILE) {
        m.zuBestD = dg;
        m.zuBestT = now;
      }
      if (chase && m.type.ranged && dg <= m.type.range + 24 && (typeof navSees !== 'function' || navSees(m, gx, gy))) { m.zuBestT = now; continue; }
      if (!m.zuBreach) {
        if (dg < 1.6 * TILE || now - m.zuBestT < 2.5) continue;
        const W = zuBresche(R, m, gx, gy);
        // keine Mauer in der Nähe (oder schon zweimal vergeblich): Bäume, Wasser oder Schmuck sind im Weg
        const O = W && zuOrt(R, W, m);
        const nah = O && hyp(O.x - m.x, O.y - m.y) <= 2.2 * TILE;
        if (!nah || (m.zuFehl || 0) >= 2) {
          const K = zuKletterZiel(R, m, gx, gy);
          if (K) { zuKlettern(R, m, K, now); continue; }
        }
        if (!W) { m.zuBestT = now; continue; }
        m.zuBreach = W;
        const F = zuVorWand(W, O.x, O.y, m);
        m.homeX = F.x;
        m.homeY = F.y;
        m.state = 'return';
        m.target = null;
        m.nav = null;
        m.zuBreachT = now;
      }
      const W = m.zuBreach;
      const { x: wx, y: wy } = zuOrt(R, W, m);
      // an der Bresche bleiben (nicht herumschlendern)
      m.wanderAt = game.time + 5;
      m.wx = m.x;
      m.wy = m.y;
      if (hyp(wx - m.x, wy - m.y) > 1.4 * TILE) {
        if (m.state === 'idle') m.state = 'return';
        // kommt nicht hin: eine andere Stelle suchen
        if (now - m.zuBreachT > 6) {
          m.zuFehl = (m.zuFehl || 0) + 1;
          m.zuBreach = null;
          m.zuBestT = now - 2;
          zuZielSetzen(R, m);
        }
        continue;
      }
      if (now < (m.zuHitAt || 0)) continue;
      m.zuHitAt = now + Math.max(0.9, m.type.cooldown || 1.2);
      m.facing = wx >= m.x ? 1 : -1;
      m.attackAnim = 0.25;
      if (typeof monsterStrikeFx === 'function') monsterStrikeFx(m, null);
      W.hp -= zuSchlag(m);
      R.hp.add(W.x + ',' + W.y);
      if (R.lokal) {
        const holz = W.turm ? W.st === 1 && (W.ai === 0 || W.ai === 3) : R.ms === 1;
        if (typeof particles === 'function') particles(wx, wy - 6, { count: 7, color: holz ? ['#a07850', '#7b5a3a', '#d8c8a0'] : ['#a39d90', '#c3bdb0', '#7f796d'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 10 });
        if (typeof anTon === 'function' && now - R.tonAt > 0.35 && hyp(game.player.x - wx, game.player.y - wy) < 14 * TILE) {
          R.tonAt = now;
          anTon('block', { vol: 0.18 }, 'item');
        }
      }
      if (W.hp <= 0) zuWandBricht(R, W);
    }
    // Türme schießen (seit 16.52)
    zuSchuesseSenden(R);
    // Beete zertrampeln: wer an einem bepflanzten Beet steht
    for (const b of R.beds) {
      if (b.weg) continue;
      let da = false;
      for (const m of R.mons) if (!m.dead && hyp(m.x - b.x, m.y - b.y) < 1.9 * TILE) { da = true; break; }
      if (!da) { b.t = Math.max(0, b.t - dt * 0.5); continue; }
      b.t += dt;
      if (b.t < ZU.trampel) continue;
      b.weg = true;
      zuHostSagen(R, { k: 'zut', s: R.s, i: b.i });
      for (const m of R.mons) if (m.zuZiel === b) zuZielSetzen(R, m);
    }
    // Stand an den Besitzer (jede Sekunde oder wenn sich etwas tat)
    if (R.dirty || now >= R.tellAt || R.hp.size) {
      if (now >= R.tellAt || R.dirty) {
        R.dirty = false;
        R.tellAt = now + 1;
        const h = {};
        for (const k of R.hp) {
          const W = R.walls.get(k);
          if (W) h[k] = zuPct(W.hp, W.max);
        }
        R.hp.clear();
        zuHostSagen(R, { k: 'zus', s: R.s, n: R.n, g: R.gesamt, r: R.queue.length + alive, t: Math.max(0, Math.round(R.end - now)), h, hh: zuPct(R.haus.hp, R.haus.max) });
      }
    }
  }
}
// Anfrage eines Mitspielers beim Host
function zuHostAnfrage(pid, d) {
  if (net.mode !== 'host') return;
  const rp = net.players.get(pid);
  const nein = (why) => netSocial(pid, { k: 'zua', s: d && d.s, why });
  if (!rp || rp.gone || !d || !Number.isInteger(d.s)) return;
  // seit 17.03 zählt, wo der Besitzer steht (er kann auf ein anderes Grundstück ausgewichen sein, zhPlatzWaehlen); steht dort
  // jemand, der nicht zu seinen Gästen gehört, geht es unten nicht weiter
  if (zhSlotAt(rp.x, rp.y) !== d.s) return nein('ort');
  // der Besitzer war kurz weg und führt seine Welle mit denen weiter, die noch fehlen (seit 16.95)
  const eigen = ZUH.get(d.s);
  if (eigen && d.r && eigen.pid === pid) zuHostLos(eigen);
  if (ZUH.has(d.s)) return nein('belegt');
  // auf demselben Platz steht der Host selbst (eigenes Bild) oder jemand Fremdes: später. Seit 16.95 darf der Host dort zu Gast
  // sein – vorher ließ sich keine Welle starten, solange er zu Besuch war
  const p = game.player;
  if (p && !(typeof WAECHTER !== 'undefined' && WAECHTER) && zhSlotAt(p.x, p.y) === d.s && !zuHostGast(d.s, [rp.name, rp.realName])) return nein('belegt');
  // Gäste des Besitzers (seine Liste) dürfen dabei sein
  const gaeste = new Set(Array.isArray(d.g) ? d.g.filter((x) => typeof x === 'string').slice(0, 8) : []);
  for (const [id, o] of net.players) {
    if (id === pid || o.gone || zhSlotAt(o.x, o.y) !== d.s) continue;
    if (!gaeste.has(o.name) && !(o.realName && gaeste.has(o.realName))) return nein('belegt');
  }
  if (!zuHostStart(d, pid, rp)) nein('fehler');
}
// Meldungen an den Besitzer
function zuOnMsg(d, lokal) {
  if (!d || !Number.isInteger(d.s)) return;
  // L: der eigene Überfall oder der beim Gastgeber (zuGastMeldung). Gäste bekommen dieselben Meldungen, das Ende aus zuEnde
  const L = zuLauf(d.s);
  if (L && L === ZUL && /^zu[swthg]$/.test(d.k)) zuGaesteSagen(d, L);
  if (d.k === 'zus') {
    if (!L) return;
    if (L === ZUL && (d.start || L.ph === 'warte')) zuLaufBeginnt(d.n, d.g, d.dirs);
    zuZaehler(L, d.r, d.g, d.t);
    L.versuch = 0;
    zuWandStand(d.s, d.h, lokal);
    if (typeof d.hh === 'number') zuHausStand(d.s, d.hh, lokal);
  } else if (d.k === 'zuw') {
    if (typeof d.w === 'string' && /^-?\d+,-?\d+$/.test(d.w)) zuKaputt(d.s, d.w, !!d.tu);
  } else if (d.k === 'zut') {
    if (Number.isInteger(d.i)) zuZertrampelt(d.s, d.i);
  } else if (d.k === 'zuh') {
    zuHausWeg(d.s);
  } else if (d.k === 'zug') {
    wlRuf(d);
  } else if (d.k === 'zuf') {
    if (!lokal) zuSchuesse(d);
  } else if (d.k === 'zue') {
    if (ZUL && ZUL.s === d.s && ZUL.ph === 'lauf') zuEnde(!!d.win, d.why, d.n, d);
  } else if (d.k === 'zua') {
    if (ZUL && ZUL.s === d.s) {
      // mitten in der Welle beim neuen Host (seit 16.95): er weiß noch nicht, wer wo steht – gleich noch einmal
      if (ZUL.ph === 'lauf') {
        if (ZUL.versuch < 6) ZUL.wer = null;
        else zuEnde(false, 'still');
        return;
      }
      ZUL = null;
      const Z = zhState(game.player);
      Z.uebWarte = Date.now() + (d.why === 'belegt' ? 30e3 : 60e3);
      zh.key = '';
      zhMsg(d.why === 'belegt' ? 'Die Plünderer warten noch – gerade ist dort jemand anderes. Versuch es gleich noch einmal.' : 'Die Plünderer zögern noch … versuch es gleich noch einmal.', 'warn');
    }
  }
}
if (typeof onSocial === 'function') {
  const _zuOnSocial = onSocial;
  // eslint-disable-next-line no-global-assign
  onSocial = function (pid, d) {
    if (d && typeof d.k === 'string' && /^zu[a-z]$/.test(d.k)) {
      try {
        if (d.k === 'zur') zuHostAnfrage(pid, d);
        else if (d.k === 'zux') {
          const R = ZUH.get(d.s);
          if (R && R.pid === pid) zuHostEnde(R, false, 'weg');
        } else if (pid === 'host' && net.mode === 'client') zuOnMsg(d, false);
      } catch (e) { console.warn('Überfall:', e); }
      return;
    }
    return _zuOnSocial(pid, d);
  };
}
if (typeof raidWatch === 'function') {
  const _zuRaidWatch = raidWatch;
  // eslint-disable-next-line no-global-assign
  raidWatch = function () {
    _zuRaidWatch();
    try { zuHostTick(); } catch (e) { console.warn('Überfall:', e); }
  };
}

// --- Überfall: Ablauf beim Besitzer (viermal je Sekunde) --------------------------------------------------------
function zuTick() {
  if (typeof game === 'undefined') return;
  const p = game.player;
  if (!p || !game.running || (typeof WAECHTER !== 'undefined' && WAECHTER) || p.level < ZH.minLevel) return;
  const Z = zhState(p);
  const s = zhSlotOf(p.name);
  const hier = zuIstMein(p, s);
  const now = Date.now();
  // zu Besuch: meldet sich der Gastgeber während der Welle nicht mehr, ist sie vorbei
  const gu = zuGastUeb();
  if (gu && now - gu.seen > 30000) zuGastEnde(zh.besuch, null);
  if (ZUL) {
    if (ZUL.ph === 'warn') {
      if (!hier || p.dead) {
        ZUL = null;
        zh.key = '';
        zhMsg('Die Plünderer bleiben im Wald – du bist nicht daheim.');
        return;
      }
      if (ZBK.an) zhBauEnde();
      if (now >= ZUL.at) zuStarten(p, Z, s);
      return;
    }
    if (ZUL.ph === 'warte') {
      if (now - ZUL.at > ZU.warte * 1000) {
        ZUL = null;
        Z.uebWarte = now + 60e3;
        zh.key = '';
        zhMsg('Keine Antwort vom Host – versuch es gleich noch einmal.', 'warn');
      }
      return;
    }
    if (ZBK.an) zhBauEnde();
    // Führt inzwischen jemand anderes den Kanal (seit 16.95)? Selbst gleich weiter, beim neuen Host, sobald er einen kennt
    const wer = zuFuehrer();
    if (wer !== ZUL.wer) {
      if (ZUL.neu !== wer) {
        ZUL.neu = wer;
        ZUL.neuAt = now;
      }
      if (wer === 'self' || now - ZUL.neuAt > 2500) zuWeiter(p, Z, s);
      return;
    }
    // Mitspieler: der Host entscheidet; meldet er sich nicht mehr, endet der Überfall von selbst
    if (!ZUL.lokal) {
      if (now - Math.max(ZUL.seen || now, ZUL.frag || 0) > 15000) zuEnde(false, 'still');
      else if (p.dead) {
        netSocial('host', { k: 'zux', s });
        zuEnde(false, 'tot');
      } else if (!hier) {
        if (!ZUL.wegT) ZUL.wegT = now;
        else if (now - ZUL.wegT > ZU.weg * 1000) {
          netSocial('host', { k: 'zux', s });
          zuEnde(false, 'weg');
        }
      } else ZUL.wegT = 0;
    }
    return;
  }
  // ohne Haus kommt niemand (seit 16.57); seit 16.65 von selbst nur, wenn man es einschaltet
  if (Z.hs && Z.wauto === undefined && hier) wlErstesMal(Z);
  if (!Z.hs || !Z.wauto) {
    if (Number.isFinite(Z.ueb) && Z.wauto !== undefined) delete Z.ueb;
    return;
  }
  if (!Number.isFinite(Z.ueb)) {
    if (hier) Z.ueb = now;
    return;
  }
  const L = zuLeiste(Z, now);
  if (!L.voll) return;
  if (!Z.uebMeld) {
    Z.uebMeld = 1;
    if (!hier) zuChat(`Welle ${Z.welle || 1} wartet in deinem Zuhause. Geh heim, um sie abzuwehren.`);
  }
  if (!hier || ZBK.an || p.dead || now < (Z.uebWarte || 0)) return;
  wlAnmarsch(Z, s, Z.welle || 1, ZU.warn, true);
}
setInterval(() => {
  try {
    zuTick();
    zuRauch();
    // „Bauen“ ausblenden, sobald ein Überfall ansteht (auch schon während der Warnung)
    const bau = zh.el && zh.el.querySelector('[data-zh="bauen"]');
    if (bau && bau.hidden !== !!ZUL) bau.hidden = !!ZUL;
  } catch (err) {
    console.warn('Überfall:', err);
  }
}, 250);
// während eines Überfalls wird nicht gebaut
if (typeof zhBauStart === 'function') {
  const _zuBauStart = zhBauStart;
  // eslint-disable-next-line no-global-assign
  zhBauStart = function () {
    if (ZUL) return zhMsg('Während eines Überfalls wird nicht gebaut.');
    return _zuBauStart.apply(this, arguments);
  };
}
// seit 16.52: im zerstörten Haus kein Ausruhen, bis es repariert ist
if (typeof zhAusruhen === 'function') {
  const _zuRuhen = zhAusruhen;
  // eslint-disable-next-line no-global-assign
  zhAusruhen = function () {
    const p = game.player;
    if (p && !zh.besuch && zhSlotAt(p.x, p.y) === zhSlotOf(p.name) && zhState(p).hausHp === 0) {
      zhMsg('Deine Mainbase ist zerstört – repariere sie zuerst (antippen oder „Reparieren“).', 'warn');
      return false;
    }
    return _zuRuhen.apply(this, arguments);
  };
}
const zuDauerText = (ms) => {
  const m = Math.max(0, Math.round(ms / 60000));
  if (ms < 60000) return `${Math.max(1, Math.ceil(ms / 1000))} s`;
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};
const zuUhrText = (sek) => `${Math.floor(sek / 60)}:${String(Math.floor(sek % 60)).padStart(2, '0')}`;
// Kasten daheim: die nächste Welle (wlRuheHtml), Countdown oder der laufende Überfall (L: der eigene oder der beim Gastgeber)
function zuLeisteHtml(p, L) {
  const Z = zhState(p);
  const now = Date.now();
  const n = (L && L.n) || Z.welle || 1;
  let k = 1;
  let txt = '';
  let cls = '';
  if (L && L.ph === 'lauf') {
    k = L.gesamt ? L.rest / L.gesamt : 0;
    txt = `Noch ${L.rest} von ${L.gesamt} Plünderern · ${zuUhrText(Math.max(0, (L.endAt - now) / 1000))}`;
    cls = ' zu-lauf';
  } else if (L) {
    txt = L.ph === 'warn' ? `Sie kommen in ${Math.max(0, Math.ceil((L.at - now) / 1000))} s!` : 'Die Plünderer sammeln sich …';
    cls = ' zu-warn';
  }
  // seit 16.52: das Leben des Hauses (während des Überfalls), danach der Schaden und „Reparieren“
  let extra = '';
  let ek = '';
  if (L && L.ph === 'lauf') {
    const hh = Math.max(0, Math.round(Number.isFinite(L.hh) ? L.hh : 100));
    ek = 'h' + hh + (L === ZUL ? 's' + zstNoch(L) : '');
    extra = `<div class="zu-haus"><span>Mainbase</span><div class="zu-balken zu-hp${hh < 35 ? ' zu-tief' : ''}"><i style="width:${hh}%"></i></div><b>${hh <= 0 ? 'zerstört' : hh + ' %'}</b></div>`;
  } else if (L && L.ph === 'warn') {
    ek = 'w';
    extra = '<div class="zh-b"><button type="button" data-wl="weg">Abbrechen</button></div>';
  } else if (!L) {
    const SD = zuSchaden(p);
    if (SD.summe) {
      ek = ['r', SD.summe, SD.haus, SD.kaputt, SD.angeschlagen].join(':');
      extra = `<div class="zu-txt zu-schaden">Schaden: ${zhEsc(zuSchadenText(SD))}</div>` +
        `<div class="zh-b"><button type="button" data-zu="rep">Reparieren · ${zhGold(SD.summe)} Gold</button></div>`;
    }
  }
  if (!L) {
    const W = wlRuheHtml(p, Z);
    return { key: 'ruhe|' + W.key + '|' + ek, html: W.html + extra };
  }
  return {
    key: [n, cls, Math.round(k * 100), txt, ek].join('|'),
    html: `<div class="zu-kopf"><b>Überfall · Welle ${n}</b>${L === ZUL && L.ph === 'lauf' ? zstDrei(zstNoch(L)) : ''}</div>` +
      `<div class="zu-balken${cls}"><i style="width:${Math.round(k * 100)}%"></i></div><div class="zu-txt">${zhEsc(txt)}</div>` + extra
  };
}
function zuCss() {
  if (zuCss.da) return;
  zuCss.da = true;
  const st = document.createElement('style');
  st.textContent = '#zhHud .zu-box{margin-top:7px;padding-top:6px;border-top:1px solid rgba(214,200,140,.3)}' +
    '#zhHud .zu-kopf{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#ffd9a0}' +
    '#zhHud .zu-balken{height:8px;border-radius:5px;background:rgba(0,0,0,.4);border:1px solid rgba(214,200,140,.35);overflow:hidden;margin:3px 0 2px}' +
    '#zhHud .zu-balken i{display:block;height:100%;background:linear-gradient(90deg,#c0392b,#e8833a);transition:width .25s linear}' +
    '#zhHud .zu-balken.zu-warn i{background:linear-gradient(90deg,#ff5a3a,#ffb03a);animation:zuPuls 0.9s ease-in-out infinite}' +
    '#zhHud .zu-balken.zu-lauf i{background:linear-gradient(90deg,#8a2a2a,#d84a3a)}' +
    '#zhHud .zu-txt{font-size:11.5px;opacity:.9}#zhHud .zu-klein{font-size:11px;opacity:.85}' +
    '#zhHud .zu-haus{display:flex;align-items:center;gap:6px;font-size:11.5px;margin-top:4px}#zhHud .zu-haus .zu-balken{flex:1;margin:0}' +
    '#zhHud .zu-balken.zu-hp i{background:linear-gradient(90deg,#3f8a3a,#8fd04a)}#zhHud .zu-balken.zu-hp.zu-tief i{background:linear-gradient(90deg,#a02a2a,#e0703a)}' +
    '#zhHud .zu-schaden{color:#ffc9a0;margin-top:4px}' +
    // seit 16.54: Fähigkeiten des gewählten Turms, zwei Karten je Zeile (die Karten selbst: zuhause-glanz.js)
    ':is(#zhHud,#zbkDock,#zaKarte) .zt-fks{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px;max-width:340px}' +
    '@keyframes zuPuls{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}' +
    '.zh-seite .zu-balken{height:10px;border-radius:5px;background:rgba(0,0,0,.35);overflow:hidden;margin:6px 0 2px}' +
    '.zh-seite .zu-balken i{display:block;height:100%;background:linear-gradient(90deg,#c0392b,#e8833a)}';
  document.head.appendChild(st);
}
// Anzeige daheim: unter der normalen Anzeige die nächste Welle (nicht beim Bauen; zu Besuch nur, solange dort eine läuft)
if (typeof zhHud === 'function') {
  const _zuHud = zhHud;
  // eslint-disable-next-line no-global-assign
  zhHud = function () {
    _zuHud();
    const el = zh.el;
    const p = game.player;
    if (!el || el.hidden || !p) return;
    let box = el.querySelector('.zu-box');
    const gast = zhBesuchHier(p, zhSlotAt(p.x, p.y)) ? zuGastUeb() : null;
    if (ZBK.an || (!gast && !zuIstMein(p, zhSlotOf(p.name))) || p.level < ZH.minLevel) {
      if (box) box.remove();
      return;
    }
    zuCss();
    wlCss();
    if (!box) {
      box = document.createElement('div');
      box.className = 'zu-box';
      el.appendChild(box);
      box.dataset.key = '';
    }
    const L = zuLeisteHtml(p, gast || ZUL);
    if (box.dataset.key !== L.key) {
      box.dataset.key = L.key;
      box.innerHTML = L.html;
    }
    // während eines Überfalls kein „Bauen“
    const bau = el.querySelector('[data-zh="bauen"]');
    if (bau) bau.hidden = !!ZUL;
  };
}
// Reiter „Zuhause“: Karte „Überfälle“ (Welle, Mauern, Türme, Schaden)
if (typeof CHAR_TABS_EXTRA !== 'undefined') {
  const tab = CHAR_TABS_EXTRA.find((t) => t.id === 'zuhause');
  if (tab && typeof tab.html === 'function') {
    const _zuSeite = tab.html;
    tab.html = function (p) {
      const html = _zuSeite(p);
      try {
        zuCss();
        const Z = zhState(p);
        const L = zuLeiste(Z);
        const z = zuZaehlen(Z.mauer || []);
        const SD = zuSchaden(p);
        const zeile = (a, b) => `<p class="zh-zeile"><span>${a}</span> <b>${b}</b></p>`;
        const karte = '<section class="zh-karte"><h3>Überfälle</h3>' +
          '<p>Plünderer haben es auf Mainbase und Garten abgesehen. Du entscheidest, wann sie kommen: daheim auf „Welle“ tippen, eine aussuchen ' +
          'und starten. Mit jeder abgewehrten Welle kommen mehr. Mauern, Tore und Türme baust du mit „Bauen“; verbessern: antippen. ' +
          'Was die Plünderer einschlagen, bleibt kaputt, bis du es reparierst – auch die Mainbase.</p>' +
          zeile('Nächste Welle', Z.hs ? `${Z.welle || 1} · ${wlZahl(Z.welle || 1)} Plünderer · ${wlPlan(Z.welle || 1).name}` : 'erst, wenn deine Mainbase steht') +
          zeile('Von selbst', !Z.wauto ? 'Aus' : L.voll ? 'bereit, sobald du daheim bist' : L.at ? `um ${zuUhr(L.at)} Uhr (in ${zuDauerText(L.at - Date.now())})` : `alle ${wlAutoText(Z.wauto)}`) +
          zeile('Überfälle abgewehrt', Z.siege || 0) +
          zeile('Sterne', `${zstSumme(Z)} von ${3 * ((Z.welle || 1) - 1)}`) +
          zeile('Mauern', `${zuStufe(Z.ms || 1).name} · ${z.mauer} Stück, ${z.tore} Tore`) +
          zeile('Türme', zuTurmZahl(Z, false) ? zhEsc(Z.turm.filter((e) => !zuIstWasser(e[2])).map((e) => zuTDef(e[2]).name).join(', ')) : 'noch keine (Bauen → Verteidigung)') +
          zeile('Wasserspender', zuTurmZahl(Z, true) ? zhEsc(Z.turm.filter((e) => zuIstWasser(e[2])).map((e) => zuTDef(e[2]).name).join(', ')) : 'noch keiner (Bauen → Ressourcen)') +
          zeile('Mainbase', !Z.hs ? 'steht noch nicht' : Number.isInteger(Z.hausHp) ? (Z.hausHp <= 0 ? 'zerstört – reparieren!' : `${Z.hausHp} %`) : '100 %') +
          (SD.summe ? zeile('Schaden', `${zhEsc(zuSchadenText(SD))} · Reparieren ${zhGold(SD.summe)} Gold`) : '') + '</section>';
        const i = html.indexOf('<section class="zh-karte">', 30);
        return i > 0 ? html.slice(0, i) + karte + html.slice(i) : html.replace(/<\/div>$/, karte + '</div>');
      } catch (err) {
        return html;
      }
    };
  }
}
