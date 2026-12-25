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
  // seit 16.57 größer (vorher 52 × 44 im Abstand 60 × 54, Wiese 23 × 17): Platz für fünf Stufen Land (zuhause-land.js)
  slots: 16, cols: 8, x0: WORLD_W + 14, y0: DUNGEON_H + 990, w: 74, h: 60, pitchX: 82, pitchY: 70,
  // halbe Breite und Höhe der Wiese (Kacheln ab der Mitte): ganz ausgebaut; das Grundstück am Anfang ist so groß wie bis
  // 16.56 das ganze Tal (ZH.land), dahinter Wildnis
  hw: 33, hh: 25,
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
  const dy = what === 'portal' ? ZH.hh + 2.3 : (typeof zlHh === 'function' ? zlHh(s) : ZH.hh) - 3;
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
    // Teil 5 (seit 16.49): die beiden Kübel an der Tür richtet man selbst ein (zhDekoAnwenden), der Farn steht seit den
    // Beeten 7 und 8 am Westrand des Gartens
    const ZP = { kuebel: [], schmuck: null, beetrand: null, beete: [] };
    for (const [dx, dy, kind, eigen] of [[-2.5, -8.6, 'blumen', 1], [2.5, -8.6, 'blumen', 1], [-19.6, 4.8, 'farn', 0], [-6.4, 5.9, 'blumen', 0]]) {
      const pr = { type: 'planter', roof: kind, ...P(R.cx + dx, R.cy + dy) };
      if (eigen) ZP.kuebel.push(pr);
      else pr.fine = true;
      w.props.push(pr);
    }
    // Teil 2 (seit 16.46): neun Sockel im Trophäenhof (die Statuen setzt zhShowUpdate), Holzfuß der Puppe im Haus
    for (const k of zhSockel(s)) {
      block(k.x / TILE, k.y / TILE);
      w.props.push({ type: 'zhsockel', rot: k.rot, x: k.x, y: k.y });
    }
    const pa = zhPuppeAt(s, hs);
    block(pa.x / TILE, pa.y / TILE);
    w.props.push({ type: 'zhpuppe', x: pa.x, y: pa.y });
    // Teil 3 (seit 16.47): Hochbeete im Gemüsegarten (die Pflanzen setzt zhShowUpdate, den Rahmen zhDekoAnwenden)
    if (ZH.beete) {
      // seit 16.50 ohne feste Blocker (die setzt zhDekoBlocker nach der Lage im Tal); Beete ab 9 erst, wenn gebaut
      for (let i = 0; i < ZH.beete.n; i++) {
        const o = zhLageStd('b' + i);
        const pr = { type: i < ZH.beete.basis ? 'zhbeet' : 'zhleer', roof: '', x: (R.cx + o[0] + ZH.beete.breit / 2) * TILE, y: (R.cy + o[1] + 0.5) * TILE };
        ZP.beete.push(pr);
        w.props.push(pr);
      }
      // daneben eine Kochstelle wie in den Städten (kochen.js): Ernte gleich zu Hause kochen
      w.npcs.push({ id: 'kochstelle', name: 'Kochstelle', x: (R.cx + ZH.beete.herd.x) * TILE, y: (R.cy + ZH.beete.herd.y) * TILE, r: 14, silent: true });
    }
    // Teil 5 (seit 16.49): Plätze für Schmuck auf der Wiese am Teich und am Gemüsegarten (erst leer, zhDekoAnwenden stellt um)
    if (ZH.dekoAussen) {
      for (const id of ZH.dekoDraussen) {
        const A = zhDekoAnker(id, '', null)[0];
        ZP[id] = { type: 'zhleer', roof: '', ...P(R.cx + A.x, R.cy + A.y) };
        w.props.push(ZP[id]);
      }
    }
    (w.zhProps || (w.zhProps = []))[s] = ZP;
    // seit 16.50: Blumen und Büschel des Tals merken – unter Beeten und Schmuck blendet zhDecoFrei sie aus
    const D0 = new Uint8Array(R.w * R.h);
    for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) D0[y * R.w + x] = w.deco[(R.y + y) * MAP_W + R.x + x];
    (w.zhDeco0 || (w.zhDeco0 = []))[s] = D0;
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
  // Teil 5: Einrichtung, Wohn- und Gartenstufe, Ausruhen (zhDekoPruefen)
  if (ZH.deko) zhDekoPruefen(Z);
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
  // Teil 5: Einrichtung gleich zeigen (bevor die Blöcke im Tal entstehen)
  try { zhShowUpdate(); } catch (err) { /* nächster Takt */ }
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
const zh = { el: null, key: '', portalT: 0, placeAt: 0, css: false, besuch: null, gaeste: new Map(), einl: new Map(), einlAt: 0, freundAt: new Map() };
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
      else if (b.dataset.zh === 'einrichten') zhEinrichtenOeffnen(b.dataset.platz);
      else if (b.dataset.zh === 'ruhen') zhAusruhen();
      else if (b.dataset.zh === 'bauen') zhBauStart();
      else if (b.dataset.zh === 'fertig') zhBauEnde();
      else if (b.dataset.zh === 'tragab') { if (typeof ZHB !== 'undefined' && ZHB.griff) zbLoslassen(false); }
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
  // Teil 5: vor einem Platz zum Einrichten (Möbel im Haus, Kübel, Schmuck) – Sockel und Puppe nur, wenn sie deutlich
  // näher sind (das Bett steht gleich neben dem Rüstungsständer; wer davor steht, will meist ausruhen)
  let platz = !beet && ZH.deko && (own || (B && B.dat)) ? zhPlatzNahe(p, s, B) : null;
  let near = beet ? beet.t : '';
  if (!beet && (own || B)) {
    near = zhNahe(p, s, B, platz ? platz.d * 0.7 : 0);
    if (near) platz = null;
    else if (platz) near = platz.t;
  }
  const wahl = own && beet && beet.act === 'saeen' ? ZH.saatBy[zhState(p).wahl] : null;
  const gaeste = own ? [...zh.gaeste.keys()] : [];
  const ws = !ZH.deko ? 0 : own ? zhWs(p) : B && B.dat ? B.dat.ws || 1 : 0;
  const gs = !ZH.deko ? 0 : own ? zhGs(zhState(p)) : B && B.dat ? B.dat.gs || 1 : 0;
  // seit 16.54: beim ersten Betreten einmal sagen, dass Säen jetzt Samen braucht (zuhause-samen.js)
  if (own && ZH.beete) zsHinweis(zhState(p));
  // seit 16.57: was die Goldmine geschürft hat (zuhause-mine.js)
  const mine = own && typeof zmZeile === 'function' ? zmZeile(p) : null;
  const key = [s, own, B ? B.name : '', near, beet ? beet.act + beet.i : '', wahl ? wahl.id + zsKey(zhState(p)) : '', gaeste.join(','), platz ? platz.platz : '', ws, gs, mine ? mine.key : ''].join('|');
  if (key !== zh.key) {
    zh.key = key;
    const knopf = beet && beet.act === 'ernten' ? `<button type="button" data-zh="ernten" data-i="${beet.i}">Ernten</button>`
      : beet && beet.act === 'giessen' ? `<button type="button" data-zh="giessen" data-i="${beet.i}">Gießen</button><button type="button" data-zh="allegiessen">Alle gießen</button>`
      : wahl ? zsHudKnoepfe(zhState(p), beet.i)
        : platz && own ? (platz.platz === 'bett' ? '<button type="button" data-zh="ruhen">Ausruhen</button>' : '') + `<button type="button" data-zh="einrichten" data-platz="${platz.platz}">Einrichten</button>` : '';
    const titel = own ? 'Dein Zuhause' : B ? `Zu Besuch bei ${zhEsc(B.name)}` : 'Ein stilles Tal';
    const stufe = ws ? `Wohnstufe ${ws} „${ZH.wohn[ws - 1].name}“ · Gartenstufe ${gs}` : '';
    const zeile = near ? zhEsc(near) : stufe || (own ? 'Haus, Garten und Hausteich' : B ? 'Trophäen, Garten und Hausteich' : 'Hier wohnt jemand anderes');
    zh.el.innerHTML = `<div class="zh-t">${titel}</div><div class="zh-l">${zeile}</div>` +
      (gaeste.length ? `<div class="zh-l zh-g">Zu Besuch: ${gaeste.map(zhEsc).join(', ')}</div>` : '') + (mine ? mine.html : '') +
      `<div class="zh-b">${knopf}${mine ? mine.knopf : ''}${own && typeof zhBauStart === 'function' ? '<button type="button" data-zh="bauen">Bauen</button>' : ''}` +
      '<button type="button" data-zh="raus">Verlassen</button></div>';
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
  zhKartenKnopf();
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
  zpFunkeln();
  zhHud();
}
// Was steht in der Nähe? Ein Sockel (mit oder ohne Trophäe) oder die Puppe – für die Anzeige oben links
// (B: zu Besuch, dann aus dem Stand des Gastgebers)
function zhNahe(p, s, B, lim) {
  const Q = zhQuelle(p, B);
  let best = '';
  // lim: nur, was näher ist als der Platz zum Einrichten (Teil 5)
  let bd = Math.min(1.6 * TILE, lim || 1e9);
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

// --- Knopf an der kleinen Karte (seit 16.55) ---------------------------------------------------------------------------
// Ein Haus unten rechts an der Karte (am Handy und am PC): Antippen reist nach Hause, im Tal (eigenes oder zu Besuch)
// geht es damit wieder hinaus, genau dorthin, wo man losging. Ab ZH.minLevel; was gerade nicht geht (Kampf, Arena …),
// steht wie beim Reiter „Zuhause“ im Chat (zhBlock).
const ZH_KNOPF_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.6L12 4l9 7.6" fill="none" stroke="#ffe6a8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M5.6 10.4V20h12.8v-9.6" fill="#c9a35a" stroke="#ffe6a8" stroke-width="1.6" stroke-linejoin="round"/><rect x="10" y="13.6" width="4" height="6.4" rx="0.8" fill="#4a2e14"/>' +
  '<path class="zh-raus" d="M15.5 6.2l3.8 0M17.4 4.3v3.8" stroke="#bff0a0" stroke-width="1.8" stroke-linecap="round"/></svg>';
function zhKartenKnopf() {
  const p = game.player;
  const host = document.querySelector('#hud .hud-map');
  let el = document.getElementById('zhMapBtn');
  const zeigen = !!(host && p && game.running && p.level >= ZH.minLevel && !(typeof WAECHTER !== 'undefined' && WAECHTER));
  if (!el) {
    if (!zeigen) return;
    const st = document.createElement('style');
    st.textContent =
      '#zhMapBtn{position:absolute;right:auto;bottom:auto;left:0;top:0;z-index:3;width:32px;height:32px;padding:0;display:flex;align-items:center;' +
      'justify-content:center;border-radius:50%;border:0;cursor:var(--zeiger-hand,pointer);pointer-events:auto;' +
      'background:radial-gradient(circle at 50% 35%,#4c3a1c,#1c140a);box-shadow:0 0 0 1.5px #120c08,0 0 0 3px #c9a35a,0 0 0 4.5px #120c08,0 3px 8px rgba(0,0,0,.6)}' +
      '#zhMapBtn[hidden]{display:none}#zhMapBtn svg{width:21px;height:21px;display:block}#zhMapBtn .zh-raus{display:none}' +
      '#zhMapBtn:hover{filter:brightness(1.15)}#zhMapBtn:active{transform:scale(.92)}' +
      '#zhMapBtn.drin{background:radial-gradient(circle at 50% 35%,#36502a,#142010)}' +
      '#hud.touch #zhMapBtn{width:28px;height:28px}#hud.touch #zhMapBtn svg{width:18px;height:18px}';
    document.head.appendChild(st);
    el = document.createElement('button');
    el.type = 'button';
    el.id = 'zhMapBtn';
    el.innerHTML = ZH_KNOPF_SVG;
    // die Karte selbst klappt sonst ihre Angaben auf (oberflaeche.js) oder öffnet die große Karte
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      const q = game.player;
      if (!q) return;
      if (zhSlotAt(q.x, q.y) >= 0) zhLeave();
      else zhEnter();
      zh.knopf = '';
      zhKartenKnopf();
    });
    for (const t of ['pointerdown', 'touchstart', 'mousedown']) el.addEventListener(t, (ev) => ev.stopPropagation(), { passive: true });
  }
  if (host && el.parentElement !== host) host.appendChild(el);
  if (el.hidden !== !zeigen) el.hidden = !zeigen;
  if (!zeigen) return;
  // auf den Rand der runden Karte unten rechts (etwa 4 Uhr), damit weder Gebietsname noch Uhr und Ping verdeckt werden;
  // aus der Lage der Karte im Kasten (offset*: ohne die Skalierung aus „HUD anpassen“), am Handy wie am PC
  const m = document.getElementById('minimap');
  if (m && m.offsetWidth) {
    const r = m.offsetWidth / 2;
    const bw = el.offsetWidth || 28;
    const pos = Math.round(m.offsetLeft + r + r * 0.8 - bw / 2) + ',' + Math.round(m.offsetTop + r + r * 0.6 - bw / 2);
    if (el.dataset.pos !== pos) {
      el.dataset.pos = pos;
      const [x, y] = pos.split(',');
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    }
  }
  const drin = zhSlotAt(p.x, p.y) >= 0;
  const key = drin ? 'raus' : 'heim';
  if (zh.knopf === key) return;
  zh.knopf = key;
  el.classList.toggle('drin', drin);
  const t = drin ? 'Zuhause verlassen' : 'Nach Hause reisen';
  el.title = t;
  el.setAttribute('aria-label', t);
}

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
    '<p>Ein stilles Tal hinter den Bergen, nur für dich: ein Haus zum Hineingehen, das du selbst einrichtest, ein Gemüsegarten und ' +
    'ein Teich, in dem Fische beißen, die es nirgends sonst gibt.</p>' +
    fische +
    `<p class="zh-zeile"><span>Heimkehren</span> <b>${Z.n}</b></p>` +
    (drin && zh.besuch ? `<p class="zh-zeile"><span>Gerade zu Besuch bei</span> <b>${zhEsc(zh.besuch.name)}</b></p>` : '') +
    (drin ? '<button type="button" class="zh-knopf" data-zh="raus">Zurück nach draußen</button>'
      : `<button type="button" class="zh-knopf" data-zh="heim"${why ? ' disabled' : ''}>Nach Hause</button>`) +
    (why && !drin ? `<p class="hint-text">${zhEsc(why)}</p>` : '') +
    '<p class="hint-text">Nach Hause kommst du von überall – nur nicht mitten im Kampf, in der Arena, im Turm, im Risslauf oder ' +
    'im Duell. Zurück geht es durch das Tor im Süden oder mit „Verlassen“, genau dorthin, wo du losgegangen bist.</p>' +
    '</section>' + (ZH.deko ? zhDekoHtml(p) : '') + (ZH.beete ? zhGartenHtml(p) : '') + zhBesuchHtml(p) + zhTroHtml(p) + zhStandHtml(p) + '</div>';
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
    } else if ((ZH.deko && zhDekoKlick(b)) || (ZH.beete && zhGartenKlick(b))) {
      zh.key = '';
      if (typeof ui !== 'undefined' && ui.renderCharPanel) zhNeuZeichnen();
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
      'Haus und Tal richtest du selbst ein (Reiter „Zuhause“ → <b>Einrichten</b>) – je gemütlicher, desto höher die Wohnstufe. ' +
      'Bist du in einer Gruppe, lädst du die anderen dort mit <b>Gruppe einladen</b> zu dir ein.',
    k: 'zuhause haus heim tal eigenes garten teich hausteich nach hause wohnen trophäe trophäen statue rüstungsständer puppe gemüsegarten beete besuch einladen einrichten'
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
// seit 16.57 am Haus, wo es gerade steht (es lässt sich versetzen, zuhause-land.js)
function zhPuppeAt(s, H) {
  const o = zhHausEcke(s, H);
  return { x: (o.x + ZH.puppe.x) * TILE, y: (o.y + ZH.puppe.y) * TILE };
}
// linke obere Ecke des Hauses (Kacheln): wie es im Tal steht, sonst Standard
function zhHausEcke(s, H) {
  if (!H && game.world && game.world.houses && typeof zhHausRect === 'function') H = zhHausRect(s);
  if (H) return { x: H.x, y: H.y };
  const R = zhRect(s);
  return { x: R.cx + ZH.haus.dx, y: R.cy + ZH.haus.dy };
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
  // Teil 5: Einrichtung und Beetrahmen (tut nur etwas, wenn sich etwas geändert hat)
  if (ZH.deko) zhDekoAnwenden(s, Q.dk, Q.gs, Q.lage, Q.plus);
  // Teil 3: je Beet Saatgut und Stufe (Teil 6: nur gebaute Beete; das Beet, das man gerade versetzt, ohne Pflanzen)
  const now = Date.now();
  const w = game.world;
  const weg = (w && w.zhVersteckt) || '';
  const beete = ZH.beete ? Q.beet.map((b, i) => {
    if (!zhBeetDa(i, Q.plus) || weg === 'b' + i) return '';
    if (!b) return 'leer:0';
    // seit 16.53: nasse Erde dunkel (n), trockene hell (t); seit 16.54 sechs Stände (zuhause-pflanzen.js)
    const S = zhBeetStand(b, now);
    return b.c + ':' + zpStand(S) + (S.nass ? ':n' : S.trocken ? ':t' : '');
  }) : [];
  const key = [s, B ? B.name : '', Q.tro.join(','), JSON.stringify(Q.st || null), Q.body.classId, Q.body.path, JSON.stringify(Q.body.look || {}), beete.join(','),
    (w && w.zhSig && w.zhSig[s]) || ''].join('|');
  if (key === zh.showKey && zh.show) {
    zh.show.beete = Q.beet;
    return;
  }
  zh.showKey = key;
  const sock = zhSockel(s);
  const items = [];
  const ex3 = [];
  Q.tro.forEach((id, i) => {
    const k = sock[i];
    if (!id || !k) return;
    items.push({ worldObj: 'zhtro', typeId: id, x: k.x, y: k.y + 1 });
    // fester Schlüssel je Sockel (seit 16.49.1): sonst bekam bei jeder Änderung im Tal jede Statue eine neue Figur, und
    // weil je Bild nur wenige neu entstehen (actorFor, NEW3_PER_FRAME), fehlten manche für ein Bild – sie blitzten weg
    ex3.push({ zhTro: id, x: k.x, y: k.y, rot: k.rot, r: 11, __k3: 'zhtro:' + s + ':' + i });
  });
  beete.forEach((pfl, i) => {
    if (!pfl) return;
    const B = zhBeetAt(s, i);
    // in 2D gleich nach dem Beet gezeichnet, aufrecht auf der Erde im Beet
    if (pfl !== 'leer:0') items.push({ worldObj: 'zhpfl', pfl, zpNr: i, x: B.x, y: B.y + 1, y0: B.y - 2 });
    ex3.push({ zhPfl: pfl, zhBeet: 'zhpfl:' + s + ':' + i, zpNr: i, x: B.x, y: B.y, r: 11 });
  });
  const fig = zhPuppeFig(Q.body, Q.st, s);
  ex3.push(fig);
  zh.show = { s, items, fig, ex3, beete: Q.beet || [] };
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
// Reihen, je drei Kacheln breit) auf Erdwegen. Im Reiter „Zuhause“ wählt man Saatgut und sät es in freie Beete (seit 16.54
// mit Samen von der Gärtnerin, zuhause-samen.js; vorher für Gold);
// es wächst in echter Zeit, auch wenn man nicht spielt (Zeitpunkt der Saat), und zeigt vier Stufen (Saat, Keimling, halb
// gewachsen, reif). Reifes erntet man im Reiter oder direkt am Beet (Anzeige oben links). Die Ernte liegt als Zutat im
// Vorrat (Angeln & Kochen): Kräuterbund wie bei der Fischerin, dazu Möhren, Zwiebeln, Kartoffeln, Sonnenbeeren und
// Kürbisse für vier neue Gartenrezepte. Gekocht wird an der Kochstelle neben dem Garten (oder wie bisher an jeder anderen
// Kochstelle und am Lagerfeuer).
// Spielstand: p.zuhause.beet = [{ c: Saatgut, t: Zeitpunkt der Saat (ms), m: Reife gemeldet, d: Wachstum in Minuten mit
// der Gartenstufe (seit 16.49, fehlt: wie beim Saatgut) } | null] × 8 (seit 16.49; Beete 7 und 8 ab Gartenstufe 3 und 6),
// p.zuhause.wahl = zuletzt gewähltes Saatgut, p.zuhause.ernten = Zahl der Ernten.
ZH.beete = { n: 8, spalten: [-17, -12], reihen: [0, 2, 4, -2], breit: 3, flaeche: { x0: -18, x1: -8, y0: -3, y1: 6 }, herd: { x: -6.2, y: -0.3 } };
// seit 16.50 (Teil 6, zuhause-bau.js): vier Beete mehr zum Bauen, ihre Standardplätze südlich und nördlich des Gartens
Object.assign(ZH.beete, {
  n: 12, basis: 8, extra: [[-17, 6], [-12, 6], [-17, -5], [-12, -5]],
  kauf: [{ gs: 2, preis: 2500 }, { gs: 4, preis: 8000 }, { gs: 6, preis: 20000 }, { gs: 8, preis: 50000 }]
});
// seit 16.53 (Teil 9): bis zu 20 Beete – acht mehr zum Bauen, nach Gartenstufe einsortiert (wer schon gebaut hat, behält
// seine Beete; das nächste kostet, was an seiner Stelle steht). Standardplätze östlich, südlich und nördlich des Gartens –
// seit 16.53.1 nicht mehr am Westrand des Tals, wo die Plünderer aus dem Westen ankommen (belegt: der nächste freie Platz,
// zhLageAufloesen)
Object.assign(ZH.beete, {
  n: 20,
  extra: ZH.beete.extra.concat([[-7, 2], [-7, 4], [-7, 6], [-7, 8], [-17, 8], [-12, 8], [-17, -7], [-12, -7]]),
  kauf: [{ gs: 2, preis: 2500 }, { gs: 3, preis: 5000 }, { gs: 4, preis: 8000 }, { gs: 5, preis: 12000 }, { gs: 6, preis: 20000 }, { gs: 7, preis: 30000 },
    { gs: 8, preis: 50000 }, { gs: 8, preis: 65000 }, { gs: 9, preis: 80000 }, { gs: 9, preis: 100000 }, { gs: 10, preis: 125000 }, { gs: 10, preis: 150000 }]
});
// Gießen (seit 16.53): ein Beet wächst nur, solange seine Erde nass ist – eine Kanne Wasser hält so lange. Ein Wasserspender
// (Bauen → Wasser, zuhause-ueberfall.js) gießt alle Beete in seiner Nähe von selbst
ZH.wasser = { dauer: 6 * 60000 };
// Saatgut: ernte = Zutat (FANG), n = Menge je Ernte, min = Wachstum in Minuten, kauf = Preis eines Samens in Gold
// (seit 16.53 Minuten statt Stunden: Möhren 3, Kürbisse 20 – dafür muss gegossen werden)
ZH.saat = [
  { id: 'kraeuter', name: 'Kräuter', ernte: 'kraeuter', n: 3, min: 2, kauf: 60 },
  { id: 'moehren', name: 'Möhren', ernte: 'moehre', n: 3, min: 3, kauf: 30 },
  { id: 'zwiebeln', name: 'Zwiebeln', ernte: 'zwiebel', n: 3, min: 4, kauf: 30 },
  { id: 'kartoffeln', name: 'Kartoffeln', ernte: 'kartoffel', n: 4, min: 8, kauf: 40 },
  { id: 'beeren', name: 'Sonnenbeeren', ernte: 'sonnenbeere', n: 4, min: 12, kauf: 150 },
  { id: 'kuerbis', name: 'Kürbisse', ernte: 'kuerbis', n: 3, min: 20, kauf: 110 }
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
    { id: 'zhkueche', kat: 'Angeln & Kochen', name: 'Aus eigenem Anbau', text: 'Koche vier verschiedene Gartenrezepte', need: 4, val: (p) => (p.koch && p.koch.rez && typeof KOCH_REZEPTE !== 'undefined' ? KOCH_REZEPTE.filter((R) => R.garten && p.koch.rez[R.id]).length : 0), pts: 10 }
  ]);
}

// --- Beete, Zustand, Säen und Ernten ----------------------------------------------------------------------------------
// Lage eines Beets: linke obere Kachel (tx, ty) und Mitte in Pixeln
// seit 16.50 nach der Lage im Tal (Teil 6: im Bauen-Modus versetzt, zhLageVon)
function zhBeetAt(s, i) {
  const R = zhRect(s);
  const o = zhLageVon(s, 'b' + i);
  const tx = R.cx + o[0];
  const ty = R.cy + o[1];
  return { tx, ty, x: (tx + ZH.beete.breit / 2) * TILE, y: (ty + 0.5) * TILE };
}
// Lage eines Stücks im Tal (Kacheln ab der Mitte, linke obere Kachel): wie im Tal gerade gezeigt, sonst Standard.
// Schlüssel: b0–b11 Beete, k0/k1 Kübel, sonst der Schmuckplatz (schmuck, beetrand, zier1–3)
function zhLageStd(key) {
  if (key[0] === 'b' && key !== 'beetrand') {
    const i = +key.slice(1);
    const B = ZH.beete;
    return i < B.basis ? [B.spalten[i % 2], B.reihen[Math.floor(i / 2)]] : B.extra[i - B.basis] || [0, 0];
  }
  if (key === 'k0') return [-3, -9];
  if (key === 'k1') return [2, -9];
  const A = ZH.dekoAussen && ZH.dekoAussen[key];
  return A ? A.t : [0, 0];
}
function zhLageVon(s, key) {
  const w = game.world;
  const L = w && w.zhLage && w.zhLage[s];
  return (L && L[key]) || zhLageStd(key);
}
// gebaut (Beete 1–8 immer, ab 9 nach dem Kauf) und offen zum Säen (Beete 7 und 8 erst mit der Gartenstufe)
const zhBeetDa = (i, plus) => i < ZH.beete.basis || i - ZH.beete.basis < (plus || 0);
const zhBeetOffen = (i, gs, plus) => (i < ZH.beete.basis ? i < zhBeeteFrei(gs) : zhBeetDa(i, plus));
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
    // Teil 5: Wachstum mit der Gartenstufe (höchstens 50 % schneller)
    const cm = ZH.saatBy[b.c].min;
    if (b.d != null && !(Number.isFinite(b.d) && b.d >= cm * 0.5 && b.d <= cm)) delete b.d;
    // Uhr zurückgestellt: die Saat beginnt jetzt (sonst wüchse sie nie)
    if (b.t > now + 60000) b.t = now;
    // seit 16.53 Gießen: g = gewachsen bis u (ms), w = nass bis (ms), gz = ein Wasserspender gießt. Ältere Beete gelten als
    // gegossen und wachsen weiter, wie sie gesät wurden
    if (!Number.isFinite(b.g) || b.g < 0 || !Number.isFinite(b.u)) {
      b.g = Math.max(0, now - b.t);
      b.u = now;
      b.w = now + ZH.wasser.dauer;
    }
    b.g = Math.min(b.g, 1e10);
    if (b.u > now + 60000) b.u = now;
    if (!Number.isFinite(b.w) || b.w < 0) b.w = 0;
    if (b.w > now + ZH.wasser.dauer + 60000) b.w = now + ZH.wasser.dauer;
    if (b.gz) b.gz = 1;
    else delete b.gz;
  }
  if (!ZH.saatBy[Z.wahl]) Z.wahl = 'moehren';
  Z.ernten = Number.isInteger(Z.ernten) && Z.ernten >= 0 ? Math.min(Z.ernten, 1e9) : 0;
  if (typeof zsPruefen === 'function') zsPruefen(Z);
}
// Gewachsen bis jetzt (ms): bis u gemerkt, danach nur, solange die Erde nass ist (gz: der Wasserspender gießt)
function zhGewachsen(b, now) {
  if (!Number.isFinite(b.g)) return Math.max(0, now - b.t);
  return b.g + (b.gz ? Math.max(0, now - b.u) : Math.max(0, Math.min(now, b.w || 0) - b.u));
}
// Gewachsenes bis jetzt festhalten (vor dem Gießen und wenn ein Wasserspender dazukommt oder wegfällt)
function zhBeetFalten(b, now) {
  b.g = zhGewachsen(b, now);
  b.u = now;
}
// Stand eines Beets: Anteil gewachsen, Stufe 0–3 (Saat, Keimling, halb, reif), Restzeit in ms; seit 16.53 dazu nass/trocken
// und wie lange das Wasser noch hält (wRest, ms; mit Wasserspender unendlich)
function zhBeetStand(b, now = Date.now()) {
  const c = ZH.saatBy[b.c];
  const dauer = (b.d || c.min) * 60000;
  const t = Math.max(0, Math.min(dauer, zhGewachsen(b, now)));
  const k = t / dauer;
  const reif = k >= 1;
  const wRest = b.gz ? Infinity : Math.max(0, (b.w || 0) - now);
  const nass = !reif && wRest > 0;
  return { c, k, reif, stufe: reif ? 3 : k >= 0.55 ? 2 : k >= 0.2 ? 1 : 0, rest: dauer - t, nass, trocken: !reif && !nass, wRest };
}
// Restzeit als Uhr (2:05)
function zhUhr(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return m >= 60 ? zhDauerText(ms) : `${m}:${String(s % 60).padStart(2, '0')}`;
}
// Gießt ein Wasserspender Beet i im eigenen Tal? (zuhause-ueberfall.js)
function zhBeetGedeckt(p, Z) {
  return typeof zuGiessBeete === 'function' && p ? zuGiessBeete(zhSlotOf(p.name), Z) : null;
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
  if (!zhBeetOffen(i, zhGs(Z), Z.plus)) return i >= ZH.beete.basis ? `Beet ${i + 1} ist noch nicht gebaut.` : `Beet ${i + 1} – ab Gartenstufe ${zhBeetAbStufe(i)}`;
  if (c.gs && zhGs(Z) < c.gs) return `${c.name} – ab Gartenstufe ${c.gs}`;
  if (Z.beet[i]) return `In Beet ${i + 1} wächst schon etwas.`;
  // seit 16.54 kostet das Säen einen Samen (vorher Gold)
  if (!zsNehmen(Z, c.id)) return `Keine ${zsName(c.id)} mehr. ${zsWo}`;
  // mit der Gartenstufe wächst es schneller (die Zeit merkt sich das Beet)
  const d = zhWachsZeit(c, Z);
  // seit 16.53 trocken: erst gießen (außer ein Wasserspender steht in der Nähe)
  const now = Date.now();
  const G = zhBeetGedeckt(p, Z);
  const gz = !!(G && G.has(i));
  Z.beet[i] = Object.assign({ c: c.id, t: now, g: 0, u: now, w: 0 }, d < c.min ? { d } : {}, gz ? { gz: 1 } : {});
  Z.wahl = c.id;
  zh.showKey = '';
  zh.key = '';
  zsSaatBild(zhSlotOf(p.name), i, c.id);
  if (typeof anTon === 'function') anTon('erde_wirken', { vol: 0.16 }, 'item');
  if (typeof saveGame === 'function') saveGame();
  return `Gesät · ${c.name} in Beet ${i + 1} – ${gz ? 'der Wasserspender gießt, ' : 'jetzt gießen, '}reif in ${zhDauerText(d * 60000)}`;
}
// Gießen (seit 16.53): Beet i ist für ZH.wasser.dauer nass; still = ohne Bild und Ton (alle auf einmal: einmal am Ende)
function zhGiessen(i, still) {
  const p = game.player;
  if (!p) return '';
  const Z = zhState(p);
  const b = Z.beet[i];
  if (!b) return '';
  const now = Date.now();
  const S = zhBeetStand(b, now);
  if (S.reif) return `${S.c.name} in Beet ${i + 1} sind schon reif.`;
  if (b.gz) return `Beet ${i + 1} gießt schon der Wasserspender.`;
  zhBeetFalten(b, now);
  b.w = now + ZH.wasser.dauer;
  delete b.tm;
  zh.showKey = '';
  zh.key = '';
  if (!still) {
    zhGiessBild(zhSlotOf(p.name), i);
    if (typeof saveGame === 'function') saveGame();
  }
  return `Gegossen · ${S.c.name} in Beet ${i + 1} – nass für ${zhDauerText(ZH.wasser.dauer)}`;
}
// alle, die Wasser brauchen (trocken oder bevor sie reif sind wieder trocken)
function zhAllesGiessen() {
  const p = game.player;
  const Z = zhState(p);
  const now = Date.now();
  const s = zhSlotOf(p.name);
  let n = 0;
  for (let i = 0; i < ZH.beete.n; i++) {
    const b = Z.beet[i];
    if (!b || b.gz) continue;
    const S = zhBeetStand(b, now);
    if (S.reif || S.wRest >= Math.min(S.rest, ZH.wasser.dauer - 20000)) continue;
    zhGiessen(i, true);
    if (n < 6) zhGiessBild(s, i, n > 0);
    n++;
  }
  if (n && typeof saveGame === 'function') saveGame();
  return n ? `Gegossen · ${n === 1 ? 'ein Beet' : n + ' Beete'} – nass für ${zhDauerText(ZH.wasser.dauer)}` : 'Gerade braucht kein Beet Wasser.';
}
// Wasser fällt aufs Beet (Tropfen von oben, Spritzer); leise = ohne Ton
function zhGiessBild(s, i, leise) {
  const B = zhBeetAt(s, i);
  if (typeof particles === 'function') {
    for (const dx of [-1, 0, 1]) {
      particles(B.x + dx * TILE * 0.95, B.y - 30, { count: 9, color: ['#9fd4ff', '#d8f0ff', '#5aa8e8'], angle: Math.PI / 2, spread: 0.45, speed: [40, 80], life: [0.3, 0.5], size: [1.3, 2.3], drag: 0.3, jitter: 10, gravity: 220 });
      particles(B.x + dx * TILE * 0.95, B.y + 1, { count: 5, color: ['#cfeaff', '#ffffff'], angle: -Math.PI / 2, spread: 2.4, speed: [12, 30], life: [0.25, 0.45], size: [1, 1.8], drag: 2.2, jitter: 12 });
    }
  }
  if (!leise) zhTon('wasser', 0.35, 'item');
}
function zhErnten(i) {
  const p = game.player;
  if (!p) return '';
  const Z = zhState(p);
  const b = Z.beet[i];
  if (!b) return '';
  const S = zhBeetStand(b);
  if (!S.reif) return '';
  // ab und zu eine gute Ernte: eins mehr; mit der Gartenstufe öfter und mehr je Beet
  const gs = zhGs(Z);
  const gut = Math.random() < zhGutChance(gs);
  // seit 16.54: der Dünger eines Wasserspenders (zuhause-turmkraft.js) bringt manchmal eins mehr, und 1–2 Samen kommen zurück
  const dung = typeof zuDuenger === 'function' ? zuDuenger(zhSlotOf(p.name), Z, i) : 0;
  const n = S.c.n + zhErtragPlus(gs) + (gut ? 1 : 0) + dung;
  const samen = zsZurueck(gs);
  if (typeof fangAdd === 'function') fangAdd(p, S.c.ernte, n);
  zsGeben(Z, S.c.id, samen);
  zh.ernte = { c: S.c, n, samen, gut };
  Z.beet[i] = null;
  Z.ernten++;
  zhGartenXp(Z, S.c);
  zh.showKey = '';
  zh.key = '';
  if (typeof anTon === 'function') anTon('beute', { vol: 0.35 }, 'item');
  if (typeof saveGame === 'function') saveGame();
  const d = typeof fangDef === 'function' ? fangDef(S.c.ernte) : null;
  return `Geerntet · ${n} × ${d ? d.name : S.c.name} · ${zsSamenText(samen)} zurück${gut ? ' – eine gute Ernte!' : ''}`;
}
// Alles Reife ernten bzw. alle freien Beete mit dem gewählten Saatgut besäen; gibt die Meldungen zurück (seit 16.54 bei
// mehreren Beeten in einer Zeile je Sorte zusammengezählt)
function zhAllesErnten() {
  const Z = zhState(game.player);
  const out = [];
  const je = new Map();
  let samen = 0;
  for (let i = 0; i < ZH.beete.n; i++) {
    if (!Z.beet[i] || !zhBeetStand(Z.beet[i]).reif) continue;
    zh.ernte = null;
    const m = zhErnten(i);
    if (!m) continue;
    out.push(m);
    if (zh.ernte) {
      je.set(zh.ernte.c, (je.get(zh.ernte.c) || 0) + zh.ernte.n);
      samen += zh.ernte.samen;
    }
  }
  if (out.length < 2) return out;
  return ['Geerntet · ' + [...je].map(([c, n]) => `${n} × ${(typeof fangDef === 'function' && fangDef(c.ernte) || c).name}`).join(', ') + ` · ${zsSamenText(samen)} zurück`];
}
function zhAllesSaeen(cid) {
  const Z = zhState(game.player);
  let n = 0;
  let last = '';
  const gs = zhGs(Z);
  for (let i = 0; i < ZH.beete.n; i++) {
    if (Z.beet[i] || !zhBeetOffen(i, gs, Z.plus)) continue;
    const m = zhSaeen(i, cid);
    if (!Z.beet[i]) {
      // keine Samen mehr: die Meldung dazu nur, wenn noch gar nichts gesät ist
      if (!n) last = m;
      break;
    }
    last = m;
    n++;
  }
  const c = ZH.saatBy[cid];
  return n > 1 ? `Gesät · ${c.name} in ${n} Beeten – reif in ${zhDauerText(zhWachsZeit(c, Z) * 60000)}` : last;
}
// Am Beet: welches ist nah, und was ist zu tun (für die Anzeige oben links)
function zhBeetNahe(p, s, B) {
  const beet = B ? (B.dat ? B.dat.beet : []) : zhState(p).beet;
  const plus = B ? (B.dat && B.dat.plus) || 0 : zhState(p).plus;
  const fy = feetY(p);
  let best = -1;
  let bd = 1e9;
  for (let i = 0; i < ZH.beete.n; i++) {
    if (!zhBeetDa(i, plus)) continue;
    const B = zhBeetAt(s, i);
    const dx = Math.max(0, Math.abs(p.x - B.x) - (ZH.beete.breit / 2) * TILE);
    const dy = Math.max(0, Math.abs(fy - B.y) - 0.5 * TILE);
    const d = hyp(dx, dy);
    if (d < bd) { bd = d; best = i; }
  }
  if (best < 0 || bd > 0.9 * TILE) return null;
  const b = beet[best];
  if (!b) {
    // Teil 5: die Beete 7 und 8 kommen mit der Gartenstufe
    const gs = B ? (B.dat && B.dat.gs) || 1 : zhGs(zhState(p));
    if (!zhBeetOffen(best, gs, plus)) return { i: best, t: `Beet ${best + 1} – ab Gartenstufe ${zhBeetAbStufe(best)}`, act: '' };
    return { i: best, t: `Beet ${best + 1} ist frei`, act: B ? '' : 'saeen' };
  }
  const S = zhBeetStand(b);
  if (S.reif) return { i: best, t: `Beet ${best + 1}: ${S.c.name} sind reif`, act: B ? '' : 'ernten' };
  // seit 16.53: trockene Beete wachsen nicht – gießen (Gäste sehen nur den Stand)
  if (S.trocken) return { i: best, t: `Beet ${best + 1}: ${S.c.name} – trocken, ${B ? 'wächst gerade nicht' : 'bitte gießen'}`, act: B ? '' : 'giessen' };
  const wasser = b.gz ? ' · Wasserspender' : ` · nass noch ${zhDauerText(S.wRest)}`;
  return { i: best, t: `Beet ${best + 1}: ${S.c.name} – reif in ${zhDauerText(S.rest)}${wasser}`, act: !B && !b.gz && S.wRest < S.rest ? 'giessen' : '' };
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
  if (el) zhBlaettern(body, el);
}
// Eine Karte unter die mitlaufende Reiterleiste blättern. Auf dem Handy sind die Fenster verkleinert: getBoundingClientRect
// misst dann in Bildschirmpunkten, scrollTop und offsetHeight im Fenster (seit 16.54 umgerechnet, vorher blieb es zu früh stehen)
function zhBlaettern(body, el) {
  const nav = body.querySelector('.char-tabs');
  const off = nav && getComputedStyle(nav).position === 'sticky' ? nav.offsetHeight : 0;
  const r = body.getBoundingClientRect();
  const z = body.offsetHeight ? r.height / body.offsetHeight : 1;
  body.scrollTop = Math.max(0, (el.getBoundingClientRect().top - r.top) / (z || 1) + body.scrollTop - off - 6);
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
  if (ZH.deko) zhWohnPruefen(p);
  const neu = [];
  const trocken = [];
  // seit 16.53: welche Beete ein Wasserspender gießt (kommt einer dazu oder fällt weg: bis jetzt Gewachsenes festhalten)
  const G = zhBeetGedeckt(p, Z);
  const s = zhSlotOf(p.name);
  const daheim = zhSlotAt(p.x, p.y) === s && !(typeof zhBesuchHier === 'function' && zhBesuchHier(p, s));
  ZH_GARTEN.n = (ZH_GARTEN.n || 0) + 1;
  let anders = false;
  for (let i = 0; i < ZH.beete.n; i++) {
    const b = Z.beet[i];
    if (!b) continue;
    const gz = !!(G && G.has(i));
    if (gz !== !!b.gz) {
      zhBeetFalten(b, now);
      if (gz) b.gz = 1;
      else delete b.gz;
      anders = true;
    }
    const S = zhBeetStand(b, now);
    if (!b.m && S.reif) {
      b.m = 1;
      neu.push(i);
    }
    // trocken geworden: einmal melden (bis zum nächsten Gießen)
    if (S.trocken && !b.tm && b.w) {
      b.tm = 1;
      trocken.push(i);
    }
    // der Wasserspender gießt: ab und zu Tropfen auf dem Beet
    if (b.gz && daheim && !S.reif && (ZH_GARTEN.n + i) % 3 === 0 && typeof particles === 'function') {
      const B = zhBeetAt(s, i);
      particles(B.x + (Math.random() - 0.5) * TILE * 2, B.y - 22, { count: 4, color: ['#9fd4ff', '#d8f0ff'], angle: Math.PI / 2, spread: 0.4, speed: [30, 55], life: [0.3, 0.45], size: [1.1, 1.9], drag: 0.3, jitter: 16, gravity: 200 });
    }
  }
  if (anders) {
    zh.showKey = '';
    zh.key = '';
  }
  if (neu.length === 1) zhMsg(`Dein Garten · ${ZH.saatBy[Z.beet[neu[0]].c].name} in Beet ${neu[0] + 1} sind reif.`, 'level');
  else if (neu.length > 1) zhMsg(`Dein Garten · ${neu.length} Beete sind reif.`, 'level');
  if (trocken.length === 1) zhMsg(`Dein Garten · Beet ${trocken[0] + 1} ist trocken – gießen, damit es weiterwächst.`, 'warn');
  else if (trocken.length > 1) zhMsg(`Dein Garten · ${trocken.length} Beete sind trocken – gießen, damit sie weiterwachsen.`, 'warn');
  // nass/trocken im Bild (Erde dunkel oder hell): Stand neu, wenn sich das geändert hat
  if (trocken.length) zh.showKey = '';
  // offener Reiter: Restzeiten und Balken weiterzählen, bei neuer Reife neu zeichnen
  const seite = document.querySelector('#panelChar .zh-garten');
  if (!seite || seite.closest('[hidden]')) return;
  let neuZeichnen = neu.length > 0 || trocken.length > 0 || anders;
  seite.querySelectorAll('[data-zh-rest]').forEach((el) => {
    const b = Z.beet[Number(el.dataset.zhRest)];
    if (!b) { neuZeichnen = true; return; }
    const S = zhBeetStand(b, now);
    if (S.reif || String(+S.trocken) !== el.dataset.tr) { neuZeichnen = true; return; }
    el.textContent = zhUhr(S.rest);
    const nz = el.parentNode && el.parentNode.querySelector('[data-zh-nass]');
    if (nz && Number.isFinite(S.wRest)) nz.textContent = `nass ${zhUhr(S.wRest)}`;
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
  // seit 16.54: Samentüten mit dem Vorrat (zuhause-samen.js)
  zsCss();
  const tuete = (cid) => `<img src="${zsIcon(cid)}" alt="">`;
  const vorrat = zsZahl(Z, C.id);
  const gs = zhGs(Z);
  // Teil 6: neue Saaten kommen mit der Gartenstufe
  const chips = ZH.saat.map((c) => (c.gs && gs < c.gs
    ? `<button type="button" class="zh-saat zh-zu" disabled>${tuete(c.id)}<span><b>${zhEsc(c.name)}</b><small>ab Gartenstufe ${c.gs}</small></span></button>`
    : `<button type="button" class="zh-saat${c.id === C.id ? ' an' : ''}${zsZahl(Z, c.id) ? '' : ' zs-leer'}" data-zh="wahl" data-c="${c.id}">${tuete(c.id)}` +
    `<span><b>${zhEsc(c.name)}</b><small>${zhDauerText(zhWachsZeit(c, Z) * 60000)} · ${zsZahl(Z, c.id) ? `<span class="zs-n">${zsSamenText(zsZahl(Z, c.id))}</span>` : 'keine Samen'}</small></span></button>`)).join('');
  let frei = 0;
  let reif = 0;
  let durst = 0;
  const B0 = ZH.beete.basis;
  const rows = Z.beet.map((b, i) => {
    // Teil 6: Beete ab 9 baut man (das nächste zeigt, was es kostet)
    if (!b && !zhBeetDa(i, Z.plus)) {
      if (i !== B0 + Z.plus) return '';
      const K = ZH.beete.kauf[Z.plus];
      return gs < K.gs ? `<li class="zh-beet zh-zu"><b>Beet ${i + 1}</b><span class="zh-leer">bauen ab Gartenstufe ${K.gs}</span></li>`
        : `<li class="zh-beet"><b>Beet ${i + 1}</b><span class="zh-leer">noch nicht gebaut</span>` +
        `<button type="button" class="zh-mini" data-zh="beetkauf" ${p.gold >= K.preis ? '' : 'disabled'}>Bauen · ${zhGold(K.preis)} Gold</button></li>`;
    }
    if (!b && !zhBeetOffen(i, gs, Z.plus)) return `<li class="zh-beet zh-zu"><b>Beet ${i + 1}</b><span class="zh-leer">ab Gartenstufe ${zhBeetAbStufe(i)}</span></li>`;
    if (!b) {
      frei++;
      return `<li class="zh-beet"><b>Beet ${i + 1}</b><span class="zh-leer">frei</span>` +
        `<button type="button" class="zh-mini" data-zh="saeen" data-i="${i}" ${vorrat ? '' : 'disabled'}>${zhEsc(C.name)} säen</button></li>`;
    }
    const S = zhBeetStand(b, now);
    if (S.reif) {
      reif++;
      return `<li class="zh-beet zh-reif"><b>Beet ${i + 1}</b>${icon(S.c.ernte)}<span>${zhEsc(S.c.name)} – reif</span>` +
        `<button type="button" class="zh-mini" data-zh="ernten" data-i="${i}">Ernten</button></li>`;
    }
    // seit 16.53: nass (wie lange noch), trocken (gießen) oder vom Wasserspender gegossen
    if (!b.gz && S.wRest < Math.min(S.rest, ZH.wasser.dauer - 20000)) durst++;
    const wasser = S.trocken ? `<button type="button" class="zh-mini zh-giess" data-zh="giessen" data-i="${i}">Gießen</button>`
      : b.gz ? '<small class="zh-nass">Wasserspender</small>' : `<small class="zh-nass" data-zh-nass="${i}">nass ${zhUhr(S.wRest)}</small>`;
    return `<li class="zh-beet${S.trocken ? ' zh-trocken' : ''}"><b>Beet ${i + 1}</b>${icon(S.c.ernte)}<span>${zhEsc(S.c.name)}${S.trocken ? ' – trocken' : ''}</span>` +
      `<i class="zh-bar"><i style="width:${(S.k * 100).toFixed(1)}%"></i></i><small data-zh-rest="${i}" data-tr="${+S.trocken}">${zhUhr(S.rest)}</small>${wasser}</li>`;
  }).join('');
  const saatN = Math.min(frei, vorrat);
  return '<section class="zh-karte zh-garten"><h3>Gemüsegarten</h3>' +
    '<p>Bis zu zwanzig Hochbeete – die ersten acht stehen schon, zwölf weitere baust du dir mit Gold. Was du säst, wächst in Minuten, aber nur, ' +
    `solange die Erde nass ist: Gieß die Beete (eine Kanne hält ${zhDauerText(ZH.wasser.dauer)}) oder stell einen <b>Wasserspender</b> auf (Bauen → Wasser) – ` +
    'der gießt die Beete in seiner Nähe von selbst, auch wenn du nicht spielst. ' +
    'Reifes erntest du hier oder direkt am Beet; die Ernte liegt im Vorrat (Angeln &amp; Kochen). Mit jeder Ernte steigt deine Gartenstufe.</p>' +
    zhGartenStufeHtml(Z) +
    `<div class="zh-saaten">${chips}</div><ul class="zh-beete">${rows}</ul>` +
    (reif ? '<button type="button" class="zh-knopf" data-zh="alleernten">Alles ernten</button> ' : '') +
    (durst ? `<button type="button" class="zh-knopf zh-giess" data-zh="allegiessen">Alle gießen (${durst})</button> ` : '') +
    (frei ? `<button type="button" class="zh-knopf zh-zweit" data-zh="allesaeen" ${saatN ? '' : 'disabled'}>${!saatN ? `Keine ${zsName(C.id)} mehr` : `${frei > 1 ? (saatN < frei ? `${saatN} freie Beete: ` : 'Alle freien Beete: ') + zhEsc(C.name) : `${zhEsc(C.name)} säen`} (${zsSamenText(saatN)})`}</button>` : '') +
    '<p class="hint-text">Gekocht wird an der Kochstelle neben dem Garten – oder an jeder anderen Kochstelle und an deinem Lagerfeuer. ' +
    'Nur mit Gemüse aus dem Garten: Gemüsesuppe, Ofenfisch mit Kartoffeln, Kürbiseintopf, Sonnenbeerenkuchen und vier Rezepte mit den neuen Saaten.</p>' +
    `<p class="hint-text">Zum Säen brauchst du einen Samen je Beet. ${zsWo} Jede Ernte gibt 1–2 Samen zurück.</p>` +
    '<p class="hint-text">Beete und Schmuck versetzt du im Tal mit „Bauen“ (oben links).</p>' +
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
  } else if (z === 'saeen') m = zhSaeen(Number(b.dataset.i), ZH.saatBy[b.dataset.c] ? b.dataset.c : zhState(p).wahl);
  else if (z === 'ernten') m = zhErnten(Number(b.dataset.i));
  else if (z === 'giessen') m = zhGiessen(Number(b.dataset.i));
  else if (z === 'allegiessen') m = zhAllesGiessen();
  else if (z === 'alleernten') m = zhAllesErnten().join(' · ');
  else if (z === 'allesaeen') m = zhAllesSaeen(zhState(p).wahl);
  else if (z === 'beetkauf') m = zhBeetBauen();
  else return false;
  zh.gmsg = m ? { t: m, at: Date.now() } : null;
  if (m) zhMsg(m, /^(Gesät|Geerntet|Gebaut|Gegossen)/.test(m) ? 'level' : 'warn');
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
// Rahmen je Gartenstufe (roof, Teil 5): Holz, ab Stufe 4 Stein, ab Stufe 8 heller Sandstein mit goldenen Kappen
const ZH_RAHMEN = {
  '': { wand: '#8a6038' },
  stein: { wand: '#8e8a80', oben: '#a8a498', pfosten: '#7a766c', fuge: '#5e5a52' },
  edel: { wand: '#d8cfba', oben: '#e8e0cc', pfosten: '#c8bea6', fuge: '#a89e88', kappe: '#d8b060' }
};
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhbeet = (ctx, pr) => {
    const R = ZH_RAHMEN[(pr && pr.roof) || ''] || ZH_RAHMEN[''];
    const holz = R.wand;
    box(ctx, -48, 6, 96, 9, 1.5, darker(holz, 0.22));
    box(ctx, -48, -15, 96, 22, 2, R.oben || holz);
    box(ctx, -44, -11.5, 88, 16, 1.5, '#4a3222');
    for (const x of [-30, -14, 2, 18, 34]) box(ctx, x - 6, -9.5, 12, 1.4, 0.6, '#3a2618');
    if (R.fuge) {
      box(ctx, -48, 10.2, 96, 0.8, 0.2, R.fuge);
      for (let x = -40; x < 44; x += 16) box(ctx, x, 6, 0.8, 4.2, 0.2, R.fuge);
      for (let x = -32; x < 44; x += 16) box(ctx, x, 11, 0.8, 4, 0.2, R.fuge);
    }
    for (const x of [-48, 43]) box(ctx, x, -16, 5, 30, 1, R.pfosten || darker(holz, 0.12));
    box(ctx, -48, -15, 96, 2, 1, lighter(R.oben || holz, 0.14));
    if (R.kappe) for (const x of [-45.5, 45.5]) dot(ctx, x, -16.5, 3, 1.8, R.kappe);
  };
  PROP_BOUNDS.zhbeet = { x: -51, y: -19, w: 102, h: 36 };
}
// --- 3D: Hochbeet (Schmuck) und Pflanzen (feste Figuren über V3.extra wie die Statuen) ----------------------------------
if (typeof PROP3 !== 'undefined') {
  PROP3.zhbeet = function (b, M, pr) {
    const R = ZH_RAHMEN[(pr && pr.roof) || ''] || ZH_RAHMEN[''];
    const holz = R.wand;
    const o = R.oben ? { top: R.oben, topK: 0.5 } : {};
    // eine Viertelkachel nach Süden: Schmuck steht in 3D um so viel nördlich seines Ankers, das Beet genau auf seinen Kacheln
    const z = 0.25;
    for (const sz of [-1, 1]) b.add(wbox(2.92, 0.24, 0.12, 0.02), holz, { parent: M, p: [0, 0.12, z + sz * 0.42], shade: 0.25, ...o });
    for (const sx of [-1, 1]) b.add(wbox(0.12, 0.24, 0.96, 0.02), holz, { parent: M, p: [sx * 1.4, 0.12, z], shade: 0.25, ...o });
    b.add(wbox(2.7, 0.18, 0.74, 0.02), '#4a3222', { parent: M, p: [0, 0.09, z] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.add(wbox(0.15, 0.3, 0.15, 0.02), R.pfosten || darker(holz, 0.16), { parent: M, p: [sx * 1.4, 0.15, z + sz * 0.42] });
      if (R.kappe) b.add(sphere3(0.06, 8, 6), R.kappe, { parent: M, p: [sx * 1.4, 0.33, z + sz * 0.42], shine: 0.9 });
    }
    // Stein: Fugen auf der Südseite
    if (R.fuge) {
      b.add(tinyBox(2.8, 0.012, 0.01), R.fuge, { parent: M, p: [0, 0.13, z + 0.482], mat: 'detail' });
      for (let k = 0; k < 6; k++) b.add(tinyBox(0.012, 0.11, 0.01), R.fuge, { parent: M, p: [-1.15 + k * 0.46 + (k % 2) * 0.1, k % 2 ? 0.07 : 0.19, z + 0.482], mat: 'detail' });
    }
  };
}
if (typeof PROP_CASTER3 !== 'undefined') PROP_CASTER3.zhbeet = [0.25, 0.75, 0.15];
const ZH_BEET3_Y = 0.18;
// Pflanzen und Erde kommen seit 16.54 aus zuhause-pflanzen.js (zhPflanze3, in 2D zpZeichne2); in 3D über V3.extra wie
// die Statuen (zhShowUpdate)
if (typeof syncPlayer3 === 'function') {
  const _zhSyncPlayer3b = syncPlayer3;
  // eslint-disable-next-line no-global-assign
  syncPlayer3 = function (p, dt) {
    if (p && p.zhPfl) return zhPflanze3(p);
    return _zhSyncPlayer3b(p, dt);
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
    a: () => `In deinem Zuhause (ab Stufe ${ZH.minLevel}) liegt neben dem Haus ein <b>Gemüsegarten</b> mit acht Hochbeeten, zwölf weitere baust du dir dazu. ` +
      'Zum Säen brauchst du <b>Samen</b>: Ein paar liegen zum Start bereit, neue verkauft die <b>Gärtnerin</b> in jeder Stadt, und jede Ernte gibt 1–2 zurück. ' +
      'Am freien Beet tippst du oben links auf die Samentüte – oder du säst im Charakterfenster unter „Zuhause“ alle freien Beete auf einmal. ' +
      'Es wächst in Minuten: ' + ZH.saat.map((c) => `${c.name} ${zhDauerText(c.min * 60000)}`).join(', ') + ' – aber nur, solange die Erde nass ist. ' +
      `<b>Gießen</b> kannst du am Beet oder im Reiter (eine Kanne hält ${zhDauerText(ZH.wasser.dauer)}); ein <b>Wasserspender</b> (Bauen → Wasser: Regentonne, ` +
      'Wasserspender, Sprühbrunnen) gießt alle Beete in seiner Nähe von selbst, auch wenn du nicht spielst. Über jedem Beet steht, was wächst und wie lange noch. ' +
      'Reifes erntest du im Reiter oder am Beet; manchmal gibt es eine gute Ernte mit einem Stück mehr. Mit jeder Ernte steigt deine <b>Gartenstufe</b> ' +
      '(1–10): Alles wächst schneller (bis 30 %), du erntest mehr je Beet und öfter eine gute Ernte, dazu kommen die Beete 7 und 8, Rahmen aus Stein und ' +
      'edle Rahmen, neue Saaten (Erdbeeren, Tomaten, Mais, Sonnenblumen), Vogelscheuche und Bienenstock zum Aufstellen. Die Beete 9 bis 20 baust du ' +
      'mit Gold, und im Tal versetzt du alle Beete mit „Bauen“, wohin du willst. Die Ernte liegt im Vorrat und kommt in die ' +
      'Gartenrezepte, etwa <b>Gemüsesuppe</b>, <b>Ofenfisch mit Kartoffeln</b>, <b>Kürbiseintopf</b>, <b>Sonnenbeerenkuchen</b>, <b>Tomatensuppe</b> und <b>Erdbeertorte</b> – gekocht wird gleich ' +
      'an der Kochstelle neben dem Garten oder an jeder anderen Kochstelle und am Lagerfeuer.',
    k: 'garten gemüse gemuese beet beete hochbeet säen saeen saat saatgut ernten ernte möhre möhren zwiebel kartoffel kürbis sonnenbeeren kräuter anbauen pflanzen wachsen gartenstufe gießen giessen wasser wasserspender trocken nass'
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
// seit 16.55 dürfen auch Freunde zu Besuch kommen (Einladung aus der Freundesliste, zhFreundEinladen): Gast und Gastgeber
// prüfen jeweils die eigene Gruppe oder die eigene Freundesliste
const zhIstFreund = (name) => typeof isFriend === 'function' && !!game.player && isFriend(name);
const zhDarf = (name) => zhInGruppe(name) || zhIstFreund(name);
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
    return { tro: D ? D.tro : [], warte: null, st: D ? D.st : null, beet: D ? D.beet : [], body: B.body, dk: D ? D.dk : null, gs: D ? D.gs : 1, lage: D ? D.lage : null, plus: D ? D.plus || 0 : 0,
      land: D ? D.land || 0 : 0, frei: D ? D.frei || [] : [], mine: D ? D.mine || 0 : 0 };
  }
  const Z = zhState(p);
  const bosse = zhBosse();
  const tro = zhTro(p);
  return { tro: bosse.map((id) => (tro.includes(id) ? id : '')), warte: bosse, st: Z.st ? Z.st.k : null, beet: ZH.beete ? Z.beet : [], body: p, dk: Z.dk, gs: ZH.deko ? zhGs(Z) : 1, lage: Z.lage, plus: Z.plus || 0,
    land: Z.land || 0, frei: Z.frei || [], mine: Z.mine ? Z.mine.st : 0 };
}

// --- Gastgeber ---------------------------------------------------------------------------------------------------------
// Stand für Gäste (zhd) und eine Kennung ohne die weiterlaufenden Restzeiten (neu schicken nur bei Änderungen)
function zhBesuchStand(p) {
  const Q = zhQuelle(p, null);
  const now = Date.now();
  const st = Q.st ? Object.assign({}, Q.st) : 0;
  // Teil 5: Einrichtung, Garten- und Wohnstufe (ältere Fassungen lesen das nicht und zeigen die Grundausstattung)
  const dk = Q.dk && Object.keys(Q.dk).length ? Object.assign({}, Q.dk) : 0;
  const ws = ZH.deko ? zhWs(p) : 1;
  return {
    // seit 16.53 je Beet dazu, wie lange es noch nass ist (Sekunden, -1: Wasserspender)
    // seit 16.57: gekauftes Land, gerodete Bäume und Steine, Stufe der Goldmine
    d: { k: 'zhd', tro: Q.tro, st, beet: Q.beet.map((b) => (b ? zhBeetGast(b, now) : 0)), dk, gs: Q.gs || 1, ws, lage: Q.lage && Object.keys(Q.lage).length ? Q.lage : 0, plus: Q.plus || 0,
      land: Q.land || 0, frei: Q.frei.length ? Q.frei : 0, mine: Q.mine || 0 },
    sig: JSON.stringify([Q.tro, st, Q.beet.map((b) => (b ? b.c + ':' + b.t + ':' + (b.gz ? 'z' : b.w || 0) : 0)), dk, Q.gs || 1, ws, Q.lage || 0, Q.plus || 0, Q.land || 0, Q.frei.length, Q.mine || 0])
  };
}
function zhBeetGast(b, now) {
  const S = zhBeetStand(b, now);
  return [b.c, Math.round(S.rest / 1000), b.d || 0, b.gz ? -1 : Math.round(S.wRest / 1000)];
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
// Freunde im Kanal (seit 16.55, ohne einen selbst)
function zhFreundeOnline() {
  const p = game.player;
  if (!p || !Array.isArray(p.friends) || typeof netOnline !== 'function' || !netOnline() || typeof onlinePlayer !== 'function') return [];
  const out = [];
  for (const f of p.friends) {
    const on = f && f.n !== p.name ? onlinePlayer(f.n) : null;
    if (on) out.push({ name: f.n, pid: on.pid, rp: on.rp });
  }
  return out;
}
// Einen Freund einladen (seit 16.55, Knopf „Einladen“ in der Freundesliste): wie „Gruppe einladen“, nur für diesen einen
// Freund und ohne gemeinsame Gruppe. Selbst geht man dabei nach Hause, wenn man noch nicht dort ist.
function zhFreundEinladen(name, sag) {
  const p = game.player;
  const nein = (t) => {
    if (typeof sag === 'function') sag(t);
    else zhMsg(t, 'warn');
    return false;
  };
  if (!p) return false;
  if (p.level < ZH.minLevel) return nein(`Dein Zuhause wartet ab Stufe ${ZH.minLevel} auf dich.`);
  const on = typeof onlinePlayer === 'function' && typeof netOnline === 'function' && netOnline() ? onlinePlayer(name) : null;
  if (!on) return nein(`${name} ist gerade nicht in deinem Kanal.`);
  if (!zhDarf(name)) return nein(`${name} ist weder in deiner Gruppe noch in deiner Freundesliste.`);
  const now = Date.now();
  if (now - (zh.freundAt.get(name) || 0) < ZH.besuch.einladen) return nein('Die Einladung ist gerade erst unterwegs.');
  const daheim = !zh.besuch && zhSlotAt(p.x, p.y) === zhSlotOf(p.name);
  if (!daheim) {
    const why = zhBlock(p);
    if (why) return nein(why);
    zh.besuch = null;
    zh.showKey = '';
    if (!zhEnter()) return nein('Einen Moment …');
  }
  zh.freundAt.set(name, now);
  netSocial(on.pid, { k: 'zhb' });
  zhMsg(`Zuhause · Einladung an ${name} geschickt.`, 'level');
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
  if (!on) {
    zhMsg(`${name} ist nicht mehr im Kanal.`, 'warn');
    return false;
  }
  if (!zhDarf(name)) {
    zhMsg(`${name} ist weder in deiner Gruppe noch in deiner Freundesliste.`, 'warn');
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
      // Restzeit statt Zeitpunkt: so stört keine falsch gehende Uhr; Wachstum mit der Gartenstufe (Teil 5)
      const dm = Number.isFinite(e[2]) && e[2] >= c.min * 0.5 && e[2] < c.min ? e[2] : c.min;
      const dauer = dm * 60000;
      const g = dauer - Math.max(0, Math.min(dauer, e[1] * 1000));
      // seit 16.53 mit Wasser (ältere Fassungen ohne Gießen: wächst einfach weiter)
      const o = { c: c.id, t: now - g, g, u: now };
      if (Number.isFinite(e[3]) && e[3] >= 0) o.w = now + Math.min(ZH.wasser.dauer, e[3] * 1000);
      else o.gz = 1;
      if (dm < c.min) o.d = dm;
      beet.push(o);
    }
  }
  // Teil 5: nur bekannte Plätze und Stücke
  const dk = {};
  if (ZH.deko && d.dk && typeof d.dk === 'object' && !Array.isArray(d.dk)) {
    for (const P of ZH.deko) {
      const id = d.dk[P.id];
      if (typeof id === 'string' && P.st.some((x) => x.id === id)) dk[P.id] = id;
    }
  }
  const gs = ZH.gstufe && Number.isInteger(d.gs) && d.gs >= 1 && d.gs <= ZH.gstufe.length ? d.gs : 1;
  const ws = ZH.wohn && Number.isInteger(d.ws) && d.ws >= 1 && d.ws <= ZH.wohn.length ? d.ws : 1;
  // Teil 6: Lage der Beete und des Schmucks, gebaute Beete
  const lage = zhLagePruefen(d.lage);
  const plus = ZH.beete && Number.isInteger(d.plus) && d.plus >= 0 ? Math.min(d.plus, ZH.beete.extra.length) : 0;
  const on = onlinePlayer(name);
  B.pid = pid;
  B.body = zhKoerper(on && on.rp, B.body);
  // seit 16.57 (zuhause-land.js, zuhause-mine.js)
  const land = typeof zlLandPruefen === 'function' ? zlLandPruefen(d.land) : 0;
  const frei = typeof zlFreiPruefen === 'function' ? zlFreiPruefen(d.frei) : [];
  const mine = Number.isInteger(d.mine) && d.mine >= 1 && d.mine <= 10 ? d.mine : 0;
  B.dat = { tro, st: Object.keys(st).length ? st : null, beet, at: now, dk, gs, ws, lage, plus, land, frei, mine };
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
    const h = zhGruppeOnline().concat(zhFreundeOnline()).find((m) => zhSlotOf(m.name) === s);
    if (h) zh.besuch = { name: h.name, s, pid: h.pid, dat: null, body: zhKoerper(h.rp), ask: 0, aus: 0 };
  }
  const B = zh.besuch;
  if (B) {
    if (s !== B.s) {
      zh.besuch = null;
      zh.showKey = '';
    } else if (!zhDarf(B.name)) {
      // nicht mehr in derselben Gruppe (und kein Freund): nach kurzer Zeit zurück nach draußen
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
    if (!rp || !zhDarf(name) || (now - g.at > ZH.besuch.frist && zhSlotAt(rp.x, rp.y) !== own)) {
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
  if (!name || name === p.name || !zhDarf(name)) return;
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
    '<p class="hint-text">Freunde lädst du in der Freundesliste ein (Taste G → Freunde → Einladen), auch ohne Gruppe.</p>' +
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
      'genau dorthin, wo jede und jeder losgegangen ist. Freunde lädst du auch ohne Gruppe ein: Freundesliste (Taste G) → ' +
      '<b>Einladen</b> neben einem Freund, der im Kanal ist. Nach Hause reist du am schnellsten mit dem Haus-Knopf unten an der Karte.',
    k: 'besuch besuchen einladen einladung gast gäste gruppe zuhause zeigen freunde mitnehmen'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => 'In einer Gruppe kannst du die anderen zu dir nach Hause einladen – Charakterfenster → Zuhause → Gruppe einladen.', ZH.minLevel]);
}

// === Teil 5 (seit 16.49): Einrichten, Wohnstufe, Gartenstufe ===========================================================
// Einrichten: Im Haus gibt es acht Plätze (Teppich, Bett, Tisch, Regal, Rückwand, linke Wand, die beiden vorderen Ecken),
// draußen drei (die Kübel neben der Tür, die Wiese am Teich, der Rand des Gemüsegartens). Für jeden Platz gibt es Stücke
// zur Wahl: die alten Möbel als Grundausstattung, dazu Stücke für Gold, manche erst ab einer Wohn- oder Gartenstufe.
// Gekauftes behält man und stellt es jederzeit wieder auf (Reiter „Zuhause“ → Einrichten; im Tal zeigt die Anzeige oben
// links den Platz, vor dem man steht, mit „Einrichten“).
// Wohnstufe: Jedes Stück bringt Gemütlichkeit (♥), dazu die angezogene Puppe (+1) und jede Trophäe (+1). Die Summe
// ergibt die Wohnstufe 1–6 (Schlicht bis Märchenhaft). Wer sich im eigenen Bett ausruht, ist eine Stunde Spielzeit lang
// „Ausgeruht“: mehr Erfahrung und ab Wohnstufe 2 mehr Leben, je nach Wohnstufe beim Ausruhen; dazu volles Leben und Mana.
// Gartenstufe: Jede Ernte gibt Garten-Erfahrung (mehr bei Saaten, die länger wachsen). Die Stufen 1–10 bringen
// schnelleres Wachstum, mehr Ernte, öfter eine gute Ernte, die Beete 7 und 8, Rahmen aus Stein und edle Rahmen,
// Vogelscheuche und Bienenstock.
// Darstellung: Die Möbel kommen weiter aus HOUSE_ROOMS.heim.furn – für jedes Tal kurz dessen eigene Liste (zhFurnFor; in
// 3D beim Bauen über house3Open, in 2D über collectWorldObjects und das Raumbild). Kübel, Schmuck und Beetrahmen sind
// Schmuck (w.props), den zhDekoAnwenden umstellt; in 3D baut zhRebake3 danach nur die betroffenen Blöcke neu.
// Besuch: Der Gastgeber schickt mit dem Stand Einrichtung, Garten- und Wohnstufe mit (zhd: dk, gs, ws).
// Spielstand: p.zuhause.dk = { Platz: Stück } (fehlt: Grundausstattung), hab = ['Platz:Stück' …] (gekauft), wsMax
// (höchste erreichte Wohnstufe), gxp (Garten-Erfahrung), ruhe (Sekunden ausgeruht), ruheS (Wohnstufe beim Ausruhen).

// Plätze und Stücke: g = Gemütlichkeit, preis in Gold (ohne: Grundausstattung), ws/gs = nötige Wohn-/Gartenstufe.
// nah: so nah (Kacheln) zeigt die Anzeige oben links den Platz; r: halbe Breite und Länge, ab deren Rand gemessen wird.
// Drinnen: Lage im Haus (Kacheln ab der linken oberen Ecke) und Möbel (FURN3/FURN2), draußen: Kübel oder Schmuck.
ZH.deko = [
  { id: 'teppich', name: 'Teppich', drin: [4.0, 3.0, 0], nah: 0.9, st: [
    { id: 'rot', name: 'Roter Teppich', kind: 'teppich', g: 1 },
    { id: 'blau', name: 'Blauer Rundteppich', kind: 'zhteppich_blau', g: 2, preis: 1200 },
    { id: 'fell', name: 'Fellteppich', kind: 'zhteppich_fell', g: 3, preis: 8000, ws: 2 },
    { id: 'pracht', name: 'Prachtteppich', kind: 'zhteppich_pracht', g: 5, preis: 150000, ws: 4 }] },
  { id: 'bett', name: 'Bett', drin: [6.6, 3.35, 0], r: [0.45, 0.8], nah: 0.9, st: [
    { id: 'schlicht', name: 'Schlichtes Bett', kind: 'bett', g: 1 },
    { id: 'flicken', name: 'Bett mit Flickendecke', kind: 'zhbett_flicken', g: 2, preis: 2500 },
    { id: 'himmel', name: 'Himmelbett', kind: 'zhbett_himmel', g: 5, preis: 60000, ws: 3 }] },
  { id: 'tisch', name: 'Tisch', drin: [2.6, 3.3, 0], nah: 1.1, st: [
    { id: 'schlicht', name: 'Schlichter Tisch', kind: 'tisch', g: 1 },
    { id: 'gedeckt', name: 'Gedeckter Tisch', kind: 'zhtisch_gedeckt', g: 2, preis: 1800 },
    { id: 'fest', name: 'Festtafel', kind: 'zhtisch_fest', g: 4, preis: 40000, ws: 3 }] },
  { id: 'regal', name: 'Regal', drin: [4.4, 1.0, 0], nah: 1.0, st: [
    { id: 'buecher', name: 'Bücherregal', kind: 'regal', g: 1 },
    { id: 'alchemie', name: 'Alchemieregal', kind: 'zhregal_alchemie', g: 3, preis: 3000 },
    { id: 'schatz', name: 'Schatzregal', kind: 'zhregal_schatz', g: 4, preis: 200000, ws: 4 }] },
  { id: 'wand', name: 'Rückwand', drin: [5.9, 0.98, 0], nah: 1.0, st: [
    { id: 'kraeuter', name: 'Kräuterbord', kind: 'kraeuter', g: 1 },
    { id: 'bild', name: 'Gemälde', kind: 'zhwand_bild', g: 2, preis: 1500 },
    { id: 'wandteppich', name: 'Wandteppich', kind: 'zhwand_teppich', g: 2, preis: 2800 },
    { id: 'wappen', name: 'Wappen', kind: 'zhwand_wappen', g: 3, preis: 10000, ws: 2 }] },
  { id: 'ecke', name: 'Linke Wand', drin: [1.25, 2.4, 0], nah: 1.0, st: [
    { id: 'fass', name: 'Fass', kind: 'fass', g: 1 },
    { id: 'pflanze', name: 'Zimmerpflanze', kind: 'zhecke_pflanze', g: 2, preis: 600 },
    { id: 'zitrone', name: 'Zitronenbäumchen', kind: 'zhecke_zitrone', g: 3, preis: 7000, ws: 2 }] },
  { id: 'vornlinks', name: 'Ecke vorn links', drin: [1.3, 4.45, 0.1], nah: 1.0, st: [
    { id: 'kiste', name: 'Kiste', kind: 'kiste', g: 1 },
    { id: 'truhe', name: 'Truhe', kind: 'zhtruhe', g: 2, preis: 1600 },
    { id: 'leuchter', name: 'Kerzenleuchter', kind: 'zhleuchter', g: 3, preis: 9000, ws: 2 }] },
  { id: 'vornrechts', name: 'Ecke vorn rechts', drin: [6.7, 4.65, 0], nah: 1.0, st: [
    { id: 'krug', name: 'Krüge', kind: 'krug', g: 1 },
    { id: 'vase', name: 'Blumenvase', kind: 'zhvase', g: 2, preis: 500 },
    { id: 'sessel', name: 'Lesesessel', kind: 'zhsessel', g: 3, preis: 35000, ws: 3 }] },
  { id: 'kuebel', name: 'Kübel an der Tür', st: [
    { id: 'blumen', name: 'Blumenkasten', g: 1 },
    { id: 'farn', name: 'Farn im Baumstumpf', g: 1, preis: 400 },
    { id: 'tanne', name: 'Tännchen im Bottich', g: 2, preis: 900 },
    { id: 'pilz', name: 'Leuchtpilze', g: 2, preis: 6000, ws: 2 },
    { id: 'palme', name: 'Palme im Topf', g: 3, preis: 30000, ws: 3 }] },
  // seit 16.50 (Teil 6): fünf Schmuckplätze draußen, jeder mit allen Stücken; wo sie stehen, bestimmt man im Bauen-Modus
  ...['schmuck', 'beetrand', 'zier1', 'zier2', 'zier3'].map((id, k) => ({
    id, name: `Schmuck ${k + 1}`, ws: [0, 0, 2, 3, 4][k] || undefined, st: [
      { id: 'leer', name: 'Wiese', g: 0 },
      { id: 'tonne', name: 'Regentonne', g: 1, preis: 800 },
      { id: 'laterne', name: 'Gartenlaterne', g: 2, preis: 1500 },
      { id: 'vogel', name: 'Vogeltränke', g: 2, preis: 2000 },
      { id: 'bank', name: 'Gartenbank', g: 2, preis: 2500 },
      { id: 'scheuche', name: 'Vogelscheuche', g: 2, preis: 4000, gs: 2 },
      { id: 'rosen', name: 'Rosenbogen', g: 3, preis: 9000, ws: 2 },
      { id: 'uhr', name: 'Sonnenuhr', g: 3, preis: 12000, ws: 2 },
      { id: 'bienen', name: 'Bienenstock', g: 3, preis: 12000, gs: 4 },
      { id: 'brunnen', name: 'Zierbrunnen', g: 5, preis: 250000, ws: 4 }]
  }))
];
ZH.dekoDraussen = ['schmuck', 'beetrand', 'zier1', 'zier2', 'zier3'];
ZH.dkPlatz = {};
ZH.dkKauf = {};
for (const P of ZH.deko) {
  ZH.dkPlatz[P.id] = P;
  for (const S of P.st) if (S.preis) ZH.dkKauf[P.id + ':' + S.id] = S;
}
// draußen: Standardplatz der Schmuckplätze (linke obere Kachel ab der Mitte des Tals); seit 16.50 versetzbar (Teil 6)
ZH.dekoAussen = { schmuck: { t: [6, -6] }, beetrand: { t: [-20, 1] }, zier1: { t: [-6, -6] }, zier2: { t: [4, 9] }, zier3: { t: [-21, -8] } };
// Wohnstufen: ab so viel Gemütlichkeit, Wirkung von „Ausgeruht“ (Anteil mehr Erfahrung und mehr Leben)
ZH.wohn = [
  { n: 1, name: 'Schlicht', ab: 0, xp: 0.02, hp: 0 },
  { n: 2, name: 'Wohnlich', ab: 12, xp: 0.03, hp: 0.01 },
  { n: 3, name: 'Gemütlich', ab: 20, xp: 0.04, hp: 0.02 },
  { n: 4, name: 'Behaglich', ab: 29, xp: 0.06, hp: 0.03 },
  { n: 5, name: 'Prächtig', ab: 38, xp: 0.08, hp: 0.04 },
  { n: 6, name: 'Märchenhaft', ab: 47, xp: 0.1, hp: 0.05 }
];
ZH.ruhe = { dauer: 3600 };
// Gartenstufen: ab so viel Garten-Erfahrung (Stufe 1–10), was jede neue Stufe bringt, Erfahrung je Ernte
ZH.gstufe = [0, 30, 80, 150, 250, 380, 540, 740, 980, 1260];
ZH.gstufeNeu = {
  2: '10 % schneller wachsen · Vogelscheuche · Erdbeeren · Beet 9 bauen', 3: 'Beet 7 · Tomaten · Beet 10 bauen', 4: 'Steinrahmen für die Beete · Bienenstock · Beet 11 bauen',
  5: '+1 Ernte je Beet · Mais · Beet 12 bauen', 6: '20 % schneller wachsen · Beet 8 · Beet 13 bauen', 7: 'öfter eine gute Ernte · Sonnenblumen · Beet 14 bauen',
  8: 'edle Rahmen für die Beete · Beete 15 und 16 bauen', 9: '30 % schneller wachsen · Beete 17 und 18 bauen', 10: '+2 Ernte je Beet · Beete 19 und 20 bauen'
};
// seit 16.53 (Minuten statt Stunden) weniger Erfahrung je Ernte: kurze Saaten bringen beim Dabeibleiben am meisten
for (const [id, x] of [['kraeuter', 1], ['moehren', 1], ['zwiebeln', 2], ['kartoffeln', 3], ['beeren', 4], ['kuerbis', 6]]) if (ZH.saatBy[id]) ZH.saatBy[id].gxp = x;

const zhGold = (n) => Math.round(n).toLocaleString('de-DE');
const zhPct = (k) => `${Math.round(k * 100)} %`;
// Stück auf einem Platz (unbekannt oder leer: die Grundausstattung)
function zhDkStueck(platz, id) {
  const P = ZH.dkPlatz[platz];
  if (!P) return null;
  return (id && P.st.find((S) => S.id === id)) || P.st[0];
}
// Gehört das Stück einem? Die Grundausstattung immer, sonst wenn gekauft
function zhDkHat(Z, platz, id) {
  const S = zhDkStueck(platz, id);
  return !!S && S.id === id && (!S.preis || Z.hab.includes(platz + ':' + id));
}
// Spielstand prüfen (aus zhState)
function zhDekoPruefen(Z) {
  if (!Array.isArray(Z.hab)) Z.hab = [];
  if (Z.hab.length > 160 || Z.hab.some((k) => !ZH.dkKauf[k])) Z.hab = Z.hab.filter((k, i, a) => typeof k === 'string' && ZH.dkKauf[k] && a.indexOf(k) === i).slice(0, 160);
  // Teil 6: Lage im Tal und gebaute Beete
  Z.lage = zhLagePruefen(Z.lage);
  Z.plus = Number.isInteger(Z.plus) && Z.plus >= 0 ? Math.min(Z.plus, ZH.beete.extra.length) : 0;
  if (!Z.dk || typeof Z.dk !== 'object' || Array.isArray(Z.dk)) Z.dk = {};
  for (const k of Object.keys(Z.dk)) {
    const P = ZH.dkPlatz[k];
    const id = Z.dk[k];
    if (!P || typeof id !== 'string' || !zhDkHat(Z, k, id) || id === P.st[0].id) delete Z.dk[k];
  }
  Z.wsMax = Number.isInteger(Z.wsMax) && Z.wsMax >= 1 ? Math.min(Z.wsMax, ZH.wohn.length) : 1;
  // Garten-Erfahrung: bestehende Spielstände beginnen mit dem, was sie schon geerntet haben
  if (!Number.isFinite(Z.gxp) || Z.gxp < 0) Z.gxp = (Number.isInteger(Z.ernten) ? Z.ernten : 0) * 6;
  Z.gxp = Math.min(Math.round(Z.gxp), 1e9);
  Z.ruhe = Number.isFinite(Z.ruhe) && Z.ruhe > 0 ? Math.min(Math.round(Z.ruhe), ZH.ruhe.dauer) : 0;
  Z.ruheS = Number.isInteger(Z.ruheS) && Z.ruheS >= 1 ? Math.min(Z.ruheS, ZH.wohn.length) : 1;
}

// --- Stufen ------------------------------------------------------------------------------------------------------------
// Gemütlichkeit: Einrichtung, Puppe, Trophäen
function zhGemuet(p) {
  const Z = zhState(p);
  let g = 0;
  for (const P of ZH.deko) g += zhDkStueck(P.id, Z.dk[P.id]).g;
  const tro = zhTro(p);
  const t = zhBosse().filter((id) => tro.includes(id)).length;
  const puppe = Z.st ? 1 : 0;
  return { g, puppe, tro: t, sum: g + puppe + t };
}
function zhWsVon(pts) {
  let n = 1;
  for (const W of ZH.wohn) if (pts >= W.ab) n = W.n;
  return n;
}
const zhWs = (p) => zhWsVon(zhGemuet(p).sum);
function zhGsVon(xp) {
  let n = 1;
  ZH.gstufe.forEach((ab, i) => { if (xp >= ab) n = i + 1; });
  return n;
}
const zhGs = (Z) => zhGsVon((Z && Z.gxp) || 0);
// was die Gartenstufe bringt
const zhWachsK = (gs) => (gs >= 9 ? 0.7 : gs >= 6 ? 0.8 : gs >= 2 ? 0.9 : 1);
const zhErtragPlus = (gs) => (gs >= 10 ? 2 : gs >= 5 ? 1 : 0);
const zhGutChance = (gs) => (gs >= 7 ? 0.35 : 0.2);
const zhBeeteFrei = (gs) => (gs >= 6 ? 8 : gs >= 3 ? 7 : 6);
const zhBeetAbStufe = (i) => (i >= 7 ? 6 : i >= 6 ? 3 : 1);
const zhRahmen = (gs) => (gs >= 8 ? 'edel' : gs >= 4 ? 'stein' : '');
// Wachstum in Minuten mit der Gartenstufe (beim Säen im Beet gemerkt)
const zhWachsZeit = (c, Z) => Math.round(c.min * zhWachsK(zhGs(Z)) * 10) / 10;
const zhRuheText = (W) => `+${zhPct(W.xp)} Erfahrung` + (W.hp ? ` · +${zhPct(W.hp)} Leben` : '');

// Funken (warm) oder ruhige Lichter (kühl) über einer Stelle – keine Ringe am Boden
function zhFunken(x, y, kalt) {
  if (typeof particles !== 'function') return;
  if (kalt) particles(x, y, { count: 14, color: ['#bfe0ff', '#e8f4ff', '#9ac8ff'], angle: -Math.PI / 2, spread: 1.2, speed: [10, 28], life: [0.9, 1.5], size: [1.4, 2.6], drag: 1.2, jitter: 14 });
  else particles(x, y, { count: 10, color: ['#ffe9a0', '#fff6d8', '#ffd34d'], angle: -Math.PI / 2, spread: 0.9, speed: [16, 42], life: [0.5, 0.9], size: [1.4, 2.4], drag: 1.4, jitter: 16 });
}
function zhTon(id, vol, alt) {
  if (typeof anTon === 'function') anTon(id, { vol }, alt);
}
// Garten-Erfahrung für eine Ernte; bei einer neuen Stufe kurz danach Banner und Meldung
function zhGartenXp(Z, c) {
  const alt = zhGs(Z);
  Z.gxp = Math.min(1e9, (Z.gxp || 0) + (c.gxp || 5));
  const neu = zhGs(Z);
  if (neu > alt) setTimeout(() => zhGartenAufstieg(neu), 400);
}
function zhGartenAufstieg(gs) {
  const p = game.player;
  const t = ZH.gstufeNeu[gs] || '';
  if (typeof ui !== 'undefined' && ui.banner) ui.banner(`Gartenstufe ${gs}`, t);
  zhMsg(`Dein Garten · Gartenstufe ${gs}${t ? ' · ' + t : ''}`, 'level');
  zhTon('stufe', 0.4, 'level');
  if (p && zhDrin(p)) zhFunken(p.x, feetY(p) - 24);
  zh.showKey = '';
  zh.key = '';
}
// Wohnstufe gestiegen? (jede Sekunde aus zhGartenTick und nach dem Einrichten) – Banner, Meldung mit den neuen Stücken
function zhWohnPruefen(p) {
  const Z = zhState(p);
  const ws = zhWs(p);
  if (ws <= Z.wsMax) return ws;
  const alt = Z.wsMax;
  Z.wsMax = ws;
  const W = ZH.wohn[ws - 1];
  const neu = [];
  for (const P of ZH.deko) for (const S of P.st) if (S.ws && S.ws > alt && S.ws <= ws) neu.push(S.name);
  if (typeof ui !== 'undefined' && ui.banner) ui.banner(`Wohnstufe ${ws} · ${W.name}`, `Ausgeruht: ${zhRuheText(W)}`);
  zhMsg(`Dein Zuhause · Wohnstufe ${ws} „${W.name}“${neu.length ? ' · Neu zum Einrichten: ' + neu.join(', ') : ''}`, 'level');
  zhTon('stufe', 0.45, 'level');
  if (zhDrin(p)) zhFunken(p.x, feetY(p) - 24);
  zh.key = '';
  if (typeof saveGame === 'function') saveGame();
  return ws;
}

// --- Einrichten --------------------------------------------------------------------------------------------------------
// Wo ein Platz im Tal s liegt (Pixel): im Haus die Lage des Möbels, draußen der Anker des Schmucks
// Anker (Kacheln ab der Mitte des Tals) und belegte Kacheln eines Stücks draußen – seit 16.50 nach der Lage im Tal s
// (s null: Standardplatz). Kübel: zwei Stück; Zierbrunnen: vier Kacheln, sonst eine
function zhDekoAnker(platz, id, s) {
  return (platz === 'kuebel' ? ['k0', 'k1'] : [platz]).map((k) => {
    const [tx, ty] = s == null ? zhLageStd(k) : zhLageVon(s, k);
    if (platz === 'kuebel') return { x: tx + 0.5, y: ty + 0.4, blk: [[tx, ty]] };
    if (id === 'brunnen') return { x: tx + 1, y: ty + 1.25, blk: [[tx, ty], [tx + 1, ty], [tx, ty + 1], [tx + 1, ty + 1]] };
    return { x: tx + 0.5, y: ty + 0.75, blk: [[tx, ty]] };
  });
}
function zhPlatzAt(s, platz, id) {
  const R = zhRect(s);
  const P = ZH.dkPlatz[platz];
  if (P.drin) {
    const o = zhHausEcke(s);
    return { x: (o.x + P.drin[0]) * TILE, y: (o.y + P.drin[1]) * TILE };
  }
  const A = zhDekoAnker(platz, id, s)[0];
  return { x: (R.cx + A.x) * TILE, y: (R.cy + A.y) * TILE };
}
// Stück aufstellen (gekauft oder Grundausstattung) oder kaufen und aufstellen; gibt die Meldung zurück
function zhEinrichten(platz, id) {
  const p = game.player;
  if (!p) return '';
  const Z = zhState(p);
  const P = ZH.dkPlatz[platz];
  const S = P && P.st.find((x) => x.id === id);
  if (!S) return '';
  if (P.ws && Z.wsMax < P.ws) return `${P.name} – ab Wohnstufe ${P.ws}`;
  if (zhDkStueck(platz, Z.dk[platz]).id === id) return '';
  const hat = zhDkHat(Z, platz, id);
  if (!hat) {
    if (S.ws && Z.wsMax < S.ws) return `${S.name} – ab Wohnstufe ${S.ws}`;
    if (S.gs && zhGs(Z) < S.gs) return `${S.name} – ab Gartenstufe ${S.gs}`;
    if (!(p.gold >= S.preis)) return `Für ${S.name} reicht dein Gold nicht (${zhGold(S.preis)} Gold).`;
    p.gold -= S.preis;
    Z.hab.push(platz + ':' + id);
  }
  if (S === P.st[0]) delete Z.dk[platz];
  else Z.dk[platz] = id;
  zh.showKey = '';
  zh.key = '';
  // Funken am neuen Stück, wenn man gerade zu Hause ist, sonst an der Figur
  const s = zhSlotAt(p.x, p.y);
  const at = s >= 0 && s === zhSlotOf(p.name) && !zh.besuch ? zhPlatzAt(s, platz, id) : { x: p.x, y: feetY(p) };
  zhFunken(at.x, at.y - 22);
  zhTon(hat ? 'schwung_leicht' : 'gold', hat ? 0.25 : 0.35, 'coin');
  try { zhShowUpdate(); } catch (err) { /* nächster Takt */ }
  zhWohnPruefen(p);
  if (typeof saveGame === 'function') saveGame();
  return hat ? `Aufgestellt · ${S.name} (${P.name})` : `Gekauft und aufgestellt · ${S.name} (${P.name}) · −${zhGold(S.preis)} Gold`;
}
// Klick im Reiter: Stück wählen (beim Kaufen erst nachfragen), Ausruhen
function zhDekoKlick(b) {
  const z = b.dataset.zh;
  if (z === 'ruhen') {
    zhAusruhen();
    return true;
  }
  if (z !== 'deko') return false;
  const p = game.player;
  if (!p) return true;
  const platz = b.dataset.platz;
  const id = b.dataset.stueck;
  const S = ZH.dkPlatz[platz] && ZH.dkPlatz[platz].st.find((x) => x.id === id);
  if (!S) return true;
  const k = platz + ':' + id;
  if (S.preis && !zhDkHat(zhState(p), platz, id) && !(zh.dkFrage && zh.dkFrage.k === k && Date.now() - zh.dkFrage.at < 8000)) {
    zh.dkFrage = { k, at: Date.now() };
    return true;
  }
  zh.dkFrage = null;
  const m = zhEinrichten(platz, id);
  zh.dmsg = m ? { t: m, at: Date.now() } : null;
  if (m) zhMsg(m, /^(Gekauft|Aufgestellt)/.test(m) ? 'level' : 'warn');
  return true;
}
// Reiter „Zuhause“ öffnen und zu einer Karte (sel) blättern, einen Platz kurz hervorheben
function zhReiterZu(sel, platz) {
  if (typeof ui === 'undefined') return;
  ui.charTab = 'zuhause';
  const pc = document.getElementById('panelChar');
  if (pc && pc.hidden && typeof ui.toggle === 'function') ui.toggle('panelChar');
  else if (ui.renderCharPanel) ui.renderCharPanel();
  const body = document.getElementById('charBody');
  const card = body && body.querySelector(sel);
  if (!card) return;
  const el = (platz && card.querySelector(`[data-platz-reihe="${platz}"]`)) || card;
  zhBlaettern(body, el);
  if (platz && el !== card) {
    el.classList.remove('zh-hl');
    void el.offsetWidth;
    el.classList.add('zh-hl');
  }
}
const zhEinrichtenOeffnen = (platz) => zhReiterZu('.zh-deko', platz);
// Reiter nach einem Klick neu zeichnen, ohne dass er nach oben springt
function zhNeuZeichnen() {
  const b0 = document.getElementById('charBody');
  const top = b0 ? b0.scrollTop : 0;
  ui.renderCharPanel();
  const b1 = document.getElementById('charBody');
  if (b1 && top) b1.scrollTop = top;
}

// Welcher Platz ist nah (für die Anzeige oben links)? Im Haus die Möbel, draußen Kübel und Schmuck; Gäste sehen nur, was
// dort steht (leere Plätze nicht)
function zhPlatzNahe(p, s, B) {
  const dk = B ? (B.dat && B.dat.dk) || {} : zhState(p).dk;
  const h = typeof houseAt === 'function' ? houseAt(p.x, p.y) : null;
  const drin = !!h && h.zuhause === s;
  const fy = feetY(p);
  let best = null;
  for (const P of ZH.deko) {
    if (!!P.drin !== drin) continue;
    const S = zhDkStueck(P.id, dk[P.id]);
    if (B && S.id === 'leer') continue;
    const R = zhRect(s);
    if (P.ws && S.id === 'leer') continue;
    const pts = P.drin ? [zhPlatzAt(s, P.id, S.id)] : zhDekoAnker(P.id, S.id, s).map((A) => ({ x: (R.cx + A.x) * TILE, y: (R.cy + A.y) * TILE }));
    for (const at of pts) {
      // großes Möbel (Bett): ab dem Rand gemessen, damit man daneben stehen kann statt mitten davor
      const ex = P.r ? P.r[0] * TILE : 0;
      const ey = P.r ? P.r[1] * TILE : 0;
      const d = hyp(Math.max(0, Math.abs(p.x - at.x) - ex), Math.max(0, Math.abs(fy - at.y) - ey));
      if (d < (P.nah || 1.25) * TILE && (!best || d < best.d)) best = { platz: P.id, d, t: S.id === 'leer' ? `${P.name}: frei – hier kannst du etwas aufstellen` : `${P.name}: ${S.name}` };
    }
  }
  return best;
}

// --- Darstellung: Möbel je Tal, Schmuck, Blocker -----------------------------------------------------------------------
const ZH_FURN_START = HOUSE_ROOMS.heim.furn;
// Möbelliste aus einer Einrichtung (null oder nur Grundausstattung: die Liste von Teil 1)
function zhFurnBauen(dk) {
  if (!dk || !ZH.deko.some((P) => P.drin && dk[P.id] && zhDkStueck(P.id, dk[P.id]) !== P.st[0])) return ZH_FURN_START;
  const out = [['kamin', 2.0, 1.05, 0]];
  for (const P of ZH.deko) {
    if (!P.drin) continue;
    const S = zhDkStueck(P.id, dk[P.id]);
    out.push([S.kind, P.drin[0], P.drin[1], P.drin[2]]);
  }
  return out;
}
// was im Tal s gerade aufgestellt ist (zhDekoAnwenden)
function zhFurnFor(s) {
  const w = game.world;
  return (w && w.zhFurn && w.zhFurn[s]) || ZH_FURN_START;
}
// Einrichtung dk und Gartenstufe gs im Tal s zeigen: Möbel, Kübel, Schmuck, Beetrahmen und Blocker umstellen, in 3D die
// betroffenen Blöcke neu bauen. Läuft viermal je Sekunde (zhShowUpdate) und tut nur etwas, wenn sich etwas geändert hat.
function zhDekoAnwenden(s, dk, gs, lage, plus) {
  const w = game.world;
  const ZP = w && w.zhProps && w.zhProps[s];
  if (!ZP) return;
  dk = dk || {};
  lage = lage || {};
  plus = plus || 0;
  const rahmen = zhRahmen(gs || 1);
  // Teil 6: Lage, gebaute Beete und das Stück, das man gerade versetzt (es ist dann „hochgehoben“)
  const weg = w.zhVersteckt || '';
  const sig = ZH.deko.map((P) => zhDkStueck(P.id, dk[P.id]).id).join(',') + '|' + rahmen + '|' + JSON.stringify(lage) + '|' + plus + '|' + weg;
  if (!w.zhSig) w.zhSig = [];
  if (w.zhSig[s] === sig) return;
  w.zhSig[s] = sig;
  // Teil 6: eigene Sperren lösen, dann die Lage prüfen – was nicht frei steht (etwa der große Zierbrunnen oder ein neues
  // Beet auf einem belegten Platz), rückt zum nächsten freien Platz; im eigenen Tal merkt sich das der Spielstand
  zhSperrenLoesen(s);
  const L = zhLageAufloesen(s, dk, plus, lage);
  const p = game.player;
  if (p && !zhBesuchHier(p, s) && zhSlotOf(p.name) === s && JSON.stringify(L) !== JSON.stringify(lage)) zhState(p).lage = L;
  const keys = new Set();
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  const merk = (x, y) => keys.add(Math.floor(x / TILE / C) + ':' + Math.floor(y / TILE / C));
  const R = zhRect(s);
  // Möbel im Haus
  if (!w.zhFurn) w.zhFurn = [];
  const fa = w.zhFurn[s] || ZH_FURN_START;
  const fn = zhFurnBauen(dk);
  w.zhFurn[s] = fn;
  if (JSON.stringify(fa) !== JSON.stringify(fn)) {
    const h = w.houses.find((x) => x.zuhause === s);
    if (h) merk((h.x + h.w / 2) * TILE, (h.y + h.h / 2) * TILE);
  }
  // Stück umstellen: Art, Aussehen und Ort
  const setz = (pr, type, roof, x, y) => {
    if (pr.type === type && (pr.roof || '') === roof && pr.x === x && pr.y === y) return;
    merk(pr.x, pr.y);
    Object.assign(pr, { type, roof, x, y });
    merk(x, y);
  };
  // Kübel
  const kb = zhDkStueck('kuebel', dk.kuebel).id;
  zhDekoAnker('kuebel', kb, s).forEach((A, k) => {
    const pr = ZP.kuebel[k];
    if (pr) setz(pr, weg === 'k' + k ? 'zhleer' : 'planter', kb, (R.cx + A.x) * TILE, (R.cy + A.y) * TILE);
  });
  // Schmuck draußen
  for (const id of ZH.dekoDraussen) {
    const pr = ZP[id];
    if (!pr) continue;
    const S = zhDkStueck(id, dk[id]);
    const A = zhDekoAnker(id, S.id, s)[0];
    setz(pr, S.id === 'leer' || weg === id ? 'zhleer' : 'zhdeko', S.id, (R.cx + A.x) * TILE, (R.cy + A.y) * TILE);
  }
  // Beete: Ort, Rahmen, gebaut
  ZP.beete.forEach((pr, i) => {
    const B = zhBeetAt(s, i);
    setz(pr, zhBeetDa(i, plus) && weg !== 'b' + i ? 'zhbeet' : 'zhleer', rahmen, B.x, B.y);
  });
  zhDekoBlocker(s, dk, plus, keys);
  zhRebake3(keys);
}
// Teil 6: ein weiteres Beet bauen (Beete 9–12, je mit Gartenstufe und Gold); es steht erst auf seinem Standardplatz
// (ist der belegt, auf dem nächsten freien) und lässt sich mit „Bauen“ versetzen
function zhBeetBauen() {
  const p = game.player;
  if (!p) return '';
  const Z = zhState(p);
  const k = Z.plus || 0;
  const K = ZH.beete.kauf[k];
  const nr = ZH.beete.basis + k + 1;
  if (!K) return 'Alle Beete sind gebaut.';
  if (zhGs(Z) < K.gs) return `Beet ${nr} – bauen ab Gartenstufe ${K.gs}`;
  if (!(p.gold >= K.preis)) return 'Dafür reicht dein Gold nicht.';
  p.gold -= K.preis;
  Z.plus = k + 1;
  zh.showKey = '';
  zh.key = '';
  if (typeof anTon === 'function') anTon('gold', { vol: 0.3 }, 'coin');
  if (typeof saveGame === 'function') saveGame();
  return `Gebaut · Beet ${nr} – versetzen kannst du es im Tal mit „Bauen“`;
}
// Was im Tal s draußen steht (Beete, Kübel, Schmuck): Schlüssel, linke obere Kachel, Größe und belegte Kacheln
function zhTeile(s, dk, plus) {
  dk = dk || {};
  const out = [];
  const B = ZH.beete;
  for (let i = 0; i < B.n; i++) {
    if (!zhBeetDa(i, plus)) continue;
    const [tx, ty] = zhLageVon(s, 'b' + i);
    out.push({ key: 'b' + i, art: 'beet', i, tx, ty, w: B.breit, h: 1, blk: [[tx, ty], [tx + 1, ty], [tx + 2, ty]] });
  }
  const kb = zhDkStueck('kuebel', dk.kuebel).id;
  zhDekoAnker('kuebel', kb, s).forEach((A, k) => out.push({ key: 'k' + k, art: 'kuebel', platz: 'kuebel', stueck: kb, tx: A.blk[0][0], ty: A.blk[0][1], w: 1, h: 1, blk: A.blk }));
  for (const id of ZH.dekoDraussen) {
    const S = zhDkStueck(id, dk[id]);
    if (S.id === 'leer') continue;
    const A = zhDekoAnker(id, S.id, s)[0];
    const g = S.id === 'brunnen' ? 2 : 1;
    out.push({ key: id, art: 'deko', platz: id, stueck: S.id, tx: A.blk[0][0], ty: A.blk[0][1], w: g, h: g, blk: A.blk });
  }
  return out;
}
// Teil 6: Darf hier etwas stehen? Auf der Wiese, nicht im Wasser, nicht auf dem Weg vom Tor zur Tür, dem Platz vor der Tür
// und in der Tornische, nicht unter Laternen, Bank, Wäscheleine und Kochstelle; frei (mein: eigene Kacheln des Stücks)
const ZH_BAU_RES = new Set(['-2,-7', '2,-7', '-2,3', '2,9', '-2,15', '6,6', '11,7', '12,7', '-12,-13', '-11,-13', '-10,-13', '-9,-13',
  '-20,4', '-7,5', '-8,-2', '-7,-2', '-6,-2', '-8,-1', '-7,-1', '-6,-1', '-8,0', '-7,0', '-6,0', '-8,-9', '-7,-9', '-8,-10', '-7,-10',
  '5,-12', '6,-12', '5,-11', '6,-11']);
function zhKachelFrei(s, ox, oy, mein) {
  const R = zhRect(s);
  const x = R.cx + ox;
  const y = R.cy + oy;
  if (!zhInPlot(s, x, y) || oy >= ZH.hh - 1) return false;
  if ((ox === -1 || ox === 0) && oy >= -10) return false;
  if (ox >= -2 && ox <= 1 && oy >= -9 && oy <= -8) return false;
  if (ZH_BAU_RES.has(ox + ',' + oy)) return false;
  const w = game.world;
  // nicht ins Haus und nicht direkt an seine Wände
  const H = zhHausRect(s);
  if (H && x >= H.x - 1 && x <= H.x + H.w && y >= H.y - 1 && y < H.y + H.h) return false;
  const i = y * MAP_W + x;
  if (w.ground[i] === GROUND.WATER) return false;
  return w.obj[i] === OBJ.NONE || !!(mein && mein.has(i));
}
function zhHausRect(s) {
  const w = game.world;
  if (!w.zhHausR) w.zhHausR = [];
  if (w.zhHausR[s] === undefined) w.zhHausR[s] = (w.houses || []).find((h) => h.zuhause === s) || null;
  return w.zhHausR[s];
}
// Nächster freier Platz (Größe gw × gh) um (tx, ty), sonst null
function zhLageSuchen(s, tx, ty, gw, gh, mein, passt) {
  for (let r = 0; r <= 24; r++) {
    let best = null;
    let bd = 1e9;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        let ok = true;
        if (passt) ok = passt(tx + dx, ty + dy);
        else for (let y = 0; y < gh && ok; y++) for (let x = 0; x < gw && ok; x++) ok = zhKachelFrei(s, tx + dx + x, ty + dy + y, mein);
        const d = dx * dx + dy * dy;
        if (ok && d < bd) { bd = d; best = [tx + dx, ty + dy]; }
      }
    }
    if (best) return best;
  }
  return null;
}
// Lage aus Spielstand oder Nachricht prüfen: bekannte Schlüssel, ganze Kacheln im Tal
function zhLagePruefen(L) {
  const out = {};
  if (!L || typeof L !== 'object' || Array.isArray(L)) return out;
  for (const k of Object.keys(L)) {
    const ok = /^b([0-9]|1[0-9])$/.test(k) || k === 'k0' || k === 'k1' || (ZH.dekoDraussen && ZH.dekoDraussen.includes(k));
    const v = L[k];
    if (!ok || !Array.isArray(v) || v.length !== 2 || !Number.isInteger(v[0]) || !Number.isInteger(v[1])) continue;
    if (Math.abs(v[0]) > ZH.hw + 1 || Math.abs(v[1]) > ZH.hh + 1) continue;
    out[k] = [v[0], v[1]];
  }
  return out;
}
// Sperren eines Tals lösen (vor dem Umstellen)
function zhSperrenLoesen(s) {
  const w = game.world;
  if (!w.zhBlk) w.zhBlk = [];
  for (const i of w.zhBlk[s] || []) if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
  w.zhBlk[s] = [];
}
// Lage auflösen: der Reihe nach (Beete, Kübel, Schmuck) bekommt jedes Stück seinen Platz, wenn er frei ist, sonst den
// nächsten freien. Setzt die gezeigte Lage des Tals (w.zhLage) und gibt sie zurück
function zhLageAufloesen(s, dk, plus, lage) {
  const w = game.world;
  const R = zhRect(s);
  const out = Object.assign({}, lage || {});
  (w.zhLage || (w.zhLage = []))[s] = out;
  const belegt = new Set();
  const idx = (ox, oy) => (R.cy + oy) * MAP_W + (R.cx + ox);
  for (const T of zhTeile(s, dk, plus)) {
    const passt = (x0, y0) => {
      for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (belegt.has(idx(x0 + x, y0 + y)) || !zhKachelFrei(s, x0 + x, y0 + y, null)) return false;
      return true;
    };
    let at = [T.tx, T.ty];
    if (!passt(at[0], at[1])) {
      const neu = zhLageSuchen(s, T.tx, T.ty, T.w, T.h, null, passt);
      if (neu) {
        at = neu;
        out[T.key] = neu;
      }
    }
    for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) belegt.add(idx(at[0] + x, at[1] + y));
  }
  return out;
}
// Kacheln unter Beeten und Schmuck sperren (nur freie Kacheln; zhSperrenLoesen gibt sie wieder frei); seit 16.50 alles,
// was draußen steht
function zhDekoBlocker(s, dk, plus, keys) {
  const w = game.world;
  const R = zhRect(s);
  if (!w.zhBlk) w.zhBlk = [];
  for (const i of w.zhBlk[s] || []) if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
  const mein = [];
  for (const T of zhTeile(s, dk, plus)) {
    for (const [dx, dy] of T.blk) {
      const i = (R.cy + dy) * MAP_W + (R.cx + dx);
      if (w.obj[i] !== OBJ.NONE) continue;
      w.obj[i] = OBJ.PILLAR;
      mein.push(i);
    }
  }
  w.zhBlk[s] = mein;
  zhDecoFrei(s, mein, keys);
  // wer jetzt im Schmuck steht, tritt einen Schritt nach Süden
  const p = game.player;
  if (p && zhSlotAt(p.x, p.y) === s && typeof canStand === 'function' && !canStand(p.x, p.y, 11, false)) {
    for (let k = 1; k <= 8; k++) {
      if (!canStand(p.x, p.y + k * 12, 11, false)) continue;
      p.y += k * 12;
      break;
    }
  }
}
// Blumen und Büschel unter den Stücken ausblenden (sonst wüchsen sie durch die Beete), dort, wo nichts mehr steht, wieder
// zeigen; in 3D über die Blöcke (keys), in 2D die Bodenbilder dieser Blöcke neu malen
function zhDecoFrei(s, tiles, keys) {
  const w = game.world;
  const D0 = w.zhDeco0 && w.zhDeco0[s];
  if (!D0) return;
  const R = zhRect(s);
  if (!w.zhDecoAus) w.zhDecoAus = [];
  const alt = w.zhDecoAus[s] || [];
  const neu = new Set(tiles);
  const geaendert = [];
  for (const i of alt) {
    if (neu.has(i)) continue;
    const v = D0[(Math.floor(i / MAP_W) - R.y) * R.w + (i % MAP_W) - R.x];
    if (w.deco[i] !== v) { w.deco[i] = v; geaendert.push(i); }
  }
  for (const i of neu) if (w.deco[i] !== DECO.NONE) { w.deco[i] = DECO.NONE; geaendert.push(i); }
  w.zhDecoAus[s] = [...neu];
  if (!geaendert.length) return;
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  const C2 = typeof CHUNK !== 'undefined' ? CHUNK : 16;
  const zwei = new Set();
  for (const i of geaendert) {
    const x = i % MAP_W;
    const y = Math.floor(i / MAP_W);
    if (keys) keys.add(Math.floor(x / C) + ':' + Math.floor(y / C));
    zwei.add(Math.floor(x / C2) + ':' + Math.floor(y / C2));
  }
  if (typeof chunkCache !== 'undefined' && chunkCache && typeof chunkCache.forEach === 'function') {
    const weg = [];
    chunkCache.forEach((v, k) => { const m = /^(-?\d+:-?\d+)/.exec(k); if (m && zwei.has(m[1])) weg.push(k); });
    for (const k of weg) chunkCache.delete(k);
  }
}
// Speicher eines gebauten Blocks (wie chunkBytes3; nach dem Hochladen zur Grafikkarte sind die Listen schon freigegeben,
// dann aus Anzahl und Größe geschätzt)
function zhBytes3(obj) {
  if (obj.userData && Number.isFinite(obj.userData.zhB)) return obj.userData.zhB;
  let b = 0;
  obj.traverse((o) => {
    if (o.material && o.material.userData && o.material.userData.shade3 && typeof SHADE3_N !== 'undefined') b += SHADE3_N * SHADE3_N * 2;
    const g = o.geometry;
    if (!g || g.shared) return;
    for (const k in g.attributes) {
      const a = g.attributes[k];
      b += a.array ? a.array.byteLength : a.count * a.itemSize * 4;
    }
    if (g.index) b += g.index.array ? g.index.array.byteLength : g.index.count * 2;
  });
  return b;
}
// 3D: Blöcke neu bauen, in denen sich etwas geändert hat. Hängt der Block in der Szene, wird er gleich fertig gebaut
// und getauscht; sonst wird sein Inhalt verworfen und beim nächsten Laden neu gebaut.
function zhRebake3(keys) {
  if (!keys.size || typeof chunks3 === 'undefined' || typeof objectJob !== 'function' || typeof disposeTree !== 'function') return;
  for (const key of keys) {
    // ein halb fertiger Bau dieses Blocks kennt die alte Einrichtung: verwerfen
    if (typeof chunkJob !== 'undefined' && chunkJob && chunkJob.key === key) chunkJob = null;
    const ch = chunks3.get(key);
    if (!ch || !ch.objects) continue;
    const old = ch.objects;
    const ob = zhBytes3(old);
    if (typeof V3 !== 'undefined' && V3.on && ch.on) {
      const [x, y] = key.split(':').map(Number);
      const g = objectJob(x, y);
      let r;
      do r = g.next(); while (!r.done);
      const nb = zhBytes3(r.value);
      r.value.userData.zhB = nb;
      disposeTree(old);
      ch.objects = r.value;
      ch.bytes += nb - ob;
      FULL3.bytes += nb - ob;
      V3.objects.add(r.value);
      V3.chunkGen = (V3.chunkGen || 0) + 1;
    } else {
      disposeTree(old);
      ch.objects = null;
      ch.bytes -= ob;
      FULL3.bytes -= ob;
      FULL3.done = false;
    }
  }
}
// 3D: beim Bauen eines Hauses im Tal dessen eigene Möbel
if (typeof house3Open === 'function') {
  const _zhHouse3Open = house3Open;
  // eslint-disable-next-line no-global-assign
  house3Open = function (b, S, h) {
    if (!h || !Number.isInteger(h.zuhause)) return _zhHouse3Open.apply(this, arguments);
    const room = HOUSE_ROOMS.heim;
    const alt = room.furn;
    room.furn = zhFurnFor(h.zuhause);
    try {
      return _zhHouse3Open.apply(this, arguments);
    } finally {
      room.furn = alt;
    }
  };
}
// 2D: Möbel des Hauses, in dem man steht, und sein Raumbild (mit dem eigenen Teppich)
if (typeof collectWorldObjects === 'function') {
  const _zhCollectWorldObjects = collectWorldObjects;
  // eslint-disable-next-line no-global-assign
  collectWorldObjects = function () {
    const p = game.player;
    const h = p && game.running && !p.dead && typeof houseAt === 'function' ? houseAt(p.x, p.y) : null;
    if (!h || !Number.isInteger(h.zuhause)) return _zhCollectWorldObjects.apply(this, arguments);
    const room = HOUSE_ROOMS.heim;
    const alt = room.furn;
    room.furn = zhFurnFor(h.zuhause);
    try {
      return _zhCollectWorldObjects.apply(this, arguments);
    } finally {
      room.furn = alt;
    }
  };
}
if (typeof houseRoomSprite === 'function') {
  const _zhHouseRoomSprite = houseRoomSprite;
  // eslint-disable-next-line no-global-assign
  houseRoomSprite = function (h) {
    const f = h && Number.isInteger(h.zuhause) ? zhFurnFor(h.zuhause) : null;
    const rug = f && f.find((x) => x[0].startsWith('zhteppich_'));
    if (!rug) return _zhHouseRoomSprite.apply(this, arguments);
    const id = rug[0].slice(10);
    const W = h.w * TILE;
    const H = h.h * TILE;
    return getSprite(`hr:${h.x}:${h.y}:${id}`, { x: -2, y: -ROOM2_WALL - 4, w: W + 4, h: H + ROOM2_WALL + 8 }, (ctx) => {
      const room = HOUSE_ROOMS.heim;
      const alt = room.furn;
      room.furn = f;
      try {
        houseRoomArt(ctx, h);
      } finally {
        room.furn = alt;
      }
      if (ZH_TEPPICH2[id]) ZH_TEPPICH2[id](ctx, rug[1] * TILE, rug[2] * TILE);
    });
  };
}
// 2D: hohe Möbel mit größerem Bild, Kerzenschein
const ZH_FURN2_GROSS = { zhbett_himmel: { x: -30, y: -96, w: 60, h: 100 }, zhecke_zitrone: { x: -30, y: -76, w: 60, h: 80 } };
const ZH_GLOW2 = {
  zhleuchter: [[-9, -49, 11, '#ffcf6a', 0.4], [0, -54, 12, '#ffcf6a', 0.45], [9, -49, 11, '#ffcf6a', 0.4]],
  zhtisch_gedeckt: [[14, -31, 10, '#ffcf6a', 0.4]],
  zhtisch_fest: [[-5, -34, 10, '#ffcf6a', 0.38], [5, -34, 10, '#ffcf6a', 0.38]],
  zhregal_alchemie: [[11.5, -42, 9, '#8affe0', 0.45], [8.5, -13, 9, '#6ae08a', 0.35]]
};
if (typeof drawHouseInside === 'function') {
  const _zhDrawHouseInside = drawHouseInside;
  // eslint-disable-next-line no-global-assign
  drawHouseInside = function (ctx, o) {
    const gross = o && o.worldObj === 'furn' && typeof FURN2 !== 'undefined' && FURN2[o.kind] ? ZH_FURN2_GROSS[o.kind] : null;
    if (gross) {
      const sp = getSprite('f2:' + o.kind, gross, (c) => FURN2[o.kind](c));
      ctx.drawImage(sp.img, o.x + sp.bounds.x, o.y + sp.bounds.y, sp.bounds.w, sp.bounds.h);
    } else _zhDrawHouseInside.apply(this, arguments);
    const G = o && o.worldObj === 'furn' ? ZH_GLOW2[o.kind] : null;
    if (G && typeof glow === 'function') for (const [dx, dy, r, c, a] of G) glow(ctx, o.x + dx, o.y + dy, r, c, a * (0.9 + 0.1 * Math.sin(game.time * 7 + dx)));
  };
}

// --- Ausruhen ----------------------------------------------------------------------------------------------------------
// Wirkung von „Ausgeruht“ (nur die eigene Figur hat p.zuhause)
function zhRuheWirkung(p) {
  const Z = p && p.zuhause;
  return Z && Z.ruhe > 0 ? ZH.wohn[Math.min(ZH.wohn.length, Math.max(1, Z.ruheS || 1)) - 1] : null;
}
function zhAusruhen() {
  const p = game.player;
  if (!p || p.dead) return false;
  const s = zhSlotAt(p.x, p.y);
  if (s < 0 || s !== zhSlotOf(p.name) || zh.besuch) {
    zhMsg('Ausruhen kannst du in deinem eigenen Bett – zu Hause.', 'warn');
    return false;
  }
  const Z = zhState(p);
  const ws = zhWs(p);
  Z.ruhe = ZH.ruhe.dauer;
  Z.ruheS = ws;
  if (typeof playerStats === 'function') game.stats = playerStats(p);
  if (game.stats) {
    p.hp = game.stats.maxHp;
    p.mp = game.stats.maxMp;
  }
  const W = ZH.wohn[ws - 1];
  zhFunken(p.x, feetY(p) - 30, true);
  zhTon('heilung', 0.35, 'item');
  if (typeof ui !== 'undefined' && ui.banner) ui.banner('Ausgeruht', zhRuheText(W));
  zhMsg(`Ausgeruht · ${zhRuheText(W)} · eine Stunde lang (Wohnstufe ${ws} „${W.name}“)`, 'level');
  zh.key = '';
  if (typeof saveGame === 'function') saveGame();
  return true;
}
if (typeof playerStats === 'function') {
  const _zhStats = playerStats;
  // eslint-disable-next-line no-global-assign
  playerStats = function (p) {
    const s = _zhStats.apply(this, arguments);
    const W = zhRuheWirkung(p);
    if (W && W.hp && s) {
      const add = Math.round(s.maxHp * W.hp);
      s.maxHp += add;
      s.bonusHp = (s.bonusHp || 0) + add;
    }
    return s;
  };
}
if (typeof gainXp === 'function') {
  const _zhGainXp = gainXp;
  // eslint-disable-next-line no-global-assign
  gainXp = function (amount) {
    const W = game.player ? zhRuheWirkung(game.player) : null;
    if (W && amount > 0) amount = Math.round(amount * (1 + W.xp));
    return _zhGainXp.call(this, amount);
  };
}
// zählt nur im laufenden Spiel (wie die Mahlzeit)
setInterval(() => {
  const p = typeof game !== 'undefined' ? game.player : null;
  const Z = p && p.zuhause;
  if (!Z || !game.running || document.hidden || !(Z.ruhe > 0)) return;
  Z.ruhe = Math.max(0, Z.ruhe - 1);
  if (!Z.ruhe) {
    zhMsg('Ausgeruht · vorbei – im eigenen Bett ruhst du dich wieder aus.', 'info');
    if (typeof playerStats === 'function') game.stats = playerStats(p);
  }
}, 1000);
// Symbol mit Restzeit in der Buff-Leiste (Mond mit „z“, auf einer Leinwand gezeichnet)
const ZH_RUHE = { el: null, key: '', icon: '' };
function zhRuheIcon() {
  if (ZH_RUHE.icon) return ZH_RUHE.icon;
  const c = document.createElement('canvas');
  c.width = c.height = 48;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(22, 18, 3, 24, 24, 24);
  gr.addColorStop(0, '#46589a');
  gr.addColorStop(1, '#1c2448');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(24, 24, 23, 0, Math.PI * 2);
  g.fill();
  const m = document.createElement('canvas');
  m.width = m.height = 48;
  const mg = m.getContext('2d');
  mg.fillStyle = '#ffe9a8';
  mg.beginPath();
  mg.arc(21, 27, 12.5, 0, Math.PI * 2);
  mg.fill();
  mg.globalCompositeOperation = 'destination-out';
  mg.beginPath();
  mg.arc(27.5, 21.5, 11, 0, Math.PI * 2);
  mg.fill();
  g.drawImage(m, 0, 0);
  g.fillStyle = '#e8f0ff';
  g.font = 'bold 13px sans-serif';
  g.fillText('z', 29, 22);
  g.font = 'bold 10px sans-serif';
  g.fillText('z', 36, 13);
  ZH_RUHE.icon = c.toDataURL();
  return ZH_RUHE.icon;
}
function zhRuheBuffTick() {
  const p = game.player;
  const list = document.getElementById('buffList');
  if (!p || !list) return;
  const W = zhRuheWirkung(p);
  if (!W) {
    if (ZH_RUHE.el && ZH_RUHE.el.parentNode) ZH_RUHE.el.remove();
    ZH_RUHE.key = '';
    return;
  }
  const Z = p.zuhause;
  const min = Math.ceil(Z.ruhe / 60);
  if (!ZH_RUHE.el) {
    ZH_RUHE.el = document.createElement('div');
    ZH_RUHE.el.className = 'buff-ico buff-ruhe';
    ZH_RUHE.el.innerHTML = '<img alt="Ausgeruht"><span></span>';
    ZH_RUHE.el.querySelector('img').src = zhRuheIcon();
  }
  if (ZH_RUHE.el.parentNode !== list) {
    list.prepend(ZH_RUHE.el);
    ZH_RUHE.key = '';
  }
  const key = W.n + '|' + min;
  if (key !== ZH_RUHE.key) {
    ZH_RUHE.key = key;
    const el = ZH_RUHE.el;
    el.classList.toggle('ending', min <= 2);
    el.style.setProperty('--p', Math.min(1, Z.ruhe / ZH.ruhe.dauer).toFixed(3));
    const tr = (t) => (typeof trText === 'function' ? trText(t) : t);
    el.dataset.tip = [tr('Ausgeruht'), tr(zhRuheText(W)), tr(`noch ${min} min`)].join('\n');
    el.querySelector('span').textContent = min + ' m';
  }
  const hud = document.getElementById('hud');
  if (hud && !hud.classList.contains('has-buffs')) hud.classList.add('has-buffs');
}
if (typeof ui !== 'undefined' && typeof ui.update === 'function') {
  const _zhUiUpdate = ui.update;
  ui.update = function () {
    const r = _zhUiUpdate.apply(this, arguments);
    try { zhRuheBuffTick(); } catch (err) { /* nächstes Bild */ }
    return r;
  };
}

// --- Reiter: Karte „Einrichten“ ----------------------------------------------------------------------------------------
function zhDekoHtml(p) {
  zhGartenCss();
  zhDekoCss();
  const Z = zhState(p);
  const G = zhGemuet(p);
  const ws = zhWsVon(G.sum);
  const W = ZH.wohn[ws - 1];
  const N = ZH.wohn[ws];
  const k = N ? Math.max(0, Math.min(1, (G.sum - W.ab) / (N.ab - W.ab))) : 1;
  const gs = zhGs(Z);
  const daheim = zhSlotAt(p.x, p.y) === zhSlotOf(p.name) && !zh.besuch;
  const frage = zh.dkFrage && Date.now() - zh.dkFrage.at < 8000 ? zh.dkFrage.k : '';
  const reihen = ZH.deko.map((P) => {
    if (P.ws && Z.wsMax < P.ws) return `<div class="zh-platz zh-zu" data-platz-reihe="${P.id}"><b>${zhEsc(P.name)}</b> <small>· ab Wohnstufe ${P.ws}</small></div>`;
    const jetzt = zhDkStueck(P.id, Z.dk[P.id]).id;
    const chips = P.st.map((S) => {
      const hat = zhDkHat(Z, P.id, S.id);
      const zu = !hat && ((S.ws && Z.wsMax < S.ws) || (S.gs && gs < S.gs));
      const an = S.id === jetzt;
      const fr = !an && !hat && frage === P.id + ':' + S.id;
      const cls = an ? 'an' : zu ? 'zu' : fr ? 'frage' : hat ? 'hab' : 'kauf';
      const was = an ? 'steht hier' : zu ? (S.ws && Z.wsMax < S.ws ? `ab Wohnstufe ${S.ws}` : `ab Gartenstufe ${S.gs}`)
        : fr ? `Kaufen für ${zhGold(S.preis)} Gold?` : hat ? 'aufstellen' : `${zhGold(S.preis)} Gold`;
      return `<button type="button" class="zh-dk ${cls}" data-zh="deko" data-platz="${P.id}" data-stueck="${S.id}"${an || zu ? ' disabled' : ''}>` +
        `<b>${zhEsc(S.name)}</b><small>${S.g ? `${S.g} ♥ · ` : ''}${zhEsc(was)}</small></button>`;
    }).join('');
    return `<div class="zh-platz" data-platz-reihe="${P.id}"><b>${zhEsc(P.name)}</b><div class="zh-chips">${chips}</div></div>`;
  }).join('');
  const ruhe = Z.ruhe > 0 ? `Du bist ausgeruht – noch ${Math.ceil(Z.ruhe / 60)} Min.: ${zhRuheText(ZH.wohn[Z.ruheS - 1])}.`
    : 'Ruh dich in deinem Bett aus: Dann bist du eine Stunde lang ausgeruht, dazu sind Leben und Mana gleich wieder voll.';
  const m = zh.dmsg && Date.now() - zh.dmsg.at < 8000 ? zh.dmsg.t : '';
  return '<section class="zh-karte zh-deko"><h3>Einrichten</h3>' +
    '<p>Richte dein Haus und dein Tal ein, wie es dir gefällt. Jedes Stück macht es gemütlicher (♥), dazu zählen die angezogene ' +
    'Puppe und jede Trophäe. Je gemütlicher, desto höher die Wohnstufe – und desto besser ruhst du dich in deinem Bett aus.</p>' +
    `<div class="zh-stufe"><b>Wohnstufe ${ws} · ${W.name}</b><i class="zh-bar"><i style="width:${(k * 100).toFixed(1)}%"></i></i>` +
    `<small>${G.sum}${N ? ' / ' + N.ab : ''} ♥</small></div>` +
    `<p class="zh-zeile"><span>Gemütlichkeit</span> <b>${G.g} Einrichtung · ${G.puppe} Puppe · ${G.tro} Trophäen</b></p>` +
    `<p class="zh-zeile"><span>Ausgeruht</span> <b>${zhRuheText(W)}</b>${N ? ` <span>· ab Wohnstufe ${N.n}: ${zhRuheText(N)}</span>` : ''}</p>` +
    (daheim ? '<button type="button" class="zh-knopf" data-zh="ruhen">Ausruhen</button>' : '') +
    `<p class="hint-text">${zhEsc(ruhe)}</p>` +
    `<div class="zh-plaetze">${reihen}</div>` +
    '<p class="hint-text">Gekauftes bleibt dir: Du kannst jederzeit wieder umstellen, auch von unterwegs. Wo Schmuck, Kübel und Beete ' +
    'im Tal stehen, bestimmst du dort mit „Bauen“ (oben links).</p>' +
    `<p class="zh-gmsg">${zhEsc(m)}</p></section>`;
}
function zhDekoCss() {
  if (zh.dcss) return;
  zh.dcss = true;
  const st = document.createElement('style');
  st.textContent =
    '.zh-seite .zh-stufe{display:flex;align-items:center;gap:8px;margin:8px 0 4px}.zh-seite .zh-stufe>b{white-space:nowrap}' +
    '.zh-seite .zh-stufe small{white-space:nowrap;opacity:.85}' +
    '.zh-seite .zh-platz{margin:6px 0 2px;padding:3px 4px;border-radius:8px}.zh-seite .zh-platz>b{font-size:13px;color:#ffe6a0}' +
    '.zh-seite .zh-chips{display:flex;flex-wrap:wrap;gap:5px;margin:3px 0 4px}' +
    '.zh-seite .zh-dk{display:flex;flex-direction:column;align-items:flex-start;gap:1px;font:inherit;font-size:12px;line-height:1.15;' +
    'color:#f4ecd0;background:rgba(20,26,14,.5);border:1px solid rgba(214,200,140,.35);border-radius:8px;padding:4px 8px;cursor:pointer;text-align:left}' +
    '.zh-seite .zh-dk:hover{filter:brightness(1.12)}.zh-seite .zh-dk small{opacity:.8;font-size:11px}' +
    '.zh-seite .zh-dk.an{border-color:#ffd870;background:rgba(120,96,30,.55);box-shadow:inset 0 0 0 1px #ffd870;cursor:default;filter:none}' +
    '.zh-seite .zh-dk.kauf small{color:#ffe6a0;opacity:1}.zh-seite .zh-dk.zu{opacity:.5;cursor:default;filter:none}' +
    '.zh-seite .zh-dk.frage{border-color:#ffb050;background:rgba(150,80,20,.62)}.zh-seite .zh-dk.frage small{color:#ffe0b0;opacity:1}' +
    '.zh-seite .zh-platz.zh-hl{animation:zhhl 1.8s ease-out}@keyframes zhhl{0%{background:rgba(255,216,112,.38)}100%{background:transparent}}' +
    '.zh-seite .zh-beet.zh-zu{opacity:.55}.zh-seite .zh-platz.zh-zu{opacity:.55}.zh-seite .zh-saat.zh-zu{opacity:.5;cursor:default}';
  document.head.appendChild(st);
}
// Karte „Gemüsegarten“: Gartenstufe mit Balken, was sie bringt und was als Nächstes kommt
function zhGartenStufeHtml(Z) {
  const gs = zhGs(Z);
  const ab = ZH.gstufe[gs - 1];
  const nx = ZH.gstufe[gs];
  const k = nx == null ? 1 : Math.max(0, Math.min(1, (Z.gxp - ab) / (nx - ab)));
  const v = [];
  const wk = zhWachsK(gs);
  if (wk < 1) v.push(`${Math.round((1 - wk) * 100)} % schneller`);
  const ep = zhErtragPlus(gs);
  if (ep) v.push(`+${ep} Ernte je Beet`);
  if (zhGutChance(gs) > 0.2) v.push('öfter gute Ernte');
  v.push(`${zhBeeteFrei(gs) + (Z.plus || 0)} Beete`);
  const rh = zhRahmen(gs);
  if (rh) v.push(rh === 'edel' ? 'edle Rahmen' : 'Steinrahmen');
  return `<div class="zh-stufe"><b>Gartenstufe ${gs}</b><i class="zh-bar"><i style="width:${(k * 100).toFixed(1)}%"></i></i>` +
    `<small>${nx == null ? 'höchste Stufe' : `${Z.gxp} / ${nx}`}</small></div>` +
    `<p class="zh-zeile"><span>Jetzt</span> <b>${v.join(' · ')}</b></p>` +
    (nx != null ? `<p class="zh-zeile"><span>Stufe ${gs + 1}</span> <b>${zhEsc(ZH.gstufeNeu[gs + 1])}</b></p>` : '');
}

// --- Erfolge, Ratgeber, Ladebild-Tipps ---------------------------------------------------------------------------------
if (typeof anErfolgeEintragen === 'function') {
  const Zv = (p, f) => (p.zuhause && Number.isFinite(p.zuhause[f]) ? p.zuhause[f] : 0);
  anErfolgeEintragen([
    { id: 'zhwohn3', kat: 'Endgame', name: 'Eingerichtet', text: 'Erreiche Wohnstufe 3 in deinem Zuhause', need: 3, val: (p) => Zv(p, 'wsMax') || 1, pts: 10 },
    { id: 'zhwohn6', kat: 'Endgame', name: 'Traumhaus', text: 'Erreiche Wohnstufe 6 in deinem Zuhause', need: 6, val: (p) => Zv(p, 'wsMax') || 1, pts: 30 },
    { id: 'zhdeko20', kat: 'Endgame', name: 'Sammelleidenschaft', text: 'Kaufe {n} Stücke zum Einrichten', need: 20, val: (p) => (p.zuhause && Array.isArray(p.zuhause.hab) ? p.zuhause.hab.length : 0), pts: 15 },
    { id: 'zhgs5', kat: 'Angeln & Kochen', name: 'Gut verwurzelt', text: 'Erreiche Gartenstufe 5', need: 5, val: (p) => zhGsVon(Zv(p, 'gxp')), pts: 10 },
    { id: 'zhgs10', kat: 'Angeln & Kochen', name: 'Volle Blüte', text: 'Erreiche Gartenstufe 10', need: 10, val: (p) => zhGsVon(Zv(p, 'gxp')), pts: 25 }
  ]);
}
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'karten', q: 'Wie richte ich mein Zuhause ein?',
    a: () => 'Im Charakterfenster unter „Zuhause“ → <b>Einrichten</b>: Für jeden Platz im Haus (Teppich, Bett, Tisch, Regal, Wände, ' +
      'Ecken) und draußen (Kübel an der Tür, Wiese am Teich, Rand des Gemüsegartens) wählst du ein Stück. Die alten Möbel hast du schon, ' +
      'neue kaufst du für Gold – Gekauftes bleibt dir, du kannst jederzeit umstellen. Im Tal zeigt die Anzeige oben links den Platz, ' +
      'vor dem du stehst, mit <b>Einrichten</b>. Jedes Stück bringt Gemütlichkeit (♥), dazu die angezogene Puppe und jede Trophäe. ' +
      'Daraus folgt die <b>Wohnstufe</b> (Schlicht, Wohnlich, Gemütlich, Behaglich, Prächtig, Märchenhaft); manche Stücke gibt es erst ab einer ' +
      'Wohnstufe. Ruhst du dich in deinem Bett aus (<b>Ausruhen</b>), sind Leben und Mana voll und du bist eine Stunde lang ' +
      `<b>ausgeruht</b>: ${ZH.wohn.map((W) => `${W.name} ${zhRuheText(W)}`).join(', ')}.`,
    k: 'einrichten möbel deko dekorieren dekoration teppich bett himmelbett tisch regal wand kübel brunnen wohnstufe gemütlichkeit ausruhen ausgeruht schlafen erholen zuhause haus'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => 'Je gemütlicher dein Zuhause, desto besser ruhst du dich in deinem Bett aus – Charakterfenster → Zuhause → Einrichten.', ZH.minLevel]);
  MAPLOAD_TIPPS.push(['', () => 'Mit jeder Ernte steigt deine Gartenstufe: schneller wachsen, mehr Ernte, neue Saaten und bis zu zwanzig Hochbeete.', ZH.minLevel]);
}

// --- 3D: neue Möbel (Vorderseite nach Süden, Mitte am Boden; Wandstücke stehen vor der Wand bei z = −0,21) -------------
function zhKommode3(b, M) {
  const h = '#7a5434';
  b.add(wbox(0.92, 0.6, 0.36, 0.03), h, { parent: M, p: [0, 0.32, -0.02], shade: 0.2 });
  b.add(tinyBox(0.98, 0.04, 0.4), '#9a7448', { parent: M, p: [0, 0.64, -0.02] });
  for (const y of [0.2, 0.44]) {
    b.add(tinyBox(0.82, 0.19, 0.02), darker(h, 0.14), { parent: M, p: [0, y, 0.165] });
    for (const sx of [-1, 1]) b.add(sphere3(0.022, 6, 4), '#d8b060', { parent: M, p: [sx * 0.2, y, 0.18], shine: 0.9 });
  }
}
// Tischgestell mit Platte (w × d) und zwei Hockern
function zhTisch3(b, M, w, d, holz, platte) {
  b.add(wbox(w, 0.07, d, 0.02), holz, { parent: M, p: [0, 0.56, 0], top: platte, topK: 0.4 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(tinyBox(0.07, 0.53, 0.07), '#5a3a22', { parent: M, p: [sx * (w / 2 - 0.08), 0.27, sz * (d / 2 - 0.07)] });
}
function zhKerze3(b, M, x, y, z, h = 0.12) {
  b.add(cyl3(0.024, 0.026, h, 8), '#f4ecd8', { parent: M, p: [x, y + h / 2, z] });
  b.add(sphere3(0.028, 6, 5), '#ffd27a', { parent: M, p: [x, y + h + 0.03, z], s: [1, 1.6, 1], mat: 'glow' });
}
function zhKelch3(b, M, x, y, z, c = '#d8b060') {
  b.add(cyl3(0.035, 0.04, 0.012, 10), c, { parent: M, p: [x, y + 0.006, z], shine: 0.9 });
  b.add(cyl3(0.009, 0.009, 0.07, 6), c, { parent: M, p: [x, y + 0.045, z], shine: 0.9 });
  b.add(cyl3(0.038, 0.014, 0.06, 10), c, { parent: M, p: [x, y + 0.11, z], shine: 0.9 });
}
function zhMuenzen3(b, M, x, y, z, n) {
  for (let k = 0; k < n; k++) b.add(cyl3(0.05, 0.05, 0.018, 10), k % 2 ? '#f0d070' : '#d8b040', { parent: M, p: [x + (k % 3) * 0.004, y + 0.009 + k * 0.019, z], shine: 1 });
}
if (typeof FURN3 !== 'undefined') {
  Object.assign(FURN3, {
    zhteppich_blau(b, M) {
      for (const [r, c, k] of [[0.84, '#2e4a7a', 0], [0.68, '#4a6aa0', 1], [0.44, '#e8dcb8', 2], [0.2, '#3a5a8e', 3]]) {
        b.add(cyl3(r, r, 0.015 + k * 0.002, 28), c, { parent: M, p: [0, 0.07 + k * 0.002, 0], s: [1.15, 1, 0.82], mat: 'detail' });
      }
    },
    zhteppich_fell(b, M) {
      const c = '#d8c8a8';
      b.add(sphere3(1, 16, 6), c, { parent: M, p: [0, 0.07, 0], s: [0.85, 0.02, 0.58], mat: 'detail' });
      for (const [x, z, a] of [[-0.7, -0.42, 0.6], [0.7, -0.42, -0.6], [-0.72, 0.42, -0.6], [0.72, 0.42, 0.6]]) {
        b.add(sphere3(1, 10, 5), c, { parent: M, p: [x, 0.07, z], r: [0, a, 0], s: [0.32, 0.018, 0.14], mat: 'detail' });
      }
      b.add(sphere3(1, 12, 5), '#b89a72', { parent: M, p: [0, 0.075, 0], s: [0.52, 0.02, 0.32], mat: 'detail' });
      b.add(sphere3(1, 10, 5), '#e8dcc4', { parent: M, p: [0, 0.079, -0.02], s: [0.3, 0.02, 0.17], mat: 'detail' });
    },
    zhteppich_pracht(b, M) {
      b.add(tinyBox(2.3, 0.015, 1.5), '#6a1e2a', { parent: M, p: [0, 0.07, 0], mat: 'detail' });
      b.add(tinyBox(2.14, 0.017, 1.34), '#d8b060', { parent: M, p: [0, 0.072, 0], mat: 'detail' });
      b.add(tinyBox(2.02, 0.019, 1.22), '#8a2432', { parent: M, p: [0, 0.074, 0], mat: 'detail' });
      b.add(tinyBox(1.2, 0.021, 0.64), '#2a3a6a', { parent: M, p: [0, 0.076, 0], mat: 'detail' });
      b.add(tinyBox(0.44, 0.023, 0.44), '#d8b060', { parent: M, p: [0, 0.078, 0], r: [0, Math.PI / 4, 0], mat: 'detail' });
      b.add(tinyBox(0.24, 0.025, 0.24), '#8a2432', { parent: M, p: [0, 0.08, 0], r: [0, Math.PI / 4, 0], mat: 'detail' });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(tinyBox(0.16, 0.021, 0.16), '#d8b060', { parent: M, p: [sx * 0.82, 0.076, sz * 0.42], r: [0, Math.PI / 4, 0], mat: 'detail' });
      // Quasten an den Schmalseiten
      for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) b.add(tinyBox(0.1, 0.012, 0.035), '#e8c878', { parent: M, p: [sx * 1.19, 0.07, -0.64 + k * 0.16], mat: 'detail' });
    },
    zhbett_flicken(b, M) {
      FURN3.bett(b, M);
      const cs = ['#a84a3a', '#d8b060', '#4a7a9a', '#6a8a4a', '#c87a8a', '#e8dcc0'];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b.add(tinyBox(0.25, 0.012, 0.21), cs[(r * 3 + c * 2) % 6], { parent: M, p: [-0.26 + c * 0.26, 0.5, -0.055 + r * 0.22], mat: 'detail' });
    },
    zhbett_himmel(b, M) {
      const holz = '#5a3422';
      const stoff = '#7a2a4a';
      const gold = '#d8b060';
      b.add(wbox(0.94, 0.3, 1.64, 0.04), holz, { parent: M, p: [0, 0.18, 0], shade: 0.2 });
      b.add(wbox(0.84, 0.13, 1.5, 0.05), '#f0e8d8', { parent: M, p: [0, 0.39, 0.02] });
      b.add(wbox(0.88, 0.1, 0.98, 0.04), stoff, { parent: M, p: [0, 0.47, 0.3], top: lighter(stoff, 0.14), topK: 0.4 });
      b.add(tinyBox(0.9, 0.024, 0.05), gold, { parent: M, p: [0, 0.515, -0.17] });
      for (const sx of [-1, 1]) b.add(wbox(0.34, 0.12, 0.26, 0.05), '#f8f4ea', { parent: M, p: [sx * 0.19, 0.5, -0.56] });
      b.add(wbox(0.94, 0.8, 0.08, 0.03), holz, { parent: M, p: [0, 0.55, -0.8] });
      b.add(tinyBox(0.7, 0.42, 0.02), stoff, { parent: M, p: [0, 0.64, -0.755] });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        b.add(cyl3(0.035, 0.042, 1.5, 8), holz, { parent: M, p: [sx * 0.45, 0.75, sz * 0.8] });
        b.add(sphere3(0.05, 8, 6), gold, { parent: M, p: [sx * 0.45, 1.53, sz * 0.8], shine: 0.9 });
        // Vorhang an jedem Pfosten, in der Mitte zusammengebunden
        b.add(cyl3(0.11, 0.05, 0.6, 8), stoff, { parent: M, p: [sx * 0.41, 1.1, sz * 0.76], s: [1, 1, 0.55] });
        b.add(cyl3(0.05, 0.1, 0.36, 8), stoff, { parent: M, p: [sx * 0.41, 0.62, sz * 0.76], s: [1, 1, 0.55] });
        b.add(torus3(0.075, 0.014, Math.PI * 2, 4, 10), gold, { parent: M, p: [sx * 0.41, 0.8, sz * 0.76], r: [Math.PI / 2, 0, 0], s: [1, 0.55, 1] });
      }
      // Rahmen oben mit Volant, offen (man sieht von oben aufs Bett)
      for (const sz of [-1, 1]) {
        b.add(tinyBox(0.96, 0.05, 0.05), holz, { parent: M, p: [0, 1.48, sz * 0.8] });
        b.add(tinyBox(0.94, 0.14, 0.015), stoff, { parent: M, p: [0, 1.39, sz * 0.82] });
        b.add(tinyBox(0.94, 0.02, 0.02), gold, { parent: M, p: [0, 1.32, sz * 0.825] });
      }
      for (const sx of [-1, 1]) {
        b.add(tinyBox(0.05, 0.05, 1.64), holz, { parent: M, p: [sx * 0.45, 1.48, 0] });
        b.add(tinyBox(0.015, 0.14, 1.56), stoff, { parent: M, p: [sx * 0.47, 1.39, 0] });
      }
    },
    zhtisch_gedeckt(b, M) {
      zhTisch3(b, M, 1.05, 0.62, '#9a7448', '#b08c5c');
      for (const sx of [-1, 1]) {
        b.add(cyl3(0.16, 0.14, 0.05, 10), '#8a6440', { parent: M, p: [sx * 0.75, 0.36, 0.05] });
        for (let k = 0; k < 3; k++) b.add(tinyBox(0.04, 0.34, 0.04), '#5a3a22', { parent: M, p: [sx * 0.75 + Math.cos(k * 2.1) * 0.1, 0.17, 0.05 + Math.sin(k * 2.1) * 0.1] });
      }
      b.add(tinyBox(1.1, 0.012, 0.66), '#f0ead8', { parent: M, p: [0, 0.601, 0] });
      for (const sz of [-1, 1]) b.add(tinyBox(1.1, 0.1, 0.012), '#e4dcc4', { parent: M, p: [0, 0.555, sz * 0.335] });
      b.add(tinyBox(0.26, 0.014, 0.68), '#a83a3a', { parent: M, p: [0, 0.604, 0] });
      for (const sx of [-1, 1]) {
        b.add(cyl3(0.1, 0.085, 0.016, 14), '#ece8e0', { parent: M, p: [sx * 0.33, 0.615, 0.1] });
        b.add(sphere3(0.045, 8, 6), sx < 0 ? '#c88a48' : '#7aa04a', { parent: M, p: [sx * 0.33, 0.635, 0.1], s: [1.2, 0.6, 1] });
        b.add(cyl3(0.035, 0.03, 0.08, 8), '#8a6a4a', { parent: M, p: [sx * 0.2, 0.65, -0.14] });
      }
      b.add(sphere3(0.1, 10, 7), '#c8904a', { parent: M, p: [0, 0.64, -0.06], s: [1.4, 0.65, 0.85] });
      zhKerze3(b, M, 0.42, 0.61, -0.14);
    },
    zhtisch_fest(b, M) {
      const holz = '#7a5434';
      b.add(wbox(1.3, 0.07, 0.66, 0.02), holz, { parent: M, p: [0, 0.56, 0], top: '#9a7448', topK: 0.4 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(cyl3(0.035, 0.045, 0.53, 8), '#4a2e1a', { parent: M, p: [sx * 0.56, 0.27, sz * 0.25] });
      b.add(tinyBox(1.32, 0.012, 0.3), '#8a2432', { parent: M, p: [0, 0.601, 0] });
      for (const sz of [-1, 1]) b.add(tinyBox(1.32, 0.014, 0.025), '#d8b060', { parent: M, p: [0, 0.602, sz * 0.15] });
      // Stühle an den Enden, Lehne außen
      for (const sx of [-1, 1]) {
        b.add(wbox(0.36, 0.05, 0.36, 0.015), '#8a6440', { parent: M, p: [sx * 0.88, 0.4, 0] });
        for (const dx of [-1, 1]) for (const dz of [-1, 1]) b.add(tinyBox(0.04, 0.38, 0.04), '#4a2e1a', { parent: M, p: [sx * 0.88 + dx * 0.14, 0.19, dz * 0.14] });
        b.add(wbox(0.05, 0.5, 0.36, 0.015), '#5a3a22', { parent: M, p: [sx * 1.04, 0.66, 0] });
        b.add(tinyBox(0.06, 0.06, 0.3), '#d8b060', { parent: M, p: [sx * 1.04, 0.92, 0], shine: 0.8 });
      }
      // Braten auf der Platte, Kelche, Kerzen, Trauben
      b.add(cyl3(0.2, 0.17, 0.02, 16), '#d8d0c0', { parent: M, p: [0, 0.615, 0] });
      b.add(sphere3(0.13, 12, 8), '#8a4a22', { parent: M, p: [0, 0.68, 0], s: [1.3, 0.75, 0.9], top: '#a8622e', topK: 0.5 });
      for (const sx of [-1, 1]) b.add(cyl3(0.018, 0.022, 0.12, 6), '#f0e8d8', { parent: M, p: [sx * 0.2, 0.7, 0.02], r: [0, 0, sx * 1.2] });
      for (const [x, z] of [[-0.45, 0.18], [-0.32, -0.2], [0.32, 0.2], [0.45, -0.18]]) zhKelch3(b, M, x, 0.6, z);
      for (const sx of [-1, 1]) zhKerze3(b, M, sx * 0.24, 0.6, -0.2, 0.16);
      for (let k = 0; k < 7; k++) b.add(sphere3(0.028, 6, 5), '#6a3a8a', { parent: M, p: [0.5 + (k % 3) * 0.035 - 0.035, 0.625 + Math.floor(k / 3) * 0.03, 0.02 + (k % 2) * 0.03], mat: 'detail' });
    },
    zhregal_alchemie(b, M) {
      stShelf3(b, M, 1.15, 3, 0.42, 0.42, 0);
      const fl = ['#7a4ac8', '#c84a6a', '#4ac8a0', '#e8c04a', '#4a8ae8'];
      for (let k = 0; k < 5; k++) stFlask3(b, M, -0.42 + k * 0.21, 0.86, 0.02, k % 2 ? 0.8 : 1, fl[k]);
      for (const [x, c] of [[-0.42, fl[2]], [-0.22, fl[0]]]) {
        stFlask3(b, M, x, 0.44, 0.02, 1.1, c);
        b.add(sphere3(0.045, 8, 6), lighter(c, 0.4), { parent: M, p: [x, 0.52, 0.02], mat: 'glow' });
      }
      // Kessel mit grünem Sud, oben eine leuchtende Kugel auf einem Ständer, Bücher
      b.add(lathe3('zhkessel', [[0, 0], [0.12, 0.01], [0.17, 0.08], [0.17, 0.16], [0.14, 0.2], [0, 0.2]], 12), '#2e3036', { parent: M, p: [0.28, 0.44, 0.02], shine: 0.4 });
      b.add(cyl3(0.13, 0.13, 0.01, 12), '#6ae08a', { parent: M, p: [0.28, 0.635, 0.02], mat: 'glow' });
      b.add(cyl3(0.05, 0.07, 0.05, 8), '#8a6a3a', { parent: M, p: [0.3, 1.31, 0.02] });
      b.add(sphere3(0.08, 12, 9), '#8affe0', { parent: M, p: [0.3, 1.42, 0.02], mat: 'glow' });
      for (let k = 0; k < 4; k++) stBook3(b, M, -0.45 + k * 0.07, 1.28, 0.02, ['#4a2a6a', '#2a4a4a', '#6a2a2a', '#3a3a5a'][k], 0.2, k === 3 ? 0.3 : 0);
    },
    zhregal_schatz(b, M) {
      stShelf3(b, M, 1.15, 3, 0.42, 0.42, 0);
      // unten eine Truhe mit Goldbeschlag und Münzstapel
      b.add(wbox(0.4, 0.24, 0.26, 0.02), '#7a4a2a', { parent: M, p: [-0.25, 0.56, 0.02] });
      b.add(tinyBox(0.42, 0.03, 0.28), '#d8b060', { parent: M, p: [-0.25, 0.64, 0.02], shine: 0.9 });
      b.add(tinyBox(0.05, 0.06, 0.02), '#d8b060', { parent: M, p: [-0.25, 0.58, 0.16], shine: 0.9 });
      zhMuenzen3(b, M, 0.18, 0.44, 0.02, 5);
      zhMuenzen3(b, M, 0.34, 0.44, 0.05, 3);
      // Mitte: Kelche und Edelsteine
      zhKelch3(b, M, -0.36, 0.86, 0.02);
      zhKelch3(b, M, -0.18, 0.86, 0.02, '#c8ccd4');
      for (const [x, c] of [[0.08, '#e83a4a'], [0.22, '#3a7ae8'], [0.36, '#3ac86a']]) b.add(sphere3(0.05, 6, 4), c, { parent: M, p: [x, 0.92, 0.02], s: [1, 1.2, 1], shine: 1 });
      // oben eine Krone
      b.add(cyl3(0.11, 0.1, 0.07, 14), '#e8c050', { parent: M, p: [0, 1.32, 0.02], shine: 1 });
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        b.add(horn3(0.08, 0.025, 4), '#e8c050', { parent: M, p: [Math.cos(a) * 0.1, 1.35, 0.02 + Math.sin(a) * 0.1], shine: 1 });
      }
      b.add(sphere3(0.025, 6, 4), '#e83a4a', { parent: M, p: [0, 1.32, 0.13], shine: 1 });
      zhMuenzen3(b, M, -0.35, 1.26, 0.02, 4);
      zhMuenzen3(b, M, 0.35, 1.26, 0.02, 6);
    },
    zhwand_bild(b, M) {
      zhKommode3(b, M);
      b.add(lathe3('zhvase2', [[0, 0], [0.05, 0], [0.07, 0.06], [0.04, 0.14], [0.05, 0.17], [0, 0.17]], 10), '#5a7ab8', { parent: M, p: [0.3, 0.66, -0.02], shine: 0.5 });
      b.add(sphere3(0.05, 7, 5), '#e8a0b8', { parent: M, p: [0.3, 0.87, -0.02], mat: 'detail' });
      // Bild: Rahmen aus Gold, Landschaft mit Himmel, Hügeln und Sonne
      b.add(wbox(0.8, 0.58, 0.03, 0.01), '#a8823a', { parent: M, p: [0, 1.22, -0.195] });
      b.add(tinyBox(0.68, 0.46, 0.01), '#9ac8e8', { parent: M, p: [0, 1.22, -0.176] });
      b.add(tinyBox(0.68, 0.16, 0.012), '#6a9a4a', { parent: M, p: [0, 1.07, -0.174] });
      b.add(tinyBox(0.4, 0.1, 0.014), '#4a7a32', { parent: M, p: [-0.14, 1.12, -0.173], r: [0, 0, 0.25] });
      b.add(cyl3(0.05, 0.05, 0.01, 12), '#ffe9a0', { parent: M, p: [0.18, 1.34, -0.172], r: [Math.PI / 2, 0, 0] });
      for (const y of [-1, 1]) b.add(tinyBox(0.8, 0.06, 0.03), '#d8b060', { parent: M, p: [0, 1.22 + y * 0.26, -0.165], shine: 0.7 });
      for (const x of [-1, 1]) b.add(tinyBox(0.06, 0.58, 0.03), '#d8b060', { parent: M, p: [x * 0.37, 1.22, -0.165], shine: 0.7 });
    },
    zhwand_teppich(b, M) {
      zhKommode3(b, M);
      b.add(cyl3(0.018, 0.018, 0.86, 6), '#5a3a22', { parent: M, p: [0, 1.6, -0.18], r: [0, 0, Math.PI / 2] });
      for (const sx of [-1, 1]) b.add(sphere3(0.03, 6, 5), '#d8b060', { parent: M, p: [sx * 0.44, 1.6, -0.18], shine: 0.9 });
      b.add(tinyBox(0.72, 0.78, 0.012), '#3a5a8a', { parent: M, p: [0, 1.2, -0.19] });
      for (const y of [-1, 1]) b.add(tinyBox(0.72, 0.05, 0.014), '#d8b060', { parent: M, p: [0, 1.2 + y * 0.34, -0.188] });
      for (const x of [-1, 1]) b.add(tinyBox(0.05, 0.72, 0.014), '#d8b060', { parent: M, p: [x * 0.33, 1.2, -0.188] });
      // Baum des Lebens: Stamm und Krone
      b.add(tinyBox(0.05, 0.26, 0.016), '#8a5a34', { parent: M, p: [0, 1.04, -0.186] });
      b.add(cyl3(0.17, 0.17, 0.016, 16), '#4a8a3a', { parent: M, p: [0, 1.28, -0.186], r: [Math.PI / 2, 0, 0] });
      for (const [x, y] of [[-0.08, 1.32], [0.07, 1.24], [0.02, 1.38], [-0.05, 1.2]]) b.add(cyl3(0.025, 0.025, 0.018, 8), '#e8c050', { parent: M, p: [x, y, -0.184], r: [Math.PI / 2, 0, 0] });
      for (let k = 0; k < 8; k++) b.add(tinyBox(0.02, 0.07, 0.012), '#d8b060', { parent: M, p: [-0.3 + k * 0.086, 0.775, -0.19] });
    },
    zhwand_wappen(b, M) {
      zhKommode3(b, M);
      // auf der Kommode eine kleine Schatulle
      b.add(wbox(0.18, 0.08, 0.12, 0.015), '#5a2a3a', { parent: M, p: [0.3, 0.7, 0], shine: 0.3 });
      b.add(tinyBox(0.19, 0.015, 0.13), '#d8b060', { parent: M, p: [0.3, 0.725, 0], shine: 0.9 });
      // gekreuzte Schwerter hinter dem Schild
      for (const a of [-0.75, 0.75]) {
        const P = (d) => [Math.sin(a) * d, 1.2 + Math.cos(a) * d, -0.195];
        b.add(tinyBox(0.045, 0.78, 0.015), '#c8d0dc', { parent: M, p: P(0.08), r: [0, 0, -a], shine: 1 });
        b.add(tinyBox(0.17, 0.035, 0.03), '#d8b060', { parent: M, p: P(-0.33), r: [0, 0, -a], shine: 0.9 });
        b.add(tinyBox(0.035, 0.14, 0.03), '#5a3a22', { parent: M, p: P(-0.42), r: [0, 0, -a] });
        b.add(sphere3(0.03, 6, 5), '#d8b060', { parent: M, p: P(-0.5), shine: 0.9 });
      }
      // Schild: oben gerade, unten spitz; blau mit goldenem Band
      b.add(wbox(0.44, 0.34, 0.05, 0.015), '#2a4a8a', { parent: M, p: [0, 1.3, -0.17] });
      b.add(tinyBox(0.31, 0.31, 0.05), '#2a4a8a', { parent: M, p: [0, 1.14, -0.17], r: [0, 0, Math.PI / 4] });
      b.add(tinyBox(0.5, 0.06, 0.012), '#d8b060', { parent: M, p: [0, 1.24, -0.142], r: [0, 0, 0.55], shine: 0.8 });
      b.add(tinyBox(0.46, 0.03, 0.012), '#d8b060', { parent: M, p: [0, 1.46, -0.142], shine: 0.8 });
      b.add(sphere3(0.045, 8, 6), '#e8c050', { parent: M, p: [0, 1.24, -0.135], s: [1, 1, 0.5], shine: 1 });
    },
    zhecke_pflanze(b, M) {
      b.add(lathe3('zhtopf', [[0, 0], [0.14, 0], [0.19, 0.24], [0.2, 0.28], [0, 0.28]], 12), '#c07a4a', { parent: M, shade: 0.3, top: '#4a3424', topK: 0.6 });
      b.add(torus3(0.19, 0.022, Math.PI * 2, 4, 12), '#a8643a', { parent: M, p: [0, 0.27, 0], r: [Math.PI / 2, 0, 0] });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + 0.2;
        const t = k % 2 ? 0.75 : 0.45;
        b.add(horn3(k % 2 ? 0.5 : 0.62, 0.11, 5), k % 3 ? '#3f7a34' : '#5a9a42', { parent: M, p: [0, 0.27, 0], r: [Math.sin(a) * t, 0, -Math.cos(a) * t], s: [1, 1, 0.28], mat: 'detail' });
      }
    },
    zhecke_zitrone(b, M) {
      b.add(cyl3(0.24, 0.2, 0.34, 12), '#7a5434', { parent: M, p: [0, 0.17, 0], shade: 0.3 });
      for (const y of [0.07, 0.27]) b.add(torus3(0.225, 0.016, Math.PI * 2, 4, 12), '#3a2a1c', { parent: M, p: [0, y, 0], r: [Math.PI / 2, 0, 0], mat: 'detail' });
      b.add(cyl3(0.215, 0.215, 0.02, 12), '#4a3424', { parent: M, p: [0, 0.33, 0], mat: 'detail' });
      b.add(cyl3(0.03, 0.045, 0.6, 7), '#6b4a2e', { parent: M, p: [0, 0.62, 0] });
      for (const [x, y, z, r, c] of [[0, 1.1, 0, 0.26, '#3f7a34'], [-0.16, 1.0, 0.06, 0.18, '#4f8a3c'], [0.16, 1.02, -0.04, 0.18, '#3a6e30'], [0.02, 1.26, 0.02, 0.17, '#4f8a3c']]) {
        b.add(sphere3(r, 10, 8), c, { parent: M, p: [x, y, z], shade: 0.2 });
      }
      for (const [x, y, z] of [[0.2, 1.0, 0.12], [-0.14, 1.12, 0.2], [0.06, 1.24, 0.18], [-0.24, 0.96, -0.04], [0.24, 1.16, -0.02], [0, 0.94, 0.22]]) {
        b.add(sphere3(0.045, 7, 5), '#f4d83a', { parent: M, p: [x, y, z], s: [1, 0.85, 0.85], mat: 'detail' });
      }
    },
    zhtruhe(b, M) {
      const holz = '#7a4a2a';
      const eisen = '#4a4e56';
      b.add(wbox(0.62, 0.34, 0.4, 0.03), holz, { parent: M, p: [0, 0.2, 0], shade: 0.25 });
      b.add(cyl3(0.2, 0.2, 0.62, 14), lighter(holz, 0.08), { parent: M, p: [0, 0.37, 0], r: [0, 0, Math.PI / 2], s: [0.62, 1, 1] });
      for (const x of [-0.22, 0.22]) {
        b.add(tinyBox(0.05, 0.35, 0.41), eisen, { parent: M, p: [x, 0.2, 0], shine: 0.5 });
        b.add(torus3(0.2, 0.02, Math.PI, 4, 10), eisen, { parent: M, p: [x, 0.37, 0], r: [0, Math.PI / 2, 0], s: [1, 0.62, 1], shine: 0.5 });
      }
      b.add(tinyBox(0.08, 0.1, 0.02), '#d8b060', { parent: M, p: [0, 0.34, 0.205], shine: 0.9 });
      b.add(sphere3(0.014, 5, 4), '#2a2018', { parent: M, p: [0, 0.33, 0.218] });
    },
    zhleuchter(b, M) {
      const c = '#c9a35a';
      b.add(cyl3(0.06, 0.16, 0.05, 12), c, { parent: M, p: [0, 0.03, 0], shine: 0.8 });
      b.add(cyl3(0.022, 0.03, 1.1, 8), c, { parent: M, p: [0, 0.6, 0], shine: 0.8 });
      for (const y of [0.35, 0.8]) b.add(sphere3(0.035, 8, 6), c, { parent: M, p: [0, y, 0], shine: 0.8 });
      b.add(tinyBox(0.56, 0.025, 0.025), c, { parent: M, p: [0, 1.1, 0], shine: 0.8 });
      for (const x of [-0.27, 0, 0.27]) {
        b.add(cyl3(0.04, 0.03, 0.03, 8), c, { parent: M, p: [x, x ? 1.13 : 1.18, 0], shine: 0.8 });
        zhKerze3(b, M, x, x ? 1.14 : 1.19, 0, 0.14);
      }
    },
    zhvase(b, M) {
      b.add(cyl3(0.22, 0.22, 0.03, 16), '#8a6440', { parent: M, p: [0, 0.5, 0], top: '#a07a50', topK: 0.5 });
      b.add(cyl3(0.03, 0.04, 0.48, 8), '#5a3a22', { parent: M, p: [0, 0.25, 0] });
      b.add(cyl3(0.14, 0.17, 0.03, 12), '#5a3a22', { parent: M, p: [0, 0.015, 0] });
      b.add(lathe3('zhvase', [[0, 0], [0.07, 0], [0.11, 0.08], [0.1, 0.18], [0.06, 0.26], [0.075, 0.3], [0, 0.3]], 12), '#4a6ab0', { parent: M, p: [0, 0.515, 0], shine: 0.6 });
      const cs = ['#e84a5a', '#f0c84a', '#f4f0e4', '#c8509a', '#e88a3a'];
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        const t = 0.18 + (k % 3) * 0.06;
        const top = [Math.sin(a) * t * 0.9, 0.82 + (k % 3) * 0.06, Math.cos(a) * t * 0.7];
        stick3(b, [0, 0.78, 0], top, 0.008, 0.008, '#4a8a3a', { parent: M, mat: 'detail' });
        b.add(sphere3(0.045, 7, 5), cs[k % 5], { parent: M, p: top, mat: 'detail' });
      }
      for (const sx of [-1, 1]) b.add(horn3(0.16, 0.04, 4), '#5a9a42', { parent: M, p: [sx * 0.03, 0.8, 0], r: [0, 0, -sx * 0.9], s: [1, 1, 0.3], mat: 'detail' });
    },
    zhsessel(b, M) {
      const bez = '#7a2e2e';
      b.add(wbox(0.66, 0.26, 0.58, 0.05), bez, { parent: M, p: [0, 0.18, 0], shade: 0.25 });
      b.add(wbox(0.5, 0.11, 0.48, 0.05), '#9a4040', { parent: M, p: [0, 0.36, 0.04], top: '#a84a4a', topK: 0.4 });
      b.add(wbox(0.66, 0.66, 0.15, 0.06), bez, { parent: M, p: [0, 0.6, -0.22], top: lighter(bez, 0.1), topK: 0.4 });
      for (const sx of [-1, 1]) b.add(wbox(0.12, 0.22, 0.56, 0.05), darker(bez, 0.08), { parent: M, p: [sx * 0.31, 0.42, 0] });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(sphere3(0.035, 6, 4), '#3a2416', { parent: M, p: [sx * 0.27, 0.03, sz * 0.23] });
      // Decke über der Lehne, ein Buch auf dem Sitz
      b.add(wbox(0.3, 0.3, 0.17, 0.04), '#d8c49a', { parent: M, p: [0.14, 0.82, -0.2] });
      b.add(tinyBox(0.3, 0.02, 0.17), '#b89a6a', { parent: M, p: [0.14, 0.75, -0.2] });
      b.add(wbox(0.2, 0.04, 0.15, 0.01), '#2a4a7a', { parent: M, p: [-0.06, 0.435, 0.12], r: [0, 0.3, 0] });
    }
  });
}

// --- 3D: Schmuck draußen (Typ zhdeko, roof = Stück) ---------------------------------------------------------------------
const ZH_DEKO3 = {
  vogel(b, M) {
    const st = '#a8a49a';
    b.add(cyl3(0.22, 0.26, 0.08, 12), darker(st, 0.12), { parent: M, p: [0, 0.04, 0], shade: 0.3 });
    b.add(lathe3('zhsaeule', [[0.12, 0], [0.09, 0.1], [0.08, 0.5], [0.12, 0.62], [0, 0.62]], 12), st, { parent: M, p: [0, 0.08, 0], shade: 0.2 });
    b.add(lathe3('zhschale', [[0.05, 0], [0.3, 0.06], [0.36, 0.14], [0.34, 0.16], [0.08, 0.06], [0, 0.06]], 16), st, { parent: M, p: [0, 0.68, 0], top: lighter(st, 0.12), topK: 0.5 });
    b.add(cyl3(0.3, 0.3, 0.01, 16), '#6ab0d8', { parent: M, p: [0, 0.8, 0], shine: 0.9 });
    // ein kleiner Vogel auf dem Rand
    b.add(sphere3(0.06, 8, 6), '#8a6a4a', { parent: M, p: [0.3, 0.88, 0.08], s: [1.3, 0.9, 0.9] });
    b.add(sphere3(0.04, 8, 6), '#8a6a4a', { parent: M, p: [0.37, 0.93, 0.08] });
    b.add(sphere3(0.035, 6, 4), '#e8d8b8', { parent: M, p: [0.33, 0.86, 0.1], s: [1, 0.8, 0.8] });
    b.add(horn3(0.04, 0.012, 4), '#e8a040', { parent: M, p: [0.405, 0.93, 0.08], r: [0, 0, -Math.PI / 2] });
    b.add(tinyBox(0.08, 0.012, 0.04), '#6a4a2e', { parent: M, p: [0.22, 0.9, 0.08], r: [0, 0, 0.3] });
  },
  uhr(b, M) {
    const st = '#b8b0a0';
    b.add(wbox(0.5, 0.08, 0.5, 0.02), darker(st, 0.15), { parent: M, p: [0, 0.04, 0], shade: 0.3 });
    b.add(wbox(0.3, 0.64, 0.3, 0.03), st, { parent: M, p: [0, 0.4, 0], shade: 0.2 });
    b.add(cyl3(0.32, 0.3, 0.05, 20), lighter(st, 0.1), { parent: M, p: [0, 0.745, 0] });
    b.add(cyl3(0.28, 0.28, 0.01, 20), '#d8d0bc', { parent: M, p: [0, 0.772, 0] });
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      b.add(tinyBox(0.012, 0.012, 0.06), '#5a5448', { parent: M, p: [Math.sin(a) * 0.22, 0.779, Math.cos(a) * 0.22], r: [0, a, 0], mat: 'detail' });
    }
    // Zeiger (Gnomon) als schräges Dreieck aus Bronze
    b.add(tinyBox(0.015, 0.2, 0.26), '#8a6a3a', { parent: M, p: [0, 0.86, 0], r: [0.6, 0, 0], shine: 0.7 });
    b.add(tinyBox(0.015, 0.03, 0.3), '#8a6a3a', { parent: M, p: [0, 0.79, 0], shine: 0.7 });
  },
  brunnen(b, M) {
    if (typeof PROP3 === 'undefined' || !PROP3.zierbrunnen) return;
    PROP3.zierbrunnen(b, M.clone().multiply(placeAt(0, 0, 0, 0.62)), { roof: '' });
  },
  tonne(b, M) {
    deco3Barrel(b, M, 0, 0, 1.15, '#7a5434');
    b.add(cyl3(0.21, 0.21, 0.008, 14), '#4a7aa0', { parent: M, p: [0, 0.626, 0], shine: 0.9 });
    // Gießkanne daneben
    const z = '#7a8a86';
    b.add(cyl3(0.1, 0.11, 0.2, 12), z, { parent: M, p: [0.42, 0.1, 0.14], shine: 0.6 });
    stick3(b, [0.5, 0.06, 0.14], [0.66, 0.24, 0.14], 0.02, 0.012, z, { parent: M, shine: 0.6 });
    b.add(torus3(0.08, 0.014, Math.PI, 4, 8), z, { parent: M, p: [0.36, 0.2, 0.14], r: [0, 0, 0.5], shine: 0.6 });
  },
  scheuche(b, M) {
    const holz = '#6b4a2e';
    b.add(wbox(0.07, 1.6, 0.07, 0.02), holz, { parent: M, p: [0, 0.8, 0] });
    b.add(wbox(1.0, 0.06, 0.06, 0.02), holz, { parent: M, p: [0, 1.22, 0] });
    // Hemd mit Flicken, Ärmel über dem Querholz, Stroh an Händen und Kragen
    b.add(wbox(0.38, 0.5, 0.22, 0.06), '#5a7aa8', { parent: M, p: [0, 1.05, 0], shade: 0.2 });
    b.add(tinyBox(0.12, 0.12, 0.012), '#c8a040', { parent: M, p: [0.08, 1.0, 0.115] });
    for (const sx of [-1, 1]) {
      b.add(cyl3(0.07, 0.08, 0.34, 8), '#5a7aa8', { parent: M, p: [sx * 0.33, 1.22, 0], r: [0, 0, Math.PI / 2] });
      for (const a of [-0.5, 0, 0.5]) b.add(horn3(0.13, 0.03, 4), '#e0c060', { parent: M, p: [sx * 0.5, 1.22, 0], r: [0, 0, -sx * Math.PI / 2 + a], mat: 'detail' });
    }
    b.add(wbox(0.34, 0.16, 0.22, 0.04), '#7a5a3a', { parent: M, p: [0, 0.74, 0] });
    for (const sx of [-1, 1]) b.add(horn3(0.14, 0.04, 4), '#e0c060', { parent: M, p: [sx * 0.1, 0.68, 0], r: [Math.PI, 0, 0], mat: 'detail' });
    // Kopf aus Sackleinen mit Knopfaugen, Strohhut
    b.add(sphere3(0.15, 10, 8), '#c8b088', { parent: M, p: [0, 1.46, 0], s: [1, 1.08, 1] });
    for (const sx of [-1, 1]) b.add(sphere3(0.022, 6, 4), '#2a2018', { parent: M, p: [sx * 0.05, 1.49, 0.135] });
    b.add(tinyBox(0.1, 0.012, 0.01), '#5a4028', { parent: M, p: [0, 1.41, 0.142], mat: 'detail' });
    b.add(cyl3(0.27, 0.27, 0.025, 16), '#d8b860', { parent: M, p: [0, 1.58, 0] });
    b.add(cyl3(0.11, 0.14, 0.13, 12), '#d8b860', { parent: M, p: [0, 1.65, 0] });
    b.add(cyl3(0.142, 0.142, 0.03, 12), '#a83a3a', { parent: M, p: [0, 1.6, 0] });
  },
  bienen(b, M) {
    const holz = '#7a5434';
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(tinyBox(0.05, 0.42, 0.05), holz, { parent: M, p: [sx * 0.22, 0.21, sz * 0.18] });
    b.add(wbox(0.56, 0.05, 0.48, 0.015), '#8a6440', { parent: M, p: [0, 0.44, 0] });
    // Bienenkorb aus Stroh: Kuppel mit Ringen, vorn das Flugloch
    b.add(lathe3('zhkorb', [[0, 0], [0.24, 0], [0.26, 0.12], [0.24, 0.26], [0.18, 0.38], [0.09, 0.45], [0, 0.47]], 14), '#d8b060', { parent: M, p: [0, 0.465, 0], shade: 0.25 });
    for (const [y, r] of [[0.08, 0.26], [0.19, 0.255], [0.3, 0.22], [0.4, 0.14]]) b.add(torus3(r, 0.016, Math.PI * 2, 4, 14), '#b08a40', { parent: M, p: [0, 0.465 + y, 0], r: [Math.PI / 2, 0, 0], mat: 'detail' });
    b.add(cyl3(0.045, 0.045, 0.03, 10), '#2a2018', { parent: M, p: [0, 0.52, 0.245], r: [Math.PI / 2, 0, 0] });
    for (const [x, y, z] of [[0.2, 0.75, 0.25], [-0.16, 0.86, 0.18], [0.3, 0.62, 0.05]]) b.add(sphere3(0.02, 5, 4), '#e8b830', { parent: M, p: [x, y, z], s: [1.3, 1, 1], mat: 'detail' });
  }
};
let ZH_ID4 = null;
if (typeof PROP3 !== 'undefined') {
  PROP3.zhdeko = function (b, M, pr) {
    const f = ZH_DEKO3[pr && pr.roof];
    if (f) f(b, M || ZH_ID4 || (ZH_ID4 = new THREE.Matrix4()), pr);
  };
}

// --- 2D: neue Möbel (Ursprung am Fuß, Bild 60 × 66 wie FURN2; Himmelbett und Zitronenbäumchen höher) -------------------
const zhKommode2 = (ctx) => {
  box(ctx, -15, -20, 30, 20, 1.5, '#7a5434');
  box(ctx, -16, -22, 32, 3, 1, '#9a7448');
  for (const y of [-17, -9]) {
    box(ctx, -13, y, 26, 6.5, 1, darker('#7a5434', 0.14));
    for (const x of [-6, 6]) dot(ctx, x, y + 3.2, 1.1, 1.1, '#d8b060');
  }
};
const zhBlatt2 = (ctx, x, y, a, l, w, c) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  oval(ctx, 0, -l / 2, w, l / 2, c);
  ctx.restore();
};
const zhKerze2 = (ctx, x, y, h = 7) => {
  box(ctx, x - 0.9, y - h, 1.8, h, 0.4, '#f4ecd8');
  dot(ctx, x, y - h - 1.6, 1.3, 2, '#ffd27a');
};
if (typeof FURN2 !== 'undefined') {
  Object.assign(FURN2, {
    zhbett_flicken(ctx) {
      box(ctx, -14, -52, 28, 52, 2, '#7a5434');
      box(ctx, -12, -48, 24, 46, 2, '#ece4d2');
      const cs = ['#a84a3a', '#d8b060', '#4a7a9a', '#6a8a4a', '#c87a8a', '#e8dcc0'];
      for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(ctx, -13 + c * 8.67, -30 + r * 7, 8.67, 7, 0.5, cs[(r * 3 + c * 2) % 6]);
      for (const x of [-4.3, 4.3]) stroke(ctx, 'rgba(60,30,20,0.35)', 0.6, [[x, -30], [x, -2]]);
      box(ctx, -8, -46, 16, 8, 3, '#f4f0e4');
      box(ctx, -14, -56, 28, 7, 1.5, '#5a3a22');
    },
    zhbett_himmel(ctx) {
      const holz = '#5a3422';
      const stoff = '#7a2a4a';
      const himmel = '#c06a8e';
      const gold = '#d8b060';
      // hintere Pfosten am Kopfende (fast ganz hinter dem Himmel)
      for (const x of [-15, 15]) box(ctx, x - 1.5, -94, 3, 44, 1, darker(holz, 0.1));
      // Bett: helle Decke mit Borte, zwei Kissen
      box(ctx, -15, -54, 30, 54, 2, holz);
      box(ctx, -13, -50, 26, 47, 2, '#f0e8d8');
      for (const x of [-6, 6]) box(ctx, x - 5, -48, 10, 7, 3, '#f8f4ea');
      box(ctx, -14, -34, 28, 32, 2, '#efe2c4');
      box(ctx, -14, -34, 28, 5, 1.5, stoff);
      box(ctx, -14, -29.5, 28, 1, 0.3, gold);
      for (const [x, y] of [[-6, -21], [0, -15], [6, -21], [-6, -9], [6, -9]]) dot(ctx, x, y, 1.2, 1.2, gold);
      box(ctx, -15, -58, 30, 8, 1.5, holz);
      // Himmel: Stoffdach mit Falten, vorn ein Volant in Bögen mit Goldborte
      box(ctx, -16, -95, 32, 36, 2, himmel);
      for (const x of [-10, -3.5, 3.5, 10]) stroke(ctx, darker(himmel, 0.16), 0.8, [[x * 0.55, -93], [x, -62]]);
      box(ctx, -16, -62, 32, 3, 0.5, stoff);
      for (let k = 0; k < 4; k++) oval(ctx, -12 + k * 8, -58.5, 4.2, 2.6, stoff);
      box(ctx, -16, -62.5, 32, 1.2, 0.3, gold);
      for (const x of [-15, 15]) dot(ctx, x, -96, 2.2, 2.2, gold);
      // vordere Pfosten bis unter den Himmel, Vorhänge in der Mitte gerafft
      for (const sg of [-1, 1]) {
        const x = sg * 15;
        box(ctx, x - 1.5, -60, 3, 60, 1, holz);
        poly(ctx, [[x - sg * 1, -60], [x - sg * 6.5, -60], [x - sg * 3, -40], [x - sg * 1, -40]], stoff);
        poly(ctx, [[x - sg * 1, -40], [x - sg * 3, -40], [x - sg * 5.5, -21], [x - sg * 1, -21]], darker(stoff, 0.12));
        box(ctx, sg > 0 ? x - 4 : x, -41.5, 4, 2.2, 0.5, gold);
        dot(ctx, x, -61, 2, 2, gold);
      }
    },
    zhtisch_gedeckt(ctx) {
      for (const sx of [-1, 1]) {
        oval(ctx, sx * 24, -11, 5.5, 3.5, '#8a6440');
        box(ctx, sx * 24 - 1, -10, 2, 10, 0.5, '#5a3a22');
      }
      for (const sx of [-1, 1]) box(ctx, sx * 14 - 1.5, -16, 3, 16, 0.5, '#5a3a22');
      box(ctx, -17, -22, 34, 11, 2, '#9a7448');
      box(ctx, -18, -23, 36, 9, 2, '#f0ead8');
      box(ctx, -18, -15.5, 36, 4.5, 1, '#e4dcc4');
      box(ctx, -4.5, -23, 9, 12, 1, '#a83a3a');
      for (const x of [-11, 10]) {
        oval(ctx, x, -19.5, 4.6, 2, '#ece8e0');
        oval(ctx, x, -20, 2.2, 1.1, x < 0 ? '#c88a48' : '#7aa04a');
      }
      oval(ctx, 0, -21, 4.2, 2.3, '#c8904a');
      for (const x of [-6, 6]) box(ctx, x - 1.4, -26, 2.8, 4, 0.8, '#8a6a4a');
      zhKerze2(ctx, 14, -23);
    },
    zhtisch_fest(ctx) {
      // Stühle an den Enden (Lehne außen), innerhalb des Bildes (±30)
      for (const sx of [-1, 1]) {
        box(ctx, sx * 24.5 - 4.5, -14, 9, 4, 1, '#8a6440');
        for (const dx of [-3.5, 2]) box(ctx, sx * 24.5 + dx, -10, 1.6, 10, 0.4, '#4a2e1a');
        box(ctx, sx > 0 ? 27 : -29.5, -31, 2.5, 18, 1, '#5a3a22');
        box(ctx, sx > 0 ? 26.5 : -30, -33, 3.5, 2.5, 0.8, '#d8b060');
      }
      for (const sx of [-1, 1]) box(ctx, sx * 16 - 1.5, -16, 3, 16, 0.6, '#4a2e1a');
      box(ctx, -19.5, -23, 39, 12, 2, '#7a5434');
      box(ctx, -19.5, -24, 39, 8, 2, '#9a7448');
      box(ctx, -19.5, -21, 39, 4, 1, '#8a2432');
      for (const y of [-21, -17.6]) box(ctx, -19.5, y, 39, 0.8, 0.3, '#d8b060');
      oval(ctx, 0, -20.5, 7.5, 2.6, '#d8d0c0');
      oval(ctx, 0, -23, 5.5, 3.2, '#8a4a22');
      oval(ctx, -1, -24.2, 3, 1.3, '#a8622e');
      for (const sx of [-1, 1]) box(ctx, sx * 5.5 - 1, -24, 2, 1.4, 0.5, '#f0e8d8');
      for (const x of [-16, -10, 10, 16]) {
        box(ctx, x - 0.6, -26, 1.2, 4, 0.3, '#d8b060');
        poly(ctx, [[x - 2.4, -29.5], [x + 2.4, -29.5], [x + 1, -26], [x - 1, -26]], '#e8c050');
      }
      for (const x of [-5, 5]) zhKerze2(ctx, x, -25, 8);
      for (const [x, y] of [[12, -21], [13.6, -21.8], [11, -22.6], [12.6, -23.4], [14, -23]]) dot(ctx, x, y, 1.2, 1.2, '#6a3a8a');
    },
    zhregal_alchemie(ctx) {
      box(ctx, -19, -48, 38, 48, 1, '#4a2e1a');
      box(ctx, -17, -46, 34, 45, 1, darker('#6a4a30', 0.22));
      for (const y of [-33, -18, -3]) box(ctx, -18, y, 36, 3, 0.5, '#8a6440');
      const fl = ['#7a4ac8', '#c84a6a', '#4ac8a0', '#e8c04a', '#4a8ae8'];
      for (let k = 0; k < 5; k++) {
        oval(ctx, -13 + k * 6.5, -22, 2.6, 3.2, fl[k]);
        box(ctx, -14 + k * 6.5, -28, 2, 3, 0.5, '#dfeef4');
        dot(ctx, -14 + k * 6.5, -23, 0.8, 0.8, '#ffffff');
      }
      for (const [x, c] of [[-12, fl[2]], [-6, fl[0]]]) {
        oval(ctx, x, -8, 3, 3.6, c);
        dot(ctx, x, -8, 1.6, 1.6, lighter(c, 0.45));
      }
      box(ctx, 2, -13, 13, 10, 4, '#2e3036');
      oval(ctx, 8.5, -12.5, 5.4, 1.6, '#6ae08a');
      box(ctx, 9, -39, 5, 3, 0.5, '#8a6a3a');
      oval(ctx, 11.5, -42, 3.4, 3.4, '#8affe0');
      for (let k = 0; k < 4; k++) box(ctx, -15 + k * 3.5, -45, 3, 11, 0.5, ['#4a2a6a', '#2a4a4a', '#6a2a2a', '#3a3a5a'][k]);
    },
    zhregal_schatz(ctx) {
      box(ctx, -19, -48, 38, 48, 1, '#4a2e1a');
      box(ctx, -17, -46, 34, 45, 1, darker('#7a5434', 0.25));
      for (const y of [-33, -18, -3]) box(ctx, -18, y, 36, 3, 0.5, '#b08c5c');
      poly(ctx, [[-7, -36], [7, -36], [8, -44], [4, -40], [0, -45], [-4, -40], [-8, -44]], '#e8c050');
      dot(ctx, 0, -38.5, 1.2, 1.2, '#e83a4a');
      for (const x of [11, 15]) for (let k = 0; k < 3; k++) oval(ctx, x, -35 - k * 2, 2.6, 1, k % 2 ? '#f0d070' : '#d8b040');
      for (const x of [-13, -6]) {
        box(ctx, x - 0.6, -24, 1.2, 4, 0.3, '#d8b060');
        poly(ctx, [[x - 2.6, -28], [x + 2.6, -28], [x + 1.2, -24], [x - 1.2, -24]], x < -10 ? '#e8c050' : '#c8ccd4');
      }
      for (const [x, c] of [[3, '#e83a4a'], [8, '#3a7ae8'], [13, '#3ac86a']]) poly(ctx, [[x, -27], [x + 2.4, -23.5], [x, -21], [x - 2.4, -23.5]], c);
      box(ctx, -15, -14, 15, 11, 2, '#7a4a2a');
      box(ctx, -15, -11, 15, 2, 0.5, '#d8b060');
      box(ctx, -8.5, -10, 2, 3, 0.5, '#d8b060');
      for (let k = 0; k < 4; k++) oval(ctx, 7, -5 - k * 2, 3, 1.1, k % 2 ? '#f0d070' : '#d8b040');
      for (let k = 0; k < 2; k++) oval(ctx, 13, -5 - k * 2, 3, 1.1, k % 2 ? '#f0d070' : '#d8b040');
    },
    zhwand_bild(ctx) {
      zhKommode2(ctx);
      poly(ctx, [[8, -22], [12, -22], [13, -26], [11, -30], [9, -30], [7, -26]], '#5a7ab8');
      dot(ctx, 10, -32, 2.4, 2.2, '#e8a0b8');
      box(ctx, -14, -58, 28, 22, 1, '#d8b060');
      box(ctx, -12, -56, 24, 18, 0.5, '#9ac8e8');
      poly(ctx, [[-12, -42], [-5, -47], [3, -43], [12, -46], [12, -38], [-12, -38]], '#6a9a4a');
      poly(ctx, [[-12, -40], [-2, -44], [6, -40], [6, -38], [-12, -38]], '#4a7a32');
      dot(ctx, 6, -51, 2.6, 2.6, '#ffe9a0');
      box(ctx, -14, -58, 28, 2, 0.5, lighter('#d8b060', 0.2));
    },
    zhwand_teppich(ctx) {
      zhKommode2(ctx);
      stroke(ctx, '#5a3a22', 2, [[-15, -60], [15, -60]]);
      for (const x of [-15, 15]) dot(ctx, x, -60, 1.8, 1.8, '#d8b060');
      box(ctx, -11, -59, 22, 31, 1, '#3a5a8a');
      box(ctx, -11, -59, 22, 2, 0.5, '#d8b060');
      box(ctx, -11, -30, 22, 2, 0.5, '#d8b060');
      for (const x of [-11, 9]) box(ctx, x, -59, 2, 31, 0.5, '#d8b060');
      box(ctx, -1, -42, 2, 8, 0.5, '#8a5a34');
      oval(ctx, 0, -46, 6.5, 6, '#4a8a3a');
      for (const [x, y] of [[-3, -48], [2.5, -44], [1, -50], [-2, -43.5]]) dot(ctx, x, y, 1.1, 1.1, '#e8c050');
      for (let k = 0; k < 7; k++) stroke(ctx, '#d8b060', 1, [[-9 + k * 3, -28], [-9 + k * 3, -25]]);
    },
    zhwand_wappen(ctx) {
      zhKommode2(ctx);
      box(ctx, 5, -26, 7, 4, 1, '#5a2a3a');
      box(ctx, 5, -26.5, 7, 1.2, 0.4, '#d8b060');
      for (const s of [-1, 1]) {
        stroke(ctx, '#c8d0dc', 2.2, [[s * -11, -30], [s * 12, -60]]);
        stroke(ctx, '#d8b060', 2, [[s * -12.5, -34], [s * -7.5, -30.5]]);
        stroke(ctx, '#5a3a22', 2.2, [[s * -11, -30], [s * -13, -27.5]]);
        dot(ctx, s * -13.5, -27, 1.4, 1.4, '#d8b060');
      }
      poly(ctx, [[-8, -55], [8, -55], [8, -45], [0, -36], [-8, -45]], '#2a4a8a');
      poly(ctx, [[-8, -48], [8, -53], [8, -50], [-8, -45]], '#d8b060');
      box(ctx, -8, -55, 16, 1.6, 0.4, '#d8b060');
      dot(ctx, 0, -48.5, 2.2, 2.2, '#e8c050');
    },
    zhecke_pflanze(ctx) {
      poly(ctx, [[-6, -12], [6, -12], [4.5, 0], [-4.5, 0]], '#c07a4a');
      box(ctx, -7, -14, 14, 3, 1, '#a8643a');
      for (const [a, l, w, c] of [[-1.1, 15, 4, '#3f7a34'], [-0.6, 20, 4.6, '#5a9a42'], [-0.15, 23, 4.6, '#3f7a34'], [0.3, 21, 4.6, '#4f8a3c'], [0.8, 17, 4.2, '#5a9a42'], [1.2, 13, 3.6, '#3f7a34']]) {
        zhBlatt2(ctx, 0, -13, a, l, w, c);
      }
    },
    zhecke_zitrone(ctx) {
      box(ctx, -8, -13, 16, 13, 2, '#7a5434');
      for (const y of [-11, -4]) stroke(ctx, '#3a2a1c', 1.2, [[-8, y], [8, y]]);
      box(ctx, -1.5, -36, 3, 24, 1, '#6b4a2e');
      for (const [x, y, r, c] of [[0, -48, 13, '#3f7a34'], [-8, -42, 8, '#4f8a3c'], [8, -43, 8, '#3a6e30'], [1, -58, 8, '#4f8a3c']]) oval(ctx, x, y, r, r * 0.92, c);
      for (const [x, y] of [[7, -42], [-6, -48], [3, -55], [-10, -40], [10, -49], [0, -38]]) oval(ctx, x, y, 2, 1.7, '#f4d83a');
    },
    zhtruhe(ctx) {
      box(ctx, -13, -12, 26, 12, 1.5, '#7a4a2a');
      box(ctx, -13, -20, 26, 9, 5, lighter('#7a4a2a', 0.08));
      for (const x of [-8, 6]) box(ctx, x, -20, 2.4, 20, 0.8, '#4a4e56');
      box(ctx, -1.6, -13, 3.2, 4, 0.8, '#d8b060');
    },
    zhleuchter(ctx) {
      oval(ctx, 0, -1, 6, 2, '#c9a35a');
      box(ctx, -1, -44, 2, 43, 0.8, '#c9a35a');
      for (const y of [-12, -27]) dot(ctx, 0, y, 1.8, 1.8, '#c9a35a');
      stroke(ctx, '#c9a35a', 1.6, [[-9, -40], [-9, -44], [9, -44], [9, -40]]);
      for (const [x, y] of [[-9, -40], [0, -45], [9, -40]]) {
        box(ctx, x - 2, y, 4, 1.6, 0.5, '#c9a35a');
        zhKerze2(ctx, x, y, 7);
      }
    },
    zhvase(ctx) {
      box(ctx, -1, -18, 2, 18, 0.5, '#5a3a22');
      oval(ctx, 0, -0.5, 5, 1.5, '#5a3a22');
      oval(ctx, 0, -18, 8, 2.4, '#8a6440');
      poly(ctx, [[-3, -19], [3, -19], [4.5, -24], [3, -30], [3.2, -31], [-3.2, -31], [-3, -30], [-4.5, -24]], '#4a6ab0');
      const cs = ['#e84a5a', '#f0c84a', '#f4f0e4', '#c8509a', '#e88a3a'];
      for (let k = 0; k < 6; k++) {
        const x = -7 + k * 2.8;
        const y = -36 - (k % 3) * 3;
        stroke(ctx, '#4a8a3a', 0.9, [[0, -30], [x, y]]);
        dot(ctx, x, y, 2, 2, cs[k % 5]);
      }
    },
    zhsessel(ctx) {
      box(ctx, -14, -38, 28, 24, 6, '#7a2e2e');
      box(ctx, 2, -39, 10, 14, 2, '#d8c49a');
      box(ctx, -15, -12, 30, 9, 2, '#6a2626');
      box(ctx, -12, -19, 24, 8, 2.5, '#9a4040');
      for (const x of [-18, 12]) box(ctx, x, -24, 6, 16, 3, '#6e2828');
      box(ctx, -7, -20, 8, 2.6, 0.5, '#2a4a7a');
      for (const x of [-12, 12]) dot(ctx, x, -2, 1.6, 1.4, '#3a2416');
    }
  });
}
if (typeof FURN2_DEPTH !== 'undefined') {
  Object.assign(FURN2_DEPTH, {
    zhbett_flicken: 0.8, zhbett_himmel: 0.8, zhtisch_gedeckt: 0.3, zhtisch_fest: 0.32, zhregal_alchemie: 0.2, zhregal_schatz: 0.2,
    zhwand_bild: 0.2, zhwand_teppich: 0.2, zhwand_wappen: 0.2, zhecke_pflanze: 0.2, zhecke_zitrone: 0.2, zhtruhe: 0.2, zhleuchter: 0.2, zhvase: 0.2, zhsessel: 0.3
  });
}
// Teppiche im Raumbild (Mitte x, y in Pixeln)
const ZH_TEPPICH2 = {
  blau(ctx, x, y) {
    for (const [rx, ry, c] of [[32, 21, '#2e4a7a'], [26, 17, '#4a6aa0'], [17, 11, '#e8dcb8'], [8, 5, '#3a5a8e']]) oval(ctx, x, y, rx, ry, c);
  },
  fell(ctx, x, y) {
    for (const [dx, dy] of [[-22, -12], [22, -12], [-23, 12], [23, 12]]) oval(ctx, x + dx, y + dy, 9, 5, '#d8c8a8');
    oval(ctx, x, y, 27, 17, '#d8c8a8');
    oval(ctx, x, y, 17, 10, '#b89a72');
    oval(ctx, x, y - 1, 9, 5, '#e8dcc4');
  },
  pracht(ctx, x, y) {
    for (const sx of [-1, 1]) for (let k = 0; k < 9; k++) box(ctx, x + sx * 38 - 1.5, y - 20 + k * 5, 3, 1.6, 0.5, '#e8c878');
    box(ctx, x - 37, y - 24, 74, 48, 3, '#6a1e2a');
    box(ctx, x - 34, y - 21, 68, 42, 2, '#d8b060');
    box(ctx, x - 32, y - 19, 64, 38, 2, '#8a2432');
    box(ctx, x - 19, y - 10, 38, 20, 3, '#2a3a6a');
    poly(ctx, [[x, y - 8], [x + 8, y], [x, y + 8], [x - 8, y]], '#d8b060');
    poly(ctx, [[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], '#8a2432');
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) poly(ctx, [[x + sx * 26, y + sy * 13 - 3], [x + sx * 26 + 3, y + sy * 13], [x + sx * 26, y + sy * 13 + 3], [x + sx * 26 - 3, y + sy * 13]], '#d8b060');
  }
};
// 2D: Schmuck draußen (Typ zhdeko, roof = Stück)
const ZH_DEKO2 = {
  vogel(ctx) {
    box(ctx, -8, -5, 16, 5, 1.5, '#8e8a80');
    box(ctx, -3.5, -23, 7, 19, 1, '#a8a49a');
    oval(ctx, 0, -24, 13, 4.5, '#b8b4aa');
    oval(ctx, 0, -24.6, 10.5, 3, '#6ab0d8');
    oval(ctx, 10, -29, 3.6, 2.6, '#8a6a4a');
    dot(ctx, 12.6, -31, 2.1, 2.1, '#8a6a4a');
    poly(ctx, [[14.4, -31.4], [17, -30.6], [14.4, -30]], '#e8a040');
    oval(ctx, 9.5, -27.8, 2.2, 1.4, '#e8d8b8');
  },
  uhr(ctx) {
    box(ctx, -9, -4, 18, 4, 1, '#9a9284');
    box(ctx, -5, -25, 10, 22, 1, '#b8b0a0');
    oval(ctx, 0, -26, 12.5, 4.8, lighter('#b8b0a0', 0.1));
    oval(ctx, 0, -26.6, 10.5, 3.6, '#d8d0bc');
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      dot(ctx, Math.cos(a) * 8.5, -26.6 + Math.sin(a) * 2.9, 0.6, 0.45, '#5a5448');
    }
    poly(ctx, [[0, -26.6], [0, -35], [6, -26.6]], '#8a6a3a');
  },
  brunnen(ctx) {
    if (typeof PROP_ART === 'undefined' || !PROP_ART.zierbrunnen) return;
    ctx.save();
    ctx.scale(0.62, 0.62);
    PROP_ART.zierbrunnen(ctx, { roof: '' });
    ctx.restore();
  },
  tonne(ctx) {
    box(ctx, -9, -24, 18, 24, 5, '#7a5434');
    for (const y of [-19, -6]) stroke(ctx, '#3a2a1c', 1.5, [[-9, y], [9, y]]);
    oval(ctx, 0, -24, 8, 2.4, '#4a7aa0');
    box(ctx, 11, -9, 8, 9, 2, '#7a8a86');
    stroke(ctx, '#7a8a86', 1.6, [[18, -7], [23, -13]]);
    stroke(ctx, '#7a8a86', 1.2, [[12, -9], [13, -13], [17, -13], [18, -9]]);
  },
  scheuche(ctx) {
    box(ctx, -1.5, -58, 3, 58, 0.8, '#6b4a2e');
    box(ctx, -19, -44, 38, 3, 1, '#6b4a2e');
    box(ctx, -10, -24, 20, 7, 2, '#7a5a3a');
    for (const x of [-4, 4]) poly(ctx, [[x - 2.5, -17], [x + 2.5, -17], [x, -11]], '#e0c060');
    for (const s of [-1, 1]) {
      box(ctx, s > 0 ? 8 : -19, -46, 11, 6.5, 2, '#5a7aa8');
      poly(ctx, [[s * 19, -47], [s * 25, -49], [s * 25, -40], [s * 19, -40]], '#e0c060');
    }
    box(ctx, -10, -46, 20, 22, 3, '#5a7aa8');
    box(ctx, 2, -39, 5, 5, 0.5, '#c8a040');
    oval(ctx, 0, -51, 6, 6.4, '#c8b088');
    for (const x of [-2.2, 2.2]) dot(ctx, x, -52, 0.9, 0.9, '#2a2018');
    stroke(ctx, '#5a4028', 0.8, [[-2.4, -48.5], [2.4, -48.5]]);
    oval(ctx, 0, -56.5, 10.5, 2.6, '#d8b860');
    box(ctx, -4.5, -63, 9, 6.5, 2, '#d8b860');
    box(ctx, -4.5, -58.5, 9, 1.6, 0.4, '#a83a3a');
  },
  bienen(ctx) {
    for (const x of [-9, 8]) box(ctx, x, -16, 2, 16, 0.5, '#7a5434');
    box(ctx, -12, -18, 24, 3, 1, '#8a6440');
    for (const [y, w] of [[-21, 20], [-26, 19], [-31, 16], [-35, 11], [-38, 6]]) box(ctx, -w / 2, y - 3, w, 5.5, 2.6, '#d8b060');
    for (const y of [-22.5, -27.5, -32]) stroke(ctx, '#b08a40', 0.9, [[-9, y], [9, y]]);
    dot(ctx, 0, -20.5, 2, 1.6, '#2a2018');
    for (const [x, y] of [[9, -34], [-8, -40], [13, -26]]) dot(ctx, x, y, 1.3, 1, '#e8b830');
  }
};
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhdeko = (ctx, pr) => {
    const f = ZH_DEKO2[pr && pr.roof];
    if (f) f(ctx, pr);
  };
  if (typeof PROP_BOUNDS !== 'undefined') PROP_BOUNDS.zhdeko = { x: -32, y: -68, w: 64, h: 74 };
}
