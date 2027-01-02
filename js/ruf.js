'use strict';
// Ruf bei den vier Lagern (seit 16.11, docs/ruf-lager.md): Lichtwacht (Kristallabgrund), Seelenwacht (Seelenhain),
// Leuchtwacht (Nebelküste) und Sonnenhof (Himmelsterrassen). Ab Stufe 75 bringt jeder Sieg auf der Karte eines Lagers
// Ruf bei diesem Lager: Monster ab Stufe 70 (+1, Elite +5; die Kristallkaverne zählt zu Lichtwacht), Seelensteine (+20),
// der Weltboss der Karte (+150), Schatztruhen (+40, mit Wächter +60, Gewölbe +120) und einmal am Tag der Lagerauftrag
// des Ältesten (+250 und Gold). Nicht: Bosse, Instanzen, Arena, Schatzwächter, zu niedrige Seelensteine (stoneTooLow).
// Stufen: Fremd, Bekannt (500), Geschätzt (2.000), Verbündet (5.000), Hüter (10.000) – mehr gibt es nicht.
// Belohnungen je Lager: Bekannt ein Kochrezept (kochen.js), Geschätzt eine Färbung für Ewig-Ausrüstung (endgame80.js,
// beim Veredler – ansehen geht immer), Hüter ein Titel (Erfolg). Verbündet bei allen vier: das Sonnenlöwenjunge
// (haustiere.js); Hüter bei allen vier: Titel „Hüter der vier Lager“.
// Anzeige: Kasten im Fenster des Ältesten jeder dieser Karten (ui.renderElder) und eine Zeile in der Auftragsliste,
// solange der Lagerauftrag der Karte offen ist, auf der man steht. Aufstieg mit Banner, Ton und Funken (keine Ringe,
// Runen oder Sterne am Boden).
// Spielstand: p.ruf = { w: { Lager: Ruf }, tag: Tag (dailyKey), a: { Lager: Fortschritt im Lagerauftrag }, ab: { Lager: 1 } }

const RUF = {
  minLevel: 75, // ab dieser Stufe der Figur
  mobLevel: 70, // Monster und Seelensteine ab dieser Stufe (die drei Stufe-80-Lager haben Steine der Stufen 70–80)
  monster: 1,
  elite: 5,
  stein: 20,
  weltboss: 150,
  truhe: { truhe: 40, waechter: 60, gewoelbe: 120 },
  // Lagerauftrag: je Lager einmal am Tag, an manchen Tagen Monster, an anderen Seelensteine
  auftrag: { ruf: 250, gold: 50000, monster: 60, steine: 4 },
  max: 10000,
  meldung: 250 // eine Zeile im Protokoll je so viel Ruf (Monster und Steine melden sich sonst nicht einzeln)
};
const RUF_STUFEN = [
  { name: 'Fremd', ab: 0, c: '#b8b0c0' },
  { name: 'Bekannt', ab: 500, c: '#cfe8b8' },
  { name: 'Geschätzt', ab: 2000, c: '#9fd8ff' },
  { name: 'Verbündet', ab: 5000, c: '#d6b8ff' },
  { name: 'Hüter', ab: 10000, c: '#ffd96a' }
];
const RUF_LAGER = [
  {
    id: 'lichtwacht', map: 10, name: 'Lichtwacht', wb: 'wb_kristall', rezept: 'kristallsud', farbe: 'kristallglanz', titel: 'Hüter von Lichtwacht', c: '#9fe8ff',
    gruss: '„Lichtwacht hält den Abgrund in Schach – aber jede Klinge, die uns hilft, zählt. Wer uns beisteht, den vergessen wir nicht.“'
  },
  {
    id: 'seelenwacht', map: 17, name: 'Seelenwacht', wb: 'wb_hain', rezept: 'mondfisch', farbe: 'mondsilber', titel: 'Hüter von Seelenwacht', c: '#cdb8ff',
    gruss: '„Die Seelensteine im Hain flüstern Tag und Nacht. Wer sie zum Schweigen bringt, hat in Seelenwacht Freunde.“'
  },
  {
    id: 'leuchtwacht', map: 18, name: 'Leuchtwacht', wb: 'wb_riff', rezept: 'fischertopf', farbe: 'kuestennebel', titel: 'Hüter von Leuchtwacht', c: '#a8e0d8',
    gruss: '„Ohne das Licht der Wacht fänden unsere Boote nie heim. Hilf uns, die Küste sicher zu halten.“'
  },
  {
    id: 'sonnenhof', map: 19, name: 'Sonnenhof', wb: 'wb_sonne', rezept: 'sonnenplatte', farbe: 'morgenrot', titel: 'Hüter des Sonnenhofs', bei: 'beim Sonnenhof', c: '#ffd36a',
    gruss: '„Auf dem Sonnenhof teilen wir gern – mit allen, die die Terrassen schützen. Zeig uns, was du kannst.“'
  }
];
const RUF_BY_ID = Object.fromEntries(RUF_LAGER.map((L) => [L.id, L]));
const RUF_TIER = 'sonnenjunges'; // Haustier für „Verbündet“ bei allen vier (haustiere.js)
const rufDe = (n) => Math.round(n).toLocaleString('de-DE');
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('ruf')) SAVE_FIELDS.push('ruf');

// --- Rezepte (kochen.js): ab Kochstufe 60 und Ruf „Bekannt“ beim Lager ------------------------------------------------
if (typeof KOCH_REZEPTE !== 'undefined' && typeof KOCH_BY_ID !== 'undefined' && typeof FANG !== 'undefined') {
  for (const R of [
    { id: 'kristallsud', name: 'Kristallklarer Fischsud', stufe: 60, ruf: 'lichtwacht', zut: [['fisch', 'alle', 2], ['zutat', 'meersalz', 1], ['zutat', 'kraeuter', 1]], w: { def: 0.05, hp: 0.04 }, form: 'schale', c: ['#e0f4fa', '#4ab0d0'] },
    { id: 'mondfisch', name: 'Mondfisch im Kräutermantel', stufe: 60, ruf: 'seelenwacht', zut: [['fisch', 'suess', 1], ['zutat', 'kraeuter', 2], ['zutat', 'butter', 1]], w: { regen: 0.004, hp: 0.04 }, form: 'teller', c: ['#c8c0e8', '#6ab04a'] },
    { id: 'fischertopf', name: 'Fischertopf der Leuchtwacht', stufe: 60, ruf: 'leuchtwacht', zut: [['fisch', 'meer', 2], ['zutat', 'fladenbrot', 1], ['zutat', 'butter', 1]], w: { xp: 0.05, hp: 0.04 }, form: 'topf', c: ['#3a5a62', '#e8c890'] },
    { id: 'sonnenplatte', name: 'Grillplatte vom Sonnenhof', stufe: 60, ruf: 'sonnenhof', zut: [['fisch', 'alle', 1], ['zutat', 'wildfleisch', 2], ['zutat', 'kraeuter', 1]], w: { xp: 0.04, def: 0.05 }, form: 'platte', c: ['#c8602a', '#ffd34d'] }
  ]) {
    if (KOCH_BY_ID[R.id]) continue;
    KOCH_REZEPTE.push(R);
    KOCH_BY_ID[R.id] = R;
    FANG[R.id] = { id: R.id, art: 'mahl', name: R.name, form: R.form, c: R.c, r: 3, preis: Math.round(25 + R.stufe * 9) };
  }
}
// --- Färbungen (endgame80.js): ab Ruf „Geschätzt“ beim Lager ---------------------------------------------------------
if (typeof E80_DYES !== 'undefined') {
  const neu = {
    kristallglanz: { name: 'Kristallglanz', c: '#3a9ab8', m: '#e8fbff', ruf: 'lichtwacht' },
    mondsilber: { name: 'Mondsilber', c: '#8890aa', m: '#f2f4ff', ruf: 'seelenwacht' },
    kuestennebel: { name: 'Küstennebel', c: '#4a6a70', m: '#c8dce0', ruf: 'leuchtwacht' },
    morgenrot: { name: 'Morgenrot', c: '#b8482a', m: '#ffd890', ruf: 'sonnenhof' }
  };
  for (const [id, D] of Object.entries(neu)) if (!E80_DYES[id]) E80_DYES[id] = Object.assign(D, { id });
}

// --- Lesen (ohne den Spielstand anzufassen: auch für Erfolge) ------------------------------------------------------------
function rufWert(p, id) {
  const v = p && p.ruf && p.ruf.w && typeof p.ruf.w === 'object' ? +p.ruf.w[id] : 0;
  return Number.isFinite(v) && v > 0 ? Math.min(RUF.max, Math.floor(v)) : 0;
}
function rufStufe(v) {
  let s = 0;
  for (let i = 1; i < RUF_STUFEN.length; i++) if (v >= RUF_STUFEN[i].ab) s = i;
  return s;
}
const rufStufeBei = (p, id) => rufStufe(rufWert(p, id));
// Wie viele Lager mindestens auf Stufe s
const rufZahl = (p, s) => RUF_LAGER.filter((L) => rufStufeBei(p, L.id) >= s).length;

function rufState(p) {
  p = p || game.player;
  const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  p.ruf = obj(p.ruf);
  const R = p.ruf;
  const w = obj(R.w);
  R.w = {};
  for (const L of RUF_LAGER) {
    const v = +w[L.id];
    if (Number.isFinite(v) && v > 0) R.w[L.id] = Math.min(RUF.max, Math.floor(v));
  }
  const tag = typeof dailyKey === 'function' ? dailyKey() : '';
  if (R.tag !== tag) {
    R.tag = tag;
    R.a = {};
    R.ab = {};
  }
  const a = obj(R.a);
  const ab = obj(R.ab);
  R.a = {};
  R.ab = {};
  for (const L of RUF_LAGER) {
    const n = Math.floor(+a[L.id]);
    if (n > 0) R.a[L.id] = Math.min(999, n);
    if (ab[L.id]) R.ab[L.id] = 1;
  }
  return R;
}

// --- Freigaben (kochen.js, endgame80.js) -----------------------------------------------------------------------------
function rufRezeptFrei(p, R) {
  const L = R && RUF_BY_ID[R.ruf];
  return !L || rufStufeBei(p, L.id) >= 1;
}
function rufFarbeFrei(p, D) {
  const L = D && RUF_BY_ID[D.ruf];
  return !L || rufStufeBei(p, L.id) >= 2;
}
// „Erst ab Ruf „Bekannt“ · Lichtwacht“ (zwei Teile, beide übersetzt)
const rufGrund = (s, id) => (RUF_BY_ID[id] ? `Erst ab Ruf „${RUF_STUFEN[s].name}“ · ${RUF_BY_ID[id].name}` : '');
const rufRezeptGrund = (R) => rufGrund(1, R && R.ruf);
const rufFarbeGrund = (D) => rufGrund(2, D && D.ruf);

// --- Ruf geben ---------------------------------------------------------------------------------------------------------
// laut: eigene Zeile im Protokoll (Weltboss, Truhe, Lagerauftrag); sonst nur alle RUF.meldung Punkte eine Zeile
function rufGeben(L, n, laut) {
  const p = game.player;
  if (!p || !L || !(n > 0) || p.level < RUF.minLevel) return 0;
  const R = rufState(p);
  const alt = R.w[L.id] | 0;
  if (alt >= RUF.max) return 0;
  const neu = Math.min(RUF.max, alt + Math.round(n));
  R.w[L.id] = neu;
  const s0 = rufStufe(alt);
  const s1 = rufStufe(neu);
  const N = RUF_STUFEN[s1 + 1];
  if (laut) ui.log(`Ruf · ${L.name} · +${rufDe(neu - alt)}`, 'info');
  else if (s1 === s0 && N && Math.floor(neu / RUF.meldung) > Math.floor(alt / RUF.meldung)) ui.log(`Ruf · ${L.name} · ${rufDe(neu)} / ${rufDe(N.ab)}`, 'info');
  if (s1 > s0) rufAufstieg(p, L, s1);
  return neu - alt;
}
function rufAufstieg(p, L, s) {
  const S = RUF_STUFEN[s];
  ui.banner('Ruf · ' + S.name, L.name);
  ui.log(`Ruf · ${L.name} · ${S.name}`, 'level');
  const R = typeof KOCH_BY_ID !== 'undefined' ? KOCH_BY_ID[L.rezept] : null;
  const D = typeof E80_DYES !== 'undefined' ? E80_DYES[L.farbe] : null;
  if (s === 1 && R) ui.log(`Neues Rezept · ${R.name}`, 'level');
  if (s === 2 && D) ui.log(`Neue Färbung · ${D.name}`, 'level');
  if (s === 3) ui.log(`Verbündet bei ${rufZahl(p, 3)} von ${RUF_LAGER.length} Lagern`, 'info');
  try { if (typeof sfx !== 'undefined' && sfx.success) sfx.success(); } catch (err) { /* ohne Ton */ }
  if (typeof particles === 'function' && typeof feetY === 'function') {
    particles(p.x, feetY(p) - 18, { count: 30, color: [L.c, '#ffffff', S.c], angle: -Math.PI / 2, spread: 1.2, speed: [70, 190], life: [0.5, 1], size: [1.6, 3.4], drag: 1.6, jitter: 12 });
  }
  if (s >= 3) rufTierPruefen(p);
  if (typeof saveGame === 'function') saveGame();
}
// Verbündet bei allen vier: das Sonnenlöwenjunge (einmal; hstGeben gibt jedes Tier nur einmal)
function rufTierPruefen(p) {
  if (!p || p !== game.player || rufZahl(p, 3) < RUF_LAGER.length) return;
  if (typeof hstGeben === 'function' && typeof hstHat === 'function' && !hstHat(p, RUF_TIER)) hstGeben(RUF_TIER);
}

// --- Woher der Ruf kommt ---------------------------------------------------------------------------------------------
// Lager eines Monsters: Gebiet seines Zuhauses (offene Karte oder Dungeon mit Eingang auf dieser Karte)
function rufLagerVon(m) {
  const x = m.homeX != null ? m.homeX : m.x;
  const y = m.homeY != null ? m.homeY : m.y;
  if (!Number.isFinite(x) || !Number.isFinite(y) || !game.world || !game.world.zoneIdx || typeof zoneAt !== 'function') return null;
  const z = zoneAt(x, y);
  if (!z || z.safe) return null;
  const map = z.map != null ? z.map : z.entry ? z.entry.map : null;
  return RUF_LAGER.find((L) => L.map === map) || null;
}
// Sieg über ein Monster oder einen Seelenstein (questEvent, auch auf Mitspieler-Seite über rewardKill)
function rufSieg(kind, m) {
  const p = game.player;
  if (!p || !m || p.level < RUF.minLevel || (kind !== 'kill' && kind !== 'stone')) return;
  const t = m.type;
  if (t && (t.boss || t.raid || t.raidBoss || t.crystal || t.weltboss || t.inst)) return;
  if (m.duelProxy || m.schatzW || m.raidAdd || (m.level | 0) < RUF.mobLevel) return;
  if (typeof stoneTooLow === 'function' && stoneTooLow(m, p)) return;
  const L = rufLagerVon(m);
  if (!L) return;
  const stein = kind === 'stone' || !!m.isStone;
  rufGeben(L, stein ? RUF.stein : m.elite80 ? RUF.elite : RUF.monster);
  rufZaehlen(p, L, stein ? 'steine' : 'monster');
}
if (typeof questEvent === 'function') {
  const _rufQuestEvent = questEvent;
  questEvent = function (kind, m) {
    const r = _rufQuestEvent.apply(this, arguments);
    try { rufSieg(kind, m); } catch (err) { /* Ruf darf den Sieg nie stören */ }
    return r;
  };
}
// Weltboss der Karte (für jeden, der mitgekämpft hat)
if (typeof weltbossLoot === 'function') {
  const _rufWeltboss = weltbossLoot;
  weltbossLoot = function (m) {
    const r = _rufWeltboss.apply(this, arguments);
    try {
      const L = m ? RUF_LAGER.find((x) => x.wb === m.typeId) : null;
      if (L) rufGeben(L, RUF.weltboss, true);
    } catch (err) { /* wie oben */ }
    return r;
  };
}
// Schatztruhen (schatzkarten.js): Truhe, Truhe nach einem Wächter oder Gewölbe auf der Karte eines Lagers
if (typeof schatzTruhe === 'function') {
  const _rufTruhe = schatzTruhe;
  schatzTruhe = function (art, x, y) {
    const r = _rufTruhe.apply(this, arguments);
    try {
      const wm = typeof mapOfTile === 'function' ? mapOfTile(x / TILE, y / TILE) : null;
      const L = wm ? RUF_LAGER.find((l) => l.map === wm.id) : null;
      if (L) rufGeben(L, RUF.truhe[art] || RUF.truhe.truhe, true);
    } catch (err) { /* wie oben */ }
    return r;
  };
}

// --- Lagerauftrag (einmal am Tag je Lager, abgeben beim Ältesten) ---------------------------------------------------------
function rufHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rufAuftrag(p, L) {
  const R = rufState(p);
  const art = rufHash(R.tag + '|' + L.id) % 2 ? 'monster' : 'steine';
  const need = RUF.auftrag[art];
  return { art, need, n: Math.min(need, R.a[L.id] | 0), ab: !!R.ab[L.id] };
}
const rufAuftragText = (A) => (A.art === 'steine' ? `Zerstöre ${A.need} Seelensteine auf dieser Karte.` : `Besiege ${A.need} Monster auf dieser Karte.`);
function rufZaehlen(p, L, art) {
  const A = rufAuftrag(p, L);
  if (A.ab || A.art !== art || A.n >= A.need) return;
  const R = rufState(p);
  R.a[L.id] = A.n + 1;
  if (A.n + 1 >= A.need) {
    ui.log(`Lagerauftrag · ${L.name} · ✔ Abgeben beim Ältesten`, 'level');
    try { if (typeof sfx !== 'undefined' && sfx.saved) sfx.saved(); } catch (err) { /* ohne Ton */ }
  }
}
function rufAbgeben(L) {
  const p = game.player;
  if (!p || !L || p.level < RUF.minLevel) return false;
  const A = rufAuftrag(p, L);
  if (A.ab || A.n < A.need) return false;
  rufState(p).ab[L.id] = 1;
  p.gold += RUF.auftrag.gold;
  ui.loot('Gold', RUF.auftrag.gold, lootIconUrl('gold'), '#ffd96a');
  ui.banner('Lagerauftrag erledigt', L.name);
  rufGeben(L, RUF.auftrag.ruf, true);
  try { if (typeof sfx !== 'undefined' && sfx.success) sfx.success(); } catch (err) { /* ohne Ton */ }
  if (typeof saveGame === 'function') saveGame();
  return true;
}
// Zeile in der Auftragsliste (grün, wie die Tagesaufträge): nur der Lagerauftrag der Karte, auf der man steht
function rufTrackRows() {
  const p = game.player;
  if (!p || p.level < RUF.minLevel || typeof mapOfTile !== 'function') return [];
  const wm = mapOfTile(p.x / TILE, p.y / TILE);
  const L = wm ? RUF_LAGER.find((l) => l.map === wm.id) : null;
  if (!L) return [];
  const A = rufAuftrag(p, L);
  if (A.ab) return [];
  return [{
    key: 'ruf:' + L.id, title: 'Lagerauftrag · ' + L.name, goal: A.art === 'steine' ? `${A.need} Seelensteine zerstören` : `${A.need} Monster besiegen`,
    have: A.n, need: A.need, where: typeof mapName === 'function' ? mapName(L.map) : L.name, giver: typeof elderPlace === 'function' ? elderPlace(L.map) : L.name
  }];
}
if (typeof aufgTrackRows === 'function') {
  const _rufTrack = aufgTrackRows;
  aufgTrackRows = function () {
    const out = _rufTrack.apply(this, arguments);
    try { return out.concat(rufTrackRows()); } catch (err) { return out; }
  };
}

// --- Kasten im Fenster des Ältesten --------------------------------------------------------------------------------------
function rufCss() {
  if (document.getElementById('rufCss')) return;
  const st = document.createElement('style');
  st.id = 'rufCss';
  st.textContent = `
.ruf-box { margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(255,211,77,.4); }
.ruf-box h3 { margin: 2px 0 4px; }
.ruf-box .ruf-gruss { margin: 0 0 8px; color: var(--muted); font-style: italic; }
.ruf-stand { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin: 0 0 4px; }
.ruf-stand b { font-size: 17px; }
.ruf-stand .ruf-zahl { color: #e8dcff; font-variant-numeric: tabular-nums; }
.ruf-balken { position: relative; height: 8px; border-radius: 5px; background: rgba(255,255,255,.08); overflow: hidden; margin: 0 0 6px; }
.ruf-balken i { position: absolute; inset: 0 auto 0 0; border-radius: 5px; background: linear-gradient(90deg, var(--ruf-a, #9fd8ff), #fff3d0); }
.ruf-liste { list-style: none; padding: 0; margin: 6px 0 10px; display: flex; flex-direction: column; gap: 4px; }
.ruf-liste li { display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; font-size: 13px; color: var(--muted); }
.ruf-liste li.ok { color: inherit; }
.ruf-liste li > b { min-width: 74px; }
.ruf-liste li > small { min-width: 44px; color: #b8acd0; font-variant-numeric: tabular-nums; }
.ruf-liste .ruf-haken { width: 14px; text-align: center; color: #8fe88f; }
.ruf-liste li:not(.ok) .ruf-haken { color: #6a6278; }
.ruf-farbe { display: inline-block; width: 10px; height: 10px; border-radius: 3px; border: 2px solid; vertical-align: -1px; margin-right: 4px; }
.ruf-quellen { list-style: none; padding: 0; margin: 4px 0 10px; font-size: 13px; display: grid; gap: 2px; }
.ruf-quellen b { color: #ffd96a; }
.ruf-quellen small { color: var(--muted); }
.ruf-auftrag { border: 1px solid rgba(143,232,143,.3); border-radius: 8px; padding: 8px 10px; margin: 0 0 10px; background: rgba(60,120,60,.08); }
.ruf-auftrag p { margin: 0 0 6px; }
.ruf-auftrag .ruf-balken i { background: linear-gradient(90deg, #6ac86a, #cfe8b8); }
.ruf-auftrag .btn { margin-top: 2px; }
.ruf-andere { font-size: 12.5px; color: var(--muted); margin: 0; }
.ruf-andere b { font-weight: 700; }
`;
  document.head.appendChild(st);
}
function rufBoxHtml(p, L) {
  const v = rufWert(p, L.id);
  const s = rufStufe(v);
  const S = RUF_STUFEN[s];
  const N = RUF_STUFEN[s + 1];
  const pct = N ? Math.max(0, Math.min(100, ((v - S.ab) / (N.ab - S.ab)) * 100)) : 100;
  const R = typeof KOCH_BY_ID !== 'undefined' ? KOCH_BY_ID[L.rezept] : null;
  const D = typeof E80_DYES !== 'undefined' ? E80_DYES[L.farbe] : null;
  const T = typeof HST_BY_ID !== 'undefined' ? HST_BY_ID[RUF_TIER] : null;
  const wb = typeof MONSTER_TYPES !== 'undefined' && MONSTER_TYPES[L.wb] ? MONSTER_TYPES[L.wb].name : '';
  const lohn = [
    '',
    R ? `<span>Kochrezept:</span> <b>${R.name}</b>` : '',
    D ? `<span>Färbung:</span> <b><i class="ruf-farbe" style="background:${D.c};border-color:${D.m}"></i>${D.name}</b> <small>(Ewig-Ausrüstung, beim Veredler)</small>` : '',
    T ? `<span>Haustier:</span> <b>${T.name}</b> <small>(Verbündet bei allen vier Lagern)</small>` : '',
    `<span>Titel:</span> <b>${L.titel}</b>`
  ];
  const liste = RUF_STUFEN.slice(1).map((X, i) => {
    const k = i + 1;
    return `<li class="${s >= k ? 'ok' : ''}"><span class="ruf-haken">${s >= k ? '✔' : '·'}</span><b style="color:${X.c}">${X.name}</b><small>${rufDe(X.ab)}</small><span class="ruf-lohn">${lohn[k]}</span></li>`;
  }).join('');
  let h = `<p class="quest-step">Ruf bei den vier Lagern</p><h3>Ruf · ${L.name}</h3><p class="ruf-gruss">${L.gruss}</p>` +
    `<p class="ruf-stand"><b style="color:${S.c}">${S.name}</b>` +
    (N ? `<span class="ruf-zahl">${rufDe(v)} / ${rufDe(N.ab)}</span><small><span>Nächste Stufe</span>: <span>${N.name}</span></small>` : `<span class="ruf-zahl">${rufDe(v)}</span><small>Höchste Stufe erreicht</small>`) + '</p>' +
    `<div class="ruf-balken" style="--ruf-a:${L.c}"><i style="width:${pct.toFixed(1)}%"></i></div>` +
    `<ul class="ruf-liste">${liste}</ul>`;
  if (p.level < RUF.minLevel) return h + `<p class="hint-text">Ruf gibt es ab Stufe ${RUF.minLevel}.</p>`;
  const A = rufAuftrag(p, L);
  h += `<div class="ruf-auftrag"><p><strong>Lagerauftrag heute:</strong> <span>${rufAuftragText(A)}</span></p>`;
  if (A.ab) h += '<p class="hint-text">Erledigt – morgen gibt es einen neuen Lagerauftrag.</p>';
  else {
    h += `<div class="ruf-balken"><i style="width:${((A.n / A.need) * 100).toFixed(1)}%"></i></div>` +
      `<p class="hint-text"><span>Fortschritt: ${A.n} / ${A.need}</span> · <span>+${RUF.auftrag.ruf} Ruf</span> · <span>${rufDe(RUF.auftrag.gold)} Gold</span></p>` +
      (A.n >= A.need ? '<button type="button" class="btn btn-primary" data-rufab="1">Abgeben</button>' : '');
  }
  h += '</div><p><strong>So bekommst du hier Ruf:</strong></p><ul class="ruf-quellen">' +
    `<li><span>Monster ab Stufe ${RUF.mobLevel} auf dieser Karte</span> <b>+${RUF.monster}</b> <small>(Elite +${RUF.elite})</small></li>` +
    `<li><span>Seelensteine</span> <b>+${RUF.stein}</b></li>` +
    (wb ? `<li><span>Weltboss:</span> <span>${wb}</span> <b>+${RUF.weltboss}</b></li>` : '') +
    `<li><span>Schatztruhen</span> <b>+${RUF.truhe.truhe}</b> <small>(Gewölbe +${RUF.truhe.gewoelbe})</small></li>` +
    `<li><span>Lagerauftrag</span> <b>+${RUF.auftrag.ruf}</b> <small>(einmal am Tag)</small></li></ul>`;
  const andere = RUF_LAGER.filter((x) => x !== L).map((x) => {
    const X = RUF_STUFEN[rufStufeBei(p, x.id)];
    return `<span>${x.name}</span> <b style="color:${X.c}">${X.name}</b>`;
  });
  return h + `<p class="ruf-andere"><span>Andere Lager:</span> ${andere.join(' · ')}</p>`;
}
function rufBox(npc) {
  const p = game.player;
  const body = $('npcBody');
  if (!p || !body || !npc || typeof npcMapId !== 'function' || body.querySelector('.ruf-box')) return;
  const L = RUF_LAGER.find((l) => l.map === npcMapId(npc));
  if (!L) return;
  rufCss();
  rufTierPruefen(p);
  const box = document.createElement('div');
  box.className = 'ruf-box';
  box.innerHTML = rufBoxHtml(p, L);
  body.appendChild(box);
  const b = box.querySelector('[data-rufab]');
  if (b) b.addEventListener('click', () => {
    if (rufAbgeben(L) && typeof ui.renderQuestTrack === 'function') ui.renderQuestTrack();
    ui.renderElder(npc);
  });
}
if (typeof ui !== 'undefined' && typeof ui.renderElder === 'function') {
  const _rufElder = ui.renderElder;
  ui.renderElder = function (npc) {
    const r = _rufElder.apply(this, arguments);
    try { rufBox(npc); } catch (err) { /* der Älteste spricht trotzdem */ }
    return r;
  };
}

// --- Erfolge und Titel (erfolge.js) ----------------------------------------------------------------------------------
if (typeof ERFOLGE !== 'undefined' && typeof ERFOLG_BY_ID !== 'undefined') {
  const add = (E) => {
    if (ERFOLG_BY_ID[E.id]) return;
    ERFOLGE.push(E);
    ERFOLG_BY_ID[E.id] = E;
  };
  add({ id: 'ruf-erst', kat: 'Ruf', name: 'Gern gesehen', text: 'Werde bei einem Lager „Bekannt“', need: 1, val: (p) => rufZahl(p, 1), pts: 10 });
  for (const L of RUF_LAGER) {
    add({ id: 'ruf-' + L.id, kat: 'Ruf', name: L.titel, text: `Sammle {n} Ruf ${L.bei || 'bei ' + L.name}`, need: RUF.max, val: (p) => rufWert(p, L.id), pts: 25, titel: L.titel });
  }
  add({ id: 'ruf-vier', kat: 'Ruf', name: 'Freund der vier Lager', text: 'Werde bei allen {n} Lagern „Verbündet“', need: RUF_LAGER.length, val: (p) => rufZahl(p, 3), pts: 30 });
  add({ id: 'ruf-hueter', kat: 'Ruf', name: 'Hüter der vier Lager', text: 'Werde bei allen {n} Lagern Hüter', need: RUF_LAGER.length, val: (p) => rufZahl(p, 4), pts: 60, titel: 'Hüter der vier Lager' });
}

// --- Ratgeber ----------------------------------------------------------------------------------------------------------
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'quests', p: 3, q: 'Was bringt der Ruf bei den vier Lagern?',
    a: `Ab Stufe ${RUF.minLevel} machst du dir bei den Lagern der Stufe-80-Karten einen Namen: <b>Lichtwacht</b> (Kristallabgrund), <b>Seelenwacht</b> (Seelenhain), ` +
      '<b>Leuchtwacht</b> (Nebelküste) und <b>Sonnenhof</b> (Himmelsterrassen). Ruf gibt es für Monster und Seelensteine auf der Karte des Lagers, ' +
      `für ihren Weltboss, für Schatztruhen und einmal am Tag für den <b>Lagerauftrag</b> des Ältesten (+${RUF.auftrag.ruf}). ` +
      'Stufen: Fremd, Bekannt, Geschätzt, Verbündet, Hüter. Bekannt bringt ein Kochrezept des Lagers, Geschätzt eine Färbung für Ewig-Ausrüstung (beim Veredler), ' +
      'Hüter einen Titel. Wer bei allen vier Lagern verbündet ist, bekommt das <b>Sonnenlöwenjunge</b>. Den Stand zeigt der Älteste jedes Lagers.',
    k: 'ruf lager lichtwacht seelenwacht leuchtwacht sonnenhof ältester lagerauftrag färbung rezept kochen titel hüter haustier sonnenlöwe stufe 80 endgame'
  });
}
