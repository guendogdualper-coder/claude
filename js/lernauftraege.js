// Lernaufträge (seit 16.38): eine kurze Reihe am Anfang, die jedes wichtige System einmal erklärt und gleich ausprobieren
// lässt – Tränke, Werte und Fertigkeiten, Seelensteine, Schmied, Boni, Angeln, Kochen, Jagd, Wegweiserin. Jeder Schritt
// sagt, was zu tun ist und wie. Geschafft ist er, sobald man es getan hat (Haken an den Spielfunktionen, dazu ein Blick in
// den Spielstand); die Belohnung macht den nächsten Schritt möglich (Gold und Splitter für den Schmied, Verstärkung und
// Switcher für die Boni, Gold für die Angel).
// Zu sehen in der Auftragsliste (hellblau, gleich unter dem Hauptauftrag, „?“ öffnet die Erklärung), im Questfenster (L)
// mit Erklärung, allen Schritten und den Knöpfen Verfolgen, Überspringen und Ausblenden, als „!“ über dem zuständigen
// Bewohner und als Kasten in dessen Fenster.
// Stand: questState().lern = { i: Schritt, f: { erledigte Handgriffe }, aus: ausgeblendet, fertig, alt: zu weit für die
// Reihe (ab Stufe 6 beim ersten Laden) } – wird mit den Aufträgen gespeichert.

const LERN = { startBis: 5, farbe: '#7fd0ff' };

// Taste einer Aktion, wie in den Einstellungen belegt (tasten.js)
const lernTaste = (id, std) => {
  try { return typeof actionKey === 'function' && typeof keyLabel === 'function' ? keyLabel(actionKey(id)) || std : std; } catch (err) { return std; }
};
// „ (C)“ hinter einem Fensternamen – am Handy (Fingerbedienung) ohne Taste
const lernKl = (id, std) => (typeof input !== 'undefined' && input.touchUi ? '' : ` (${lernTaste(id, std)})`);
// Text je Gerät (seit 17.01: am Handy nannten die Erklärungen noch Tasten)
const lernJe = (pc, handy) => (typeof input !== 'undefined' && input.touchUi ? handy : pc);

// Schritte: titel, ziel (kurz, Auftragsliste), text() (Erklärung), wo() (Ort), rolle (Bewohner: „!“, Pfeil, Kasten),
// stein (Pfeil zum Seelenstein dieser Stufe), ab (Stufe), need, have(p, L), lohn (giveReward), mats (direkt, sonst
// würden Verstärkungen zu Splittern), xp (Anteil an questXp), fuer (wofür die Belohnung gedacht ist)
const LERN_SCHRITTE = [
  {
    id: 'trank', titel: 'Vorrat anlegen', rolle: 'haendler',
    ziel: 'Kaufe bei der Händlerin einen Trank',
    text: () => 'Tränke retten dir im Kampf das Leben. Geh zur Händlerin, ' + lernJe(
      `sprich sie an (${lernTaste('interact', 'F')} oder anklicken) und kaufe einen Heil- oder Manatrank. Im Kampf trinkst du mit ${lernTaste('potHp', 'Q')} (Leben) und ${lernTaste('potMp', 'E')} (Mana).`,
      'tipp sie an und kaufe einen Heil- oder Manatrank. Im Kampf trinkst du mit den zwei Trank-Knöpfen links neben dem Angriffsknopf.'),
    wo: () => 'Händlerin in der Stadt',
    need: 1, have: (p, L) => (L.f.trank ? 1 : 0),
    lohn: { gold: 50 }, xp: 0.06
  },
  {
    id: 'werte', titel: 'Stärker werden', ab: 2,
    ziel: 'Verteile einen Statuspunkt und einen Fertigkeitspunkt',
    text: () => `Mit jeder Stufe bekommst du 2 Statuspunkte und 1 Fertigkeitspunkt. Öffne das Charakterfenster (${lernJe(lernTaste('char', 'C'), 'dein Bild oben links')}): Bei den Werten verteilst du Statuspunkte mit „+“ – Stärke, Geschick, Intelligenz oder Leben –, darunter machst du eine Fertigkeit stärker.`,
    wo: () => `Charakterfenster${lernKl('char', 'C')}`,
    need: 2,
    have: (p, L) => (L.f.attr || (p.level > 1 && !p.statPoints) ? 1 : 0) + (L.f.skill || (p.level > 1 && !p.skillPoints) ? 1 : 0),
    lohn: { potions: 2 }, xp: 0.08
  },
  {
    id: 'stein', titel: 'Seelensteine', ab: 3, stein: 5,
    ziel: 'Zerstöre einen Seelenstein',
    text: () => 'Überall brechen Seelensteine aus der Erde. Greifst du einen an, ruft er Monster – zerstörst du ihn, lässt er Seelensplitter fallen, oft Tränke, manchmal Ausrüstung und Verstärkungen. Splitter brauchst du beim Schmied. Der erste Stein ist zugleich ein Auftrag des Ältesten.',
    wo: () => (typeof stoneWhere === 'function' ? stoneWhere(5) : 'draußen vor der Stadt'),
    need: 1, have: (p, L) => (L.f.stein || p.stones > 0 ? 1 : 0),
    lohn: { gold: 120, splinters: 2, scrolls: 1 }, xp: 0.08, fuer: 'für den Schmied'
  },
  {
    id: 'schmied', titel: 'Beim Schmied', rolle: 'schmied',
    ziel: 'Verbessere einen Gegenstand auf +1',
    text: () => `Der Schmied macht deine Ausrüstung stärker – jede Stufe kostet Gold und Seelensplitter. Wähle im Schmiedefenster einen Gegenstand und drücke „Verbessern“. Eine Verbesserung kann misslingen, ohne Schutz kann der Gegenstand dabei zerbrechen: Setz den Haken bei „${typeof BLESSING !== 'undefined' ? BLESSING.name : 'Segensschriftrolle'}“, dann passiert ihm nichts. Höhere Stufen brauchen zusätzlich Teile von Monstern.`,
    wo: () => 'Schmied in der Stadt',
    need: 1, have: (p, L) => (L.f.plus ? 1 : 0),
    mats: { boniPlus: 1, switcher: 1 }, xp: 0.08, fuer: 'für die Boni'
  },
  {
    id: 'boni', titel: 'Boni draufpacken',
    ziel: 'Füge mit einer Verstärkung einen Bonus hinzu und würfle ihn mit dem Switcher neu',
    text: () => `Gegenstände tragen bis zu fünf Boni, etwa mehr Angriff, Leben oder Tempo. Öffne das Inventar${lernKl('inv', 'I')}, tippe einen Gegenstand an und nutze die Knöpfe unter seinen Werten: „Boni +“ (Verstärkung) fügt einen Bonus hinzu, „Switcher“ würfelt alle Boni neu – die Anzahl bleibt. Was gerade passt, leuchtet golden. Nachschub gibt es aus Seelensteinen und in der Tagesbelohnung${lernKl('daily', 'T')}.`,
    wo: () => `Inventar${lernKl('inv', 'I')}`,
    need: 2, have: (p, L) => (L.f.boni ? 1 : 0) + (L.f.switch ? 1 : 0),
    lohn: { gold: 260 }, xp: 0.08, fuer: 'für die Angel'
  },
  {
    id: 'rute', titel: 'Die erste Angel', rolle: 'fischerin',
    ziel: 'Kaufe bei der Fischerin eine Angelrute',
    text: () => 'Angeln bringt Fische zum Kochen, Schätze aus dem Wasser und eigene Erfolge. Die Fischerin am Wasser verkauft Ruten – fang mit der Haselrute an. Bessere Ruten beißen schneller, haben einen breiteren grünen Bereich und holen öfter Seltenes.',
    wo: () => 'Fischerin am Wasser in der Stadt',
    need: 1, have: (p) => (typeof anState === 'function' && anState(p).rute >= 0 ? 1 : 0),
    lohn: { potions: 1 }, xp: 0.05
  },
  {
    id: 'fisch', titel: 'Der erste Fang', rolle: 'fischerin',
    ziel: 'Fange einen Fisch',
    text: () => `Stell dich ans Ufer und ${lernJe(`drück ${lernTaste('angeln', 'K')} (oder ${lernTaste('interact', 'F')} am Wasser)`, 'tipp auf „Angeln“')}. Zuckt der Schwimmer, schlag sofort an. Im Drill hältst du die Spannung im grünen Bereich: halten zieht die Schnur ein, loslassen gibt nach.`,
    wo: () => 'am Wasser – gleich bei der Fischerin',
    need: 1, have: (p, L) => (L.f.fisch || (typeof anState === 'function' && anState(p).n > 0) ? 1 : 0),
    lohn: { gold: 60 }, xp: 0.06
  },
  {
    id: 'kochen', titel: 'Am Feuer', rolle: 'kochstelle',
    ziel: 'Brate einen Fischspieß und iss ihn',
    text: () => 'An der Kochstelle neben der Fischerin – oder an deinem eigenen Lagerfeuer draußen – wird aus Fisch ein Gericht. Koche einen Fischspieß und iss ihn gleich: Gerichte stärken dich eine ganze Weile.',
    wo: () => 'Kochstelle neben der Fischerin',
    need: 2, have: (p, L) => (L.f.koch || (typeof kochState === 'function' && kochState(p).n > 0) ? 1 : 0) + (L.f.essen ? 1 : 0),
    lohn: { potions: 2 }, xp: 0.06
  },
  {
    id: 'jagd', titel: 'Auf der Jagd', rolle: 'jaegerin',
    ziel: 'Erfülle einen Jagdauftrag der Jägerin',
    text: () => 'Die Jägerin vergibt Jagdaufträge: Besiege eine Anzahl bestimmter Monster und hol dir danach bei ihr die Belohnung ab. Solche Nebenaufträge gibt es auch bei Wanderern draußen, bei Bewohnern in den Häusern und nachts bei den Nachtwanderern.',
    wo: () => 'Jägerin in der Stadt',
    need: 1, have: (p, L) => (L.f.jagd || (questState().hunts || 0) > 0 ? 1 : 0),
    lohn: { gold: 80 }, xp: 0.08
  },
  {
    id: 'reise', titel: 'Weite Wege', rolle: 'teleport',
    ziel: 'Reise mit der Wegweiserin',
    text: () => 'Die Wegweiserin bringt dich gegen etwas Gold sofort in jedes Gebiet, das du schon betreten darfst – das spart lange Wege. Ganz neue Länder öffnet später das Weltentor (ab Stufe 10).',
    wo: () => 'Wegweiserin in der Stadt',
    need: 1, have: (p, L) => (L.f.reise ? 1 : 0),
    lohn: { gold: 80 }, xp: 0.06
  }
];
// zum Schluss, wenn alle Schritte geschafft sind
const LERN_ENDE = { lohn: { gold: 200, splinters: 3, potions: 3, scrolls: 1 }, xp: 0.15 };

function lernState() {
  if (typeof game === 'undefined' || !game.player || typeof questState !== 'function') return null;
  const q = questState();
  if (!q) return null;
  if (!q.lern) {
    q.lern = game.player.level <= LERN.startBis ? { i: 0, f: {} } : { aus: true, alt: true, f: {} };
    if (!q.lern.alt) setTimeout(() => {
      if (typeof ui !== 'undefined' && lernSchritt()) ui.log(`Lernaufträge: Sie zeigen dir Schritt für Schritt, wie alles geht – Schmied, Boni, Angeln, Kochen und mehr. Du findest sie hellblau in der Auftragsliste; das „?“ öffnet die Erklärung.`, 'info');
    }, 8000);
  }
  if (!q.lern.f) q.lern.f = {};
  return q.lern;
}
// laufender Schritt (null: ausgeblendet, fertig oder nie angefangen)
function lernSchritt() {
  const L = lernState();
  if (!L || L.aus || L.fertig) return null;
  return LERN_SCHRITTE[L.i] || null;
}
// Schritt wartet noch auf die Stufe
const lernZuFrueh = (S, p) => p.level < (S.ab || 1);

function lernFlag(k) {
  const L = lernState();
  if (!L || L.fertig || L.f[k]) return;
  L.f[k] = 1;
  setTimeout(lernPruefen, 60);
}

function lernPruefen() {
  const p = typeof game !== 'undefined' ? game.player : null;
  if (!p || p.dead || !game.world) return;
  const L = lernState();
  if (!L || L.aus || L.fertig) return;
  const S = LERN_SCHRITTE[L.i];
  if (!S) {
    L.fertig = true;
    return;
  }
  if (lernZuFrueh(S, p)) return;
  if (S.have(p, L) < S.need) return;
  lernGeschafft(S, L);
}

function lernXp(f) {
  const p = game.player;
  return typeof questXp === 'function' ? questXp(Math.max(1, p.level), f) : 0;
}

function lernGeschafft(S, L) {
  const p = game.player;
  L.i++;
  if (L.i >= LERN_SCHRITTE.length) L.fertig = true;
  ui.log(`Lernauftrag geschafft: ${S.titel}`, 'level');
  ui.banner('Lernauftrag geschafft', S.titel);
  giveReward(S.lohn || {}, lernXp(S.xp || 0.06));
  // Verstärkungen und Switcher direkt (giveReward macht daraus Seelensplitter)
  if (S.mats) {
    const teile = [];
    for (const [id, n] of Object.entries(S.mats)) {
      p.materials[id] = (p.materials[id] || 0) + n;
      const m = MATERIALS.find((x) => x.id === id);
      if (m) {
        teile.push(`${n} × ${m.name}`);
        if (typeof materialIconUrl === 'function') ui.loot(m.name, n, materialIconUrl(id), '#9fd0ff');
      }
    }
    if (teile.length) ui.log('Dazu: ' + teile.join(', ') + '.', 'level');
  }
  if (L.fertig) {
    setTimeout(() => {
      ui.banner('Alle Lernaufträge geschafft!', 'Jetzt kennst du das Wichtigste');
      giveReward(LERN_ENDE.lohn, lernXp(LERN_ENDE.xp), true);
      if (typeof ui.renderQuestTrack === 'function') ui.renderQuestTrack();
    }, 1800);
  } else {
    const N = LERN_SCHRITTE[L.i];
    ui.log(`Nächster Lernauftrag: ${N.titel} – ${N.ziel}${lernZuFrueh(N, p) ? ` (ab Stufe ${N.ab})` : ''}. Erklärung im Questfenster${lernKl('quests', 'L')}.`, 'info');
  }
  saveGame();
  if (typeof guide !== 'undefined' && guide.pick === 'lern' && (L.fertig || !(LERN_SCHRITTE[L.i].rolle || LERN_SCHRITTE[L.i].stein))) guide.pick = null;
  if (typeof ui.renderQuestTrack === 'function') ui.renderQuestTrack();
}

// Überspringen (ohne Belohnung), Ausblenden, wieder Einblenden
function lernWeiter() {
  const L = lernState();
  if (!L || L.fertig) return;
  L.i++;
  if (L.i >= LERN_SCHRITTE.length) L.fertig = true;
  saveGame();
  if (typeof ui.renderQuestTrack === 'function') ui.renderQuestTrack();
}
function lernAus(aus) {
  const L = lernState();
  if (!L) return;
  L.aus = !!aus;
  if (!aus) delete L.alt;
  if (aus && typeof guide !== 'undefined' && guide.pick === 'lern') guide.pick = null;
  saveGame();
  if (typeof ui.renderQuestTrack === 'function') ui.renderQuestTrack();
}

// Zeile für die Auftragsliste
function lernZeile() {
  const p = game.player;
  const S = lernSchritt();
  if (!p || !S) return null;
  const L = lernState();
  const frueh = lernZuFrueh(S, p);
  return {
    key: 'lern', title: `Lernauftrag ${L.i + 1}/${LERN_SCHRITTE.length} · ${S.titel}`,
    goal: frueh ? `${S.ziel} – ab Stufe ${S.ab}` : S.ziel,
    have: frueh ? 0 : Math.min(S.have(p, L), S.need - 1), need: S.need, where: S.wo(), giver: ''
  };
}

// Belohnung als Text (Vorschau)
function lernLohnText(S) {
  const r = S.lohn || {};
  const t = [];
  const xp = lernXp(S.xp || 0.06);
  if (xp) t.push(`${xp.toLocaleString('de-DE')} EP`);
  if (r.gold) t.push(`${r.gold.toLocaleString('de-DE')} Gold`);
  if (r.splinters) t.push(`${r.splinters} × Seelensplitter`);
  if (r.scrolls) t.push(`${r.scrolls} × ${typeof BLESSING !== 'undefined' ? BLESSING.name : 'Segensschriftrolle'}`);
  if (r.potions) t.push(`${r.potions} × Heil- und Manatrank`);
  for (const [id, n] of Object.entries(S.mats || {})) {
    const m = MATERIALS.find((x) => x.id === id);
    if (m) t.push(`${n} × ${m.name}`);
  }
  return t.join(', ') + (S.fuer ? ` – ${S.fuer}` : '');
}

const lernEsc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function lernCss() {
  if (document.getElementById('lernCss')) return;
  const st = document.createElement('style');
  st.id = 'lernCss';
  st.textContent = `
.ql-q.lern b { color: #b4e2ff; }
.ql-q.lern b::before { content: "✦ "; color: ${LERN.farbe}; font-weight: 900; }
.ql-q.lern .ql-bar i { background: linear-gradient(90deg, #2f6fa8, ${LERN.farbe}); }
.ql-q.lern .ql-bar { box-shadow: inset 0 0 0 1px rgba(127, 208, 255, 0.4); }
.lern-info { display: inline-grid; place-items: center; width: 16px; height: 16px; margin-left: 5px; border-radius: 50%; background: rgba(127, 208, 255, 0.22); border: 1px solid rgba(127, 208, 255, 0.7); color: #dff3ff; font-size: 11px; font-weight: 800; line-height: 1; cursor: pointer; vertical-align: 1px; }
.lern-info::before { content: none !important; }
.lern-box { padding: 10px 12px; border-radius: 10px; background: rgba(8, 18, 30, 0.62); border-left: 4px solid ${LERN.farbe}; display: grid; gap: 6px; margin: 0 0 10px; }
.lern-box .qw-top b { color: #d6efff; }
.lern-box .ql-bar { height: 16px; }
#panelQuests .lern-box .ql-bar em { font-size: 11.5px; line-height: 16px; }
.lern-box .ql-bar i { background: linear-gradient(90deg, #2f6fa8, ${LERN.farbe}); }
.lern-box .qw-text { font-style: normal; color: #d8e6f2; }
.lern-box .qw-xp { color: #9fdcff; }
.lern-steps { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px 5px; }
.lern-steps li { font-size: 11.5px; padding: 2px 7px; border-radius: 9px; background: rgba(255, 255, 255, 0.06); color: #8fa4b8; }
.lern-steps li.ok { color: #9fe88a; }
.lern-steps li.cur { color: #fff; background: rgba(127, 208, 255, 0.24); box-shadow: 0 0 0 1px rgba(127, 208, 255, 0.6) inset; }
.lern-aus { margin: 0 0 10px; font-size: 12.5px; color: #a89c84; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.lern-npc { margin: 0 0 12px; padding: 8px 10px; border-radius: 8px; background: rgba(40, 90, 140, 0.24); border: 1px solid rgba(127, 208, 255, 0.45); font-size: 13px; line-height: 1.4; }
.lern-npc b { color: #b4e2ff; }
`;
  document.head.appendChild(st);
}

// Questfenster öffnen, Reiter Hauptquests (dort steht die Erklärung)
function lernFensterAuf() {
  if (typeof questWin !== 'undefined') questWin.tab = 'main';
  const w = $('panelQuests');
  if (w && w.hidden) ui.toggle('panelQuests');
  else if (typeof renderQuestWindow === 'function') renderQuestWindow();
}

// Kasten oben im Reiter Hauptquests
function lernBoxHtml() {
  const p = game.player;
  const L = lernState();
  if (!p || !L || L.alt || L.fertig) return '';
  if (L.aus) return `<div class="lern-aus">Lernaufträge ausgeblendet (${L.i}/${LERN_SCHRITTE.length} geschafft).<button type="button" class="mini-btn" data-lern="ein">Wieder einblenden</button></div>`;
  const S = LERN_SCHRITTE[L.i];
  if (!S) return '';
  const frueh = lernZuFrueh(S, p);
  const have = frueh ? 0 : Math.min(S.have(p, L), S.need);
  const tracked = typeof guide !== 'undefined' && guide.entry ? guide.entry.key : '';
  const steps = LERN_SCHRITTE.map((x, k) => `<li class="${k < L.i ? 'ok' : k === L.i ? 'cur' : ''}">${k < L.i ? '✔ ' : ''}${lernEsc(x.titel)}</li>`).join('');
  return `<div class="lern-box">` +
    `<div class="qw-top"><b>Lernauftrag ${L.i + 1} von ${LERN_SCHRITTE.length}: ${lernEsc(S.titel)}</b><small>Lernaufträge · erklären dir das Spiel · laufen nebenher</small></div>` +
    `<ol class="lern-steps">${steps}</ol>` +
    `<p class="qw-text">${lernEsc(S.text())}</p>` +
    `<span class="qw-goal">${lernEsc(S.ziel)}${frueh ? ` – ab Stufe ${S.ab}` : ''}</span>` +
    `<span class="ql-bar"><i style="width:${Math.min(100, (have / S.need) * 100)}%"></i><em>${have}/${S.need}</em></span>` +
    `<span class="qw-where">📍 ${lernEsc(S.wo())}</span>` +
    `<span class="qw-xp">Belohnung: ${lernEsc(lernLohnText(S))}</span>` +
    `<div class="qw-btns">` +
    (S.rolle || S.stein ? `<button type="button" class="mini-btn" data-lern="track">${tracked === 'lern' ? 'Wird verfolgt' : 'Verfolgen'}</button>` : '') +
    `<button type="button" class="mini-btn" data-lern="skip">Schritt überspringen</button>` +
    `<button type="button" class="mini-btn danger" data-lern="aus">Ausblenden</button>` +
    `</div></div>`;
}

// --- Haken an den Spielfunktionen -----------------------------------------------------------------------------------
if (typeof ui !== 'undefined' && typeof ui.buy === 'function') {
  const _lernBuy = ui.buy;
  ui.buy = function (key) {
    const p = game.player;
    const vor = p && p.potions ? p.potions[key] || 0 : 0;
    const r = _lernBuy.apply(this, arguments);
    if (p && p.potions && (p.potions[key] || 0) > vor) lernFlag('trank');
    return r;
  };
}
if (typeof raiseAttr === 'function') {
  const _lernRaiseAttr = raiseAttr;
  raiseAttr = function () {
    const p = game.player;
    const vor = p ? p.statPoints : 0;
    const r = _lernRaiseAttr.apply(this, arguments);
    if (p && p.statPoints < vor) lernFlag('attr');
    return r;
  };
}
if (typeof upgradeSkill === 'function') {
  const _lernUpgradeSkill = upgradeSkill;
  upgradeSkill = function () {
    const p = game.player;
    const vor = p ? p.skillPoints : 0;
    const r = _lernUpgradeSkill.apply(this, arguments);
    if (p && p.skillPoints < vor) lernFlag('skill');
    return r;
  };
}
if (typeof questEvent === 'function') {
  const _lernQuestEvent = questEvent;
  questEvent = function (kind) {
    const r = _lernQuestEvent.apply(this, arguments);
    if (kind === 'stone') lernFlag('stein');
    return r;
  };
}
if (typeof upgradeItem === 'function') {
  const _lernUpgradeItem = upgradeItem;
  upgradeItem = function () {
    const r = _lernUpgradeItem.apply(this, arguments);
    if (r && r.result === 'success') lernFlag('plus');
    return r;
  };
}
if (typeof applyMaterial === 'function') {
  const _lernApplyMaterial = applyMaterial;
  applyMaterial = function (ref, matId) {
    const r = _lernApplyMaterial.apply(this, arguments);
    if (r && !r.error) {
      if (matId === 'boniPlus' || matId === 'boni5') lernFlag('boni');
      if (matId === 'switcher') lernFlag('switch');
    }
    return r;
  };
}
if (typeof anGefangen === 'function') {
  const _lernAnGefangen = anGefangen;
  anGefangen = function () {
    const f = typeof AN !== 'undefined' ? AN.fisch : null;
    const r = _lernAnGefangen.apply(this, arguments);
    if (f && f.art === 'fisch') lernFlag('fisch');
    return r;
  };
}
if (typeof kochKochen === 'function') {
  const _lernKochKochen = kochKochen;
  kochKochen = function () {
    const r = _lernKochKochen.apply(this, arguments);
    if (typeof r === 'string' && r.startsWith('Gekocht')) lernFlag('koch');
    return r;
  };
}
if (typeof kochEssen === 'function') {
  const _lernKochEssen = kochEssen;
  kochEssen = function () {
    const r = _lernKochEssen.apply(this, arguments);
    if (r) lernFlag('essen');
    return r;
  };
}
if (typeof finishHunt === 'function') {
  const _lernFinishHunt = finishHunt;
  finishHunt = function () {
    const q = questState();
    const vor = q.hunts || 0;
    const r = _lernFinishHunt.apply(this, arguments);
    if ((questState().hunts || 0) > vor) lernFlag('jagd');
    return r;
  };
}
if (typeof travelTo === 'function') {
  const _lernTravelTo = travelTo;
  travelTo = function () {
    const r = _lernTravelTo.apply(this, arguments);
    if (r === null) lernFlag('reise');
    return r;
  };
}

// --- Anzeige ---------------------------------------------------------------------------------------------------------
// Auftragsliste: die Zeile kommt über wbTrackRows hinein, rückt dann gleich unter den Hauptauftrag und wird hellblau
if (typeof wbTrackRows === 'function') {
  const _lernWbTrackRows = wbTrackRows;
  wbTrackRows = function () {
    const out = _lernWbTrackRows.apply(this, arguments) || [];
    const e = typeof game !== 'undefined' && game.player ? lernZeile() : null;
    return e ? [e, ...out] : out;
  };
}
if (typeof ui !== 'undefined' && typeof ui.renderQuestTrack === 'function') {
  const _lernRenderQuestTrack = ui.renderQuestTrack;
  ui.renderQuestTrack = function () {
    const r = _lernRenderQuestTrack.apply(this, arguments);
    const el = $('questTrack');
    const li = el && el.querySelector('li[data-guide="lern"]');
    if (li) {
      lernCss();
      li.classList.remove('main');
      li.classList.add('lern');
      const main = li.parentElement.querySelector('li[data-guide="main"]');
      if (main && main !== li) main.after(li);
      else li.parentElement.prepend(li);
      const b = li.querySelector('b');
      if (b && !li.querySelector('.lern-info')) {
        const q = document.createElement('span');
        q.className = 'lern-info';
        q.setAttribute('role', 'button');
        q.title = 'Erklärung';
        q.textContent = '?';
        q.addEventListener('click', (ev) => {
          ev.stopPropagation();
          lernFensterAuf();
        });
        b.appendChild(q);
      }
    }
    return r;
  };
}
// Pfeil (Wegweiser): zum Bewohner bzw. Seelenstein des Schritts, sobald man die Zeile antippt
if (typeof guideEntries === 'function') {
  const _lernGuideEntries = guideEntries;
  guideEntries = function () {
    const out = _lernGuideEntries.apply(this, arguments);
    const S = lernSchritt();
    const p = game.player;
    if (S && p && !lernZuFrueh(S, p) && (S.rolle || S.stein)) {
      const title = 'Lernauftrag: ' + S.titel;
      out.push(S.stein ? { key: 'lern', kind: 'side', title, stone: S.stein } : { key: 'lern', kind: 'side', title, role: S.rolle });
    }
    return out;
  };
}
// „!“ in Hellblau über dem zuständigen Bewohner (über dem Kopf und auf den Karten), wenn er nichts anderes zeigt
if (typeof questMarkChar === 'function') {
  const _lernQuestMarkChar = questMarkChar;
  questMarkChar = function (n) {
    const r = _lernQuestMarkChar.apply(this, arguments);
    if (r || !n) return r;
    const S = lernSchritt();
    if (S && S.rolle && n.id === S.rolle && game.player && !lernZuFrueh(S, game.player)) return { ch: '!', color: LERN.farbe };
    return r;
  };
}
// Fenster des Bewohners: oben ein Kasten mit der Erklärung
if (typeof ui !== 'undefined' && typeof ui.openNpc === 'function') {
  const _lernOpenNpc = ui.openNpc;
  ui.openNpc = function (npc) {
    const r = _lernOpenNpc.apply(this, arguments);
    const S = lernSchritt();
    const body = $('npcBody');
    if (S && npc && S.rolle === npc.id && body && !$('panelNpc').hidden && !body.querySelector('.lern-npc')) {
      lernCss();
      const L = lernState();
      body.insertAdjacentHTML('afterbegin', `<div class="lern-npc"><b>✦ Lernauftrag ${L.i + 1}/${LERN_SCHRITTE.length} · ${lernEsc(S.titel)}:</b> ${lernEsc(S.ziel)}.<br>${lernEsc(S.text())}</div>`);
    }
    return r;
  };
}
// Questfenster: Kasten oben im Reiter Hauptquests
if (typeof renderQuestWindow === 'function') {
  const _lernRenderQuestWindow = renderQuestWindow;
  renderQuestWindow = function () {
    const r = _lernRenderQuestWindow.apply(this, arguments);
    const body = $('questBody');
    if (!body || !game.player || (typeof questWin !== 'undefined' && questWin.tab !== 'main')) return r;
    const html = lernBoxHtml();
    if (!html) return r;
    lernCss();
    const vor = body.querySelector('.qw-list, .qw-empty');
    if (vor) vor.insertAdjacentHTML('beforebegin', html);
    else body.insertAdjacentHTML('beforeend', html);
    body.querySelectorAll('[data-lern]').forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.lern;
      if (a === 'track') {
        guide.pick = 'lern';
        ui.renderQuestTrack();
      } else if (a === 'skip' || a === 'aus') {
        if (b.dataset.sure !== '1') {
          b.dataset.sure = '1';
          b.textContent = a === 'skip' ? 'Wirklich überspringen?' : 'Wirklich ausblenden?';
          return;
        }
        if (a === 'skip') lernWeiter();
        else lernAus(true);
      } else if (a === 'ein') lernAus(false);
      renderQuestWindow();
    }));
    return r;
  };
}

setInterval(lernPruefen, 1000);
