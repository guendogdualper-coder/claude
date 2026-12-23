'use strict';
// Zuhause Teil 7 (16.51, docs/zuhause.md): Mauern und Tore im Bauen-Modus, Überfälle in Wellen.
// - Mauern zieht man im Bauen-Modus mit dem Werkzeug „Mauer“ über freie Kacheln (Gold je Stück). „Tor“ macht aus einem
//   Mauerstück ein Tor: die eigene Figur und Gäste gehen hindurch, Plünderer nicht. „Abreißen“ gibt die Hälfte zurück.
//   Alle Stücke haben die Stufe der Mauer: Holzpalisade, Steinmauer, Festungsmauer, Bollwerk, Zitadellenmauer (je
//   fester, desto teurer; die letzten beiden seit 16.52).
// - Überfall-Leiste: füllt sich mit der Zeit (vor Welle 1 in 30 Minuten, vor Welle 2 in einer Stunde, danach in zwei
//   Stunden), die Uhrzeit steht dabei. Ist sie voll und man ist im eigenen Tal, kommt nach 12 Sekunden die Welle.
// - Welle n: Plünderer (erst Banditen, später Orks) aus mehreren Richtungen, je Welle mehr und stärker, ab Welle 3 mit
//   Elite, jede fünfte mit einem Anführer. Sie ziehen zu den bepflanzten Beeten und zertrampeln, was sie erreichen.
//   Mauern und Tore halten sie auf, bis sie sie eingeschlagen haben. Wer alle besiegt, bekommt Gold und Erfahrung, und
//   die nächste Welle wird stärker. (Bis 16.51 standen danach alle Mauern wieder – seit 16.52 bleibt der Schaden.)
// - Mehrspieler: die Plünderer führt, wer die Monster führt (allein man selbst, im Kanal der Host bzw. der
//   Welt-Wächter). Mitspieler bitten den Host ('zur' mit Mauern und Beeten), der Host meldet den Stand ('zus'),
//   eingeschlagene Mauern ('zuw'), zertrampelte Beete ('zut'), das Ende ('zue') oder eine Absage ('zua').
// Teil 8 (16.52): Wachtürme (Werkzeug „Turm“: tippen baut, antippen wählt zum Verbessern, ziehen versetzt; fünf Stufen)
// schießen Pfeile über die Mauern auf Plünderer in Reichweite. Größere Wellen in drei Gruppen; die Plünderer greifen auch
// das Haus (Leben 100 % … 0 %) und die Türme an. Der Schaden bleibt: eingeschlagene Stücke liegen als Schutt da, bis man
// sie repariert („Reparieren“ im Tal und im Bauen-Modus, kostet Gold). Ein zerstörtes Haus kostet die Welle nicht, aber
// bis zur Reparatur gibt es kein Ausruhen im Bett. Neue Meldungen: 'zuh' (Haus zerstört), 'zuf' (Schüsse der Türme, nur
// zum Ansehen); 'zus' trägt den Schaden (h, hh), 'zue' den ganzen Stand (wm, hh).
// Teil 9 (16.53): Turmarten – neben dem Pfeilturm der Frostturm (Eis bremst die Plünderer) und der Feuerturm (Feuerkugeln
// treffen alle um das Ziel), je fünf Stufen; dazu der Wasserspender (Werkzeug „Wasser“), der die Beete in seiner Nähe gießt
// (zuhause-garten.js). Drei Mauerstufen mehr bis Metall: Eisenmauer, Stahlmauer, Seelensteinmauer – sie brauchen auch
// abgewehrte Überfälle. Geschosse von Frost- und Feuerturm fliegen im Bogen von der Turmspitze (zuFx3, zuSchuss2).
// Keine Bodenringe, Runen oder Sterne als Effekt – nur Partikel.

const ZU = {
  stufen: [
    { name: 'Holzpalisade', preis: 40, hp: 12, ws: 1, auf: 0, farbe: '#a07850' },
    { name: 'Steinmauer', preis: 90, hp: 24, ws: 2, auf: 6000, farbe: '#b0aa9e' },
    { name: 'Festungsmauer', preis: 160, hp: 40, ws: 4, auf: 25000, farbe: '#7d8590' },
    { name: 'Bollwerk', preis: 240, hp: 60, ws: 5, auf: 60000, farbe: '#5c636e' },
    { name: 'Zitadellenmauer', preis: 330, hp: 85, ws: 6, auf: 120000, farbe: '#d6cdb6' }
  ],
  tor: { preis: 400, hp: 1.5 },
  // seit 16.52: Wachtürme – preis: Bau bzw. Ausbau auf diese Stufe, dmg: Anteil am Leben eines Plünderers je Pfeil,
  // reich: Reichweite (Kacheln), cd: Sekunden je Schuss, ws: ab Wohnstufe; max: so viele Türme je Wohnstufe 1–6
  turm: {
    stufen: [
      { name: 'Holzturm', preis: 1500, hp: 30, ws: 1, dmg: 0.1, reich: 6, cd: 1.2 },
      { name: 'Steinturm', preis: 4000, hp: 50, ws: 2, dmg: 0.14, reich: 6.5, cd: 1.1 },
      { name: 'Wehrturm', preis: 10000, hp: 75, ws: 3, dmg: 0.19, reich: 7, cd: 1.0 },
      { name: 'Bollwerkturm', preis: 24000, hp: 105, ws: 4, dmg: 0.25, reich: 7.5, cd: 0.9 },
      { name: 'Zitadellenturm', preis: 50000, hp: 140, ws: 5, dmg: 0.32, reich: 8, cd: 0.8 }
    ],
    max: [2, 3, 4, 5, 6, 8]
  },
  // seit 16.52: das Haus hält hp + proWs × Wohnstufe Treffer aus
  haus: { hp: 120, proWs: 40 },
  // Reparatur: Mauerstück und Tor ein Teil ihres Preises, Turm je Stufe, Haus je fehlendem Prozent
  // (höher von [0] und Stufe × [1], dazu [2] je Wohnstufe: Stufe 10 etwa 400 Gold für ein zerstörtes Haus, Stufe 80 etwa 2.800)
  rep: { mauer: 0.3, tor: 0.25, turm: 350, haus: [2, 0.2, 2] },
  max: 160, maxTore: 6, rueck: 0.5,
  leiste: [30, 60, 120],    // Minuten, bis die Leiste voll ist: vor Welle 1, vor Welle 2, danach
  warn: 12,                 // Sekunden Vorwarnung, wenn die Leiste voll ist und man im Tal steht
  dauer: 240,               // so lange (s) dauert ein Überfall höchstens
  zweite: 15,               // jede weitere Gruppe kommt so viel später (s)
  seek: 8,                  // Plünderer jagen Spieler in dieser Nähe (Kacheln)
  trampel: 2.2,             // so lange (s) an einem Beet, dann ist es zertrampelt
  hit: { mob: 1, elite: 2, leader: 4 },
  weg: 8,                   // so lange (s) darf man während des Überfalls aus dem Tal sein
  warte: 10,                // so lange (s) wartet man als Mitspieler auf die Antwort des Hosts
  lebend: 22                // höchstens so viele Plünderer zugleich im Tal (seit 16.52, vorher 14)
};
// seit 16.53: drei Mauerstufen mehr (sieg: so viele abgewehrte Überfälle braucht der Ausbau), mehr Türme je Wohnstufe,
// Wasserspender je Wohnstufe und die Turmarten. Im Spielstand steht die Art in der Stufe: Art × 10 + Stufe (Pfeil 1–5 wie
// bisher, Frost 11–15, Feuer 21–25, Wasser 31–33) – so bleiben alte Spielstände und Meldungen gültig.
ZU.stufen.push(
  { name: 'Eisenmauer', preis: 420, hp: 115, ws: 6, sieg: 8, auf: 180000, farbe: '#4a4f57' },
  { name: 'Stahlmauer', preis: 520, hp: 150, ws: 6, sieg: 15, auf: 320000, farbe: '#9aa6b6' },
  { name: 'Seelensteinmauer', preis: 650, hp: 200, ws: 6, sieg: 25, auf: 500000, farbe: '#4a3a62' }
);
ZU.turm.max = [2, 3, 4, 6, 8, 10];
ZU.wasserMax = [1, 2, 2, 3, 3, 4];
// slow: so viel langsamer (Anteil), slowDur: so lange (s); flaeche: Radius der Feuerkugel (Kacheln); giess: Reichweite des
// Wasserspenders (Kacheln)
ZU.arten = [
  { id: 'pfeil', name: 'Pfeilturm', kurz: 'Pfeil', text: 'schießt Pfeile über die Mauern', stufen: ZU.turm.stufen },
  { id: 'frost', name: 'Frostturm', kurz: 'Frost', text: 'Eis bremst die Plünderer', stufen: [
    { name: 'Reifturm', preis: 3000, hp: 28, ws: 2, dmg: 0.04, reich: 5, cd: 1.6, slow: 0.35, slowDur: 2 },
    { name: 'Frostturm', preis: 7000, hp: 45, ws: 2, dmg: 0.05, reich: 5.5, cd: 1.45, slow: 0.42, slowDur: 2.2 },
    { name: 'Eisturm', preis: 16000, hp: 68, ws: 3, dmg: 0.07, reich: 6, cd: 1.3, slow: 0.5, slowDur: 2.5 },
    { name: 'Gletscherturm', preis: 34000, hp: 95, ws: 4, dmg: 0.09, reich: 6.5, cd: 1.15, slow: 0.56, slowDur: 2.8 },
    { name: 'Frostzitadelle', preis: 70000, hp: 125, ws: 5, dmg: 0.12, reich: 7, cd: 1.0, slow: 0.62, slowDur: 3 }
  ] },
  { id: 'feuer', name: 'Feuerturm', kurz: 'Feuer', text: 'Feuerkugeln treffen alle um das Ziel', stufen: [
    { name: 'Glutturm', preis: 4000, hp: 32, ws: 3, dmg: 0.08, reich: 5.5, cd: 2.2, flaeche: 1.2 },
    { name: 'Feuerturm', preis: 9000, hp: 50, ws: 3, dmg: 0.11, reich: 6, cd: 2.0, flaeche: 1.35 },
    { name: 'Flammenturm', preis: 20000, hp: 75, ws: 4, dmg: 0.14, reich: 6.5, cd: 1.85, flaeche: 1.5 },
    { name: 'Glutbastion', preis: 42000, hp: 105, ws: 5, dmg: 0.18, reich: 7, cd: 1.7, flaeche: 1.65 },
    { name: 'Feuerzitadelle', preis: 85000, hp: 140, ws: 6, dmg: 0.22, reich: 7.5, cd: 1.55, flaeche: 1.8 }
  ] },
  { id: 'wasser', name: 'Wasserspender', kurz: 'Wasser', text: 'gießt die Beete in seiner Nähe', stufen: [
    { name: 'Regentonne', preis: 2000, hp: 20, ws: 1, giess: 3.5 },
    { name: 'Wasserspender', preis: 8000, hp: 35, ws: 2, giess: 5 },
    { name: 'Sprühbrunnen', preis: 25000, hp: 55, ws: 4, giess: 7 }
  ] }
];
const zuTAi = (c) => (ZU.arten[Math.floor((c | 0) / 10)] ? Math.floor((c | 0) / 10) : 0);
const zuTArt = (c) => ZU.arten[zuTAi(c)];
const zuTSt = (c) => Math.max(1, Math.min(zuTArt(c).stufen.length, (c | 0) % 10 || 1));
const zuTDef = (c) => zuTArt(c).stufen[zuTSt(c) - 1];
const zuTCode = (ai, st) => ai * 10 + st;
const zuIstWasser = (c) => zuTAi(c) === 3;
const zuTGueltig = (c) => Number.isInteger(c) && !!ZU.arten[Math.floor(c / 10)] && c % 10 >= 1 && c % 10 <= ZU.arten[Math.floor(c / 10)].stufen.length;
// Welche Beete gießen die Wasserspender (seit 16.53)? Ganze Spender (nicht zerstört), Abstand Spendermitte–Beetmitte in
// Kacheln höchstens „giess“. Lage der Beete wie im Tal gezeigt, sonst wie gespeichert (auch unterwegs, zhGartenTick)
function zuGiessBeete(s, Z) {
  const out = new Set();
  if (!ZH.beete || !Array.isArray(Z.turm) || !Array.isArray(Z.beet)) return out;
  const sp = [];
  for (const e of Z.turm) {
    if (!zuIstWasser(e[2]) || e[3] === 0) continue;
    const T = zuTDef(e[2]);
    if (T && T.giess) sp.push([e[0] + 0.5, e[1] + 0.5, T.giess]);
  }
  if (!sp.length) return out;
  const w = game.world;
  const L = (w && w.zhLage && w.zhLage[s]) || Z.lage || {};
  for (let i = 0; i < ZH.beete.n; i++) {
    if (!zhBeetDa(i, Z.plus)) continue;
    const o = L['b' + i] || zhLageStd('b' + i);
    const bx = o[0] + ZH.beete.breit / 2;
    const by = o[1] + 0.5;
    if (sp.some(([x, y, r]) => hyp(bx - x, by - y) <= r)) out.add(i);
  }
  return out;
}
// Plünderer: Arten nach Welle, Elite und Anführer (nur, was es gibt und kein Boss ist)
// (je Eintrag einmal gezogen; Nahkämpfer stehen öfter darin als Schützen)
const ZU_ARTEN = [
  { ab: 1, ids: ['bandit', 'bandit', 'bandit', 'banditschuetze'] },
  { ab: 3, ids: ['ork', 'ork', 'armbrustschuetze'] },
  { ab: 6, ids: ['orkberserker', 'orkberserker', 'orkschamane'] },
  { ab: 10, ids: ['orkelite', 'trollkrieger', 'trollkrieger'] }
];
const ZU_ELITE = ['orkelite', 'orkberserker', 'kellerwache', 'ork'];
const ZU_ANFUEHRER = ['orkhauptmann', 'kriegsherr', 'banditenfuerst', 'oger', 'orkelite'];
const zuArt = (id) => typeof MONSTER_TYPES !== 'undefined' && MONSTER_TYPES[id] && !MONSTER_TYPES[id].boss ? id : null;

// --- Stand -------------------------------------------------------------------------------------------------------------
// Z.mauer: [[ox, oy, t, h]] (Kachel ab der Mitte des Tals, t: 0 Mauer, 1 Tor; h seit 16.52: Schaden in Prozent, der
// bleibt – 0 eingeschlagen, ohne h ist das Stück heil) · Z.ms: Stufe 1–8 (seit 16.53) · Z.welle: nächste Welle
// Z.ueb: seit wann sich die Leiste füllt (ms) · Z.siege: abgewehrte Überfälle · Z.uebMeld: Leiste schon gemeldet
// seit 16.52: Z.turm [[ox, oy, Stufe, h]] · Z.hausHp: Leben des Hauses in Prozent (fehlt: 100)
const zuH = (h) => (Number.isInteger(h) && h >= 0 && h < 100 ? h : null);
const zuMitH = (e, h) => (zuH(h) === null ? e : e.concat([h]));
function zuMauerPruefen(m) {
  if (!Array.isArray(m)) return [];
  const out = [];
  const seen = new Set();
  let tore = 0;
  for (const e of m) {
    if (!Array.isArray(e) || out.length >= ZU.max + ZU.maxTore) break;
    const [x, y, t] = e;
    if (!Number.isInteger(x) || !Number.isInteger(y) || Math.abs(x) > ZH.hw + 1 || Math.abs(y) > ZH.hh + 1) continue;
    const k = x + ',' + y;
    if (seen.has(k)) continue;
    const tor = t === 1 && tore < ZU.maxTore;
    if (tor) tore++;
    seen.add(k);
    out.push(zuMitH([x, y, tor ? 1 : 0], e[3]));
  }
  return out;
}
// Türme: je eine Kachel, nicht auf einem Mauerstück, höchstens so viele wie bei der höchsten Wohnstufe
function zuTurmPruefen(m, mauer) {
  if (!Array.isArray(m)) return [];
  const out = [];
  const seen = new Set((mauer || []).map(([x, y]) => x + ',' + y));
  // seit 16.53: Türme und Wasserspender je für sich gezählt, die Art steckt in der Stufe (zuTCode)
  const maxT = ZU.turm.max[ZU.turm.max.length - 1];
  const maxW = ZU.wasserMax[ZU.wasserMax.length - 1];
  let nT = 0;
  let nW = 0;
  for (const e of m) {
    if (!Array.isArray(e) || out.length >= maxT + maxW) break;
    const [x, y, st] = e;
    if (!Number.isInteger(x) || !Number.isInteger(y) || Math.abs(x) > ZH.hw + 1 || Math.abs(y) > ZH.hh + 1) continue;
    const k = x + ',' + y;
    if (seen.has(k)) continue;
    const c = zuTGueltig(st) ? st : Number.isInteger(st) ? zuTCode(zuTAi(st), zuTSt(st)) : 1;
    const w = zuIstWasser(c);
    if (w ? nW >= maxW : nT >= maxT) continue;
    if (w) nW++;
    else nT++;
    seen.add(k);
    out.push(zuMitH([x, y, c], e[3]));
  }
  return out;
}
function zuPruefen(Z) {
  Z.mauer = zuMauerPruefen(Z.mauer);
  Z.turm = zuTurmPruefen(Z.turm, Z.mauer);
  if (zuH(Z.hausHp) === null) delete Z.hausHp;
  Z.ms = Number.isInteger(Z.ms) && Z.ms >= 1 ? Math.min(Z.ms, ZU.stufen.length) : 1;
  Z.welle = Number.isInteger(Z.welle) && Z.welle >= 1 ? Math.min(Z.welle, 999) : 1;
  Z.siege = Number.isInteger(Z.siege) && Z.siege >= 0 ? Math.min(Z.siege, 1e6) : 0;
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
// Minuten bis zur vollen Leiste vor Welle n
const zuLeisteMin = (n) => ZU.leiste[Math.min(ZU.leiste.length, Math.max(1, n)) - 1];
function zuLeiste(Z, now = Date.now()) {
  if (!Number.isFinite(Z.ueb)) return { k: 0, voll: false, at: 0 };
  const dauer = zuLeisteMin(Z.welle) * 60e3;
  const at = Z.ueb + dauer;
  return { k: Math.max(0, Math.min(1, (now - Z.ueb) / dauer)), voll: now >= at, at };
}
const zuUhr = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

// --- Mauern im Tal aufstellen --------------------------------------------------------------------------------------------
// Tore sind feste Kacheln (PILLAR) wie Mauern – Monster suchen sich keinen Weg hindurch und rutschen auch nicht
// durch. Spieler (canStand ohne isMonster) gehen hindurch. Je Tal eine Menge (l: eigenes Bild, d: Überfall beim Host).
const ZU_TORE = new Map();
const zuTorKachel = (i) => {
  for (const set of ZU_TORE.values()) if (set.has(i)) return true;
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
      if (tileBlocked(tx, ty) && !zuTorKachel(ty * MAP_W + tx)) return false;
    }
    return true;
  };
}
// Woher kommen die Mauern dieses Tals? Eigenes Tal: eigener Stand; zu Besuch: was der Gastgeber geschickt hat
// (seit 16.52 auch Türme, das Leben des Hauses hh und während des Überfalls der Stand der Stücke hp)
function zuQuelle(s) {
  const p = game.player;
  const B = p && typeof zhBesuchHier === 'function' ? zhBesuchHier(p, s) : null;
  if (B) {
    const d = B.dat || {};
    return { m: d.mauer || [], st: d.ms || 1, turm: d.turm || [], hh: Number.isInteger(d.hh) ? d.hh : 100, kaputt: null, hp: null };
  }
  if (p && zhSlotOf(p.name) === s) {
    const Z = zhState(p);
    const L = ZUL && ZUL.s === s ? ZUL : null;
    const hh = L && L.ph === 'lauf' && Number.isFinite(L.hh) ? L.hh : Number.isInteger(Z.hausHp) ? Z.hausHp : 100;
    return { m: Z.mauer || [], st: Z.ms || 1, turm: Z.turm || [], hh, kaputt: L ? L.kaputt : null, hp: L ? L.hp : null };
  }
  return { m: [], st: 1, turm: [], hh: 100, kaputt: null, hp: null };
}
const zuKey3 = (x, y) => {
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  return Math.floor(x / TILE / C) + ':' + Math.floor(y / TILE / C);
};
// Kacheln, auf denen Mauer oder Tor stehen (auch eingeschlagene), je Tal: für zhKachelFrei und die Bodendeko
function zuBelegt(s) {
  const w = game.world;
  return (w && w.zuSet && w.zuSet[s]) || null;
}
function zuAnwenden(s) {
  const w = game.world;
  if (!w || !w.props) return;
  const Q = zuQuelle(s);
  // Zustand je Stück (seit 16.52): 'x' eingeschlagen, 'd' beschädigt (unter der Hälfte), '' heil – nur das kommt ins Bild,
  // so wird nicht bei jedem Treffer neu gebacken; der Schaden bleibt auch nach dem Überfall, bis repariert ist
  const zust = (k, h) => {
    if ((Q.kaputt && Q.kaputt.has(k)) || h === 0) return 'x';
    const v = Q.hp && Q.hp.has(k) ? Q.hp.get(k) : h == null ? 100 : h;
    return v <= 0 ? 'x' : v < 50 ? 'd' : '';
  };
  const teile = Q.m.map(([x, y, t, h]) => [x, y, t, zust(x + ',' + y, h)]);
  const tuerme = Q.turm.map(([x, y, st, h]) => [x, y, st, zust(x + ',' + y, h)]);
  const hs = Q.hh <= 0 ? 3 : Q.hh < 35 ? 2 : Q.hh < 70 ? 1 : 0;
  const sig = JSON.stringify(teile) + '|' + Q.st + '|' + JSON.stringify(tuerme) + '|' + hs;
  if (!w.zuSig) { w.zuSig = []; w.zuProps = []; w.zuBlk = []; w.zuSet = []; w.zuSetSig = []; }
  if (w.zuSig[s] === sig) return;
  w.zuSig[s] = sig;
  const alt = w.zuProps[s] || [];
  if (alt.length) {
    const weg = new Set(alt);
    w.props = w.props.filter((pr) => !weg.has(pr));
  }
  for (const i of w.zuBlk[s] || []) if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
  const R = zhRect(s);
  const da = new Map(teile.map(([x, y, t]) => [x + ',' + y, t]));
  // belegte Kacheln: Mauern, Tore und Türme (Mauern laufen auch an Türme heran, nicht an Wasserspender)
  const nb = new Set([...da.keys(), ...tuerme.map(([x, y]) => x + ',' + y)]);
  const nbM = new Set([...da.keys(), ...tuerme.filter((e) => !zuIstWasser(e[2])).map(([x, y]) => x + ',' + y)]);
  const props = [];
  const blk = [];
  const tore = new Set();
  for (const [ox, oy, t, z] of teile) {
    const tx = R.cx + ox;
    const ty = R.cy + oy;
    const i = ty * MAP_W + tx;
    const kap = z === 'x';
    const n = (dx, dy) => nbM.has(ox + dx + ',' + (oy + dy));
    const mask = (n(1, 0) ? 1 : 0) | (n(0, 1) ? 2 : 0) | (n(-1, 0) ? 4 : 0) | (n(0, -1) ? 8 : 0);
    const roof = t ? 't' + Q.st + ((mask & 5) || !(mask & 10) ? 'h' : 'v') + z : 'm' + Q.st + '-' + mask + z;
    props.push({ type: t ? 'zhtor' : 'zhmauer', roof, x: (tx + 0.5) * TILE, y: (ty + 0.75) * TILE, zuS: s });
    if (kap || w.obj[i] !== OBJ.NONE) continue;
    w.obj[i] = OBJ.PILLAR;
    blk.push(i);
    if (t) tore.add(i);
  }
  // Türme (seit 16.52): je eine Kachel, eingeschlagen liegt Schutt da
  for (const [ox, oy, st, z] of tuerme) {
    const tx = R.cx + ox;
    const ty = R.cy + oy;
    const i = ty * MAP_W + tx;
    props.push({ type: 'zhturm', roof: 'w' + st + z, x: (tx + 0.5) * TILE, y: (ty + 0.75) * TILE, zuS: s });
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
  for (const pr of props) w.props.push(pr);
  w.zuProps[s] = props;
  w.zuBlk[s] = blk;
  w.zuSet[s] = nb;
  if (tore.size) ZU_TORE.set('l' + s, tore);
  else ZU_TORE.delete('l' + s);
  // neu gebacken werden nur die Blöcke, in denen sich ein Stück geändert hat (sonst bei jedem Treffer das ganze Tal)
  const keys = new Set();
  const art = (pr) => pr.type + ':' + pr.x + ':' + pr.y;
  const vorher = new Map(alt.map((pr) => [art(pr), pr.roof]));
  const nachher = new Map(props.map((pr) => [art(pr), pr.roof]));
  for (const pr of alt) if (nachher.get(art(pr)) !== pr.roof) keys.add(zuKey3(pr.x, pr.y));
  for (const pr of props) if (vorher.get(art(pr)) !== pr.roof) keys.add(zuKey3(pr.x, pr.y));
  // Bodendeko und die Sperren der Stücke neu, wenn sich die belegten Kacheln geändert haben (zhDekoAnwenden läuft dann
  // ganz durch, zhDecoFrei nimmt die Mauern dazu)
  const setSig = [...nb].join(';');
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
if (typeof zhDekoAnwenden === 'function') {
  const _zuDeko = zhDekoAnwenden;
  // eslint-disable-next-line no-global-assign
  zhDekoAnwenden = function (s, dk, gs, lage, plus) {
    try { zuAnwenden(s); } catch (err) { console.warn('Mauern:', err); }
    return _zuDeko.apply(this, arguments);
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
// unter Mauern keine Blumen
if (typeof zhDecoFrei === 'function') {
  const _zuDecoFrei = zhDecoFrei;
  // eslint-disable-next-line no-global-assign
  zhDecoFrei = function (s, tiles, keys) {
    const B = zuBelegt(s);
    if (B && B.size) {
      const R = zhRect(s);
      const alle = new Set(tiles);
      for (const k of B) {
        const [x, y] = k.split(',').map(Number);
        alle.add((R.cy + y) * MAP_W + R.cx + x);
      }
      tiles = [...alle];
    }
    return _zuDecoFrei(s, tiles, keys);
  };
}
// Darf hier eine Mauer stehen? Wiese, Sand und Wege im Tal; nicht im Haus, auf dem Platz vor der Tür, im Wasser, in der
// Nische mit dem Ausgang, auf festen Stücken (Laternen, Bank …) oder unter Beeten und Schmuck
function zuKachelOk(s, ox, oy) {
  const R = zhRect(s);
  const x = R.cx + ox;
  const y = R.cy + oy;
  if (!zhInPlot(s, x, y) || oy >= ZH.hh - 1 || Math.abs(ox) > ZH.hw || oy < -ZH.hh) return false;
  if (ox >= -2 && ox <= 1 && oy >= -9 && oy <= -8) return false;
  // vorgemerkte Plätze (Kochstelle, Laternen, Fass …): Mauern nur, wo dort nichts steht – sonst blieben Lücken im Ring
  if (typeof ZH_BAU_RES !== 'undefined' && ZH_BAU_RES.has(ox + ',' + oy) && !zuResFrei(s, ox, oy)) return false;
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (H && x >= H.x && x < H.x + H.w && y >= H.y && y <= H.y + H.h) return false;
  const w = game.world;
  const i = y * MAP_W + x;
  if (w.ground[i] === GROUND.WATER) return false;
  return w.obj[i] === OBJ.NONE;
}

function zuResFrei(s, ox, oy) {
  const w = game.world;
  const R = zhRect(s);
  const cx = R.cx + ox + 0.5;
  const cy = R.cy + oy + 0.5;
  for (const pr of w.props) {
    if (pr.zuS !== undefined || pr.type === 'zhbeet' || pr.type === 'planter' || pr.type === 'zhdeko') continue;
    if (Math.abs(pr.x / TILE - cx) < 0.95 && Math.abs(pr.y / TILE - 0.25 - cy) < 0.95) return false;
  }
  for (const n of w.npcs || []) if (Math.abs(n.x / TILE - cx) < 0.95 && Math.abs(n.y / TILE - cy) < 0.95) return false;
  return true;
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
  };
}

// --- Aussehen: 3D --------------------------------------------------------------------------------------------------------
// Bits: 1 Ost (+x), 2 Süd (+z), 4 West, 8 Nord; jedes Stück zeichnet den Pfosten in der Mitte und je Nachbar einen halben
// Arm bis zur Kachelkante – so laufen die Mauern ohne Lücke ineinander
const ZU_RICHT = [[1, 1, 0], [2, 0, 1], [4, -1, 0], [8, 0, -1]];
let ZU_ROT90 = null;
const zuDreh = (M) => {
  if (!ZU_ROT90) ZU_ROT90 = new THREE.Matrix4().makeRotationY(Math.PI / 2);
  return new THREE.Matrix4().multiplyMatrices(M, ZU_ROT90);
};
// Teile eines Dachs: roof 'm<Stufe>-<Maske>[d|x]', 't<Stufe><h|v>[d|x]' bzw. (Turm, seit 16.52) 'w<Stufe>[d|x]'
// (d beschädigt, x eingeschlagen)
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
  if (r[0] === 't') return { tor: true, st, quer: r[2] !== 'v', kap, dmg, mask: 0 };
  return { tor: false, st, mask: parseInt(r.slice(3), 10) || 0, kap, dmg };
}
// Farben der Steinstufen (2 Stein, 3 Festung, 4 Bollwerk, 5 Zitadelle): s Seite, h hell, d dunkel, f Fugen
const ZU_STEIN = {
  2: { s: '#a39d90', h: '#c3bdb0', d: '#7f796d', f: '#8c867a' },
  3: { s: '#6f7682', h: '#8d949f', d: '#4d535c', f: '#596069' },
  4: { s: '#555c67', h: '#737b87', d: '#363b43', f: '#434952' },
  5: { s: '#cbc2ab', h: '#e6dfcb', d: '#a39a83', f: '#ada48d' },
  // seit 16.53: Eisen (dunkle Platten mit Nieten), Stahl (hell, glänzend), Seelenstein (dunkelviolett, leuchtende Adern)
  6: { s: '#4a4f57', h: '#6a717b', d: '#2e3238', f: '#25282d', shine: 0.35 },
  7: { s: '#8a96a6', h: '#b8c4d2', d: '#5d6876', f: '#4e5866', shine: 0.75 },
  8: { s: '#4a3a62', h: '#6c5a8a', d: '#2c2240', f: '#241a36', shine: 0.15 }
};
const zuFarbe = (st) => ZU_STEIN[Math.max(2, Math.min(8, st))];
const ZU_STAHL = '#d0dbe8';
const ZU_SEELE = '#b98cff';
const ZU_GOLD = '#d9b45a';
const ZU_EISEN = '#34373d';
function zuPfahl3(b, M, x, z, h, k) {
  const c = ['#7b5a3a', '#86643f', '#6f5132'][k % 3];
  b.add(cyl3(0.085, 0.095, h, 7), c, { parent: M, p: [x, h / 2, z], shade: 0.3 });
  b.add(horn3(0.15, 0.086, 7), '#a8875e', { parent: M, p: [x, h, z] });
  b.add(torus3(0.09, 0.012, Math.PI * 2, 4, 10), '#4a3420', { parent: M, p: [x, h * 0.62, z], r: [Math.PI / 2, 0, 0], mat: 'detail' });
}
function zuHolz3(b, M, mask, dmg) {
  zuPfahl3(b, M, 0, 0, 1.0, 0);
  let k = 1;
  for (const [bit, dx, dz] of ZU_RICHT) {
    if (!(mask & bit)) continue;
    for (const f of [0.19, 0.37]) zuPfahl3(b, M, dx * f, dz * f, 0.86 + (k % 3) * 0.05, k++);
    // Querbalken auf der sichtbaren Seite
    const ox = dz ? 0.1 : 0;
    const oz = dx ? 0.1 : 0;
    for (const y of [0.3, 0.66]) b.add(tinyBox(dx ? 0.52 : 0.045, 0.055, dz ? 0.52 : 0.045), '#5e4128', { parent: M, p: [dx * 0.25 + ox, y, dz * 0.25 + oz] });
  }
  if (!mask) {
    zuPfahl3(b, M, 0.2, 0.08, 0.86, 1);
    zuPfahl3(b, M, -0.18, 0.1, 0.9, 2);
  }
  // beschädigt (seit 16.52): ein Pfahl liegt umgeknickt am Fuß, Splitter daneben
  if (dmg) {
    b.add(cyl3(0.07, 0.08, 0.62, 7), '#6f5132', { parent: M, p: [0.12, 0.07, 0.22], r: [0, 0.5, Math.PI / 2], shade: 0.3 });
    for (const [x, z, r] of [[-0.2, 0.24, 0.4], [0.26, -0.05, 1.3], [0.02, 0.3, 2.2]]) b.add(tinyBox(0.13, 0.03, 0.035), '#a8875e', { parent: M, p: [x, 0.02, z], r: [0, r, 0] });
  }
}
function zuStein3(b, M, mask, st, dmg) {
  const C = zuFarbe(st);
  const H = [0, 0.74, 0.74, 0.9, 1.0, 1.08, 1.14, 1.2, 1.26][st];
  const W = [0, 0.28, 0.28, 0.34, 0.38, 0.4, 0.42, 0.44, 0.46][st];
  const glanz = C.shine || 0;
  // beschädigt (seit 16.52): beim ersten Arm ist die Krone abgebrochen (von oben gut zu sehen), lose Steine obenauf
  let bruch = !!dmg;
  for (const [bit, dx, dz] of ZU_RICHT) {
    if (!(mask & bit)) continue;
    const ab = bruch;
    bruch = false;
    const HH = ab ? H * 0.6 : H;
    const sx = dx ? 0.5 : W;
    const sz = dz ? 0.5 : W;
    const px = dx * 0.25;
    const pz = dz * 0.25;
    b.add(wbox(sx, HH, sz, 0.02), C.s, { parent: M, p: [px, HH / 2, pz], top: ab ? C.d : C.h, topK: 0.45, shade: 0.28, shine: glanz });
    b.add(wbox(dx ? 0.5 : W + 0.05, 0.12, dz ? 0.5 : W + 0.05, 0.02), C.d, { parent: M, p: [px, 0.06, pz] });
    if (ab) {
      for (const [f, s, h, r] of [[0.14, 0.17, 0.12, 0.3], [0.34, 0.13, 0.08, 1.1], [0.42, 0.1, 0.06, 2]]) {
        b.add(wbox(dx ? s : W * 0.7, h, dz ? s : W * 0.7, 0.012), f > 0.3 ? C.h : C.s, { parent: M, p: [dx * f, HH + h * 0.4, dz * f], r: [0.12, r * 0.2, 0.1], top: C.h, topK: 0.4 });
      }
    } else b.add(wbox(dx ? 0.5 : W + 0.06, 0.06, dz ? 0.5 : W + 0.06, 0.015), C.h, { parent: M, p: [px, H + 0.03, pz] });
    // Fugen (dunkle Linien) auf den Seiten
    for (const y of [H * 0.38, H * 0.7]) {
      if (y > HH - 0.03) continue;
      if (dx) for (const s of [-1, 1]) b.add(tinyBox(0.5, 0.012, 0.004), C.f, { parent: M, p: [px, y, s * (W / 2 + 0.003)], mat: 'detail' });
      else for (const s of [-1, 1]) b.add(tinyBox(0.004, 0.012, 0.5), C.f, { parent: M, p: [s * (W / 2 + 0.003), y, pz], mat: 'detail' });
    }
    for (const [f, y0, y1v] of [[0.16, 0.12, H * 0.38], [0.36, H * 0.38, H * 0.7], [0.26, H * 0.7, H]]) {
      const y1 = Math.min(y1v, HH);
      if (y1 - y0 < 0.04) continue;
      const yy = (y0 + y1) / 2;
      const hh = y1 - y0;
      if (dx) for (const s of [-1, 1]) b.add(tinyBox(0.012, hh, 0.004), C.f, { parent: M, p: [dx * f, yy, s * (W / 2 + 0.003)], mat: 'detail' });
      else for (const s of [-1, 1]) b.add(tinyBox(0.004, hh, 0.012), C.f, { parent: M, p: [s * (W / 2 + 0.003), yy, dz * f], mat: 'detail' });
    }
    if (ab) continue;
    // Festung und höher: Zinnen (Zitadelle mit goldener Kappe, Eisen und Stahl mit Metallkappe, Seelenstein mit Kristall)
    if (st >= 3) b.add(wbox(dx ? 0.15 : W + 0.02, 0.16, dz ? 0.15 : W + 0.02, 0.015), C.s, { parent: M, p: [dx * 0.33, H + 0.14, dz * 0.33], top: C.h, topK: 0.5, shine: glanz });
    if (st === 5) b.add(wbox(dx ? 0.17 : W + 0.04, 0.03, dz ? 0.17 : W + 0.04, 0.01), ZU_GOLD, { parent: M, p: [dx * 0.33, H + 0.235, dz * 0.33], shine: 0.9, mat: 'detail' });
    if (st === 6 || st === 7) b.add(wbox(dx ? 0.17 : W + 0.04, 0.035, dz ? 0.17 : W + 0.04, 0.01), st === 6 ? ZU_EISEN : ZU_STAHL, { parent: M, p: [dx * 0.33, H + 0.235, dz * 0.33], shine: 0.9, mat: 'detail' });
    if (st === 8) zuKristall3(b, M, dx * 0.33, H + 0.22, dz * 0.33, 0.16, 0.035, ZU_SEELE, true);
    // Bollwerk: Eisenband über die ganze Länge · Zitadelle: Goldleiste unter der Krone (seit 16.52) · Eisen: dunkles Band,
    // Stahl: helles Band, Seelenstein: leuchtende Ader (seit 16.53)
    if (st >= 4) {
      const c = [0, 0, 0, 0, ZU_EISEN, ZU_GOLD, '#25282d', ZU_STAHL, ZU_SEELE][st];
      const y = st === 5 ? H - 0.07 : H * 0.55;
      const hb = st === 5 ? 0.03 : st === 8 ? 0.022 : 0.05;
      const o = st === 8 ? { mat: 'glow' } : { shine: 0.8, mat: 'detail' };
      if (dx) for (const s of [-1, 1]) b.add(tinyBox(0.5, hb, 0.006), c, Object.assign({ parent: M, p: [px, y, s * (W / 2 + 0.004)] }, o));
      else for (const s of [-1, 1]) b.add(tinyBox(0.006, hb, 0.5), c, Object.assign({ parent: M, p: [s * (W / 2 + 0.004), y, pz] }, o));
    }
    // Eisen und Stahl: Nieten an den Plattenfugen · Seelenstein: zwei leuchtende Risse je Seite
    if (st === 6 || st === 7) {
      for (const f of [0.1, 0.4]) {
        for (const y of [H * 0.38 + 0.035, H * 0.7 + 0.035]) {
          if (dx) for (const s of [-1, 1]) b.add(tinyBox(0.022, 0.022, 0.01), C.h, { parent: M, p: [dx * f, y, s * (W / 2 + 0.006)], shine: 0.9, mat: 'detail' });
          else for (const s of [-1, 1]) b.add(tinyBox(0.01, 0.022, 0.022), C.h, { parent: M, p: [s * (W / 2 + 0.006), y, dz * f], shine: 0.9, mat: 'detail' });
        }
      }
    } else if (st === 8) {
      for (const [f, y, r, l] of [[0.14, H * 0.3, 0.6, 0.2], [0.36, H * 0.78, -0.5, 0.16]]) {
        if (dx) for (const s of [-1, 1]) b.add(tinyBox(0.014, l, 0.006), ZU_SEELE, { parent: M, p: [dx * f, y, s * (W / 2 + 0.005)], r: [0, 0, r], mat: 'glow' });
        else for (const s of [-1, 1]) b.add(tinyBox(0.006, l, 0.014), ZU_SEELE, { parent: M, p: [s * (W / 2 + 0.005), y, dz * f], r: [r, 0, 0], mat: 'glow' });
      }
    }
  }
  // Pfeiler in der Mitte
  const P = W + 0.08;
  b.add(wbox(P, H + 0.14, P, 0.025), C.s, { parent: M, p: [0, (H + 0.14) / 2, 0], top: C.h, topK: 0.45, shade: 0.3, shine: glanz });
  b.add(wbox(P + 0.07, 0.08, P + 0.07, 0.02), C.h, { parent: M, p: [0, H + 0.18, 0], shine: glanz });
  b.add(wbox(P + 0.05, 0.12, P + 0.05, 0.02), C.d, { parent: M, p: [0, 0.06, 0] });
  if (st >= 3) {
    b.add(horn3(0.24, P * 0.62, 4), C.d, { parent: M, p: [0, H + 0.22, 0], r: [0, Math.PI / 4, 0], shine: glanz });
    const band = [0, 0, 0, '#3a3f47', '#3a3f47', ZU_GOLD, '#25282d', ZU_STAHL, ZU_SEELE][st];
    b.add(wbox(P + 0.012, st === 8 ? 0.03 : 0.07, P + 0.012, 0.01), band, st === 8 ? { parent: M, p: [0, H * 0.55, 0], mat: 'glow' } : { parent: M, p: [0, H * 0.55, 0], shine: 0.7 });
  }
  // Bollwerk, Eisen, Stahl: Dornen an den Ecken · Zitadelle: goldene Kugel, Stahl: Stahlkugel, Seelenstein: Kristall
  if (st === 4 || st === 6 || st === 7) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.add(horn3(st >= 6 ? 0.19 : 0.15, 0.03, 5), st === 7 ? ZU_STAHL : ZU_EISEN, { parent: M, p: [sx * P * 0.46, H + 0.22, sz * P * 0.46], shine: 0.8 });
  if (st === 5 || st === 7) b.add(sphere3(0.06, 8, 6), st === 5 ? ZU_GOLD : ZU_STAHL, { parent: M, p: [0, H + 0.48, 0], shine: 1, mat: 'detail' });
  if (st === 8) zuKristall3(b, M, 0, H + 0.5, 0, 0.3, 0.06, ZU_SEELE, true);
  if (dmg) zuRiss3(b, M, C, H, P);
}
// beschädigt (seit 16.52): Risse auf der Vorderseite des Pfeilers und ein paar Brocken am Fuß
function zuRiss3(b, M, C, H, P) {
  const z = P / 2 + 0.006;
  for (const [x, y, r, l] of [[-0.05, H * 0.7, 0.7, 0.22], [0.04, H * 0.5, -0.5, 0.2], [0.08, H * 0.3, 0.9, 0.16], [-0.06, H * 0.86, -0.3, 0.12]]) {
    b.add(tinyBox(0.028, l, 0.008), '#24211e', { parent: M, p: [x, y, z], r: [0, 0, r], mat: 'detail' });
  }
  for (const [x, zz, s] of [[0.28, 0.26, 0.12], [-0.26, 0.3, 0.1], [0.1, 0.38, 0.08], [-0.05, 0.44, 0.06]]) {
    b.add(wbox(s, s * 0.8, s, 0.012), C.h, { parent: M, p: [x, s * 0.4, zz], r: [0.3, x * 4, 0.2], top: C.h, topK: 0.4 });
  }
}
function zuSchutt3(b, M, st, k) {
  const F = zuFarbe(st);
  const c = st === 1 ? ['#7b5a3a', '#6f5132', '#86643f'] : [F.s, F.f, F.h];
  if (st === 1) {
    b.add(cyl3(0.09, 0.1, 0.22, 7), c[0], { parent: M, p: [0, 0.11, 0] });
    b.add(cyl3(0.08, 0.08, 0.7, 7), c[1], { parent: M, p: [0.08, 0.09, 0.12], r: [0, 0.6, Math.PI / 2] });
    b.add(cyl3(0.08, 0.08, 0.55, 7), c[2], { parent: M, p: [-0.12, 0.08, -0.1], r: [0, -0.9, Math.PI / 2] });
    return;
  }
  const L = [[0, 0.07, 0, 0.3, 0.14, 0.22, 0.3], [0.2, 0.05, 0.14, 0.2, 0.1, 0.16, 1.1], [-0.2, 0.05, 0.12, 0.22, 0.1, 0.14, 2], [0.05, 0.16, -0.06, 0.18, 0.1, 0.14, 0.7], [-0.12, 0.04, -0.2, 0.14, 0.08, 0.12, 2.6]];
  L.forEach(([x, y, z, w, h, d, r], i) => b.add(wbox(w, h, d, 0.02), c[(i + k) % 3], { parent: M, p: [x, y, z], r: [0.1 * i, r, 0.15 * (i % 2 ? 1 : -1)], top: c[2], topK: 0.4 }));
}
function zuTor3(b, M, st, kap, dmg) {
  const holz = '#8a6240';
  const dunkel = '#5e4128';
  if (st === 1) {
    for (const sx of [-1, 1]) {
      const h = kap ? 0.3 : 1.18;
      b.add(cyl3(0.1, 0.11, h, 8), '#7b5a3a', { parent: M, p: [sx * 0.46, h / 2, 0], shade: 0.3 });
      if (!kap) b.add(horn3(0.16, 0.1, 8), '#a8875e', { parent: M, p: [sx * 0.46, h, 0] });
    }
    if (!kap) b.add(tinyBox(1.04, 0.1, 0.12), dunkel, { parent: M, p: [0, 1.02, 0] });
  } else {
    const C = zuFarbe(st);
    const H = st >= 6 ? 1.5 : st >= 4 ? 1.42 : st >= 3 ? 1.3 : 1.12;
    for (const sx of [-1, 1]) {
      const h = kap ? 0.35 : H;
      b.add(wbox(0.22, h, 0.36, 0.02), C.s, { parent: M, p: [sx * 0.47, h / 2, 0], top: C.h, topK: 0.45, shade: 0.3, shine: C.shine || 0 });
      if (!kap) b.add(wbox(0.28, 0.07, 0.42, 0.015), C.h, { parent: M, p: [sx * 0.47, h + 0.035, 0] });
    }
    if (!kap) {
      b.add(wbox(1.16, 0.16, 0.36, 0.02), C.s, { parent: M, p: [0, H - 0.1, 0], top: C.h, topK: 0.5 });
      if (st >= 3) for (const x of [-0.42, 0, 0.42]) b.add(wbox(0.16, 0.14, 0.36, 0.015), C.s, { parent: M, p: [x, H + 0.05, 0], top: C.h, topK: 0.5 });
      if (st === 4 || st === 6 || st === 7) for (const x of [-0.42, 0.42]) b.add(horn3(st >= 6 ? 0.18 : 0.14, 0.03, 5), st === 7 ? ZU_STAHL : ZU_EISEN, { parent: M, p: [x, H + 0.12, 0], shine: 0.8 });
      if (st === 5) for (const x of [-0.42, 0, 0.42]) b.add(wbox(0.18, 0.03, 0.38, 0.01), ZU_GOLD, { parent: M, p: [x, H + 0.135, 0], shine: 0.9, mat: 'detail' });
      if (st === 8) for (const x of [-0.42, 0, 0.42]) zuKristall3(b, M, x, H + 0.13, 0, x ? 0.14 : 0.22, 0.035, ZU_SEELE, true);
    }
  }
  if (kap) {
    // eingeschlagen: die Bretter liegen am Boden
    for (let k = 0; k < 4; k++) b.add(tinyBox(0.13, 0.05, 0.62 - k * 0.08), k % 2 ? holz : darker(holz, 0.1), { parent: M, p: [-0.24 + k * 0.16, 0.03 + k * 0.012, 0.18 + (k % 2) * 0.05], r: [0, 0.3 * (k - 1.5), 0] });
    return;
  }
  // Tür aus Brettern, Riegel und (ab Stein) Eisenbänder mit Nieten
  const iron = st >= 3;
  // Türblatt: Holz, ab Stufe 3 Eisen, Stahl hell und glänzend, Seelenstein dunkelviolettes Metall (seit 16.53)
  const tb = st === 7 ? ['#8a96a6', '#9aa6b6'] : st === 8 ? ['#3a2e50', '#44375c'] : ['#4a4f57', '#545a63'];
  for (let k = 0; k < 6; k++) b.add(tinyBox(0.13, 0.84, 0.06), iron ? tb[k % 2] : k % 2 ? holz : darker(holz, 0.08), { parent: M, p: [-0.36 + k * 0.145, 0.46, 0], shine: iron ? (st === 7 ? 0.9 : 0.6) : 0 });
  if (st === 8) b.add(tinyBox(0.04, 0.6, 0.012), ZU_SEELE, { parent: M, p: [0, 0.46, 0.04], mat: 'glow' });
  if (st === 1) {
    for (const y of [0.22, 0.7]) b.add(tinyBox(0.8, 0.07, 0.04), dunkel, { parent: M, p: [0, y, 0.05] });
    b.add(tinyBox(0.96, 0.06, 0.035), dunkel, { parent: M, p: [0, 0.46, 0.055], r: [0, 0, 0.55] });
  } else {
    for (const y of [0.24, 0.68]) {
      b.add(tinyBox(0.82, 0.05, 0.03), '#34343a', { parent: M, p: [0, y, 0.045], shine: 0.8 });
      for (let k = 0; k < 5; k++) b.add(sphere3(0.018, 5, 4), '#c9b27a', { parent: M, p: [-0.32 + k * 0.16, y, 0.065], shine: 1, mat: 'detail' });
    }
    b.add(torus3(0.05, 0.01, Math.PI * 2, 4, 12), '#c9b27a', { parent: M, p: [0.16, 0.46, 0.07], shine: 1, mat: 'detail' });
  }
  // beschädigt (seit 16.52): ein Brett hängt schief, zwei liegen am Boden
  if (dmg) {
    b.add(tinyBox(0.13, 0.6, 0.05), darker(holz, 0.12), { parent: M, p: [0.3, 0.42, 0.06], r: [0, 0, 0.35] });
    for (let k = 0; k < 2; k++) b.add(tinyBox(0.12, 0.04, 0.5 - k * 0.1), darker(holz, 0.05 * k), { parent: M, p: [-0.2 + k * 0.32, 0.025, 0.3], r: [0, 0.6 * (k - 0.5), 0] });
  }
}
// Wachturm (seit 16.52): 1 Holzgerüst mit Spitzdach, 2 Stein mit Schindeldach, 3 Wehrturm mit Zinnen und Fahne,
// 4 Bollwerkturm aus dunklem Stein mit Eisen, Banner und Schieferdach, 5 Zitadellenturm aus hellem Stein mit Gold und
// Feuerschale; eingeschlagen bleiben Stumpf und Schutt
const zuEcken = (r) => [[r, r], [r, -r], [-r, r], [-r, -r]];
const ZU_SEITEN = [[0, 1], [1, 0], [0, -1], [-1, 0]];
function zuTurm3(b, M, st, dmg, kap, k) {
  if (kap) {
    if (st === 1) {
      // abgebrochene Pfosten (verschieden hoch, oben gesplittert), Bretter und ein Stück Dach am Boden
      zuEcken(0.31).forEach(([x, z], i) => {
        const h = [0.55, 0.24, 0.38, 0.16][i];
        b.add(cyl3(0.06, 0.075, h, 7), '#6f5132', { parent: M, p: [x, h / 2, z], shade: 0.3 });
        b.add(horn3(0.09, 0.055, 5), '#a8875e', { parent: M, p: [x, h, z], r: [0.25, i, 0.2] });
      });
      for (let i = 0; i < 6; i++) {
        const a = i * 2.39 + k;
        const r = 0.18 + (i % 3) * 0.13;
        b.add(tinyBox(0.62 - (i % 3) * 0.12, 0.05, 0.08), ['#7b5a3a', '#5e4128', '#86643f'][i % 3], { parent: M, p: [Math.cos(a) * r, 0.03 + (i % 2) * 0.04, Math.sin(a) * r], r: [0, a, i % 2 ? 0.12 : -0.08] });
      }
      b.add(horn3(0.34, 0.5, 4), '#7a4a30', { parent: M, p: [0.28, 0.16, -0.12], r: [1.15, 0.6, 0.25], shade: 0.25 });
      return;
    }
    // Ruine: Sockel, Mauerreste an den Ecken (verschieden hoch) und hinten, innen dunkel, Brocken und Zinnen ringsum
    const C = zuFarbe(st);
    const B = [0, 0, 0.74, 0.76, 0.8, 0.8][st];
    const r = B / 2 - 0.13;
    b.add(wbox(B + 0.12, 0.14, B + 0.12, 0.02), C.d, { parent: M, p: [0, 0.07, 0] });
    for (const [x, z, h] of [[r, r, 0.34], [-r, r, 0.2], [-r, -r, 0.62], [r, -r, 0.44]]) b.add(wbox(0.26, h, 0.26, 0.015), C.s, { parent: M, p: [x, 0.14 + h / 2, z], top: C.d, topK: 0.6, shade: 0.3 });
    b.add(wbox(B - 0.24, 0.36, 0.2, 0.015), C.s, { parent: M, p: [0, 0.32, -r], top: C.d, topK: 0.6, shade: 0.3 });
    b.add(tinyBox(B - 0.3, 0.02, B - 0.3), '#2a2622', { parent: M, p: [0, 0.15, 0] });
    for (let i = 0; i < 10; i++) {
      const a = i * 2.39 + k * 0.7;
      const rr = 0.4 + (i % 3) * 0.09;
      const s = 0.07 + (i % 4) * 0.025;
      b.add(wbox(s, s * 0.75, s * 1.1, 0.01), [C.s, C.f, C.h, C.d][i % 4], { parent: M, p: [Math.cos(a) * rr, s * 0.37, Math.sin(a) * rr], r: [0.3 * (i % 2), a, 0.2], top: C.h, topK: 0.4 });
    }
    if (st >= 3) for (const [x, z] of [[0.36, 0.3], [-0.3, 0.42]]) b.add(wbox(0.15, 0.14, 0.15, 0.012), C.s, { parent: M, p: [x, 0.07, z], r: [0.4, x * 3, 0.3], top: C.h, topK: 0.5 });
    if (st >= 4) b.add(tinyBox(0.26, 0.012, 0.34), st >= 5 ? '#2c4f8e' : '#6a1f24', { parent: M, p: [0.3, 0.012, 0.42], r: [0, 0.5, 0] });
    if (st >= 5) b.add(wbox(0.17, 0.03, 0.17, 0.008), ZU_GOLD, { parent: M, p: [-0.44, 0.03, 0.28], r: [0.2, 0.7, 0.3], shine: 0.9, mat: 'detail' });
    if (st === 2 || st === 4) for (let i = 0; i < 3; i++) b.add(tinyBox(0.16, 0.025, 0.12), st === 2 ? '#8a4a32' : '#3d434e', { parent: M, p: [-0.35 + i * 0.3, 0.015, 0.47 - i * 0.08], r: [0, i * 1.3 + k, 0] });
    return;
  }
  if (st === 1) {
    const Hs = 1.45;
    const holz = ['#7b5a3a', '#86643f', '#6f5132'];
    zuEcken(0.31).forEach(([x, z], i) => b.add(cyl3(0.06, 0.075, Hs + 0.02, 7), holz[i % 3], { parent: M, p: [x, (Hs + 0.02) / 2, z], shade: 0.3 }));
    // Riegel und Kreuzstreben auf allen vier Seiten
    for (const [ax, az] of ZU_SEITEN) {
      const quer = az !== 0;
      for (const y of [0.1, 0.74]) b.add(tinyBox(quer ? 0.62 : 0.04, 0.05, quer ? 0.04 : 0.62), '#5e4128', { parent: M, p: [ax * 0.315, y, az * 0.315] });
      for (const [y0, s] of [[0.42, 1], [1.1, -1]]) {
        const a = 0.76 * s;
        b.add(tinyBox(quer ? 0.035 : 0.03, 0.88, quer ? 0.03 : 0.035), '#6f5132', { parent: M, p: [ax * 0.32, y0, az * 0.32], r: quer ? [0, 0, a] : [a, 0, 0] });
      }
    }
    // Plattform mit Geländer, Dach auf vier Stützen
    b.add(wbox(0.96, 0.08, 0.96, 0.01), '#8a6240', { parent: M, p: [0, Hs + 0.04, 0], top: '#a07850', topK: 0.5 });
    for (const [x, z] of [...zuEcken(0.45), [0, 0.45], [0.45, 0], [-0.45, 0], [0, -0.45]]) b.add(tinyBox(0.04, 0.3, 0.04), '#6f5132', { parent: M, p: [x, Hs + 0.23, z] });
    for (const [ax, az] of ZU_SEITEN) b.add(tinyBox(az ? 0.94 : 0.035, 0.035, az ? 0.035 : 0.94), '#5e4128', { parent: M, p: [ax * 0.45, Hs + 0.36, az * 0.45] });
    for (const [x, z] of zuEcken(0.42)) b.add(tinyBox(0.04, 0.5, 0.04), '#6f5132', { parent: M, p: [x, Hs + 0.33, z] });
    b.add(horn3(0.58, 0.72, 4), '#7a4a30', { parent: M, p: [0, Hs + 0.58, 0], r: [0, Math.PI / 4, 0], shade: 0.25 });
    b.add(sphere3(0.045, 6, 5), '#a8875e', { parent: M, p: [0, Hs + 1.17, 0] });
    if (dmg) {
      zuDachLoch3(b, M, Hs + 0.58, 0.58, 0.72, 0.06);
      zuTurmRiss3(b, M, st, Hs, 0.7);
    }
    return;
  }
  const C = zuFarbe(st);
  const Hs = [0, 0, 1.55, 1.65, 1.7, 1.9][st];
  const B = [0, 0, 0.74, 0.76, 0.8, 0.8][st];
  const f = B / 2 + 0.004;
  // Sockel und Schaft mit Fugen vorn und rechts
  b.add(wbox(B + 0.12, 0.16, B + 0.12, 0.02), C.d, { parent: M, p: [0, 0.08, 0] });
  b.add(wbox(B, Hs, B, 0.025), C.s, { parent: M, p: [0, Hs / 2, 0], top: C.h, topK: 0.4, shade: 0.3 });
  for (const y of [Hs * 0.25, Hs * 0.5, Hs * 0.75]) {
    b.add(tinyBox(B, 0.014, 0.004), C.f, { parent: M, p: [0, y, f], mat: 'detail' });
    b.add(tinyBox(0.004, 0.014, B), C.f, { parent: M, p: [f, y, 0], mat: 'detail' });
  }
  for (const [x, y0, y1] of [[-0.12, 0.16, Hs * 0.25], [0.18, Hs * 0.25, Hs * 0.5], [-0.05, Hs * 0.5, Hs * 0.75], [0.2, Hs * 0.75, Hs]]) {
    b.add(tinyBox(0.014, y1 - y0, 0.004), C.f, { parent: M, p: [x, (y0 + y1) / 2, f], mat: 'detail' });
    b.add(tinyBox(0.004, y1 - y0, 0.014), C.f, { parent: M, p: [f, (y0 + y1) / 2, -x], mat: 'detail' });
  }
  // Tür unten, Schießscharten (vorn nur ohne Banner) und rechts
  b.add(tinyBox(0.24, 0.36, 0.012), '#3a2a1a', { parent: M, p: [0, 0.34, f + 0.002] });
  b.add(tinyBox(0.3, 0.05, 0.016), C.d, { parent: M, p: [0, 0.54, f + 0.003] });
  for (const y of st >= 3 ? [Hs * 0.55, Hs * 0.8] : [Hs * 0.66]) {
    if (st < 4) b.add(tinyBox(0.05, 0.2, 0.01), '#1c1a18', { parent: M, p: [0, y, f + 0.002] });
    b.add(tinyBox(0.01, 0.2, 0.05), '#1c1a18', { parent: M, p: [f + 0.002, y, 0] });
  }
  // Bollwerk: Eisenbänder und rotes Banner · Zitadelle: Goldbänder und blaues Banner
  if (st >= 4) {
    for (const y of [Hs * 0.3, Hs * 0.86]) b.add(wbox(B + 0.014, st >= 5 ? 0.035 : 0.05, B + 0.014, 0.004), st >= 5 ? ZU_GOLD : ZU_EISEN, { parent: M, p: [0, y, 0], shine: 0.8 });
    b.add(tinyBox(0.26, 0.46, 0.012), st >= 5 ? '#2c4f8e' : '#6a1f24', { parent: M, p: [0, Hs * 0.56, f + 0.008] });
    for (const y of [Hs * 0.56 + 0.23, Hs * 0.56 - 0.23]) b.add(tinyBox(0.28, 0.03, 0.016), ZU_GOLD, { parent: M, p: [0, y, f + 0.01], shine: 0.9, mat: 'detail' });
    b.add(tinyBox(0.07, 0.07, 0.016), ZU_GOLD, { parent: M, p: [0, Hs * 0.56, f + 0.012], r: [0, 0, Math.PI / 4], shine: 1, mat: 'detail' });
  }
  if (st === 2) {
    // Plattform, niedrige Brüstung, Schindeldach auf vier Stützen
    const W2 = B + 0.14;
    b.add(wbox(W2, 0.1, W2, 0.015), C.h, { parent: M, p: [0, Hs + 0.05, 0] });
    for (const [ax, az] of ZU_SEITEN) b.add(wbox(az ? W2 : 0.07, 0.18, az ? 0.07 : W2, 0.01), C.s, { parent: M, p: [ax * (W2 / 2 - 0.035), Hs + 0.19, az * (W2 / 2 - 0.035)], top: C.h, topK: 0.5 });
    for (const [x, z] of zuEcken(W2 / 2 - 0.06)) b.add(tinyBox(0.05, 0.42, 0.05), '#6f5132', { parent: M, p: [x, Hs + 0.31, z] });
    b.add(horn3(0.55, 0.7, 4), '#8a4a32', { parent: M, p: [0, Hs + 0.52, 0], r: [0, Math.PI / 4, 0], shade: 0.25 });
    b.add(sphere3(0.04, 6, 5), '#c9b27a', { parent: M, p: [0, Hs + 1.08, 0], shine: 0.8 });
    if (dmg) zuDachLoch3(b, M, Hs + 0.52, 0.55, 0.7, -0.05);
  } else {
    // Kragen, Krone mit acht Zinnen
    const W2 = B + 0.18;
    const r = W2 / 2 - 0.075;
    b.add(wbox(W2, 0.1, W2, 0.015), C.d, { parent: M, p: [0, Hs, 0] });
    b.add(wbox(W2, 0.2, W2, 0.02), C.s, { parent: M, p: [0, Hs + 0.15, 0], top: C.h, topK: 0.45, shade: 0.28 });
    for (const [i, [x, z]] of [...zuEcken(r), [0, r], [r, 0], [-r, 0], [0, -r]].entries()) {
      // beschädigt: vorn rechts und vorn Mitte fehlen die Zinnen (liegen unten, zuTurmRiss3)
      if (dmg && (i === 0 || i === 4)) continue;
      b.add(wbox(0.15, 0.14, 0.15, 0.012), C.s, { parent: M, p: [x, Hs + 0.32, z], top: C.h, topK: 0.5 });
      if (st >= 5) b.add(wbox(0.17, 0.03, 0.17, 0.008), ZU_GOLD, { parent: M, p: [x, Hs + 0.405, z], shine: 0.9, mat: 'detail' });
      else if (st === 4 && x && z) b.add(horn3(0.12, 0.028, 5), ZU_EISEN, { parent: M, p: [x, Hs + 0.39, z], shine: 0.8 });
    }
    if (st === 3) {
      // Fahne an der hinteren Ecke
      b.add(cyl3(0.014, 0.014, 0.62, 5), '#5e4128', { parent: M, p: [r - 0.04, Hs + 0.56, -r + 0.04] });
      b.add(tinyBox(0.3, 0.17, 0.01), '#b8402a', { parent: M, p: [r - 0.04 + 0.15, Hs + 0.76, -r + 0.04] });
    } else if (st === 4) {
      // Schieferdach auf vier Stützen über der Krone
      for (const [x, z] of zuEcken(r)) b.add(tinyBox(0.05, 0.5, 0.05), ZU_EISEN, { parent: M, p: [x, Hs + 0.5, z], shine: 0.6 });
      b.add(horn3(0.6, 0.68, 4), '#3d434e', { parent: M, p: [0, Hs + 0.75, 0], r: [0, Math.PI / 4, 0], shade: 0.25 });
      b.add(horn3(0.12, 0.02, 5), ZU_EISEN, { parent: M, p: [0, Hs + 1.35, 0], shine: 0.8 });
      if (dmg) zuDachLoch3(b, M, Hs + 0.75, 0.6, 0.68, 0.05);
    } else {
      // Feuerschale in der Mitte, Wimpel
      b.add(cyl3(0.16, 0.1, 0.14, 10), '#3a3530', { parent: M, p: [0, Hs + 0.32, 0], shine: 0.5 });
      b.add(sphere3(0.1, 8, 6), '#ffb347', { parent: M, p: [0, Hs + 0.44, 0], mat: 'glow' });
      b.add(sphere3(0.055, 6, 5), '#fff0b0', { parent: M, p: [0, Hs + 0.5, 0], mat: 'glow' });
      b.add(cyl3(0.014, 0.014, 0.7, 5), ZU_GOLD, { parent: M, p: [-r + 0.04, Hs + 0.6, -r + 0.04], shine: 0.9 });
      b.add(tinyBox(0.28, 0.12, 0.01), '#2c4f8e', { parent: M, p: [-r + 0.04 + 0.14, Hs + 0.86, -r + 0.04] });
    }
  }
  if (dmg) zuTurmRiss3(b, M, st, Hs, B);
}
// beschädigter Turm: Holz mit herabhängendem Geländerbrett, Stein mit Rissen; Brocken bzw. Splitter am Fuß
function zuTurmRiss3(b, M, st, Hs, B, C0) {
  if (st === 1 && !C0) {
    b.add(tinyBox(0.5, 0.035, 0.035), '#5e4128', { parent: M, p: [0.2, Hs + 0.12, 0.47], r: [0, 0, -0.7] });
    for (const [x, z, r] of [[-0.3, 0.42, 0.4], [0.34, 0.36, 1.3], [0.05, 0.5, 2.2]]) b.add(tinyBox(0.14, 0.03, 0.035), '#a8875e', { parent: M, p: [x, 0.02, z], r: [0, r, 0] });
    return;
  }
  const C = C0 || zuFarbe(st);
  const f = B / 2 + 0.006;
  for (const [x, y, r, l] of [[-0.18, Hs * 0.74, 0.6, 0.32], [-0.1, Hs * 0.6, -0.5, 0.26], [0.22, Hs * 0.3, 0.8, 0.28], [0.16, Hs * 0.44, -0.4, 0.18], [0.24, Hs * 0.86, 0.3, 0.16]]) {
    b.add(tinyBox(0.03, l, 0.008), '#24211e', { parent: M, p: [x, y, f], r: [0, 0, r], mat: 'detail' });
  }
  // Ruß an der Vorderseite und rechts
  b.add(tinyBox(0.24, 0.32, 0.006), darker(C.s, 0.45), { parent: M, p: [-0.16, Hs * 0.86, f - 0.001] });
  b.add(tinyBox(0.006, 0.28, 0.22), darker(C.s, 0.4), { parent: M, p: [f - 0.001, Hs * 0.8, 0.14] });
  for (const [x, z, s] of [[0.46, 0.36, 0.14], [-0.42, 0.4, 0.11], [0.12, 0.52, 0.09], [-0.1, 0.62, 0.07]]) b.add(wbox(s, s * 0.8, s, 0.012), C.h, { parent: M, p: [x, s * 0.4, z], r: [0.3, x * 4, 0.2], top: C.h, topK: 0.4 });
  if (st >= 3) for (const [x, z] of [[0.3, 0.5], [-0.26, 0.56]]) b.add(wbox(0.15, 0.14, 0.15, 0.012), C.s, { parent: M, p: [x, 0.07, z], r: [0.4, x * 3, 0.3], top: C.h, topK: 0.5 });
}
// --- Turmarten in 3D (seit 16.53) ------------------------------------------------------------------------------------
// Frost: heller, bläulicher Stein mit Reif, Schneekappen auf den Zinnen und ein großer leuchtender Eiskristall über einer
// Schale (ab Stufe 3 Kristalle an den Ecken und Eiszapfen am Kragen, ab 4 blaues Banner, 5 Silberbänder).
// Feuer: dunkler Stein mit glühenden Rissen und eine Feuerschale auf drei Füßen (die Flammen malt zuFx3, sie bewegen
// sich), ab 3 Eisenbänder, ab 4 rotes Banner und Stacheln, 5 Gold. Wasser: Regentonne, Pumpe mit Trog, Sprühbrunnen.
const ZU_FROST = { s: '#9db0c2', h: '#dbe7f0', d: '#6c8093', f: '#7f93a6' };
const ZU_GLUT = { s: '#4b4341', h: '#6b605a', d: '#2c2725', f: '#3a3331' };
const ZU_EIS = '#a8ecff';
const ZU_EIS_D = '#62c6ee';
const ZU_SILBER = '#d4dee8';
const ZU_WASSER = '#4f93d6';
// Maße je Art und Stufe: Höhe des Schafts, Breite, Länge des großen Kristalls bzw. Radius der Feuerschale
const ZU_FROST_H = [0, 1.25, 1.42, 1.58, 1.72, 1.92];
const ZU_FROST_B = [0, 0.68, 0.72, 0.76, 0.78, 0.8];
const ZU_FROST_L = [0, 0.36, 0.42, 0.48, 0.54, 0.6];
const ZU_FEUER_H = [0, 1.2, 1.38, 1.52, 1.66, 1.85];
const ZU_FEUER_B = [0, 0.7, 0.74, 0.76, 0.8, 0.82];
const ZU_FEUER_R = [0, 0.16, 0.18, 0.2, 0.22, 0.25];
// Höhe (Kacheln über dem Boden), aus der Frost- und Feuerturm schießen – auch für das Funkeln und die Flammen in zuFx3
function zuSpitzeH(code) {
  const ai = zuTAi(code);
  const st = zuTSt(code);
  if (ai === 1) {
    const top = ZU_FROST_H[st] + (st === 1 ? 0.1 : 0.25);
    const L = ZU_FROST_L[st];
    return top + 0.12 + 0.4 * L + 0.35 * L;
  }
  if (ai === 2) return ZU_FEUER_H[st] + (st === 1 ? 0.1 : 0.25) + 0.3;
  if (ai === 3) return [0, 0.66, 0.9, 1.05][st] || 0.8;
  return 1.6 + st * 0.1;
}
// Eiskristall: Spitze nach oben, kurzer Fuß nach unten (zwei sechsseitige Kegel)
function zuKristall3(b, M, x, y, z, len, r, c, glow, rot) {
  const o = glow ? { mat: 'glow' } : { shine: 0.9 };
  const R = rot || [0, 0, 0];
  b.add(horn3(len, r, 6), c, Object.assign({ parent: M, p: [x, y, z], r: R }, o));
  if (!rot) b.add(horn3(len * 0.4, r, 6), c, Object.assign({ parent: M, p: [x, y + 0.002, z], r: [Math.PI, 0, 0] }, o));
}
// Sockel und Schaft mit Fugen vorn und rechts, Tür unten (wie die Steintürme); gibt die Vorderkante zurück
function zuSchaft3(b, M, C, Hs, B) {
  const f = B / 2 + 0.004;
  b.add(wbox(B + 0.12, 0.16, B + 0.12, 0.02), C.d, { parent: M, p: [0, 0.08, 0] });
  b.add(wbox(B, Hs, B, 0.025), C.s, { parent: M, p: [0, Hs / 2, 0], top: C.h, topK: 0.4, shade: 0.3 });
  for (const y of [Hs * 0.25, Hs * 0.5, Hs * 0.75]) {
    b.add(tinyBox(B, 0.014, 0.004), C.f, { parent: M, p: [0, y, f], mat: 'detail' });
    b.add(tinyBox(0.004, 0.014, B), C.f, { parent: M, p: [f, y, 0], mat: 'detail' });
  }
  for (const [x, y0, y1] of [[-0.12, 0.16, Hs * 0.25], [0.18, Hs * 0.25, Hs * 0.5], [-0.05, Hs * 0.5, Hs * 0.75], [0.2, Hs * 0.75, Hs]]) {
    b.add(tinyBox(0.014, y1 - y0, 0.004), C.f, { parent: M, p: [x, (y0 + y1) / 2, f], mat: 'detail' });
    b.add(tinyBox(0.004, y1 - y0, 0.014), C.f, { parent: M, p: [f, (y0 + y1) / 2, -x], mat: 'detail' });
  }
  b.add(tinyBox(0.24, 0.36, 0.012), '#3a2a1a', { parent: M, p: [0, 0.34, f + 0.002] });
  b.add(tinyBox(0.3, 0.05, 0.016), C.d, { parent: M, p: [0, 0.54, f + 0.003] });
  return f;
}
// Kragen mit acht Zinnen (beschädigt fehlen zwei); fn(x, z) schmückt jede Zinne (Schneekappe, Stachel)
function zuKrone3(b, M, C, Hs, B, dmg, fn) {
  const W2 = B + 0.18;
  const r = W2 / 2 - 0.075;
  b.add(wbox(W2, 0.1, W2, 0.015), C.d, { parent: M, p: [0, Hs, 0] });
  b.add(wbox(W2, 0.2, W2, 0.02), C.s, { parent: M, p: [0, Hs + 0.15, 0], top: C.h, topK: 0.45, shade: 0.28 });
  for (const [i, [x, z]] of [...zuEcken(r), [0, r], [r, 0], [-r, 0], [0, -r]].entries()) {
    if (dmg && (i === 0 || i === 4)) continue;
    b.add(wbox(0.15, 0.14, 0.15, 0.012), C.s, { parent: M, p: [x, Hs + 0.32, z], top: C.h, topK: 0.5 });
    if (fn) fn(x, z);
  }
  return r;
}
// niedrige Brüstung (Stufe 1)
function zuBrust3(b, M, C, Hs, B, kappe) {
  const W2 = B + 0.14;
  b.add(wbox(W2, 0.1, W2, 0.015), C.h, { parent: M, p: [0, Hs + 0.05, 0] });
  for (const [ax, az] of ZU_SEITEN) b.add(wbox(az ? W2 : 0.07, 0.16, az ? 0.07 : W2, 0.01), C.s, { parent: M, p: [ax * (W2 / 2 - 0.035), Hs + 0.18, az * (W2 / 2 - 0.035)], top: kappe || C.h, topK: 0.6 });
}
// Ruine eines Steinturms in den Farben C (Sockel, Reste an den Ecken, Brocken)
function zuRuine3(b, M, C, B, k) {
  const r = B / 2 - 0.13;
  b.add(wbox(B + 0.12, 0.14, B + 0.12, 0.02), C.d, { parent: M, p: [0, 0.07, 0] });
  for (const [x, z, h] of [[r, r, 0.3], [-r, r, 0.18], [-r, -r, 0.52], [r, -r, 0.38]]) b.add(wbox(0.26, h, 0.26, 0.015), C.s, { parent: M, p: [x, 0.14 + h / 2, z], top: C.d, topK: 0.6, shade: 0.3 });
  b.add(tinyBox(B - 0.3, 0.02, B - 0.3), '#2a2622', { parent: M, p: [0, 0.15, 0] });
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39 + k * 0.7;
    const rr = 0.4 + (i % 3) * 0.09;
    const sz = 0.07 + (i % 4) * 0.025;
    b.add(wbox(sz, sz * 0.75, sz * 1.1, 0.01), [C.s, C.f, C.h, C.d][i % 4], { parent: M, p: [Math.cos(a) * rr, sz * 0.37, Math.sin(a) * rr], r: [0.3 * (i % 2), a, 0.2], top: C.h, topK: 0.4 });
  }
}
function zuFrost3(b, M, st, dmg, kap, k) {
  const C = ZU_FROST;
  const Hs = ZU_FROST_H[st];
  const B = ZU_FROST_B[st];
  if (kap) {
    zuRuine3(b, M, C, B, k);
    // Splitter des Kristalls liegen ringsum
    for (let i = 0; i < 6; i++) {
      const a = i * 1.9 + k;
      const rr = 0.2 + (i % 3) * 0.11;
      b.add(horn3(0.14 + (i % 2) * 0.08, 0.045, 6), i % 2 ? ZU_EIS : ZU_EIS_D, { parent: M, p: [Math.cos(a) * rr, 0.04, Math.sin(a) * rr], r: [1.25, a, 0.3], shine: 0.9 });
    }
    return;
  }
  const f = zuSchaft3(b, M, C, Hs, B);
  // Reif am Fuß und an den Kanten
  b.add(tinyBox(B + 0.13, 0.035, B + 0.13), '#eef6fb', { parent: M, p: [0, 0.172, 0] });
  for (const [x, z] of zuEcken(B / 2)) b.add(tinyBox(0.045, Hs * 0.42, 0.045), '#e4eef6', { parent: M, p: [x, 0.16 + Hs * 0.21, z] });
  // Schießscharten leuchten eisblau
  for (const y of st >= 3 ? [Hs * 0.55, Hs * 0.8] : [Hs * 0.66]) {
    if (st < 4) b.add(tinyBox(0.05, 0.2, 0.01), '#7fd8ff', { parent: M, p: [0, y, f + 0.002], mat: 'glow' });
    b.add(tinyBox(0.01, 0.2, 0.05), '#7fd8ff', { parent: M, p: [f + 0.002, y, 0], mat: 'glow' });
  }
  if (st >= 4) {
    b.add(tinyBox(0.26, 0.46, 0.012), '#2a5d9a', { parent: M, p: [0, Hs * 0.56, f + 0.008] });
    for (const y of [Hs * 0.56 + 0.23, Hs * 0.56 - 0.23]) b.add(tinyBox(0.28, 0.03, 0.016), ZU_SILBER, { parent: M, p: [0, y, f + 0.01], shine: 0.9, mat: 'detail' });
    b.add(tinyBox(0.08, 0.08, 0.016), ZU_EIS, { parent: M, p: [0, Hs * 0.56, f + 0.013], r: [0, 0, Math.PI / 4], mat: 'glow' });
  }
  if (st >= 5) for (const y of [Hs * 0.3, Hs * 0.86]) b.add(wbox(B + 0.014, 0.035, B + 0.014, 0.004), ZU_SILBER, { parent: M, p: [0, y, 0], shine: 0.9 });
  let top;
  if (st === 1) {
    zuBrust3(b, M, C, Hs, B, '#f2f8fc');
    top = Hs + 0.1;
  } else {
    const r = zuKrone3(b, M, C, Hs, B, dmg, (x, z) => b.add(tinyBox(0.16, 0.035, 0.16), '#f4f9fc', { parent: M, p: [x, Hs + 0.405, z] }));
    top = Hs + 0.25;
    // Eiszapfen unter dem Kragen vorn und rechts (ab Stufe 3), Kristalle auf den Ecken
    if (st >= 3) {
      const e = B / 2 + 0.07;
      for (const [i, x] of [-0.24, -0.02, 0.22].entries()) {
        const l = 0.1 + (i % 2) * 0.07 + (st - 3) * 0.02;
        b.add(horn3(l, 0.024, 5), ZU_EIS, { parent: M, p: [x, Hs - 0.05, e], r: [Math.PI, 0, 0], shine: 0.9 });
        b.add(horn3(l * 0.8, 0.022, 5), ZU_EIS, { parent: M, p: [e, Hs - 0.05, -x], r: [Math.PI, 0, 0], shine: 0.9 });
      }
      for (const [x, z] of zuEcken(r)) zuKristall3(b, M, x, Hs + 0.42, z, 0.15 + (st - 3) * 0.04, 0.032, ZU_EIS_D, false);
    }
  }
  // Schale und der große Kristall darüber (schwebt; zuFx3 lässt ihn funkeln)
  const L = ZU_FROST_L[st];
  b.add(cyl3(0.15, 0.09, 0.08, 8), st >= 5 ? ZU_SILBER : C.d, { parent: M, p: [0, top + 0.04, 0], shine: 0.6 });
  b.add(cyl3(0.11, 0.11, 0.015, 8), '#e8f6ff', { parent: M, p: [0, top + 0.085, 0], mat: 'glow' });
  const yk = top + 0.12 + 0.4 * L;
  zuKristall3(b, M, 0, yk, 0, L, 0.1 + st * 0.008, ZU_EIS, true);
  if (st >= 2) {
    zuKristall3(b, M, 0.12, yk - 0.1, 0.05, L * 0.42, 0.04, ZU_EIS_D, false, [0, 0, -0.5]);
    zuKristall3(b, M, -0.1, yk - 0.12, -0.06, L * 0.36, 0.035, ZU_EIS_D, false, [0.4, 0, 0.45]);
  }
  if (dmg) zuTurmRiss3(b, M, st, Hs, B, C);
}
function zuFeuer3(b, M, st, dmg, kap, k) {
  const C = ZU_GLUT;
  const Hs = ZU_FEUER_H[st];
  const B = ZU_FEUER_B[st];
  if (kap) {
    zuRuine3(b, M, C, B, k);
    // Glut in den Trümmern und die umgestürzte Feuerschale
    for (const [x, z] of [[0.08, 0.04], [-0.14, -0.1], [0.02, -0.16]]) b.add(sphere3(0.045, 6, 5), '#ff7a2a', { parent: M, p: [x, 0.17, z], mat: 'glow' });
    b.add(cyl3(0.16, 0.1, 0.14, 10), '#2e2a27', { parent: M, p: [0.36, 0.1, 0.32], r: [1.3, 0.4, 0], shine: 0.5 });
    return;
  }
  const f = zuSchaft3(b, M, C, Hs, B);
  // glühende Risse im Stein (vorn und rechts) und glühende Schießscharten
  for (const [x, y, r, l] of [[-0.2, Hs * 0.4, 0.5, 0.26], [0.2, Hs * 0.68, -0.4, 0.2], [-0.12, Hs * 0.88, 0.3, 0.14]]) {
    b.add(tinyBox(0.022, l, 0.008), '#ff7a2a', { parent: M, p: [x, y, f + 0.001], r: [0, 0, r], mat: 'glow' });
    b.add(tinyBox(0.008, l, 0.022), '#ff7a2a', { parent: M, p: [f + 0.001, y, -x], r: [-r, 0, 0], mat: 'glow' });
  }
  for (const y of st >= 3 ? [Hs * 0.55, Hs * 0.8] : [Hs * 0.66]) {
    if (st < 4) b.add(tinyBox(0.05, 0.2, 0.01), '#ffa040', { parent: M, p: [0, y, f + 0.002], mat: 'glow' });
    b.add(tinyBox(0.01, 0.2, 0.05), '#ffa040', { parent: M, p: [f + 0.002, y, 0], mat: 'glow' });
  }
  if (st >= 3) for (const y of [Hs * 0.3, Hs * 0.86]) b.add(wbox(B + 0.014, st >= 5 ? 0.035 : 0.05, B + 0.014, 0.004), st >= 5 ? ZU_GOLD : ZU_EISEN, { parent: M, p: [0, y, 0], shine: 0.8 });
  if (st >= 4) {
    b.add(tinyBox(0.26, 0.46, 0.012), '#8a1e1a', { parent: M, p: [0, Hs * 0.56, f + 0.008] });
    for (const y of [Hs * 0.56 + 0.23, Hs * 0.56 - 0.23]) b.add(tinyBox(0.28, 0.03, 0.016), ZU_GOLD, { parent: M, p: [0, y, f + 0.01], shine: 0.9, mat: 'detail' });
    b.add(horn3(0.12, 0.045, 6), '#ffa040', { parent: M, p: [0, Hs * 0.56 - 0.07, f + 0.016], r: [0.15, 0, 0], mat: 'glow' });
  }
  let top;
  if (st === 1) {
    zuBrust3(b, M, C, Hs, B);
    top = Hs + 0.1;
  } else {
    zuKrone3(b, M, C, Hs, B, dmg, st >= 4 ? (x, z) => { if (x && z) b.add(horn3(0.14, 0.03, 5), st >= 5 ? ZU_GOLD : ZU_EISEN, { parent: M, p: [x, Hs + 0.39, z], shine: 0.8 }); } : null);
    top = Hs + 0.25;
  }
  // Feuerschale auf drei Füßen mit Glut (die Flammen malt zuFx3)
  const R0 = ZU_FEUER_R[st];
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094 + 0.4;
    b.add(tinyBox(0.035, 0.17, 0.035), '#2a2624', { parent: M, p: [Math.cos(a) * R0 * 0.62, top + 0.08, Math.sin(a) * R0 * 0.62], r: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3] });
  }
  b.add(cyl3(R0, R0 * 0.6, 0.14, 10), st >= 5 ? '#4a3f2c' : '#2e2a27', { parent: M, p: [0, top + 0.22, 0], shine: 0.5 });
  b.add(torus3(R0, 0.018, Math.PI * 2, 4, 14), st >= 5 ? ZU_GOLD : '#4a4440', { parent: M, p: [0, top + 0.29, 0], r: [Math.PI / 2, 0, 0], shine: 0.9, mat: 'detail' });
  b.add(sphere3(R0 * 0.82, 8, 5), '#ff6a20', { parent: M, p: [0, top + 0.27, 0], s: [1, 0.35, 1], mat: 'glow' });
  b.add(sphere3(R0 * 0.45, 6, 5), '#ffd27a', { parent: M, p: [0, top + 0.3, 0], s: [1, 0.4, 1], mat: 'glow' });
  if (dmg) zuTurmRiss3(b, M, st, Hs, B, C);
}
// Wasserspender: 1 Regentonne (Fass mit Reifen, Hahn, Eimer), 2 Pumpe mit Steintrog, 3 Sprühbrunnen (rundes Becken,
// Säule, Schale, vier Düsen; das Sprühen malt zuFx3)
function zuWasser3(b, M, st, dmg, kap, k) {
  const holz = ['#7b5a3a', '#86643f', '#6f5132'];
  if (kap) {
    // Pfütze, Dauben, ein Reifen
    b.add(cyl3(0.38, 0.38, 0.012, 14), '#3f6f9e', { parent: M, p: [0, 0.008, 0.05], s: [1, 1, 0.7], shine: 0.9 });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.1 + k;
      b.add(tinyBox(0.08, 0.035, 0.42), holz[i % 3], { parent: M, p: [Math.cos(a) * 0.24, 0.03, Math.sin(a) * 0.2], r: [0, a, 0.1] });
    }
    b.add(torus3(0.22, 0.016, Math.PI * 2, 4, 14), '#3a3d42', { parent: M, p: [0.1, 0.02, -0.12], r: [Math.PI / 2 - 0.1, 0, 0] });
    if (st >= 2) for (const [x, z] of [[-0.3, -0.25], [0.32, 0.22]]) b.add(wbox(0.16, 0.12, 0.14, 0.012), '#8c867a', { parent: M, p: [x, 0.06, z], r: [0.2, x * 4, 0.1], top: '#a39d90', topK: 0.4 });
    return;
  }
  if (st === 1) {
    // Steinplatte, Fass mit drei Reifen und Wasser oben, Hahn vorn, Eimer daneben, Regenrinne mit Trichter
    b.add(wbox(0.7, 0.06, 0.7, 0.012), '#8c867a', { parent: M, p: [0, 0.03, 0], top: '#a39d90', topK: 0.5 });
    b.add(cyl3(0.25, 0.22, 0.6, 14), holz[0], { parent: M, p: [0, 0.36, -0.02], shade: 0.25 });
    for (const y of [0.14, 0.36, 0.58]) b.add(torus3(y === 0.36 ? 0.255 : 0.235, 0.014, Math.PI * 2, 4, 16), '#3a3d42', { parent: M, p: [0, y, -0.02], r: [Math.PI / 2, 0, 0], shine: 0.6, mat: 'detail' });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      b.add(tinyBox(0.006, 0.58, 0.006), '#4e3822', { parent: M, p: [Math.cos(a) * 0.243, 0.36, -0.02 + Math.sin(a) * 0.243], mat: 'detail' });
    }
    // Wasser knapp über dem Fassdeckel (0,66) mit einem Rand darum (seit 16.53.3; vorher lag es im Fass und war nicht zu sehen)
    b.add(cyl3(0.215, 0.215, 0.012, 14), ZU_WASSER, { parent: M, p: [0, 0.666, -0.02], shine: 1 });
    b.add(torus3(0.232, 0.016, Math.PI * 2, 4, 16), '#5e4128', { parent: M, p: [0, 0.664, -0.02], r: [Math.PI / 2, 0, 0] });
    b.add(tinyBox(0.05, 0.05, 0.1), '#8a6a3a', { parent: M, p: [0, 0.22, 0.24] });
    b.add(tinyBox(0.03, 0.07, 0.03), '#5e4128', { parent: M, p: [0, 0.27, 0.27] });
    b.add(cyl3(0.09, 0.07, 0.14, 10), holz[1], { parent: M, p: [0.22, 0.13, 0.26], shade: 0.2 });
    b.add(torus3(0.085, 0.008, Math.PI, 3, 8), '#3a3d42', { parent: M, p: [0.22, 0.2, 0.26] });
    b.add(cyl3(0.075, 0.075, 0.01, 10), ZU_WASSER, { parent: M, p: [0.22, 0.206, 0.26], shine: 1 });
    // Pfosten mit Rinne und Trichter über dem Fass
    b.add(tinyBox(0.05, 0.95, 0.05), holz[2], { parent: M, p: [-0.3, 0.48, -0.3] });
    b.add(tinyBox(0.42, 0.04, 0.07), '#6f5132', { parent: M, p: [-0.12, 0.92, -0.28], r: [0, 0, -0.18] });
    b.add(horn3(0.12, 0.08, 8), '#5e4128', { parent: M, p: [0, 0.8, -0.02], r: [Math.PI, 0, 0] });
    if (dmg) for (const [x, z, r] of [[-0.2, 0.3, 0.5], [0.3, -0.25, 1.6]]) b.add(tinyBox(0.07, 0.03, 0.3), holz[2], { parent: M, p: [x, 0.02, z], r: [0, r, 0] });
    return;
  }
  if (st === 2) {
    // Steintrog mit Wasser, gusseiserne Pumpe mit Schwengel und Auslauf
    const T = { s: '#8c867a', h: '#a9a396', d: '#6a645a' };
    // Trog mit Rand; das Wasser liegt im Rand, 1,5 cm über dem Trogblock (seit 16.53.3: vorher lagen Wasser und Trog
    // bündig bei 0,30 und flackerten im Wechsel, sobald sich die Kamera bewegte)
    b.add(wbox(0.78, 0.3, 0.5, 0.02), T.s, { parent: M, p: [0, 0.15, 0.08], shade: 0.25 });
    for (const [x, z, w, d] of [[0, -0.14, 0.78, 0.06], [0, 0.3, 0.78, 0.06], [-0.36, 0.08, 0.06, 0.38], [0.36, 0.08, 0.06, 0.38]]) {
      b.add(wbox(w, 0.06, d, 0.012), T.s, { parent: M, p: [x, 0.318, z], top: T.h, topK: 0.5, shade: 0.2 });
    }
    b.add(tinyBox(0.65, 0.02, 0.37), ZU_WASSER, { parent: M, p: [0, 0.305, 0.08], shine: 1 });
    b.add(tinyBox(0.78, 0.03, 0.03), T.d, { parent: M, p: [0, 0.12, 0.334] });
    b.add(wbox(0.24, 0.08, 0.24, 0.01), T.d, { parent: M, p: [0, 0.04, -0.28] });
    b.add(cyl3(0.06, 0.075, 0.74, 10), '#2f4a5e', { parent: M, p: [0, 0.45, -0.28], shine: 0.5 });
    b.add(cyl3(0.085, 0.085, 0.08, 10), '#2a3e50', { parent: M, p: [0, 0.84, -0.28], shine: 0.5 });
    b.add(sphere3(0.06, 8, 6), '#2a3e50', { parent: M, p: [0, 0.91, -0.28], shine: 0.6 });
    b.add(cyl3(0.025, 0.025, 0.28, 6), '#2a3e50', { parent: M, p: [0, 0.74, -0.15], r: [Math.PI / 2 - 0.3, 0, 0], shine: 0.5 });
    b.add(cyl3(0.018, 0.018, 0.46, 6), '#3a3d42', { parent: M, p: [0, 0.96, -0.46], r: [0.9, 0, 0], shine: 0.6 });
    b.add(sphere3(0.03, 6, 5), '#5e4128', { parent: M, p: [0, 1.11, -0.64] });
    // Messingbänder um den linken und rechten Rand (lagen vorher halb im Wasser)
    for (const x of [-0.36, 0.36]) b.add(tinyBox(0.074, 0.07, 0.03), ZU_GOLD, { parent: M, p: [x, 0.318, 0.08], shine: 0.8 });
    if (dmg) zuTurmRiss3(b, M, 2, 0.3, 0.6, { s: T.s, h: T.h, d: T.d, f: T.d });
    return;
  }
  // Sprühbrunnen: rundes Becken, Säule, obere Schale, Kugel mit vier Düsen
  const S = { s: '#c9c2b2', h: '#e3ddd0', d: '#9e9686' };
  b.add(cyl3(0.46, 0.48, 0.1, 18), S.d, { parent: M, p: [0, 0.05, 0] });
  b.add(cyl3(0.44, 0.44, 0.24, 18), S.s, { parent: M, p: [0, 0.2, 0], shade: 0.25, top: S.h, topK: 0.5 });
  b.add(torus3(0.42, 0.035, Math.PI * 2, 5, 22), S.h, { parent: M, p: [0, 0.32, 0], r: [Math.PI / 2, 0, 0] });
  // Wasser 1,2 cm über dem Beckendeckel (0,32), im Rand (seit 16.53.3; vorher lag es im Becken und war nicht zu sehen)
  b.add(cyl3(0.39, 0.39, 0.02, 18), ZU_WASSER, { parent: M, p: [0, 0.322, 0], shine: 1 });
  b.add(cyl3(0.07, 0.09, 0.5, 10), S.s, { parent: M, p: [0, 0.55, 0], shade: 0.2 });
  b.add(cyl3(0.22, 0.08, 0.1, 14), S.h, { parent: M, p: [0, 0.82, 0], shade: 0.2 });
  b.add(cyl3(0.19, 0.19, 0.015, 14), ZU_WASSER, { parent: M, p: [0, 0.874, 0], shine: 1 });
  b.add(sphere3(0.06, 8, 6), ZU_GOLD, { parent: M, p: [0, 0.95, 0], shine: 0.9 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    b.add(cyl3(0.012, 0.012, 0.1, 5), ZU_GOLD, { parent: M, p: [Math.cos(a) * 0.06, 0.97, Math.sin(a) * 0.06], r: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9], shine: 0.9, mat: 'detail' });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.add(tinyBox(0.05, 0.03, 0.05), S.d, { parent: M, p: [Math.cos(a) * 0.44, 0.34, Math.sin(a) * 0.44], r: [0, -a, 0] });
  }
  if (dmg) for (const [x, z, sz] of [[0.48, 0.36, 0.12], [-0.42, 0.42, 0.1]]) b.add(wbox(sz, sz * 0.8, sz, 0.012), S.s, { parent: M, p: [x, sz * 0.4, z], r: [0.3, x * 4, 0.2], top: S.h, topK: 0.4 });
}
// Loch in einem Pyramidendach (horn3 mit 4 Seiten, um 45° gedreht, Fuß bei y0): auf der Vorderseite (+z) im unteren
// Teil des Profils (0,12 … 0,45 der Höhe, Radius r … 0,72 r wie in horn3), x seitlich (seit 16.52)
function zuDachLoch3(b, M, y0, len, r, x) {
  const a1 = r * Math.SQRT1_2;
  const a2 = r * 0.72 * Math.SQRT1_2;
  const dy = 0.33 * len;
  const L = Math.hypot(a1 - a2, dy);
  const ny = (a1 - a2) / L;
  const nz = dy / L;
  const th = Math.atan2(dy, a1 - a2);
  const a = (a1 + a2) / 2;
  const at = (n, v) => [x, y0 + 0.285 * len + ny * n + nz * v, a + nz * n - ny * v];
  const w = Math.min(0.3, a * 1.1);
  b.add(tinyBox(w, 0.03, Math.min(0.2, L * 0.75)), '#1d1714', { parent: M, p: at(0.016, 0), r: [th, 0, 0] });
  b.add(tinyBox(0.035, 0.04, L * 0.8), '#5e4128', { parent: M, p: at(0.03, 0), r: [th, 0.35, 0] });
  // lose Schindeln am Rand
  for (const [dx, v] of [[-0.55, 0.06], [0.6, -0.05]]) b.add(tinyBox(0.11, 0.025, 0.08), '#3e2a1e', { parent: M, p: at(0.035, v).map((c, i) => (i ? c : c + dx * w)), r: [th, dx, 0] });
}
// Schaden am Dach des Zuhauses (seit 16.52, nur 3D): Stufe 1 ein Loch, 2 zwei Löcher und vernagelte Fenster, 3 (zerstört)
// fünf Löcher mit Ruß, mehr Bretter vor den Fenstern, Ruß über der Tür. Gebaut wie house3Open (drei-welt.js) mit dem
// Satteldach 'giebel' (First längs z); es kommt mit ins Dach-Mesh (S), das beim Betreten ausgeblendet wird.
const ZU_DACHLOCH = [[-1.3, 1.9, 1, 1], [0.8, 2.2, -1, 1.15], [1.9, 2.9, -1, 0.9], [-0.5, 1.1, -1, 1.3], [2.3, 2.6, 1, 0.85]];
function zuDachSchaden3(S, h, hs) {
  const Lk = h.look || {};
  if (Lk.roof !== 'giebel' || !hs) return;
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
  ZU_DACHLOCH.slice(0, n).forEach(([x, u, sz, g], k) => {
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
    for (const x of [-W / 2 + 0.9, W / 2 - 1.1]) S.add(tinyBox(0.9, 0.35, 0.012), '#3a302a', { parent: M, p: [x, wh - 0.2, D / 2 - 0.25 + 0.012] });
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
  PROP3.zhmauer = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    if (R.kap) return zuSchutt3(b, MM, R.st, (pr.x / TILE) | 0);
    if (R.st === 1) zuHolz3(b, MM, R.mask, R.dmg);
    else zuStein3(b, MM, R.mask, R.st, R.dmg);
  };
  PROP3.zhtor = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    zuTor3(b, R.quer ? MM : zuDreh(MM), R.st, R.kap, R.dmg);
  };
  PROP3.zhturm = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const f = [zuTurm3, zuFrost3, zuFeuer3, zuWasser3][R.ai] || zuTurm3;
    f(b, M || new THREE.Matrix4(), R.st, R.dmg, R.kap, ((pr && pr.x) / TILE) | 0);
  };
  PROP3.zhtruemmer = function (b, M, pr) {
    const r = String((pr && pr.roof) || 'h10');
    zuTruemmer3(b, M || new THREE.Matrix4(), Math.max(1, Math.min(3, +r[1] || 1)), +r[2] || 0);
  };
}

// --- Aussehen: 2D (Ursprung am Fuß: Kachelmitte bei (0, -8), Kachel x −16…16, y −24…8) -----------------------------
// Ohne eigene Schatten-Ovale: der Bildbäcker legt einen dunklen Umriss um alles Gemalte (halbdurchsichtige Schatten würden
// schwarz), den Bodenschatten malt drawWorldObject.
function zuKlotz2(ctx, x, y, w, d, H, C) {
  box(ctx, x, y + d - H, w, H, 0, C.face);
  box(ctx, x, y - H, w, d, 0, C.top);
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y - H + 0.5, w - 1, d + H - 1);
}
function zuStamm2(ctx, x, y, H, k) {
  const c = ['#7b5a3a', '#86643f', '#6f5132'][k % 3];
  box(ctx, x - 3, y - H, 6, H, 1.5, c);
  box(ctx, x - 3, y - H, 2, H, 1, lighter(c, 0.12));
  poly(ctx, [[x - 3, y - H], [x, y - H - 5], [x + 3, y - H]], '#a8875e');
  box(ctx, x - 3, y - H * 0.62, 6, 1.5, 0, '#4a3420');
}
function zuPalisade2(ctx, mask, dmg) {
  const L = [[0, -8, 21]];
  const arm = { 1: [[5.5, -8], [11, -8], [16, -8]], 4: [[-5.5, -8], [-11, -8], [-16, -8]], 8: [[0, -13.5], [0, -19], [0, -24]], 2: [[0, -2.5], [0, 3], [0, 8]] };
  for (const [bit, pts] of Object.entries(arm)) if (mask & +bit) for (const [x, y] of pts) L.push([x, y, 18 + ((x * 7 + y * 3) & 3)]);
  if (!mask) L.push([6, -5, 18], [-5, -4, 19]);
  L.sort((a, b) => a[1] - b[1]);
  L.forEach(([x, y, H], k) => zuStamm2(ctx, x, y, H, k));
  // Querbalken der Ost-West-Arme
  for (const [bit, x0, x1] of [[1, 0, 16], [4, -16, 0]]) if (mask & bit) for (const yy of [-14, -22]) box(ctx, Math.min(x0, x1), -8 + yy + 8 - 2, 16, 2.5, 0, '#5e4128');
  // beschädigt (seit 16.52): ein umgeknickter Pfahl und Splitter
  if (dmg) {
    box(ctx, -10, 1, 16, 4, 1.5, '#6f5132');
    box(ctx, 8, 3, 5, 2, 1, '#a8875e');
    box(ctx, -13, 4, 4, 1.5, 0.5, '#a8875e');
  }
}
// Farben der Steinstufen in 2D (wie ZU_STEIN)
const ZU_STEIN2 = {
  2: { top: '#cfc9bc', face: '#9d978a', line: 'rgba(70,66,58,0.5)', fug: 'rgba(80,74,64,0.45)' },
  3: { top: '#9aa1ac', face: '#646b75', line: 'rgba(40,44,50,0.55)', fug: 'rgba(40,44,50,0.45)' },
  4: { top: '#7f8793', face: '#50575f', line: 'rgba(24,27,32,0.6)', fug: 'rgba(24,27,32,0.5)' },
  5: { top: '#eee7d4', face: '#c4bba4', line: 'rgba(96,86,64,0.5)', fug: 'rgba(110,98,74,0.4)' },
  6: { top: '#6a717b', face: '#4a4f57', line: 'rgba(16,18,22,0.65)', fug: 'rgba(16,18,22,0.6)' },
  7: { top: '#c4cfdc', face: '#8a96a6', line: 'rgba(40,48,60,0.55)', fug: 'rgba(40,48,60,0.5)' },
  8: { top: '#7a68a0', face: '#4a3a62', line: 'rgba(20,12,34,0.6)', fug: 'rgba(20,12,34,0.55)' }
};
const zuFarbe2 = (st) => ZU_STEIN2[Math.max(2, Math.min(8, st))];
// Risse und zwei Brocken (beschädigt, seit 16.52); cy: Höhe der Risse
function zuRiss2(ctx, cy) {
  ctx.strokeStyle = 'rgba(30,26,22,0.8)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-3, cy - 10);
  ctx.lineTo(-1, cy - 5);
  ctx.lineTo(-4, cy - 1);
  ctx.lineTo(-2, cy + 3);
  ctx.moveTo(4, cy - 7);
  ctx.lineTo(2, cy - 3);
  ctx.lineTo(5, cy + 1);
  ctx.stroke();
  box(ctx, 7, 2, 4, 3, 1, '#6a6258');
  box(ctx, -11, 3, 3, 2.5, 1, '#7a7268');
}
function zuWand2(ctx, mask, st, dmg) {
  const C = zuFarbe2(st);
  const H = [0, 18, 18, 22, 24, 26, 27, 28, 29][st];
  const T = [0, 10, 10, 12, 13, 13, 14, 14, 15][st];
  const h = T / 2;
  const teile = [];
  if (mask & 8) teile.push([-h, -24, T, 16 - h]);
  if (mask & 4) teile.push([-16, -8 - h, 16 - h, T]);
  if (mask & 1) teile.push([h, -8 - h, 16 - h, T]);
  teile.push([-h - 1, -8 - h - 1, T + 2, T + 2, 4]);
  if (mask & 2) teile.push([-h, -8 + h, T, 16 - h]);
  for (const [x, y, w, d, extra] of teile) {
    const HH = H + (extra || 0);
    zuKlotz2(ctx, x, y, w, d, HH, C);
    // Fugen auf der Vorderseite
    const fy = y + d - HH;
    ctx.strokeStyle = C.fug;
    ctx.beginPath();
    ctx.moveTo(x + 1, fy + HH * 0.45);
    ctx.lineTo(x + w - 1, fy + HH * 0.45);
    for (let xx = x + 5 + (extra ? 2 : 0); xx < x + w - 2; xx += 8) {
      ctx.moveTo(xx, fy + 1);
      ctx.lineTo(xx, fy + HH * 0.45);
      ctx.moveTo(xx + 4, fy + HH * 0.45);
      ctx.lineTo(xx + 4, fy + HH - 1);
    }
    ctx.stroke();
    if (st >= 3 && !extra && w > 6 && d > 6) {
      const cx = x + w / 2;
      const cy = y + d / 2;
      box(ctx, cx - 3, cy - HH - 6, 6, 6, 0.5, C.top);
      box(ctx, cx - 3, cy - HH - 2, 6, 2, 0, C.face);
      if (st === 5) box(ctx, cx - 3, cy - HH - 6, 6, 1.5, 0, ZU_GOLD);
      if (st === 6 || st === 7) box(ctx, cx - 3, cy - HH - 6, 6, 1.5, 0, st === 6 ? '#2e3137' : ZU_STAHL);
      if (st === 8) zuKristall2(ctx, cx, cy - HH - 5, 2, 7, '#8a5ad8', ZU_SEELE);
    }
    // Bollwerk: Eisenband · Zitadelle: Goldleiste (seit 16.52) · Eisen, Stahl, Seelenstein (seit 16.53)
    if (st >= 4) box(ctx, x, fy + HH * (st === 5 ? 0.18 : 0.6), w, st === 5 ? 1.5 : 2, 0, [0, 0, 0, 0, '#2e3137', ZU_GOLD, '#25282d', ZU_STAHL, ZU_SEELE][st]);
    if ((st === 6 || st === 7) && w > 6) for (let xx = x + 3; xx < x + w - 2; xx += 6) dot(ctx, xx, fy + HH * 0.3, 0.8, 0.8, st === 6 ? '#8a929c' : '#eef3f8');
    if (st === 8 && w > 6) {
      ctx.strokeStyle = ZU_SEELE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 2, fy + HH * 0.85);
      ctx.lineTo(x + w * 0.4, fy + HH * 0.7);
      ctx.lineTo(x + w * 0.55, fy + HH * 0.9);
      ctx.stroke();
    }
  }
  if (dmg) zuRiss2(ctx, -8 - H * 0.35);
}
function zuSchutt2(ctx, st) {
  if (st === 1) {
    box(ctx, -12, -9, 18, 5, 2, '#7b5a3a');
    box(ctx, -3, -4, 15, 5, 2, '#6f5132');
    box(ctx, 2, -14, 6, 8, 2, '#86643f');
    return;
  }
  const F = zuFarbe(st);
  const c = [F.s, F.f, F.h];
  for (const [x, y, w, h, k] of [[-11, -8, 8, 6, 0], [-2, -11, 9, 7, 1], [6, -6, 7, 5, 2], [-5, -3, 8, 5, 1], [3, -2, 6, 4, 0]]) {
    box(ctx, x, y, w, h, 1.5, c[k]);
    box(ctx, x, y, w, 2, 1, c[2]);
  }
}
function zuTor2(ctx, R) {
  const st = R.st;
  const holz = '#8a6240';
  const C = st === 1 ? { top: '#a8875e', face: '#7b5a3a', line: 'rgba(60,40,24,0.6)' } : zuFarbe2(st);
  const H = st >= 6 ? 30 : st >= 4 ? 28 : st >= 3 ? 26 : 22;
  const blatt = st === 7 ? '#9aa6b6' : st === 8 ? '#3a2e50' : '#4f555e';
  if (R.kap) {
    zuSchutt2(ctx, st);
    box(ctx, -10, -3, 20, 4, 1, darker(holz, 0.1));
    return;
  }
  if (R.quer) {
    zuKlotz2(ctx, -17, -13, 6, 10, H, C);
    // Tür: Bretter von vorn
    const y0 = -3 - (H - 4);
    box(ctx, -11, y0, 22, H - 4, 0, st >= 3 ? blatt : holz);
    if (st === 8) box(ctx, -1, y0 + 2, 2, H - 8, 0, ZU_SEELE);
    ctx.strokeStyle = 'rgba(40,26,14,0.55)';
    ctx.beginPath();
    for (let x = -11 + 3.7; x < 11; x += 3.7) {
      ctx.moveTo(x, y0 + 1);
      ctx.lineTo(x, y0 + H - 5);
    }
    ctx.stroke();
    const band = st === 1 ? '#5e4128' : '#34343a';
    box(ctx, -11, y0 + 3, 22, 2.5, 0, band);
    box(ctx, -11, y0 + H - 10, 22, 2.5, 0, band);
    if (st >= 2) for (let k = 0; k < 5; k++) dot(ctx, -8 + k * 4, y0 + 4.2, 0.9, 0.9, '#d8c08a');
    dot(ctx, 5, y0 + (H - 4) / 2, 1.4, 1.4, '#d8c08a');
    zuKlotz2(ctx, 11, -13, 6, 10, H, C);
    // Sturz über der Tür (nur oben, die Tür bleibt sichtbar)
    if (st >= 2) {
      box(ctx, -17, -13 - (H + 4), 34, 10, 0, C.top);
      box(ctx, -17, -3 - (H + 4), 34, 6, 0, C.face);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.strokeRect(-16.5, -13 - (H + 4) + 0.5, 33, 15);
    }
  } else {
    zuKlotz2(ctx, -6, -24, 12, 6, H, C);
    // Tür von der Seite: ein schmales Brett mit Riegel
    box(ctx, -2, -18 - (H - 6), 4, 20, 1, st >= 3 ? blatt : holz);
    box(ctx, -2, -18 - (H - 6) + 20, 4, H - 6, 0, darker(st >= 3 ? blatt : holz, 0.15));
    zuKlotz2(ctx, -6, 2, 12, 6, H, C);
  }
  if (R.dmg) zuRiss2(ctx, -8 - H * 0.3);
}
// Wachturm in 2D (seit 16.52; Ursprung am Fuß, Kachelmitte bei (0, -8))
function zuTurm2(ctx, R) {
  const st = R.st;
  if (R.kap) {
    zuSchutt2(ctx, st);
    if (st === 1) for (const x of [-9, 6]) box(ctx, x, -14, 4, 7, 1, '#6f5132');
    else zuKlotz2(ctx, -10, -15, 20, 12, 7, zuFarbe2(st));
    return;
  }
  const H = [0, 40, 44, 48, 50, 56][st];
  const top = -8 - H;
  if (st === 1) {
    const holz = '#7b5a3a';
    for (const x of [-11, 7]) box(ctx, x, -15 - H, 4, H, 1.5, '#6f5132');
    ctx.strokeStyle = '#5e4128';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-9, -3);
    ctx.lineTo(9, -1 - H * 0.5);
    ctx.moveTo(9, -3);
    ctx.lineTo(-9, -1 - H * 0.5);
    ctx.moveTo(-9, -1 - H * 0.5);
    ctx.lineTo(9, -1 - H + 2);
    ctx.moveTo(9, -1 - H * 0.5);
    ctx.lineTo(-9, -1 - H + 2);
    ctx.stroke();
    for (const x of [-11, 7]) {
      box(ctx, x, -1 - H, 4, H, 1.5, holz);
      box(ctx, x, -1 - H, 1.5, H, 0, lighter(holz, 0.12));
    }
    box(ctx, -13, top - 9, 26, 16, 0, '#a07850');
    box(ctx, -13, top + 7, 26, 3, 0, '#6f5132');
    box(ctx, -13, top - 1, 26, 2, 0, '#5e4128');
    for (const x of [-13, -1, 11]) box(ctx, x, top - 1, 2, 8, 0, '#5e4128');
    for (const x of [-12, 10]) box(ctx, x, top - 14, 2, 14, 0, '#5e4128');
    poly(ctx, [[-16, top - 12], [0, top - 36], [16, top - 12]], '#7a4a30');
    poly(ctx, [[-16, top - 12], [0, top - 36], [0, top - 12]], lighter('#7a4a30', 0.1));
    box(ctx, -16, top - 13, 32, 2, 0, '#5a3420');
  } else {
    const C = zuFarbe2(st);
    zuKlotz2(ctx, -11, -15, 22, 14, H, C);
    ctx.strokeStyle = C.fug;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 1; k < 4; k++) {
      const y = -1 - (H * k) / 4;
      ctx.moveTo(-10, y);
      ctx.lineTo(10, y);
    }
    ctx.stroke();
    box(ctx, -3, -11, 6, 10, 2, '#3a2a1a');
    if (st < 4) box(ctx, -1, -1 - H * 0.72, 2, 7, 0.5, '#1c1a18');
    if (st >= 4) {
      box(ctx, -11, -1 - H * 0.3, 22, 2, 0, st >= 5 ? ZU_GOLD : '#2e3137');
      box(ctx, -4, -1 - H * 0.74, 8, 13, 0, st >= 5 ? '#2c4f8e' : '#6a1f24');
      box(ctx, -4, -1 - H * 0.74, 8, 1.5, 0, ZU_GOLD);
      box(ctx, -1.5, -1 - H * 0.74 + 5, 3, 3, 0.5, ZU_GOLD);
    }
    if (st === 2) {
      zuKlotz2(ctx, -13, -17 - H, 26, 18, 6, C);
      for (const x of [-12, 10]) box(ctx, x, top - 16, 2, 12, 0, '#6f5132');
      poly(ctx, [[-15, top - 14], [0, top - 38], [15, top - 14]], '#8a4a32');
      poly(ctx, [[-15, top - 14], [0, top - 38], [0, top - 14]], lighter('#8a4a32', 0.1));
    } else {
      zuKlotz2(ctx, -13, -17 - H, 26, 18, 8, C);
      for (const x of [-13, -3.5, 6]) {
        box(ctx, x, 1 - H - 14, 7, 6, 0.5, C.top);
        if (st >= 5) box(ctx, x, 1 - H - 14, 7, 1.5, 0, ZU_GOLD);
      }
      if (st === 3) {
        box(ctx, 9, top - 34, 1.5, 26, 0, '#5e4128');
        poly(ctx, [[10.5, top - 34], [22, top - 30], [10.5, top - 26]], '#b8402a');
      } else if (st === 4) {
        for (const x of [-12, 10]) box(ctx, x, top - 20, 2, 12, 0, '#2e3137');
        poly(ctx, [[-16, top - 18], [0, top - 42], [16, top - 18]], '#3d434e');
        poly(ctx, [[-16, top - 18], [0, top - 42], [0, top - 18]], lighter('#3d434e', 0.1));
      } else {
        box(ctx, -5, top - 16, 10, 5, 2, '#3a3530');
        dot(ctx, 0, top - 19, 4, 4, '#ffb347');
        dot(ctx, 0, top - 20, 2, 2, '#fff0b0');
        box(ctx, -11, top - 30, 1.5, 22, 0, ZU_GOLD);
        poly(ctx, [[-9.5, top - 30], [0, top - 27], [-9.5, top - 24]], '#2c4f8e');
      }
    }
  }
  if (R.dmg) zuRiss2(ctx, -8 - H * 0.45);
}
// Turmarten in 2D (seit 16.53): Frost (heller Stein, Reif, Eiskristall), Feuer (dunkler Stein, Glutrisse, Feuerschale),
// Wasser (Regentonne, Pumpe mit Trog, Sprühbrunnen)
const ZU_FROST2 = { top: '#dbe7f0', face: '#9db0c2', line: 'rgba(50,70,90,0.5)', fug: 'rgba(60,80,100,0.4)' };
const ZU_GLUT2 = { top: '#6b605a', face: '#4b4341', line: 'rgba(20,16,14,0.6)', fug: 'rgba(20,16,14,0.5)' };
function zuKristall2(ctx, x, y, w, h, c, hi) {
  poly(ctx, [[x, y - h], [x + w, y - h * 0.32], [x, y], [x - w, y - h * 0.32]], c);
  poly(ctx, [[x, y - h], [x + w, y - h * 0.32], [x, y]], hi);
}
function zuSteinturm2(ctx, H, C, st, brust) {
  zuKlotz2(ctx, -11, -15, 22, 14, H, C);
  ctx.strokeStyle = C.fug;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let k = 1; k < 4; k++) {
    const y = -1 - (H * k) / 4;
    ctx.moveTo(-10, y);
    ctx.lineTo(10, y);
  }
  ctx.stroke();
  box(ctx, -3, -11, 6, 10, 2, '#3a2a1a');
  if (st === 1) zuKlotz2(ctx, -13, -17 - H, 26, 18, 5, Object.assign({}, C, brust ? { top: brust } : {}));
  else zuKlotz2(ctx, -13, -17 - H, 26, 18, 8, C);
}
function zuFrost2(ctx, R) {
  const st = R.st;
  if (R.kap) {
    zuSchutt2(ctx, 2);
    for (const [x, y, r] of [[-7, -5, -0.6], [5, -3, 0.5], [0, -9, 0.1]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      zuKristall2(ctx, 0, 0, 2.5, 8, '#62c6ee', '#a8ecff');
      ctx.restore();
    }
    return;
  }
  const H = [0, 38, 42, 46, 48, 54][st];
  const top = -8 - H;
  const C = ZU_FROST2;
  zuSteinturm2(ctx, H, C, st, '#f2f8fc');
  box(ctx, -12, -4, 24, 3, 1, '#eef6fb');
  box(ctx, -11, -1 - H, 2, H * 0.5, 0, '#e4eef6');
  if (st < 4) box(ctx, -1, -1 - H * 0.72, 2, 7, 0.5, '#7fd8ff');
  if (st >= 4) {
    box(ctx, -4, -1 - H * 0.74, 8, 13, 0, '#2a5d9a');
    box(ctx, -4, -1 - H * 0.74, 8, 1.5, 0, ZU_SILBER);
    zuKristall2(ctx, 0, -1 - H * 0.74 + 10, 2, 6, '#62c6ee', '#a8ecff');
  }
  if (st >= 5) box(ctx, -11, -1 - H * 0.3, 22, 2, 0, ZU_SILBER);
  if (st >= 2) {
    for (const x of [-13, -3.5, 6]) {
      box(ctx, x, 1 - H - 14, 7, 6, 0.5, C.top);
      box(ctx, x, 1 - H - 14, 7, 2, 0.5, '#f4f9fc');
    }
  }
  if (st >= 3) {
    for (const x of [-11, 11]) zuKristall2(ctx, x, 1 - H - 13, 2, 7 + (st - 3) * 2, '#62c6ee', '#a8ecff');
    for (const x of [-7, 0, 6]) poly(ctx, [[x - 1.5, -1 - H], [x + 1.5, -1 - H], [x, 4 - H]], '#a8ecff');
  }
  // Schale und großer Kristall
  const y0 = top - (st === 1 ? 12 : 15);
  box(ctx, -5, y0 - 2, 10, 4, 1.5, st >= 5 ? ZU_SILBER : '#6c8093');
  zuKristall2(ctx, 0, y0 - 4, 5 + st * 0.6, 18 + st * 2.5, '#62c6ee', '#c8f4ff');
  if (st >= 2) zuKristall2(ctx, 6, y0 - 4, 2.2, 8, '#62c6ee', '#a8ecff');
  if (R.dmg) zuRiss2(ctx, -8 - H * 0.45);
}
function zuFeuer2(ctx, R) {
  const st = R.st;
  if (R.kap) {
    zuSchutt2(ctx, 4);
    for (const [x, y] of [[-3, -7], [4, -5]]) dot(ctx, x, y, 2, 1.5, '#ff7a2a');
    box(ctx, 6, -9, 8, 5, 2, '#2e2a27');
    return;
  }
  const H = [0, 36, 40, 44, 46, 52][st];
  const top = -8 - H;
  const C = ZU_GLUT2;
  zuSteinturm2(ctx, H, C, st);
  ctx.strokeStyle = '#ff7a2a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-7, -1 - H * 0.3);
  ctx.lineTo(-5, -1 - H * 0.42);
  ctx.lineTo(-8, -1 - H * 0.52);
  ctx.moveTo(6, -1 - H * 0.62);
  ctx.lineTo(4, -1 - H * 0.7);
  ctx.lineTo(7, -1 - H * 0.8);
  ctx.stroke();
  if (st < 4) box(ctx, -1, -1 - H * 0.72, 2, 7, 0.5, '#ffa040');
  if (st >= 3) box(ctx, -11, -1 - H * 0.3, 22, 2, 0, st >= 5 ? ZU_GOLD : '#2e3137');
  if (st >= 4) {
    box(ctx, -4, -1 - H * 0.74, 8, 13, 0, '#8a1e1a');
    box(ctx, -4, -1 - H * 0.74, 8, 1.5, 0, ZU_GOLD);
    poly(ctx, [[-2, -1 - H * 0.74 + 11], [0, -1 - H * 0.74 + 4], [2, -1 - H * 0.74 + 11]], '#ffa040');
  }
  if (st >= 2) {
    for (const x of [-13, -3.5, 6]) {
      box(ctx, x, 1 - H - 14, 7, 6, 0.5, C.top);
      if (st >= 5) box(ctx, x, 1 - H - 14, 7, 1.5, 0, ZU_GOLD);
    }
    if (st >= 4) for (const x of [-12, 12]) poly(ctx, [[x - 2, 1 - H - 13], [x, 1 - H - 20], [x + 2, 1 - H - 13]], st >= 5 ? ZU_GOLD : '#2e3137');
  }
  // Feuerschale mit Flammen
  const r = 5 + st;
  const y0 = top - (st === 1 ? 12 : 15);
  for (const x of [-r + 2, r - 2]) box(ctx, x - 1, y0 - 1, 2, 6, 0, '#2a2624');
  box(ctx, -r, y0 - 5, r * 2, 5, 2, st >= 5 ? '#4a3f2c' : '#2e2a27');
  box(ctx, -r, y0 - 5, r * 2, 1.5, 0.5, st >= 5 ? ZU_GOLD : '#4a4440');
  poly(ctx, [[-r + 1, y0 - 5], [-r * 0.5, y0 - 13 - st], [0, y0 - 8], [r * 0.2, y0 - 17 - st * 1.5], [r * 0.6, y0 - 9], [r - 1, y0 - 5]], '#ff6a20');
  poly(ctx, [[-r * 0.45, y0 - 5], [-r * 0.1, y0 - 11 - st], [r * 0.3, y0 - 7], [r * 0.45, y0 - 5]], '#ffd27a');
  if (R.dmg) zuRiss2(ctx, -8 - H * 0.45);
}
function zuWasser2(ctx, R) {
  const st = R.st;
  if (R.kap) {
    oval(ctx, 0, -4, 13, 4, '#3f6f9e');
    for (const [x, y, w] of [[-10, -8, 12], [-2, -5, 13], [3, -10, 9]]) box(ctx, x, y, w, 3, 1, '#6f5132');
    return;
  }
  if (st === 1) {
    box(ctx, -12, -6, 24, 4, 1, '#8c867a');
    box(ctx, -9, -30, 18, 26, 4, '#7b5a3a');
    box(ctx, -9, -30, 5, 26, 2, lighter('#7b5a3a', 0.1));
    for (const y of [-27, -17, -8]) box(ctx, -9.5, y, 19, 2, 0.5, '#3a3d42');
    oval(ctx, 0, -30, 8, 2.5, '#4f93d6');
    oval(ctx, -2, -30.5, 3, 1, '#a8d4f6');
    box(ctx, -1.5, -13, 3, 4, 0.5, '#8a6a3a');
    box(ctx, 7, -12, 7, 8, 2, '#86643f');
    oval(ctx, 10.5, -12, 3.5, 1.2, '#4f93d6');
    box(ctx, -13, -44, 2.5, 40, 0, '#6f5132');
    box(ctx, -13, -44, 15, 2.5, 0, '#6f5132');
    poly(ctx, [[-3, -42], [3, -42], [0, -34]], '#5e4128');
    return;
  }
  if (st === 2) {
    zuKlotz2(ctx, -13, -14, 26, 10, 9, { top: '#a9a396', face: '#8c867a', line: 'rgba(70,66,58,0.5)' });
    box(ctx, -11, -22, 22, 6, 1, '#4f93d6');
    box(ctx, -9, -21.5, 6, 1.5, 0.5, '#a8d4f6');
    box(ctx, -2.5, -48, 5, 28, 1.5, '#2f4a5e');
    box(ctx, -3.5, -52, 7, 5, 2, '#2a3e50');
    poly(ctx, [[2, -42], [9, -38], [8, -36], [2, -39]], '#2a3e50');
    ctx.strokeStyle = '#3a3d42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -50);
    ctx.lineTo(-12, -58);
    ctx.stroke();
    dot(ctx, -12, -58, 2, 2, '#5e4128');
    if (R.dmg) zuRiss2(ctx, -14);
    return;
  }
  oval(ctx, 0, -6, 16, 6, '#9e9686');
  box(ctx, -15, -18, 30, 12, 5, '#c9c2b2');
  oval(ctx, 0, -18, 15, 5, '#e3ddd0');
  oval(ctx, 0, -18, 13, 4, '#4f93d6');
  oval(ctx, -4, -19, 4, 1.2, '#a8d4f6');
  box(ctx, -2.5, -38, 5, 20, 1.5, '#c9c2b2');
  oval(ctx, 0, -38, 8, 3, '#e3ddd0');
  oval(ctx, 0, -38.5, 6.5, 2, '#4f93d6');
  dot(ctx, 0, -42, 2.5, 2.5, ZU_GOLD);
  for (const [x, y] of [[-6, -46], [6, -46], [-3, -49], [3, -49]]) dot(ctx, x, y, 1.2, 1.2, '#a8d4f6');
}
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
  PROP_ART.zhmauer = (ctx, pr) => {
    const R = zuRoof(pr && pr.roof);
    if (R.kap) zuSchutt2(ctx, R.st);
    else if (R.st === 1) zuPalisade2(ctx, R.mask, R.dmg);
    else zuWand2(ctx, R.mask, R.st, R.dmg);
  };
  PROP_ART.zhtor = (ctx, pr) => zuTor2(ctx, zuRoof(pr && pr.roof));
  PROP_ART.zhturm = (ctx, pr) => {
    const R = zuRoof(pr && pr.roof);
    ([zuTurm2, zuFrost2, zuFeuer2, zuWasser2][R.ai] || zuTurm2)(ctx, R);
  };
  PROP_ART.zhtruemmer = (ctx, pr) => {
    const r = String((pr && pr.roof) || 'h10');
    zuTruemmer2(ctx, Math.max(1, Math.min(3, +r[1] || 1)), +r[2] || 0);
  };
  if (typeof PROP_BOUNDS !== 'undefined') {
    PROP_BOUNDS.zhmauer = { x: -20, y: -60, w: 40, h: 72 };
    PROP_BOUNDS.zhtor = { x: -22, y: -64, w: 44, h: 76 };
    PROP_BOUNDS.zhturm = { x: -24, y: -108, w: 48, h: 120 };
    PROP_BOUNDS.zhtruemmer = { x: -26, y: -34, w: 52, h: 44 };
  }
}

// --- Bauen: Werkzeuge Mauer, Tor, Abreißen ---------------------------------------------------------------------------------
// Mauer: drücken und ziehen legt einen Mauerzug (waagerecht und senkrecht verbunden), losgelassen wird gebaut, so weit das
// Gold reicht. Tor: tippen macht aus Mauer ein Tor (oder setzt eines auf eine freie Kachel), auf einem Tor wieder Mauer.
// Abreißen: tippen oder darüberziehen, die Hälfte des Preises kommt zurück.
// Turm (seit 16.52): auf eine freie Kachel tippen baut, einen Turm antippen wählt ihn (Verbessern), ziehen versetzt ihn
const ZUB = { zug: null, wahl: null, art: 0 };
const zuWerte = (st, t) => (t ? ZU.tor.preis : zuStufe(st).preis);
const zuWsVon = (p) => (typeof zhWs === 'function' ? zhWs(p) : 1);
const zuTurmMax = (p) => ZU.turm.max[Math.max(1, Math.min(ZU.turm.max.length, zuWsVon(p))) - 1];
const zuWasserMax = (p) => ZU.wasserMax[Math.max(1, Math.min(ZU.wasserMax.length, zuWsVon(p))) - 1];
// Wert eines Turms (seit 16.53 je Art): alle Stufen bis zur jetzigen
const zuTurmWert = (c) => zuTArt(c).stufen.slice(0, zuTSt(c)).reduce((a, T) => a + T.preis, 0);
const zuTurmZahl = (Z, wasser) => (Z.turm || []).filter((e) => zuIstWasser(e[2]) === wasser).length;
const zuIstTurmWz = (wz) => wz === 'turm' || wz === 'wasser';
const zuAnteil = (h) => (h == null ? 1 : h / 100);
const zuTurmAt = (Z, x, y) => (Z.turm || []).findIndex(([a, b]) => a === x && b === y);
function zuZaehlen(m) {
  let tore = 0;
  for (const e of m) if (e[2]) tore++;
  return { mauer: m.length - tore, tore };
}
function zuBauHud(p) {
  if (ZHB.werkzeug === 'ziehen' && !ZHB.an) return null;
  const Z = zhState(p);
  const st = Z.ms || 1;
  const S = zuStufe(st);
  const N = ZU.stufen[st];
  const z = zuZaehlen(Z.mauer || []);
  const nt = zuTurmZahl(Z, false);
  const nw = zuTurmZahl(Z, true);
  const tmax = zuTurmMax(p);
  const wmax = zuWasserMax(p);
  const wz = ZHB.werkzeug;
  const ws = zuWsVon(p);
  const sg = Z.siege || 0;
  // seit 16.52 „Verbessern“ mit dem Namen der nächsten Stufe; seit 16.53 brauchen Eisen, Stahl und Seelenstein auch
  // abgewehrte Überfälle (sieg)
  const auf = !N ? `<small class="zb-klein">Höchste Stufe: ${zhEsc(S.name)}</small>`
    : ws < N.ws ? `<small class="zb-klein">${zhEsc(N.name)} ab Wohnstufe ${N.ws}</small>`
      : sg < (N.sieg || 0) ? `<small class="zb-klein">${zhEsc(N.name)} nach ${N.sieg} abgewehrten Überfällen (${sg}/${N.sieg})</small>`
        : `<button type="button" data-zu="aus"${p.gold >= N.auf ? '' : ' disabled'}>Verbessern: ${zhEsc(N.name)} · ${zhGold(N.auf)} Gold</button>`;
  const knopf = (id, t) => `<button type="button" data-zu="${id}" class="${wz === id ? 'zu-an' : ''}">${t}</button>`;
  const oben = `<div class="zh-b zu-wz">${knopf('ziehen', 'Verschieben')}${knopf('mauer', 'Mauer')}${knopf('tor', 'Tor')}${knopf('turm', 'Turm')}${knopf('wasser', 'Wasser')}${knopf('abriss', 'Abreißen')}</div>`;
  // gewählter Turm oder Wasserspender: Stufe, Reichweite und Verbessern
  const wi = ZUB.wahl ? (Z.turm || []).findIndex(([x, y]) => x + ',' + y === ZUB.wahl) : -1;
  if (wi < 0) ZUB.wahl = null;
  const TW = wi >= 0 ? Z.turm[wi] : null;
  const TA = TW ? zuTArt(TW[2]) : null;
  const TN = TW ? TA.stufen[zuTSt(TW[2])] : null;
  let zeile = '';
  let tk = '';
  let arten = '';
  const zug = ZUB.zug;
  if (wz === 'mauer') zeile = zug ? `${zug.ok.length} Stück · ${zhGold(zug.ok.length * S.preis)} Gold` : `${zhEsc(S.name)} · ${S.preis} Gold je Stück · ziehen zum Bauen`;
  else if (wz === 'tor') zeile = `Tor · ${zhGold(ZU.tor.preis)} Gold · auf eine Mauer tippen (Plünderer kommen nicht durch, du schon)`;
  else if (wz === 'abriss') zeile = 'Mauer, Tor, Turm oder Wasserspender antippen · die Hälfte kommt zurück (bei Schaden weniger)';
  else if (zuIstTurmWz(wz)) {
    const wasser = wz === 'wasser';
    // Turmart wählen (seit 16.53): Pfeil, Frost, Feuer
    if (!wasser) {
      arten = '<div class="zh-b zu-arten">' + [0, 1, 2].map((ai) => {
        const A = ZU.arten[ai];
        const ab = A.stufen[0].ws;
        return ws < ab ? `<button type="button" disabled title="ab Wohnstufe ${ab}">${A.kurz} · ab Wohnstufe ${ab}</button>`
          : `<button type="button" data-zu="art${ai}" class="${(ZUB.art || 0) === ai ? 'zu-an' : ''}">${A.kurz}</button>`;
      }).join('') + '</div>';
    }
    if (TW) {
      const T = zuTDef(TW[2]);
      const was = zuIstWasser(TW[2]) ? `gießt ${String(T.giess).replace('.', ',')} Kacheln weit` : `${String(T.reich).replace('.', ',')} Kacheln weit`;
      zeile = `${zhEsc(T.name)} (Stufe ${zuTSt(TW[2])}) · ${was}${TW[3] != null ? ` · ${TW[3]} % heil` : ''} · ziehen zum Versetzen`;
      tk = !TN ? '<small class="zb-klein">Höchste Stufe</small>' : ws >= TN.ws ? `<button type="button" data-zu="turmauf"${p.gold >= TN.preis ? '' : ' disabled'}>Verbessern: ${zhEsc(TN.name)} · ${zhGold(TN.preis)} Gold</button>`
        : `<small class="zb-klein">${zhEsc(TN.name)} ab Wohnstufe ${TN.ws}</small>`;
    } else if (wasser) {
      const T = ZU.arten[3].stufen[0];
      zeile = nw >= wmax ? `Höchstens ${wmax} Wasserspender bei Wohnstufe ${ws} · einen antippen zum Verbessern`
        : `${zhEsc(T.name)} · ${zhGold(T.preis)} Gold · gießt Beete bis ${String(T.giess).replace('.', ',')} Kacheln weit · auf eine freie Kachel tippen`;
    } else if (nt >= tmax) zeile = `Höchstens ${tmax} Türme bei Wohnstufe ${ws} · einen Turm antippen zum Verbessern`;
    else {
      const A = ZU.arten[ZUB.art || 0];
      const T = A.stufen[0];
      zeile = `${zhEsc(T.name)} · ${zhGold(T.preis)} Gold · ${zhEsc(A.text)} · auf eine freie Kachel tippen`;
    }
  }
  // Reparieren (seit 16.52): auch im Bauen-Modus
  const SD = zuSchaden(p);
  const rep = SD.summe ? `<button type="button" data-zu="rep">Reparieren · ${zhGold(SD.summe)} Gold</button>` : '';
  const turmWz = zuIstTurmWz(wz);
  const unten = wz === 'ziehen' ? (rep ? `<div class="zh-b">${rep}</div>` : '')
    : arten + `<div class="zh-l zu-klein">Mauern ${z.mauer}/${ZU.max} · Tore ${z.tore}/${ZU.maxTore} · Türme ${nt}/${tmax} · Wasser ${nw}/${wmax}</div>` +
      ((turmWz ? tk : auf) || rep ? `<div class="zh-b">${turmWz ? tk : auf}${rep}</div>` : '');
  return {
    key: [wz, st, z.mauer, z.tore, nt, nw, tmax, wmax, ZUB.art || 0, zug ? zug.ok.length + ':' + zug.bad : '', N && p.gold >= N.auf ? 1 : 0, ws, sg, TW ? TW.join(':') : '',
      TN && p.gold >= TN.preis ? 1 : 0, SD.summe].join(','),
    oben, unten, zeile, ohneBeet: wz !== 'ziehen'
  };
}
function zuWerkzeug(wz) {
  if (!ZHB.an || ZHB.griff) return;
  // Turmart gewählt (seit 16.53): bleibt beim Werkzeug „Turm“
  const m = /^art(\d)$/.exec(wz || '');
  if (m) {
    ZUB.art = Math.max(0, Math.min(2, +m[1]));
    ZUB.wahl = null;
    zh.key = '';
    zbGitterMalen();
    return;
  }
  ZHB.werkzeug = wz;
  ZUB.zug = null;
  ZUB.wahl = null;
  zh.key = '';
  if (renderer && renderer.canvas) renderer.canvas.style.cursor = wz === 'ziehen' ? '' : 'crosshair';
  zbGitterMalen();
}
// Kacheln vom letzten Punkt zum neuen, waagerecht und senkrecht verbunden (Bresenham mit Ecken)
function zuLinie(a, b) {
  const out = [];
  let [x, y] = a;
  const [x1, y1] = b;
  const dx = Math.abs(x1 - x);
  const dy = Math.abs(y1 - y);
  const sx = x < x1 ? 1 : -1;
  const sy = y < y1 ? 1 : -1;
  let err = dx - dy;
  let guard = 0;
  while ((x !== x1 || y !== y1) && guard++ < 200) {
    const e2 = 2 * err;
    if (e2 > -dy && (dx >= dy || e2 >= dx)) { err -= dy; x += sx; } else { err += dx; y += sy; }
    out.push([x, y]);
  }
  return out;
}
function zuKachelAus(e) {
  const q = zbWelt(e);
  return q ? [Math.floor(q.fx), Math.floor(q.fy)] : null;
}
function zuZugPlus(ox, oy) {
  const zug = ZUB.zug;
  const k = ox + ',' + oy;
  if (zug.seen.has(k)) return;
  zug.seen.add(k);
  const B = zuBelegt(ZHB.s);
  if (B && B.has(k)) return;
  const Z = zhState(game.player);
  const S = zuStufe(Z.ms || 1);
  const frei = ZU.max - zuZaehlen(Z.mauer || []).mauer;
  if (zuKachelOk(ZHB.s, ox, oy) && zug.ok.length < frei && (zug.ok.length + 1) * S.preis <= game.player.gold) zug.ok.push([ox, oy]);
  else {
    zug.nein.push([ox, oy]);
    zug.bad++;
  }
}
function zuDown(e) {
  if (!ZHB.an || ZHB.griff || ZHB.werkzeug === 'ziehen' || !renderer || e.target !== renderer.canvas) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (zbEigenesTal() !== ZHB.s || (ZUL && ZUL.s === ZHB.s && ZUL.ph !== 'warte')) return;
  const t = zuKachelAus(e);
  if (!t) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  try { renderer.canvas.setPointerCapture(e.pointerId); } catch (err) { /* Finger schon weg */ }
  ZUB.zug = { id: e.pointerId, last: t, ok: [], nein: [], bad: 0, seen: new Set(), wz: ZHB.werkzeug, von: null };
  if (ZHB.werkzeug === 'mauer') zuZugPlus(t[0], t[1]);
  else ZUB.zug.ok.push(t);
  // Turm und Wasserspender: darauf gedrückt wird er gewählt bzw. versetzt
  if (zuIstTurmWz(ZHB.werkzeug) && zuTurmAt(zhState(game.player), t[0], t[1]) >= 0) ZUB.zug.von = t;
  zh.key = '';
  zbGitterMalen();
}
function zuMove(e) {
  const zug = ZUB.zug;
  if (!zug || e.pointerId !== zug.id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const t = zuKachelAus(e);
  if (!t || (t[0] === zug.last[0] && t[1] === zug.last[1])) return;
  const neu = zuLinie(zug.last, t);
  zug.last = t;
  if (zug.wz === 'mauer') {
    for (const [x, y] of neu) zuZugPlus(x, y);
  } else if (zug.wz === 'abriss') {
    for (const [x, y] of neu) if (!zug.ok.some(([a, b]) => a === x && b === y)) zug.ok.push([x, y]);
  } else if (zuIstTurmWz(zug.wz) && zug.von) zug.ok = [t];
  else return;
  zh.key = '';
  zbGitterMalen();
}
function zuUp(e) {
  const zug = ZUB.zug;
  if (!zug || e.pointerId !== zug.id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  ZUB.zug = null;
  if (e.type === 'pointerup') {
    if (zug.wz === 'mauer') zuMauernBauen(zug.ok);
    else if (zug.wz === 'tor') zuTorSetzen(zug.ok[0]);
    else if (zug.wz === 'abriss') zuAbreissen(zug.ok);
    else if (zuIstTurmWz(zug.wz)) zuTurmTippen(zug);
  }
  zh.key = '';
  zbGitterMalen();
}
function zuNeuStellen(s = ZHB.s) {
  if (typeof zuAnwenden === 'function') zuAnwenden(s);
  zh.key = '';
  zh.showKey = '';
  zhShowUpdate();
  if (typeof saveGame === 'function') saveGame();
}
function zuFunken(ox, oy, farben, n = 10, s = ZHB.s) {
  const R = zhRect(s);
  if (typeof particles === 'function') particles((R.cx + ox + 0.5) * TILE, (R.cy + oy + 0.6) * TILE, { count: n, color: farben, angle: -Math.PI / 2, spread: 2.6, speed: [16, 46], life: [0.35, 0.8], size: [1.4, 2.8], drag: 1.8, jitter: 12 });
}
function zuMauernBauen(liste) {
  const p = game.player;
  const Z = zhState(p);
  const S = zuStufe(Z.ms || 1);
  const neu = [];
  for (const [x, y] of liste) {
    if (p.gold < S.preis || zuZaehlen(Z.mauer).mauer + neu.length >= ZU.max) break;
    if (!zuKachelOk(ZHB.s, x, y)) continue;
    p.gold -= S.preis;
    neu.push([x, y, 0]);
  }
  if (!neu.length) {
    zhMsg(p.gold < S.preis ? `Zu wenig Gold – ein Stück ${S.name} kostet ${S.preis} Gold.` : 'Hier kann keine Mauer stehen.');
    return;
  }
  Z.mauer = (Z.mauer || []).concat(neu);
  for (const [x, y] of neu) zuFunken(x, y, ['#c8b896', '#8e8270', '#fff2d0'], 6);
  if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
  zuNeuStellen();
}
function zuTorSetzen(t) {
  if (!t) return;
  const p = game.player;
  const Z = zhState(p);
  const [x, y] = t;
  const i = (Z.mauer || []).findIndex(([a, b]) => a === x && b === y);
  const z = zuZaehlen(Z.mauer || []);
  if (i >= 0 && Z.mauer[i][2]) {
    // Tor wieder zu Mauer (die Hälfte des Torpreises zurück; der Schaden bleibt)
    Z.mauer[i] = zuMitH([x, y, 0], Z.mauer[i][3]);
    p.gold += Math.round(ZU.tor.preis * ZU.rueck);
    zhMsg('Das Tor ist wieder eine Mauer.');
  } else {
    if (z.tore >= ZU.maxTore) return zhMsg(`Höchstens ${ZU.maxTore} Tore je Tal.`);
    if (p.gold < ZU.tor.preis) return zhMsg(`Zu wenig Gold – ein Tor kostet ${zhGold(ZU.tor.preis)} Gold.`);
    const B = zuBelegt(ZHB.s);
    if (i < 0 && ((B && B.has(x + ',' + y)) || !zuKachelOk(ZHB.s, x, y))) return zhMsg('Hier kann kein Tor stehen.');
    p.gold -= ZU.tor.preis;
    if (i >= 0) Z.mauer[i] = zuMitH([x, y, 1], Z.mauer[i][3]);
    else Z.mauer.push([x, y, 1]);
    zhMsg('Tor gebaut · du und deine Gäste gehen hindurch, Plünderer nicht.');
  }
  zuFunken(x, y, ['#a07850', '#d8c8a0', '#fff2d0'], 12);
  if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
  zuNeuStellen();
}
function zuAbreissen(liste) {
  const p = game.player;
  const Z = zhState(p);
  const weg = new Set(liste.map(([x, y]) => x + ',' + y));
  let geld = 0;
  let n = 0;
  // zurück kommt die Hälfte – bei beschädigten Stücken entsprechend weniger, für Schutt nichts (seit 16.52)
  Z.mauer = (Z.mauer || []).filter(([x, y, t, h]) => {
    if (!weg.has(x + ',' + y)) return true;
    geld += Math.round(zuWerte(Z.ms || 1, t) * ZU.rueck * zuAnteil(h));
    n++;
    zuFunken(x, y, ['#8e8270', '#6a5a48', '#c8b896'], 8);
    return false;
  });
  Z.turm = (Z.turm || []).filter(([x, y, st, h]) => {
    if (!weg.has(x + ',' + y)) return true;
    geld += Math.round(zuTurmWert(st) * ZU.rueck * zuAnteil(h));
    if (ZUB.wahl === x + ',' + y) ZUB.wahl = null;
    n++;
    zuFunken(x, y, ['#8e8270', '#6a5a48', '#c8b896'], 14);
    return false;
  });
  if (!n) return;
  p.gold += geld;
  if (geld && typeof addText === 'function') addText(p.x + 12, p.y - 44, '+' + zhGold(geld) + ' Gold', 'gold');
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.25 }, 'item');
  zuNeuStellen();
}
function zuAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  const N = ZU.stufen[Z.ms || 1];
  if (!N) return;
  const ws = typeof zhWs === 'function' ? zhWs(p) : 1;
  if (ws < N.ws) return zhMsg(`${N.name} gibt es ab Wohnstufe ${N.ws}.`);
  if ((Z.siege || 0) < (N.sieg || 0)) return zhMsg(`${N.name} gibt es nach ${N.sieg} abgewehrten Überfällen (bisher ${Z.siege || 0}).`);
  if (p.gold < N.auf) return zhMsg(`Zu wenig Gold – ${N.name} kostet ${zhGold(N.auf)} Gold.`);
  p.gold -= N.auf;
  Z.ms = (Z.ms || 1) + 1;
  const fk = Z.ms >= 8 ? ['#b98cff', '#e0c8ff', '#fff2d0'] : Z.ms >= 6 ? ['#c8d2de', '#8a96a6', '#fff2d0'] : ['#d8d2c4', '#9aa1ac', '#fff2d0'];
  for (const [x, y] of Z.mauer || []) zuFunken(x, y, fk, 4);
  if (typeof ui !== 'undefined' && ui.banner) ui.banner('Mauern ausgebaut', `${N.name} · ${N.hp} Treffer je Stück`);
  if (typeof anTon === 'function') anTon('stufe', { vol: 0.35 }, 'item');
  zh.key = '';
  zuNeuStellen();
}

// --- Türme bauen, wählen, versetzen, verbessern (seit 16.52) ---------------------------------------------------------------
function zuTurmFrei(s, x, y) {
  const B = zuBelegt(s);
  return !(B && B.has(x + ',' + y)) && zuKachelOk(s, x, y);
}
function zuTurmTippen(zug) {
  const t = zug.ok[0];
  if (!t) return;
  if (zug.von) {
    if (zug.von[0] === t[0] && zug.von[1] === t[1]) {
      ZUB.wahl = t[0] + ',' + t[1];
      return;
    }
    return zuTurmVersetzen(zug.von, t);
  }
  zuTurmBauen(t[0], t[1]);
}
function zuTurmBauen(x, y) {
  const p = game.player;
  const Z = zhState(p);
  // seit 16.53: die gewählte Turmart bzw. (Werkzeug „Wasser“) ein Wasserspender
  const wasser = ZHB.werkzeug === 'wasser';
  const ai = wasser ? 3 : Math.max(0, Math.min(2, ZUB.art || 0));
  const A = ZU.arten[ai];
  const T = A.stufen[0];
  const ws = zuWsVon(p);
  if (ws < T.ws) return zhMsg(`${A.name} gibt es ab Wohnstufe ${T.ws}.`);
  const max = wasser ? zuWasserMax(p) : zuTurmMax(p);
  const alle = wasser ? ZU.wasserMax : ZU.turm.max;
  if (zuTurmZahl(Z, wasser) >= max) return zhMsg(`Höchstens ${max} ${wasser ? 'Wasserspender' : 'Türme'} bei deiner Wohnstufe${max < alle[alle.length - 1] ? ' – mit der nächsten Wohnstufe mehr' : ''}.`);
  if (p.gold < T.preis) return zhMsg(`Zu wenig Gold – ${T.name} kostet ${zhGold(T.preis)} Gold.`);
  if (!zuTurmFrei(ZHB.s, x, y)) return zhMsg(wasser ? 'Hier kann kein Wasserspender stehen.' : 'Hier kann kein Turm stehen.');
  p.gold -= T.preis;
  Z.turm = (Z.turm || []).concat([[x, y, zuTCode(ai, 1)]]);
  ZUB.wahl = x + ',' + y;
  zuFunken(x, y, wasser ? ['#9fd8ff', '#e8f6ff', '#c8b896'] : ai === 1 ? ['#bfe8ff', '#e8f6ff', '#c8b896'] : ai === 2 ? ['#ffb347', '#ffd36a', '#c8b896'] : ['#c8b896', '#8e8270', '#fff2d0'], 14);
  if (typeof anTon === 'function') anTon(wasser ? 'wasser' : 'amboss', { vol: 0.3, clip: 0 }, 'item');
  zhMsg(wasser ? `${T.name} gebaut · gießt die Beete bis ${String(T.giess).replace('.', ',')} Kacheln weit.`
    : `${T.name} gebaut · ${A.text} – bis ${String(T.reich).replace('.', ',')} Kacheln weit, auch über Mauern.`);
  zuNeuStellen();
}
function zuTurmVersetzen(von, nach) {
  const Z = zhState(game.player);
  const i = zuTurmAt(Z, von[0], von[1]);
  if (i < 0) return;
  if (!zuTurmFrei(ZHB.s, nach[0], nach[1])) return zhMsg('Dort kann der Turm nicht stehen.');
  Z.turm[i] = [nach[0], nach[1]].concat(Z.turm[i].slice(2));
  ZUB.wahl = nach[0] + ',' + nach[1];
  zuFunken(nach[0], nach[1], ['#c8b896', '#8e8270', '#fff2d0'], 10);
  if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
  zuNeuStellen();
}
function zuTurmAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  const i = ZUB.wahl ? (Z.turm || []).findIndex(([x, y]) => x + ',' + y === ZUB.wahl) : -1;
  if (i < 0) return zhMsg('Erst einen Turm antippen.');
  const e = Z.turm[i];
  const N = zuTArt(e[2]).stufen[zuTSt(e[2])];
  if (!N) return zhMsg(zuIstWasser(e[2]) ? 'Der Wasserspender hat schon die höchste Stufe.' : 'Der Turm hat schon die höchste Stufe.');
  const ws = typeof zhWs === 'function' ? zhWs(p) : 1;
  if (ws < N.ws) return zhMsg(`${N.name} gibt es ab Wohnstufe ${N.ws}.`);
  if (p.gold < N.preis) return zhMsg(`Zu wenig Gold – ${N.name} kostet ${zhGold(N.preis)} Gold.`);
  p.gold -= N.preis;
  // der Ausbau macht den Turm auch wieder heil
  Z.turm[i] = [e[0], e[1], zuTCode(zuTAi(e[2]), zuTSt(e[2]) + 1)];
  zuFunken(e[0], e[1], ['#d8d2c4', '#ffd27a', '#fff2d0'], 16);
  if (zuIstWasser(e[2])) zuBanner('Wasserspender verbessert', `${N.name} · gießt ${String(N.giess).replace('.', ',')} Kacheln weit`);
  else zuBanner('Turm verbessert', `${N.name} · ${String(N.reich).replace('.', ',')} Kacheln weit · ${N.hp} Treffer`);
  if (typeof anTon === 'function') anTon('stufe', { vol: 0.35 }, 'item');
  zuNeuStellen();
}

// --- Schaden und Reparatur (seit 16.52) ----------------------------------------------------------------------------------
// Was ist kaputt und was kostet es? Reihenfolge: Haus, Türme, dann eingeschlagene vor beschädigten Mauern und Toren
function zuSchaden(p) {
  const Z = zhState(p);
  const ws = typeof zhWs === 'function' ? zhWs(p) : 1;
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
    if (e[3] == null) return;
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
  if (SD.haus < 100) t.push(SD.haus <= 0 ? 'Haus zerstört' : `Haus ${SD.haus} %`);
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
    E.length = 3;
    zuFunken(E[0], E[1], ['#e8dcc0', '#c8b896', '#fff2d0'], 6, s);
  }
  if (!n) return zhMsg(`Zu wenig Gold – die Reparatur kostet ${zhGold(SD.summe)} Gold.`);
  if (typeof addText === 'function') addText(p.x + 12, p.y - 44, '−' + zhGold(bezahlt) + ' Gold', 'gold');
  if (typeof anTon === 'function') anTon('amboss', { vol: 0.4, clip: 1 }, 'item');
  zhMsg(offen ? `Repariert für ${zhGold(bezahlt)} Gold – für den Rest reicht das Gold nicht.` : `Alles repariert · ${zhGold(bezahlt)} Gold.`);
  zuNeuStellen(s);
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => { try { zuDown(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  window.addEventListener('pointermove', (e) => { try { zuMove(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  window.addEventListener('pointerup', (e) => { try { zuUp(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  window.addEventListener('pointercancel', (e) => { try { zuUp(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  // Knöpfe der Anzeige (data-zu): Werkzeuge und Ausbau
  window.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('#zhHud [data-zu]') : null;
    if (!b) return;
    e.stopPropagation();
    const id = b.dataset.zu;
    if (id === 'aus') zuAusbauen();
    else if (id === 'rep') zuReparieren();
    else if (id === 'turmauf') zuTurmAusbauen();
    else zuWerkzeug(id);
  }, true);
}
// Raster: Mauern (blaugrau), Tore (orange), der Zug (grün/rot) und beim Abreißen die gewählten Stücke (rot)
function zuGitterMalen(g, R, K) {
  const s = ZHB.s;
  const Z = zhState(game.player);
  const zug = ZUB.zug;
  const wz = ZHB.werkzeug;
  if (wz === 'mauer' || wz === 'tor' || zuIstTurmWz(wz)) {
    // Wege: dort dürfen Mauern auch stehen (das Raster der Stücke lässt sie frei)
    for (let y = 0; y < R.h; y++) {
      for (let x = 0; x < R.w; x++) {
        const ox = R.x + x - R.cx;
        const oy = R.y + y - R.cy;
        if (zhKachelFrei(s, ox, oy, null) || !zuKachelOk(s, ox, oy)) continue;
        const B = zuBelegt(s);
        if (B && B.has(ox + ',' + oy)) continue;
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.fillRect(x * K + 1, y * K + 1, K - 2, K - 2);
        g.strokeStyle = 'rgba(255,255,255,0.26)';
        g.lineWidth = 1;
        g.strokeRect(x * K + 1.5, y * K + 1.5, K - 3, K - 3);
      }
    }
  }
  const abr = zug && zug.wz === 'abriss' ? new Set(zug.ok.map(([a, b]) => a + ',' + b)) : null;
  for (const [ox, oy, t, h] of Z.mauer || []) {
    const x = (ox + R.cx - R.x) * K;
    const y = (oy + R.cy - R.y) * K;
    const rot = abr && abr.has(ox + ',' + oy);
    // eingeschlagen (Schutt, seit 16.52): braun mit hellrotem Rand
    const weg = h === 0;
    g.fillStyle = rot ? 'rgba(240,70,60,0.6)' : weg ? 'rgba(120,96,80,0.55)' : t ? 'rgba(255,160,60,0.55)' : 'rgba(150,170,200,0.5)';
    g.fillRect(x + 1, y + 1, K - 2, K - 2);
    g.strokeStyle = rot ? 'rgba(255,190,180,1)' : weg ? 'rgba(255,150,120,0.95)' : t ? 'rgba(255,214,150,0.95)' : 'rgba(210,222,240,0.9)';
    g.lineWidth = 1.5;
    g.strokeRect(x + 1.5, y + 1.5, K - 3, K - 3);
  }
  // Türme (seit 16.52): violett, Frost hellblau, Feuer orange, Wasserspender blau (seit 16.53); der gewählte golden mit
  // seiner Reichweite; beim Versetzen das Ziel grün oder rot
  const FARBE = [['rgba(176,124,226,0.55)', 'rgba(225,200,255,0.95)'], ['rgba(120,200,255,0.55)', 'rgba(210,240,255,0.95)'],
    ['rgba(240,140,60,0.55)', 'rgba(255,215,170,0.95)'], ['rgba(60,130,230,0.55)', 'rgba(170,210,255,0.95)']];
  for (const [ox, oy, c, h] of Z.turm || []) {
    const k = ox + ',' + oy;
    const x = (ox + R.cx - R.x) * K;
    const y = (oy + R.cy - R.y) * K;
    const rot = abr && abr.has(k);
    const wahl = ZUB.wahl === k || !!(zug && zug.von && zug.von[0] === ox && zug.von[1] === oy);
    const F = FARBE[zuTAi(c)];
    g.fillStyle = rot ? 'rgba(240,70,60,0.6)' : wahl ? 'rgba(255,215,90,0.6)' : h === 0 ? 'rgba(120,96,80,0.55)' : F[0];
    g.fillRect(x + 1, y + 1, K - 2, K - 2);
    g.strokeStyle = rot ? 'rgba(255,190,180,1)' : wahl ? 'rgba(255,240,180,1)' : F[1];
    g.lineWidth = wahl ? 2.5 : 1.5;
    g.strokeRect(x + 1.5, y + 1.5, K - 3, K - 3);
    // Reichweite des gewählten (Wasserspender: wie weit er gießt): die Kacheln darin leicht getönt (kein Ring am Boden)
    if (wahl && ZUB.wahl === k) {
      const T = zuTDef(c);
      const r = zuIstWasser(c) ? T.giess : T.reich;
      const n = Math.ceil(r);
      g.fillStyle = zuIstWasser(c) ? 'rgba(120,190,255,0.16)' : 'rgba(255,230,150,0.13)';
      for (let dy = -n; dy <= n; dy++) {
        for (let dx = -n; dx <= n; dx++) {
          if ((dx || dy) && Math.hypot(dx, dy) <= r) g.fillRect(x + dx * K + 1, y + dy * K + 1, K - 2, K - 2);
        }
      }
    }
  }
  if (zug && zuIstTurmWz(zug.wz) && zug.von && zug.ok[0] && (zug.ok[0][0] !== zug.von[0] || zug.ok[0][1] !== zug.von[1])) {
    const [ox, oy] = zug.ok[0];
    const ok = zuTurmFrei(s, ox, oy);
    const x = (ox + R.cx - R.x) * K;
    const y = (oy + R.cy - R.y) * K;
    g.fillStyle = ok ? 'rgba(70,225,110,0.6)' : 'rgba(240,70,60,0.5)';
    g.fillRect(x, y, K, K);
    g.strokeStyle = ok ? 'rgba(190,255,205,1)' : 'rgba(255,185,175,1)';
    g.lineWidth = 2;
    g.strokeRect(x + 1, y + 1, K - 2, K - 2);
  }
  if (zug && zug.wz === 'mauer') {
    for (const [list, ok] of [[zug.ok, true], [zug.nein, false]]) {
      for (const [ox, oy] of list) {
        const x = (ox + R.cx - R.x) * K;
        const y = (oy + R.cy - R.y) * K;
        g.fillStyle = ok ? 'rgba(70,225,110,0.6)' : 'rgba(240,70,60,0.5)';
        g.fillRect(x, y, K, K);
        g.strokeStyle = ok ? 'rgba(190,255,205,1)' : 'rgba(255,185,175,1)';
        g.lineWidth = 2;
        g.strokeRect(x + 1, y + 1, K - 2, K - 2);
      }
    }
  }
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
// bepflanzte Beete (Kacheln ab der Mitte des Tals) – dorthin ziehen die Plünderer
function zuBeeteListe(s, Z) {
  const R = zhRect(s);
  const out = [];
  if (!ZH.beete || !Array.isArray(Z.beet)) return out;
  for (let i = 0; i < Z.beet.length; i++) {
    if (!Z.beet[i] || !zhBeetDa(i, Z.plus)) continue;
    const B = zhBeetAt(s, i);
    out.push([i, B.tx - R.cx, B.ty - R.cy]);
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
function zuStarten(p, Z, s) {
  // seit 16.52 mit Türmen (tu), dem Leben des Hauses (hh) und der Wohnstufe (ws, für die Treffer des Hauses)
  const d = { s, n: Z.welle || 1, l: p.level, m: Z.mauer || [], ms: Z.ms || 1, b: zuBeeteListe(s, Z), g: zh.gaeste ? [...zh.gaeste.keys()].slice(0, 8) : [],
    tu: Z.turm || [], hh: Number.isInteger(Z.hausHp) ? Z.hausHp : 100, ws: typeof zhWs === 'function' ? zhWs(p) : 1 };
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
  }
}
function zuLaufBeginnt(n, gesamt, dirs) {
  if (!ZUL) return;
  ZUL.ph = 'lauf';
  ZUL.n = n;
  ZUL.rest = gesamt;
  ZUL.gesamt = gesamt;
  ZUL.endAt = Date.now() + ZU.dauer * 1000;
  ZUL.seen = Date.now();
  const von = (dirs || ['S']).map((k) => zuRichtungName[k] || k).join(', ');
  zuBanner('Überfall!', `Welle ${n} · ${gesamt} Plünderer aus ${von}`);
  zh.key = '';
}
// Ende beim Besitzer (allein, als Host oder vom Host gemeldet); dat: der Stand vom Host ('zue' mit wm, hh)
function zuEnde(win, why, n, dat) {
  const L = ZUL;
  ZUL = null;
  const p = game.player;
  if (!L || !p) return;
  const Z = zhState(p);
  Z.ueb = Date.now();
  Z.uebMeld = 0;
  // seit 16.52 bleibt der Schaden: eingeschlagene Stücke liegen als Schutt da, beschädigte behalten ihren Stand
  zuSchadenMerken(Z, L, dat);
  const SD = zuSchaden(p);
  const schaden = SD.summe ? ` Schaden: ${zuSchadenText(SD)} · Reparieren kostet ${zhGold(SD.summe)} Gold (im Tal: „Reparieren“).` : '';
  if (win) {
    const w = n || L.n || Z.welle || 1;
    const lv = Math.max(1, Math.min(p.level + 3, p.level - 2 + Math.floor(w / 3)));
    const st = monsterStats(lv);
    // seit 16.52 mehr, die Wellen sind größer
    const gold = Math.round(((st.gold[0] + st.gold[1]) / 2) * (4 + 1.5 * w) + 3 * lv);
    const xp = Math.max(1, Math.round(st.xp * (3 + w) * (typeof MOB_XP_MUL !== 'undefined' ? MOB_XP_MUL : 1)));
    p.gold += gold;
    if (typeof ui !== 'undefined' && ui.loot && typeof lootIconUrl === 'function') ui.loot('Gold', gold, lootIconUrl('gold'), '#ffd96a');
    if (typeof gainXp === 'function') gainXp(xp);
    Z.welle = Math.max(Z.welle || 1, w + 1);
    Z.siege = (Z.siege || 0) + 1;
    zuBanner('Überfall abgewehrt!', `Welle ${w} · +${zhGold(gold)} Gold · +${zhGold(xp)} Erfahrung`);
    zuChat(`Überfall abgewehrt – Welle ${w}. Die nächste Welle wird stärker. +${zhGold(gold)} Gold, +${zhGold(xp)} Erfahrung.${schaden}`);
    if (typeof anTon === 'function') anTon('stufe', { vol: 0.4 }, 'item');
  } else {
    const grund = why === 'tot' ? 'Du bist gefallen' : why === 'weg' ? 'Du hast das Tal verlassen' : why === 'zeit' ? 'Die Zeit ist um' : 'Die Plünderer ziehen ab';
    zuBanner('Überfall verloren', `${grund} · Welle ${L.n || Z.welle} kommt wieder`);
    zuChat(`Überfall verloren (${grund}). Welle ${L.n || Z.welle} kommt beim nächsten Mal noch einmal.${schaden}`);
  }
  if (Z.hausHp === 0) zhMsg('Dein Haus ist zerstört – repariere es, um wieder im Bett auszuruhen.', 'warn');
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
    return zuMitH(e.slice(0, 3), v);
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
  if (!ZUL || ZUL.s !== s || ZUL.kaputt.has(k)) return;
  ZUL.kaputt.add(k);
  zuAnwenden(s);
  const [x, y] = k.split(',').map(Number);
  const R = zhRect(s);
  if (typeof particles === 'function') particles((R.cx + x + 0.5) * TILE, (R.cy + y + 0.5) * TILE, { count: 22, color: ['#8e8270', '#6a5a48', '#c8b896', '#a07850'], angle: -Math.PI / 2, spread: 3, speed: [30, 90], life: [0.5, 1.1], size: [2, 4.5], drag: 2, jitter: 14 });
  if (typeof anTon === 'function') anTon(turm ? 'stein_bruch' : 'schwung_mittel', { vol: 0.35 }, 'item');
  const now = Date.now();
  if (turm || now - (ZUL.wandMeld || 0) > 4000) {
    ZUL.wandMeld = now;
    zhMsg(turm ? 'Ein Turm ist gefallen!' : 'Eine Mauer ist gefallen!');
  }
}
// ein Beet wurde zertrampelt (die Pflanzen sind hin)
function zuZertrampelt(s, i) {
  const p = game.player;
  if (!ZUL || ZUL.s !== s || !p) return;
  const Z = zhState(p);
  const b = Array.isArray(Z.beet) ? Z.beet[i] : null;
  if (!b) return;
  const c = ZH.saatBy[b.c];
  Z.beet[i] = null;
  zh.showKey = '';
  const B = zhBeetAt(s, i);
  if (typeof particles === 'function') particles(B.x, B.y, { count: 18, color: ['#5a8a3a', '#7a5a3a', '#3f6a2a', '#a8916a'], angle: -Math.PI / 2, spread: 3, speed: [20, 60], life: [0.4, 0.9], size: [1.6, 3.2], drag: 2, jitter: 26 });
  zuChat(`Plünderer haben Beet ${i + 1} zertrampelt${c ? ` (${c.name})` : ''}.`);
  if (typeof saveGame === 'function') saveGame();
}
// Beschädigte Mauern und Türme (Stand vom Host): splittern sichtbar, wenn sie Treffer einstecken (allein bzw. als Host
// macht das schon die Führung); seit 16.52 auch beim Host gemerkt (der Schaden bleibt) und im Bild (unter der Hälfte)
function zuWandStand(s, h, lokal) {
  if (!ZUL || ZUL.s !== s || !h || typeof h !== 'object') return;
  const R = zhRect(s);
  const Z = zhState(game.player);
  for (const k of Object.keys(h).slice(0, 200)) {
    const v = +h[k];
    if (!Number.isFinite(v) || !/^-?\d+,-?\d+$/.test(k)) continue;
    const alt = ZUL.hp.has(k) ? ZUL.hp.get(k) : 100;
    ZUL.hp.set(k, v);
    if (!lokal && v < alt && typeof particles === 'function') {
      const [x, y] = k.split(',').map(Number);
      const holz = (Z.ms || 1) === 1;
      particles((R.cx + x + 0.5) * TILE, (R.cy + y + 0.4) * TILE, { count: 7, color: holz ? ['#a07850', '#7b5a3a', '#d8c8a0'] : ['#a39d90', '#c3bdb0', '#7f796d'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 10 });
    }
  }
  zuAnwenden(s);
}
// Leben des Hauses vom Host (Prozent): bröckelt sichtbar, wenn es Treffer einsteckt (seit 16.52)
function zuHausStand(s, hh, lokal) {
  if (!ZUL || ZUL.s !== s || !Number.isFinite(hh)) return;
  const v = Math.max(0, Math.min(100, Math.round(hh)));
  const alt = Number.isFinite(ZUL.hh) ? ZUL.hh : 100;
  ZUL.hh = v;
  if (v < alt && !lokal) {
    const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
    if (H && typeof particles === 'function') particles((H.x + H.w * (0.2 + Math.random() * 0.6)) * TILE, (H.y + H.h + 0.6) * TILE, { count: 8, color: ['#c8b896', '#8a6240', '#e8dcc0'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 16 });
  }
  if (v !== alt) {
    zuAnwenden(s);
    zh.key = '';
  }
}
// Das Haus ist zerstört (0 %): die Welle läuft weiter, verloren ist nichts – aber es muss repariert werden
function zuHausWeg(s) {
  if (!ZUL || ZUL.s !== s) return;
  ZUL.hh = 0;
  zhState(game.player).hausHp = 0;
  zuAnwenden(s);
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (H && typeof particles === 'function') for (const f of [0.2, 0.5, 0.8]) particles((H.x + f * H.w) * TILE, (H.y + H.h * 0.6) * TILE, { count: 18, color: ['#5a5550', '#8a6240', '#c8b896', '#3e3a36'], angle: -Math.PI / 2, spread: 2.2, speed: [30, 90], life: [0.6, 1.3], size: [2.5, 5], drag: 1.6, jitter: 20 });
  zuBanner('Dein Haus ist zerstört!', 'Der Überfall geht weiter · danach reparieren');
  zuChat('Dein Haus ist zerstört. Die Welle läuft weiter – repariere das Haus danach (bis dahin kein Ausruhen im Bett).');
  if (typeof anTon === 'function') anTon('stein_bruch', { vol: 0.5 }, 'item');
  if (typeof shakeScreen === 'function') shakeScreen(6);
  zh.key = '';
}
// Rauch über dem beschädigten Haus (seit 16.52; nur Partikel, unter der Hälfte, zerstört mit Glut)
function zuRauch() {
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
  return zhInPlot(s, R.cx + ox, R.cy + oy) && canStand(x, y, 12, true) ? { x, y } : null;
}
// Anlaufpunkte: Süden (das Tor des Tals), Westen, Osten, Norden – je von der Kante nach innen die erste freie Stelle
function zuSpawnPunkte(s) {
  const out = {};
  const suche = (k, x0, y0, dx, dy) => {
    for (let d = 0; d < 14; d++) {
      for (const q of [0, 1, -1, 2, -2, 3, -3]) {
        const ox = x0 + dx * d + (dy ? q : 0);
        const oy = y0 + dy * d + (dx ? q : 0);
        const P = zuSpotFrei(s, ox, oy);
        if (P) { out[k] = P; return; }
      }
    }
  };
  suche('S', 0, ZH.hh + 1, 0, -1);
  const vy = Math.round((Math.random() - 0.5) * 10);
  suche('W', -ZH.hw, vy, 1, 0);
  suche('E', ZH.hw, vy + Math.round((Math.random() - 0.5) * 8), -1, 0);
  suche('N', Math.round((Math.random() - 0.5) * 16), -ZH.hh, 0, 1);
  return out;
}
function zuBeetZiele(s, liste) {
  const R = zhRect(s);
  const out = [];
  for (const e of Array.isArray(liste) ? liste.slice(0, 24) : []) {
    if (!Array.isArray(e)) continue;
    const [i, ox, oy] = e;
    if (![i, ox, oy].every(Number.isInteger) || Math.abs(ox) > ZH.hw || Math.abs(oy) > ZH.hh) continue;
    const breit = ZH.beete ? ZH.beete.breit : 3;
    const x = (R.cx + ox + breit / 2) * TILE;
    const y = (R.cy + oy + 0.5) * TILE;
    // Platz zum Hinlaufen: vor, hinter oder neben dem Beet
    let fx = x;
    let fy = y + TILE * 1.05;
    for (const [ax, ay] of [[0, 1.05], [0, -1.05], [-(breit / 2 + 0.7), 0], [breit / 2 + 0.7, 0]]) {
      if (canStand(x + ax * TILE, y + ay * TILE, 10, true)) { fx = x + ax * TILE; fy = y + ay * TILE; break; }
    }
    out.push({ i, x, y, fx, fy, t: 0, weg: false });
  }
  return out;
}
const zuTuer = (s) => {
  const R = zhRect(s);
  return { x: (R.cx + ZH.haus.dx + ZH.haus.door + 0.5) * TILE, y: (R.cy + ZH.haus.dy + ZH.haus.h + 1.2) * TILE };
};
const zuPct = (hp, max) => (hp <= 0 ? 0 : Math.max(1, Math.min(100, Math.round((hp / max) * 100))));
const zuSchlag = (m) => (m.zuRole === 'leader' ? ZU.hit.leader : m.zuRole === 'elite' ? ZU.hit.elite : ZU.hit.mob);
// Plätze am Haus, an denen Plünderer zuschlagen: vor der Vorderwand und an den Seiten (seit 16.52)
function zuHausSpots(s) {
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (!H) return [];
  const out = [];
  const add = (tx, ty, hx, hy) => {
    const x = (tx + 0.5) * TILE;
    const y = (ty + 0.5) * TILE;
    if (zhInPlot(s, tx, ty) && canStand(x, y, 10, true)) out.push({ fx: x, fy: y, hx: (hx + 0.5) * TILE, hy: (hy + 0.5) * TILE });
  };
  for (let x = H.x; x < H.x + H.w; x++) add(x, H.y + H.h + 1, x, H.y + H.h);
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
function zuWelleBauen(R) {
  const n = R.n;
  // seit 16.52 größer: 9 Plünderer in Welle 1, je Welle 3 mehr (höchstens 44), früher aus mehreren Richtungen
  const N = Math.min(44, 6 + 3 * n);
  const nd = n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4;
  const alle = ['S', 'W', 'E', 'N'].filter((k) => R.spawns[k]);
  if (!alle.length) return false;
  const dirs = [alle[0], ...alle.slice(1).sort(() => Math.random() - 0.5)].slice(0, Math.max(1, Math.min(nd, alle.length)));
  R.dirs = dirs;
  const pool = ZU_ARTEN.filter((a) => n >= a.ab).flatMap((a) => a.ids).map(zuArt).filter(Boolean);
  const elitePool = ZU_ELITE.map(zuArt).filter(Boolean);
  if (!pool.length) return false;
  const elite = n >= 2 ? Math.min(10, Math.floor(n / 2) + (n >= 8 ? 2 : 0)) : 0;
  const eliteAn = new Set();
  for (let j = 0; j < elite; j++) eliteAn.add(Math.min(N - 1, Math.round(((j + 0.5) * N) / elite)));
  // Gruppen (Anteil, Beginn in s): ab 12 Plünderern drei, sonst zwei; jede Gruppe beginnt an einer anderen Richtung
  const G = N >= 12 ? [[0.45, 1], [0.3, 1 + ZU.zweite], [0.25, 1 + 2 * ZU.zweite]] : [[0.6, 1], [0.4, 1 + ZU.zweite]];
  let k = 0;
  G.forEach(([anteil, ab], g) => {
    const cnt = g === G.length - 1 ? N - k : Math.round(N * anteil);
    for (let j = 0; j < cnt; j++, k++) {
      const role = eliteAn.has(k) && elitePool.length ? 'elite' : 'mob';
      R.queue.push({ at: R.t0 + ab + j * 0.4, type: role === 'elite' ? zuRand(elitePool) : zuRand(pool), role, dir: dirs[(k + g) % dirs.length] });
    }
  });
  if (n % 5 === 0) {
    const lt = ZU_ANFUEHRER.map(zuArt).filter(Boolean);
    const typ = lt.length ? lt[Math.min(lt.length - 1, Math.floor(n / 5) - 1) % lt.length] : null;
    if (typ) R.queue.push({ at: R.t0 + 1 + ZU.zweite + 3, type: typ, role: 'leader', dir: dirs[0] });
    // ab Welle 15 ein zweiter mit der letzten Gruppe
    if (typ && n >= 15) R.queue.push({ at: R.t0 + 1 + 2 * ZU.zweite + 3, type: typ, role: 'leader', dir: dirs[dirs.length - 1] });
  }
  R.queue.sort((a, b) => a.at - b.at);
  R.gesamt = R.queue.length;
  return true;
}
// Leben der Plünderer je Welle (mal Art, Elite ×2,4, Anführer ×9)
const zuHpMul = (n) => Math.min(2.2, 0.7 + 0.06 * n);
function zuSpawn(R, q) {
  const t = MONSTER_TYPES[q.type];
  const P = R.spawns[q.dir] || R.spawns.S;
  if (!t || !P) return null;
  let x = P.x;
  let y = P.y;
  for (let k = 0; k < 12; k++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * (q.role === 'leader' ? 0.5 : 1.6) * TILE;
    if (canStand(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 12, true)) {
      x = P.x + Math.cos(a) * r;
      y = P.y + Math.sin(a) * r;
      break;
    }
  }
  const m = createMonster(q.type, x, y, { level: R.L, respawn: false, zone: ZH_ZONE });
  const st = monsterStats(R.L, t.hpMul, t.atkMul);
  const hm = zuHpMul(R.n);
  const am = Math.min(1.5, 0.65 + 0.035 * R.n);
  const k = q.role === 'leader' ? [9, 1.5] : q.role === 'elite' ? [2.4, 1.3] : [1, 1];
  m.maxHp = m.hp = Math.max(1, Math.round(st.maxHp * hm * k[0]));
  m.atk = Math.max(1, Math.round(st.atk * am * k[1]));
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
  if (typeof particles === 'function') particles(x, y - 10, { count: 12, color: ['#d8cfc0', '#b8ad9a', '#8a7e6e'], angle: -Math.PI / 2, spread: 3, speed: [20, 70], life: [0.5, 1.0], size: [2.4, 5], drag: 2.5, jitter: 16 });
  return m;
}
// Mauern im Tal des Mitspielers beim Host aufstellen (allein und als Host im eigenen Tal stehen sie schon, zuAnwenden)
function zuHostMauern(R, an) {
  if (R.lokal) return;
  const w = game.world;
  const RR = zhRect(R.s);
  if (an) {
    R.blk = [];
    const tore = new Set();
    for (const W of R.walls.values()) {
      if (W.hp <= 0) continue;
      const i = (RR.cy + W.y) * MAP_W + RR.cx + W.x;
      if (w.obj[i] !== OBJ.NONE) continue;
      w.obj[i] = OBJ.PILLAR;
      R.blk.push(i);
      if (W.t) tore.add(i);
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
  const n = Number.isInteger(d.n) ? Math.max(1, Math.min(999, d.n)) : 1;
  const lvl = Math.max(1, Math.min(200, (o && o.level) || d.l || 1));
  const ms = Number.isInteger(d.ms) ? Math.max(1, Math.min(ZU.stufen.length, d.ms)) : 1;
  const S = zuStufe(ms);
  const walls = new Map();
  // seit 16.52 mit dem Schaden, der vom letzten Mal geblieben ist (h in Prozent, 0: eingeschlagen)
  const mauer = zuMauerPruefen(d.m);
  for (const [x, y, t, h] of mauer) {
    const max = Math.round(S.hp * (t ? ZU.tor.hp : 1));
    walls.set(x + ',' + y, { x, y, t, hp: (max * (h == null ? 100 : h)) / 100, max });
  }
  // Türme stehen mit in der Liste (sperren und werden eingeschlagen wie Mauern) und schießen (zuTuermeSchiessen)
  // seit 16.53 mit Art (ai) und Code; Wasserspender stehen mit drin, schießen aber nicht
  for (const [x, y, c, h] of zuTurmPruefen(d.tu, mauer)) {
    const T = zuTDef(c);
    walls.set(x + ',' + y, { x, y, t: 0, turm: true, code: c, ai: zuTAi(c), st: zuTSt(c), hp: (T.hp * (h == null ? 100 : h)) / 100, max: T.hp, cdAt: 0 });
  }
  const ws = Number.isInteger(d.ws) ? Math.max(1, Math.min(6, d.ws)) : 1;
  const hh = typeof d.hh === 'number' && Number.isFinite(d.hh) ? Math.max(0, Math.min(100, d.hh)) : 100;
  const hmax = ZU.haus.hp + ZU.haus.proWs * ws;
  const L = Math.max(1, Math.min(lvl + 3, lvl - 2 + Math.floor(n / 3)));
  const R = {
    id: zuNextId++, s, pid, lokal: !pid, n, L, ms, walls,
    beds: zuBeetZiele(s, d.b), mons: new Set(), queue: [], t0: zuJetzt(), end: zuJetzt() + ZU.dauer, spawns: zuSpawnPunkte(s),
    gesamt: 0, tot: 0, tickAt: 0, seekAt: 0, tellAt: 0, wegAt: 0, hp: new Set(), ende: 0, tonAt: 0,
    haus: { hp: (hmax * hh) / 100, max: hmax, spots: hh > 0 ? zuHausSpots(s) : [] }, turmDmg: 1
  };
  if (!zuWelleBauen(R)) return null;
  // Turmschaden nach dem Leben der einfachen Plünderer dieser Welle: ein Holzturm braucht etwa 10 Treffer, ein
  // Zitadellenturm 3–4 (Elite 2,4-mal so viele) – die Türme helfen, die Welle abwehren muss man selbst
  const mobs = R.queue.filter((q) => q.role === 'mob' && MONSTER_TYPES[q.type]);
  const hpm = zuHpMul(n);
  R.turmDmg = mobs.length ? mobs.reduce((a, q) => a + monsterStats(L, MONSTER_TYPES[q.type].hpMul).maxHp * hpm, 0) / mobs.length : monsterStats(L).maxHp * hpm;
  zuHostMauern(R, true);
  ZUH.set(s, R);
  zuHostSagen(R, { k: 'zus', s, n, g: R.gesamt, r: R.gesamt, t: ZU.dauer, dirs: R.dirs, start: 1, hh: zuPct(R.haus.hp, R.haus.max) });
  return R;
}
// Meldung an den Besitzer (allein bzw. Host im eigenen Tal: direkt)
function zuHostSagen(R, d) {
  if (R.lokal) zuOnMsg(d, true);
  else if (net.mode === 'host') netSocial(R.pid, d);
}
// Bresche: unter den heilen Stücken bis 2,2 Kacheln um den Plünderer das, welches dem Ziel am nächsten liegt; steht keines
// so nah, das mit dem kürzesten Weg Plünderer → Stück → Ziel
function zuBresche(R, m, gx, gy) {
  const RR = zhRect(R.s);
  let nah = null;
  let nd = 1e9;
  let weit = null;
  let wd = 1e9;
  for (const W of R.walls.values()) {
    if (W.hp <= 0) continue;
    const wx = (RR.cx + W.x + 0.5) * TILE;
    const wy = (RR.cy + W.y + 0.5) * TILE;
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
    const i = (RR.cy + W.y) * MAP_W + RR.cx + W.x;
    const w = game.world;
    if (w.obj[i] === OBJ.PILLAR && R.blk && R.blk.includes(i)) w.obj[i] = OBJ.NONE;
    const tore = ZU_TORE.get('d' + R.s);
    if (tore) tore.delete(i);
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
// --- Türme schießen (seit 16.52): je Turm auf den nächsten Plünderer in Reichweite; der Pfeil fliegt über die Mauern
// (hoch) und trifft beim Host; Mitspieler im Tal sehen die Pfeile ('zuf') ------------------------------------------------
// seit 16.53 je Art: Pfeil (ein Ziel), Frost (Schaden und bremst, nimmt lieber einen, der noch nicht gebremst ist),
// Feuer (Feuerkugel im Bogen, trifft alle um das Ziel); Wasserspender schießen nicht
function zuTuermeSchiessen(R, now) {
  const RR = zhRect(R.s);
  let f = null;
  for (const W of R.walls.values()) {
    if (!W.turm || W.ai === 3 || W.hp <= 0 || now < (W.cdAt || 0)) continue;
    const T = zuTDef(W.code);
    const wx = (RR.cx + W.x + 0.5) * TILE;
    const wy = (RR.cy + W.y + 0.5) * TILE;
    const reich = T.reich * TILE;
    let best = null;
    let bs = Infinity;
    for (const m of R.mons) {
      if (m.dead || m.hp <= 0) continue;
      const d = hyp(m.x - wx, m.y - wy);
      if (d >= reich) continue;
      const sc = d + (W.ai === 1 && m.slow && m.slow.until > game.time + 0.6 ? 3 * TILE : 0);
      if (sc < bs) { bs = sc; best = m; }
    }
    if (!best) { W.cdAt = now + 0.3; continue; }
    W.cdAt = now + T.cd * (0.9 + Math.random() * 0.2);
    const dmg = Math.max(1, Math.round(R.turmDmg * T.dmg));
    const code = W.code;
    zuSchuss(wx, wy, best, code, (m) => zuTurmWirkung(R, m, dmg, code));
    (f || (f = [])).push([Math.round(wx), Math.round(wy), best.id, code]);
  }
  if (f && net.mode === 'host') {
    const d = { k: 'zuf', s: R.s, f };
    for (const [id, o] of net.players) if (o && !o.gone && zhSlotAt(o.x, o.y) === R.s) netSocial(id, d);
  }
}
function zuPfeil(x, y, m, st, onHit) {
  if (typeof spawnProjectile !== 'function') {
    if (onHit) onHit(m);
    return;
  }
  const d = hyp(m.x - x, m.y - y);
  spawnProjectile({ owner: 'remote', x, y: y - 4, target: m, passMon: m, speed: 600, range: d + 140, mul: 0, color: st >= 5 ? '#ffd27a' : '#c9a36a', radius: 7, style: 'arrow', hoch: st >= 4 ? 40 : 32, hochD: Math.max(1, d), onRemoteHit: onHit || null });
  const p = game.player;
  const t = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (p && typeof anTon === 'function' && hyp(p.x - x, p.y - y) < 12 * TILE && t - (zuPfeil.ton || 0) > 280) {
    zuPfeil.ton = t;
    anTon(Math.random() < 0.5 ? 'bogen_schuss' : 'bogen_schuss2', { vol: 0.16 }, null);
  }
}
// Geschoss je Turmart (seit 16.53): Pfeil wie bisher, Eissplitter und Feuerkugel fliegen im Bogen von der Turmspitze
// (Höhe zuH0, Bogen zuBogen; gemalt von zuFx3 in 3D und zuGeschoss2 in 2D). Beim Aufprall Splitter bzw. Glut (zuTreffBild),
// beim Host danach der Schaden (onHit)
const ZU_TON = { 1: 0, 2: 0, e1: 0, e2: 0 };
function zuSchuss(x, y, m, code, onHit) {
  const ai = zuTAi(code);
  if (ai === 0) return zuPfeil(x, y, m, zuTSt(code), onHit);
  if (typeof spawnProjectile !== 'function') {
    if (onHit) onHit(m);
    return;
  }
  const st = zuTSt(code);
  const d = hyp(m.x - x, m.y - y);
  const frost = ai === 1;
  spawnProjectile({
    owner: 'remote', x, y: y - 2, target: m, passMon: m, speed: frost ? 430 : 300, range: d + 200, mul: 0,
    color: frost ? '#9ff6ff' : '#ff8a4a', radius: frost ? 6 : 8, style: frost ? 'zufrost' : 'zufeuer', zuArt: ai, zuSt: st,
    zuH0: zuSpitzeH(code) * TILE, zuBogen: frost ? 0.3 * TILE + d * 0.08 : 0.8 * TILE + d * 0.22, hochD: Math.max(1, d),
    onRemoteHit: (mm) => {
      zuTreffBild(ai, st, mm);
      if (onHit) onHit(mm);
    }
  });
  const p = game.player;
  const t = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (p && typeof anTon === 'function' && hyp(p.x - x, p.y - y) < 12 * TILE && t - ZU_TON[ai] > 320) {
    ZU_TON[ai] = t;
    anTon(frost ? 'eis_wirken' : 'feuer_wirken', { vol: frost ? 0.12 : 0.14 }, null);
  }
}
// Aufprall: Eissplitter und Reif bzw. Glut, Funken und Rauch (auch beim Mitspieler, nur zum Ansehen)
function zuTreffBild(ai, st, m) {
  if (!m) return;
  const p = game.player;
  const t = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const nah = p && hyp(p.x - m.x, p.y - m.y) < 12 * TILE;
  const y = typeof feetY === 'function' ? feetY(m) : m.y;
  if (ai === 1) {
    if (typeof particles === 'function') particles(m.x, y - 14, { count: 10, color: ['#eafcff', '#9ff6ff', '#62c6ee'], speed: [30, 90], life: [0.3, 0.6], size: [1.4, 2.8], drag: 3, shape: 'spark' });
    if (typeof addEffect === 'function') {
      addEffect({ type: 'shards3', x: m.x, y, r: (m.r || 14) * 1.1, count: 5, color: '#9ff6ff', glow: true, size: 0.4, dur: 0.4 });
      addEffect({ type: 'sparks3', x: m.x, y, h: 0.7, count: 6, color: '#eafcff', speed: 1.8, up: 0.6, dur: 0.4 });
    }
    if (nah && typeof anTon === 'function' && t - ZU_TON.e1 > 260) {
      ZU_TON.e1 = t;
      anTon('eis_splitter', { vol: 0.16 }, null);
    }
    return;
  }
  const T = ZU.arten[2].stufen[Math.max(0, Math.min(4, st - 1))];
  const r = T.flaeche * TILE;
  if (typeof particles === 'function') {
    particles(m.x, y - 8, { count: 14, color: ['#ff6a20', '#ffb347', '#ffd27a', '#fff1c8'], speed: [40, 130], life: [0.3, 0.7], size: [1.6, 3.4], drag: 2.5, shape: 'ember', jitter: r * 0.3 });
    particles(m.x, y - 10, { count: 6, color: ['#5a4a44', '#3e3532', '#6a5a50'], angle: -Math.PI / 2, spread: 1.4, speed: [14, 34], life: [0.6, 1.1], size: [4, 7], drag: 1, glow: false, jitter: r * 0.3 });
  }
  if (typeof addEffect === 'function') {
    addEffect({ type: 'sparks3', x: m.x, y, h: 0.5, count: 12, color: '#ffb347', speed: 3, up: 1.4, dur: 0.55 });
    addEffect({ type: 'smoke3', x: m.x, y, count: 2, color: '#3a2a24', size: 0.5, op: 0.45, dur: 0.7 });
  }
  ZU_GLUT3.push({ x: m.x, y: m.y, t: game.time });
  if (nah && typeof anTon === 'function' && t - ZU_TON.e2 > 300) {
    ZU_TON.e2 = t;
    anTon('feuer_explosion', { vol: 0.18 }, null);
  }
}
// Licht der letzten Feuerkugeln (zuFx3, ein kurzes Aufleuchten)
const ZU_GLUT3 = [];
// --- Bewegte Bilder der Turmarten (seit 16.53) ------------------------------------------------------------------------
// Geschosse im Bogen von der Turmspitze (Eissplitter mit Schein und Glitzern, Feuerkugel mit Flammenschweif); auf den
// Türmen funkelt der Kristall, in der Feuerschale lodern Flammen, Pumpe und Sprühbrunnen geben Wasser. Keine Ringe am
// Boden – nur Schein, Funken und Tropfen.
const zuHash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// Höhe eines Geschosses (Pixel über dem Boden) und ihre Änderung je Fortschritt: von der Turmspitze zur Brust des Ziels,
// dazu der Bogen
function zuGeschossH(pr) {
  const k = Math.max(0, Math.min(1, pr.traveled / (pr.hochD || 1)));
  const h1 = 0.55 * TILE;
  return { k, h: pr.zuH0 + (h1 - pr.zuH0) * k + pr.zuBogen * 4 * k * (1 - k), dh: h1 - pr.zuH0 + pr.zuBogen * 4 * (1 - 2 * k) };
}
const _zu3d = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _zu3a = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
function zuFx3(h) {
  if (typeof V3 === 'undefined' || !V3.on || typeof fx3Take !== 'function' || !_zu3d) return;
  const t = game.time;
  const low = typeof opts !== 'undefined' && opts.graphics === 'niedrig';
  const glow = (x, y, z, sz, c, op) => fx3MageSprite(h, 'sprite', 'disc', x, y, z, sz, sz, c, op);
  const funke = (x, y, z, sz, c, op) => fx3MageSprite(h, 'sprite', 'spark', x, y, z, sz, sz, c, op);
  let n = 0;
  for (const pr of game.projectiles) {
    if (!pr.zuArt || pr.done || n >= 16 || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 60))) continue;
    n++;
    const G = zuGeschossH(pr);
    const x = pr.x * U3;
    const z = pr.y * U3;
    const y = G.h * U3;
    _zu3d.set(pr.vx, G.dh / (pr.hochD || 1), pr.vy).normalize();
    const id = pr.seed || (pr.seed = 1 + Math.random() * 9);
    if (pr.zuArt === 1) {
      // Eissplitter: heller Kegel in Flugrichtung, blauer Schein, Glitzern und eine kurze Spur
      const c = fx3Take(h, 'coneG');
      _zu3a.set(x - _zu3d.x * 0.32, y - _zu3d.y * 0.32, z - _zu3d.z * 0.32);
      fx3Cone(c, _zu3a, _zu3d, 0.52, 0.1);
      fx3Color(c, '#eafcff', 0.95);
      glow(x, y, z, 0.6, '#5fc8ff', 0.42);
      const tw = 0.5 + 0.5 * Math.sin(t * 30 + id);
      funke(x, y + 0.03, z, 0.14 + 0.1 * tw, '#ffffff', 0.9);
      for (let i = 1; i <= (low ? 2 : 4); i++) {
        const d = i * 0.2;
        funke(x - _zu3d.x * d + (zuHash(i, id) - 0.5) * 0.08, y - _zu3d.y * d, z - _zu3d.z * d, 0.1 - i * 0.015, '#bff4ff', 0.75 - i * 0.15);
      }
    } else {
      // Feuerkugel: brodelnde Kugel, Flammen hinterher, Licht
      const r = 0.17 + 0.02 * (pr.zuSt || 1);
      if (typeof flmBall === 'function') flmBall(h, x, y, z, r, r, r, 1, id, t, 1.25, 0, 0.7, _zu3d, 0.55, 3.2);
      glow(x, y, z, 0.95, '#ff6a20', 0.3);
      if (typeof fire3 === 'function') {
        for (let i = 1; i <= (low ? 1 : 3); i++) {
          const d = 0.12 + i * 0.2;
          const k = 1 - i / 4;
          fire3(h, x - _zu3d.x * d, y - _zu3d.y * d - 0.16 * k, z - _zu3d.z * d, 0.34 * k, 0.55 * k, t + i * 0.3, id + i, 0.8 * k);
        }
      }
      if (typeof fireLight3 === 'function') fireLight3(x, y, z, 1, 6);
    }
    pr.body3 = t;
  }
  // kurzes Aufleuchten nach dem Aufprall der Feuerkugeln
  for (let i = ZU_GLUT3.length - 1; i >= 0; i--) {
    const e = ZU_GLUT3[i];
    const a = t - e.t;
    if (a > 0.35 || a < 0) {
      ZU_GLUT3.splice(i, 1);
      continue;
    }
    if (typeof fireLight3 === 'function') fireLight3(e.x * U3, 0.7, e.y * U3, 1.5 * (1 - a / 0.35), 7);
  }
  // vom Frostturm gebremste Plünderer: Eiskristalle kreisen um den Körper, kalter Schein (kein Ring am Boden)
  let nm = 0;
  for (const m of game.monsters) {
    if (nm >= 24 || m.dead || !m.zuRole || !m.slow || !(m.slow.until > t) || m.slow.mul > 0.85) continue;
    if (typeof v3InView === 'function' && !v3InView(m.x, m.y, 60)) continue;
    nm++;
    const x = m.x * U3;
    const z = (typeof feetY === 'function' ? feetY(m) : m.y) * U3;
    const hh = typeof v3HeadHeight === 'function' ? v3HeadHeight(m) : 1.2;
    const sd = (m.id || 0) % 7;
    const rest = Math.min(1, (m.slow.until - t) / 0.4);
    glow(x, hh * 0.5, z, 0.9, '#7fd8ff', 0.14 * rest);
    for (let i = 0; i < (low ? 2 : 4); i++) {
      const a = t * 2.4 + i * (Math.PI / 2) + sd;
      const tw = 0.5 + 0.5 * Math.sin(t * 11 + i * 1.7 + sd);
      funke(x + Math.cos(a) * 0.36, hh * (0.25 + 0.15 * i) + 0.06 * Math.sin(t * 3 + i), z + Math.sin(a) * 0.36, 0.07 + 0.06 * tw, i % 2 ? '#eafcff' : '#9fe6ff', (0.5 + 0.45 * tw) * rest);
    }
  }
  // Türme im Bild
  const w = game.world;
  if (!w || !w.zuProps) return;
  let nf = 0;
  for (const L of w.zuProps) {
    if (!L) continue;
    for (const pr of L) {
      if (pr.type !== 'zhturm') continue;
      let R = pr.zuR3;
      if (!R || R.roof !== pr.roof) R = pr.zuR3 = Object.assign(zuRoof(pr.roof), { roof: pr.roof });
      if (!R.ai || R.kap || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 90))) continue;
      const x = pr.x * U3;
      const z = (pr.y - 0.25 * TILE) * U3;
      const sd = (pr.x * 0.013 + pr.y * 0.007) % 7;
      const Hp = zuSpitzeH(R.code);
      if (R.ai === 1) {
        // Schein um den Kristall und drei kreisende Funken
        const p = 0.5 + 0.5 * Math.sin(t * 2.2 + sd);
        glow(x, Hp, z, 0.75 + 0.15 * p, '#7fd8ff', 0.16 + 0.1 * p);
        for (let i = 0; i < (low ? 2 : 3); i++) {
          const a = t * 1.6 + i * 2.094 + sd;
          const rr = 0.2 + 0.04 * Math.sin(t * 2 + i);
          const tw = 0.5 + 0.5 * Math.sin(t * 9 + i * 2.1 + sd);
          funke(x + Math.cos(a) * rr, Hp - 0.1 + 0.16 * Math.sin(t * 1.3 + i * 2), z + Math.sin(a) * rr, 0.06 + 0.07 * tw, '#eafcff', 0.55 + 0.4 * tw);
        }
      } else if (R.ai === 2) {
        // Flammen in der Feuerschale, aufsteigende Funken, warmes Licht
        const R0 = ZU_FEUER_R[R.st];
        const yb = Hp - 0.04;
        if (typeof fire3 === 'function' && nf < 8) {
          nf++;
          fire3(h, x, yb, z, R0 * 2.1, R0 * 3.4, t, sd, 0.95);
          if (!low) fire3(h, x + 0.03, yb, z - 0.02, R0 * 1.4, R0 * 2.4, t + 0.4, sd + 2, 0.8);
        }
        glow(x, yb + R0 * 1.2, z, R0 * 5, '#ff7a2a', 0.22);
        if (typeof flmSpark === 'function') {
          for (let i = 0; i < (low ? 1 : 3); i++) {
            const ph = (t * 0.7 + zuHash(i, sd)) % 1;
            flmSpark(h, x + (zuHash(i, sd + 1) - 0.5) * 0.4 * ph, yb + 0.2 + ph * 1.1, z + (zuHash(i, sd + 2) - 0.5) * 0.4 * ph, 0, 1.2, 0, 0.12, 0.035, i % 2 ? '#ffd36a' : '#fff1c8', 1 - ph);
          }
        }
        if (typeof fireLight3 === 'function') fireLight3(x, yb + 0.5, z, 0.7, 6);
      } else if (R.ai === 3 && R.st >= 2) {
        if (R.st === 2) {
          // Pumpe: Tropfen fallen aus dem Auslauf in den Trog
          for (let i = 0; i < 3; i++) {
            const ph = (t * 1.4 + i / 3) % 1;
            funke(x, 0.69 - 0.4 * ph * ph, z - 0.03 + 0.05 * ph, 0.055, '#bfe4ff', 0.85 - 0.4 * ph);
          }
        } else {
          // Sprühbrunnen: Tropfen in Bögen von der Düse ins Becken
          const N = low ? 8 : 16;
          for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2 + t * 0.4 + sd;
            const ph = (t * 1.1 + zuHash(i, sd)) % 1;
            const rr = 0.06 + 0.33 * ph;
            funke(x + Math.cos(a) * rr, 0.97 + 1.0 * ph - 1.67 * ph * ph, z + Math.sin(a) * rr, 0.05 + 0.02 * (1 - ph), i % 3 ? '#cfeaff' : '#ffffff', 0.85 - 0.35 * ph);
          }
          glow(x, 1.0, z, 0.5, '#9fd8ff', 0.12);
        }
      }
    }
  }
}
if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: zuFx3 });
// Geschosse der Frost- und Feuertürme in 2D (im Bogen, gleiche Höhe wie in 3D)
function zuGeschoss2(ctx, pr) {
  const G = zuGeschossH(pr);
  const x = pr.x;
  const y = pr.y - G.h;
  const ang = Math.atan2(pr.vy - G.dh / (pr.hochD || 1), pr.vx);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  if (pr.zuArt === 1) {
    ctx.globalAlpha = 0.35;
    dot(ctx, x, y, 9, 9, '#5fc8ff');
    ctx.globalAlpha = 1;
    ctx.translate(x, y);
    ctx.rotate(ang);
    poly(ctx, [[9, 0], [-7, -3], [-11, 0], [-7, 3]], '#bff4ff');
    poly(ctx, [[9, 0], [-7, -1.2], [-9, 0]], '#ffffff');
  } else {
    ctx.globalAlpha = 0.35;
    dot(ctx, x, y, 13, 13, '#ff6a20');
    ctx.globalAlpha = 0.9;
    ctx.translate(x, y);
    ctx.rotate(ang);
    const f = Math.sin(game.time * 30) * 1.5;
    poly(ctx, [[5, -5], [-16 - f, -2], [-22 - f, 0], [-16 - f, 2], [5, 5]], '#ff7a2a');
    ctx.globalAlpha = 1;
    dot(ctx, 0, 0, 6, 6, '#ff8a3a');
    dot(ctx, 1, -1, 3.5, 3.5, '#ffe7a0');
  }
  ctx.restore();
}
if (typeof drawProjectile === 'function') {
  const _zuProj2 = drawProjectile;
  // eslint-disable-next-line no-global-assign
  drawProjectile = function (ctx, pr) {
    if (!pr || !pr.zuArt) return _zuProj2(ctx, pr);
    if (typeof V3 !== 'undefined' && V3.on && pr.body3 === game.time) return;
    zuGeschoss2(ctx, pr);
  };
}

// Wirkung beim Host: Pfeil ein Ziel; Frost Schaden und bremsen; Feuer alle in der Fläche (das Ziel voll, die anderen 75 %)
function zuTurmWirkung(R, m, dmg, code) {
  const ai = zuTAi(code);
  const T = zuTDef(code);
  if (ai === 1) {
    zuTurmTreffer(R, m, dmg, '#9ff6ff');
    if (m && !m.dead && m.hp > 0 && typeof setSlow === 'function') setSlow(m, 1 - T.slow, T.slowDur);
    return;
  }
  if (ai === 2) {
    const r = T.flaeche * TILE;
    const x = m.x;
    const y = m.y;
    for (const mm of [...R.mons]) {
      if (mm.dead || mm.hp <= 0) continue;
      if (mm === m) zuTurmTreffer(R, mm, dmg, '#ff8a4a');
      else if (hyp(mm.x - x, mm.y - y) <= r + (mm.r || 0)) zuTurmTreffer(R, mm, Math.max(1, Math.round(dmg * 0.75)), '#ff8a4a');
    }
    return;
  }
  zuTurmTreffer(R, m, dmg);
}
// Schaden eines Turmpfeils: ohne Wut auf den Spieler (kein damageMonster); die Beute bekommt der Besitzer (netTag)
function zuTurmTreffer(R, m, dmg, farbe) {
  if (!m || m.dead || m.hp <= 0 || m.zuR !== R.id || net.mode === 'client') return;
  const o = R.lokal ? game.player : net.players.get(R.pid);
  if (o && o.name && typeof netTag === 'function') netTag(m, o.name);
  m.struckAt = game.time;
  m.hp -= dmg;
  m.hitFlash = 0.12;
  if (typeof opts !== 'undefined' && opts.numbers && typeof addText === 'function') {
    const y = typeof feetY === 'function' && typeof figureHeight === 'function' ? feetY(m) - figureHeight(m) * 0.85 : m.y - 40;
    addText(m.x, y, String(dmg), 'dmg');
  }
  if (typeof vfxImpact === 'function') vfxImpact(m, false, farbe || '#c9a36a');
  if (m.hp <= 0 && typeof killMonster === 'function') killMonster(m);
}
// Geschosse der Türme beim Mitspieler (nur zum Ansehen)
function zuSchuesse(d) {
  if (!Array.isArray(d.f)) return;
  for (const e of d.f.slice(0, 16)) {
    if (!Array.isArray(e) || !e.slice(0, 3).every(Number.isFinite)) continue;
    const m = game.monsters.find((mm) => mm.id === e[2] && !mm.dead);
    // seit 16.53 steht die Art mit im Code (e[3]); alte Meldungen (1–5) sind Pfeile
    if (m) zuSchuss(e[0], e[1], m, zuTGueltig(e[3]) ? e[3] : 1, null);
  }
}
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
  // der ganze Schaden geht mit (seit 16.52 bleibt er beim Besitzer, bis er repariert)
  const wm = {};
  for (const [k, W] of R.walls) if (W.hp < W.max) wm[k] = zuPct(W.hp, W.max);
  zuHostSagen(R, { k: 'zue', s: R.s, n: R.n, win: win ? 1 : 0, why: why || '', wm, hh: zuPct(R.haus.hp, R.haus.max) });
}
function zuHostTick() {
  if (net.mode === 'client' || !ZUH.size) return;
  const now = zuJetzt();
  for (const R of [...ZUH.values()]) {
    if (now < R.tickAt) continue;
    const dt = Math.min(0.5, now - (R.tickAt ? R.tickAt - 0.25 : now));
    R.tickAt = now + 0.25;
    // Besitzer: da, lebendig, im Tal?
    const o = R.lokal ? game.player : net.players.get(R.pid);
    if (!o || o.gone) { zuHostEnde(R, false, 'weg'); continue; }
    if (o.dead) { zuHostEnde(R, false, 'tot'); continue; }
    if (zhSlotAt(o.x, o.y) !== R.s) {
      if (!R.wegAt) R.wegAt = now;
      else if (now - R.wegAt > ZU.weg) { zuHostEnde(R, false, 'weg'); continue; }
    } else R.wegAt = 0;
    if (now > R.end) { zuHostEnde(R, false, 'zeit'); continue; }
    // neue Plünderer (höchstens ZU.lebend zugleich)
    let alive = 0;
    for (const m of R.mons) {
      if (m.dead || !game.monsters.includes(m)) {
        R.mons.delete(m);
        R.tot++;
        R.dirty = true;
      } else alive++;
    }
    while (R.queue.length && R.queue[0].at <= now && alive < ZU.lebend) {
      const q = R.queue.shift();
      if (zuSpawn(R, q)) alive++;
      else { R.gesamt--; R.dirty = true; }
    }
    if (!R.queue.length && !alive) { zuHostEnde(R, true); continue; }
    // Ziele: Spieler im Tal in der Nähe jagen; sind alle Beete zertrampelt, das ganze Tal
    if (now >= R.seekAt) {
      R.seekAt = now + 0.5;
      const hunt = huntablePlayers().filter((h) => h && !h.dead && !h.gone && !playerHidden(h) && zhSlotAt(h.x, h.y) === R.s);
      // ist nichts mehr da (Beete zertrampelt, Haus zerstört, Türme gefallen), jagen sie im ganzen Tal
      const nichts = R.beds.every((b) => b.weg) && !(R.haus.hp > 0) && ![...R.walls.values()].some((W) => W.turm && W.hp > 0);
      const weit = nichts ? 40 : ZU.seek;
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
    const RR = zhRect(R.s);
    for (const m of R.mons) {
      if (m.dead || m.stun > 0 || m.windup > 0 || m.rush) continue;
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
        const wx = (RR.cx + Zl.turm.x + 0.5) * TILE;
        const wy = (RR.cy + Zl.turm.y + 0.5) * TILE;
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
        if (!W) { m.zuBestT = now; continue; }
        m.zuBreach = W;
        const wx = (RR.cx + W.x + 0.5) * TILE;
        const wy = (RR.cy + W.y + 0.5) * TILE;
        const F = zuVorWand(W, wx, wy, m);
        m.homeX = F.x;
        m.homeY = F.y;
        m.state = 'return';
        m.target = null;
        m.nav = null;
        m.zuBreachT = now;
      }
      const W = m.zuBreach;
      const wx = (RR.cx + W.x + 0.5) * TILE;
      const wy = (RR.cy + W.y + 0.5) * TILE;
      // an der Bresche bleiben (nicht herumschlendern)
      m.wanderAt = game.time + 5;
      m.wx = m.x;
      m.wy = m.y;
      if (hyp(wx - m.x, wy - m.y) > 1.4 * TILE) {
        if (m.state === 'idle') m.state = 'return';
        // kommt nicht hin: eine andere Stelle suchen
        if (now - m.zuBreachT > 6) {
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
    zuTuermeSchiessen(R, now);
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
  const own = zhSlotOf(rp.name) === d.s || (rp.realName && zhSlotOf(rp.realName) === d.s);
  if (!own || zhSlotAt(rp.x, rp.y) !== d.s) return nein('ort');
  if (ZUH.has(d.s)) return nein('belegt');
  // im selben Tal steht der Host selbst (eigenes Bild) oder jemand Fremdes: später
  const p = game.player;
  if (p && !(typeof WAECHTER !== 'undefined' && WAECHTER) && zhSlotAt(p.x, p.y) === d.s) return nein('belegt');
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
  if (d.k === 'zus') {
    if (!ZUL || ZUL.s !== d.s) return;
    if (d.start || ZUL.ph === 'warte') zuLaufBeginnt(d.n, d.g, d.dirs);
    ZUL.rest = Math.max(0, d.r | 0);
    ZUL.gesamt = Math.max(ZUL.rest, d.g | 0);
    ZUL.endAt = Date.now() + Math.max(0, +d.t || 0) * 1000;
    ZUL.seen = Date.now();
    zuWandStand(d.s, d.h, lokal);
    if (typeof d.hh === 'number') zuHausStand(d.s, d.hh, lokal);
  } else if (d.k === 'zuw') {
    if (typeof d.w === 'string' && /^-?\d+,-?\d+$/.test(d.w)) zuKaputt(d.s, d.w, !!d.tu);
  } else if (d.k === 'zut') {
    if (Number.isInteger(d.i)) zuZertrampelt(d.s, d.i);
  } else if (d.k === 'zuh') {
    zuHausWeg(d.s);
  } else if (d.k === 'zuf') {
    if (!lokal) zuSchuesse(d);
  } else if (d.k === 'zue') {
    if (ZUL && ZUL.s === d.s && ZUL.ph === 'lauf') zuEnde(!!d.win, d.why, d.n, d);
  } else if (d.k === 'zua') {
    if (ZUL && ZUL.s === d.s) {
      ZUL = null;
      const Z = zhState(game.player);
      Z.uebWarte = Date.now() + (d.why === 'belegt' ? 30e3 : 60e3);
      zhMsg(d.why === 'belegt' ? 'Die Plünderer warten noch – gerade ist jemand anderes in diesem Tal.' : 'Die Plünderer zögern noch … gleich noch einmal.');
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

// --- Überfall: Leiste und Ablauf beim Besitzer (viermal je Sekunde) --------------------------------------------------------
function zuTick() {
  const p = game.player;
  if (!p || !game.running || (typeof WAECHTER !== 'undefined' && WAECHTER) || p.level < ZH.minLevel) return;
  const Z = zhState(p);
  const s = zhSlotOf(p.name);
  const hier = zuIstMein(p, s);
  const now = Date.now();
  if (ZUL) {
    if (ZUL.ph === 'warn') {
      if (!hier || p.dead) {
        ZUL = null;
        zh.key = '';
        zhMsg('Die Plünderer warten, bis du wieder in deinem Tal bist.');
        return;
      }
      if (ZHB.an) zhBauEnde();
      if (now >= ZUL.at) zuStarten(p, Z, s);
      return;
    }
    if (ZUL.ph === 'warte') {
      if (now - ZUL.at > ZU.warte * 1000) {
        ZUL = null;
        Z.uebWarte = now + 60e3;
        zh.key = '';
      }
      return;
    }
    if (ZHB.an) zhBauEnde();
    // Mitspieler: der Host entscheidet; meldet er sich nicht mehr, endet der Überfall von selbst
    if (!ZUL.lokal) {
      if (now - (ZUL.seen || now) > 15000) zuEnde(false, 'still');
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
  // die Leiste beginnt beim ersten Heimkommen
  if (!Number.isFinite(Z.ueb)) {
    if (hier) Z.ueb = now;
    return;
  }
  const L = zuLeiste(Z, now);
  if (!L.voll) return;
  if (!Z.uebMeld) {
    Z.uebMeld = 1;
    if (!hier) zuChat(`Die Überfall-Leiste ist voll · Welle ${Z.welle || 1} wartet in deinem Zuhause. Geh heim, um sie abzuwehren.`);
  }
  if (!hier || ZHB.an || p.dead || now < (Z.uebWarte || 0)) return;
  ZUL = { s, n: Z.welle || 1, ph: 'warn', at: now + ZU.warn * 1000, kaputt: new Set(), hp: new Map(), rest: 0, gesamt: 0, endAt: 0,
    hh: Number.isInteger(Z.hausHp) ? Z.hausHp : 100 };
  zh.key = '';
  zuBanner('Plünderer im Anmarsch!', `Welle ${ZUL.n} · in ${ZU.warn} Sekunden · verteidige Haus und Garten`);
  if (typeof anTon === 'function') anTon('glocke', { vol: 0.5 }, 'item');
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
      zhMsg('Dein Haus ist zerstört – repariere es zuerst (im Tal: „Reparieren“).', 'warn');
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
// Inhalt der Leiste (eigenes Tal): füllt sich, mit Uhrzeit; voll / Vorwarnung / Überfall läuft
function zuLeisteHtml(p) {
  const Z = zhState(p);
  const now = Date.now();
  const n = (ZUL && ZUL.n) || Z.welle || 1;
  let k = 0;
  let txt = '';
  let cls = '';
  if (ZUL && ZUL.ph === 'lauf') {
    k = ZUL.gesamt ? ZUL.rest / ZUL.gesamt : 0;
    txt = `Noch ${ZUL.rest} von ${ZUL.gesamt} Plünderern · ${zuUhrText(Math.max(0, (ZUL.endAt - now) / 1000))}`;
    cls = ' zu-lauf';
  } else if (ZUL) {
    k = 1;
    txt = ZUL.ph === 'warn' ? `Sie kommen in ${Math.max(0, Math.ceil((ZUL.at - now) / 1000))} s!` : 'Die Plünderer sammeln sich …';
    cls = ' zu-warn';
  } else if (Number.isFinite(Z.ueb)) {
    const L = zuLeiste(Z, now);
    k = L.k;
    txt = L.voll ? 'Bereit – gleich geht es los' : `um ${zuUhr(L.at)} Uhr · in ${zuDauerText(L.at - now)}`;
    if (L.voll) cls = ' zu-warn';
  } else txt = 'beginnt, wenn du daheim bist';
  // seit 16.52: das Leben des Hauses (während des Überfalls), danach der Schaden und „Reparieren“
  let extra = '';
  let ek = '';
  if (ZUL && ZUL.ph === 'lauf') {
    const hh = Math.max(0, Math.round(Number.isFinite(ZUL.hh) ? ZUL.hh : 100));
    ek = 'h' + hh;
    extra = `<div class="zu-haus"><span>Haus</span><div class="zu-balken zu-hp${hh < 35 ? ' zu-tief' : ''}"><i style="width:${hh}%"></i></div><b>${hh <= 0 ? 'zerstört' : hh + ' %'}</b></div>`;
  } else if (!ZUL) {
    const SD = zuSchaden(p);
    if (SD.summe) {
      ek = ['r', SD.summe, SD.haus, SD.kaputt, SD.angeschlagen].join(':');
      extra = `<div class="zu-txt zu-schaden">Schaden: ${zhEsc(zuSchadenText(SD))}</div>` +
        `<div class="zh-b"><button type="button" data-zu="rep">Reparieren · ${zhGold(SD.summe)} Gold</button></div>`;
    }
  }
  return {
    key: [n, cls, Math.round(k * 100), txt, ek].join('|'),
    html: `<div class="zu-kopf"><b>Überfall · Welle ${n}</b><span>${Math.round(k * 100)} %</span></div>` +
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
    '#zhHud .zu-wz button{padding:4px 8px;font-size:12px}#zhHud .zu-wz button.zu-an{background:linear-gradient(180deg,#bff0b0,#6ac060);border-color:#2f6a2a}' +
    '@keyframes zuPuls{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}' +
    '.zh-seite .zu-balken{height:10px;border-radius:5px;background:rgba(0,0,0,.35);overflow:hidden;margin:6px 0 2px}' +
    '.zh-seite .zu-balken i{display:block;height:100%;background:linear-gradient(90deg,#c0392b,#e8833a)}';
  document.head.appendChild(st);
}
// Anzeige im Tal: unter der normalen Anzeige die Leiste (nur im eigenen Tal, nicht im Bauen-Modus)
if (typeof zhHud === 'function') {
  const _zuHud = zhHud;
  // eslint-disable-next-line no-global-assign
  zhHud = function () {
    _zuHud();
    const el = zh.el;
    const p = game.player;
    if (!el || el.hidden || !p) return;
    let box = el.querySelector('.zu-box');
    if (ZHB.an || !zuIstMein(p, zhSlotOf(p.name)) || p.level < ZH.minLevel) {
      if (box) box.remove();
      return;
    }
    zuCss();
    if (!box) {
      box = document.createElement('div');
      box.className = 'zu-box';
      el.appendChild(box);
      box.dataset.key = '';
    }
    const L = zuLeisteHtml(p);
    if (box.dataset.key !== L.key) {
      box.dataset.key = L.key;
      box.innerHTML = L.html;
    }
    // während eines Überfalls kein „Bauen“
    const bau = el.querySelector('[data-zh="bauen"]');
    if (bau) bau.hidden = !!ZUL;
  };
}
// Reiter „Zuhause“: Karte „Überfälle“ (Leiste mit Uhrzeit, Welle, Mauern)
if (typeof CHAR_TABS_EXTRA !== 'undefined') {
  const tab = CHAR_TABS_EXTRA.find((t) => t.id === 'zuhause');
  if (tab && typeof tab.html === 'function') {
    const _zuSeite = tab.html;
    tab.html = function (p) {
      const html = _zuSeite(p);
      try {
        zuCss();
        const Z = zhState(p);
        const L = Number.isFinite(Z.ueb) ? zuLeiste(Z) : null;
        const z = zuZaehlen(Z.mauer || []);
        const SD = zuSchaden(p);
        const zeile = (a, b) => `<p class="zh-zeile"><span>${a}</span> <b>${b}</b></p>`;
        const karte = '<section class="zh-karte"><h3>Überfälle</h3>' +
          '<p>Plünderer haben es auf Haus und Garten abgesehen. Die Leiste füllt sich mit der Zeit – ist sie voll und du bist daheim, ' +
          'kommt eine Welle. Mit jeder abgewehrten Welle werden sie stärker. Mauern, Tore und Türme baust du im Bauen-Modus. ' +
          'Was die Plünderer einschlagen, bleibt kaputt, bis du es reparierst – auch das Haus.</p>' +
          (L ? `<div class="zu-balken"><i style="width:${Math.round(L.k * 100)}%"></i></div>` +
            zeile('Nächster Überfall', L.voll ? 'bereit, sobald du daheim bist' : `um ${zuUhr(L.at)} Uhr (in ${zuDauerText(L.at - Date.now())})`)
            : zeile('Nächster Überfall', 'die Leiste beginnt beim ersten Heimkommen')) +
          zeile('Nächste Welle', Z.welle || 1) + zeile('Abgewehrt', Z.siege || 0) +
          zeile('Mauern', `${zuStufe(Z.ms || 1).name} · ${z.mauer} Stück, ${z.tore} Tore`) +
          zeile('Türme', zuTurmZahl(Z, false) ? zhEsc(Z.turm.filter((e) => !zuIstWasser(e[2])).map((e) => zuTDef(e[2]).name).join(', ')) : 'noch keine (Bauen-Modus, „Turm“: Pfeil, Frost, Feuer)') +
          zeile('Wasserspender', zuTurmZahl(Z, true) ? zhEsc(Z.turm.filter((e) => zuIstWasser(e[2])).map((e) => zuTDef(e[2]).name).join(', ')) : 'noch keiner (Bauen-Modus, „Wasser“)') +
          zeile('Haus', Number.isInteger(Z.hausHp) ? (Z.hausHp <= 0 ? 'zerstört – reparieren!' : `${Z.hausHp} %`) : '100 %') +
          (SD.summe ? zeile('Schaden', `${zhEsc(zuSchadenText(SD))} · Reparieren ${zhGold(SD.summe)} Gold`) : '') + '</section>';
        const i = html.indexOf('<section class="zh-karte">', 30);
        return i > 0 ? html.slice(0, i) + karte + html.slice(i) : html.replace(/<\/div>$/, karte + '</div>');
      } catch (err) {
        return html;
      }
    };
  }
}
