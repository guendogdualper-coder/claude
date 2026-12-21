'use strict';
// Eigenes Zuhause (seit 16.45; Endgame-Idee 7 aus docs/endgame-langzeit.md, Stand und Plan in docs/zuhause.md).
// Teil 1: Jede Figur ab Stufe 10 hat ein eigenes kleines Tal: Wiese mit Bäumen und Blumen, ein Haus zum Hineingehen
// (Kamin, Bett, Tisch, Regal, Kräuterbord), davor ein Kräuter- und Blumengarten, Brunnen, Holzstoß, Wäscheleine, Bank
// und Laternen, und ein Teich mit eigenen Fischen (Gewässer „Hausteich“, angeln.js). Hin geht es über den Reiter
// „Zuhause“ im Charakterfenster – von überall, nur nicht mitten im Kampf, in der Arena, im Turm, im Risslauf oder im
// Duell. Zurück geht es durch das Tor im Süden oder mit dem Knopf in der Anzeige oben links, genau an die Stelle, an der
// man losging.
// - Lage: 16 Täler im Fels unter den Gildenhallen (Kacheln x 1094–1566, y 1290–1388; dort war bisher nur Fels), zwei
//   Reihen zu acht. Welches Tal einer Figur gehört, folgt aus ihrem Namen (zhSlotOf). Teilen sich zwei Figuren im selben
//   Kanal ein Tal, sehen sie sich dort – mehr passiert nicht.
// - Gebaut wird beim Erzeugen der Welt (zhBuild über generateWorld), wie die Hallen der Turnierarena und die
//   Gildenhallen: alle Täler sehen gleich aus. Was jeder selbst hineinstellt (Trophäen, Rüstungsständer, Beete), folgt
//   in den nächsten Teilen.
// - Spielstand: p.zuhause = { ret: { x, y } (Rückweg), tipp: 1 (Hinweis gezeigt), n: Heimkehren }.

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
    '.zh-seite .zh-knopf{margin:6px 0 2px;font-size:14px;padding:7px 16px}';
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
  const key = [s, own].join('|');
  if (key !== zh.key) {
    zh.key = key;
    zh.el.innerHTML = `<div class="zh-t">${own ? 'Dein Zuhause' : 'Ein stilles Tal'}</div>` +
      `<div class="zh-l">${own ? 'Haus, Garten und Hausteich' : 'Hier wohnt jemand anderes'}</div>` +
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
  zhHud();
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
    '</section></div>';
}
function zhSeiteBind(root) {
  if (!root) return;
  root.querySelectorAll('[data-zh]').forEach((b) => b.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (b.dataset.zh === 'heim') zhEnter();
    else if (b.dataset.zh === 'raus') zhLeave();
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
      'Zurück geht es durch das Tor im Süden oder mit „Verlassen“, genau an die Stelle, an der du losgegangen bist.',
    k: 'zuhause haus heim tal eigenes garten teich hausteich nach hause wohnen'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => `Ab Stufe ${ZH.minLevel} hast du ein eigenes Zuhause mit Haus, Garten und Hausteich – Charakterfenster → Zuhause.`, ZH.minLevel]);
}
