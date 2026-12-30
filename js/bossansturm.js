'use strict';
// Boss-Ansturm (seit 16.10, docs/boss-ansturm.md): Endgame-Idee 5 aus docs/endgame-langzeit.md (Abschnitt 16).
// Alle zehn Endbosse der eigenen Seite nacheinander in einer Halle der Prüfungsarena, auf Zeit, allein oder mit bis zu
// zwei Gruppenmitgliedern. Ab Stufe 80, beim Arenameister. Die Bosse kämpfen auf Stufe 80 mit ihren eigenen Angriffen
// (bossangriffe.js), Kristallschild und Vernichtung, wo sie die haben; Leben und Schaden steigen von Boss zu Boss. Die
// Uhr läuft vom ersten Boss bis zum Fall des letzten, Pausen und Tode zählen mit. Fünf Leben (die Arena hat drei).
// - Technik: ein eigener Modus der Prüfungsarena (herausforderung.js). Die Halle führt, wer die Monster führt (allein
//   man selbst, im Kanal der Host, auch der Welt-Wächter). Diese Datei legt sich um Anfrage, Halle, Schübe, Erscheinen,
//   Werte, Nachrichten, Anzeige und Ende (beim Host S.ba, beim Teilnehmer run.ba) und schickt die eigene Nachricht
//   'arb' (Liste der Bosse; am Ende die Zeit). Hosts und Mitspieler ohne Boss-Ansturm erkennt sie (Feld bac im
//   Spielerzustand, sonst die Version) und lässt sie nicht mitlaufen.
// - Bestenliste der Woche (Montag bis Sonntag, Weltzeit) je Klasse, getrennt allein und in der Gruppe: in der Datenbank
//   unter ansturm/<Woche>/<klasse>_<a|g>/<uid>_<platz> (Regeln in docs/firebase-regeln.json). Solange die eingespielten
//   Regeln das nicht erlauben, zeigt der Reiter die Spieler im eigenen Kanal (Feld bz im Spielerzustand) und die
//   eigenen Charaktere auf dem Gerät, wie bei den Rissläufen.
// Keine Bodenringe, Runen oder Sterne als Effekt (nur Partikel).

const BA = {
  ver: '16.10',
  minLevel: 80,
  level: 80,            // Stufe der Bosse
  // Endbosse der Karten in der Reihenfolge ihrer Stufe; die Schattenseite hat bis Stufe 55 ihre eigenen
  bosse: {
    licht: ['fenris', 'ursus', 'gorbag', 'azaroth', 'ymir', 'vritra', 'morrak', 'ignar', 'tarkon', 'aelvyr'],
    schatten: ['skarn', 'brakkur', 'vharok', 'sereth', 'nachtriese', 'moormutter', 'morrak', 'ignar', 'tarkon', 'aelvyr']
  },
  // Leben und Schaden des ersten und des letzten Bosses (dazwischen gleichmäßig), als Faktor auf die Grundwerte eines
  // Monsters der Stufe 80 (monsterStats; Schaden mit dem atkMul des Bosses, darum treffen Ignar, Tarkon und Aelvyr ohnehin
  // härter). Eingestellt mit Läufen einer KI-Figur (Stufe 80, Ausrüstung +7, weicht aus wie ein Begleiter):
  // docs/boss-ansturm.md, Abschnitt Messung
  hp: [4, 9],
  atk: [0.26, 0.28],
  // mit der Gruppe: Leben fast wie zwei bzw. drei einzelne Bosse, etwas mehr Schaden (verteilt sich auf mehr Ziele)
  group: { 1: { hp: 1, atk: 1 }, 2: { hp: 1.85, atk: 1.1 }, 3: { hp: 2.6, atk: 1.2 } },
  addHp: 0.45,          // Helfer der Bosse: Leben (Stufe 80, eigene Art) …
  addAtk: 0.35,         // … und Schaden (Anteil am Schadensfaktor ihres Bosses, s. atk)
  bossXp: 6,            // Erfahrung je Boss (× ein Monster der Stufe 80, wie ein Wellenmeister)
  bossGold: [16000, 24000], // Gold je Boss (davon zahlt die Arena die Hälfte, ARENA.mobGold)
  lohn: { gold: 100000, spl: 10, kern: 1 }, // beim ersten Abschluss des Tages
  lives: 5,             // Leben je Lauf (die Arena hat drei): ein Tod kostet Zeit, nicht gleich den ganzen Lauf
  minZeit: 120,         // schnellere Zeiten gelten als unplausibel (Bestenliste, Datenbank-Regeln)
  maxZeit: 3600,
  fetch: 50,            // Einträge der weltweiten Liste
  dbPause: 3600e3,      // nach abgelehnten Regeln so lange nicht wieder fragen
  // Erfolge mit Zeit (Sekunden, allein)
  schnell: 600, blitz: 420
};

if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('ba')) SAVE_FIELDS.push('ba');

const baDe = (n) => Math.round(n).toLocaleString('de-DE');
const baHeute = () => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};
const baWoche = () => (typeof rlWeek === 'function' ? rlWeek().id : 0);
// Zeit als „12:34“ (Minuten:Sekunden)
const baUhr = (sec) => {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const baZeitOk = (t) => Number.isFinite(t) && t >= BA.minZeit && t <= BA.maxZeit;
const baListe = (side) => BA.bosse[side === 's' ? 'schatten' : 'licht'].filter((id) => MONSTER_TYPES[id]);
const baSeite = (p) => (typeof factionOf === 'function' && factionOf(p) === 'schatten' ? 's' : 'l');
const baName = (id) => (MONSTER_TYPES[id] ? MONSTER_TYPES[id].name : id);

// Spielstand: p.ba = { wk: Woche der Wochenwerte, a: beste Zeit allein in dieser Woche (s), g: in der Gruppe, gn: wie
// viele dabei waren, ba/bg: Bestzeit allein bzw. in der Gruppe insgesamt, n: Abschlüsse, ng: davon in der Gruppe,
// runs: Läufe, tag: JJJJMMTT der letzten Tagesbelohnung }
function baState(p) {
  p = p || game.player;
  if (!p.ba || typeof p.ba !== 'object' || Array.isArray(p.ba)) p.ba = {};
  const B = p.ba;
  for (const f of ['a', 'g', 'ba', 'bg']) if (!baZeitOk(B[f])) B[f] = 0;
  for (const f of ['n', 'ng', 'runs']) B[f] = Math.max(0, Math.floor(Number(B[f]) || 0));
  B.gn = B.g ? Math.max(2, Math.min(3, B.gn | 0)) : 0;
  if (!Number.isInteger(B.tag)) B.tag = 0;
  const wk = baWoche();
  if (B.wk !== wk) {
    B.wk = wk;
    B.a = 0;
    B.g = 0;
    B.gn = 0;
  }
  return B;
}
// Wochenwerte eines fremden Spielstands (Charakterplätze) ohne ihn zu ändern
function baWocheVon(sv) {
  const B = sv && sv.ba;
  if (!B || typeof B !== 'object' || B.wk !== baWoche()) return null;
  return { a: baZeitOk(B.a) ? B.a : 0, g: baZeitOk(B.g) ? B.g : 0, gn: Math.max(2, Math.min(3, B.gn | 0)) };
}

// --- Version: Host und Mitspieler --------------------------------------------------------------------------------------
function baCapOf(id) {
  if (id === 'me') return true;
  const rp = typeof id === 'object' ? id : net.players.get(id);
  return !!(rp && rp.baCap);
}
// Kann der Host dieses Kanals Boss-Ansturm-Hallen führen? (allein und als Host immer)
function baHostOk() {
  if (net.mode !== 'client') return true;
  const rp = net.players.get('host');
  if (rp) return !!rp.baCap;
  const v = net.hostVer;
  return !!v && typeof versionNewer === 'function' && (v === BA.ver || versionNewer(v, BA.ver));
}
if (typeof netPlayerState === 'function') {
  const _baNetPlayerState = netPlayerState;
  // eslint-disable-next-line no-global-assign
  netPlayerState = function () {
    const s = _baNetPlayerState();
    s.bac = 1;
    const p = game.player;
    if (p && p.ba && p.ba.wk === baWoche() && (p.ba.a || p.ba.g)) s.bz = [p.ba.wk, Math.round((p.ba.a || 0) * 10) / 10, Math.round((p.ba.g || 0) * 10) / 10, p.ba.gn | 0];
    return s;
  };
}
if (typeof netApplyState === 'function') {
  const _baNetApplyState = netApplyState;
  // eslint-disable-next-line no-global-assign
  netApplyState = function (rp, s) {
    _baNetApplyState(rp, s);
    if (!rp || !s) return;
    rp.baCap = s.bac === 1;
    const z = s.bz;
    rp.baWoche = Array.isArray(z) && z[0] === baWoche() && (baZeitOk(+z[1]) || baZeitOk(+z[2]))
      ? { a: baZeitOk(+z[1]) ? +z[1] : 0, g: baZeitOk(+z[2]) ? +z[2] : 0, gn: Math.max(2, Math.min(3, z[3] | 0)) } : null;
  };
}

// --- Host: Halle, Bosse, Werte, Ende -----------------------------------------------------------------------------------
let baReq = null;       // beim Betreten: gewünschte Seite der Bosse ('l' | 's')
let baAllocSide = null; // beim Anlegen einer Halle für den Boss-Ansturm
let baInvFlag = false;  // beim Verschicken der Einladungen einer Boss-Ansturm-Halle
let baInvShow = false;  // beim Zeigen einer solchen Einladung

// Liste der Bosse an alle in der Halle (oder einen Neuen)
function baTellInfo(S, id) {
  const d = { k: 'arb', b: S.ba.list.slice(), z: S.ba.side };
  if (id) arenaTellOne(id, d);
  else arenaTell(S, d);
}
const _baArenaHostRequest = arenaHostRequest;
// eslint-disable-next-line no-global-assign
arenaHostRequest = function (pid, d) {
  if (pid === 'me' && baReq && d && !d.ba) d = Object.assign({}, d, { ba: baReq });
  const side = d && (d.ba === 'l' || d.ba === 's') ? d.ba : null;
  if (!side) return _baArenaHostRequest(pid, d);
  if ((d.l | 0) < BA.minLevel) {
    const x = { k: 'arn', r: `Den Boss-Ansturm gibt es erst ab Stufe ${BA.minLevel}.` };
    if (pid === 'me') arenaOnMsg(x);
    else netSocial(pid, x);
    return;
  }
  baAllocSide = side;
  try {
    _baArenaHostRequest(pid, d);
  } finally {
    baAllocSide = null;
  }
};
const _baArenaAlloc = arenaAlloc;
// eslint-disable-next-line no-global-assign
arenaAlloc = function (owner, level, invites, pm) {
  const side = baAllocSide;
  const s = _baArenaAlloc(owner, level, invites, pm);
  if (s >= 0 && side) {
    const S = arenaHost.slots[s];
    S.ba = { side, list: baListe(side), t0: null, maxPl: 1, boss: null, done: false };
    baTellInfo(S);
  }
  return s;
};
// Beitritt: nur ab Stufe 80 und mit einer Version, die den Boss-Ansturm kennt
const _baArenaJoin = arenaJoin;
// eslint-disable-next-line no-global-assign
arenaJoin = function (id, s, level, pm) {
  const S = arenaHost.slots[s | 0];
  if (S && S.ba && !S.members.includes(id)) {
    if ((level | 0) < BA.minLevel) return `Den Boss-Ansturm gibt es erst ab Stufe ${BA.minLevel}.`;
    if (!baCapOf(id)) return 'Für den Boss-Ansturm brauchen alle die neue Version – bitte neu laden.';
  }
  const why = _baArenaJoin(id, s, level, pm);
  if (!why && S && S.ba && arenaHost.slots[s | 0] === S) baTellInfo(S, id);
  return why;
};
const _baArenaInvite = arenaInvite;
// eslint-disable-next-line no-global-assign
arenaInvite = function (S, s) {
  baInvFlag = !!(S && S.ba);
  try {
    return _baArenaInvite(S, s);
  } finally {
    baInvFlag = false;
  }
};
if (typeof netSocial === 'function') {
  const _baNetSocial = netSocial;
  // eslint-disable-next-line no-global-assign
  netSocial = function (pid, d) {
    if (d && d.k === 'arq' && baReq && !d.ba) d = Object.assign({}, d, { ba: baReq });
    else if (d && d.k === 'ari' && baInvFlag && !d.ba) d = Object.assign({}, d, { ba: 1 });
    return _baNetSocial(pid, d);
  };
}
// Schub einer Boss-Welle: genau der nächste Boss; die Uhr beginnt mit dem ersten
const _baArenaBatches = arenaBatches;
// eslint-disable-next-line no-global-assign
arenaBatches = function (S) {
  if (!S || !S.ba) return _baArenaBatches(S);
  if (S.ba.t0 == null) S.ba.t0 = arenaNow();
  S.ba.maxPl = Math.max(S.ba.maxPl || 1, S.players | 0 || 1);
  S.ba.boss = null;
  const id = S.ba.list[Math.max(0, Math.min(S.ba.list.length - 1, S.wave - 1))];
  return [[{ type: id, role: 'ba' }]];
};
// Faktoren für Leben und Schaden des Bosses der laufenden Welle (Nummer i von N)
function baFaktor(S) {
  const N = S.ba.list.length;
  const i = Math.max(0, Math.min(N - 1, S.wave - 1));
  const f = N > 1 ? i / (N - 1) : 1;
  return { i, hp: BA.hp[0] + (BA.hp[1] - BA.hp[0]) * f, atk: BA.atk[0] + (BA.atk[1] - BA.atk[0]) * f };
}
// Werte eines Bosses: Stufe 80, Leben und Schaden nach seiner Nummer und der Zahl der Teilnehmer
function baTune(m, S) {
  const F = baFaktor(S);
  const i = F.i;
  const G = BA.group[arenaPl(S.players)] || BA.group[1];
  const b = monsterStats(BA.level, 1, m.type.atkMul);
  m.level = BA.level;
  m.maxHp = m.hp = Math.round(b.maxHp * F.hp * G.hp);
  m.atk = Math.round(b.atk * F.atk * G.atk);
  m.def = b.def;
  m.xp = Math.round(monsterStats(BA.level).xp * BA.bossXp);
  m.gold = BA.bossGold.slice();
  m.baBoss = i + 1;
  m.raid = null;
}
// Lohn eines Bosses aus den Regeln (seit 16.93, arenaLohn): der Mitspieler baut den Boss nur aus Art und Stufe nach und bekam
// vorher statt 8.000–12.000 Gold rund 120
const _baArenaLohn = arenaLohn;
// eslint-disable-next-line no-global-assign
arenaLohn = function (m) {
  const run = game.arenaRun;
  if (run && run.ba && m.type && m.type.boss) return { xp: Math.round(monsterStats(BA.level).xp * BA.bossXp), gold: BA.bossGold };
  return _baArenaLohn(m);
};
const _baArenaSpawnOne = arenaSpawnOne;
// eslint-disable-next-line no-global-assign
arenaSpawnOne = function (s, S, e, fighters) {
  if (!e || e.role !== 'ba' || !S || !S.ba) return _baArenaSpawnOne(s, S, e, fighters);
  // erscheint im Norden der Halle (gegenüber dem Eingang); Mitte der Halle ist sein Platz (Vernichtung, Kristalle)
  const R = arenaSlotRect(s);
  const at = arenaRing(s, -Math.PI / 2, 6);
  const m = createMonster(e.type, at.x * TILE, at.y * TILE, { level: BA.level, respawn: false, zone: ARENA_ZONE });
  m.homeX = R.cx * TILE;
  m.homeY = R.cy * TILE;
  m.arenaSlot = s;
  baTune(m, S);
  m.stun = 0.8;
  m.state = 'chase';
  m.target = arenaPickTarget(S, m, fighters) || fighters[0] || arenaOwnerObj(S);
  game.monsters.push(m);
  S.mons.add(m);
  S.ba.boss = m;
  if (S.members.includes('me')) arenaSeen(m);
};
// Erscheinen: die Bosse des Ansturms heißen nicht „Wellenmeister: …“ und bringen kein eigenes Banner mit (das kommt
// mit dem Beginn des Kampfes, „Boss 3 von 10“). Bei Mitspielern (Monster aus dem Schnappschuss) über die eigene Halle.
const _baArenaSeen = arenaSeen;
// eslint-disable-next-line no-global-assign
arenaSeen = function (m) {
  const run = game.arenaRun;
  const S = m && m.arenaSlot != null ? arenaHost.slots[m.arenaSlot] : null;
  const inBa = !!(m && m.type && m.type.boss && (m.baBoss || (S && S.ba) ||
    (run && run.ba && run.slot >= 0 && arenaSlotAt(m.homeX ?? m.x, m.homeY ?? m.y) === run.slot)));
  if (!inBa) return _baArenaSeen(m);
  const name = m.name;
  const banner = ui.banner;
  ui.banner = () => {};
  try {
    _baArenaSeen(m);
  } finally {
    ui.banner = banner;
    m.name = name;
  }
};
// Helfer der Bosse (Beschwörungen) auf Stufe 80, Schaden wie ihr Boss gedämpft (sonst träfen sie härter als er);
// Seelenkristalle behalten ihre Werte (Anteil am Bossleben)
const _baArenaTune = arenaTune;
// eslint-disable-next-line no-global-assign
arenaTune = function (m, W, role) {
  const S = m && m.arenaSlot != null ? arenaHost.slots[m.arenaSlot] : null;
  if (!S || !S.ba) return _baArenaTune(m, W, role);
  if (m.type && m.type.crystal) return;
  const G = BA.group[arenaPl(S.players)] || BA.group[1];
  const st = monsterStats(BA.level, m.type.hpMul, m.type.atkMul);
  m.level = BA.level;
  m.maxHp = m.hp = Math.round(st.maxHp * BA.addHp * G.hp);
  m.atk = Math.round(st.atk * baFaktor(S).atk * BA.addAtk * G.atk);
  m.def = st.def;
  m.xp = st.xp;
};
// Ende eines Bosses: übrige Helfer verschwinden (der Ansturm geht gleich weiter); nach dem letzten das Ende mit Zeit
const _baArenaTickHost = arenaTickHost;
// eslint-disable-next-line no-global-assign
arenaTickHost = function () {
  if (net.mode !== 'client') {
    for (let s = 0; s < ARENA.slots; s++) {
      const S = arenaHost.slots[s];
      if (!S || !S.ba || S.state !== 'fight' || !S.ba.boss || !S.ba.boss.dead) continue;
      let gone = false;
      for (const m of S.mons) {
        if (m.dead || m === S.ba.boss) continue;
        m.dead = true;
        m.hp = 0;
        m.respawn = false;
        gone = true;
        if (typeof monsterDeathFx === 'function') monsterDeathFx(m);
        // ohne Belohnung (seit 16.93): vorher zählten die verschwindenden Helfer beim Mitspieler als Sieg, beim Host nicht
        if (net.mode === 'host' && typeof netBroadcastKill === 'function') netBroadcastKill(m, true);
      }
      if (gone) game.monsters = game.monsters.filter((m) => !(m.dead && S.mons.has(m) && m !== S.ba.boss));
    }
  }
  _baArenaTickHost();
  if (net.mode === 'client') return;
  for (let s = 0; s < ARENA.slots; s++) {
    const S = arenaHost.slots[s];
    if (!S || !S.ba || S.ba.done || S.state !== 'pause' || S.wave <= S.ba.list.length) continue;
    S.ba.done = true;
    const t = Math.max(0, arenaNow() - (S.ba.t0 == null ? arenaNow() : S.ba.t0));
    arenaTell(S, { k: 'arb', f: 1, t: Math.round(t * 10) / 10, pl: S.ba.maxPl | 0 || 1 });
    arenaEnd(s, 'fertig');
  }
};

// --- Der eigene Lauf ---------------------------------------------------------------------------------------------------
// run.ba = { list, side, t0 (eigene Uhr ab dem ersten Boss), splits (Zeit nach jedem Boss), fertig: { t, pl } }
function baOnInfo(d) {
  const run = game.arenaRun;
  if (!run) return;
  if (Array.isArray(d.b)) {
    const list = d.b.map(String).filter((id) => MONSTER_TYPES[id]).slice(0, 12);
    if (!list.length) return;
    const had = !!run.ba;
    run.ba = Object.assign(run.ba || { t0: null, splits: [], fertig: null }, { list, side: d.z === 's' ? 's' : 'l' });
    if (!had) {
      const p = game.player;
      const A = arenaSave(p);
      // arenaGo hat schon einen Arena-Lauf gezählt: der gehört dem Boss-Ansturm
      if (run.slot >= 0) A.runs = Math.max(0, (A.runs | 0) - 1);
      run.lives = BA.lives;
      run.baCounted = run.slot >= 0;
      if (run.slot >= 0) baBegin(run);
    }
    return;
  }
  if (d.f && run.ba) run.ba.fertig = { t: +d.t || 0, pl: Math.max(1, Math.min(3, d.pl | 0)) };
}
// in der Halle angekommen (Banner, Zähler)
function baBegin(run) {
  const B = baState();
  B.runs++;
  const group = (run.mates && run.mates.length) || (run.waitFor && run.waitFor.length) || run.joined;
  ui.banner('Boss-Ansturm', group ? 'Mit deiner Gruppe gegen alle Endbosse – viel Glück!' : 'Allein gegen alle Endbosse – viel Glück!');
}
const _baArenaGo = arenaGo;
// eslint-disable-next-line no-global-assign
arenaGo = function (s) {
  _baArenaGo(s);
  const run = game.arenaRun;
  if (run && run.ba && !run.baCounted) {
    run.baCounted = true;
    const A = arenaSave(game.player);
    A.runs = Math.max(0, (A.runs | 0) - 1);
    baBegin(run);
  }
};
// Nachrichten zum Lauf: Boss beginnt, ist besiegt, Pause – ohne Wellengold
function baRunMsg(run, d) {
  const p = game.player;
  const N = run.ba.list.length;
  run.lastMsgAt = game.time;
  if (d.c) arenaNachholen(run, d);
  if (d.z != null && run.ba.t0 != null) run.ba.t0 = game.time - d.z;
  if (d.k === 'arp') {
    if (run.mode === 'client' && run.phase === 'fight') arenaPurge(run.slot);
    run.phase = 'pause';
    run.wave = d.w | 0;
    run.until = game.time + (+d.t || ARENA.pause);
    run.pauseLen = +d.t || ARENA.pause;
    // (nach dem Banner der Zone „Prüfungsarena“, das beim Betreten kommt)
    if (run.wave === 1) ui.banner('Boss-Ansturm', `${N} Endbosse · Die Uhr läuft ab dem ersten`);
  } else if (d.k === 'arf') {
    run.phase = 'fight';
    run.wave = d.w | 0;
    run.players = arenaPl(d.pl);
    run.n = d.n | 0;
    run.spawned = arenaSchonDa(run);
    run.pending = run.n;
    run.nextBatch = 0;
    if (run.ba.t0 == null) run.ba.t0 = game.time;
    const id = run.ba.list[run.wave - 1];
    ui.banner(`Boss ${run.wave} von ${N}`, baName(id));
    if (typeof tribJubel === 'function') tribJubel(0.6, 3);
  } else if (d.k === 'arw') {
    const w = d.w | 0;
    if (w <= run.cleared) return;
    run.cleared = w;
    const t = run.ba.t0 == null ? 0 : game.time - run.ba.t0;
    run.ba.splits[w - 1] = t;
    if (w < N) ui.banner('Boss besiegt!', `${baName(run.ba.list[w - 1])} · Zeit ${baUhr(t)}`);
    if (typeof tribJubel === 'function') tribJubel(w >= N ? 1 : 0.85, w >= N ? 9 : 4);
    if (typeof sfx !== 'undefined' && sfx.success) sfx.success();
    particles(p.x, feetY(p) - 30, { count: 22, color: ['#ffd8a8', '#ffb04a', '#ffffff'], angle: -Math.PI / 2, spread: 0.8, speed: [80, 220], life: [0.5, 1], size: [2, 4], drag: 1.5 });
  }
  arenaHud();
}
const _baArenaOnMsg = arenaOnMsg;
// eslint-disable-next-line no-global-assign
arenaOnMsg = function (d) {
  const p = game.player;
  if (!d || !p) return _baArenaOnMsg(d);
  if (d.k === 'ari' && (d.ba || baInvFlag)) {
    if (!game.arenaRun && p.level < BA.minLevel) {
      arenaAnswerHost({ k: 'ard', s: d.s | 0 });
      ui.log(`${String(d.n || '')} · lädt zum Boss-Ansturm ein – den gibt es erst ab Stufe ${BA.minLevel}.`, 'warn');
      return;
    }
    baInvShow = true;
    try {
      return _baArenaOnMsg(d);
    } finally {
      baInvShow = false;
    }
  }
  if (d.k === 'arb') {
    baOnInfo(d);
    arenaHud();
    return;
  }
  const run = game.arenaRun;
  if (run && run.ba && (d.k === 'arp' || d.k === 'arf' || d.k === 'arw')) {
    baRunMsg(run, d);
    return;
  }
  return _baArenaOnMsg(d);
};
// Einladung zum Boss-Ansturm: eigene Überschrift und eigener Satz
const _baArenaInviteShow = arenaInviteShow;
// eslint-disable-next-line no-global-assign
arenaInviteShow = function (from, s, secs, names) {
  _baArenaInviteShow(from, s, secs, names);
  if (!baInvShow || !arenaInv.el) return;
  const el = arenaInv.el;
  const p = game.player;
  const others = (Array.isArray(names) ? names.map(String) : [from]).filter((n) => n && n !== p.name);
  el.setAttribute('aria-label', 'Einladung zum Boss-Ansturm');
  el.querySelector('h3').textContent = 'Boss-Ansturm';
  el.querySelector('p').innerHTML = `<b class="no-tr">${escapeHtml(from)}</b> <span>geht mit der Gruppe zum Boss-Ansturm: alle Endbosse nacheinander, auf Zeit.</span> ` +
    `<span>Mitkommen? Ihr kämpft gemeinsam:</span> ${others.map((n) => `<b class="no-tr">${escapeHtml(n)}</b>`).join(', ')} <span>und du.</span>`;
};

// Ende des Laufs (Ausgang, Aufgeben, drittes Leben, Ende vom Host): Zeit, Bestwerte, Belohnung, Übersicht
function baStop(run, why) {
  game.arenaRun = null;
  const p = game.player;
  const A = arenaSave(p);
  A.pending = 0;
  if (run.mode === 'client') {
    if (why !== 'host') netSocial('host', { k: 'arx' });
    arenaPurge(run.slot);
  } else if (run.slot >= 0 && arenaHost.slots[run.slot]) arenaDrop(run.slot, 'me', null);
  const N = run.ba.list.length;
  const F = run.ba.fertig;
  let res = null;
  let ban;
  if (F) {
    res = baFertig(p, run, F);
    ban = res.ban;
  } else {
    const txt = `${run.cleared} von ${N} Bossen besiegt`;
    ban = [why === 'verloren' ? 'Boss-Ansturm verloren' : 'Boss-Ansturm beendet', txt];
    ui.log(`Boss-Ansturm beendet · ${txt}`, why === 'verloren' ? 'warn' : 'info');
  }
  // draußen erst nach dem Banner der Zone (sonst überdeckt es das Ergebnis gleich wieder)
  if (!p.dead && arenaInside(p)) {
    moveThrough(arenaReturn(), ARENA.gate);
    later(1, () => ui.banner(ban[0], ban[1]));
  } else ui.banner(ban[0], ban[1]);
  arenaHud();
  baSummary(run, res, why);
  saveGame();
}
const _baArenaStop = arenaStop;
// eslint-disable-next-line no-global-assign
arenaStop = function (why) {
  const run = game.arenaRun;
  if (run && run.ba) return baStop(run, why);
  return _baArenaStop(why);
};
// Geschafft: Zeit eintragen, Tagesbelohnung, Bestenliste
function baFertig(p, run, F) {
  const B = baState(p);
  const t = Math.max(0, +F.t || 0);
  const pl = Math.max(1, Math.min(3, F.pl | 0 || 1));
  const list = pl > 1 ? 'g' : 'a';
  B.n++;
  if (pl > 1) B.ng++;
  const res = { t, pl, list, woche: false, immer: false, lohn: false };
  if (baZeitOk(t)) {
    if (!B[list] || t < B[list]) {
      B[list] = t;
      if (list === 'g') B.gn = pl;
      res.woche = true;
    }
    const all = list === 'a' ? 'ba' : 'bg';
    if (!B[all] || t < B[all]) {
      B[all] = t;
      res.immer = true;
    }
  }
  if (B.tag !== baHeute()) {
    B.tag = baHeute();
    res.lohn = true;
    p.gold += BA.lohn.gold;
    ui.loot('Gold', BA.lohn.gold, lootIconUrl('gold'), '#ffd96a');
    if (BA.lohn.spl > 0) giveSplinters(BA.lohn.spl);
    if (BA.lohn.kern > 0) {
      p.materials.aetherkern = (p.materials.aetherkern || 0) + BA.lohn.kern;
      ui.loot('Ätherkern', BA.lohn.kern, materialIconUrl('aetherkern'), MATERIAL_COLORS.aetherkern);
    }
  }
  res.ban = ['Boss-Ansturm geschafft!', `Zeit ${baUhr(t)}${res.woche ? ' · Neue Wochenbestzeit' : ''}`];
  ui.log(`Boss-Ansturm geschafft · Zeit ${baUhr(t)}${pl > 1 ? (pl > 2 ? ' · zu dritt' : ' · zu zweit') : ' · allein'}`, 'level');
  if (res.woche) baDbWrite(p, list, t, pl);
  if (typeof tribJubel === 'function') tribJubel(1, 10);
  return res;
}

// Abschlussübersicht (wie die der Arena): Zeit, Bosse mit Zwischenzeiten, Bestwerte
function baSummary(run, res, why) {
  const N = run.ba.list.length;
  const show = () => {
    const p = game.player;
    if (p && p.dead) { later(0.5, show); return; }
    if (typeof arenaSummaryCss === 'function') arenaSummaryCss();
    let el = document.getElementById('arenaSum');
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'arenaSum';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Ergebnis des Boss-Ansturms');
    const B = baState(p);
    const rows = run.ba.list.map((id, i) => {
      const t = run.ba.splits[i];
      return `<dt>${i + 1}. <span>${escapeHtml(baName(id))}</span></dt><dd>${t != null ? baUhr(t) : '–'}</dd>`;
    }).join('');
    const head = res ? 'Boss-Ansturm geschafft!' : why === 'verloren' ? 'Boss-Ansturm verloren' : 'Boss-Ansturm beendet';
    el.innerHTML = '<button class="x" type="button" aria-label="Schließen">✕</button>' + `<h3>${head}</h3><dl>` +
      (res ? `<dt>Zeit</dt><dd class="g">${baUhr(res.t)}</dd><dt>Wertung</dt><dd>${res.pl > 1 ? (res.pl > 2 ? 'zu dritt' : 'zu zweit') : 'allein'}</dd>`
        : `<dt>Bosse besiegt</dt><dd>${run.cleared} / ${N}</dd>`) +
      rows +
      `<dt class="sum">Woche allein</dt><dd class="sum">${B.a ? baUhr(B.a) : '–'}</dd>` +
      `<dt>Woche Gruppe</dt><dd>${B.g ? baUhr(B.g) : '–'}</dd>` +
      (res && res.lohn ? `<dt>Tagesbelohnung</dt><dd class="g">${baDe(BA.lohn.gold)} Gold</dd>` : '') + '</dl>' +
      (res && res.woche ? '<p style="margin:8px 0 0;color:#ffd56a;font-weight:700">Neue Wochenbestzeit!</p>' : '');
    document.body.appendChild(el);
    let timer = 0;
    const close = () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', esc, true);
      el.classList.remove('on');
      setTimeout(() => el.remove(), 260);
    };
    const outside = (e) => { if (!el.contains(e.target)) close(); };
    const esc = (e) => { if (e.key === 'Escape' && el.isConnected) { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', esc, true);
    el.querySelector('.x').addEventListener('click', (e) => { e.stopPropagation(); close(); });
    requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 400);
    timer = setTimeout(close, 30000);
  };
  show();
}

// Tod: fünf Leben statt drei, eigener Text (kein Gold, die Uhr läuft weiter)
const _baArenaDeath = arenaDeath;
// eslint-disable-next-line no-global-assign
arenaDeath = function () {
  const run = game.arenaRun;
  if (!run || !run.ba) return _baArenaDeath();
  // die Arena zeichnet Herzen und Text mit ARENA.lives (drei): für diesen Aufruf die fünf des Boss-Ansturms
  const L0 = ARENA.lives;
  ARENA.lives = BA.lives;
  let r;
  try {
    r = _baArenaDeath();
  } finally {
    ARENA.lives = L0;
  }
  if (!r) return r;
  const el = $('deathText');
  if (game.arenaRun && game.arenaRun.ba) {
    const L = game.arenaRun.lives;
    if (el) el.textContent = `Noch ${L} von ${BA.lives} Leben. Starte hier neu und kämpf weiter – die Uhr läuft weiter.`;
    const c = $('reviveHereCost');
    if (c) c.textContent = `${'♥'.repeat(L)}${'♡'.repeat(Math.max(0, BA.lives - L))} · halbes Leben`;
  } else if (el) el.textContent = `Alle ${BA.lives} Leben verbraucht – der Boss-Ansturm ist vorbei.`;
  return r;
};

// --- Anzeige im Lauf ---------------------------------------------------------------------------------------------------
function baHudCss() {
  if (document.getElementById('baHudCss')) return;
  const st = document.createElement('style');
  st.id = 'baHudCss';
  st.textContent = '#arenaHud .ba-uhr{font:900 22px/1 system-ui,sans-serif;color:#fff;letter-spacing:1px;font-variant-numeric:tabular-nums}' +
    '#arenaHud .ba-nm{color:#ffd8a8;white-space:normal}#arenaHud .ba-best{opacity:.8}';
  document.head.appendChild(st);
}
function baHud(run) {
  if (!arenaUi.el) arenaHudBuild();
  const el = arenaUi.el;
  const now = game.time;
  const N = run.ba.list.length;
  const nr = Math.max(1, Math.min(N, run.wave || 1));
  const t = run.ba.t0 == null ? 0 : now - run.ba.t0;
  const uhr = baUhr(t);
  const nm = baName(run.ba.list[nr - 1]);
  const pause = Math.max(0, Math.ceil((run.until || 0) - now));
  const hearts = `${'♥'.repeat(run.lives)}${'♡'.repeat(Math.max(0, BA.lives - run.lives))}`;
  const mates = run.mates ? run.mates.length : 0;
  const B = baState();
  if (arenaUi.touch) {
    const next = run.phase === 'pause' && run.ba.t0 != null ? `Nächster Boss in ${pause} s` : run.phase === 'pause' ? `Erster Boss in ${pause} s` : run.phase === 'fight' ? nm : 'Bereit machen';
    const key = 'ba|' + nr + '|' + uhr + '|' + next + '|' + hearts + '|' + arenaUi.open + arenaUi.confirm;
    if (key !== arenaUi.key) {
      const sizeKey = arenaUi.open + '|' + arenaUi.confirm;
      if (arenaUi.sizeKey !== sizeKey) { arenaUi.sizeKey = sizeKey; arenaUi.placeDue = true; }
      arenaUi.key = key;
      el.querySelector('[data-a="w"]').textContent = `Boss ${nr}/${N}`;
      el.querySelector('[data-a="l"]').textContent = uhr;
      el.querySelector('[data-a="h"]').textContent = hearts;
      el.querySelector('[data-a="g"]').textContent = '';
      const s = el.querySelector('[data-a="s"]');
      s.textContent = next;
      s.hidden = false;
      el.querySelector('[data-a="d"]').style.display = arenaUi.open ? 'flex' : 'none';
      el.querySelector('[data-a="q"]').textContent = arenaUi.confirm ? 'Boss-Ansturm aufgeben?' : '';
      el.querySelector('[data-a="y"]').textContent = arenaUi.confirm ? 'Ja, aufgeben' : 'Aufgeben';
    }
  } else {
    baHudCss();
    const done = Math.max(0, Math.min(1, (run.cleared || 0) / N));
    let nx = '';
    if (run.phase === 'pause') {
      const left = Math.max(0, run.until - now);
      nx = `<div class="nx"><span>${run.cleared ? 'Nächster Boss in' : 'Erster Boss in'}</span> <b>${Math.ceil(left)}</b> s<div class="bar"><i style="width:${Math.round(Math.max(0, 1 - left / (run.pauseLen || ARENA.pause)) * 100)}%;background:#ffc85a"></i></div></div>`;
    } else if (run.phase !== 'fight') {
      const wl = arenaWaitLeft(run);
      nx = run.waitFor && run.waitFor.length ? `<div class="nx"><span>Warte auf</span> <b class="no-tr">${run.waitFor.map(escapeHtml).join(', ')}</b>${wl ? ` · <span>noch ${wl} s</span>` : ''}</div>` : '<div class="nx">Gleich geht es los …</div>';
    }
    const best = mates ? B.g : B.a;
    const key = ['ba', nr, uhr, run.phase, run.cleared, pause, run.lives, (run.mates || []).join(','), (run.waitFor || []).join(','), arenaWaitLeft(run), best].join('|');
    if (key !== arenaUi.key) {
      arenaUi.key = key;
      el.innerHTML = `<div class="hd"><b>Boss-Ansturm${mates ? ` <small>${mates >= 2 ? 'zu dritt' : 'zu zweit'}</small>` : ''}</b><span class="wv">Boss ${nr}/${N}</span></div>` +
        `<div class="bd"><div class="row"><span class="ba-nm">${escapeHtml(nm)}</span><span class="ba-uhr">${uhr}</span></div>` +
        `<div class="bar"><i style="width:${Math.round(done * 100)}%;background:linear-gradient(90deg,#c8642a,#ffc86a)"></i></div>` +
        `${nx}<div class="row"><span class="hearts" title="Leben in diesem Lauf">${hearts}</span><small class="ba-best">${best ? `Wochenbestzeit ${baUhr(best)}` : 'Noch keine Zeit diese Woche'}</small></div>` +
        '<div class="row"><small>Die Uhr läuft weiter, auch nach einem Tod.</small><button type="button" data-a="x">Aufgeben</button></div></div>';
    }
  }
  if (el.hidden) {
    el.hidden = false;
    arenaUi.placeDue = true;
  }
  if (arenaUi.placeDue) arenaHudPlace(el);
}
const _baArenaHud = arenaHud;
// eslint-disable-next-line no-global-assign
arenaHud = function () {
  const run = game.arenaRun;
  if (run && run.ba && run.slot >= 0 && game.running) return baHud(run);
  return _baArenaHud();
};

// --- Arenameister: Abschnitt „Boss-Ansturm“ ------------------------------------------------------------------------------
function baCss() {
  if (document.getElementById('baCss')) return;
  const st = document.createElement('style');
  st.id = 'baCss';
  st.textContent = '.ba-box{margin-top:14px;padding:10px 12px;border-radius:10px;background:rgba(255,120,60,.08);border:1px solid rgba(255,150,90,.4)}' +
    '.ba-box h4{margin:0 0 6px;color:#ffb07a;font-size:15px}.ba-box p{margin:6px 0}' +
    '.ba-bosse{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 8px;padding:0;list-style:none}' +
    '.ba-bosse li{padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.07);font-size:12px}' +
    '.ba-zeit{display:grid;grid-template-columns:auto auto;gap:2px 14px;margin:6px 0;justify-content:start}.ba-zeit b{font-variant-numeric:tabular-nums}' +
    '.ba-los{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.ba-los .btn:disabled{opacity:.5;filter:grayscale(.6);cursor:not-allowed}';
  document.head.appendChild(st);
}
// Gruppenmitglieder, die zum Boss-Ansturm mitkommen können (Auswahl oben im Fenster, Stufe 80, neue Version)
function baMates() {
  const info = arenaGroupInfo();
  const pick = (arenaUi.pick || arenaDefaultMates(info)).slice();
  return pick.filter((n) => {
    const on = typeof onlinePlayer === 'function' ? onlinePlayer(n) : null;
    return on && on.rp && (on.rp.level | 0) >= BA.minLevel && baCapOf(on.rp);
  });
}
function baRenderSection() {
  const p = game.player;
  const body = $('npcBody');
  if (!p || !body) return;
  baCss();
  const B = baState(p);
  const low = p.level < BA.minLevel;
  const hostOk = baHostOk();
  const busy = !!game.arenaRun;
  const mates = low || !hostOk ? [] : baMates();
  const list = baListe(baSeite(p));
  const off = low || busy || !hostOk ? 'disabled' : '';
  const heute = B.tag === baHeute();
  const box = document.createElement('div');
  box.className = 'ba-box';
  box.innerHTML = `<h4>Boss-Ansturm</h4><p class="quest-step">Ab Stufe ${BA.minLevel} · allein oder mit der Gruppe · auf Zeit</p>` +
    `<p>„Alle ${list.length} Endbosse nacheinander, einer stärker als der andere. Die Uhr läuft vom ersten bis zum letzten – wer ist diese Woche am schnellsten?“</p>` +
    `<ol class="ba-bosse">${list.map((id) => `<li>${escapeHtml(baName(id))}</li>`).join('')}</ol>` +
    '<div class="ba-zeit">' +
    `<span>Diese Woche allein</span><b>${B.a ? baUhr(B.a) : '–'}</b>` +
    `<span>Diese Woche in der Gruppe</span><b>${B.g ? baUhr(B.g) : '–'}</b>` +
    `<span>Bestzeit allein</span><b>${B.ba ? baUhr(B.ba) : '–'}</b>` +
    `<span>Abschlüsse</span><b>${baDe(B.n)}</b></div>` +
    `<p><span>Einmal am Tag beim Abschluss:</span> <span>${baDe(BA.lohn.gold)} Gold · ${BA.lohn.spl} Seelensplitter · ${BA.lohn.kern} Ätherkern</span>${heute ? ' <small>(heute schon erhalten)</small>' : ''}</p>` +
    `<p class="hint-text"><span>${BA.lives} Leben; jeder Tod kostet Zeit, denn die Uhr läuft weiter.</span> <span>Mit der Gruppe haben die Bosse mehr Leben; die Wertung ist getrennt (allein und Gruppe).</span></p>` +
    (!hostOk ? '<p class="hint-text">Der Host des Kanals spielt eine ältere Version – der Boss-Ansturm geht erst, wenn er neu lädt.</p>' : '') +
    '<div class="ba-los">' +
    (low ? `<button type="button" class="btn" disabled>Ab Stufe ${BA.minLevel}</button>`
      : `<button type="button" class="btn btn-primary" data-ba="go" ${off}>Boss-Ansturm allein</button>` +
        (mates.length ? `<button type="button" class="btn" data-ba="group" ${off}>Mit Gruppe (${mates.length + 1})</button>` : '')) +
    '<button type="button" class="btn" data-ba="rank">Bestenliste</button></div>';
  body.appendChild(box);
  for (const b of box.querySelectorAll('[data-ba]')) {
    b.addEventListener('click', () => {
      const a = b.dataset.ba;
      if (a === 'rank') {
        if (typeof rankOpen === 'function') rankOpen('ansturm');
        return;
      }
      baEnter(a === 'group' ? baMates() : null);
    });
  }
}
const _baArenaRenderMaster = arenaRenderMaster;
// eslint-disable-next-line no-global-assign
arenaRenderMaster = function (npc) {
  _baArenaRenderMaster(npc);
  try {
    baRenderSection(npc);
  } catch (err) {
    console.warn('Boss-Ansturm:', err);
  }
};
// Losgehen: wie „Arena betreten“, nur mit dem Wunsch nach einer Boss-Ansturm-Halle (Seite der eigenen Figur)
function baEnter(mates) {
  const p = game.player;
  if (!p || p.dead || game.arenaRun) return;
  if (p.level < BA.minLevel) {
    ui.log(`Den Boss-Ansturm gibt es erst ab Stufe ${BA.minLevel}.`, 'warn');
    return;
  }
  if (!baHostOk()) {
    ui.log('Der Host des Kanals spielt eine ältere Version – der Boss-Ansturm geht erst, wenn er neu lädt.', 'warn');
    return;
  }
  baReq = baSeite(p);
  try {
    arenaEnter(mates && mates.length ? mates : null);
  } finally {
    baReq = null;
  }
}

// --- Bestenliste: Reiter „Boss-Ansturm“ ----------------------------------------------------------------------------------
const baRank = { cls: '', list: 'a', token: 0 };
const baDb = { off: 0, cache: {} };
const baDbOk = () => typeof cloudReady === 'function' && cloudReady() && !(baDb.off && Date.now() - baDb.off < BA.dbPause);
// eigene neue Wochenbestzeit in die Datenbank (nur angemeldet; lehnen die Regeln ab, eine Weile nicht wieder)
async function baDbWrite(p, list, t, pl) {
  try {
    const id = typeof rankMyId === 'function' ? rankMyId() : null;
    if (!id || !baDbOk() || !CLASSES[p.classId] || !baZeitOk(t) || typeof hdb === 'undefined') return false;
    const e = { name: String(p.name || '').trim().slice(0, 16), t: Math.round(t * 10) / 10, n: pl, lv: Math.max(1, Math.min(80, p.level | 0)), path: Math.max(0, Math.min(9, p.path | 0)), at: { '.sv': 'timestamp' } };
    if (!e.name) return false;
    await hdb.put(`ansturm/${baWoche()}/${p.classId}_${list}/${id}`, e);
    baDb.cache = {};
    return true;
  } catch (err) {
    if (err && err.code === 'regeln') baDb.off = Date.now();
    return false;
  }
}
// Einträge prüfen (aus der Datenbank: alles kann jeder schreiben, der angemeldet ist)
function baDbClean(id, v) {
  if (!v || typeof v !== 'object' || typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,140}$/.test(id)) return null;
  const name = typeof v.name === 'string' ? v.name.trim().slice(0, 16) : '';
  const t = Number(v.t);
  if (!name || !baZeitOk(t)) return null;
  return { id, name, t, n: Math.max(1, Math.min(3, Number(v.n) | 0 || 1)), lv: Math.max(1, Math.min(80, Number(v.lv) | 0 || 80)), path: Math.max(0, Math.min(9, Number(v.path) | 0)) };
}
async function baDbFetch(cls, list) {
  const key = `${baWoche()}/${cls}_${list}`;
  const c = baDb.cache[key];
  if (c && Date.now() - c.at < 60000) return c.list;
  if (!baDbOk() || typeof rankBase !== 'function') throw Object.assign(new Error('aus'), { code: 'aus' });
  const { base, more } = rankBase();
  const url = `${base}/ansturm/${key}.json?orderBy=${encodeURIComponent('"t"')}&limitToFirst=${BA.fetch}${more}`;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), 9000) : 0;
  let r;
  try {
    r = await fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined });
  } catch (e) {
    throw Object.assign(new Error('netz'), { code: 'netz' });
  } finally {
    clearTimeout(timer);
  }
  if (!r.ok) {
    const regeln = r.status === 400 || r.status === 401 || r.status === 403;
    if (regeln) baDb.off = Date.now();
    throw Object.assign(new Error('fehler'), { code: regeln ? 'regeln' : 'fehler' });
  }
  const val = await r.json().catch(() => null);
  const out = [];
  if (val && typeof val === 'object') for (const [id, v] of Object.entries(val)) { const e = baDbClean(id, v); if (e) out.push(e); }
  out.sort((a, b) => a.t - b.t || a.lv - b.lv);
  baDb.cache[key] = { at: Date.now(), list: out };
  return out;
}
// ohne Datenbank: eigene Figur, Spieler im Kanal, eigene Charaktere auf dem Gerät (nur diese Woche)
function baLocalList(cls, list) {
  const out = [];
  const seen = new Set();
  const p = game.running ? game.player : null;
  const pick = (w) => (w ? (list === 'a' ? w.a : w.g) : 0);
  if (p && p.classId === cls) {
    const B = baState(p);
    const t = list === 'a' ? B.a : B.g;
    if (t) out.push({ name: p.name, t, n: list === 'a' ? 1 : B.gn, lv: p.level, me: true });
    seen.add(p.name);
  }
  if (typeof net !== 'undefined' && net.players) {
    for (const rp of net.players.values()) {
      if (!rp || !rp.name || rp.classId !== cls || seen.has(rp.name)) continue;
      const t = pick(rp.baWoche);
      if (!t) continue;
      out.push({ name: String(rp.name).slice(0, 16), t, n: list === 'a' ? 1 : rp.baWoche.gn, lv: rp.level | 0, online: true });
      seen.add(rp.name);
    }
  }
  try {
    for (const sv of listSaves()) {
      if (!sv || sv.unknown || sv.classId !== cls || seen.has(sv.name)) continue;
      const w = baWocheVon(sv);
      const t = pick(w);
      if (!t) continue;
      out.push({ name: sv.name, t, n: list === 'a' ? 1 : w.gn, lv: sv.level | 0, own: true });
      seen.add(sv.name);
    }
  } catch (e) { /* ohne Charakterplätze */ }
  out.sort((a, b) => a.t - b.t);
  return out;
}
// Tage bis zur nächsten Woche (Montag 0 Uhr Weltzeit)
const baTageRest = () => (typeof rlWeekEnd === 'function' ? Math.max(1, Math.ceil((rlWeekEnd() - Date.now()) / 864e5)) : 7);
if (typeof RANK_TABS !== 'undefined' && typeof rankRender === 'function') {
  RANK_TABS.ansturm = { label: 'Boss-Ansturm', field: null };
  const _baRankRender = rankRender;
  // eslint-disable-next-line no-global-assign
  rankRender = async function () {
    if (rank.tab !== 'ansturm') return _baRankRender.apply(this, arguments);
    const body = $('rankBody');
    if (!body || $('panelRank').hidden) return;
    const me = game.running && game.player ? game.player : null;
    if (!CLASSES[baRank.cls]) baRank.cls = me && CLASSES[me.classId] ? me.classId : CLASS_ORDER[0];
    const cls = baRank.cls;
    const list = baRank.list === 'g' ? 'g' : 'a';
    const token = ++baRank.token;
    const tabs = '<div class="rk-tabs" role="tablist">' + Object.entries(RANK_TABS).map(([id, t]) =>
      `<button type="button" role="tab" class="bag-tab${id === rank.tab ? ' on' : ''}" data-rtab="${id}" aria-selected="${id === rank.tab}">${t.label}</button>`).join('') + '</div>';
    const chips = '<div class="rk-cls" role="group" aria-label="Klasse">' +
      CLASS_ORDER.map((id) => `<button type="button" class="rk-chip${cls === id ? ' on' : ''}" data-bcls="${id}" style="--cc:${CLASSES[id].color}">${rankClassIcon(id, 18)}<span>${CLASSES[id].name}</span></button>`).join('') +
      '</div><div class="rk-cls" role="group" aria-label="Wertung">' +
      `<button type="button" class="rk-chip${list === 'a' ? ' on' : ''}" data-blist="a"><span>Allein</span></button>` +
      `<button type="button" class="rk-chip${list === 'g' ? ' on' : ''}" data-blist="g"><span>Gruppe</span></button></div>`;
    const foot = (local) => '<div class="rk-foot"><small>' + (local
      ? '<span>Die weltweite Liste ist gerade nicht erreichbar.</span> <span>Hier die Spieler in deinem Kanal und deine Charaktere auf diesem Gerät.</span>'
      : '<span>Schnellste Zeit dieser Woche (Montag bis Sonntag, Weltzeit).</span>') +
      ` <span>Neue Woche in ${baTageRest()} ${baTageRest() === 1 ? 'Tag' : 'Tagen'}.</span></small><button type="button" class="mini-btn" data-rfresh>Aktualisieren</button></div>`;
    const bind = () => {
      body.querySelectorAll('[data-rtab]').forEach((b) => b.addEventListener('click', () => { rank.tab = b.dataset.rtab; rankRender(); }));
      body.querySelectorAll('[data-bcls]').forEach((b) => b.addEventListener('click', () => { baRank.cls = b.dataset.bcls; rankRender(); }));
      body.querySelectorAll('[data-blist]').forEach((b) => b.addEventListener('click', () => { baRank.list = b.dataset.blist; rankRender(); }));
      const rf = body.querySelector('[data-rfresh]');
      if (rf) rf.addEventListener('click', () => { baDb.cache = {}; rankRender(); });
    };
    const row = (e, i) => {
      const medal = i < 3 ? ` rk-top rk-top${i + 1}` : '';
      const grp = list === 'g' ? ` · <span>${e.n > 2 ? 'zu dritt' : 'zu zweit'}</span>` : '';
      const tag = e.own ? ' · <span>dein Charakter</span>' : '';
      return `<li class="rk-row${medal}${e.me ? ' rk-me' : ''}"><span class="rk-place">${i + 1}</span>${rankClassIcon(cls)}` +
        `<span class="rk-who"><b class="no-tr">${e.online ? '<i class="rk-on" title="online"></i>' : ''}${escapeHtml(e.name)}</b><small><span>Stufe ${e.lv}</span>${grp}${tag}</small></span>` +
        `<span class="rk-val"><b>${baUhr(e.t)}</b></span></li>`;
    };
    const paint = (entries, local) => {
      if (token !== baRank.token || rank.tab !== 'ansturm') return;
      const html = entries.length ? `<ol class="rk-list">${entries.map(row).join('')}</ol>` : '<p class="rk-msg">Diese Woche hat hier noch niemand den Boss-Ansturm geschafft.</p>';
      body.innerHTML = tabs + chips + `<div class="rk-scroll">${html}</div>` + foot(local);
      bind();
    };
    body.innerHTML = tabs + chips + '<div class="rk-scroll"><p class="rk-msg rk-wait">Lade die Bestenliste …</p></div>';
    bind();
    let entries = null;
    try {
      entries = await baDbFetch(cls, list);
    } catch (e) {
      entries = null;
    }
    if (entries) {
      const myId = typeof rankMyId === 'function' ? rankMyId() : null;
      for (const e of entries) if (myId && e.id === myId) e.me = true;
      paint(entries, false);
    } else paint(baLocalList(cls, list), true);
  };
}

// --- Erfolge und Titel (erfolge.js) ----------------------------------------------------------------------------------
if (typeof ERFOLGE !== 'undefined' && typeof ERFOLG_BY_ID !== 'undefined') {
  const add = (E) => {
    ERFOLGE.push(E);
    ERFOLG_BY_ID[E.id] = E;
  };
  add({ id: 'ba-erst', kat: 'Boss-Ansturm', name: 'Bossjäger', text: 'Schließe den Boss-Ansturm ab', need: 1, val: (p) => baState(p).n, pts: 10, titel: 'Bossjäger' });
  add({ id: 'ba-zehn', kat: 'Boss-Ansturm', name: 'Unermüdlich', text: 'Schließe den Boss-Ansturm {n}-mal ab', need: 10, val: (p) => baState(p).n, pts: 20 });
  add({ id: 'ba-gruppe', kat: 'Boss-Ansturm', name: 'Gemeinsam stark', text: 'Schließe den Boss-Ansturm in der Gruppe ab', need: 1, val: (p) => baState(p).ng, pts: 10 });
  add({
    id: 'ba-schnell', kat: 'Boss-Ansturm', name: 'Sturmläufer', text: `Schließe den Boss-Ansturm allein in unter ${BA.schnell / 60} Minuten ab`, need: 1,
    val: (p) => (baState(p).ba && baState(p).ba < BA.schnell ? 1 : 0), pts: 25, titel: 'Sturmläufer'
  });
  add({
    id: 'ba-blitz', kat: 'Boss-Ansturm', name: 'Bezwinger der Endbosse', text: `Schließe den Boss-Ansturm allein in unter ${BA.blitz / 60} Minuten ab`, need: 1,
    val: (p) => (baState(p).ba && baState(p).ba < BA.blitz ? 1 : 0), pts: 50, titel: 'Bezwinger der Endbosse'
  });
}

// --- Ratgeber ----------------------------------------------------------------------------------------------------------
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'pruefung', p: 3, q: 'Was ist der Boss-Ansturm?',
    a: 'Ab Stufe 80 schickt dich der <b>Arenameister</b> zum Boss-Ansturm: alle zehn Endbosse deiner Seite nacheinander in einer Halle der Prüfungsarena, ' +
      `allein oder mit bis zu zwei Gruppenmitgliedern. Die Uhr läuft vom ersten bis zum letzten Boss; du hast ${BA.lives} Leben, jeder Tod kostet Zeit. ` +
      `Der erste Abschluss am Tag bringt ${baDe(BA.lohn.gold)} Gold, ${BA.lohn.spl} Seelensplitter und einen Ätherkern. ` +
      'Deine Zeiten stehen in der <b>Bestenliste</b> unter „Boss-Ansturm“: je Woche und Klasse, getrennt allein und in der Gruppe.',
    k: 'boss ansturm bossansturm endbosse zeit bestenliste woche arenameister prüfungsarena stufe 80 endgame'
  });
}
