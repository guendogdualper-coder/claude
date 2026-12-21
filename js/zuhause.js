'use strict';
// Eigenes Zuhause (seit 16.45; Endgame-Idee 7 aus docs/endgame-langzeit.md, Stand und Plan in docs/zuhause.md).
// Teil 1: Jede Figur ab Stufe 10 hat ein eigenes kleines Tal: Wiese mit Bäumen und Blumen, ein Haus zum Hineingehen
// (Kamin, Bett, Tisch, Regal, Kräuterbord), davor ein Kräuter- und Blumengarten, Brunnen, Holzstoß, Wäscheleine, Bank
// und Laternen, und ein Teich mit eigenen Fischen (Gewässer „Hausteich“, angeln.js). Hin geht es über den Reiter
// „Zuhause“ im Charakterfenster – von überall, nur nicht mitten im Kampf, in der Arena, im Turm, im Risslauf oder im
// Duell. Zurück geht es durch das Tor im Süden oder mit dem Knopf in der Anzeige oben links, genau an die Stelle, an der
// man losging.
// - Lage: 16 Täler im Fels unter den Gildenhallen (Kacheln x 1094–1566, y 1290–1388; dort war bisher nur Fels), zwei
//   Reihen zu acht. Welches Tal einer Figur gehört, folgt aus ihrem Namen (zhSlotOf). Haben zwei Figuren dasselbe Tal,
//   kommt trotzdem jede an ihren eigenen Rückweg zurück.
// - Gebaut wird beim Erzeugen der Welt (zhBuild über generateWorld), wie die Hallen der Turnierarena und die
//   Gildenhallen: alle Täler sehen gleich aus. Was jeder selbst hineinstellt, zeigt nur das eigene Tal: seit 16.46
//   (Teil 2) Trophäen und Rüstungsständer, seit 16.47 (Teil 3) der Gemüsegarten mit sechs Hochbeeten; seit 16.48
//   (Teil 4) sehen das auch Gäste aus der eigenen Gruppe, die man zu sich einlädt (unten).
// - Spielstand: p.zuhause = { ret: { x, y } (Rückweg), tipp: 1 (Hinweis gezeigt), n: Heimkehren, tro, st (Teil 2), beet, wahl, ernten (Teil 3),
//   gast, wirt (Teil 4) }.

const ZH = {
  minLevel: 10,
  slots: 16, cols: 8, x0: WORLD_W + 14, y0: DUNGEON_H + 990, w: 52, h: 44, pitchX: 60, pitchY: 54,
  // halbe Breite und Höhe der Wiese (Kacheln ab der Mitte)
  hw: 23, hh: 17,
  gate: '#ffd890',
  wall: { top: '#62744a', face: '#2c3620', line: '#86965c' },
  // das Haus: 8 × 6 Kacheln, Tür in der Mitte (Aussehen wie die Häuser im Dorf, welt.js)
  haus: { dx: -4, dy: -15, w: 8, h: 6, door: 3, roof: '#7c3a2c', look: { roof: 'giebel', wall: 'fachwerk', chimney: 0.3 } },
  // Teich (Mitte und Halbachsen in Kacheln ab der Mitte) und Garten
  teich: { x: 12, y: 1.5, rx: 6.2, ry: 4.3 },
  garten: { x: -13, y: 2, rx: 6, ry: 4.4 }
};
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('zuhause')) SAVE_FIELDS.push('zuhause');

const ZH_ZONE = {
  id: 'zuhause', name: 'Zuhause', levels: 'Dein eigenes Tal', ground: 'GRASS',
  ambient: { kind: 'pollen', tint: [255, 240, 200, 0.03] }, wallLook: { wall: ZH.wall, id: 'zuhause' }, zuhause: true
};
ZONES.push(ZH_ZONE);
const ZH_ZI = ZONES.length - 1;
if (typeof MOOD3 !== 'undefined') MOOD3.zuhause = { sky: '#a8d8ee', sun: '#fff2d0', sunI: 0.98, hemi: '#e8f6ff', ground: '#6a8a40', hemiI: 0.64, near: 30, far: 66 };

// Stube im eigenen Haus (welt.js HOUSE_ROOMS; Kacheln ab der linken oberen Ecke, innen 1 bis 7 × 1 bis 5)
HOUSE_ROOMS.heim = {
  furn: [['teppich', 4.0, 3.0, 0], ['kamin', 2.0, 1.05, 0], ['regal', 4.4, 1.0, 0], ['kraeuter', 5.9, 0.98, 0], ['tisch', 2.6, 3.3, 0],
    ['bett', 6.6, 3.35, 0], ['kiste', 1.3, 4.45, 0.1], ['krug', 6.7, 4.65, 0], ['fass', 1.25, 2.4, 0]],
  npc: [4.0, 2.4, 0]
};

function zhRect(s) {
  const x = ZH.x0 + (s % ZH.cols) * ZH.pitchX;
  const y = ZH.y0 + Math.floor(s / ZH.cols) * ZH.pitchY;
  return { x, y, w: ZH.w, h: ZH.h, cx: x + ZH.w / 2, cy: y + ZH.h / 2 };
}
const ZH_BOX = {
  x0: ZH.x0, y0: ZH.y0,
  x1: ZH.x0 + (ZH.cols - 1) * ZH.pitchX + ZH.w,
  y1: ZH.y0 + (Math.ceil(ZH.slots / ZH.cols) - 1) * ZH.pitchY + ZH.h
};
// Tal, in dem der Punkt (Pixel) liegt, sonst -1
function zhSlotAt(px, py) {
  const tx = px / TILE;
  const ty = py / TILE;
  if (!(tx >= ZH_BOX.x0 && ty >= ZH_BOX.y0 && tx < ZH_BOX.x1 && ty < ZH_BOX.y1)) return -1;
  const c = Math.floor((tx - ZH.x0) / ZH.pitchX);
  const r = Math.floor((ty - ZH.y0) / ZH.pitchY);
  if (tx >= ZH.x0 + c * ZH.pitchX + ZH.w || ty >= ZH.y0 + r * ZH.pitchY + ZH.h) return -1;
  const s = r * ZH.cols + c;
  return s < ZH.slots ? s : -1;
}
function zhHash(str) {
  let h = 2166136261;
  for (const ch of String(str || '')) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const zhSlotOf = (name) => zhHash(name) % ZH.slots;
// Kachel auf der Wiese? Abgerundetes Rechteck mit sanft welligem Felsrand, im Süden eine Nische mit dem Tor
function zhInPlot(s, tx, ty) {
  const R = zhRect(s);
  const dx = tx + 0.5 - R.cx;
  const dy = ty + 0.5 - R.cy;
  if (Math.abs(dx) <= 2.5 && dy > ZH.hh - 2 && dy <= ZH.hh + 3.6) return true;
  const ax = Math.abs(dx) / ZH.hw;
  const ay = Math.abs(dy) / ZH.hh;
  if (ax > 1.12 || ay > 1.12) return false;
  const a = Math.atan2(dy / ZH.hh, dx / ZH.hw);
  return Math.pow(ax ** 4 + ay ** 4, 0.25) <= 1 + 0.05 * Math.sin(5 * a + s * 1.7) + 0.035 * Math.sin(9 * a + s * 0.9);
}
const zhTeich = (dx, dy) => ((dx - ZH.teich.x) / ZH.teich.rx) ** 2 + ((dy - ZH.teich.y) / ZH.teich.ry) ** 2;
const zhGarten = (dx, dy) => ((dx - ZH.garten.x) / ZH.garten.rx) ** 2 + ((dy - ZH.garten.y) / ZH.garten.ry) ** 2;
// Stellen (Pixel): Ankunft vor dem Tor, das Tor
function zhSpot(s, what) {
  const R = zhRect(s);
  const dy = what === 'portal' ? ZH.hh + 2.3 : ZH.hh - 3;
  return { x: R.cx * TILE, y: (R.cy + dy) * TILE };
}

function zhBuild(w) {
  const P = (x, y) => ({ x: x * TILE, y: y * TILE });
  const G = GROUND;
  const block = (x, y) => { w.obj[Math.floor(y) * MAP_W + Math.floor(x)] = OBJ.PILLAR; };
  for (let s = 0; s < ZH.slots; s++) {
    const R = zhRect(s);
    for (let y = R.y; y < R.y + R.h; y++) {
      for (let x = R.x; x < R.x + R.w; x++) {
        const i = y * MAP_W + x;
        w.zoneIdx[i] = ZH_ZI;
        w.deco[i] = DECO.NONE;
        if (!zhInPlot(s, x, y)) {
          w.obj[i] = OBJ.CAVEWALL;
          w.ground[i] = G.CAVE;
          continue;
        }
        w.obj[i] = OBJ.NONE;
        const dx = x + 0.5 - R.cx;
        const dy = y + 0.5 - R.cy;
        const h = tileHash(x, y);
        const t = zhTeich(dx, dy);
        let g = h % 5 === 0 ? G.MEADOW : G.GRASS;
        let d = h % 13 === 0 ? DECO.TUFT : h % 29 === 0 ? [DECO.FLOWER_WHITE, DECO.FLOWER_YELLOW, DECO.FLOWER_RED][h % 3] : DECO.NONE;
        if (t <= 1) {
          g = G.WATER;
          d = DECO.NONE;
        } else if (t <= 1.36) {
          g = G.SAND;
          d = h % 7 === 0 ? DECO.PEBBLE : h % 5 === 0 ? DECO.TUFT : DECO.NONE;
        } else if (ZH.beete && zhGemuese(dx, dy)) {
          // Gemüsegarten (seit 16.47): Erdwege zwischen den Hochbeeten
          g = G.PATH;
          d = DECO.NONE;
        } else if (zhGarten(dx, dy) <= 1) {
          // Blumengarten: dichte Blumen in den Farben des Gartens
          g = G.MEADOW;
          d = h % 3 === 0 ? [DECO.FLOWER_RED, DECO.FLOWER_YELLOW, DECO.FLOWER_WHITE][(h >> 3) % 3] : h % 7 === 0 ? DECO.TUFT : DECO.NONE;
        } else if (zhHof(dx, dy) <= 1) {
          // Trophäenhof (seit 16.46): Steinplatten
          g = G.FLAGSTONE;
          d = DECO.NONE;
        } else if (dy > ZH.hh - 2.5 || Math.abs(dy) > ZH.hh - 1 || Math.abs(dx) > ZH.hw - 1.5) {
          // am Felsrand Steine und Büsche statt Blumen
          d = h % 9 === 0 ? DECO.SHRUB : h % 11 === 0 ? DECO.PEBBLE : DECO.NONE;
        }
        // Weg vom Tor zur Haustür (zwei Kacheln breit)
        if (Math.abs(dx) <= 1 && dy >= -9.5) {
          g = G.PATH;
          d = h % 9 === 0 ? DECO.PEBBLE : DECO.NONE;
        }
        w.ground[i] = g;
        w.deco[i] = d;
      }
    }
    // Gassen zum Teich und zum Garten
    townLane(w.ground, w.obj, w.deco, R.cx, R.cy, [[0.6, 4], [2.6, 4.9], [4.4, 4.5], [5.6, 4.1]]);
    townLane(w.ground, w.obj, w.deco, R.cx, R.cy, [[-0.6, 1.6], [-2.8, 2.6], [-5, 2.2], [-6.6, 2.4], [-8.4, 1.8]]);
    townLane(w.ground, w.obj, w.deco, R.cx, R.cy, [[-0.6, 12.1], [-2.4, 12.0], [-4.4, 11.8]]);
    // Haus (begehbar, Stube 'heim')
    const H = ZH.haus;
    const hs = { x: R.cx + H.dx, y: R.cy + H.dy, w: H.w, h: H.h, roof: H.roof, look: H.look, enter: { door: H.door, room: 'heim' }, zuhause: s };
    placeHouse(hs, w.ground, w.obj, w.deco);
    w.houses.push(hs);
    // vor der Tür ein kleiner Platz
    for (let y = hs.y + hs.h; y < hs.y + hs.h + 2; y++) {
      for (let x = hs.x + H.door - 1; x <= hs.x + H.door + 2; x++) {
        const i = y * MAP_W + x;
        if (!w.obj[i]) {
          w.ground[i] = G.PATH;
          w.deco[i] = DECO.NONE;
        }
      }
    }
    // Bäume am Rand: Laubbäume und Kirschen, nur auf freier Wiese
    const BAEUME = [[-19, -10, 1], [-16, -13, 6], [-21, -4, 1], [-20, 9, 6], [-16, 13, 1], [-9, -14, 1], [9, -14, 6], [16, -12, 1],
      [19, -8, 1], [21, 10, 1], [17, 13, 6], [-6, 14, 6], [6, 14, 1], [-11, -11, 6]];
    for (const [dx, dy, kind] of BAEUME) {
      const tx = Math.floor(R.cx + dx);
      const ty = Math.floor(R.cy + dy);
      const i = ty * MAP_W + tx;
      if (!zhInPlot(s, tx, ty) || w.obj[i] || (w.ground[i] !== G.GRASS && w.ground[i] !== G.MEADOW)) continue;
      w.obj[i] = kind;
      w.deco[i] = DECO.NONE;
    }
    // Schmuck: Tor im Süden, Laternen am Weg, Bank am Teich, Brunnen, Holzstoß, Fass, Wäscheleine, Blumenkübel
    w.props.push({ type: 'portal', ...P(R.cx, R.cy + ZH.hh + 2.7) });
    for (const [dx, dy] of [[-2, -6.6], [2, -6.6], [-2, 3.2], [2, 9.6], [-2, 15.4], [6.6, 6.4]]) w.props.push({ type: 'lantern', ...P(R.cx + dx, R.cy + dy) });
    w.props.push({ type: 'bench', roof: 'holz', rot: Math.PI, ...P(R.cx + 12, R.cy + 7.9) });
    block(R.cx - 8, R.cy - 9);
    w.props.push({ type: 'well', ...P(R.cx - 7.5, R.cy - 8.5) });
    block(R.cx + 5.5, R.cy - 11.5);
    w.props.push({ type: 'woodpile', roof: '', rot: 0.1, ...P(R.cx + 5.6, R.cy - 11.2) });
    block(R.cx - 5.5, R.cy - 9.5);
    w.props.push({ type: 'barrel', fine: true, rot: 0.3, ...P(R.cx - 5.3, R.cy - 9.2) });
    w.props.push({ type: 'waesche', roof: '#9a2f2a', rot: 0.15, ...P(R.cx - 10.5, R.cy - 12.4) });
    for (const [dx, dy, kind] of [[-2.4, -8.6, 'blumen'], [2.4, -8.6, 'blumen'], [-13.5, -1.6, 'farn'], [-6.4, 5.9, 'blumen']]) {
      w.props.push({ type: 'planter', roof: kind, fine: true, ...P(R.cx + dx, R.cy + dy) });
    }
    // Teil 2 (seit 16.46): neun Sockel im Trophäenhof (die Statuen setzt zhShowUpdate), Holzfuß der Puppe im Haus
    for (const k of zhSockel(s)) {
      block(k.x / TILE, k.y / TILE);
      w.props.push({ type: 'zhsockel', rot: k.rot, x: k.x, y: k.y });
    }
    const pa = zhPuppeAt(s);
    block(pa.x / TILE, pa.y / TILE);
    w.props.push({ type: 'zhpuppe', x: pa.x, y: pa.y });
    // Teil 3 (seit 16.47): sechs Hochbeete im Gemüsegarten (die Pflanzen setzt zhShowUpdate)
    if (ZH.beete) {
      for (let i = 0; i < ZH.beete.n; i++) {
        const B = zhBeetAt(s, i);
        for (let k = 0; k < ZH.beete.breit; k++) block(B.tx + k, B.ty);
        w.props.push({ type: 'zhbeet', x: B.x, y: B.y });
      }
      // daneben eine Kochstelle wie in den Städten (kochen.js): Ernte gleich zu Hause kochen
      w.npcs.push({ id: 'kochstelle', name: 'Kochstelle', x: (R.cx + ZH.beete.herd.x) * TILE, y: (R.cy + ZH.beete.herd.y) * TILE, r: 14, silent: true });
    }
  }
}
const _zhGenerateWorld = generateWorld;
// eslint-disable-next-line no-global-assign
generateWorld = function () {
  const w = _zhGenerateWorld();
  try { zhBuild(w); } catch (err) { console.warn('Zuhause:', err); }
  return w;
};
// kleine und große Karte: das Tal als eigenes Gebiet (wie die Hallen der Arenen und die Gildenhallen, karte.js)
if (typeof mapAreaAt === 'function') {
  const _zhMapAreaAt = mapAreaAt;
  // eslint-disable-next-line no-global-assign
  mapAreaAt = function (tx, ty) {
    const s = zhSlotAt(tx * TILE, ty * TILE);
    if (s >= 0) {
      const R = zhRect(s);
      return { key: 'zh' + s, x: R.x, y: R.y, w: R.w, h: R.h, wm: null, dungeon: -1 };
    }
    return _zhMapAreaAt(tx, ty);
  };
}

// --- Hin und zurück ---------------------------------------------------------------------------------------------------
function zhState(p) {
  p = p || game.player;
  if (!p.zuhause || typeof p.zuhause !== 'object' || Array.isArray(p.zuhause)) p.zuhause = {};
  const Z = p.zuhause;
  const r = Z.ret;
  if (r && !(r && Number.isFinite(r.x) && Number.isFinite(r.y))) Z.ret = null;
  Z.n = Number.isInteger(Z.n) && Z.n >= 0 ? Math.min(Z.n, 1e9) : 0;
  // Teil 2: Trophäen (Monsterarten) und Rüstungsständer (Garderoben-Schlüssel je Platz)
  if (!Array.isArray(Z.tro)) Z.tro = [];
  else if (Z.tro.length > 40 || Z.tro.some((id) => typeof id !== 'string' || id.length > 40)) Z.tro = Z.tro.filter((id) => typeof id === 'string' && id.length <= 40).slice(0, 40);
  if (Z.st != null && !(typeof Z.st === 'object' && Z.st.k && typeof Z.st.k === 'object' && !Array.isArray(Z.st.k))) Z.st = null;
  // Teil 3: Beete (zhBeetPruefen)
  if (ZH.saatBy) zhBeetPruefen(Z);
  // Teil 4: Besuche gemacht (gast) und empfangen (wirt)
  Z.gast = Number.isInteger(Z.gast) && Z.gast >= 0 ? Math.min(Z.gast, 1e9) : 0;
  Z.wirt = Number.isInteger(Z.wirt) && Z.wirt >= 0 ? Math.min(Z.wirt, 1e9) : 0;
  return Z;
}
// Rückweg: dorthin, wo man losging, sonst in die Stadt der eigenen Seite
function zhReturnSpot(p) {
  const r = p && p.zuhause && p.zuhause.ret;
  if (r && Number.isFinite(r.x) && Number.isFinite(r.y) && zhSlotAt(r.x, r.y) < 0 && typeof canStand === 'function' && canStand(r.x, r.y, 11, false)) return { x: r.x, y: r.y };
  const f = typeof factionOf === 'function' ? factionOf(p) : 'licht';
  const home = typeof factionHomeMap === 'function' ? factionHomeMap(f, p ? p.level : 1) : 1;
  return typeof mapSpawnSpot === 'function' ? mapSpawnSpot(home) : { x: CENTER_X * TILE, y: (CENTER_Y + 1) * TILE };
}
// Wiederbeleben „in der Stadt“ aus dem Tal: zurück an den Rückweg
const _zhVillageSpawn = villageSpawn;
// eslint-disable-next-line no-global-assign
villageSpawn = function (p) {
  if (p && zhSlotAt(p.x, p.y) >= 0) return zhReturnSpot(p);
  return _zhVillageSpawn(p);
};
const zhDrin = (p) => !!p && zhSlotAt(p.x, p.y) >= 0;
// Warum es gerade nicht nach Hause geht (gast: zu Besuch bei jemandem, dann ohne Mindeststufe), sonst ''
function zhBlock(p, gast) {
  if (!p) return 'Einen Moment …';
  if (!gast && p.level < ZH.minLevel) return `Dein Zuhause wartet ab Stufe ${ZH.minLevel} auf dich.`;
  if (p.dead) return 'Erst wieder auf die Beine kommen.';
  if (game.pvpMatch) return 'Nicht während eines Kampfes in der Turnierarena.';
  if (game.arenaRun) return 'Nicht während eines Laufs in der Arena.';
  if (game.duel) return 'Nicht während eines Duells.';
  if (game.turmRun) return 'Nicht während eines Gangs durch den Turm.';
  if (game.rlRun) return 'Nicht während eines Risslaufs.';
  if (typeof MAPLOAD !== 'undefined' && MAPLOAD.on) return 'Einen Moment …';
  if (game.time - (p.lastCombat || -99) < 6) return 'Nicht mitten im Kampf.';
  return '';
}
function zhWarp(spot) {
  const p = game.player;
  if (typeof AN !== 'undefined' && AN.phase && typeof anEnde === 'function') anEnde('');
  p.dash = null;
  p.leap = null;
  p.x = spot.x;
  p.y = spot.y;
  if (typeof setTarget === 'function') setTarget(null);
  else game.target = null;
  game.allies.forEach((a) => { a.x = p.x; a.y = p.y; });
  ui.closePanels();
  if (typeof pcard !== 'undefined' && pcard.close) pcard.close();
  vfxPillar(p, ZH.gate, 1);
  if (!V3.on) flashScreen(ZH.gate, 0.2);
  if (typeof sfxFiles !== 'undefined') sfxFiles.play('portal', { vol: 0.6, rev: 0.3 });
  saveGame();
}
function zhMsg(t, kind) {
  if (typeof ui !== 'undefined' && ui.log) ui.log(t, kind || 'info');
}
function zhEnter() {
  const p = game.player;
  const why = zhBlock(p);
  if (why) {
    zhMsg(why, 'warn');
    return false;
  }
  const s = zhSlotOf(p.name);
  if (zhSlotAt(p.x, p.y) === s) return false;
  const Z = zhState(p);
  if (zhSlotAt(p.x, p.y) < 0) Z.ret = { x: Math.round(p.x), y: Math.round(p.y) };
  Z.n++;
  zhWarp(zhSpot(s, 'entry'));
  ui.banner('Zuhause', 'Dein eigenes Tal');
  zhMsg('Zuhause · Im Teich beißen eigene Fische, das Haus steht offen · Hinaus geht es durch das Tor im Süden');
  return true;
}
function zhLeave() {
  const p = game.player;
  if (!p || p.dead || zhSlotAt(p.x, p.y) < 0) return false;
  const at = zhReturnSpot(p);
  if (p.zuhause) p.zuhause.ret = null;
  zh.besuch = null;
  zhWarp(at);
  return true;
}

// --- Anzeige im Tal (oben links unter der Figur): Name und „Verlassen“ -------------------------------------------------
const zh = { el: null, key: '', portalT: 0, placeAt: 0, css: false, besuch: null, gaeste: new Map(), einl: new Map(), einlAt: 0 };
function zhCss() {
  if (zh.css) return;
  zh.css = true;
  const st = document.createElement('style');
  st.textContent =
    '#zhHud{position:fixed;z-index:5;min-width:180px;max-width:min(300px,70vw);padding:7px 10px 8px;border-radius:10px;' +
    'background:linear-gradient(180deg,rgba(40,52,30,.92),rgba(24,30,18,.92));border:1px solid rgba(214,200,140,.55);' +
    'box-shadow:0 4px 14px rgba(0,0,0,.45);color:#f4ecd0;font-size:13px;line-height:1.35;pointer-events:auto}' +
    '#zhHud .zh-t{font-weight:700;color:#ffe6a0;letter-spacing:.02em}#zhHud .zh-l{opacity:.9;font-size:12px;margin-top:1px}' +
    '#zhHud .zh-b{margin-top:6px;display:flex;gap:6px;flex-wrap:wrap}' +
    '#zhHud button,.zh-seite .zh-knopf{font:inherit;font-weight:700;color:#2a2010;background:linear-gradient(180deg,#ffe9a8,#e8c060);' +
    'border:1px solid #8a6a2a;border-radius:7px;padding:5px 12px;cursor:pointer}' +
    '#zhHud button:hover,.zh-seite .zh-knopf:hover{filter:brightness(1.08)}' +
    '.zh-seite .zh-karte{border:1px solid rgba(214,200,140,.35);border-radius:10px;padding:10px 12px;margin:4px 0 10px;' +
    'background:linear-gradient(180deg,rgba(70,90,50,.28),rgba(30,36,24,.18))}' +
    '.zh-seite h3{margin:0 0 4px}.zh-seite .zh-zeile{margin:4px 0}.zh-seite .zh-zeile span{opacity:.8}' +
    '.zh-seite .zh-knopf{margin:6px 0 2px;font-size:14px;padding:7px 16px}' +
    '.zh-seite .zh-zweit{background:linear-gradient(180deg,#e8e0cc,#bfb49a);border-color:#6a6250}' +
    '.zh-seite .zh-liste{list-style:none;margin:6px 0 0;padding:0;columns:2;column-gap:14px;font-size:13px}' +
    '.zh-seite .zh-liste li{margin:2px 0;break-inside:avoid}.zh-seite .zh-ja{color:#ffe6a0}.zh-seite .zh-nein{opacity:.6}' +
    '#zhHud .zh-g{color:#d8f0a8;font-size:12px;margin-top:2px}';
  document.head.appendChild(st);
}
function zhHudPlace(el) {
  const box = (id) => {
    const e = document.getElementById(id);
    if (!e || e.hidden || e.closest('[hidden]')) return null;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  };
  const touch = !!(typeof input !== 'undefined' && input.touchUi);
  const c = box('hudChar');
  let bottom = c ? c.bottom : 90;
  for (const id of ['buffList', 'partyFrame']) {
    const r = box(id);
    if (r && c && r.left < c.right) bottom = Math.max(bottom, r.bottom);
  }
  el.style.left = Math.round(Math.max(6, c ? c.left : 6)) + 'px';
  el.style.top = Math.round(bottom + (touch ? 4 : 8)) + 'px';
}
function zhHud() {
  const p = game.player;
  const s = p && game.running ? zhSlotAt(p.x, p.y) : -1;
  if (s < 0) {
    if (zh.el && !zh.el.hidden) zh.el.hidden = true;
    return;
  }
  zhCss();
  if (!zh.el) {
    zh.el = document.createElement('div');
    zh.el.id = 'zhHud';
    zh.el.hidden = true;
    zh.el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-zh]');
      if (!b) return;
      ev.stopPropagation();
      if (b.dataset.zh === 'raus') zhLeave();
      else if (b.dataset.zh === 'garten') zhGartenOeffnen();
      else if (ZH.beete && zhGartenKlick(b)) {
        zh.key = '';
        if (typeof ui !== 'undefined' && ui.charTab === 'zuhause' && !$('panelChar').hidden && ui.renderCharPanel) ui.renderCharPanel();
      }
    });
    document.body.appendChild(zh.el);
  }
  // Teil 4: zu Besuch bei einem Gruppenmitglied (dessen Trophäen, Puppe und Garten, nur zum Anschauen)
  const B = zhBesuchHier(p, s);
  const own = !B && zhSlotOf(p.name) === s;
  // Teil 3: am Beet säen oder ernten (Gäste sehen nur, wie weit es ist)
  const beet = ZH.beete && (own || (B && B.dat)) ? zhBeetNahe(p, s, B) : null;
  const near = beet ? beet.t : own || B ? zhNahe(p, s, B) : '';
  const wahl = own && beet && beet.act === 'saeen' ? ZH.saatBy[zhState(p).wahl] : null;
  const gaeste = own ? [...zh.gaeste.keys()] : [];
  const key = [s, own, B ? B.name : '', near, beet ? beet.act + beet.i : '', wahl ? wahl.id : '', gaeste.join(',')].join('|');
  if (key !== zh.key) {
    zh.key = key;
    const knopf = beet && beet.act === 'ernten' ? `<button type="button" data-zh="ernten" data-i="${beet.i}">Ernten</button>`
      : wahl ? `<button type="button" data-zh="saeen" data-i="${beet.i}">${zhEsc(wahl.name)} säen · ${wahl.kauf} Gold</button><button type="button" data-zh="garten">Saatgut</button>` : '';
    const titel = own ? 'Dein Zuhause' : B ? `Zu Besuch bei ${zhEsc(B.name)}` : 'Ein stilles Tal';
    const zeile = near ? zhEsc(near) : own ? 'Haus, Garten und Hausteich' : B ? 'Trophäen, Garten und Hausteich' : 'Hier wohnt jemand anderes';
    zh.el.innerHTML = `<div class="zh-t">${titel}</div><div class="zh-l">${zeile}</div>` +
      (gaeste.length ? `<div class="zh-l zh-g">Zu Besuch: ${gaeste.map(zhEsc).join(', ')}</div>` : '') +
      `<div class="zh-b">${knopf}<button type="button" data-zh="raus">Verlassen</button></div>`;
    zh.placeAt = 0;
  }
  if (zh.el.hidden) {
    zh.el.hidden = false;
    zh.placeAt = 0;
  }
  const now = performance.now();
  if (!zh.placeAt || now - zh.placeAt > 2000) {
    zh.placeAt = now;
    zhHudPlace(zh.el);
  }
}
// Viermal je Sekunde: Tor im Süden, Hinweis ab Stufe 10, Anzeige
function zhTick() {
  const p = game.player;
  if (!p || !game.running || (typeof WAECHTER !== 'undefined' && WAECHTER)) {
    if (zh.el && !zh.el.hidden) zh.el.hidden = true;
    return;
  }
  if (p.level >= ZH.minLevel && !(p.zuhause && p.zuhause.tipp)) {
    zhState(p).tipp = 1;
    zhMsg('Neu · Dein eigenes Zuhause · Charakterfenster → Zuhause');
  }
  if (ZH.beete) zhGartenTick();
  zhBesuchTick();
  const s = zhSlotAt(p.x, p.y);
  if (s >= 0 && !p.dead) {
    const t = zhSpot(s, 'portal');
    if (hyp(p.x - t.x, p.y - t.y) < 34) {
      zh.portalT += 0.25;
      if (zh.portalT >= 0.5) {
        zh.portalT = 0;
        zhLeave();
        return;
      }
    } else zh.portalT = 0;
  }
  zhShowUpdate();
  zhHud();
}
// Was steht in der Nähe? Ein Sockel (mit oder ohne Trophäe) oder die Puppe – für die Anzeige oben links
// (B: zu Besuch, dann aus dem Stand des Gastgebers)
function zhNahe(p, s, B) {
  const Q = zhQuelle(p, B);
  let best = '';
  let bd = 1.6 * TILE;
  zhSockel(s).forEach((k, i) => {
    const d = hyp(p.x - k.x, feetY(p) - k.y);
    if (d >= bd || i >= Q.tro.length) return;
    bd = d;
    if (Q.tro[i]) best = `Trophäe: ${MONSTER_TYPES[Q.tro[i]].name}`;
    else best = Q.warte ? `Leerer Sockel – wartet auf ${MONSTER_TYPES[Q.warte[i]].name}` : 'Leerer Sockel';
  });
  const pa = zhPuppeAt(s);
  if (hyp(p.x - pa.x, feetY(p) - pa.y) < Math.min(bd, 1.6 * TILE)) best = B ? `Rüstungsständer von ${B.name}` : 'Rüstungsständer – Aussehen im Reiter „Zuhause“';
  return best;
}
setInterval(() => { try { zhTick(); } catch (err) { /* nächster Takt */ } }, 250);

// --- Reiter „Zuhause“ im Charakterfenster ------------------------------------------------------------------------------
function zhEsc(t) {
  return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function zhSeiteHtml(p) {
  zhCss();
  const Z = zhState(p);
  const drin = zhDrin(p);
  const why = drin ? '' : zhBlock(p);
  let fische = '';
  if (typeof AN_FISCH_LISTE !== 'undefined' && p.angeln && p.angeln.arten) {
    const fs = AN_FISCH_LISTE.filter((f) => f.pool === 'teich');
    if (fs.length) fische = `<p class="zh-zeile"><span>Fische aus dem Hausteich</span> <b>${fs.filter((f) => p.angeln.arten[f.id]).length} / ${fs.length}</b></p>`;
  } else if (typeof AN_FISCH_LISTE !== 'undefined') {
    const n = AN_FISCH_LISTE.filter((f) => f.pool === 'teich').length;
    if (n) fische = `<p class="zh-zeile"><span>Fische aus dem Hausteich</span> <b>0 / ${n}</b></p>`;
  }
  return '<div class="zh-seite"><section class="zh-karte"><h3>Dein Zuhause</h3>' +
    '<p>Ein stilles Tal hinter den Bergen, nur für dich: ein Haus zum Hineingehen mit Kamin und Bett, ein Blumengarten und ' +
    'ein Teich, in dem Fische beißen, die es nirgends sonst gibt.</p>' +
    fische +
    `<p class="zh-zeile"><span>Heimkehren</span> <b>${Z.n}</b></p>` +
    (drin && zh.besuch ? `<p class="zh-zeile"><span>Gerade zu Besuch bei</span> <b>${zhEsc(zh.besuch.name)}</b></p>` : '') +
    (drin ? '<button type="button" class="zh-knopf" data-zh="raus">Zurück nach draußen</button>'
      : `<button type="button" class="zh-knopf" data-zh="heim"${why ? ' disabled' : ''}>Nach Hause</button>`) +
    (why && !drin ? `<p class="hint-text">${zhEsc(why)}</p>` : '') +
    '<p class="hint-text">Nach Hause kommst du von überall – nur nicht mitten im Kampf, in der Arena, im Turm, im Risslauf oder ' +
    'im Duell. Zurück geht es durch das Tor im Süden oder mit „Verlassen“, genau dorthin, wo du losgegangen bist.</p>' +
    '</section>' + zhBesuchHtml(p) + (ZH.beete ? zhGartenHtml(p) : '') + zhTroHtml(p) + zhStandHtml(p) + '</div>';
}
function zhTroHtml(p) {
  const bosse = zhBosse();
  if (!bosse.length) return '';
  const tro = zhTro(p);
  const n = bosse.filter((id) => tro.includes(id)).length;
  const li = bosse.map((id) => {
    const t = MONSTER_TYPES[id];
    const ok = tro.includes(id);
    return `<li class="${ok ? 'zh-ja' : 'zh-nein'}">${ok ? '✔' : '–'} ${zhEsc(t.name)} <small>(Stufe ${t.level})</small></li>`;
  }).join('');
  return '<section class="zh-karte"><h3>Trophäen</h3>' +
    '<p>Für jeden Endboss, den du besiegst, steht im Trophäenhof neben deinem Haus eine kleine Bronzestatue auf ihrem Sockel.</p>' +
    `<p class="zh-zeile"><span>Trophäen</span> <b>${n} / ${bosse.length}</b></p><ul class="zh-liste">${li}</ul></section>`;
}
function zhStandHtml(p) {
  if (!zhGdOk()) return '';
  const st = zhState(p).st;
  const wann = st && st.at ? new Date(st.at).toLocaleDateString('de-DE') : '';
  return '<section class="zh-karte"><h3>Rüstungsständer</h3>' +
    '<p>In deinem Haus steht eine Kleiderpuppe. Sie trägt das Aussehen, das du ihr anziehst – auch dann noch, wenn du selbst ' +
    'längst etwas anderes trägst. Übertragenes Aussehen aus der Garderobe zieht sie mit an.</p>' +
    `<p class="zh-zeile"><span>Puppe</span> <b>${st ? `trägt dein Aussehen vom ${zhEsc(wann)}` : 'ist leer'}</b></p>` +
    '<button type="button" class="zh-knopf" data-zh="anziehen">Aktuelles Aussehen anziehen</button>' +
    (st ? ' <button type="button" class="zh-knopf zh-zweit" data-zh="leeren">Puppe leeren</button>' : '') +
    '</section>';
}
function zhSeiteBind(root) {
  if (!root) return;
  root.querySelectorAll('[data-zh]').forEach((b) => b.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (b.dataset.zh === 'heim') zhEnter();
    else if (b.dataset.zh === 'raus') zhLeave();
    else if (b.dataset.zh === 'anziehen') zhStandAnziehen();
    else if (b.dataset.zh === 'leeren') zhStandLeeren();
    else if (b.dataset.zh === 'einladen') {
      // wer nicht zu Hause war, ist jetzt dort (das Fenster ist dabei zugegangen)
      zhEinladen();
      if (typeof ui !== 'undefined' && ui.renderCharPanel && !$('panelChar').hidden) ui.renderCharPanel();
      return;
    } else if (ZH.beete && zhGartenKlick(b)) {
      zh.key = '';
      if (typeof ui !== 'undefined' && ui.renderCharPanel) ui.renderCharPanel();
      return;
    }
    if ((b.dataset.zh === 'anziehen' || b.dataset.zh === 'leeren') && typeof ui !== 'undefined' && ui.renderCharPanel) ui.renderCharPanel();
  }));
}
if (typeof CHAR_TABS_EXTRA !== 'undefined') {
  CHAR_TABS_EXTRA.push({ id: 'zuhause', label: 'Zuhause', show: (p) => !!p && p.level >= ZH.minLevel, html: zhSeiteHtml, bind: zhSeiteBind });
}

// --- Ratgeber und Ladebild-Tipp ---------------------------------------------------------------------------------------
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'karten', q: 'Habe ich ein eigenes Zuhause?',
    a: () => `Ja, ab Stufe ${ZH.minLevel}: ein stilles Tal nur für dich, mit einem Haus zum Hineingehen, einem Blumengarten und dem ` +
      '<b>Hausteich</b>, in dem fünf Fischarten beißen, die es nirgends sonst gibt. Hin kommst du im Charakterfenster unter ' +
      '„Zuhause“ mit <b>Nach Hause</b> – von überall, nur nicht mitten im Kampf, in der Arena, im Turm, im Risslauf oder im Duell. ' +
      'Zurück geht es durch das Tor im Süden oder mit „Verlassen“, genau an die Stelle, an der du losgegangen bist. ' +
      'Im <b>Trophäenhof</b> steht für jeden besiegten Endboss eine Bronzestatue, im Haus trägt der <b>Rüstungsständer</b> ' +
      'das Aussehen, das du ihm im Reiter „Zuhause“ anziehst, und im <b>Gemüsegarten</b> wachsen Zutaten fürs Kochen. ' +
      'Bist du in einer Gruppe, lädst du die anderen dort mit <b>Gruppe einladen</b> zu dir ein.',
    k: 'zuhause haus heim tal eigenes garten teich hausteich nach hause wohnen trophäe trophäen statue rüstungsständer puppe gemüsegarten beete besuch einladen'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => `Ab Stufe ${ZH.minLevel} hast du ein eigenes Zuhause mit Haus, Garten und Hausteich – Charakterfenster → Zuhause.`, ZH.minLevel]);
  MAPLOAD_TIPPS.push(['', () => 'Jeder besiegte Endboss bekommt eine Bronzestatue im Trophäenhof deines Zuhauses.', 40]);
}

// === Teil 2 (seit 16.46): Trophäenhof und Rüstungsständer ===============================================================
// Trophäen: Für jeden besiegten Endboss der eigenen Seite (raidBossList, wie im Endboss-Auftrag) steht im Trophäenhof
// südwestlich des Hauses eine kleine Bronzestatue auf einem Steinsockel – neun Sockel im Bogen, leere Sockel warten auf
// ihren Boss. Gemerkt in p.zuhause.tro (Monsterarten); übernommen wird auch, was der Endboss-Auftrag schon kennt
// (p.quests.raidsDone). Die Statuen sind die echten Boss-Modelle: in 3D das Modell im Ruhestand mit Bronze-Material
// (zhStatue3, über V3.extra während v3SyncActors), in 2D das Bild des Bosses verkleinert und bronzen getönt
// (zhStatueSprite, über collectScene/drawWorldObject).
// Rüstungsständer: Im Haus steht eine Kleiderpuppe ohne Gesicht (look.puppe, figuren.js/drei-figuren.js). Im Reiter
// „Zuhause“ zieht man ihr das eigene aktuelle Aussehen an – als Garderoben-Schlüssel je Platz (garderobe.js), also mit
// übertragenem Aussehen, Farbe, Set und Prägung; sie behält es, auch wenn die Figur später anderes trägt. Die Puppe ist
// eine Spielerfigur ohne Bewegung (die Zeit steht für sie still).
// Spielstand: p.zuhause.tro = [Monsterart …], p.zuhause.st = { k: { Platz: Schlüssel }, at: Zeitpunkt } oder null.
// Sichtbar ist beides im eigenen Tal (Teil 4 bringt Besuch).
ZH.hof = { x: -10.5, y: 12, rx: 6.8, ry: 5.4, prx: 5.6, pry: 4.4, a0: 200, da: 17.5, blick: { x: -10.5, y: 19 } };
// Puppe im Haus (Kacheln ab der linken oberen Ecke des Hauses), Höhe der Sockel und des Holzfußes in 3D
ZH.puppe = { x: 5.4, y: 4.3 };
const ZH_SOCKEL3 = 0.62;
const ZH_FUSS3 = 0.06;
// Größe der Statuen: in 3D in einen Kasten (Breite/Tiefe, Höhe in Einheiten), in 2D so hoch (Pixel)
const ZH_STATUE = { w3: 1.35, h3: 1.3, h2: 31, top2: 18.5 };
const zhHof = (dx, dy) => ((dx - ZH.hof.x) / ZH.hof.rx) ** 2 + ((dy - ZH.hof.y) / ZH.hof.ry) ** 2;
// Lage der neun Sockel (Pixel) und Blickrichtung der Statuen (zu einem Punkt südlich des Hofs)
function zhSockel(s) {
  const R = zhRect(s);
  const H = ZH.hof;
  const out = [];
  for (let i = 0; i < 9; i++) {
    const a = ((H.a0 + i * H.da) * Math.PI) / 180;
    const tx = R.cx + H.x + H.prx * Math.cos(a);
    const ty = R.cy + H.y + H.pry * Math.sin(a);
    out.push({ x: tx * TILE, y: ty * TILE, rot: Math.atan2(R.cx + H.blick.x - tx, R.cy + H.blick.y - ty) });
  }
  return out;
}
function zhPuppeAt(s) {
  const R = zhRect(s);
  return { x: (R.cx + ZH.haus.dx + ZH.puppe.x) * TILE, y: (R.cy + ZH.haus.dy + ZH.puppe.y) * TILE };
}
const zhBosse = () => (typeof raidBossList === 'function' ? raidBossList().filter((id) => MONSTER_TYPES[id]).slice(0, 9) : []);
// Trophäen der Figur (bereinigt), dazu was der Endboss-Auftrag schon kennt
function zhTro(p) {
  const Z = zhState(p);
  const q = p.quests;
  if (q && Array.isArray(q.raidsDone)) for (const id of q.raidsDone) if (typeof id === 'string' && !Z.tro.includes(id) && MONSTER_TYPES[id] && MONSTER_TYPES[id].raidBoss) Z.tro.push(id);
  return Z.tro;
}
function zhTroAdd(id) {
  const p = game.player;
  if (!p || !MONSTER_TYPES[id]) return;
  const tro = zhTro(p);
  if (tro.includes(id)) return;
  tro.push(id);
  if (p.level >= ZH.minLevel) zhMsg(`Neue Trophäe · ${MONSTER_TYPES[id].name} steht jetzt als Bronzestatue in deinem Zuhause.`, 'level');
}
// Besiegte Endbosse merken (alles, was den Endboss-Auftrag zählt, zählt auch hier – auch ohne angenommenen Auftrag)
if (typeof questEvent === 'function') {
  const _zhQuestEvent = questEvent;
  // eslint-disable-next-line no-global-assign
  questEvent = function (kind, m) {
    try {
      if (kind === 'kill' && m && m.type && m.type.raidBoss && zhBosse().includes(m.typeId)) zhTroAdd(m.typeId);
    } catch (err) { /* Trophäe nicht gemerkt */ }
    return _zhQuestEvent.apply(this, arguments);
  };
}

// --- Rüstungsständer ---------------------------------------------------------------------------------------------------
const zhGdOk = () => typeof gdLies === 'function' && typeof gdSchluessel === 'function' && typeof gdTeil === 'function' && typeof GD_SLOTS !== 'undefined';
function zhStandAnziehen() {
  const p = game.player;
  if (!p || !zhGdOk()) return;
  const k = {};
  for (const sl of GD_SLOTS) {
    const it = p.equipment && p.equipment[sl];
    if (!it) continue;
    // zweite Waffe in der Schildhand: die Puppe trägt nur die Haupthand
    if (sl === 'schild' && typeof isOffhand === 'function' && isOffhand(it)) continue;
    const key = it.optik && gdLies(it.optik) ? it.optik : gdSchluessel(it);
    if (key && gdLies(key)) k[sl] = key;
  }
  zhState(p).st = { k, at: Date.now() };
  zh.showKey = '';
  zhMsg('Rüstungsständer · Die Puppe in deinem Haus trägt jetzt dein aktuelles Aussehen.', 'level');
  saveGame();
}
function zhStandLeeren() {
  const p = game.player;
  if (!p) return;
  zhState(p).st = null;
  zh.showKey = '';
  zhMsg('Rüstungsständer · Die Puppe ist wieder leer.');
  saveGame();
}
// Die Puppe als Spielerfigur ohne Gesicht (look.puppe): Klasse, Weg und Körper der Figur body (beim Besuch die des
// Gastgebers), Ausrüstung aus den Schlüsseln stk ({ Platz: Schlüssel } oder null)
function zhPuppeFig(body, stk, s) {
  const at = zhPuppeAt(s);
  const eq = {};
  if (stk && zhGdOk()) {
    for (const sl of GD_SLOTS) {
      const L = gdLies(stk[sl]);
      if (L && L.s === sl) eq[sl] = gdTeil(L);
    }
  }
  const look = Object.assign({}, body.look || {}, { hair: 5, bart: 0, mark: 0, helm: 1, puppe: 1 });
  return {
    remote: true, zhPuppe: true, peerId: 'zh-puppe', name: '', classId: body.classId, path: body.path, level: body.level, look, equipment: eq,
    buffs: [], x: at.x, y: at.y - 11 * 0.8, tx: at.x, ty: at.y, r: 11, facing: { x: 0, y: 1 }, moving: false, hp: 1, maxHp: 1, dead: false,
    swing: 0, swingDur: 0.3, swingKind: 'combo', combo: 0, spin: 0, riding: false, horseTier: 1, seq: 0, say: '', sayUntil: 0, guild: '', gs: 0, rk: 0
  };
}

// --- Was im eigenen Tal zu sehen ist (viermal je Sekunde neu geprüft, zhTick) -------------------------------------------
// zh.show = { s, items (2D-Statuen), fig (Puppe), ex3 (3D: Statuen und Puppe für V3.extra) } oder null
function zhShowUpdate() {
  const p = game.player;
  const s = p && game.running && !p.dead ? zhSlotAt(p.x, p.y) : -1;
  // Teil 4: zu Besuch zeigt das Tal, was der Gastgeber geschickt hat
  const B = s >= 0 ? zhBesuchHier(p, s) : null;
  if (s < 0 || (!B && zhSlotOf(p.name) !== s)) {
    zh.show = null;
    zh.showKey = '';
    return;
  }
  const Q = zhQuelle(p, B);
  // Teil 3: je Beet Saatgut und Stufe
  const now = Date.now();
  const beete = ZH.beete ? Q.beet.map((b) => (b ? b.c + ':' + zhBeetStand(b, now).stufe : '')) : [];
  const key = [s, B ? B.name : '', Q.tro.join(','), JSON.stringify(Q.st || null), Q.body.classId, Q.body.path, JSON.stringify(Q.body.look || {}), beete.join(',')].join('|');
  if (key === zh.showKey && zh.show) return;
  zh.showKey = key;
  const sock = zhSockel(s);
  const items = [];
  const ex3 = [];
  Q.tro.forEach((id, i) => {
    const k = sock[i];
    if (!id || !k) return;
    items.push({ worldObj: 'zhtro', typeId: id, x: k.x, y: k.y + 1 });
    ex3.push({ zhTro: id, x: k.x, y: k.y, rot: k.rot, r: 11 });
  });
  beete.forEach((pfl, i) => {
    if (!pfl) return;
    const B = zhBeetAt(s, i);
    // in 2D gleich nach dem Beet gezeichnet, aufrecht auf der Erde im Beet
    items.push({ worldObj: 'zhpfl', pfl, x: B.x, y: B.y + 1, y0: B.y - 2 });
    ex3.push({ zhPfl: pfl, x: B.x, y: B.y, r: 11 });
  });
  const fig = zhPuppeFig(Q.body, Q.st, s);
  ex3.push(fig);
  zh.show = { s, items, fig, ex3 };
}

// --- 3D: Statuen aus Bronze und die stillstehende Puppe ----------------------------------------------------------------
let ZH_BRONZE3 = null;
function zhBronze3() {
  if (ZH_BRONZE3) return ZH_BRONZE3;
  const m = toonMat({ skinning: true });
  // Farbe des Modells nur als Helligkeit: dunkle Teile dunkle Bronze, helle Teile blanke Bronze
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' +
      '\t{ float zl = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));\n' +
      '\t  diffuseColor.rgb = mix(vec3(0.30, 0.19, 0.09), vec3(0.98, 0.76, 0.44), clamp(0.18 + zl * 1.15, 0.0, 1.0)); }');
  };
  m.customProgramCacheKey = () => 'zhbronze';
  ZH_BRONZE3 = m;
  return m;
}
function zhStatue3(e) {
  const a = actorFor(entityKey(e), 'zhtro:' + e.zhTro, (b) => monsterBuild(b, e.zhTro), true);
  if (!a) return;
  const mat = zhBronze3();
  if (!a.zhB) {
    a.zhB = true;
    // Schein, Aura, Funken, Bodenschatten und angehängte Teile bleiben aus: eine Statue leuchtet nicht
    const keep = new Set([a.meshes.lit, a.meshes.face, a.meshes.outline, a.meshes.shadow].filter(Boolean));
    a.zhAus = [];
    a.group.traverse((o) => {
      if (o !== a.group && (o.isMesh || o.isPoints || o.isLine || o.isSprite) && !keep.has(o)) a.zhAus.push(o);
    });
    // Größe: das ganze Modell in den Kasten ZH_STATUE (Breite und Tiefe, Höhe)
    const geo = (a.meshes.lit || a.meshes.face || {}).geometry;
    let w = 1;
    let d = 1;
    let h = 1;
    let y0 = 0;
    if (geo) {
      if (!geo.boundingBox) geo.computeBoundingBox();
      const bb = geo.boundingBox;
      w = Math.max(0.05, bb.max.x - bb.min.x);
      d = Math.max(0.05, bb.max.z - bb.min.z);
      h = Math.max(0.05, bb.max.y - bb.min.y);
      y0 = bb.min.y;
    }
    a.zhS = Math.min(ZH_STATUE.h3 / h, ZH_STATUE.w3 / Math.max(w, d));
    a.zhY0 = y0;
  }
  // jedes Bild: ein Teil aus dem Vorrat (Pool) kann Material und Sichtbarkeit zurückgesetzt haben
  for (const k of ['lit', 'face']) if (a.meshes[k] && a.meshes[k].material !== mat) a.meshes[k].material = mat;
  for (const o of a.zhAus) o.visible = false;
  resetBones(a);
  a.group.visible = true;
  a.group.scale.setScalar(a.zhS);
  a.group.rotation.set(0, e.rot || 0, 0);
  // wie der Sockel (Schmuck steht in 3D eine Viertelkachel nördlich seines Ankers, drei-welt.js)
  a.group.position.set(e.x * U3, ZH_SOCKEL3 - a.zhY0 * a.zhS, e.y * U3 - 0.25);
}
if (typeof v3SyncActors === 'function' && typeof V3 !== 'undefined') {
  const _zhV3Sync = v3SyncActors;
  // eslint-disable-next-line no-global-assign
  v3SyncActors = function (dt) {
    const S = zh.show;
    if (!S || !S.ex3.length) return _zhV3Sync(dt);
    const prev = V3.extra;
    V3.extra = prev && prev.length ? prev.concat(S.ex3) : S.ex3;
    try {
      return _zhV3Sync(dt);
    } finally {
      V3.extra = prev;
    }
  };
}
if (typeof syncPlayer3 === 'function') {
  const _zhSyncPlayer3 = syncPlayer3;
  // eslint-disable-next-line no-global-assign
  syncPlayer3 = function (p, dt) {
    if (p && p.zhTro) return zhStatue3(p);
    if (p && p.zhPuppe) {
      // die Puppe atmet nicht: für sie steht die Zeit still
      const t0 = game.time;
      game.time = 0;
      try {
        _zhSyncPlayer3(p, dt);
      } finally {
        game.time = t0;
      }
      const a = p.__k3 && actors3.get(p.__k3);
      if (a) a.group.position.y += ZH_FUSS3;
      return;
    }
    return _zhSyncPlayer3(p, dt);
  };
}
if (typeof PROP3 !== 'undefined') {
  // Sockel: Fuß, Schaft, Deckplatte, Messingschild vorn
  PROP3.zhsockel = function (b, M) {
    const st = '#b4ab9a';
    b.add(wbox(1.0, 0.1, 1.0, 0.03), darker(st, 0.24), { parent: M, p: [0, 0.05, 0], shade: 0.3 });
    b.add(wbox(0.8, 0.42, 0.8, 0.04), st, { parent: M, p: [0, 0.31, 0], shade: 0.25 });
    b.add(wbox(0.94, 0.1, 0.94, 0.03), lighter(st, 0.1), { parent: M, p: [0, 0.57, 0] });
    b.add(wbox(0.36, 0.14, 0.03, 0.01), '#c9a35a', { parent: M, p: [0, 0.33, 0.41] });
  };
  // runder Holzfuß der Puppe
  PROP3.zhpuppe = function (b, M) {
    // eine Viertelkachel nach Süden: Schmuck steht in 3D um so viel nördlich seines Ankers, die Puppe genau auf dem Anker
    b.add(new THREE.CylinderGeometry(0.3, 0.33, ZH_FUSS3, 18), '#7a5434', { parent: M, p: [0, ZH_FUSS3 / 2, 0.25], shade: 0.25 });
  };
}
if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhsockel = [0.55, 0.55, 0.3];

// --- 2D: Sockel, bronzene Statuen, Puppe -------------------------------------------------------------------------------
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhsockel = (ctx) => {
    const st = '#b4ab9a';
    box(ctx, -14, -5, 28, 5, 1.5, darker(st, 0.25));
    box(ctx, -11.5, -15.5, 23, 11, 1, st);
    box(ctx, -11.5, -15.5, 3, 11, 1, lighter(st, 0.16));
    box(ctx, 8.5, -15.5, 3, 11, 1, darker(st, 0.14));
    box(ctx, -13.5, -19.5, 27, 4.5, 1.5, lighter(st, 0.1));
    box(ctx, -4.5, -12, 9, 4.5, 1, '#c9a35a');
    box(ctx, -3.2, -10.4, 6.4, 1, 0.3, '#8a6a2a');
  };
  PROP_BOUNDS.zhsockel = { x: -16, y: -23, w: 32, h: 25 };
}
// Bild eines Bosses als Bronzestatue: verkleinert, Farbe nur als Helligkeit, bronzen getönt (gemerkt je Art)
function zhStatueSprite(typeId) {
  const art = typeof MONSTER_ART !== 'undefined' && MONSTER_ART[typeId];
  if (!art) return null;
  const ms = monsterSprite(typeId, 0);
  const ah = art.h * (typeof mon2dScale === 'function' ? mon2dScale(typeId) : 1);
  const k = Math.min(0.85, ZH_STATUE.h2 / Math.max(1, ah));
  const mb = ms.bounds;
  const b = { x: Math.floor(mb.x * k) - 2, y: Math.floor(mb.y * k) - 2, w: Math.ceil(mb.w * k) + 4, h: Math.ceil(mb.h * k) + 4 };
  return getSprite('zhtro:' + typeId, b, (ctx) => {
    const dx = mb.x * k;
    const dy = mb.y * k;
    const dw = mb.w * k;
    const dh = mb.h * k;
    ctx.drawImage(ms.img, dx, dy, dw, dh);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = '#2e2a24';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.globalCompositeOperation = 'color';
    ctx.fillStyle = '#a2794a';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(ms.img, dx, dy, dw, dh);
    ctx.globalCompositeOperation = 'source-atop';
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, 'rgba(255,228,170,0.22)');
    g.addColorStop(1, 'rgba(70,40,12,0.16)');
    ctx.fillStyle = g;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.restore();
  });
}
if (typeof collectScene === 'function') {
  const _zhCollect = collectScene;
  // eslint-disable-next-line no-global-assign
  collectScene = function (view, x0, y0, x1, y1, inView) {
    const list = _zhCollect(view, x0, y0, x1, y1, inView);
    const S = zh.show;
    if (!S) return list;
    let add = false;
    for (const it of S.items) if (inView(it)) { list.push(it); add = true; }
    if (S.fig && inView(S.fig)) { list.push(S.fig); add = true; }
    if (add) list.sort((a, c) => sceneBaseY(a) - sceneBaseY(c));
    return list;
  };
}
if (typeof drawWorldObject === 'function') {
  const _zhDrawWorldObject = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (!o || o.worldObj !== 'zhtro') return _zhDrawWorldObject(ctx, o);
    const sp = zhStatueSprite(o.typeId);
    if (!sp) return;
    const y = o.y - 1 - ZH_STATUE.top2;
    ctx.drawImage(sp.img, o.x + sp.bounds.x, y + sp.bounds.y, sp.bounds.w, sp.bounds.h);
  };
}
// die Puppe hat kein Namensschild und keinen Lebensbalken
if (typeof drawLabel === 'function') {
  const _zhDrawLabel = drawLabel;
  // eslint-disable-next-line no-global-assign
  drawLabel = function (ctx, e) {
    if (e && e.zhPuppe) return;
    return _zhDrawLabel(ctx, e);
  };
}
if (typeof drawPlayer === 'function') {
  const _zhDrawPlayer = drawPlayer;
  // eslint-disable-next-line no-global-assign
  drawPlayer = function (ctx, p) {
    if (!p || !p.zhPuppe) return _zhDrawPlayer(ctx, p);
    // runder Holzfuß, darauf die Puppe – ohne Atmen (die Zeit steht für sie still)
    const fy = feetY(p);
    oval(ctx, p.x, fy, 11, 4.2, '#5a3e26');
    oval(ctx, p.x, fy - 1.2, 10, 3.4, '#8a6440');
    const t0 = game.time;
    ctx.save();
    ctx.translate(0, -2.5);
    game.time = 0;
    try {
      _zhDrawPlayer(ctx, p);
    } finally {
      game.time = t0;
      ctx.restore();
    }
  };
}
// === Teil 3 (seit 16.47): Gemüsegarten mit sechs Hochbeeten =============================================================
// Westlich des Weges liegt statt eines Teils des Blumengartens jetzt ein Gemüsegarten: sechs Hochbeete (zwei Spalten, drei
// Reihen, je drei Kacheln breit) auf Erdwegen. Im Reiter „Zuhause“ wählt man Saatgut und sät es für Gold in freie Beete;
// es wächst in echter Zeit, auch wenn man nicht spielt (Zeitpunkt der Saat), und zeigt vier Stufen (Saat, Keimling, halb
// gewachsen, reif). Reifes erntet man im Reiter oder direkt am Beet (Anzeige oben links). Die Ernte liegt als Zutat im
// Vorrat (Angeln & Kochen): Kräuterbund wie bei der Fischerin, dazu Möhren, Zwiebeln, Kartoffeln, Sonnenbeeren und
// Kürbisse für vier neue Gartenrezepte. Gekocht wird an der Kochstelle neben dem Garten (oder wie bisher an jeder anderen
// Kochstelle und am Lagerfeuer). Saatgut kostet etwas mehr, als die Ernte beim Händler bringt – der Garten ist für die
// Küche da, nicht zum Gold verdienen.
// Spielstand: p.zuhause.beet = [{ c: Saatgut, t: Zeitpunkt der Saat (ms), m: Reife gemeldet } | null] × 6,
// p.zuhause.wahl = zuletzt gewähltes Saatgut, p.zuhause.ernten = Zahl der Ernten.
ZH.beete = { n: 6, spalten: [-17, -12], reihen: [0, 2, 4], breit: 3, flaeche: { x0: -18, x1: -8, y0: -1, y1: 6 }, herd: { x: -6.2, y: -0.3 } };
// Saatgut: ernte = Zutat (FANG), n = Menge je Ernte, min = Wachstum in Minuten, kauf = Preis in Gold
ZH.saat = [
  { id: 'kraeuter', name: 'Kräuter', ernte: 'kraeuter', n: 3, min: 30, kauf: 60 },
  { id: 'moehren', name: 'Möhren', ernte: 'moehre', n: 3, min: 60, kauf: 30 },
  { id: 'zwiebeln', name: 'Zwiebeln', ernte: 'zwiebel', n: 3, min: 90, kauf: 30 },
  { id: 'kartoffeln', name: 'Kartoffeln', ernte: 'kartoffel', n: 4, min: 120, kauf: 40 },
  { id: 'beeren', name: 'Sonnenbeeren', ernte: 'sonnenbeere', n: 4, min: 240, kauf: 150 },
  { id: 'kuerbis', name: 'Kürbisse', ernte: 'kuerbis', n: 3, min: 360, kauf: 110 }
];
ZH.saatBy = {};
for (const c of ZH.saat) ZH.saatBy[c.id] = c;
// neue Zutaten (Vorrat, angeln.js) und vier Gartenrezepte (kochen.js)
if (typeof FANG !== 'undefined') {
  const her = 'Aus dem eigenen Garten (Zuhause → Gemüsegarten).';
  Object.assign(FANG, {
    moehre: { id: 'moehre', art: 'zutat', name: 'Möhre', form: 'moehre', r: 0, preis: 8, text: 'Knackig und süß. ' + her },
    zwiebel: { id: 'zwiebel', art: 'zutat', name: 'Zwiebel', form: 'zwiebel', r: 0, preis: 8, text: 'Treibt einem die Tränen in die Augen. ' + her },
    kartoffel: { id: 'kartoffel', art: 'zutat', name: 'Kartoffel', form: 'kartoffel', r: 0, preis: 8, text: 'Mehlig kochend. ' + her },
    sonnenbeere: { id: 'sonnenbeere', art: 'zutat', name: 'Sonnenbeeren', form: 'beere', r: 2, preis: 30, text: 'Süß und warm wie ein Sommertag. ' + her },
    kuerbis: { id: 'kuerbis', art: 'zutat', name: 'Kürbis', form: 'kuerbis', r: 1, preis: 30, text: 'Schwer, rund und leuchtend orange. ' + her }
  });
}
if (typeof KOCH_REZEPTE !== 'undefined' && typeof KOCH_BY_ID !== 'undefined' && typeof FANG !== 'undefined') {
  for (const R of [
    { id: 'gemuesesuppe', name: 'Gemüsesuppe', stufe: 12, garten: 1, zut: [['zutat', 'moehre', 1], ['zutat', 'zwiebel', 1], ['zutat', 'kraeuter', 1]], w: { regen: 0.003, hp: 0.02 }, form: 'schale', c: ['#e8a040', '#6ab04a'] },
    { id: 'ofenfisch', name: 'Ofenfisch mit Kartoffeln', stufe: 32, garten: 1, zut: [['fisch', 'alle', 1], ['zutat', 'kartoffel', 2], ['zutat', 'butter', 1]], w: { hp: 0.03, xp: 0.03 }, form: 'teller', c: ['#d8a060', '#f0d890'] },
    { id: 'kuerbiseintopf', name: 'Kürbiseintopf', stufe: 50, garten: 1, zut: [['zutat', 'kuerbis', 1], ['zutat', 'zwiebel', 1], ['zutat', 'wildfleisch', 1]], w: { hp: 0.04, def: 0.03 }, form: 'topf', c: ['#e87a2a', '#f0c050'] },
    { id: 'sonnenkuchen', name: 'Sonnenbeerenkuchen', stufe: 70, garten: 1, zut: [['zutat', 'sonnenbeere', 2], ['zutat', 'butter', 1], ['zutat', 'fladenbrot', 1]], w: { xp: 0.05, regen: 0.003 }, form: 'kuchen', c: ['#f0d8a0', '#ffb52a'] }
  ]) {
    if (KOCH_BY_ID[R.id]) continue;
    KOCH_REZEPTE.push(R);
    KOCH_BY_ID[R.id] = R;
    // Verkaufswert unter den Kosten von Saat und Zutaten: Gartengerichte sind zum Essen da, nicht zum Verkaufen (der Garten
    // wächst auch ohne Spielen – sonst wäre er eine Goldquelle)
    FANG[R.id] = { id: R.id, art: 'mahl', name: R.name, form: R.form, c: R.c, r: R.stufe < 15 ? 1 : R.stufe < 40 ? 2 : R.stufe < 70 ? 3 : 4, preis: Math.round(15 + R.stufe * 1.5) };
  }
  // in der Küche nach Kochstufe (die Rezepte der Lager, ruf.js, rücken damit an ihre Stelle bei 60)
  KOCH_REZEPTE.sort((a, b) => a.stufe - b.stufe);
  // „Feinschmecker“ (kochen.js) zählt weiter nur die neun Grundrezepte
  const E = typeof ERFOLG_BY_ID !== 'undefined' ? ERFOLG_BY_ID.kochrezepte : null;
  if (E) E.val = (p) => (p.koch && p.koch.rez ? KOCH_REZEPTE.filter((R) => !R.ruf && !R.garten && p.koch.rez[R.id]).length : 0);
}
if (typeof anErfolgeEintragen === 'function') {
  anErfolgeEintragen([
    { id: 'zhgarten1', kat: 'Angeln & Kochen', name: 'Erste Ernte', text: 'Ernte ein Beet in deinem Gemüsegarten', need: 1, val: (p) => (p.zuhause && Number.isFinite(p.zuhause.ernten) ? p.zuhause.ernten : 0), pts: 5 },
    { id: 'zhgarten2', kat: 'Angeln & Kochen', name: 'Grüner Daumen', text: 'Ernte {n} Beete in deinem Gemüsegarten', need: 100, val: (p) => (p.zuhause && Number.isFinite(p.zuhause.ernten) ? p.zuhause.ernten : 0), pts: 15, titel: 'Grüner Daumen' },
    { id: 'zhkueche', kat: 'Angeln & Kochen', name: 'Aus eigenem Anbau', text: 'Koche jedes der vier Gartenrezepte einmal', need: 4, val: (p) => (p.koch && p.koch.rez && typeof KOCH_REZEPTE !== 'undefined' ? KOCH_REZEPTE.filter((R) => R.garten && p.koch.rez[R.id]).length : 0), pts: 10 }
  ]);
}

// --- Beete, Zustand, Säen und Ernten ----------------------------------------------------------------------------------
// Lage eines Beets: linke obere Kachel (tx, ty) und Mitte in Pixeln
function zhBeetAt(s, i) {
  const R = zhRect(s);
  const B = ZH.beete;
  const tx = R.cx + B.spalten[i % 2];
  const ty = R.cy + B.reihen[Math.floor(i / 2)];
  return { tx, ty, x: (tx + B.breit / 2) * TILE, y: (ty + 0.5) * TILE };
}
// Gemüsegarten (Erdwege um die Beete), dx/dy wie in zhBuild (Kachelmitte ab der Mitte des Tals)
function zhGemuese(dx, dy) {
  const F = ZH.beete.flaeche;
  return dx > F.x0 && dx < F.x1 && dy > F.y0 && dy < F.y1;
}
// Spielstand der Beete prüfen (aus zhState)
function zhBeetPruefen(Z) {
  const n = ZH.beete.n;
  const alt = Array.isArray(Z.beet) ? Z.beet : [];
  if (!Array.isArray(Z.beet) || Z.beet.length !== n) Z.beet = Array.from({ length: n }, (_, i) => alt[i] || null);
  const now = Date.now();
  for (let i = 0; i < n; i++) {
    const b = Z.beet[i];
    if (!b) { Z.beet[i] = null; continue; }
    if (typeof b !== 'object' || !ZH.saatBy[b.c] || !Number.isFinite(b.t)) { Z.beet[i] = null; continue; }
    // Uhr zurückgestellt: die Saat beginnt jetzt (sonst wüchse sie nie)
    if (b.t > now + 60000) b.t = now;
  }
  if (!ZH.saatBy[Z.wahl]) Z.wahl = 'moehren';
  Z.ernten = Number.isInteger(Z.ernten) && Z.ernten >= 0 ? Math.min(Z.ernten, 1e9) : 0;
}
// Stand eines Beets: Anteil gewachsen, Stufe 0–3 (Saat, Keimling, halb, reif), Restzeit in ms
function zhBeetStand(b, now = Date.now()) {
  const c = ZH.saatBy[b.c];
  const dauer = c.min * 60000;
  const t = Math.max(0, Math.min(dauer, now - b.t));
  const k = t / dauer;
  return { c, k, reif: k >= 1, stufe: k >= 1 ? 3 : k >= 0.55 ? 2 : k >= 0.2 ? 1 : 0, rest: dauer - t };
}
function zhDauerText(ms) {
  const m = Math.ceil(ms / 60000);
  if (m < 1) return 'unter 1 Min.';
  if (m < 60) return `${m} Min.`;
  const h = Math.floor(m / 60);
  return `${h} Std.` + (m % 60 ? ` ${m % 60} Min.` : '');
}
function zhSaeen(i, cid) {
  const p = game.player;
  if (!p) return '';
  const Z = zhState(p);
  const c = ZH.saatBy[cid];
  if (!c || !(i >= 0 && i < ZH.beete.n)) return '';
  if (Z.beet[i]) return `In Beet ${i + 1} wächst schon etwas.`;
  if (!(p.gold >= c.kauf)) return 'Dafür reicht dein Gold nicht.';
  p.gold -= c.kauf;
  Z.beet[i] = { c: c.id, t: Date.now() };
  Z.wahl = c.id;
  zh.showKey = '';
  zh.key = '';
  if (typeof anTon === 'function') anTon('gold', { vol: 0.3 }, 'coin');
  if (typeof saveGame === 'function') saveGame();
  return `Gesät · ${c.name} in Beet ${i + 1} – reif in ${zhDauerText(c.min * 60000)}`;
}
function zhErnten(i) {
  const p = game.player;
  if (!p) return '';
  const Z = zhState(p);
  const b = Z.beet[i];
  if (!b) return '';
  const S = zhBeetStand(b);
  if (!S.reif) return '';
  // ab und zu eine gute Ernte: eins mehr
  const gut = Math.random() < 0.2;
  const n = S.c.n + (gut ? 1 : 0);
  if (typeof fangAdd === 'function') fangAdd(p, S.c.ernte, n);
  Z.beet[i] = null;
  Z.ernten++;
  zh.showKey = '';
  zh.key = '';
  if (typeof anTon === 'function') anTon('beute', { vol: 0.35 }, 'item');
  if (typeof saveGame === 'function') saveGame();
  const d = typeof fangDef === 'function' ? fangDef(S.c.ernte) : null;
  return `Geerntet · ${n} × ${d ? d.name : S.c.name}${gut ? ' – eine gute Ernte!' : ''}`;
}
// Alles Reife ernten bzw. alle freien Beete mit dem gewählten Saatgut besäen; gibt die Meldungen zurück
function zhAllesErnten() {
  const Z = zhState(game.player);
  const out = [];
  for (let i = 0; i < ZH.beete.n; i++) if (Z.beet[i] && zhBeetStand(Z.beet[i]).reif) out.push(zhErnten(i));
  return out.filter(Boolean);
}
function zhAllesSaeen(cid) {
  const Z = zhState(game.player);
  let n = 0;
  let last = '';
  for (let i = 0; i < ZH.beete.n; i++) {
    if (Z.beet[i]) continue;
    last = zhSaeen(i, cid);
    if (!Z.beet[i]) break;
    n++;
  }
  const c = ZH.saatBy[cid];
  return n > 1 ? `Gesät · ${c.name} in ${n} Beeten – reif in ${zhDauerText(c.min * 60000)}` : last;
}
// Am Beet: welches ist nah, und was ist zu tun (für die Anzeige oben links)
function zhBeetNahe(p, s, B) {
  const beet = B ? (B.dat ? B.dat.beet : []) : zhState(p).beet;
  const fy = feetY(p);
  let best = -1;
  let bd = 1e9;
  for (let i = 0; i < ZH.beete.n; i++) {
    const B = zhBeetAt(s, i);
    const dx = Math.max(0, Math.abs(p.x - B.x) - (ZH.beete.breit / 2) * TILE);
    const dy = Math.max(0, Math.abs(fy - B.y) - 0.5 * TILE);
    const d = hyp(dx, dy);
    if (d < bd) { bd = d; best = i; }
  }
  if (best < 0 || bd > 0.9 * TILE) return null;
  const b = beet[best];
  if (!b) return { i: best, t: `Beet ${best + 1} ist frei`, act: B ? '' : 'saeen' };
  const S = zhBeetStand(b);
  if (S.reif) return { i: best, t: `Beet ${best + 1}: ${S.c.name} sind reif`, act: B ? '' : 'ernten' };
  return { i: best, t: `Beet ${best + 1}: ${S.c.name} – reif in ${zhDauerText(S.rest)}`, act: '' };
}
// Reiter „Zuhause“ öffnen und zum Garten blättern
function zhGartenOeffnen() {
  if (typeof ui === 'undefined') return;
  ui.charTab = 'zuhause';
  const pc = document.getElementById('panelChar');
  if (pc && pc.hidden && typeof ui.toggle === 'function') ui.toggle('panelChar');
  else if (ui.renderCharPanel) ui.renderCharPanel();
  // so weit blättern, dass die Karte unter der (mitlaufenden) Reiterleiste beginnt
  const body = document.getElementById('charBody');
  const el = body && body.querySelector('.zh-garten');
  if (!el) return;
  const nav = body.querySelector('.char-tabs');
  const off = nav && getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight : 0;
  body.scrollTop = Math.max(0, el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - off - 6);
}
// Im eigenen Tal steht eine Kochstelle: dort statt eines Lagerfeuers (das es nur auf den Karten der Welt gibt)
if (typeof kochFeuer === 'function') {
  const _zhKochFeuer = kochFeuer;
  // eslint-disable-next-line no-global-assign
  kochFeuer = function () {
    const p = game.player;
    if (p && zhDrin(p) && !(typeof mapOfTile === 'function' && mapOfTile(Math.floor(p.x / TILE), Math.floor(p.y / TILE)))) {
      if (typeof addText === 'function') addText(p.x, feetY(p) - 70, `${zh.besuch ? 'Hier' : 'Zu Hause'} kochst du an der Kochstelle neben dem Garten.`, 'info');
      return false;
    }
    return _zhKochFeuer.apply(this, arguments);
  };
}
// Jede Sekunde (aus zhTick): reif gewordene Beete melden, offene Restzeiten im Reiter weiterzählen
const ZH_GARTEN = { at: 0 };
function zhGartenTick() {
  const p = game.player;
  const now = Date.now();
  if (!p || !game.running || now - ZH_GARTEN.at < 1000) return;
  ZH_GARTEN.at = now;
  if (p.level < ZH.minLevel || (typeof MAPLOAD !== 'undefined' && MAPLOAD.on)) return;
  const Z = zhState(p);
  const neu = [];
  for (let i = 0; i < ZH.beete.n; i++) {
    const b = Z.beet[i];
    if (b && !b.m && zhBeetStand(b, now).reif) {
      b.m = 1;
      neu.push(i);
    }
  }
  if (neu.length === 1) zhMsg(`Dein Garten · ${ZH.saatBy[Z.beet[neu[0]].c].name} in Beet ${neu[0] + 1} sind reif.`, 'level');
  else if (neu.length > 1) zhMsg(`Dein Garten · ${neu.length} Beete sind reif.`, 'level');
  // offener Reiter: Restzeiten und Balken weiterzählen, bei neuer Reife neu zeichnen
  const seite = document.querySelector('#panelChar .zh-garten');
  if (!seite || seite.closest('[hidden]')) return;
  let neuZeichnen = neu.length > 0;
  seite.querySelectorAll('[data-zh-rest]').forEach((el) => {
    const b = Z.beet[Number(el.dataset.zhRest)];
    if (!b) { neuZeichnen = true; return; }
    const S = zhBeetStand(b, now);
    if (S.reif) { neuZeichnen = true; return; }
    el.textContent = zhDauerText(S.rest);
    const bar = el.parentNode && el.parentNode.querySelector('.zh-bar > i');
    if (bar) bar.style.width = (S.k * 100).toFixed(1) + '%';
  });
  if (neuZeichnen && typeof ui !== 'undefined' && ui.charTab === 'zuhause' && ui.renderCharPanel) ui.renderCharPanel();
}
// Karte „Gemüsegarten“ im Reiter
function zhGartenHtml(p) {
  zhGartenCss();
  const Z = zhState(p);
  const now = Date.now();
  const C = ZH.saatBy[Z.wahl];
  const icon = (id) => (typeof fangIconUrl === 'function' ? `<img src="${fangIconUrl(id)}" alt="">` : '');
  const chips = ZH.saat.map((c) => `<button type="button" class="zh-saat${c.id === C.id ? ' an' : ''}" data-zh="wahl" data-c="${c.id}">${icon(c.ernte)}` +
    `<span><b>${zhEsc(c.name)}</b><small>${zhDauerText(c.min * 60000)} · ${c.kauf} Gold</small></span></button>`).join('');
  let frei = 0;
  let reif = 0;
  const rows = Z.beet.map((b, i) => {
    if (!b) {
      frei++;
      return `<li class="zh-beet"><b>Beet ${i + 1}</b><span class="zh-leer">frei</span>` +
        `<button type="button" class="zh-mini" data-zh="saeen" data-i="${i}" ${p.gold >= C.kauf ? '' : 'disabled'}>${zhEsc(C.name)} säen</button></li>`;
    }
    const S = zhBeetStand(b, now);
    if (S.reif) {
      reif++;
      return `<li class="zh-beet zh-reif"><b>Beet ${i + 1}</b>${icon(S.c.ernte)}<span>${zhEsc(S.c.name)} – reif</span>` +
        `<button type="button" class="zh-mini" data-zh="ernten" data-i="${i}">Ernten</button></li>`;
    }
    return `<li class="zh-beet"><b>Beet ${i + 1}</b>${icon(S.c.ernte)}<span>${zhEsc(S.c.name)}</span>` +
      `<i class="zh-bar"><i style="width:${(S.k * 100).toFixed(1)}%"></i></i><small data-zh-rest="${i}">${zhDauerText(S.rest)}</small></li>`;
  }).join('');
  const kosten = Math.min(frei, Math.floor(p.gold / C.kauf));
  return '<section class="zh-karte zh-garten"><h3>Gemüsegarten</h3>' +
    '<p>Sechs Hochbeete neben dem Haus. Was du säst, wächst in echter Zeit weiter – auch wenn du gerade nicht spielst. ' +
    'Reifes erntest du hier oder direkt am Beet; die Ernte liegt im Vorrat (Angeln &amp; Kochen).</p>' +
    `<div class="zh-saaten">${chips}</div><ul class="zh-beete">${rows}</ul>` +
    (reif ? '<button type="button" class="zh-knopf" data-zh="alleernten">Alles ernten</button> ' : '') +
    (frei ? `<button type="button" class="zh-knopf zh-zweit" data-zh="allesaeen" ${kosten ? '' : 'disabled'}>${frei > 1 ? `Alle freien Beete: ${zhEsc(C.name)}` : `${zhEsc(C.name)} säen`} (${(kosten || 1) * C.kauf} Gold)</button>` : '') +
    '<p class="hint-text">Gekocht wird an der Kochstelle neben dem Garten – oder an jeder anderen Kochstelle und an deinem Lagerfeuer. ' +
    'Nur mit Gemüse aus dem Garten: Gemüsesuppe, Ofenfisch mit Kartoffeln, Kürbiseintopf und Sonnenbeerenkuchen.</p>' +
    `<p class="zh-gmsg">${zh.gmsg && Date.now() - zh.gmsg.at < 8000 ? zhEsc(zh.gmsg.t) : ''}</p></section>`;
}
function zhGartenKlick(b) {
  const z = b.dataset.zh;
  const p = game.player;
  if (!p) return false;
  let m = '';
  if (z === 'wahl') {
    const Z = zhState(p);
    if (ZH.saatBy[b.dataset.c]) Z.wahl = b.dataset.c;
  } else if (z === 'saeen') m = zhSaeen(Number(b.dataset.i), zhState(p).wahl);
  else if (z === 'ernten') m = zhErnten(Number(b.dataset.i));
  else if (z === 'alleernten') m = zhAllesErnten().join(' · ');
  else if (z === 'allesaeen') m = zhAllesSaeen(zhState(p).wahl);
  else return false;
  zh.gmsg = m ? { t: m, at: Date.now() } : null;
  if (m) zhMsg(m, /^(Gesät|Geerntet)/.test(m) ? 'level' : 'warn');
  return true;
}

// --- Bilder: Zutaten (Vorrat) ------------------------------------------------------------------------------------------
if (typeof FANG_KUNST !== 'undefined' && typeof anOval === 'function' && typeof anPoly === 'function') {
  const U = typeof AN_UMRISS !== 'undefined' ? AN_UMRISS : '#2a1a10';
  FANG_KUNST.moehre = (g) => {
    for (const [x, y, a] of [[25, 38, -0.45], [39, 36, -0.15]]) {
      g.save(); g.translate(x, y); g.rotate(a);
      for (const k of [-0.55, 0, 0.55]) { g.save(); g.translate(0, -13); g.rotate(k); anOval(g, 0, -7, 2.4, 8, '#5aa83a', 'rgba(20,50,10,0.6)', 0.8); g.restore(); }
      g.beginPath(); g.moveTo(-5.5, -13); g.quadraticCurveTo(-4.5, 4, 0, 17); g.quadraticCurveTo(4.5, 4, 5.5, -13); g.closePath();
      g.fillStyle = '#f0832a'; g.fill(); g.strokeStyle = U; g.lineWidth = 1.2; g.stroke();
      g.strokeStyle = 'rgba(150,60,10,0.55)'; g.lineWidth = 0.9;
      for (const yy of [-6, 0, 6]) { g.beginPath(); g.moveTo(-3, yy); g.lineTo(1, yy + 1); g.stroke(); }
      g.restore();
    }
  };
  FANG_KUNST.zwiebel = (g) => {
    for (const [x, y, s] of [[23, 41, 0.8], [38, 38, 1]]) {
      g.save(); g.translate(x, y); g.scale(s, s);
      g.beginPath(); g.moveTo(0, -17); g.quadraticCurveTo(13, -6, 11, 4); g.quadraticCurveTo(8, 13, 0, 13); g.quadraticCurveTo(-8, 13, -11, 4); g.quadraticCurveTo(-13, -6, 0, -17); g.closePath();
      g.fillStyle = '#d8a04a'; g.fill(); g.strokeStyle = U; g.lineWidth = 1.3; g.stroke();
      g.strokeStyle = 'rgba(120,70,20,0.5)'; g.lineWidth = 0.9;
      for (const k of [-5, 0, 5]) { g.beginPath(); g.moveTo(k * 0.3, -14); g.quadraticCurveTo(k * 1.6, 0, k * 0.8, 12); g.stroke(); }
      anPoly(g, [[-2, -16], [2, -16], [1.2, -24], [-1.2, -24]], '#7ab04a', U, 0.8);
      g.restore();
    }
  };
  FANG_KUNST.kartoffel = (g) => {
    anOval(g, 25, 38, 13, 10, '#c8a060', U, 1.3);
    anOval(g, 40, 31, 12, 9, '#d4ae6c', U, 1.3);
    anOval(g, 22, 35, 5, 3, 'rgba(255,240,200,0.35)');
    for (const [x, y] of [[20, 37], [29, 42], [36, 29], [45, 33]]) anOval(g, x, y, 1.4, 1, '#7a5a2a');
  };
  FANG_KUNST.beere = (g) => {
    anOval(g, 22, 24, 9, 5, '#4f8f3a', 'rgba(20,50,10,0.6)', 0.9);
    anOval(g, 42, 22, 8, 4.5, '#5aa040', 'rgba(20,50,10,0.6)', 0.9);
    for (const [x, y, r] of [[26, 36, 7], [38, 34, 7], [32, 46, 7], [20, 46, 6], [44, 46, 6]]) {
      anOval(g, x, y, r, r, '#ffb52a', U, 1.1);
      anOval(g, x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.26, '#fff0b0');
    }
  };
  FANG_KUNST.kuerbis = (g) => {
    anOval(g, 32, 39, 24, 17, '#e8822a', U, 1.4);
    g.strokeStyle = 'rgba(150,60,10,0.55)'; g.lineWidth = 1.2;
    for (const k of [-14, -6, 6, 14]) { g.beginPath(); g.moveTo(32 + k * 0.4, 23); g.quadraticCurveTo(32 + k * 1.15, 39, 32 + k * 0.4, 55); g.stroke(); }
    anOval(g, 23, 33, 5, 3.5, 'rgba(255,225,160,0.45)');
    anPoly(g, [[29, 24], [35, 24], [37, 13], [33, 12]], '#6a7a2a', U, 1);
  };
  FANG_KUNST.kuchen = (g, d) => {
    anOval(g, 32, 47, 27, 9, '#e8e4dc', U, 1.2);
    g.beginPath(); g.moveTo(11, 31); g.lineTo(11, 42); g.quadraticCurveTo(32, 51, 53, 42); g.lineTo(53, 31); g.closePath();
    g.fillStyle = '#c88a48'; g.fill(); g.strokeStyle = U; g.lineWidth = 1.2; g.stroke();
    anOval(g, 32, 31, 21, 7.5, d.c[0], U, 1.2);
    for (const [x, y] of [[23, 30], [31, 28], [40, 30], [29, 33], [37, 33], [45, 32]]) anOval(g, x, y, 2.8, 2.3, d.c[1], U, 0.6);
  };
}

// --- 2D: Hochbeet (Schmuck) und Pflanzen (in der Szene, Stufe je Beet) -------------------------------------------------
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhbeet = (ctx) => {
    const holz = '#8a6038';
    box(ctx, -48, 6, 96, 9, 1.5, darker(holz, 0.22));
    box(ctx, -48, -15, 96, 22, 2, holz);
    box(ctx, -44, -11.5, 88, 16, 1.5, '#4a3222');
    for (const x of [-30, -14, 2, 18, 34]) box(ctx, x - 6, -9.5, 12, 1.4, 0.6, '#3a2618');
    for (const x of [-48, 43]) box(ctx, x, -16, 5, 30, 1, darker(holz, 0.12));
    box(ctx, -48, -15, 96, 2, 1, lighter(holz, 0.14));
  };
  PROP_BOUNDS.zhbeet = { x: -51, y: -19, w: 102, h: 36 };
}
// Pflanzen eines Beets: drei Stück nebeneinander, Stufe 0–3
const ZH_PFL2D = {
  kraeuter(ctx, x, f) {
    for (const [dx, dy, r, c] of [[0, -5, 5, '#4f8f3a'], [-4, -3, 4, '#6ab04a'], [4, -3, 4, '#5a9a3a'], [-2, -8, 3.5, '#6ab04a'], [3, -8, 3.2, '#3f7a30']]) oval(ctx, x + dx * f, dy * f, r * f, r * f * 0.9, c);
  },
  moehren(ctx, x, f, st) {
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      ctx.save(); ctx.translate(x, -1); ctx.rotate(a);
      oval(ctx, 0, -6 * f, 1.6, 6.5 * f, a ? '#5aa83a' : '#6ab84a');
      ctx.restore();
    }
    if (st === 3) oval(ctx, x, 0, 3.2, 2, '#f0832a');
  },
  zwiebeln(ctx, x, f, st) {
    ctx.save();
    ctx.strokeStyle = '#6aa84a';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (const a of [-0.35, -0.1, 0.15, 0.38]) { ctx.beginPath(); ctx.moveTo(x, -1); ctx.lineTo(x + Math.sin(a) * 13 * f, -1 - Math.cos(a) * 14 * f); ctx.stroke(); }
    ctx.restore();
    if (st >= 2) oval(ctx, x, -1, 4 * f, 3.2 * f, '#d8a04a');
  },
  kartoffeln(ctx, x, f, st) {
    for (const [dx, dy, r, c] of [[0, -5, 6.5, '#4a8a3a'], [-5, -3, 5, '#5a9a40'], [5, -3, 5, '#3f7a30'], [0, -10, 4.5, '#5a9a40']]) oval(ctx, x + dx * f, dy * f, r * f, r * f * 0.8, c);
    if (st === 3) for (const [dx, dy] of [[-3, -11], [3, -10], [0, -13]]) { oval(ctx, x + dx, dy, 1.6, 1.6, '#f4f0ff'); oval(ctx, x + dx, dy, 0.6, 0.6, '#ffd34d'); }
  },
  beeren(ctx, x, f, st) {
    for (const [dx, dy, r, c] of [[0, -6, 6.5, '#3f7a30'], [-5, -4, 5, '#4f8f3a'], [5, -4, 5, '#356a28'], [0, -11, 4.5, '#4f8f3a']]) oval(ctx, x + dx * f, dy * f, r * f, r * f * 0.85, c);
    if (st >= 2) for (const [dx, dy] of [[-4, -6], [3, -8], [5, -3], [-1, -11], [-6, -2], [1, -4]]) oval(ctx, x + dx * f, dy * f, 1.5, 1.5, st === 3 ? '#ffb52a' : '#a8c050');
  },
  kuerbis(ctx, x, f, st) {
    for (const [dx, dy, rx, c] of [[-6, -3, 6, '#4f8f3a'], [6, -4, 6, '#3f7a30'], [0, -7, 5, '#5a9a40']]) oval(ctx, x + dx * f, dy * f, rx * f, rx * f * 0.6, c);
    if (st === 3) { oval(ctx, x, -3, 8, 6, '#e8822a'); oval(ctx, x - 2.5, -5, 2.4, 1.6, 'rgba(255,225,160,0.5)'); box(ctx, x - 1, -10, 2, 3, 0.5, '#6a7a2a'); }
    else if (st === 2) oval(ctx, x, -2, 4.5, 3.5, '#b8b040');
  }
};
function zhPflanzeArt(cid, st) {
  return (ctx) => {
    for (const x of [-30, 0, 30]) {
      // Saatreihe: kleine Erdhügel
      oval(ctx, x, 0, 8, 2.6, '#5a3c26');
      oval(ctx, x, -0.8, 6, 1.6, '#6a4a30');
      if (st === 0) continue;
      if (st === 1) {
        // Keimling: zwei kleine Blätter
        oval(ctx, x - 2.4, -3, 2.6, 1.5, '#6ab84a');
        oval(ctx, x + 2.4, -3.4, 2.6, 1.5, '#5aa83a');
        box(ctx, x - 0.5, -3, 1, 3, 0.4, '#4a8a3a');
        continue;
      }
      ZH_PFL2D[cid](ctx, x, st === 3 ? 1 : 0.62, st);
    }
  };
}
const ZH_PFL2D_BOUNDS = { x: -46, y: -24, w: 92, h: 30 };
function zhPflanzeSprite(pfl) {
  const [cid, st] = pfl.split(':');
  if (!ZH_PFL2D[cid]) return null;
  return getSprite('zhpfl:' + pfl, ZH_PFL2D_BOUNDS, zhPflanzeArt(cid, +st));
}

// --- 3D: Hochbeet (Schmuck) und Pflanzen (feste Figuren über V3.extra wie die Statuen) ----------------------------------
if (typeof PROP3 !== 'undefined') {
  PROP3.zhbeet = function (b, M) {
    const holz = '#8a6038';
    // eine Viertelkachel nach Süden: Schmuck steht in 3D um so viel nördlich seines Ankers, das Beet genau auf seinen Kacheln
    const z = 0.25;
    for (const sz of [-1, 1]) b.add(wbox(2.92, 0.24, 0.12, 0.02), holz, { parent: M, p: [0, 0.12, z + sz * 0.42], shade: 0.25 });
    for (const sx of [-1, 1]) b.add(wbox(0.12, 0.24, 0.96, 0.02), holz, { parent: M, p: [sx * 1.4, 0.12, z], shade: 0.25 });
    b.add(wbox(2.7, 0.18, 0.74, 0.02), '#4a3222', { parent: M, p: [0, 0.09, z] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(wbox(0.15, 0.3, 0.15, 0.02), darker(holz, 0.16), { parent: M, p: [sx * 1.4, 0.15, z + sz * 0.42] });
  };
}
if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhbeet = [0.25, 0.75, 0.15];
const ZH_BEET3_Y = 0.18;
const ZH_PFL3 = {
  kraeuter(A, x, f) {
    for (const [dx, dz, r, c] of [[0, 0, 0.13, '#4f8f3a'], [0.11, 0.06, 0.1, '#6ab04a'], [-0.11, 0.05, 0.1, '#5a9a3a'], [0.05, -0.09, 0.1, '#3f7a30'], [-0.06, -0.08, 0.09, '#6ab04a'], [0, 0.02, 0.08, '#78c058']]) {
      A(sphere3(1, 8, 6), c, { bone: 0, p: [x + dx * f * 1.4, r * f * (dx || dz ? 1.1 : 1.9), dz * f * 1.4], s: [r * f * 1.3, r * f * 1.5, r * f * 1.3] });
    }
  },
  moehren(A, x, f, st) {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      A(horn3(0.32 * f, 0.04 * f, 5), k % 2 ? '#5aa83a' : '#6ab84a', { bone: 0, p: [x, 0, 0], r: [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45] });
    }
    if (st === 3) A(cyl3(0.055, 0.04, 0.07, 8), '#f0832a', { bone: 0, p: [x, 0.02, 0] });
  },
  zwiebeln(A, x, f, st) {
    for (const [dx, dz] of [[0.05, 0.02], [-0.05, 0.03], [0.02, -0.05], [-0.03, -0.03]]) limbBetween(A, [x, 0.02, 0], [x + dx * 2.2 * f, 0.42 * f, dz * 2.2 * f], 0.018, 0.012, '#6aa84a', { bone: 0, seg: 5 });
    if (st >= 2) A(sphere3(0.075 * f, 9, 7), '#d09048', { bone: 0, p: [x, 0.035, 0], s: [1, 0.85, 1] });
  },
  kartoffeln(A, x, f, st) {
    for (const [dx, dy, dz, r, c] of [[0, 0.13, 0, 0.14, '#4a8a3a'], [0.12, 0.08, 0.05, 0.11, '#5a9a40'], [-0.12, 0.08, 0.04, 0.11, '#3f7a30'], [0.02, 0.09, -0.1, 0.11, '#5a9a40'], [0, 0.22, 0, 0.09, '#4a8a3a']]) {
      A(sphere3(1, 8, 6), c, { bone: 0, p: [x + dx * f, dy * f, dz * f], s: [r * f * 1.2, r * f, r * f * 1.2] });
    }
    if (st === 3) for (const [dx, dz] of [[0.06, 0.04], [-0.07, 0.02], [0, -0.06]]) A(sphere3(0.03, 6, 4), '#f4f0ff', { bone: 0, p: [x + dx, 0.3, dz], mat: 'face' });
  },
  beeren(A, x, f, st) {
    for (const [dx, dy, dz, r, c] of [[0, 0.15, 0, 0.15, '#3f7a30'], [0.13, 0.1, 0.04, 0.12, '#4f8f3a'], [-0.13, 0.1, 0.03, 0.12, '#356a28'], [0, 0.1, -0.11, 0.11, '#4f8f3a']]) {
      A(sphere3(1, 8, 6), c, { bone: 0, p: [x + dx * f, dy * f, dz * f], s: [r * f * 1.15, r * f, r * f * 1.15] });
    }
    if (st >= 2) {
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4;
        A(sphere3(st === 3 ? 0.046 : 0.034, 7, 5), st === 3 ? '#ff9a1a' : '#a8c050', { bone: 0, p: [x + Math.cos(a) * 0.17 * f, (0.11 + (k % 3) * 0.06) * f, Math.sin(a) * 0.15 * f + 0.04], mat: 'face' });
      }
    }
  },
  kuerbis(A, x, f, st) {
    for (const [dx, dz, r, c] of [[-0.16, 0.02, 0.15, '#4f8f3a'], [0.16, -0.03, 0.15, '#3f7a30'], [0, -0.14, 0.13, '#5a9a40']]) {
      A(sphere3(1, 9, 6), c, { bone: 0, p: [x + dx * f, 0.05, dz * f], s: [r * f * 1.2, r * 0.32, r * f * 1.2] });
    }
    if (st === 3) {
      A(sphere3(0.17, 14, 10), '#e8822a', { bone: 0, p: [x, 0.11, 0.05], s: [1.08, 0.74, 1] });
      A(cyl3(0.018, 0.026, 0.07, 6), '#6a7a2a', { bone: 0, p: [x, 0.25, 0.05] });
    } else if (st === 2) A(sphere3(0.09, 10, 7), '#b8b040', { bone: 0, p: [x, 0.06, 0.04], s: [1.05, 0.78, 1] });
  }
};
function zhPflanzeBuild3(b, cid, st) {
  const A = adder(b, null);
  const rig = rigOf([[[0, 0, 0], -1]]);
  for (const x of [-0.92, 0, 0.92]) {
    A(sphere3(1, 8, 5), '#3a2618', { bone: 0, p: [x, 0, 0], s: [0.2, 0.05, 0.13] });
    if (st === 0) continue;
    if (st === 1) {
      for (const sx of [-1, 1]) A(sphere3(1, 6, 4), sx < 0 ? '#6ab84a' : '#5aa83a', { bone: 0, p: [x + sx * 0.035, 0.05, 0], s: [0.04, 0.012, 0.025], r: [0, 0, sx * 0.3] });
      A(cyl3(0.008, 0.01, 0.05, 5), '#4a8a3a', { bone: 0, p: [x, 0.025, 0] });
      continue;
    }
    ZH_PFL3[cid](A, x, st === 3 ? 1 : 0.62, st);
  }
  return { rig, height: 0.5, family: 'pflanze', blob: 0.2, scale: 1 };
}
function zhPflanze3(e) {
  const [cid, st] = e.zhPfl.split(':');
  if (!ZH_PFL3[cid]) return;
  const a = actorFor(entityKey(e), 'zhpfl:' + e.zhPfl, (b) => zhPflanzeBuild3(b, cid, +st), true);
  if (!a) return;
  resetBones(a);
  a.group.visible = true;
  if (a.blob) a.blob.visible = false;
  a.group.scale.setScalar(1);
  a.group.rotation.set(0, 0, 0);
  a.group.position.set(e.x * U3, ZH_BEET3_Y, e.y * U3);
}
// Pflanzen über V3.extra wie die Statuen (zhShowUpdate); in 2D als eigenes Weltobjekt
if (typeof syncPlayer3 === 'function') {
  const _zhSyncPlayer3b = syncPlayer3;
  // eslint-disable-next-line no-global-assign
  syncPlayer3 = function (p, dt) {
    if (p && p.zhPfl) return zhPflanze3(p);
    return _zhSyncPlayer3b(p, dt);
  };
}
if (typeof drawWorldObject === 'function') {
  const _zhDrawWorldObjectB = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (!o || o.worldObj !== 'zhpfl') return _zhDrawWorldObjectB(ctx, o);
    const sp = zhPflanzeSprite(o.pfl);
    if (sp) ctx.drawImage(sp.img, o.x + sp.bounds.x, o.y0 + sp.bounds.y, sp.bounds.w, sp.bounds.h);
  };
}
function zhGartenCss() {
  if (zh.gcss) return;
  zh.gcss = true;
  const st = document.createElement('style');
  st.textContent =
    '.zh-seite .zh-saaten{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 6px}' +
    '.zh-seite .zh-saat{display:flex;align-items:center;gap:6px;font:inherit;color:#f4ecd0;background:rgba(20,26,14,.5);' +
    'border:1px solid rgba(214,200,140,.35);border-radius:8px;padding:3px 9px 3px 4px;cursor:pointer;text-align:left}' +
    '.zh-seite .zh-saat:hover{filter:brightness(1.12)}.zh-seite .zh-saat img{width:28px;height:28px}' +
    '.zh-seite .zh-saat span{display:flex;flex-direction:column;line-height:1.15}.zh-seite .zh-saat small{opacity:.75;font-size:11px}' +
    '.zh-seite .zh-saat.an{border-color:#ffd870;background:rgba(120,96,30,.5);box-shadow:inset 0 0 0 1px #ffd870}' +
    '.zh-seite .zh-beete{list-style:none;margin:4px 0 8px;padding:0}' +
    '.zh-seite .zh-beet{display:flex;align-items:center;gap:8px;min-height:30px;padding:3px 6px;border-radius:7px;margin:3px 0;background:rgba(20,26,14,.35)}' +
    '.zh-seite .zh-beet>b{min-width:50px}.zh-seite .zh-beet img{width:24px;height:24px}.zh-seite .zh-beet>span{min-width:84px}' +
    '.zh-seite .zh-beet .zh-leer{flex:1;opacity:.6}.zh-seite .zh-reif>span{flex:1;color:#e8f8a0;font-weight:700}' +
    '.zh-seite .zh-reif{background:rgba(110,140,40,.38)}' +
    '.zh-seite .zh-bar{flex:1;display:block;height:7px;border-radius:4px;background:rgba(0,0,0,.4);overflow:hidden}' +
    '.zh-seite .zh-bar>i{display:block;height:100%;background:linear-gradient(90deg,#5a9a3a,#c8e070)}' +
    '.zh-seite .zh-beet small{min-width:72px;text-align:right;opacity:.85}' +
    '.zh-seite .zh-mini{font:inherit;font-size:12px;font-weight:700;color:#2a2010;background:linear-gradient(180deg,#ffe9a8,#e8c060);' +
    'border:1px solid #8a6a2a;border-radius:6px;padding:3px 9px;cursor:pointer}' +
    '.zh-seite .zh-mini:disabled,.zh-seite .zh-knopf:disabled{opacity:.5;cursor:default}' +
    '.zh-seite .zh-gmsg{min-height:1em;color:#ffe6a0;font-size:12px;margin:4px 0 0}';
  document.head.appendChild(st);
}
// Ratgeber und Ladebild-Tipp
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: typeof RATGEBER_KATEGORIEN !== 'undefined' && RATGEBER_KATEGORIEN.some((k) => k.id === 'angeln') ? 'angeln' : 'karten',
    q: 'Wie baue ich Gemüse an?',
    a: () => `In deinem Zuhause (ab Stufe ${ZH.minLevel}) liegt neben dem Haus ein <b>Gemüsegarten</b> mit sechs Hochbeeten. ` +
      'Im Charakterfenster unter „Zuhause“ wählst du Saatgut und säst es für etwas Gold in freie Beete – oder direkt am Beet über die Anzeige oben links. ' +
      'Es wächst in echter Zeit, auch wenn du nicht spielst: ' + ZH.saat.map((c) => `${c.name} ${zhDauerText(c.min * 60000)}`).join(', ') + '. ' +
      'Reifes erntest du im Reiter oder am Beet; manchmal gibt es eine gute Ernte mit einem Stück mehr. Die Ernte liegt im Vorrat und kommt in die vier ' +
      'Gartenrezepte <b>Gemüsesuppe</b>, <b>Ofenfisch mit Kartoffeln</b>, <b>Kürbiseintopf</b> und <b>Sonnenbeerenkuchen</b> – gekocht wird gleich ' +
      'an der Kochstelle neben dem Garten oder an jeder anderen Kochstelle und am Lagerfeuer.',
    k: 'garten gemüse gemuese beet beete hochbeet säen saeen saat saatgut ernten ernte möhre möhren zwiebel kartoffel kürbis sonnenbeeren kräuter anbauen pflanzen wachsen'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => 'Im Gemüsegarten deines Zuhauses wächst alles weiter, auch wenn du gerade nicht spielst.', ZH.minLevel]);
}

// === Teil 4 (seit 16.48): Besuch aus der eigenen Gruppe =================================================================
// Wer in einer Gruppe ist, lädt die Mitglieder im Kanal zu sich nach Hause ein (Reiter „Zuhause“ → „Gruppe einladen“;
// wer nicht schon zu Hause ist, geht dabei selbst hin). Die anderen bekommen eine Einladung; wer annimmt, kommt ins Tal
// des Gastgebers – wie bei „Nach Hause“ mit eigenem Rückweg, aber ohne Mindeststufe. Dort zeigt das Tal, was der
// Gastgeber mitschickt: Trophäen, Rüstungsständer (mit dessen Figur als Körper) und Gemüsegarten. Gäste dürfen schauen,
// im Hausteich angeln und an der Kochstelle kochen; säen und ernten kann nur der Gastgeber. Wer nicht mehr in derselben
// Gruppe ist, geht nach kurzer Zeit zurück.
// Nachrichten (netSocial, nur zwischen Mitgliedern derselben Gruppe; Absender aus der Verbindung, netSenderName):
//   zhb  Einladung (Gastgeber → Mitglied)
//   zhf  Bitte um den Stand (Gast → Gastgeber; beim Ankommen und bis der Stand da ist)
//   zhd  Stand (Gastgeber → Gast): { tro: [Monsterart oder '' je Sockel], st: { Platz: Garderoben-Schlüssel } oder 0,
//        beet: [[Saatgut, Restzeit in s] oder 0 je Beet] } – beim Gast geprüft (nur Endbosse, gültige Schlüssel und
//        Saaten). Neu geschickt, sobald sich beim Gastgeber etwas ändert, sonst alle 30 s.
// zh.besuch = { name, s, pid, dat, body, ask, aus } beim Gast; zh.gaeste = Map(Name → { pid, at, ans, sig }) beim
// Gastgeber: wer um den Stand gebeten hat und noch im Tal ist.
// Zeiten in ms: warte (Gast fragt erneut, solange kein Stand da ist), neu (Stand spätestens wieder), frist (so lange
// zählt ein Gast auch ohne Position im Tal), gruppe (so lange bleibt ein Gast nach dem Ende der Gruppe), einladen
// (Abstand zwischen zwei Einladungen).
ZH.besuch = { warte: 4000, neu: 30000, frist: 10000, gruppe: 8000, einladen: 10000 };

// Mitglieder der eigenen Gruppe im Kanal (ohne einen selbst)
function zhGruppeOnline() {
  const p = game.player;
  const party = game.party;
  if (!p || !party || !Array.isArray(party.members) || typeof netOnline !== 'function' || !netOnline() || typeof onlinePlayer !== 'function') return [];
  const out = [];
  for (const n of party.members) {
    if (n === p.name) continue;
    const on = onlinePlayer(n);
    if (on) out.push({ name: n, pid: on.pid, rp: on.rp });
  }
  return out;
}
const zhInGruppe = (name) => typeof inMyParty === 'function' && inMyParty(name);
// Zu Besuch in diesem Tal? (zh.besuch, sonst null)
function zhBesuchHier(p, s) {
  const B = zh.besuch;
  return B && p && s >= 0 && B.s === s ? B : null;
}
// Körper der Puppe beim Besuch: die Figur des Gastgebers, wie sie im Kanal ankommt (dort schon geprüft, netz.js)
function zhKoerper(rp, alt) {
  if (!rp) return alt || { classId: 'krieger', path: null, level: 1, look: {} };
  return {
    classId: typeof CLASSES !== 'undefined' && CLASSES[rp.classId] ? rp.classId : 'krieger',
    path: rp.path ?? null, level: rp.level || 1, look: rp.look && typeof rp.look === 'object' ? rp.look : {}
  };
}
// Was im Tal steht: das eigene (Spielstand) oder beim Besuch (B) das, was der Gastgeber geschickt hat.
// tro: je Sockel Monsterart oder '', warte: je Sockel der Boss, auf den er wartet (nur das eigene), st: Schlüssel der
// Puppe oder null, beet: je Beet { c, t } oder null, body: Figur für die Puppe
function zhQuelle(p, B) {
  if (B) {
    const D = B.dat;
    return { tro: D ? D.tro : [], warte: null, st: D ? D.st : null, beet: D ? D.beet : [], body: B.body };
  }
  const Z = zhState(p);
  const bosse = zhBosse();
  const tro = zhTro(p);
  return { tro: bosse.map((id) => (tro.includes(id) ? id : '')), warte: bosse, st: Z.st ? Z.st.k : null, beet: ZH.beete ? Z.beet : [], body: p };
}

// --- Gastgeber ---------------------------------------------------------------------------------------------------------
// Stand für Gäste (zhd) und eine Kennung ohne die weiterlaufenden Restzeiten (neu schicken nur bei Änderungen)
function zhBesuchStand(p) {
  const Q = zhQuelle(p, null);
  const now = Date.now();
  const st = Q.st ? Object.assign({}, Q.st) : 0;
  return {
    d: { k: 'zhd', tro: Q.tro, st, beet: Q.beet.map((b) => (b ? [b.c, Math.round(zhBeetStand(b, now).rest / 1000)] : 0)) },
    sig: JSON.stringify([Q.tro, st, Q.beet.map((b) => (b ? b.c + ':' + b.t : 0))])
  };
}
function zhStandSenden(g, S) {
  S = S || zhBesuchStand(game.player);
  netSocial(g.pid, S.d);
  g.sig = S.sig;
  g.ans = Date.now();
}
// Einladen: selbst nach Hause (wenn nötig) und allen aus der Gruppe im Kanal eine Einladung schicken
function zhEinladen() {
  const p = game.player;
  if (!p) return false;
  const mit = zhGruppeOnline();
  if (!mit.length) {
    zhMsg('Gerade ist niemand aus deiner Gruppe im Kanal.', 'warn');
    return false;
  }
  const now = Date.now();
  if (now - zh.einlAt < ZH.besuch.einladen) {
    zhMsg('Die Einladung ist gerade erst unterwegs.', 'warn');
    return false;
  }
  // wer selbst irgendwo zu Gast ist, geht zuerst nach Hause
  if (zh.besuch) {
    zh.besuch = null;
    zh.showKey = '';
  }
  if (zhSlotAt(p.x, p.y) !== zhSlotOf(p.name) && !zhEnter()) return false;
  zh.einlAt = now;
  for (const m of mit) netSocial(m.pid, { k: 'zhb' });
  zhMsg(`Zuhause · Einladung an ${mit.map((m) => m.name).join(', ')} geschickt.`, 'level');
  return true;
}
// Ein Gast bittet um den Stand (beim Ankommen): merken, zählen und gleich schicken
function zhGastBittet(pid, name) {
  const p = game.player;
  if (p.level < ZH.minLevel) return;
  const now = Date.now();
  let g = zh.gaeste.get(name);
  if (g && now - g.ans < 1500) return;
  if (!g) {
    if (zh.gaeste.size >= 8) return;
    g = { pid, at: now, ans: 0, sig: '' };
    zh.gaeste.set(name, g);
    zhState(p).wirt++;
    zhMsg(`Zuhause · ${name} ist bei dir zu Besuch.`, 'level');
    zh.key = '';
  }
  g.pid = pid;
  zhStandSenden(g);
}

// --- Gast --------------------------------------------------------------------------------------------------------------
function zhEinladungBekommen(pid, name) {
  const p = game.player;
  const on = onlinePlayer(name);
  if (!on || (on.rp.level || 1) < ZH.minLevel) return;
  const now = Date.now();
  // je Gastgeber höchstens eine offene Einladung (sie läuft nach 20 s ab, inviteToast)
  const alt = zh.einl.get(name);
  if (alt && now - alt < 21000) return;
  if (zh.besuch && zh.besuch.name === name && zhSlotAt(p.x, p.y) === zh.besuch.s) return;
  zh.einl.set(name, now);
  const zu = () => zh.einl.delete(name);
  // angenommen, während eine Karte lädt: kurz warten statt „Einen Moment …“
  const los = (n) => {
    if (typeof MAPLOAD !== 'undefined' && MAPLOAD.on && n < 40) setTimeout(() => los(n + 1), 250);
    else zhBesuchen(name);
  };
  if (typeof inviteToast === 'function') {
    inviteToast(`<b>${zhEsc(name)}</b> lädt dich zu sich nach Hause ein. Mitkommen?`, () => {
      zu();
      los(0);
    }, zu);
  }
  zhMsg(`${name} lädt dich zu sich nach Hause ein.`, 'level');
}
// Annehmen: ins Tal des Gastgebers (Rückweg wie bei „Nach Hause“)
function zhBesuchen(name) {
  const p = game.player;
  const why = zhBlock(p, true);
  if (why) {
    zhMsg(why, 'warn');
    return false;
  }
  const on = onlinePlayer(name);
  if (!on || !zhInGruppe(name)) {
    zhMsg(`${name} ist nicht mehr mit dir in einer Gruppe im Kanal.`, 'warn');
    return false;
  }
  const s = zhSlotOf(name);
  const Z = zhState(p);
  if (zhSlotAt(p.x, p.y) < 0) Z.ret = { x: Math.round(p.x), y: Math.round(p.y) };
  Z.gast++;
  zh.besuch = { name, s, pid: on.pid, dat: null, body: zhKoerper(on.rp), ask: 0, aus: 0 };
  zh.showKey = '';
  zh.key = '';
  zhWarp(zhSpot(s, 'entry'));
  ui.banner('Zu Besuch', `bei ${name}`);
  zhMsg(`Zu Besuch bei ${name} · Im Hausteich darfst du angeln, an der Kochstelle kochen · Hinaus geht es durch das Tor im Süden`);
  zhBesuchFragen();
  return true;
}
function zhBesuchFragen() {
  const B = zh.besuch;
  if (!B) return;
  B.ask = Date.now();
  const on = onlinePlayer(B.name);
  if (!on) return;
  B.pid = on.pid;
  netSocial(on.pid, { k: 'zhf' });
}
// Stand vom Gastgeber: nur von dem, bei dem man zu Besuch ist, und nur, was es im eigenen Spiel gibt
const zhIstEndboss = (id) => typeof id === 'string' && Object.prototype.hasOwnProperty.call(MONSTER_TYPES, id) &&
  ((typeof RAID_BOSSES !== 'undefined' && RAID_BOSSES.includes(id)) || (typeof RAID_BOSSES_SCHATTEN !== 'undefined' && RAID_BOSSES_SCHATTEN.includes(id)));
function zhStandBekommen(pid, name, d) {
  const B = zh.besuch;
  if (!B || B.name !== name) return;
  const tro = (Array.isArray(d.tro) ? d.tro.slice(0, 9) : []).map((id) => (zhIstEndboss(id) ? id : ''));
  const st = {};
  if (d.st && typeof d.st === 'object' && !Array.isArray(d.st) && zhGdOk()) {
    for (const sl of GD_SLOTS) {
      const L = gdLies(d.st[sl]);
      if (L && L.s === sl) st[sl] = L.key;
    }
  }
  const now = Date.now();
  const beet = [];
  if (ZH.beete) {
    for (let i = 0; i < ZH.beete.n; i++) {
      const e = Array.isArray(d.beet) ? d.beet[i] : 0;
      const c = Array.isArray(e) && typeof e[0] === 'string' && Object.prototype.hasOwnProperty.call(ZH.saatBy, e[0]) ? ZH.saatBy[e[0]] : null;
      if (!c || !Number.isFinite(e[1])) {
        beet.push(null);
        continue;
      }
      // Restzeit statt Zeitpunkt: so stört keine falsch gehende Uhr
      const dauer = c.min * 60000;
      beet.push({ c: c.id, t: now - (dauer - Math.max(0, Math.min(dauer, e[1] * 1000))) });
    }
  }
  const on = onlinePlayer(name);
  B.pid = pid;
  B.body = zhKoerper(on && on.rp, B.body);
  B.dat = { tro, st: Object.keys(st).length ? st : null, beet, at: now };
  zh.showKey = '';
  zh.key = '';
}

// --- Viermal je Sekunde (aus zhTick) -----------------------------------------------------------------------------------
function zhBesuchTick() {
  const p = game.player;
  if (!p || (typeof MAPLOAD !== 'undefined' && MAPLOAD.on)) return;
  const now = Date.now();
  const online = typeof netOnline === 'function' && netOnline();
  const s = zhSlotAt(p.x, p.y);
  // Gast nach einem Neuladen im Tal eines Gruppenmitglieds: der Besuch geht weiter
  if (!zh.besuch && s >= 0 && s !== zhSlotOf(p.name) && online && now - (zh.suchAt || 0) > 1000) {
    zh.suchAt = now;
    const h = zhGruppeOnline().find((m) => zhSlotOf(m.name) === s);
    if (h) zh.besuch = { name: h.name, s, pid: h.pid, dat: null, body: zhKoerper(h.rp), ask: 0, aus: 0 };
  }
  const B = zh.besuch;
  if (B) {
    if (s !== B.s) {
      zh.besuch = null;
      zh.showKey = '';
    } else if (!zhInGruppe(B.name)) {
      // nicht mehr in derselben Gruppe: nach kurzer Zeit zurück nach draußen
      if (!B.aus) B.aus = now;
      else if (now - B.aus > ZH.besuch.gruppe) {
        zhMsg(`Du bist nicht mehr mit ${B.name} in einer Gruppe – zurück nach draußen.`, 'warn');
        zhLeave();
      }
    } else {
      B.aus = 0;
      const due = B.dat ? 2 * ZH.besuch.neu : ZH.besuch.warte;
      if (online && now - B.ask > due && (!B.dat || now - B.dat.at > due)) zhBesuchFragen();
    }
  }
  // Gastgeber: Gäste im eigenen Tal bekommen Änderungen sofort, sonst alle 30 s den Stand
  if (!zh.gaeste.size) return;
  if (!online) {
    zh.gaeste.clear();
    zh.key = '';
    return;
  }
  if (now - (zh.gastAt || 0) < 1000) return;
  zh.gastAt = now;
  const own = zhSlotOf(p.name);
  let S = null;
  for (const [name, g] of [...zh.gaeste]) {
    const on = onlinePlayer(name);
    const rp = on && on.rp;
    if (!rp || !zhInGruppe(name) || (now - g.at > ZH.besuch.frist && zhSlotAt(rp.x, rp.y) !== own)) {
      zh.gaeste.delete(name);
      zh.key = '';
      continue;
    }
    g.pid = on.pid;
    S = S || zhBesuchStand(p);
    if (S.sig !== g.sig || now - g.ans > ZH.besuch.neu) zhStandSenden(g, S);
  }
}

// --- Nachrichten -------------------------------------------------------------------------------------------------------
function zhOnSocial(pid, d) {
  const p = game.player;
  if (!p || !game.running || (typeof WAECHTER !== 'undefined' && WAECHTER)) return;
  const name = typeof netSenderName === 'function' ? netSenderName(pid) : '';
  if (!name || name === p.name || !zhInGruppe(name)) return;
  if (typeof isBlocked === 'function' && isBlocked(name)) return;
  if (d.k === 'zhb') zhEinladungBekommen(pid, name);
  else if (d.k === 'zhf') zhGastBittet(pid, name);
  else zhStandBekommen(pid, name, d);
}
if (typeof onSocial === 'function') {
  const _zhOnSocial = onSocial;
  // eslint-disable-next-line no-global-assign
  onSocial = function (pid, d) {
    if (d && typeof d.k === 'string' && /^zh[bfd]$/.test(d.k)) {
      try {
        zhOnSocial(pid, d);
      } catch (e) {
        console.warn('Zuhause:', e);
      }
      return;
    }
    return _zhOnSocial(pid, d);
  };
}

// --- Reiter „Zuhause“: Karte „Besuch“ ----------------------------------------------------------------------------------
function zhBesuchHtml(p) {
  const Z = zhState(p);
  const party = !!(game.party && Array.isArray(game.party.members) && game.party.members.length > 1);
  const mit = zhGruppeOnline();
  const gaeste = [...zh.gaeste.keys()];
  const daheim = !zh.besuch && zhSlotAt(p.x, p.y) === zhSlotOf(p.name);
  const why = daheim ? '' : zhBlock(p);
  let teil;
  if (!party) teil = '<p class="hint-text">Bist du in einer Gruppe, kannst du die anderen hierher einladen.</p>';
  else if (!mit.length) teil = '<p class="hint-text">Gerade ist niemand aus deiner Gruppe im Kanal.</p>';
  else {
    teil = `<p class="zh-zeile"><span>Aus deiner Gruppe im Kanal</span> <b>${mit.map((m) => zhEsc(m.name)).join(', ')}</b></p>` +
      `<button type="button" class="zh-knopf" data-zh="einladen"${why ? ' disabled' : ''}>${daheim ? 'Gruppe einladen' : 'Nach Hause und Gruppe einladen'}</button>` +
      (why ? `<p class="hint-text">${zhEsc(why)}</p>` : '');
  }
  return '<section class="zh-karte zh-besuch"><h3>Besuch</h3>' +
    '<p>Lade deine Gruppe zu dir nach Hause ein. Wer annimmt, kommt in dein Tal und sieht deine Trophäen, deinen ' +
    'Rüstungsständer und deinen Gemüsegarten. Angeln und kochen dürfen Gäste auch – säen und ernten kannst nur du.</p>' +
    (gaeste.length ? `<p class="zh-zeile"><span>Gerade zu Besuch</span> <b>${gaeste.map(zhEsc).join(', ')}</b></p>` : '') +
    teil +
    `<p class="zh-zeile"><span>Besuch empfangen</span> <b>${Z.wirt}</b> · <span>selbst zu Gast</span> <b>${Z.gast}</b></p>` +
    '</section>';
}

// --- Erfolge, Ratgeber, Ladebild-Tipp ----------------------------------------------------------------------------------
if (typeof anErfolgeEintragen === 'function') {
  anErfolgeEintragen([
    { id: 'zhgast', kat: 'Endgame', name: 'Zu Gast', text: 'Besuche ein Gruppenmitglied zu Hause', need: 1, val: (p) => (p.zuhause && Number.isFinite(p.zuhause.gast) ? p.zuhause.gast : 0), pts: 5 },
    { id: 'zhtuer', kat: 'Endgame', name: 'Offene Tür', text: 'Empfange Besuch aus deiner Gruppe in deinem Zuhause', need: 1, val: (p) => (p.zuhause && Number.isFinite(p.zuhause.wirt) ? p.zuhause.wirt : 0), pts: 5 }
  ]);
}
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'karten', q: 'Kann ich meine Gruppe zu mir nach Hause einladen?',
    a: () => 'Ja – alle aus deiner Gruppe, die gerade im Kanal sind. Im Charakterfenster unter „Zuhause“ tippst du auf ' +
      '<b>Gruppe einladen</b>: Du gehst nach Hause, und die anderen bekommen eine Einladung. Wer annimmt, kommt in dein Tal ' +
      'und sieht deine Trophäen, deinen Rüstungsständer und deinen Gemüsegarten. Gäste dürfen im Hausteich angeln und an der ' +
      'Kochstelle kochen; säen und ernten kannst nur du. Zurück geht es für alle durch das Tor im Süden oder mit „Verlassen“ – ' +
      'genau dorthin, wo jede und jeder losgegangen ist.',
    k: 'besuch besuchen einladen einladung gast gäste gruppe zuhause zeigen freunde mitnehmen'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => 'In einer Gruppe kannst du die anderen zu dir nach Hause einladen – Charakterfenster → Zuhause → Gruppe einladen.', ZH.minLevel]);
}
