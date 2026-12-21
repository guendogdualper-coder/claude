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
//   (Teil 2) Trophäen und Rüstungsständer (unten), Beete folgen.
// - Spielstand: p.zuhause = { ret: { x, y } (Rückweg), tipp: 1 (Hinweis gezeigt), n: Heimkehren, tro, st (Teil 2) }.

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
    townLane(w.ground, w.obj, w.deco, R.cx, R.cy, [[-0.6, 1.6], [-2.8, 2.6], [-5, 2.2], [-6.6, 2.4]]);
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
    for (const [dx, dy, kind] of [[-2.4, -8.6, 'blumen'], [2.4, -8.6, 'blumen'], [-13.5, -1.6, 'farn'], [-10.2, 5.6, 'blumen']]) {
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
function zhBlock(p) {
  if (!p) return 'Einen Moment …';
  if (p.level < ZH.minLevel) return `Dein Zuhause wartet ab Stufe ${ZH.minLevel} auf dich.`;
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
  zhWarp(at);
  return true;
}

// --- Anzeige im Tal (oben links unter der Figur): Name und „Verlassen“ -------------------------------------------------
const zh = { el: null, key: '', portalT: 0, placeAt: 0, css: false };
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
    '.zh-seite .zh-liste li{margin:2px 0;break-inside:avoid}.zh-seite .zh-ja{color:#ffe6a0}.zh-seite .zh-nein{opacity:.6}';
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
    });
    document.body.appendChild(zh.el);
  }
  const own = zhSlotOf(p.name) === s;
  const near = own ? zhNahe(p, s) : '';
  const key = [s, own, near].join('|');
  if (key !== zh.key) {
    zh.key = key;
    zh.el.innerHTML = `<div class="zh-t">${own ? 'Dein Zuhause' : 'Ein stilles Tal'}</div>` +
      `<div class="zh-l">${near ? zhEsc(near) : own ? 'Haus, Garten und Hausteich' : 'Hier wohnt jemand anderes'}</div>` +
      '<div class="zh-b"><button type="button" data-zh="raus">Verlassen</button></div>';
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
function zhNahe(p, s) {
  const bosse = zhBosse();
  const tro = zhTro(p);
  let best = '';
  let bd = 1.6 * TILE;
  zhSockel(s).forEach((k, i) => {
    const d = hyp(p.x - k.x, feetY(p) - k.y);
    if (d < bd && bosse[i]) {
      bd = d;
      const n = MONSTER_TYPES[bosse[i]].name;
      best = tro.includes(bosse[i]) ? `Trophäe: ${n}` : `Leerer Sockel – wartet auf ${n}`;
    }
  });
  const pa = zhPuppeAt(s);
  if (hyp(p.x - pa.x, feetY(p) - pa.y) < Math.min(bd, 1.6 * TILE)) best = 'Rüstungsständer – Aussehen im Reiter „Zuhause“';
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
    (drin ? '<button type="button" class="zh-knopf" data-zh="raus">Zurück nach draußen</button>'
      : `<button type="button" class="zh-knopf" data-zh="heim"${why ? ' disabled' : ''}>Nach Hause</button>`) +
    (why && !drin ? `<p class="hint-text">${zhEsc(why)}</p>` : '') +
    '<p class="hint-text">Nach Hause kommst du von überall – nur nicht mitten im Kampf, in der Arena, im Turm, im Risslauf oder ' +
    'im Duell. Zurück geht es durch das Tor im Süden oder mit „Verlassen“, genau dorthin, wo du losgegangen bist.</p>' +
    '</section>' + zhTroHtml(p) + zhStandHtml(p) + '</div>';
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
      'Im <b>Trophäenhof</b> steht für jeden besiegten Endboss eine Bronzestatue, und im Haus trägt der <b>Rüstungsständer</b> ' +
      'das Aussehen, das du ihm im Reiter „Zuhause“ anziehst.',
    k: 'zuhause haus heim tal eigenes garten teich hausteich nach hause wohnen trophäe trophäen statue rüstungsständer puppe'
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
// Die Puppe als Spielerfigur ohne Gesicht (look.puppe): Klasse, Weg und Körper der Figur, Ausrüstung aus den Schlüsseln
function zhPuppeFig(p, s) {
  const Z = zhState(p);
  const at = zhPuppeAt(s);
  const eq = {};
  if (Z.st && Z.st.k && zhGdOk()) {
    for (const sl of GD_SLOTS) {
      const L = gdLies(Z.st.k[sl]);
      if (L && L.s === sl) eq[sl] = gdTeil(L);
    }
  }
  const look = Object.assign({}, p.look || {}, { hair: 5, bart: 0, mark: 0, helm: 1, puppe: 1 });
  return {
    remote: true, zhPuppe: true, peerId: 'zh-puppe', name: '', classId: p.classId, path: p.path, level: p.level, look, equipment: eq,
    buffs: [], x: at.x, y: at.y - 11 * 0.8, tx: at.x, ty: at.y, r: 11, facing: { x: 0, y: 1 }, moving: false, hp: 1, maxHp: 1, dead: false,
    swing: 0, swingDur: 0.3, swingKind: 'combo', combo: 0, spin: 0, riding: false, horseTier: 1, seq: 0, say: '', sayUntil: 0, guild: '', gs: 0, rk: 0
  };
}

// --- Was im eigenen Tal zu sehen ist (viermal je Sekunde neu geprüft, zhTick) -------------------------------------------
// zh.show = { s, items (2D-Statuen), fig (Puppe), ex3 (3D: Statuen und Puppe für V3.extra) } oder null
function zhShowUpdate() {
  const p = game.player;
  const s = p && game.running && !p.dead ? zhSlotAt(p.x, p.y) : -1;
  if (s < 0 || zhSlotOf(p.name) !== s) {
    zh.show = null;
    zh.showKey = '';
    return;
  }
  const Z = zhState(p);
  const bosse = zhBosse();
  const tro = zhTro(p);
  const key = [s, bosse.join(','), tro.join(','), JSON.stringify(Z.st || null), p.classId, p.path, JSON.stringify(p.look || {})].join('|');
  if (key === zh.showKey && zh.show) return;
  zh.showKey = key;
  const sock = zhSockel(s);
  const items = [];
  const ex3 = [];
  bosse.forEach((id, i) => {
    if (!tro.includes(id)) return;
    const k = sock[i];
    items.push({ worldObj: 'zhtro', typeId: id, x: k.x, y: k.y + 1 });
    ex3.push({ zhTro: id, x: k.x, y: k.y, rot: k.rot, r: 11 });
  });
  const fig = zhPuppeFig(p, s);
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
