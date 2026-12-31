// Spielzustand und Hauptschleife. Diese Datei wird als letzte geladen und startet alles.

const GAME_VERSION = '17.06';

const game = {
  world: null,
  player: null,
  stats: null,
  monsters: [],
  allies: [],
  clones: [],
  projectiles: [],
  effects: [],
  particles: [],
  texts: [],
  shake: 0,
  hitStop: 0,
  hurtFlash: 0,
  timers: [],
  time: 0,
  running: false,
  target: null,
  nearNpc: null,
  zoneId: null,
  saveTimer: 0
};

function startGame(save, slot) {
  // seit 17.01: nie mit fehlenden Dateien spielen (laden.js lädt sie nach)
  if (typeof LADEN !== 'undefined' && LADEN.fehlt.length) { ladenHinweis('fehlt'); return; }
  // seit 14.92: mit Konto erst ein sicheres Passwort wählen (neustart.js)
  if (typeof pwPflicht === 'function' && pwPflicht()) { pwDialog(); return; }
  // Platz des Charakters merken (neue Figur: erster freier Platz)
  saveSlot = slot != null ? slot : slotFor(save);
  // mit Konto: dieser Charakter wird jetzt hier gespielt
  if (typeof accountClaim === 'function') accountClaim(saveSlot);
  game.party = null;
  // seit 15.98: nichts vom vorigen Charakter oder vom Startbildschirm „gedrückt“ mitnehmen (eingabe.js)
  if (typeof releaseInput === 'function') releaseInput();
  game.player = makePlayer(save);
  // Stillstand (Bildrate in Ruhe, waermeschutz.js) zählt ab jetzt
  if (typeof leistungStart === 'function') leistungStart();
  // Ninja (seit 13.10, ein Dolch je Hand): einmalig ein zweiter Dolch gleicher Stufe (+0) in die Nebenhand
  const np = game.player;
  if (np.classId === 'ninja' && !np.dagger2) {
    np.dagger2 = true;
    const w = np.equipment && np.equipment.waffe;
    if (w && w.kind === 'dagger' && !np.equipment.schild) np.equipment.schild = makeItem('waffe', w.tier, 0, 'ninja', 'dagger');
  }
  // Bogen-Ninja (seit 13.20): einmalig ein Lederköcher in die Nebenhand – Munition für den Bogen
  if (np.classId === 'ninja' && !np.quiverGiven && np.equipment && np.equipment.waffe && np.equipment.waffe.kind === 'bow') {
    np.quiverGiven = true;
    if (!np.equipment.schild) np.equipment.schild = makeItem('koecher', 0, 0, 'ninja');
  }
  // Weg des Falken (seit 13.57): wer auf dem früheren Weg des Schattens war, bekommt einmalig Bogen, Köcher und Pfeile
  if (typeof bowPathMigrate === 'function') bowPathMigrate(np);
  // Test-Gold (seit 13.27): der Charakter „Pugi“ bekommt einmalig 5.000.000 Gold zum Testen
  if (!np.goldGift && String(np.name || '').trim().toLowerCase() === 'pugi') {
    np.goldGift = 1;
    np.gold = (np.gold || 0) + 5000000;
    setTimeout(() => { if (typeof ui !== 'undefined') ui.log('Test-Geschenk: +5.000.000 Gold', 'level'); if (typeof saveGame === 'function') saveGame(); }, 1500);
  }
  game.stats = playerStats(game.player);
  game.allies = [];
  game.clones = [];
  game.projectiles = [];
  game.target = null;
  game.running = true;
  game.zoneId = null;
  keepScreenOn();
  ui.closePanels();
  ui.enterGame();
  refreshKeyLabels();
  const c = CLASSES[game.player.classId];
  // Begrüßung im Chat statt mitten im Bild
  if (game.player.statNotice) {
    game.player.statNotice = false;
    ui.log(`Neu: ${STAT_POINTS_PER_LEVEL} Statuspunkte pro Stufe. Deine Statuspunkte wurden zurückgesetzt – verteile jetzt ${game.player.statPoints} Punkte neu (kostenlos).`, 'level');
  }
  // seit 14.1: einmal erklären, wie die Ränge jetzt steigen (nur bei Spielständen von vor 14.1)
  if (game.player.skillCostNotice) {
    game.player.skillCostNotice = false;
    ui.log('Neu: E1–E10 steigst du mit Fertigkeitsbüchern, H1–H10 mit Schriftrollen (Seelensteine ab Stufe 40), L1–L10 und V mit Seelensteinen als Gegenstand (Seelensteine ab Stufe 45). Je Stufe und je Rangaufstieg ein Gegenstand. Deine Stufen und Bücher bleiben.', 'level');
  }
  ui.chat('', input.touchUi ? `Willkommen, ${game.player.name}! Hilfe findest du unter dem Buch-Knopf oben.` : `Willkommen, ${game.player.name}! Drücke H für die Steuerung.`);
  // seit 13.63: Konto-Lager, Namen für die Post anmelden, neue Briefe (handel-db.js)
  if (typeof handelStart === 'function') handelStart();
  // seit 14.65: Gilde mit anstößigem Namen auflösen, eigene Stufe in der Mitgliederliste nachziehen
  if (typeof guildNameCheck === 'function') guildNameCheck();
  if (typeof guildSelfSync === 'function') guildSelfSync();
  // seit 13.75: nach dem Start mehrmals die Bildschirmgröße nachmessen (iOS meldet sie anfangs oft zu klein)
  if (typeof resizeSoon === 'function') resizeSoon();
  if (game.player.level === 1 && game.player.xp === 0) {
    const erste = classSkills(game.player)[0].name;
    ui.log((input.touchUi ? `Als ${c.name} ist ${erste} deine erste Fertigkeit: Tippe auf ihren Knopf.` : `Als ${c.name} nutzt du Taste ${keyLabel(actionKey('skill1'))} für ${erste}.`) +
      ' Jage zuerst Wilde Hunde vor dem Dorf.', 'info');
  }
}

function updatePlayer(dt) {
  const p = game.player;
  if (p.dead) return;
  p.playTime += dt;
  p.attackCd = Math.max(0, p.attackCd - dt);
  if (p.potCd) for (const k of ['hp', 'mp']) p.potCd[k] = Math.max(0, p.potCd[k] - dt);
  p.swing = Math.max(0, p.swing - dt);
  p.spin = Math.max(0, (p.spin || 0) - dt);
  basicTick(p);
  updateBuffAuras(dt);
  for (let i = 0; i < 5; i++) p.skillCd[i] = Math.max(0, p.skillCd[i] - dt);
  p.ultCd = Math.max(0, (p.ultCd || 0) - dt);
  // Staubwölkchen bei jedem Schritt
  if (p.moving && !p.riding) {
    const step = Math.floor(game.time * 9) % 4;
    if ((step === 1 || step === 3) && step !== p.lastStep) {
      particles(p.x - p.facing.x * 4, feetY(p), { count: 3, color: ['#b8a888', '#9a8a6a'], angle: Math.atan2(-p.facing.y, -p.facing.x), spread: 1.2, speed: [15, 45], life: [0.3, 0.5], size: [1.5, 3], drag: 4, glow: false });
    }
    p.lastStep = step;
  }

  // abgelaufene Buffs entfernen
  const before = p.buffs.length;
  p.buffs = p.buffs.filter((b) => b.until > game.time);
  if (p.buffs.length < before) game.stats = playerStats(p);
  if (p.shield > 0 && game.time > p.shieldUntil) p.shield = 0;
  // Drache (seit 14.27): fliegen nur, wo es erlaubt ist; nach dem Landen nie auf Wasser oder in einem Baum
  dragonRideTick(p);

  const s = game.stats;
  p.moving = false;
  // Anderer Ort als im Bild davor (nach Hause, Dungeon, Arena, Tor)? Dann gilt das Laufziel vom alten Ort nicht mehr. Bis 17.02
  // lief, wer am PC mit der Maus unterwegs war, nach dem Ortswechsel von selbst weiter
  if (input.walkTo && hyp(p.x - input.ortX, p.y - input.ortY) > 12 * TILE) input.walkTo = null;
  input.ortX = p.x;
  input.ortY = p.y;
  if (p.dash) {
    updateDash(dt);
  } else {
    const mv = moveVector();
    let approaching = false;
    if (mv.x || mv.y) {
      const spd = s.speed * (p.channel ? BEAM_WALK : 1);
      p.moving = moveEntity(p, mv.x * spd * dt, mv.y * spd * dt, false);
      const len = hyp(mv.x, mv.y);
      // seit 13.85: kurz nach einem Angriff schaut die Figur weiter zum Ziel (holdFacing, kampf.js)
      if (!holdFacing(p)) p.facing = { x: mv.x / len, y: mv.y / len };
    }
    // Auto-Angriff (Schalter an der Leiste, autoangriff.js): das angeklickte Ziel gilt als gehaltener Angriff
    const auto = typeof autoAttackTick === 'function' ? autoAttackTick(p, mv) : null;
    // Leertaste, linke Maustaste auf einem Monster (PC) oder Angriffsknopf (Handy) gehalten: jeder Frame ist ein neuer Tipp
    if (input.keys.has('Space') || input.mouseAttack || input.touchAttack || auto) input.attackAt = game.time;
    // Mausklick auf den Boden: dorthin laufen, bis Tasten, Steuerknüppel oder ein Angriff übernehmen
    if (mv.x || mv.y || game.time - input.attackAt < 0.45) input.walkTo = null;
    else if (input.walkTo) {
      const wt = input.walkTo;
      if (hyp(wt.x - p.x, wt.y - p.y) < 6 || !moveToward(p, wt.x, wt.y, s.speed * (p.channel ? BEAM_WALK : 1) * dt, false)) input.walkTo = input.mouseWalk ? wt : null;
      else p.moving = true;
      if (!holdFacing(p)) faceTowards(wt.x, wt.y);
    }
    // offener Tipp: kurz gültig, beim Hinlaufen zum Ziel bis zu 3 Sekunden
    const tapAge = game.time - input.attackAt;
    // beim Zaubern (Feuerball) weder zuschlagen noch zum Ziel laufen
    const wantAttack = !p.mcast && tapAge >= 0 && tapAge < (input.attackWalk ? 3 : 0.45);
    if (!wantAttack) input.attackWalk = false;
    if (!(mv.x || mv.y) && wantAttack) {
      // Angriff gedrückt, aber nichts in Reichweite: zum Ziel laufen
      const c = CLASSES[p.classId];
      // seit 13.85: nur ein bewusst gewähltes Ziel (Antippen, Klick, Tab) hat Vorrang; sonst das nächste Monster
      // (Seelensteine erst, wenn kein Monster in der Nähe ist), danach das alte Auto-Ziel
      // seit 14.32 so weit wie Tab Ziele wählt (Reichweite + 200, cycleTarget): vorher lief die Figur zu einem mit Tab
      // gewählten Ziel über 420 nicht hin, der Bogen schoss ins Leere und der Pfeil fiel vor dem Ziel herunter
      const g = game.target && !game.target.dead && !game.target.hidden && dist(game.target, p) < Math.max(420, basicAttack(p).range + 200) ? game.target : null;
      // Auto-Angriff: immer zu seinem Ziel, auch wenn es weiter weg angeklickt wurde
      const t = auto || (g && targetIsManual(g) ? g : null) || nearestEnemy(p, 260) || g;
      if (t && (dist(t, p) - t.r > basicAttack(p).range || inVillage(p.x, p.y))) {
        setTarget(t, targetIsManual(t));
        p.moving = moveToward(p, t.x, t.y, s.speed * dt, false);
        faceTowards(t.x, t.y);
        approaching = true;
        input.attackWalk = true;
      }
    }
    // Läuft die Figur gerade zu einem Gegner, schlägt sie erst bei ihm zu; sonst auch ins Leere.
    // Ein Tipp ist genau ein Schlag.
    if (wantAttack && !approaching && tryBasicAttack()) clearAttack();
  }

  // Eisstrahl halten (nach dem Laufen, damit er der neuen Stelle folgt)
  channelTick(p, dt);
  // Gräber für den Totenruf (Nekromant)
  graveTick();

  // Regeneration: außerhalb des Kampfes schneller. Seit 14.40 gebremst, seit 14.46 noch einmal stark (REGEN_RULES) (Spieler: „Leben geht ohne Tränke
  // immer wieder ganz hoch“): Ruhe erst nach 8 s ohne Kampf (vorher 5), dort 1 %/s Grundwert (vorher 2 %), und im
  // Kampf zählt die Regeneration aus Ausrüstung und Buffs nur halb (REGEN_RULES).
  // seit 14.46: Ruhe erst, wenn auch kein Monster mehr hinter einem her ist (Weglaufen heilt nicht mehr)
  if (!(p.__chaseAt > game.time - 0.5)) {
    p.__chaseAt = game.time;
    p.__chased = typeof enemiesNear === 'function' && enemiesNear(p.x, p.y, REGEN_RULES.chaseR * TILE).some((m) => m.state === 'chase' && m.target === p && !m.dead && m.hp > 0);
  }
  const calm = game.time - p.lastCombat > REGEN_RULES.calmAfter && !p.__chased;
  // im PvP zu 60 % wie jede Heilung (seit 14.15); seit 14.32 halb so schnell, solange man von drei oder mehr
  // Endgame-Elite zugleich bedrängt wird (gegner.js ENDGAME.besetRegen)
  const beset = p.besetUntil > game.time && typeof ENDGAME !== 'undefined' ? ENDGAME.besetRegen : 1;
  const R = REGEN_RULES;
  const rate = calm ? Math.min(R.calmMax, R.calm + s.regen * R.calmItems) : Math.min(R.combatMax, R.combat + s.regen * R.combatItems);
  p.hp = Math.min(s.maxHp, p.hp + s.maxHp * rate * dt * pvpHealMul() * beset);
  // Gift eines anderen Spielers (Bonus Vergiftungschance, seit 14.15)
  if (p.toxin) playerToxinTick(p, dt);
  // Blutung eines anderen Spielers (Aderlass, PvP)
  if (p.pvpBleed) playerBleedTick(p, dt);
  p.mp = Math.min(s.maxMp, p.mp + s.maxMp * (calm ? 0.03 : 0.012) * dt);

  // Händlerin oder Schmied in der Nähe?
  // nächste Person in Reichweite (in den Lagern stehen mehrere dicht beieinander)
  // seit Wärme 2 nur die NPCs in der Nähe (npcsNear, zeichnen.js) statt aller ~580 der Welt
  let near = null;
  let nd = 70;
  for (const n of npcsNear()) {
    const d = dist(n, p);
    // seit 13.91 nicht durch die Wand eines begehbaren Hauses (sameRoom, welt.js)
    if (d < nd && sameRoom(n, p)) { near = n; nd = d; }
  }
  game.nearNpc = near;

  // Zonenwechsel ankündigen
  const zone = zoneAt(p.x, p.y);
  if (zone.id !== game.zoneId) {
    // zu Besuch (zuhause.js) steht schon „Zu Besuch – bei …“ da; „Dein eigenes Land“ stimmt dort nicht (seit 16.95)
    if (game.zoneId !== null && !(zone.zuhause && typeof zh !== 'undefined' && zh.besuch)) ui.banner(zone.name, zone.levels);
    game.zoneId = zone.id;
  }
}

function update(dt) {
  // Kurzes Einfrieren bei harten Treffern
  if (game.hitStop > 0) {
    game.hitStop -= dt;
    return;
  }
  game.time += dt;
  game.stats = playerStats(game.player);
  updateTimers();
  updateAim();
  updatePlayer(dt);
  // Teleportsteine in den Städten (seit 14.16, teleportsteine.js)
  if (typeof tpTick === 'function') tpTick();
  // Ausgang des eigenen Landes (seit 16.58, zuhause.js)
  if (typeof zhTorTick === 'function') zhTorTick();
  if (typeof inschriftTick === 'function') inschriftTick();
  // Beim Mitspieler führt der Host die Monster (netUpdate zieht sie nur nach)
  if (net.mode !== 'client') updateMonsters(dt);
  netUpdate(dt);
  updateAllies(dt);
  updateClones(dt);
  updateVillagers(dt);
  updateAmbient(dt);
  updateProjectiles(dt);
  updateEffects(dt);
  questTick();
  // Tag und Nacht (seit 13.8)
  if (typeof dayNightTick === 'function') dayNightTick(dt);
  updateRifts();
  updateDuel();
  snd.update();
  pcard.update();
  partyTick();
  if (game.target && game.target.dead) game.target = null;
  raidWatch();
  mageCastTick();

  // Selbst speichern alle 30 s (seit 13.25, vorher 10 s: das Schreiben ganzer Spielstände ruckelte auf dem Handy kurz);
  // beim Wechsel in den Hintergrund, beim Schließen und nach wichtigen Ereignissen wird ohnehin sofort gespeichert
  game.saveTimer += dt;
  if (game.saveTimer > 30) {
    game.saveTimer = 0;
    saveGame();
  }
  ui.update();
}

// Auf Touch-Geräten wird nur im Querformat gespielt; im Hochformat pausiert das Spiel
const portraitQuery = window.matchMedia('(orientation: portrait) and (pointer: coarse)');

let lastFrame = 0;
// Bildrate begrenzen (seit 9.9): bei 30 wird jedes zweite Bild übersprungen. Seit 13.4 laufen offene Fenster
// und die große Karte mit voller Bildrate weiter (vorher 30 – dann ruckelte die Welt im Hintergrund beim Laufen);
// nur Startbildschirm und Einstellung „30“ begrenzen
function frameCap() {
  if (!game.running) return 30;
  // seit Wärme 2: auch „30 (Akku)“ ruht in Fenstern, auf der großen Karte und im Stillstand mit 20 Bildern/s (bei
  // „Akku schonen“; „Ausgewogen“ ruht mit 30) und nimmt die Endstufe des Wärmeschutzes (24) mit – vorher immer 30
  if (opts.fps === '30') return typeof leistungRuheCap === 'function' ? leistungRuheCap(30) : 30;
  // seit 13.34: am Handy heißt „Auto“ gleichmäßig 30 Bilder pro Sekunde. Mit 60 wurde das Handy schnell warm,
  // drosselte sich, und die automatische Anpassung senkte dann die Auflösung (verpixeltes Bild)
  // seit 14.98: am Handy heißt „Auto“ 60 Bilder pro Sekunde, solange das Gerät sie hält (adaptQuality); schafft es
  // das nicht, gleichmäßig 30 (für diese und die nächsten Sitzungen gemerkt). Vorher immer 30 – auf schnellen
  // Handys wirkte das Spiel dadurch ruckelig. Nie mehr als 60 (120-Hz-Bildschirme: Wärme, Akku).
  // seit dem Wärme-Update: „Auto“ richtet sich nach der Einstellung „Leistung“ (waermeschutz.js) – am Handy
  // standardmäßig 30, in Fenstern und im Stillstand 20; vorher 60, das machte das Handy schnell heiß
  if (opts.fps === 'auto') return typeof leistungCap === 'function' ? leistungCap() : quality.cap30 ? 30 : IS_PC ? 0 : 60;
  return 0;
}
// Bildschirmtakt schätzen (Abstand zweier rAF-Aufrufe, gedeckelt): für capInterval
let lastRaf = 0;
// tatsächlicher Bildabstand bei einer Grenze: ganze Bildschirmtakte (60 Hz und Grenze 40 → 33 ms, 120 Hz → 25 ms)
function capInterval(cap) {
  const v = quality.vsync || 16.67;
  return Math.max(1, Math.ceil((1000 / cap - 4) / v - 1e-6)) * v;
}
function frame(ts) {
  const rd = ts - lastRaf;
  lastRaf = ts;
  if (rd > 3 && rd < 200) quality.vsync = (quality.vsync || 16.67) + (Math.min(rd, 34) - (quality.vsync || 16.67)) * 0.05;
  const cap = frameCap();
  if (cap && ts - lastFrame < 1000 / cap - 4) {
    requestAnimationFrame(frame);
    return;
  }
  const raw = ts - lastFrame;
  const dt = Math.min(0.05, raw / 1000 || 0);
  lastFrame = ts;
  // seit 14.69: ein Fehler in einem Bild hält die Schleife nicht mehr an (vorher blieb das Spiel als Standbild stehen –
  // „das Spiel stürzt ab“); gemeldet wird je Fehlermeldung einmal, weiter als ungefangener Fehler
  try {
    // Größenwechsel nur hier, direkt vor dem Zeichnen (resizeRenderer/v3Resize verschieben Aufrufe von außerhalb hierher)
    renderer.loop = true;
    renderer.inFrame = true;
    // Größe der Zeichenflächen vor diesem Bild (Welt hinter Fenstern, unten): jede Größenänderung leert sie
    const resized = renderer.resizeDue;
    const cv = renderer.canvas;
    const cw0 = cv ? cv.width : 0;
    const ch0 = cv ? cv.height : 0;
    const v3Key0 = V3.sizeKey;
    if (renderer.resizeDue) resizeRenderer();
    if (ts - (renderer.sizeCheckAt || 0) > 500) {
      renderer.sizeCheckAt = ts;
      checkViewSize();
    }
    adaptQuality(raw, cap);
    if (typeof loadTick === 'function') loadTick(raw, cap);
    updateScreenEffects(dt);
    if (game.running && (!portraitQuery.matches || netFuehrt())) update(dt);
    else if (!game.running) game.time += dt;
    // Große Karte offen: seit 13.4 wird die Welt dahinter jedes Bild gezeichnet (vorher nur jedes dritte – das
    // ruckelte sichtbar), die Markierungen der Karte ziehen ebenfalls jedes Bild nach
    // seit Wärme 2: Deckt mit der Sparoptik ein Fenster fast das ganze Bild (Inventar, Charakter, Händler, Schmied …;
    // leistungVerdeckt, waermeschutz.js), wird die Welt dahinter nur etwa 4-mal je Sekunde gezeichnet. Die Zeichenflächen
    // behalten ihr letztes Bild; update läuft weiter (Kampf, Ton, Netz). Ein Bild mit Größenwechsel wird immer gezeichnet –
    // das Setzen der Größe leert die Flächen (sonst das weiße Aufblitzen aus 15.52)
    // seit 17.01 genauso hinter dem deckenden Titelbildschirm (titel.js), sobald die Welt dahinter zehn Sekunden Zeit hatte,
    // sich fertig zu bauen: Wer dort auf die Spieldaten wartet, dessen Handy bleibt kühl
    const sized = resized || (cv && (cv.width !== cw0 || cv.height !== ch0)) || V3.sizeKey !== v3Key0;
    const titelDeckt = !game.running && game.time > 10 && typeof titelOffen === 'function' && titelOffen();
    const skip = !sized && (titelDeckt || (typeof leistungVerdeckt === 'function' && leistungVerdeckt())) && ts - (renderer.drawnAt || 0) < 250;
    if (!skip) {
      render();
      renderer.drawnAt = ts;
    }
    if (game.running && typeof bigMapOpen === 'function' && bigMapOpen()) tickBigMap();
  } catch (err) {
    frameFailed(err);
  } finally {
    renderer.inFrame = false;
  }
  requestAnimationFrame(frame);
}
const frameErrs = new Set();
function frameFailed(err) {
  const msg = String(err && err.message);
  // seit 15.49: Fehler zählen, auch wiederholte – nach dem Betreten und nach einem Neustart der Grafik heißt „jedes Bild
  // wirft“, dass das Spiel steht (retten.js repariert dann den Charakter, drei-kern.js lädt neu)
  try {
    if (typeof rettenBildFehler === 'function') rettenBildFehler(err);
    if (typeof v3CtxFrameErr === 'function') v3CtxFrameErr();
  } catch (e) { /* nur Zusatz */ }
  if (frameErrs.has(msg) || frameErrs.size > 20) return;
  frameErrs.add(msg);
  setTimeout(() => { throw err; });
}

// seit 17.01: Beim allerersten Besuch steht der Service Worker erst nach dem Laden bereit, das Wörterbuch der eigenen Sprache
// (nicht in FILES, sw.js) kam also an ihm vorbei. Einmal nachreichen, damit das Spiel auch dann schon ohne Internet in der
// richtigen Sprache startet. (Es liegt noch frisch im Speicher des Browsers, reist also nicht ein zweites Mal.)
async function worteSichern() {
  const orte = [...document.scripts].map((x) => x.src).filter((x) => x.includes('/js/sprachen/'));
  if (!orte.length || typeof caches === 'undefined') return;
  await navigator.serviceWorker.ready;
  for (let i = 0; i < 40 && !navigator.serviceWorker.controller; i++) await new Promise((q) => setTimeout(q, 500));
  if (!navigator.serviceWorker.controller) return;
  for (const x of orte) if (!(await caches.match(x, { ignoreSearch: true }))) await fetch(x);
}

function boot() {
  game.world = generateWorld();
  populateWorld();
  setupRenderer();
  ui.init();
  setupInput();
  ui.showStart();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) saveGame();
    else {
      if (game.running) keepScreenOn();
      qualityPause();
      resizeSoon();
    }
  });
  window.addEventListener('pagehide', saveGame);
  // Welt-Wächter (seit 13.33): ohne App-Speicher, ohne Bild, eigene Schleife
  if (WAECHTER) {
    waechterStart();
    return;
  }
  registerApp();
  lockLandscape();
  portraitQuery.addEventListener('change', () => {
    input.keys.clear();
    clearAttack();
    if (portraitQuery.matches) saveGame();
    else {
      netRuhe(); // seit 16.99: gleich zurück in den Kanal
      // zurück ins Querformat: neu messen, volle Auflösung
      qualityPause();
      qualityRestore();
      resizeSoon();
    }
  });
  requestAnimationFrame(frame);
}

// Neue Version online? Beim Start und alle 5 Minuten nachsehen; dann oben ein Knopf zum Neuladen.
// Wichtig im Kanal: Monster rechnet der Host – spielt er eine alte Version, gelten für alle die alten Werte.
// Lebensregeneration je Sekunde als Anteil am maximalen Leben (seit 14.40; bis 14.39: Ruhe nach 5 s, 2 %, im Kampf voll)
// seit 14.46 deutlich weniger (Spieler: „man kann die ganze Zeit weglaufen, das Leben regeneriert sich von allein“):
// Ruhe erst nach 10 s ohne Kampf und ohne verfolgendes Monster (chaseR Kacheln), dort 0,4 %/s, Ausrüstung/Buffs zählen
// zu 35 %, höchstens 0,8 %/s (volles Leben frühestens nach gut 2 Minuten). Im Kampf kein Grundwert, Ausrüstung zu 10 %,
// höchstens 0,15 %/s – wer tief steht, muss Tränke nehmen oder Lebensraub nutzen.
const REGEN_RULES = { calmAfter: 10, calm: 0.004, calmItems: 0.35, calmMax: 0.008, combat: 0, combatItems: 0.1, combatMax: 0.0015, chaseR: 22 };
function versionNewer(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
  }
  return false;
}
function showUpdateBar(v, why) {
  let bar = document.getElementById('updateBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'updateBar';
    bar.className = 'update-bar';
    document.body.append(bar);
  }
  // seit 15.84 nur als Text: Version und Name kommen auch von Mitspielern (netVersionCheck, netz.js)
  bar.textContent = '';
  const span = document.createElement('span');
  span.textContent = why || `Neue Version ${v} ist da.`;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn btn-primary';
  btn.textContent = 'Jetzt neu laden';
  bar.append(span, btn);
  btn.addEventListener('click', () => {
    if (game.running) saveGame();
    if (typeof rettenMitnehmen === 'function') rettenMitnehmen();
    location.reload();
  });
}
function checkForUpdate() {
  fetch('js/spiel.js?v=' + Date.now(), { cache: 'no-store' })
    .then((r) => r.text())
    .then((t) => {
      const m = t.match(/GAME_VERSION = '([\d.]+)'/);
      if (m && versionNewer(m[1], GAME_VERSION)) {
        if (WAECHTER) waechterReload(m[1]);
        else showUpdateBar(m[1]);
      }
    })
    .catch(() => {});
}
setTimeout(checkForUpdate, 8000);
setInterval(checkForUpdate, 5 * 60 * 1000);

// Als App installiert: Dateien für den Offline-Start speichern
function registerApp() {
  if (!document.querySelector('link[rel="manifest"]')) return;
  try {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(worteSichern).catch(() => {});
  } catch {
    // nicht erlaubt, das Spiel läuft trotzdem
  }
}

// Android: Querformat festhalten (auf dem iPhone übernimmt das der Hinweis zum Drehen)
function lockLandscape() {
  try {
    if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
  } catch {
    // nicht unterstützt
  }
}

// Bildschirm beim Spielen nicht abschalten (wo das Gerät es erlaubt)
function keepScreenOn() {
  try {
    if ('wakeLock' in navigator) navigator.wakeLock.request('screen').catch(() => {});
  } catch {
    // nicht unterstützt
  }
}

boot();
