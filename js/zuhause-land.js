// Zuhause Teil 13 (seit 16.57): mehr Land, Roden und alles versetzen.
// - Das Tal ist größer geworden (zuhause.js ZH): Am Anfang gehört einem das Grundstück, so groß wie bis 16.56 das ganze
//   Tal. Dahinter liegt Wildnis mit Bäumen, Tannen und Felsen. Im Bauen-Modus (Werkzeug „Land“) kauft man fünf Stufen
//   Land dazu, bis das ganze Tal einem gehört. Gebaut wird nur auf eigenem Land.
// - Roden: Bäume, Tannen, Kirschbäume und Felsen auf eigenem Land antippen (oder darüberziehen) – gegen Gold sind sie weg,
//   manchmal liegt ein Samen darunter. Gerodet bleibt gerodet (p.zuhause.frei).
// - Versetzen: Mit „Verschieben“ lassen sich jetzt auch das Haus, Mauern, Tore, Türme, Laternen, Bank, Brunnen, Holzstoß,
//   Fass, Wäscheleine, Kübel, die Kochstelle und die Goldmine (zuhause-mine.js) greifen. Fest bleiben Teich und
//   Trophäenhof.
// Spielstand: p.zuhause.land (0–5), p.zuhause.frei = [Kennung der gerodeten Kachel …], p.zuhause.lage.haus = [x, y]
// (linke obere Ecke des Hauses), Lage der Hofstücke wie die der Beete. Gäste bekommen das mit (zhBesuchStand).

ZH.land = {
  hw: [23, 25, 27, 29, 31, 33],
  hh: [17, 18.6, 20.2, 21.8, 23.4, 25],
  preis: [0, 15000, 40000, 90000, 180000, 350000],
  name: ['Grundstück', 'Erste Wiese', 'Zweite Wiese', 'Waldrand', 'Lichtung', 'Das ganze Tal']
};
// Roden: Preis je Art (Gold); Samen darunter mit dieser Wahrscheinlichkeit
const ZL_HIN = {
  [OBJ.TREE]: { name: 'Baum', preis: 400, farben: ['#4f8f3a', '#7ab04a', '#6b4a2e'] },
  [OBJ.BLOSSOM]: { name: 'Kirschbaum', preis: 500, farben: ['#f0a8c0', '#ffd0dc', '#6b4a2e'] },
  [OBJ.PINE]: { name: 'Tanne', preis: 350, farben: ['#2e6646', '#4a8a5a', '#5a3a22'] },
  [OBJ.ROCK]: { name: 'Felsen', preis: 600, farben: ['#9a948a', '#c8c2b4', '#6a645a'] }
};
const ZL_SAMEN = 0.35;
// Stücke auf dem Hof, die bis 16.56 fest standen: Standardplatz (linke obere Kachel ab der Mitte), Größe, Lage des
// Requisits in der Fläche (o), wo es bis 16.56 stand (alt, zum Finden in der Welt), Höhe für das Antippen
const ZL_HOF = [
  { key: 'l0', typ: 'lantern', name: 'Laterne', t: [-3, -7], w: 1, h: 1, o: [0.5, 0.4], alt: [-2, -6.6], hoch: 1.2 },
  { key: 'l1', typ: 'lantern', name: 'Laterne', t: [2, -7], w: 1, h: 1, o: [0.5, 0.4], alt: [2, -6.6], hoch: 1.2 },
  { key: 'l2', typ: 'lantern', name: 'Laterne', t: [-3, 3], w: 1, h: 1, o: [0.5, 0.2], alt: [-2, 3.2], hoch: 1.2 },
  { key: 'l3', typ: 'lantern', name: 'Laterne', t: [2, 9], w: 1, h: 1, o: [0.5, 0.6], alt: [2, 9.6], hoch: 1.2 },
  { key: 'l4', typ: 'lantern', name: 'Laterne', t: [-3, 15], w: 1, h: 1, o: [0.5, 0.4], alt: [-2, 15.4], hoch: 1.2 },
  { key: 'l5', typ: 'lantern', name: 'Laterne', t: [6, 6], w: 1, h: 1, o: [0.6, 0.4], alt: [6.6, 6.4], hoch: 1.2 },
  { key: 'bank', typ: 'bench', name: 'Bank', t: [11, 7], w: 2, h: 1, o: [1, 0.9], alt: [12, 7.9], hoch: 0.5 },
  { key: 'ybrunnen', typ: 'well', name: 'Brunnen', t: [-8, -10], w: 2, h: 2, o: [0.5, 1.5], alt: [-7.5, -8.5], hoch: 1.2 },
  { key: 'holz', typ: 'woodpile', name: 'Holzstoß', t: [5, -12], w: 2, h: 2, o: [0.6, 0.8], alt: [5.6, -11.2], hoch: 0.6 },
  { key: 'fass', typ: 'barrel', name: 'Fass', t: [-6, -10], w: 1, h: 1, o: [0.7, 0.8], alt: [-5.3, -9.2], hoch: 0.6 },
  { key: 'waesche', typ: 'waesche', name: 'Wäscheleine', t: [-12, -13], w: 4, h: 1, o: [1.5, 0.6], alt: [-10.5, -12.4], hoch: 1.2 },
  { key: 'pf0', typ: 'planter', name: 'Farn im Kübel', t: [-20, 4], w: 1, h: 1, o: [0.4, 0.8], alt: [-19.6, 4.8], hoch: 0.6 },
  { key: 'pf1', typ: 'planter', name: 'Blumenkübel', t: [-7, 5], w: 1, h: 1, o: [0.6, 0.9], alt: [-6.4, 5.9], hoch: 0.6 },
  { key: 'herd', typ: 'npc', name: 'Kochstelle', t: [-8, -2], w: 3, h: 3, o: [1.8, 1.7], alt: [-6.2, -0.3], hoch: 1.4 }
];
const ZL_HOF_BY = Object.fromEntries(ZL_HOF.map((D) => [D.key, D]));
// Kennung einer Kachel (ab der Mitte des Tals) für p.zuhause.frei
const zlCode = (ox, oy) => (oy + 50) * 100 + ox + 50;
const zlUncode = (c) => [(c % 100) - 50, Math.floor(c / 100) - 50];

// --- Wessen Tal, wie viel Land ------------------------------------------------------------------------------------------
// eigenes Tal: der eigene Stand; zu Besuch: was der Gastgeber geschickt hat; sonst nichts (Grundstück, alles wild)
function zlQuelle(s) {
  const p = game.player;
  if (!p) return null;
  const B = typeof zhBesuchHier === 'function' ? zhBesuchHier(p, s) : null;
  if (B) return { land: (B.dat && B.dat.land) || 0, frei: (B.dat && B.dat.frei) || [], mine: (B.dat && B.dat.mine) || 0, gast: true };
  if (zhSlotOf(p.name) !== s) return null;
  const Z = zhState(p);
  return { land: Z.land || 0, frei: Z.frei || [], mine: Z.mine ? Z.mine.st : 0, Z };
}
// kurz gemerkt: das Raster fragt das für jede Kachel (zhKachelFrei)
const ZL_C = { s: -1, k: 0, t: 0, p: null };
const zlStufe = (s) => {
  const now = performance.now();
  if (ZL_C.s === s && ZL_C.p === game.player && now - ZL_C.t < 300) return ZL_C.k;
  const Q = zlQuelle(s);
  Object.assign(ZL_C, { s, k: Q ? Q.land : 0, t: now, p: game.player });
  return ZL_C.k;
};
const zlHw = (s) => ZH.land.hw[zlStufe(s)];
const zlHh = (s) => ZH.land.hh[zlStufe(s)];
// Liegt die Kachel (ab der Mitte) im Land der Stufe k? Gleiche Form wie die Wiese (zhInPlot): Stufe 0 ist genau das Tal
// bis 16.56
function zlImLand(s, ox, oy, k) {
  if (k == null) k = zlStufe(s);
  const hw = ZH.land.hw[k];
  const hh = ZH.land.hh[k];
  const dx = ox + 0.5;
  const dy = oy + 0.5;
  const ax = Math.abs(dx) / hw;
  const ay = Math.abs(dy) / hh;
  if (ax > 1.12 || ay > 1.12) return false;
  const a = Math.atan2(dy / hh, dx / hw);
  return Math.pow(ax ** 4 + ay ** 4, 0.25) <= 1 + 0.05 * Math.sin(5 * a + s * 1.7) + 0.035 * Math.sin(9 * a + s * 0.9);
}
// bebaubar: im Land und nicht in der untersten Reihe vor dem Rand (wie bis 16.56 vor der Tornische)
const zlBaubar = (s, ox, oy, k) => {
  if (k == null) k = zlStufe(s);
  return zlImLand(s, ox, oy, k) && oy < ZH.land.hh[k] - 1;
};
function zlLandPruefen(v) {
  return Number.isInteger(v) && v >= 0 && v < ZH.land.hw.length ? v : 0;
}
function zlFreiPruefen(v) {
  if (!Array.isArray(v)) return [];
  const out = [];
  const seen = new Set();
  for (const c of v) {
    if (!Number.isInteger(c) || c < 0 || c >= 10000 || seen.has(c)) continue;
    seen.add(c);
    out.push(c);
    if (out.length >= 3000) break;
  }
  return out;
}
if (typeof zhState === 'function') {
  const _zlState = zhState;
  // eslint-disable-next-line no-global-assign
  zhState = function (p) {
    const Z = _zlState(p);
    if (Z.land != null) Z.land = zlLandPruefen(Z.land);
    if (Z.frei != null && !(Array.isArray(Z.frei) && Z.frei.length <= 3000 && Z.frei.every(Number.isInteger))) Z.frei = zlFreiPruefen(Z.frei);
    return Z;
  };
}

// --- Welt: Wildnis, Hindernisse, Hofstücke ----------------------------------------------------------------------------
// Bodenart, wie zhBuild sie ohne Haus auf die Wiese legt
function zlGras(x, y) {
  const h = tileHash(x, y);
  return { g: h % 5 === 0 ? GROUND.MEADOW : GROUND.GRASS, d: h % 13 === 0 ? DECO.TUFT : h % 29 === 0 ? [DECO.FLOWER_WHITE, DECO.FLOWER_YELLOW, DECO.FLOWER_RED][h % 3] : DECO.NONE };
}
function zlBuild(w) {
  const HIN = [OBJ.TREE, OBJ.BLOSSOM, OBJ.PINE, OBJ.ROCK];
  w.zlHin = [];
  w.zlG0 = [];
  w.zlHausStd = [];
  for (let s = 0; s < ZH.slots; s++) {
    const R = zhRect(s);
    const ZP = w.zhProps && w.zhProps[s];
    // bis 16.56 feste Sperren unter Brunnen, Holzstoß und Fass: die setzt jetzt zhDekoBlocker nach der Lage
    for (const [ox, oy] of [[-8, -9], [5, -12], [-6, -10]]) {
      const i = (R.cy + oy) * MAP_W + R.cx + ox;
      if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
    }
    // Hofstücke in der Welt finden (Requisit bzw. die Kochstelle)
    if (ZP) {
      ZP.hof = {};
      for (const D of ZL_HOF) {
        const x = (R.cx + D.alt[0]) * TILE;
        const y = (R.cy + D.alt[1]) * TILE;
        const list = D.typ === 'npc' ? w.npcs.filter((n) => n.id === 'kochstelle') : w.props.filter((pr) => pr.type === D.typ);
        const pr = list.find((o) => Math.abs(o.x - x) < 3 && Math.abs(o.y - y) < 3);
        if (!pr) continue;
        if (D.typ !== 'npc') pr.zlTyp = pr.type;
        ZP.hof[D.key] = pr;
      }
      ZP.puppe = w.props.find((pr) => pr.type === 'zhpuppe' && zhSlotAt(pr.x, pr.y) === s) || null;
      // Goldmine (zuhause-mine.js): erst leer
      ZP.mine = { type: 'zhleer', roof: '', x: (R.cx + 9) * TILE, y: (R.cy - 7) * TILE };
      w.props.push(ZP.mine);
    }
    const H = (w.houses || []).find((h) => h.zuhause === s);
    if (H) w.zlHausStd[s] = { x: H.x, y: H.y, w: H.w, h: H.h };
    // Wildnis hinter dem Grundstück: Bäume, Tannen, Kirschen und Felsen, dazwischen hohes Gras und Büsche. Nie zwei
    // Hindernisse direkt nebeneinander (es bleibt immer ein Durchgang), nicht auf dem Weg zum Tor
    const L = [];
    for (let y = R.y; y < R.y + R.h; y++) {
      for (let x = R.x; x < R.x + R.w; x++) {
        if (!zhInPlot(s, x, y)) continue;
        const i = y * MAP_W + x;
        const ox = x - R.cx;
        const oy = y - R.cy;
        if (zlImLand(s, ox, oy, 0)) {
          if (HIN.includes(w.obj[i])) L.push({ i, c: zlCode(ox, oy), k: w.obj[i] });
          continue;
        }
        if (w.obj[i] || w.ground[i] === GROUND.WATER) continue;
        const h = tileHash(x * 3 + 7, y * 5 + 11);
        const weg = ox >= -3 && ox <= 2;
        const tor = oy > ZH.hh - 5 && Math.abs(ox) < 6;
        const rand = !zhInPlot(s, x - 1, y) || !zhInPlot(s, x + 1, y) || !zhInPlot(s, x, y - 1) || !zhInPlot(s, x, y + 1);
        if (!weg && !tor && !rand && h % 100 < 21 && !HIN.includes(w.obj[i - 1]) && !HIN.includes(w.obj[i - MAP_W]) && !HIN.includes(w.obj[i - MAP_W - 1]) && !HIN.includes(w.obj[i - MAP_W + 1])) {
          const r = (h >> 9) % 100;
          const k = r < 36 ? OBJ.TREE : r < 46 ? OBJ.BLOSSOM : r < 74 ? OBJ.PINE : OBJ.ROCK;
          w.obj[i] = k;
          w.deco[i] = DECO.NONE;
          L.push({ i, c: zlCode(ox, oy), k });
          continue;
        }
        if (weg) continue;
        // wilder Boden: mehr Wiese, Büschel und Büsche
        if (h % 3 === 0) w.ground[i] = GROUND.MEADOW;
        const d = (h >> 4) % 23;
        w.deco[i] = d < 5 ? DECO.TUFT : d < 7 ? DECO.SHRUB : d === 7 ? DECO.FLOWER_WHITE : d === 8 ? DECO.MUSHROOM : d === 9 ? DECO.STUMP : w.deco[i];
      }
    }
    w.zlHin[s] = L;
    // Boden und Blumen merken (Haus versetzen: alter Platz wird wieder Wiese; zhDecoFrei)
    const G0 = new Uint8Array(R.w * R.h);
    const D0 = new Uint8Array(R.w * R.h);
    for (let y = 0; y < R.h; y++) {
      for (let x = 0; x < R.w; x++) {
        G0[y * R.w + x] = w.ground[(R.y + y) * MAP_W + R.x + x];
        D0[y * R.w + x] = w.deco[(R.y + y) * MAP_W + R.x + x];
      }
    }
    w.zlG0[s] = G0;
    (w.zhDeco0 || (w.zhDeco0 = []))[s] = D0;
  }
  // die vorgemerkten Plätze der Hofstücke gelten nicht mehr: dort stehen jetzt die Stücke selbst (zhDekoBlocker)
  if (typeof ZH_BAU_RES !== 'undefined') ZH_BAU_RES.clear();
}
if (typeof generateWorld === 'function') {
  const _zlGen = generateWorld;
  // eslint-disable-next-line no-global-assign
  generateWorld = function () {
    const w = _zlGen();
    try { zlBuild(w); } catch (err) { console.warn('Land:', err); }
    return w;
  };
}

// --- Lage: Hofstücke, Haus, Goldmine -----------------------------------------------------------------------------------
if (typeof zhLageStd === 'function') {
  const _zlStd = zhLageStd;
  // eslint-disable-next-line no-global-assign
  zhLageStd = function (key) {
    const D = ZL_HOF_BY[key];
    if (D) return D.t;
    if (key === 'haus') return [ZH.haus.dx, ZH.haus.dy];
    if (key === 'mine') return [9, -8];
    return _zlStd(key);
  };
}
if (typeof zhLagePruefen === 'function') {
  const _zlPruefen = zhLagePruefen;
  // eslint-disable-next-line no-global-assign
  zhLagePruefen = function (L) {
    const out = _zlPruefen(L);
    if (!L || typeof L !== 'object' || Array.isArray(L)) return out;
    for (const k of Object.keys(L)) {
      if (!ZL_HOF_BY[k] && k !== 'haus' && k !== 'mine') continue;
      const v = L[k];
      if (!Array.isArray(v) || v.length !== 2 || !Number.isInteger(v[0]) || !Number.isInteger(v[1])) continue;
      if (Math.abs(v[0]) > ZH.hw + 1 || Math.abs(v[1]) > ZH.hh + 1) continue;
      out[k] = [v[0], v[1]];
    }
    return out;
  };
}
const zlRechteck = (tx, ty, w, h) => {
  const out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push([tx + x, ty + y]);
  return out;
};
// Requisit eines Hofstücks an einer Stelle (für den Geist beim Ziehen)
function zlHofProp(s, D, tx, ty) {
  const R = zhRect(s);
  const ZP = game.world.zhProps && game.world.zhProps[s];
  const pr = ZP && ZP.hof && ZP.hof[D.key];
  const x = (R.cx + tx + D.o[0]) * TILE;
  const y = (R.cy + ty + D.o[1]) * TILE;
  if (!pr || D.typ === 'npc') return { type: 'zhleer', roof: '', x, y };
  return { type: pr.zlTyp, roof: pr.roof, rot: pr.rot, fine: pr.fine, x, y };
}
if (typeof zhTeile === 'function') {
  const _zlTeile = zhTeile;
  // eslint-disable-next-line no-global-assign
  zhTeile = function (s, dk, plus) {
    const out = _zlTeile(s, dk, plus);
    const w = game.world;
    const ZP = w && w.zhProps && w.zhProps[s];
    if (!ZP || !ZP.hof) return out;
    for (const D of ZL_HOF) {
      if (!ZP.hof[D.key]) continue;
      const [tx, ty] = zhLageVon(s, D.key);
      out.push({ key: D.key, art: 'hof', name: D.name, tx, ty, w: D.w, h: D.h, blk: zlRechteck(tx, ty, D.w, D.h), hoch: D.hoch, prop: (x, y) => zlHofProp(s, D, x, y) });
    }
    const Q = zlQuelle(s);
    if (Q && Q.mine && typeof zmProp === 'function') {
      const [tx, ty] = zhLageVon(s, 'mine');
      out.push({ key: 'mine', art: 'mine', name: 'Goldmine', tx, ty, w: 2, h: 2, blk: zlRechteck(tx, ty, 2, 2), hoch: 2.2, prop: (x, y) => zmProp(s, Q.mine, x, y) });
    }
    return out;
  };
}
// Hofstücke und Goldmine dorthin stellen, wo ihre Lage sagt (nach zhLageAufloesen); das gegriffene ist ausgeblendet
function zlHofSetzen(s, keys) {
  const w = game.world;
  const ZP = w.zhProps && w.zhProps[s];
  if (!ZP || !ZP.hof) return;
  const R = zhRect(s);
  const weg = w.zhVersteckt || '';
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  const merk = (x, y) => keys.add(Math.floor(x / TILE / C) + ':' + Math.floor(y / TILE / C));
  for (const D of ZL_HOF) {
    const pr = ZP.hof[D.key];
    if (!pr) continue;
    const [tx, ty] = zhLageVon(s, D.key);
    const x = (R.cx + tx + D.o[0]) * TILE;
    const y = (R.cy + ty + D.o[1]) * TILE;
    if (D.typ === 'npc') {
      pr.x = x;
      pr.y = y;
      continue;
    }
    const type = weg === D.key ? 'zhleer' : pr.zlTyp;
    if (pr.x === x && pr.y === y && pr.type === type) continue;
    merk(pr.x, pr.y);
    pr.x = x;
    pr.y = y;
    pr.type = type;
    merk(x, y);
  }
  const Q = zlQuelle(s);
  const M = ZP.mine;
  if (M) {
    const st = Q && Q.mine ? Q.mine : 0;
    const [tx, ty] = zhLageVon(s, 'mine');
    const P = st && typeof zmProp === 'function' ? zmProp(s, st, tx, ty) : { type: 'zhleer', roof: '', x: M.x, y: M.y };
    const type = st && weg !== 'mine' ? P.type : 'zhleer';
    if (M.x !== P.x || M.y !== P.y || M.type !== type || M.roof !== P.roof) {
      merk(M.x, M.y);
      Object.assign(M, { type, roof: P.roof, x: P.x, y: P.y });
      merk(P.x, P.y);
    }
  }
}

// --- Haus versetzen -----------------------------------------------------------------------------------------------------
// Darf das Haus mit der linken oberen Ecke (tx, ty) stehen? Haus, links, rechts und hinten ein Rand, vor der Tür zwei
// Reihen: im Land, frei (oder schon das Haus selbst), kein Wasser, keine Mauer; nicht auf den Weg zum Tor
function zlHausPasst(s, tx, ty) {
  const w = game.world;
  const R = zhRect(s);
  const H = zhHausRect(s);
  if (!H) return false;
  const B = typeof zuBelegt === 'function' ? zuBelegt(s) : null;
  const ZP = w.zhProps && w.zhProps[s];
  const pu = ZP && ZP.puppe ? Math.floor(ZP.puppe.y / TILE) * MAP_W + Math.floor(ZP.puppe.x / TILE) : -1;
  const d = H.enter ? H.enter.door : 3;
  for (let oy = ty - 1; oy <= ty + H.h + 1; oy++) {
    for (let ox = tx - 1; ox <= tx + H.w; ox++) {
      if (oy >= ty + H.h && (ox < tx + d - 1 || ox > tx + d + 2)) continue;
      const x = R.cx + ox;
      const y = R.cy + oy;
      const i = y * MAP_W + x;
      if (!zhInPlot(s, x, y) || !zlBaubar(s, ox, oy)) return false;
      if (w.ground[i] === GROUND.WATER) return false;
      if (B && B.has(ox + ',' + oy)) return false;
      const eigen = x >= H.x && x < H.x + H.w && y >= H.y && y < H.y + H.h;
      if (w.obj[i] !== OBJ.NONE && !eigen && i !== pu) return false;
      const koerper = ox >= tx && ox < tx + H.w && oy >= ty && oy < ty + H.h;
      if (koerper && (ox === -1 || ox === 0) && oy > -10) return false;
    }
  }
  return true;
}
// Boden einer Kachel, wie er ohne versetztes Haus wäre (der Standardplatz des Hauses wird Wiese)
function zlBoden0(s, x, y) {
  const w = game.world;
  const R = zhRect(s);
  const S = w.zlHausStd && w.zlHausStd[s];
  if (S && x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h) return zlGras(x, y).g;
  const G0 = w.zlG0 && w.zlG0[s];
  return G0 ? G0[(y - R.y) * R.w + x - R.x] : GROUND.GRASS;
}
function zlDeko0(s, x, y) {
  const w = game.world;
  const R = zhRect(s);
  const D0 = w.zhDeco0 && w.zhDeco0[s];
  const S = w.zlHausStd && w.zlHausStd[s];
  if (S && x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h) return zlGras(x, y).d;
  return D0 ? D0[(y - R.y) * R.w + x - R.x] : DECO.NONE;
}
function zlHausAnwenden(s, pos, keys) {
  const w = game.world;
  const H = zhHausRect(s);
  if (!H || !w.zlG0) return;
  const R = zhRect(s);
  const want = Array.isArray(pos) ? pos : [ZH.haus.dx, ZH.haus.dy];
  const nx = R.cx + want[0];
  const ny = R.cy + want[1];
  if (H.x === nx && H.y === ny) return;
  if (!zlHausPasst(s, want[0], want[1])) return;
  const d = H.enter ? H.enter.door : 3;
  // alter Platz: Wiese, Vorplatz und Gasse wie vorher
  for (let y = H.y; y < H.y + H.h; y++) {
    for (let x = H.x; x < H.x + H.w; x++) {
      const i = y * MAP_W + x;
      if (w.obj[i] === OBJ.HOUSE || w.obj[i] === OBJ.NONE) w.obj[i] = OBJ.NONE;
      w.ground[i] = zlBoden0(s, x, y);
      w.deco[i] = zlDeko0(s, x, y);
    }
  }
  if (!w.zlGasse) w.zlGasse = [];
  for (const i of w.zlGasse[s] || []) {
    const x = i % MAP_W;
    const y = Math.floor(i / MAP_W);
    w.ground[i] = zlBoden0(s, x, y);
    w.deco[i] = zlDeko0(s, x, y);
  }
  // Puppe: Sperre lösen
  const ZP = w.zhProps && w.zhProps[s];
  const pu = ZP && ZP.puppe;
  if (pu) {
    const i = Math.floor(pu.y / TILE) * MAP_W + Math.floor(pu.x / TILE);
    if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
  }
  H.x = nx;
  H.y = ny;
  placeHouse(H, w.ground, w.obj, w.deco);
  // Vorplatz (zwei Reihen vor der Tür) und eine Gasse zum Weg in der Mitte
  const gasse = [];
  const weg = (x, y) => {
    const i = y * MAP_W + x;
    if (w.obj[i] || w.ground[i] === GROUND.WATER || w.ground[i] === GROUND.PLAZA || w.ground[i] === GROUND.FLAGSTONE) return;
    if (w.ground[i] !== GROUND.PATH) gasse.push(i);
    w.ground[i] = GROUND.PATH;
    if (w.deco[i] !== DECO.PEBBLE) w.deco[i] = DECO.NONE;
  };
  for (let y = H.y + H.h; y < H.y + H.h + 2; y++) for (let x = H.x + d - 1; x <= H.x + d + 2; x++) weg(x, y);
  // Gasse: von der Tür nach Süden bis auf die Höhe des Wegs, dann zum Weg in der Mitte (zwei Kacheln breit)
  const gx = H.x + d;
  const gy = H.y + H.h + 1;
  const by = Math.max(gy, R.cy - 9);
  for (let y = gy; y <= by; y++) { weg(gx, y); weg(gx + 1, y); }
  for (let x = Math.min(gx, R.cx - 1); x <= Math.max(gx + 1, R.cx); x++) { weg(x, by); weg(x, by - 1); }
  w.zlGasse[s] = gasse;
  if (pu) {
    const P = zhPuppeAt(s, H);
    pu.x = P.x;
    pu.y = P.y;
    const i = Math.floor(P.y / TILE) * MAP_W + Math.floor(P.x / TILE);
    if (w.obj[i] === OBJ.NONE) w.obj[i] = OBJ.PILLAR;
  }
  if (w.zuSig) w.zuSig[s] = '';
  zlTalNeu(s, keys);
}
// alle Blöcke des Tals neu (3D) und neu malen (2D, Karte)
function zlTalNeu(s, keys) {
  const R = zhRect(s);
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  for (let y = Math.floor(R.y / C); y <= Math.floor((R.y + R.h) / C); y++) for (let x = Math.floor(R.x / C); x <= Math.floor((R.x + R.w) / C); x++) keys.add(x + ':' + y);
  zl2dNeu(s, R.x, R.y, R.x + R.w, R.y + R.h);
}
function zl2dNeu(s, x0, y0, x1, y1) {
  const C2 = typeof CHUNK !== 'undefined' ? CHUNK : 16;
  if (typeof chunkCache !== 'undefined' && chunkCache && typeof chunkCache.forEach === 'function') {
    const zwei = new Set();
    for (let y = Math.floor(y0 / C2); y <= Math.floor(y1 / C2); y++) for (let x = Math.floor(x0 / C2); x <= Math.floor(x1 / C2); x++) zwei.add(x + ':' + y);
    const weg = [];
    chunkCache.forEach((v, k) => { const m = /^(-?\d+:-?\d+)/.exec(k); if (m && zwei.has(m[1])) weg.push(k); });
    for (const k of weg) chunkCache.delete(k);
  }
  if (typeof MAP_ART !== 'undefined') MAP_ART.delete('zh' + s);
}

// --- Hindernisse: stehen lassen oder gerodet ----------------------------------------------------------------------------
function zlHinAnwenden(s, frei, keys) {
  const w = game.world;
  const L = w.zlHin && w.zlHin[s];
  if (!L) return;
  let sum = 0;
  for (const c of frei) sum = (sum * 31 + c) % 1000000007;
  const sig = frei.length + ':' + sum;
  if (!w.zlHinSig) w.zlHinSig = [];
  if (w.zlHinSig[s] === sig) return;
  w.zlHinSig[s] = sig;
  const set = new Set(frei);
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  let n = 0;
  let x0 = 1e9;
  let y0 = 1e9;
  let x1 = -1e9;
  let y1 = -1e9;
  for (const H of L) {
    const soll = set.has(H.c) ? OBJ.NONE : H.k;
    const ist = w.obj[H.i];
    if (ist === soll || (ist !== OBJ.NONE && ist !== H.k)) continue;
    w.obj[H.i] = soll;
    const x = H.i % MAP_W;
    const y = Math.floor(H.i / MAP_W);
    keys.add(Math.floor(x / C) + ':' + Math.floor(y / C));
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    n++;
  }
  if (n) zl2dNeu(s, x0, y0, x1, y1);
}
const zlHinAt = (s, ox, oy) => {
  const L = game.world.zlHin && game.world.zlHin[s];
  if (!L) return null;
  const c = zlCode(ox, oy);
  const H = L.find((e) => e.c === c);
  return H && game.world.obj[H.i] === H.k ? H : null;
};
// Roden (Werkzeug „Roden“): jede angetippte bzw. überzogene Kachel mit Baum oder Felsen auf eigenem Land
function zlRoden(liste) {
  const p = game.player;
  const s = ZHB.s;
  if (!p || s < 0) return;
  const Z = zhState(p);
  const R = zhRect(s);
  let n = 0;
  let geld = 0;
  let fremd = 0;
  let arm = false;
  const samen = [];
  const frei = new Set(Z.frei || []);
  for (const [ox, oy] of liste) {
    const H = zlHinAt(s, ox, oy);
    if (!H || frei.has(H.c)) continue;
    if (!zlImLand(s, ox, oy)) { fremd++; continue; }
    const A = ZL_HIN[H.k];
    if (p.gold < A.preis) { arm = true; break; }
    p.gold -= A.preis;
    geld += A.preis;
    frei.add(H.c);
    n++;
    const x = (R.cx + ox + 0.5) * TILE;
    const y = (R.cy + oy + 0.6) * TILE;
    if (typeof particles === 'function') {
      particles(x, y - 18, { count: 22, color: A.farben, angle: -Math.PI / 2, spread: 3.2, speed: [24, 70], life: [0.5, 1.1], size: [1.6, 3.4], drag: 1.6, jitter: 18 });
      particles(x, y, { count: 10, color: ['#c8b896', '#a8916a'], angle: -Math.PI / 2, spread: 2, speed: [10, 30], life: [0.4, 0.8], size: [1.4, 2.4], drag: 2, jitter: 10 });
    }
    // manchmal liegt ein Samen darunter (zuhause-samen.js)
    if (Math.random() < ZL_SAMEN && typeof zsGeben === 'function' && ZH.saat) {
      const gs = typeof zhGs === 'function' ? zhGs(Z) : 1;
      const offen = ZH.saat.filter((c) => (typeof zsOffen === 'function' ? zsOffen(c, gs) : true));
      const c = offen[Math.floor(Math.random() * offen.length)];
      if (c) {
        zsGeben(Z, c.id, 1);
        samen.push(c.id);
      }
    }
  }
  if (!n) {
    if (fremd) zhMsg('Das gehört noch nicht dir – erst mit „Land“ dazukaufen.');
    else if (arm) zhMsg('Dafür reicht dein Gold nicht.');
    return;
  }
  Z.frei = [...frei];
  if (typeof addText === 'function') addText(p.x + 12, p.y - 44, '−' + zhGold(geld) + ' Gold', 'gold');
  if (typeof anTon === 'function') anTon('stein_bruch', { vol: 0.3 }, 'item');
  const was = samen.length ? ` · darunter ${samen.length === 1 ? 'ein Samen' : samen.length + ' Samen'}: ${[...new Set(samen.map((c) => (typeof zsName === 'function' ? zsName(c) : c)))].join(', ')}` : '';
  zhMsg(`${n === 1 ? 'Gerodet' : n + '-mal gerodet'} · ${zhGold(geld)} Gold${was}${arm ? ' · für mehr reicht das Gold nicht' : ''}`);
  zh.showKey = '';
  zh.key = '';
  if (typeof zhShowUpdate === 'function') zhShowUpdate();
  if (typeof zbGitterMalen === 'function') zbGitterMalen();
  if (typeof saveGame === 'function') saveGame();
}
// Land dazukaufen (Werkzeug „Land“)
function zlLandKaufen() {
  const p = game.player;
  if (!p || !ZHB.an) return;
  const Z = zhState(p);
  const k = Z.land || 0;
  const preis = ZH.land.preis[k + 1];
  if (preis == null) return zhMsg('Das ganze Tal gehört schon dir.');
  if (p.gold < preis) return zhMsg(`Zu wenig Gold – ${ZH.land.name[k + 1]} kostet ${zhGold(preis)} Gold.`);
  p.gold -= preis;
  Z.land = k + 1;
  ZL_C.t = 0;
  if (typeof ui !== 'undefined' && ui.banner) ui.banner('Land gekauft', `${ZH.land.name[k + 1]} · ${zlLandZahl(ZHB.s, k + 1) - zlLandZahl(ZHB.s, k)} Kacheln mehr`);
  if (typeof anTon === 'function') anTon('stufe', { vol: 0.35 }, 'item');
  // ein goldener Saum am neuen Rand
  const R = zhRect(ZHB.s);
  if (typeof particles === 'function') {
    for (let a = 0; a < 24; a++) {
      const t = (a / 24) * Math.PI * 2;
      const x = R.cx + Math.cos(t) * ZH.land.hw[k + 1] * 0.95;
      const y = R.cy + Math.sin(t) * ZH.land.hh[k + 1] * 0.95;
      particles(x * TILE, y * TILE, { count: 4, color: ['#ffd36a', '#fff2c0'], angle: -Math.PI / 2, spread: 2, speed: [10, 30], life: [0.6, 1.2], size: [1.6, 2.6], drag: 1.6, jitter: 10 });
    }
  }
  zh.key = '';
  if (typeof zbGitterMalen === 'function') zbGitterMalen();
  if (typeof saveGame === 'function') saveGame();
}
const ZL_ZAHL = new Map();
function zlLandZahl(s, k) {
  const key = s + ':' + k;
  if (ZL_ZAHL.has(key)) return ZL_ZAHL.get(key);
  let n = 0;
  for (let oy = -ZH.hh - 1; oy <= ZH.hh + 1; oy++) for (let ox = -ZH.hw - 1; ox <= ZH.hw + 1; ox++) if (zlBaubar(s, ox, oy, k)) n++;
  ZL_ZAHL.set(key, n);
  return n;
}
function zlHinZahl(s, imLand) {
  const L = game.world.zlHin && game.world.zlHin[s];
  if (!L) return 0;
  let n = 0;
  for (const H of L) {
    if (game.world.obj[H.i] !== H.k) continue;
    const [ox, oy] = zlUncode(H.c);
    if (!imLand || zlImLand(s, ox, oy)) n++;
  }
  return n;
}

// --- Anzeige im Bauen-Modus (aus zuBauHud): Roden, Land, Goldmine -------------------------------------------------------
function zlBauHud(p, wz) {
  if (wz === 'mine') return typeof zmHud === 'function' ? zmHud(p) : null;
  if (wz !== 'roden' && wz !== 'land') return null;
  const s = ZHB.s;
  const Z = zhState(p);
  if (wz === 'roden') {
    const n = zlHinZahl(s, true);
    const preise = [OBJ.PINE, OBJ.TREE, OBJ.BLOSSOM, OBJ.ROCK].map((k) => `${ZL_HIN[k].name} ${zhGold(ZL_HIN[k].preis)}`).join(' · ');
    return {
      zeile: 'Bäume und Felsen auf deinem Land antippen oder darüberziehen – weg sind sie, manchmal liegt ein Samen darunter',
      unten: `<div class="zh-l zu-klein">${preise} Gold · auf deinem Land noch ${n}</div>`,
      key: 'roden:' + n + ':' + (Z.frei || []).length
    };
  }
  const k = Z.land || 0;
  const N = ZH.land.preis[k + 1];
  const mehr = N == null ? 0 : zlLandZahl(s, k + 1) - zlLandZahl(s, k);
  const knopf = N == null ? '<small class="zb-klein">Das ganze Tal gehört dir</small>'
    : `<button type="button" data-zl="land"${p.gold >= N ? '' : ' disabled'}>Land kaufen: ${zhEsc(ZH.land.name[k + 1])} · ${zhGold(N)} Gold</button>`;
  return {
    zeile: `Dein Land: ${zhEsc(ZH.land.name[k])} (Stufe ${k + 1} von ${ZH.land.hw.length})${N == null ? '' : ` · die nächste Stufe bringt ${mehr} Kacheln (hell im Raster)`}`,
    unten: `<div class="zh-b">${knopf}</div><div class="zh-l zu-klein">Gebaut wird nur auf deinem Land. Bäume und Felsen darauf räumst du mit „Roden“.</div>`,
    key: 'land:' + k + ':' + (N != null && p.gold >= N ? 1 : 0)
  };
}
const zlZiehenHud = () => '';
const zlZiehenKey = () => '';
if (typeof window !== 'undefined') {
  window.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('#zhHud [data-zl]') : null;
    if (!b) return;
    e.stopPropagation();
    const id = b.dataset.zl;
    if (id === 'land') zlLandKaufen();
    else if (typeof zmKlick === 'function') zmKlick(id);
    zh.key = '';
  }, true);
}

// --- Raster: fremdes Land dunkel, Rand des Landes, beim Roden die Bäume, beim Land die nächste Stufe --------------------
if (typeof zuGitterMalen === 'function') {
  const _zlGitter = zuGitterMalen;
  // eslint-disable-next-line no-global-assign
  zuGitterMalen = function (g, R, K) {
    _zlGitter(g, R, K);
    const s = ZHB.s;
    const k = zlStufe(s);
    const wz = ZHB.werkzeug;
    const naechst = wz === 'land' && ZH.land.preis[k + 1] != null ? k + 1 : -1;
    for (let y = 0; y < R.h; y++) {
      for (let x = 0; x < R.w; x++) {
        if (!zhInPlot(s, R.x + x, R.y + y)) continue;
        const ox = R.x + x - R.cx;
        const oy = R.y + y - R.cy;
        const mein = zlBaubar(s, ox, oy, k);
        if (!mein) {
          const bald = naechst >= 0 && zlBaubar(s, ox, oy, naechst);
          g.fillStyle = bald ? 'rgba(150,240,140,0.3)' : 'rgba(18,28,16,0.34)';
          g.fillRect(x * K, y * K, K, K);
          if (bald) {
            g.strokeStyle = 'rgba(200,255,190,0.55)';
            g.lineWidth = 1;
            g.strokeRect(x * K + 1.5, y * K + 1.5, K - 3, K - 3);
          }
        } else {
          // Rand des eigenen Landes: goldene Linie an den Seiten, hinter denen fremdes Land liegt
          g.strokeStyle = 'rgba(255,214,110,0.95)';
          g.lineWidth = 2.5;
          g.beginPath();
          if (!zlBaubar(s, ox - 1, oy, k)) { g.moveTo(x * K + 1, y * K); g.lineTo(x * K + 1, y * K + K); }
          if (!zlBaubar(s, ox + 1, oy, k)) { g.moveTo(x * K + K - 1, y * K); g.lineTo(x * K + K - 1, y * K + K); }
          if (!zlBaubar(s, ox, oy - 1, k)) { g.moveTo(x * K, y * K + 1); g.lineTo(x * K + K, y * K + 1); }
          if (!zlBaubar(s, ox, oy + 1, k)) { g.moveTo(x * K, y * K + K - 1); g.lineTo(x * K + K, y * K + K - 1); }
          g.stroke();
        }
      }
    }
    if (wz === 'roden') {
      const L = game.world.zlHin && game.world.zlHin[s];
      const zug = ZUB.zug && ZUB.zug.wz === 'roden' ? new Set(ZUB.zug.ok.map(([a, b]) => a + ',' + b)) : null;
      for (const H of L || []) {
        if (game.world.obj[H.i] !== H.k) continue;
        const [ox, oy] = zlUncode(H.c);
        const x = (ox + R.cx - R.x) * K;
        const y = (oy + R.cy - R.y) * K;
        const im = zlImLand(s, ox, oy, k);
        const an = zug && zug.has(ox + ',' + oy);
        g.fillStyle = an ? 'rgba(255,120,60,0.6)' : im ? 'rgba(255,170,70,0.4)' : 'rgba(120,120,120,0.25)';
        g.fillRect(x + 1, y + 1, K - 2, K - 2);
        g.strokeStyle = an ? 'rgba(255,220,180,1)' : im ? 'rgba(255,205,140,0.95)' : 'rgba(200,200,200,0.4)';
        g.lineWidth = 2;
        g.strokeRect(x + 1.5, y + 1.5, K - 3, K - 3);
      }
    }
  };
}

// --- Bauen und Mauern: nur auf eigenem Land, nicht vor die Tür des Hauses ------------------------------------------------
function zlVorTuer(s, ox, oy) {
  const H = zhHausRect(s);
  if (!H) return false;
  const R = zhRect(s);
  const d = H.enter ? H.enter.door : 3;
  const x = R.cx + ox;
  const y = R.cy + oy;
  return y >= H.y + H.h && y <= H.y + H.h + 1 && x >= H.x + d - 1 && x <= H.x + d + 2;
}
if (typeof zhKachelFrei === 'function') {
  const _zlFrei = zhKachelFrei;
  // eslint-disable-next-line no-global-assign
  zhKachelFrei = function (s, ox, oy, mein) {
    if (!zlBaubar(s, ox, oy) || zlVorTuer(s, ox, oy)) return false;
    return _zlFrei(s, ox, oy, mein);
  };
}
if (typeof zuKachelOk === 'function') {
  const _zlOk = zuKachelOk;
  // eslint-disable-next-line no-global-assign
  zuKachelOk = function (s, ox, oy) {
    if (!zlBaubar(s, ox, oy) || zlVorTuer(s, ox, oy)) return false;
    return _zlOk(s, ox, oy);
  };
}

// --- Einrichtung anwenden: Haus, Hindernisse, dann wie bisher, dann Hofstücke und Goldmine -------------------------------
if (typeof zhDekoAnwenden === 'function') {
  const _zlDeko = zhDekoAnwenden;
  // eslint-disable-next-line no-global-assign
  zhDekoAnwenden = function (s, dk, gs, lage, plus) {
    const w = game.world;
    const keys = new Set();
    const Q = zlQuelle(s);
    try { zlHausAnwenden(s, lage && lage.haus, keys); } catch (err) { console.warn('Haus:', err); }
    try { zlHinAnwenden(s, Q ? Q.frei : [], keys); } catch (err) { console.warn('Roden:', err); }
    if (keys.size && w.zhSig) w.zhSig[s] = '';
    // die Goldmine gehört zur Kennung (gebaut, Stufe): sonst würde ihr Platz nicht gesperrt
    const mine = Q && Q.mine ? Q.mine : 0;
    if (!w.zlMineSig) w.zlMineSig = [];
    if (w.zlMineSig[s] !== mine && w.zhSig) {
      w.zlMineSig[s] = mine;
      w.zhSig[s] = '';
    }
    const vorher = w.zhSig && w.zhSig[s];
    const r = _zlDeko.apply(this, arguments);
    if (!w.zhSig || w.zhSig[s] !== vorher || keys.size) {
      try { zlHofSetzen(s, keys); } catch (err) { console.warn('Hof:', err); }
    }
    if (keys.size && typeof zhRebake3 === 'function') zhRebake3(keys);
    return r;
  };
}

// --- Verschieben: auch Haus, Mauern, Tore und Türme (zbTeile) -----------------------------------------------------------
function zlMauerPasst(s, x, y, nx, ny) {
  const B = zuBelegt(s);
  if (B && B.has(nx + ',' + ny) && !(nx === x && ny === y)) return false;
  return zuKachelOk(s, nx, ny) || (nx === x && ny === y);
}
if (typeof zbTeile === 'function') {
  const _zlZb = zbTeile;
  // eslint-disable-next-line no-global-assign
  zbTeile = function () {
    const out = _zlZb();
    const s = ZHB.s;
    const p = game.player;
    if (s < 0 || !p) return out;
    const Z = zhState(p);
    const R = zhRect(s);
    const st = Z.ms || 1;
    // Haus: greifen am Dach und an den Wänden
    const H = zhHausRect(s);
    if (H) {
      out.push({
        key: 'haus', art: 'haus', name: 'Haus', tx: H.x - R.cx, ty: H.y - R.cy, w: H.w, h: H.h, blk: [], hoch: 3.2,
        passt: (tx, ty) => zlHausPasst(s, tx, ty),
        prop: (tx, ty) => ({ type: 'zhleer', x: (R.cx + tx + H.w / 2) * TILE, y: (R.cy + ty + H.h) * TILE }),
        geist3: () => zlHausGeist3(H)
      });
    }
    for (const [x, y, t] of Z.mauer || []) {
      out.push({
        key: 'm:' + x + ',' + y, art: 'mauer', name: t ? 'Tor' : 'Mauer', tx: x, ty: y, w: 1, h: 1, blk: [[x, y]], hoch: 1, rahmen: false,
        passt: (nx, ny) => zlMauerPasst(s, x, y, nx, ny),
        setzen: (nx, ny) => {
          const i = Z.mauer.findIndex((e) => e[0] === x && e[1] === y);
          if (i < 0) return;
          Z.mauer[i] = [nx, ny].concat(Z.mauer[i].slice(2));
          zuNeuStellen();
        },
        prop: (nx, ny) => ({ type: t ? 'zhtor' : 'zhmauer', roof: t ? 't' + st + 'h' : 'm' + st + '-0', x: (R.cx + nx + 0.5) * TILE, y: (R.cy + ny + 0.75) * TILE })
      });
    }
    for (const [x, y, c] of Z.turm || []) {
      out.push({
        key: 't:' + x + ',' + y, art: 'turm', name: zuTDef(c).name, tx: x, ty: y, w: 1, h: 1, blk: [[x, y]], hoch: 2.4, rahmen: false,
        passt: (nx, ny) => (nx === x && ny === y) || zuTurmFrei(s, nx, ny),
        setzen: (nx, ny) => zuTurmVersetzen([x, y], [nx, ny]),
        prop: (nx, ny) => ({ type: 'zhturm', roof: 'w' + zuBasis(c), zuCode: c, x: (R.cx + nx + 0.5) * TILE, y: (R.cy + ny + 0.75) * TILE })
      });
    }
    return out;
  };
}
// Geist des Hauses in 3D (Ursprung: Mitte der Vorderkante)
function zlHausGeist3(H) {
  if (typeof Bake3 === 'undefined' || typeof WORLD3 === 'undefined') return null;
  const b = new Bake3(false);
  const fake = Object.assign({}, H, { x: -H.w / 2, y: -H.h });
  try { WORLD3.house(b, fake, null); } catch (err) { return null; }
  const geos = b.build();
  const grp = new THREE.Group();
  for (const key of Object.keys(geos)) if (geos[key]) worldMesh(grp, key, geos[key], false);
  return grp;
}

// --- Spielstand aus der Zeit vor 16.57: wer im Tal stand, steht an derselben Stelle im größeren Tal --------------------
const ZL_ALT = { x0: WORLD_W + 14, y0: DUNGEON_H + 990, w: 52, h: 44, px: 60, py: 54, cols: 8 };
function zlAltSlot(px, py) {
  const tx = px / TILE;
  const ty = py / TILE;
  const A = ZL_ALT;
  if (tx < A.x0 || ty < A.y0) return -1;
  const c = Math.floor((tx - A.x0) / A.px);
  const r = Math.floor((ty - A.y0) / A.py);
  if (c >= A.cols || r > 1 || tx >= A.x0 + c * A.px + A.w || ty >= A.y0 + r * A.py + A.h) return -1;
  return r * A.cols + c;
}
if (typeof makePlayer === 'function') {
  const _zlMake = makePlayer;
  // eslint-disable-next-line no-global-assign
  makePlayer = function (save) {
    const p = _zlMake(save);
    try {
      const Z = p.zuhause && typeof p.zuhause === 'object' && !Array.isArray(p.zuhause) ? p.zuhause : null;
      if (!(Z && Z.geo === 2) && Number.isFinite(p.x) && Number.isFinite(p.y)) {
        const s = zlAltSlot(p.x, p.y);
        if (s >= 0 && s < ZH.slots) {
          const A = ZL_ALT;
          const ocx = A.x0 + (s % A.cols) * A.px + A.w / 2;
          const ocy = A.y0 + Math.floor(s / A.cols) * A.py + A.h / 2;
          const R = zhRect(s);
          p.x = (R.cx + (p.x / TILE - ocx)) * TILE;
          p.y = (R.cy + (p.y / TILE - ocy)) * TILE;
        }
      }
      if (Z) Z.geo = 2;
      else p.zuhause = { geo: 2 };
    } catch (err) { /* bleibt */ }
    return p;
  };
}
