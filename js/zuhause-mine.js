// Zuhause Teil 14 (seit 16.57): die Goldmine. Im Bauen-Modus (Werkzeug „Goldmine“) baut man sie auf eigenem Land
// (zwei mal zwei Kacheln). Sie schürft von selbst Gold – auch wenn man nicht da ist – bis ihr Lager voll ist
// (ZM.stunden). Einsammeln im Tal (Anzeige oben links) oder im Bauen-Modus. Zehn Stufen, jede sieht anders aus:
// vom Schürfloch mit Holzrahmen bis zur goldenen Mine mit Förderturm, Kristallen und Goldmünze.
// Spielstand: p.zuhause.mine = { st: Stufe 1–10, t: seit wann sie schürft (ms) }, Lage: p.zuhause.lage.mine.

const ZM = {
  // prod: Gold je Stunde; preis: Bau (Stufe 1) bzw. Ausbau auf diese Stufe
  stufen: [
    { name: 'Schürfloch', prod: 60, preis: 3000 },
    { name: 'Holzstollen', prod: 100, preis: 6000 },
    { name: 'Überdachter Stollen', prod: 160, preis: 12000 },
    { name: 'Förderturm', prod: 240, preis: 22000 },
    { name: 'Steinstollen', prod: 340, preis: 36000 },
    { name: 'Erzader', prod: 460, preis: 55000 },
    { name: 'Eisenförderturm', prod: 600, preis: 80000 },
    { name: 'Goldader', prod: 780, preis: 115000 },
    { name: 'Kristallmine', prod: 1000, preis: 160000 },
    { name: 'Goldene Mine', prod: 1300, preis: 220000 }
  ],
  stunden: 10
};
const zmDef = (st) => ZM.stufen[Math.max(1, Math.min(ZM.stufen.length, st | 0)) - 1];
const zmLager = (st) => zmDef(st).prod * ZM.stunden;
function zmVorrat(M, now = Date.now()) {
  if (!M) return 0;
  const D = zmDef(M.st);
  return Math.max(0, Math.min(zmLager(M.st), Math.floor((D.prod * Math.max(0, now - M.t)) / 3600000)));
}
if (typeof zhState === 'function') {
  const _zmState = zhState;
  // eslint-disable-next-line no-global-assign
  zhState = function (p) {
    const Z = _zmState(p);
    const M = Z.mine;
    if (M != null && !(M && typeof M === 'object' && Number.isInteger(M.st) && M.st >= 1 && M.st <= ZM.stufen.length && Number.isFinite(M.t))) Z.mine = null;
    else if (M && M.t > Date.now() + 60000) M.t = Date.now();
    return Z;
  };
}
// steht im eigenen Tal eine Mine?
function zmDa() {
  const p = game.player;
  return !!(p && p.zuhause && p.zuhause.mine);
}
// Requisit der Mine (Lage: linke obere Kachel der vier)
function zmProp(s, st, tx, ty) {
  const R = zhRect(s);
  return { type: 'zhmine', roof: String(st), x: (R.cx + tx + 1) * TILE, y: (R.cy + ty + 1.25) * TILE };
}
function zmMitte(s) {
  const R = zhRect(s);
  const [tx, ty] = zhLageVon(s, 'mine');
  return { x: (R.cx + tx + 1) * TILE, y: (R.cy + ty + 1.1) * TILE };
}
function zmFunken(s, n, farben) {
  const P = zmMitte(s);
  if (typeof particles === 'function') particles(P.x, P.y - 10, { count: n, color: farben || ['#ffd24a', '#fff2b0', '#e8a830'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.5, 1.1], size: [1.6, 3], drag: 1.6, jitter: 16 });
}
// Bauen: auf die angetippte Kachel (sie wird die linke untere der vier)
function zmBauenAt(t) {
  const p = game.player;
  if (!p || !t || !ZHB.an) return;
  const Z = zhState(p);
  if (Z.mine) return;
  const D = ZM.stufen[0];
  if (p.gold < D.preis) return zhMsg(`Zu wenig Gold – die Goldmine kostet ${zhGold(D.preis)} Gold.`);
  const s = ZHB.s;
  const tx = t[0];
  const ty = t[1] - 1;
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) if (!zhKachelFrei(s, tx + x, ty + y, null)) return zhMsg('Hier ist kein Platz für die Mine (2 × 2 freie Kacheln auf deinem Land).');
  p.gold -= D.preis;
  Z.mine = { st: 1, t: Date.now() };
  Z.lage = Object.assign({}, Z.lage || {}, { mine: [tx, ty] });
  zh.showKey = '';
  zh.key = '';
  if (typeof zhShowUpdate === 'function') zhShowUpdate();
  zmFunken(s, 20, ['#c8b896', '#8e8270', '#ffd24a']);
  if (typeof ui !== 'undefined' && ui.banner) ui.banner('Goldmine gebaut', `${D.name} · ${D.prod} Gold je Stunde`);
  if (typeof anTon === 'function') anTon('amboss', { vol: 0.3, clip: 0 }, 'item');
  if (typeof zbGitterMalen === 'function') zbGitterMalen();
  if (typeof saveGame === 'function') saveGame();
}
function zmEinsammeln(leise) {
  const p = game.player;
  if (!p) return 0;
  const Z = zhState(p);
  if (!Z.mine) return 0;
  const g = zmVorrat(Z.mine);
  if (g < 1) {
    if (!leise) zhMsg('Die Mine hat gerade nichts geschürft.');
    return 0;
  }
  p.gold += g;
  Z.mine.t = Date.now();
  Z.mine.n = Math.min(1e12, (Z.mine.n || 0) + g);
  const s = zhSlotOf(p.name);
  if (zhSlotAt(p.x, p.y) === s) {
    const P = zmMitte(s);
    if (typeof addText === 'function') addText(P.x, P.y - 50, '+' + zhGold(g) + ' Gold', 'gold');
    zmFunken(s, 26);
  }
  if (typeof anTon === 'function') anTon('gold', { vol: 0.35 }, 'coin');
  if (!leise) zhMsg(`+${zhGold(g)} Gold aus der Mine`);
  zh.key = '';
  if (typeof saveGame === 'function') saveGame();
  return g;
}
function zmAusbauen() {
  const p = game.player;
  if (!p) return;
  const Z = zhState(p);
  const M = Z.mine;
  if (!M) return;
  const N = ZM.stufen[M.st];
  if (!N) return zhMsg('Die Mine hat schon die höchste Stufe.');
  if (p.gold < N.preis) return zhMsg(`Zu wenig Gold – ${N.name} kostet ${zhGold(N.preis)} Gold.`);
  // erst einsammeln, dann ausbauen (es schürft mit der neuen Stufe weiter)
  zmEinsammeln(true);
  p.gold -= N.preis;
  M.st++;
  M.t = Date.now();
  zh.showKey = '';
  zh.key = '';
  if (typeof zhShowUpdate === 'function') zhShowUpdate();
  const s = zhSlotOf(p.name);
  if (zhSlotAt(p.x, p.y) === s) zmFunken(s, 30, ['#ffd24a', '#fff2b0', M.st >= 9 ? '#7fe8ff' : '#e8a830']);
  if (typeof ui !== 'undefined' && ui.banner) ui.banner('Goldmine verbessert', `${N.name} (Stufe ${M.st}) · ${N.prod} Gold je Stunde`);
  if (typeof anTon === 'function') anTon('stufe', { vol: 0.35 }, 'item');
  if (typeof saveGame === 'function') saveGame();
}
function zmKlick(id) {
  if (id === 'einsammeln') zmEinsammeln();
  else if (id === 'mineauf') zmAusbauen();
}
// Anzeige im Bauen-Modus (Werkzeug „Goldmine“, aus zlBauHud)
function zmHud(p) {
  const Z = zhState(p);
  const M = Z.mine;
  if (!M) {
    const D = ZM.stufen[0];
    return {
      zeile: `Goldmine · ${zhGold(D.preis)} Gold · auf eine freie Stelle tippen (2 × 2 Kacheln)`,
      unten: `<div class="zh-l zu-klein">Sie schürft von selbst Gold, auch wenn du unterwegs bist: ${D.prod} Gold je Stunde, später bis ${zhGold(ZM.stufen[ZM.stufen.length - 1].prod)}. Zehn Stufen, jede sieht anders aus.</div>`,
      key: 'mine0:' + (p.gold >= D.preis ? 1 : 0)
    };
  }
  const D = zmDef(M.st);
  const N = ZM.stufen[M.st];
  const v = zmVorrat(M);
  const auf = N ? `<button type="button" data-zl="mineauf"${p.gold >= N.preis ? '' : ' disabled'}>Verbessern: ${zhEsc(N.name)} · ${zhGold(N.preis)} Gold</button>` : '<small class="zb-klein">Höchste Stufe</small>';
  return {
    zeile: `${zhEsc(D.name)} (Stufe ${M.st} von ${ZM.stufen.length}) · ${zhGold(D.prod)} Gold je Stunde · versetzen mit „Verschieben“`,
    unten: `<div class="zh-l zu-klein">Im Lager: ${zhGold(v)} von ${zhGold(zmLager(M.st))} Gold${N ? ` · nächste Stufe: ${zhGold(N.prod)} je Stunde` : ''}</div>` +
      `<div class="zh-b"><button type="button" data-zl="einsammeln"${v >= 1 ? '' : ' disabled'}>Einsammeln · ${zhGold(v)}</button>${auf}</div>`,
    key: 'mine:' + M.st + ':' + v + ':' + (N && p.gold >= N.preis ? 1 : 0)
  };
}
// Zeile in der Anzeige im eigenen Tal (zhHud): was im Lager liegt, Einsammeln
function zmZeile(p) {
  const Z = zhState(p);
  const M = Z.mine;
  if (!M) return null;
  const v = zmVorrat(M);
  const voll = v >= zmLager(M.st);
  return {
    key: M.st + ':' + v,
    html: `<div class="zh-l zm-l">Goldmine: ${zhGold(v)} Gold${voll ? ' · voll' : ''}</div>`,
    knopf: v >= 1 ? `<button type="button" data-zl="einsammeln">Gold einsammeln</button>` : ''
  };
}
// funkelt, wenn Gold im Lager liegt (eigenes Tal)
setInterval(() => {
  try {
    const p = game.player;
    if (!p || !game.running || !p.zuhause || !p.zuhause.mine) return;
    const s = zhSlotOf(p.name);
    if (zhSlotAt(p.x, p.y) !== s || (zh.besuch && typeof zhBesuchHier === 'function' && zhBesuchHier(p, s))) return;
    const v = zmVorrat(p.zuhause.mine);
    if (v < 1) return;
    const k = v / zmLager(p.zuhause.mine.st);
    zmFunken(s, 2 + Math.round(k * 5));
  } catch (err) { /* nächstes Mal */ }
}, 1400);

// --- 3D: Mine je Stufe (Mitte der vier Kacheln, vorn ist Süden +z) -----------------------------------------------------
function zmKarren3(b, M, x, z, rot, st, voll) {
  const K = M.clone().multiply(placeAt(x, z, rot));
  const eisen = st >= 7;
  const holz = eisen ? '#5a5f66' : '#6a4a2e';
  b.add(wbox(0.34, 0.17, 0.24, 0.03), holz, { parent: K, p: [0, 0.18, 0], shade: 0.3 });
  b.add(wbox(0.36, 0.03, 0.26, 0.01), eisen ? '#8a929c' : '#4a3422', { parent: K, p: [0, 0.27, 0], shine: eisen ? 0.6 : 0 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(cyl3(0.055, 0.055, 0.03, 10), '#3a3430', { parent: K, p: [sx * 0.11, 0.06, sz * 0.13], r: [Math.PI / 2, 0, 0] });
  if (!voll) return;
  const gold = st >= 8;
  for (const [ox, oz, r] of [[-0.07, -0.03, 0.08], [0.06, 0.04, 0.075], [0.02, -0.06, 0.07], [-0.04, 0.06, 0.06], [0.09, -0.05, 0.055]]) {
    b.add(sphere3(r, 7, 5), gold ? '#f2c440' : ['#7a6a5a', '#f2c440', '#6a5c4e'][Math.abs(Math.round(ox * 100)) % 3], { parent: K, p: [ox, 0.28, oz], s: [1, 0.75, 1], shine: gold ? 0.8 : 0.2, mat: gold ? 'glow' : undefined });
  }
}
function zmLaterne3(b, M, x, z, gold) {
  b.add(wbox(0.05, 0.64, 0.05, 0.015), gold ? '#d8b050' : '#4a3422', { parent: M, p: [x, 0.32, z] });
  b.add(tinyBox(0.16, 0.03, 0.03), gold ? '#d8b050' : '#4a3422', { parent: M, p: [x + 0.06, 0.62, z] });
  b.add(wbox(0.1, 0.13, 0.1, 0.02), '#3a3430', { parent: M, p: [x + 0.12, 0.53, z] });
  b.add(sphere3(0.045, 8, 6), '#ffd27a', { parent: M, p: [x + 0.12, 0.53, z], mat: 'glow' });
}
function zmTurm3(b, M, st) {
  // Förderturm auf dem Hügel: Holz (4–6), Eisen (7–9), Gold (10)
  const gold = st >= 10;
  const eisen = st >= 7;
  const c = gold ? '#e2b84a' : eisen ? '#4a4f57' : '#7a5434';
  const o = { parent: M, shine: gold ? 0.8 : eisen ? 0.5 : 0 };
  const top = eisen ? 1.75 : 1.4;
  const z0 = -0.62;
  for (const sx of [-1, 1]) {
    stick3(b, [sx * 0.32, 0.55, z0 - 0.18], [sx * 0.08, top + 0.4, z0], 0.035, 0.03, c, o);
    stick3(b, [sx * 0.32, 0.55, z0 + 0.22], [sx * 0.08, top + 0.4, z0], 0.035, 0.03, c, o);
  }
  for (const y of eisen ? [0.85, 1.2, 1.55] : [0.9, 1.25]) {
    const f = (y - 0.5) / (top - 0.5);
    const xr = 0.32 - 0.24 * f;
    b.add(tinyBox(xr * 2 + 0.04, 0.035, 0.035), c, { parent: M, p: [0, y, z0 + 0.22 - 0.22 * f], shine: o.shine });
    b.add(tinyBox(xr * 2 + 0.04, 0.035, 0.035), c, { parent: M, p: [0, y, z0 - 0.18 + 0.18 * f], shine: o.shine });
  }
  if (eisen) for (const sx of [-1, 1]) stick3(b, [sx * 0.3, 0.55, z0 + 0.2], [-sx * 0.12, 1.5, z0 + 0.04], 0.018, 0.018, c, o);
  // Rad mit Speichen und Seil
  const rr = eisen ? 0.3 : 0.22;
  const W = { parent: M, p: [0, top + 0.02, z0], shine: o.shine };
  b.add(torus3(rr, 0.028, Math.PI * 2, 5, 22), gold ? '#f2cc5a' : eisen ? '#5a616b' : '#5a3a22', W);
  b.add(cyl3(0.05, 0.05, 0.1, 10), '#3a3430', { parent: M, p: [0, top + 0.02, z0], r: [Math.PI / 2, 0, 0] });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI;
    b.add(tinyBox(rr * 2, 0.018, 0.018), gold ? '#f2cc5a' : eisen ? '#5a616b' : '#5a3a22', { parent: M, p: [0, top + 0.02, z0], r: [0, 0, a] });
  }
  stick3(b, [rr * 0.9, top, z0], [0.05, 0.62, 0.05], 0.008, 0.008, '#c8c0a8', { parent: M, mat: 'detail' });
}
function zmMine3(b, M, st) {
  const steinig = st >= 5;
  const fels = st >= 9 ? '#6a6884' : steinig ? '#86807a' : '#7a6a5a';
  const moos = st >= 9 ? '#8a9ac0' : '#5a7a3a';
  const g = 1 + 0.04 * (st - 1);
  // Boden: festgetretene Erde, ab 5 mit Steinplatten
  b.add(cyl3(1, 1, 0.03, 22), st >= 9 ? '#5a5668' : '#7a6450', { parent: M, p: [0, 0.012, 0.05], s: [0.98, 1, 0.92], ao: 0.2 });
  if (st >= 5) for (let k = 0; k < 7; k++) b.add(wbox(0.22, 0.03, 0.2, 0.02), k % 2 ? '#a8a092' : '#968e82', { parent: M, p: [-0.62 + k * 0.2, 0.03, 0.78 - Math.abs(k - 3) * 0.04], r: [0, (k % 3) * 0.2 - 0.2, 0] });
  // Felshügel hinten (der Stollen führt hinein), daneben kleinere Brocken
  b.add(rockGeo(0), fels, { parent: M, p: [0, 0, -0.6], s: [0.7 * g, 1.15 * g, 0.42], top: moos, topK: 0.25, shade: 0.55 });
  b.add(rockGeo(2), darker(fels, 0.1), { parent: M, p: [-0.68, 0, -0.42], s: [0.32, 0.46, 0.3], top: moos, topK: 0.25, shade: 0.5 });
  b.add(rockGeo(1), darker(fels, 0.05), { parent: M, p: [0.68, 0, -0.48], s: [0.3, 0.56, 0.28], top: moos, topK: 0.25, shade: 0.5 });
  if (st >= 3) b.add(rockGeo(1), fels, { parent: M, p: [-0.84, 0, 0.1], s: [0.16, 0.16, 0.16], top: moos, topK: 0.25 });
  // Eingang: dunkles Loch, davor Rahmen (Holz bis 4, ab 5 Steinbogen, ab 8 mit Gold)
  b.add(wbox(0.5, 0.56, 0.3, 0.04), '#120c08', { parent: M, p: [0, 0.28, -0.14], mat: 'detail' });
  const zf = 0.0;
  if (!steinig) {
    const holz = '#7a5434';
    for (const sx of [-1, 1]) b.add(wbox(0.1, 0.68, 0.1, 0.02), holz, { parent: M, p: [sx * 0.3, 0.34, zf], shade: 0.25 });
    b.add(wbox(0.8, 0.11, 0.13, 0.02), darker(holz, 0.1), { parent: M, p: [0, 0.7, zf] });
    if (st >= 2) for (const sx of [-1, 1]) stick3(b, [sx * 0.3, 0.5, zf + 0.01], [sx * 0.12, 0.68, zf + 0.01], 0.022, 0.022, darker(holz, 0.15), { parent: M });
  } else {
    const st0 = st >= 9 ? '#b8b4c8' : '#b8ae9c';
    for (const sx of [-1, 1]) {
      b.add(wbox(0.17, 0.56, 0.2, 0.03), st0, { parent: M, p: [sx * 0.36, 0.28, zf], shade: 0.3 });
      b.add(wbox(0.22, 0.07, 0.24, 0.02), darker(st0, 0.12), { parent: M, p: [sx * 0.36, 0.035, zf] });
    }
    b.add(torus3(0.36, 0.085, Math.PI, 5, 12), st0, { parent: M, p: [0, 0.56, zf], shade: 0.25 });
    b.add(wbox(0.14, 0.14, 0.12, 0.02), darker(st0, 0.06), { parent: M, p: [0, 0.94, zf + 0.02] });
    if (st >= 8) {
      b.add(torus3(0.36, 0.028, Math.PI, 4, 14), '#f0c850', { parent: M, p: [0, 0.56, zf + 0.09], shine: 0.9 });
      b.add(sphere3(0.065, 8, 6), '#ffd24a', { parent: M, p: [0, 0.95, zf + 0.09], mat: 'glow' });
    }
  }
  // Schienen (ab 2) mit Schwellen
  if (st >= 2) {
    for (let k = 0; k < 5; k++) b.add(tinyBox(0.36, 0.025, 0.06), '#5a3a22', { parent: M, p: [0, 0.035, 0.0 + k * 0.2] });
    for (const sx of [-1, 1]) b.add(tinyBox(0.025, 0.025, 0.96), '#8a929c', { parent: M, p: [sx * 0.11, 0.06, 0.4], shine: 0.6 });
  }
  // Karren: auf den Schienen, ab 6 ein zweiter; bei 1 neben dem Eingang
  if (st === 1) zmKarren3(b, M, 0.55, 0.55, 0.7, st, true);
  else zmKarren3(b, M, 0, 0.72, 0, st, true);
  if (st >= 6) zmKarren3(b, M, -0.62, 0.62, -0.4, st, st >= 8);
  // Spitzhacke am Fels (bis 4)
  if (st <= 4) {
    stick3(b, [-0.5, 0.02, 0.32], [-0.36, 0.5, 0.26], 0.018, 0.016, '#8a6440', { parent: M });
    b.add(horn3(0.2, 0.025, 6), '#8a929c', { parent: M, p: [-0.36, 0.5, 0.26], r: [0, 0, Math.PI / 2 + 0.3], shine: 0.6 });
    b.add(horn3(0.14, 0.022, 6), '#8a929c', { parent: M, p: [-0.36, 0.5, 0.26], r: [0, 0, -Math.PI / 2 + 0.3], shine: 0.6 });
  }
  // Laternen (ab 2, ab 7 zwei)
  if (st >= 2) zmLaterne3(b, M, -0.8, 0.45, st >= 10);
  if (st >= 7) zmLaterne3(b, M, 0.62, 0.36, st >= 10);
  // Dach über dem Eingang (3 und 4)
  if (st === 3 || st === 4) {
    const d = '#8a3a2c';
    for (const sx of [-1, 1]) b.add(wbox(0.5, 0.045, 0.5, 0.015), d, { parent: M, p: [sx * 0.2, 0.86, 0.1], r: [0, 0, -sx * 0.62], top: lighter(d, 0.15), topK: 0.5 });
    b.add(tinyBox(0.06, 0.06, 0.54), darker(d, 0.2), { parent: M, p: [0, 1.0, 0.1] });
    for (const sx of [-1, 1]) b.add(wbox(0.06, 0.4, 0.06, 0.01), '#6a4a2e', { parent: M, p: [sx * 0.44, 0.52, 0.32] });
  }
  // Säcke (ab 3), Kisten (ab 5)
  if (st >= 3) for (const [x, z, r] of [[0.62, 0.05, 0.1], [0.74, 0.16, 0.09]]) b.add(sphere3(r, 8, 6), '#c8b088', { parent: M, p: [x, r * 0.9, z], s: [1, 1.2, 0.9], shade: 0.3 });
  if (st >= 5) {
    b.add(wbox(0.24, 0.24, 0.24, 0.02), '#9a7448', { parent: M, p: [-0.62, 0.12, 0.05], shade: 0.3 });
    b.add(wbox(0.2, 0.2, 0.2, 0.02), '#8a6440', { parent: M, p: [-0.6, 0.34, 0.03], r: [0, 0.4, 0], shade: 0.3 });
  }
  // Förderturm (ab 4)
  if (st >= 4) zmTurm3(b, M, st);
  // Goldadern im Fels (ab 6)
  if (st >= 6) {
    for (const [x, y, z, a] of [[-0.5, 0.5, -0.32, 0.6], [0.5, 0.45, -0.34, -0.5], [0.22, 0.72, -0.45, 0.2], [-0.7, 0.32, -0.16, -0.8], [0.7, 0.36, -0.22, 0.9], [-0.25, 0.78, -0.48, -0.3]]) {
      b.add(tinyBox(0.18, 0.025, 0.02), '#ffd24a', { parent: M, p: [x, y, z], r: [0, 0, a], mat: 'glow' });
    }
  }
  // Fahne (ab 6)
  if (st >= 6) {
    b.add(cyl3(0.02, 0.02, 1.3, 6), '#5a3a22', { parent: M, p: [0.84, 0.65, -0.3] });
    b.add(wbox(0.02, 0.34, 0.26, 0.01), '#a83a3a', { parent: M, p: [0.84, 1.1, -0.17] });
    b.add(tinyBox(0.022, 0.05, 0.27), '#f0c850', { parent: M, p: [0.84, 1.0, -0.17], shine: 0.8 });
  }
  // Schornstein (ab 7)
  if (st >= 7) {
    b.add(cyl3(0.08, 0.1, 0.62, 10), '#8a4a3a', { parent: M, p: [-0.56, 0.62, -0.6], shade: 0.3 });
    b.add(cyl3(0.11, 0.11, 0.06, 10), '#5a3a30', { parent: M, p: [-0.56, 0.95, -0.6] });
  }
  // Kristalle (ab 9): blau und golden, leuchtend
  if (st >= 9) {
    for (const [x, z, h, r, c] of [[-0.78, -0.2, 0.42, 0.07, '#7fe8ff'], [-0.7, -0.08, 0.28, 0.05, '#bff4ff'], [0.78, -0.12, 0.38, 0.065, '#ffd24a'],
      [0.4, -0.62, 0.34, 0.06, '#7fe8ff'], [-0.3, -0.7, 0.3, 0.055, '#ffd24a'], [0.86, 0.52, 0.26, 0.05, '#7fe8ff']]) {
      b.add(horn3(h, r, 6), c, { parent: M, p: [x, h * 0.5, z], r: [0.15, x * 2, -x * 0.25], mat: 'glow' });
    }
  }
  // Goldhaufen vor der Mine: wächst mit der Stufe
  const n = 2 + st;
  for (let k = 0; k < n; k++) {
    const a = k * 2.4;
    const rr = 0.04 + (k % 3) * 0.02;
    b.add(sphere3(rr, 7, 5), k % 4 === 0 ? '#ffe07a' : '#f2c440', { parent: M, p: [0.5 + Math.cos(a) * 0.04 * Math.sqrt(k), rr * 0.7 + (k > 6 ? 0.04 : 0), 0.78 + Math.sin(a) * 0.035 * Math.sqrt(k)], s: [1, 0.7, 1], shine: 0.8, mat: st >= 8 ? 'glow' : undefined });
  }
  // Goldene Münze über dem Eingang (10)
  if (st >= 10) {
    b.add(cyl3(0.3, 0.3, 0.06, 24), '#f2cc5a', { parent: M, p: [0, 1.32, 0.05], r: [Math.PI / 2, 0, 0], shine: 0.95 });
    b.add(cyl3(0.22, 0.22, 0.07, 20), '#ffe58a', { parent: M, p: [0, 1.32, 0.06], r: [Math.PI / 2, 0, 0], mat: 'glow' });
    b.add(tinyBox(0.05, 0.22, 0.02), '#c89a30', { parent: M, p: [0, 1.32, 0.1] });
  }
}
let ZM_ID4 = null;
if (typeof PROP3 !== 'undefined') {
  PROP3.zhmine = function (b, M, pr) {
    const st = Math.max(1, Math.min(10, +(pr && pr.roof) || 1));
    // mit jeder Stufe etwas größer (Stufe 10: gut ein Drittel größer als das Schürfloch)
    const k = 1 + 0.04 * (st - 1);
    const S = (M || ZM_ID4 || (ZM_ID4 = new THREE.Matrix4())).clone().multiply(new THREE.Matrix4().makeScale(k, k, k));
    zmMine3(b, S, st);
  };
}

// --- 2D: Mine je Stufe (Ursprung am Fuß, Kacheln x −32…32, y −40…24) ---------------------------------------------------
function zmKarren2(ctx, x, y, st, voll) {
  const eisen = st >= 7;
  box(ctx, x - 9, y - 9, 18, 8, 1.5, eisen ? '#5a5f66' : '#6a4a2e');
  if (voll) for (const [dx, dy, r] of [[-4, -10, 3.2], [1, -11, 3.4], [5, -10, 2.8], [-1, -8.5, 2.4]]) dot(ctx, x + dx, y + dy, r, r * 0.75, st >= 8 ? '#f2c440' : dx > 0 ? '#f2c440' : '#7a6a5a');
  for (const dx of [-5, 5]) dot(ctx, x + dx, y, 2.4, 2.4, '#2e2a26');
}
function zmLaterne2(ctx, x, y, gold) {
  box(ctx, x - 1, y - 24, 2, 24, 0.5, gold ? '#d8b050' : '#4a3422');
  box(ctx, x - 1, y - 24, 6, 1.5, 0.5, gold ? '#d8b050' : '#4a3422');
  box(ctx, x + 2, y - 23, 5, 6, 1, '#3a3430');
  dot(ctx, x + 4.5, y - 20, 2, 2, '#ffd27a');
  dot(ctx, x + 4.5, y - 20, 5, 5, 'rgba(255,210,120,0.22)');
}
function zmTurm2(ctx, st) {
  const gold = st >= 10;
  const eisen = st >= 7;
  const c = gold ? '#e2b84a' : eisen ? '#4a4f57' : '#7a5434';
  const top = eisen ? -96 : -80;
  const y0 = -40;
  for (const sx of [-1, 1]) stroke(ctx, c, 3, [[sx * 14, y0 + 6], [sx * 3, top]]);
  for (const y of eisen ? [-56, -70, -84] : [-56, -68]) {
    const f = (y - y0) / (top - y0);
    stroke(ctx, c, 2, [[-14 + 11 * f, y], [14 - 11 * f, y]]);
  }
  if (eisen) { stroke(ctx, c, 1.5, [[-12, -48], [6, -86]]); stroke(ctx, c, 1.5, [[12, -48], [-6, -86]]); }
  const rr = eisen ? 12 : 9;
  ctx.strokeStyle = gold ? '#f2cc5a' : eisen ? '#5a616b' : '#5a3a22';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, top, rr, 0, Math.PI * 2);
  ctx.stroke();
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI;
    stroke(ctx, ctx.strokeStyle, 1.2, [[Math.cos(a) * rr, top + Math.sin(a) * rr], [-Math.cos(a) * rr, top - Math.sin(a) * rr]]);
  }
  dot(ctx, 0, top, 2.4, 2.4, '#3a3430');
  stroke(ctx, '#c8c0a8', 0.8, [[rr - 1, top], [rr - 1, -20]]);
}
function zmMine2(ctx, st) {
  const steinig = st >= 5;
  const fels = st >= 9 ? '#7a7890' : steinig ? '#9a948a' : '#8a7660';
  const moos = st >= 9 ? '#9aa8c8' : '#6a8a40';
  const g = 1 + 0.05 * (st - 1);
  dot(ctx, 0, 14, 34, 9, 'rgba(0,0,0,0.16)');
  // Hügel
  oval(ctx, -18, -14, 12, 10, darker(fels, 0.08));
  oval(ctx, 20, -16, 11, 9, darker(fels, 0.04));
  oval(ctx, 0, -18, 27 * g, 21 * g, fels);
  oval(ctx, -4, -30 * g, 18 * g, 9 * g, moos);
  if (st >= 3) oval(ctx, -26, 0, 7, 6, fels);
  // Eingang
  if (!steinig) {
    poly(ctx, [[-9, 4], [-9, -14], [9, -14], [9, 4]], '#140e0a');
    for (const x of [-11, 9]) box(ctx, x, -17, 3, 21, 0.6, '#7a5434');
    box(ctx, -13, -19, 26, 4, 1, '#6a4a2e');
  } else {
    const s0 = st >= 9 ? '#b8b4c8' : '#b0a898';
    ctx.fillStyle = '#140e0a';
    ctx.beginPath();
    ctx.moveTo(-9, 4); ctx.lineTo(-9, -8); ctx.arc(0, -8, 9, Math.PI, 0); ctx.lineTo(9, 4); ctx.closePath();
    ctx.fill();
    for (const x of [-15, 10]) box(ctx, x, -9, 5, 13, 1, s0);
    ctx.strokeStyle = s0;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, -8, 11.5, Math.PI, 0);
    ctx.stroke();
    if (st >= 8) {
      ctx.strokeStyle = '#f0c850';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -8, 14, Math.PI, 0);
      ctx.stroke();
      dot(ctx, 0, -23, 2.6, 2.6, '#ffd24a');
      dot(ctx, 0, -23, 6, 6, 'rgba(255,210,80,0.25)');
    }
  }
  // Schienen
  if (st >= 2) {
    for (let k = 0; k < 4; k++) box(ctx, -7, 5 + k * 5, 14, 2, 0.5, '#5a3a22');
    for (const x of [-4, 3]) box(ctx, x, 4, 1.4, 20, 0.4, '#8a929c');
  }
  if (st === 1) zmKarren2(ctx, 19, 14, st, true);
  else zmKarren2(ctx, 0, 20, st, true);
  if (st >= 6) zmKarren2(ctx, -21, 16, st, st >= 8);
  if (st <= 4) {
    stroke(ctx, '#8a6440', 1.8, [[-17, 6], [-12, -10]]);
    stroke(ctx, '#8a929c', 2.2, [[-18, -12], [-12, -10], [-6, -12]]);
  }
  if (st >= 2) zmLaterne2(ctx, -28, 10, st >= 10);
  if (st >= 7) zmLaterne2(ctx, 20, 6, st >= 10);
  if (st === 3 || st === 4) {
    poly(ctx, [[-16, -16], [0, -30], [16, -16], [13, -14], [0, -26], [-13, -14]], '#8a3a2c');
    poly(ctx, [[-14, -15], [0, -27], [14, -15], [12, -14], [0, -24], [-12, -14]], '#a84a38');
  }
  if (st >= 3) for (const [x, y, r] of [[22, 0, 4.2], [26, 4, 3.8]]) oval(ctx, x, y - r, r, r * 1.2, '#c8b088');
  if (st >= 5) {
    box(ctx, -27, -6, 9, 9, 1, '#9a7448');
    box(ctx, -26, -14, 7.5, 7.5, 1, '#8a6440');
  }
  if (st >= 4) zmTurm2(ctx, st);
  if (st >= 6) for (const [x, y, a] of [[-12, -22, 0.6], [12, -24, -0.5], [3, -34, 0.2], [-19, -12, -0.8], [18, -10, 0.9]]) {
    stroke(ctx, '#ffd24a', 1.8, [[x - Math.cos(a) * 4, y - Math.sin(a) * 4], [x + Math.cos(a) * 4, y + Math.sin(a) * 4]]);
  }
  if (st >= 6) {
    box(ctx, 29, -44, 1.6, 44, 0.4, '#5a3a22');
    poly(ctx, [[30.5, -44], [40, -40], [30.5, -35]], '#a83a3a');
    stroke(ctx, '#f0c850', 1, [[30.5, -38], [37, -38]]);
  }
  if (st >= 7) {
    box(ctx, -24, -42, 6, 18, 1, '#8a4a3a');
    box(ctx, -25, -44, 8, 3, 1, '#5a3a30');
  }
  if (st >= 9) {
    for (const [x, y, h, c] of [[-30, -6, 14, '#7fe8ff'], [-26, -4, 9, '#bff4ff'], [30, -10, 13, '#ffd24a'], [14, -36, 11, '#7fe8ff'], [-12, -38, 10, '#ffd24a'], [31, 12, 9, '#7fe8ff']]) {
      poly(ctx, [[x - 3, y], [x, y - h], [x + 3, y]], c);
      dot(ctx, x, y - h * 0.5, 5, 5, c === '#ffd24a' ? 'rgba(255,210,80,0.2)' : 'rgba(127,232,255,0.2)');
    }
  }
  const n = 2 + st;
  for (let k = 0; k < n; k++) {
    const a = k * 2.4;
    dot(ctx, 17 + Math.cos(a) * 1.4 * Math.sqrt(k), 20 + Math.sin(a) * 1.1 * Math.sqrt(k) - (k > 6 ? 1.5 : 0), 2.2 + (k % 3) * 0.6, 1.7 + (k % 3) * 0.4, k % 4 === 0 ? '#ffe07a' : '#f2c440');
  }
  if (st >= 10) {
    oval(ctx, 0, -44, 11, 11, '#f2cc5a');
    oval(ctx, 0, -44, 8, 8, '#ffe58a');
    box(ctx, -1.2, -50, 2.4, 12, 0.8, '#c89a30');
    dot(ctx, 0, -44, 16, 16, 'rgba(255,220,110,0.18)');
  }
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhmine = (ctx, pr) => {
    const st = Math.max(1, Math.min(10, +(pr && pr.roof) || 1));
    const k = 1 + 0.04 * (st - 1);
    ctx.save();
    ctx.scale(k, k);
    zmMine2(ctx, st);
    ctx.restore();
  };
  if (typeof PROP_BOUNDS !== 'undefined') PROP_BOUNDS.zhmine = { x: -64, y: -150, w: 128, h: 186 };
}
