// Schatzkarten (seit 16.07, docs/schatzkarten.md): Monster und Seelensteine auf den Stufe-80-Karten (Kristallabgrund,
// Seelenhain, Nebelküste, Himmelsterrassen) lassen ab Stufe 78 manchmal eine zerrissene Karte fallen. Sie zeigt einen
// Ausschnitt der Kartengrafik (karte.js) mit einem roten Kreuz. Wer die Stelle findet und dort gräbt (Knopf „Graben“
// oder die Sprechen-Taste), hebt eine Truhe – manchmal springt erst ein Wächter heraus, selten öffnet sich ein
// Schatzgewölbe mit drei Wächtern.
// Spielstand: p.schatz = { k: [Karten], n: gehobene Schätze, g: geöffnete Gewölbe, neu: Karten seit dem letzten Blick }.
// Karte: { id, m: Map, tx, ty: Stelle (Kachel), cx, cy: linke obere Ecke des Ausschnitts (Kachel), at: Fundzeit }.
// Das Bild entsteht aus der Kartengrafik der Map, auf der man steht, und wird im Speicher und im Browser gehalten.
// Fehlt es (andere Map, anderes Gerät), zeigt die Karte nur, in welcher Map die Stelle liegt.
// Wächter erscheinen nur allein oder beim Gastgeber (nur er erzeugt Monster); als Mitspieler öffnet sich die Truhe
// direkt (ein Wächter wird zur Truhe, ein Gewölbe öffnet sich gleich). Keine Ringe, Runen oder Sterne am Boden.

const SCHATZ = {
  maps: [10, 17, 18, 19], minLevel: 78, mobLevel: 70, chance: 0.005, stein: 0.02, max: 5,
  // Ausschnitt in Kacheln, Bildpunkte je Kachel im Bild; Graben bis grabR Kacheln vom Kreuz, Dauer in Sekunden
  w: 28, h: 18, px: 10, grabR: 2, grabZeit: 0.9, nah: 15, weit: 45,
  // Ausgang beim Graben (sonst eine Truhe)
  waechter: 0.25, gewoelbe: 0.05,
  // Wächter: so viel mehr Leben, Angriff und Erfahrung als ein Monster ihrer Art auf Stufe 80
  wHp: 8, wAtk: 1.3, wXp: 4
};
// Beute: Gold (× 20.000, mit Mehr Gold), Splitter, Ätherkerne (Anteil Truhen mit einem Kern bzw. Anzahl),
// Ausrüstung (legendär, sonst episch, sonst selten), Juwel (Stufe II zu 25 %)
const SCHATZ_BEUTE = {
  truhe: { gold: 1, spl: [6, 10], kern: 0.3, leg: 0, epic: 0.15, selten: 0.35, juwel: 0.1 },
  waechter: { gold: 1.5, spl: [10, 15], kern: 1, leg: 0, epic: 0.35, selten: 1, juwel: 0.2 },
  gewoelbe: { gold: 3, spl: [20, 30], kern: 2, leg: 0.05, epic: 1, selten: 1, juwel: 0.6 }
};
const SCHATZ_LS = 'seelenstein-schatz-';
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('schatz')) SAVE_FIELDS.push('schatz');

function schatzState(p) {
  p = p || game.player;
  if (!p.schatz || typeof p.schatz !== 'object') p.schatz = {};
  const S = p.schatz;
  const ok = (k) => k && typeof k === 'object' && typeof k.id === 'string' && SCHATZ.maps.includes(k.m) &&
    [k.tx, k.ty, k.cx, k.cy].every((v) => Number.isFinite(v));
  if (!Array.isArray(S.k)) S.k = [];
  else if (!S.k.every(ok)) S.k = S.k.filter(ok);
  if (S.k.length > SCHATZ.max) S.k.length = SCHATZ.max;
  S.n = Math.max(0, S.n | 0);
  S.g = Math.max(0, S.g | 0);
  return S;
}
const schatzWm = (id) => WORLD_MAPS.find((w) => w.id === id) || null;
const schatzHierMap = (p) => (p && typeof mapOfTile === 'function' ? mapOfTile(p.x / TILE, p.y / TILE) : null);
function schatzTon(id, o = {}, fb) {
  try {
    if (typeof sfxFiles !== 'undefined' && sfxFiles.play(id, o)) return;
    if (fb && typeof snd !== 'undefined') snd.player(fb, { vol: o.vol || 0.3 });
  } catch (err) { /* ohne Ton */ }
}

// --- Fund: aus questEvent (quests.js) für Siege über Monster ('kill') und Seelensteine ('stone') -------------------------
function schatzSieg(m, kind) {
  const p = game.player;
  if (!p || !m || p.level < SCHATZ.minLevel) return;
  const t = m.type;
  if (t && (t.boss || t.raid || t.raidBoss || t.crystal || t.weltboss || t.inst)) return;
  if ((m.level | 0) < SCHATZ.mobLevel || m.schatzW) return;
  if (typeof stoneTooLow === 'function' && stoneTooLow(m, p)) return;
  const wm = typeof mapOfTile === 'function' ? mapOfTile(m.x / TILE, m.y / TILE) : null;
  if (!wm || !SCHATZ.maps.includes(wm.id)) return;
  if (Math.random() >= (kind === 'stone' || m.isStone ? SCHATZ.stein : SCHATZ.chance)) return;
  schatzGib(p, wm);
}
function schatzGib(p, wm) {
  const S = schatzState(p);
  if (S.k.length >= SCHATZ.max) {
    ui.log(`Schatzkarten · Tasche voll (höchstens ${SCHATZ.max}) · Diese Karte zerfällt.`, 'warn');
    return null;
  }
  const k = schatzNeu(wm);
  if (!k) return null;
  S.k.push(k);
  S.neu = Math.min(99, (S.neu | 0) + 1);
  ui.loot('Schatzkarte', 1, schatzIcon(), '#e8c98a');
  ui.log(`Schatzkarte gefunden · ${wm.name} · Sammlung → Schatzkarten`, 'level');
  schatzTon('glocke', { vol: 0.3 });
  saveGame();
  return k;
}

// Stelle suchen: frei, zu Fuß vom Lager aus erreichbar, in einem Gebiet ab Stufe 75 – und möglichst mit etwas, das man
// wiedererkennt (Wasser, Bäume, Felsen, Wege, Brücken, Häuser)
function schatzNeu(wm) {
  const zones = ZONES.filter((z) => z.map === wm.id && !z.safe && !z.dungeon && (z.minLevel | 0) >= 75);
  const weg = schatzErreichbar(wm);
  if (!zones.length || !weg) return null;
  const [rx, ry, rw, rh] = wm.region;
  let best = null;
  let bestV = -1;
  for (let i = 0; i < 40; i++) {
    const s = randomSpotInZone(zones[randInt(0, zones.length - 1)], 0, 1);
    if (!s) continue;
    const tx = Math.floor(s.x / TILE);
    const ty = Math.floor(s.y / TILE);
    if (!schatzFrei(tx, ty, wm) || !weg[(ty - ry) * rw + (tx - rx)]) continue;
    // nicht gleich vor dem Lager bzw. der Stadt
    if (Math.hypot(tx + 0.5 - wm.cx, ty + 0.5 - wm.cy) < (wm.camp || CAMP_HALF) + 16) continue;
    const v = schatzVielfalt(tx, ty) + Math.random() * 0.5;
    if (v > bestV) {
      bestV = v;
      best = { tx, ty };
    }
    if (bestV >= 5 && i >= 12) break;
  }
  if (!best) return null;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const cx = cl(best.tx - (SCHATZ.w >> 1) + randInt(-8, 8), rx, rx + rw - SCHATZ.w);
  const cy = cl(best.ty - (SCHATZ.h >> 1) + randInt(-5, 5), ry, ry + rh - SCHATZ.h);
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), m: wm.id, tx: best.tx, ty: best.ty, cx, cy, at: Date.now() };
}
function schatzFrei(tx, ty, wm) {
  if (tileBlocked(tx, ty) || rockSolid(tx, ty) || mapOfTile(tx, ty) !== wm) return false;
  const [rx, ry, rw, rh] = wm.region;
  if (tx < rx + MAP_BORDER + 6 || ty < ry + MAP_BORDER + 6 || tx >= rx + rw - MAP_BORDER - 6 || ty >= ry + rh - MAP_BORDER - 6) return false;
  const i = tileIndex(tx, ty);
  const gr = game.world.ground[i];
  if (gr === GROUND.PATH || gr === GROUND.PLAZA || game.world.deco[i] === DECO.BRIDGE) return false;
  if (inVillage((tx + 0.5) * TILE, (ty + 0.5) * TILE)) return false;
  // ringsum genug Platz zum Stehen
  let frei = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!tileBlocked(tx + dx, ty + dy)) frei++;
  return frei >= 7;
}
// Was um die Stelle herum zu sehen ist (grob: je Merkmal ein Punkt, Häuser und Wasser zwei)
function schatzVielfalt(tx, ty) {
  const w = game.world;
  let nass = 0, baum = 0, fels = 0, weg = 0, haus = 0, bruecke = 0;
  const boeden = new Set();
  for (let y = ty - 8; y <= ty + 8; y++) {
    for (let x = tx - 13; x <= tx + 13; x++) {
      if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) continue;
      const i = tileIndex(x, y);
      const g = w.ground[i];
      const o = w.obj[i];
      boeden.add(g);
      if (LIQUID.has(g)) nass++;
      if (g === GROUND.PATH || g === GROUND.PLAZA) weg++;
      if (w.deco[i] === DECO.BRIDGE) bruecke++;
      if (o === OBJ.TREE || o === OBJ.PINE || o === OBJ.DEADTREE || o === OBJ.BLOSSOM) baum++;
      else if (o === OBJ.ROCK) fels++;
      else if (o === OBJ.HOUSE || o === OBJ.WALL) haus++;
    }
  }
  return (nass >= 8 ? 2 : 0) + (baum >= 4 ? 1 : 0) + (fels >= 3 ? 1 : 0) + (weg >= 5 ? 1 : 0) + (bruecke ? 1 : 0) + (haus ? 2 : 0) + (boeden.size >= 3 ? 1 : 0);
}
// Zu Fuß vom Lager aus erreichbare Kacheln einer Map (einmal je Map berechnet; die Welt ändert sich nicht)
const SCHATZ_WEG = new Map();
function schatzErreichbar(wm) {
  const c = SCHATZ_WEG.get(wm.id);
  if (c && c.world === game.world) return c.a;
  const [x0, y0, w, h] = wm.region;
  let sx = -1;
  let sy = -1;
  const mx = Math.floor(wm.cx);
  const my = Math.floor(wm.cy);
  for (let d = 0; d < 10 && sx < 0; d++) {
    for (let dy = -d; dy <= d && sx < 0; dy++) {
      for (let dx = -d; dx <= d; dx++) {
        if (!tileBlocked(mx + dx, my + dy)) {
          sx = mx + dx;
          sy = my + dy;
          break;
        }
      }
    }
  }
  if (sx < 0) return null;
  const a = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0;
  let tail = 0;
  const s0 = (sy - y0) * w + (sx - x0);
  a[s0] = 1;
  q[tail++] = s0;
  const add = (lx, ly) => {
    if (lx < 0 || ly < 0 || lx >= w || ly >= h) return;
    const j = ly * w + lx;
    if (a[j] || tileBlocked(x0 + lx, y0 + ly)) return;
    a[j] = 1;
    q[tail++] = j;
  };
  while (head < tail) {
    const i = q[head++];
    const lx = i % w;
    const ly = (i - lx) / w;
    add(lx + 1, ly);
    add(lx - 1, ly);
    add(lx, ly + 1);
    add(lx, ly - 1);
  }
  SCHATZ_WEG.set(wm.id, { world: game.world, a });
  return a;
}

// --- Bild der Karte ----------------------------------------------------------------------------------------------------
const SCHATZ_BILD = new Map();
function schatzBild(k, zwingen) {
  const b = SCHATZ_BILD.get(k.id);
  if (b) return b;
  let url = null;
  try { url = localStorage.getItem(SCHATZ_LS + k.id); } catch (e) { url = null; }
  if (url && url.startsWith('data:image/')) {
    SCHATZ_BILD.set(k.id, url);
    return url;
  }
  url = schatzMalen(k, zwingen);
  if (!url) return null;
  SCHATZ_BILD.set(k.id, url);
  try { localStorage.setItem(SCHATZ_LS + k.id, url); } catch (e) { /* nur im Speicher */ }
  return url;
}
function schatzBildWeg(id) {
  SCHATZ_BILD.delete(id);
  try { localStorage.removeItem(SCHATZ_LS + id); } catch (e) { /* egal */ }
}
// Nur aus der Kartengrafik der Map, auf der man steht (sonst müsste eine zweite Map im Speicher gebaut werden).
// zwingen: fehlende Teile der Grafik sofort fertig bauen (wie die große Karte), sonst warten, bis sie fertig ist.
function schatzMalen(k, zwingen) {
  const p = game.player;
  if (typeof mapArt !== 'function' || typeof mapAreaAt !== 'function' || typeof document === 'undefined') return null;
  const here = schatzHierMap(p);
  if (!here || here.id !== k.m) return null;
  const area = mapAreaAt(k.tx, k.ty);
  if (!area || !area.wm || area.wm.id !== k.m) return null;
  const a = mapArt(area);
  if (!a.c && zwingen && typeof mapArtStep === 'function') mapArtStep(a, 1e9);
  if (!a.c) return null;
  const P = SCHATZ.px;
  const W = SCHATZ.w * P;
  const H = SCHATZ.h * P;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = true;
  g.drawImage(a.c, (k.cx - area.x) * a.S, (k.cy - area.y) * a.S, SCHATZ.w * a.S, SCHATZ.h * a.S, 0, 0, W, H);
  // Pergament: Farben zur Hälfte nach Sepia, Ränder dunkler, feine Körnung (von Hand, ctx.filter fehlt in Safari)
  const img = g.getImageData(0, 0, W, H);
  const d = img.data;
  for (let y = 0; y < H; y++) {
    const ny = y / H - 0.5;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const nx = x / W - 0.5;
      const v = 1 - Math.min(0.42, (nx * nx + ny * ny) * 1.15);
      const n = ((((x * 73856093) ^ (y * 19349663)) >>> 0) % 17) - 8;
      const r = d[i];
      const gg = d[i + 1];
      const b = d[i + 2];
      const sr = r * 0.393 + gg * 0.769 + b * 0.189;
      const sg = r * 0.349 + gg * 0.686 + b * 0.168;
      const sb = r * 0.272 + gg * 0.534 + b * 0.131;
      d[i] = Math.max(0, Math.min(255, (r * 0.5 + sr * 0.5) * v + n + 10));
      d[i + 1] = Math.max(0, Math.min(255, (gg * 0.5 + sg * 0.5) * v + n + 4));
      d[i + 2] = Math.max(0, Math.min(255, (b * 0.5 + sb * 0.5) * v * 0.92 + n - 4));
    }
  }
  g.putImageData(img, 0, 0);
  // Falzlinien
  g.fillStyle = 'rgba(70,45,20,.16)';
  g.fillRect(Math.round(W / 2) - 1, 0, 2, H);
  g.fillRect(0, Math.round(H / 2) - 1, W, 2);
  g.fillStyle = 'rgba(255,240,210,.10)';
  g.fillRect(Math.round(W / 2) + 1, 0, 1, H);
  // das rote Kreuz, leicht von Hand
  const X = (k.tx - k.cx + 0.5) * P;
  const Y = (k.ty - k.cy + 0.5) * P;
  g.lineCap = 'round';
  const kreuz = (lw, col, o) => {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(X - 8 + o, Y - 9 + o);
    g.lineTo(X + 8 + o, Y + 8 + o);
    g.moveTo(X + 8 + o, Y - 8 + o);
    g.lineTo(X - 7 + o, Y + 9 + o);
    g.stroke();
  };
  kreuz(7, 'rgba(50,14,8,.45)', 1);
  kreuz(4.5, '#b3261a', 0);
  // gerissener Rand (aus der Kennung, damit dieselbe Karte immer gleich aussieht)
  const rnd = schatzRnd(schatzHash(k.id));
  const pts = schatzRiss(W, H, rnd);
  const pfad = () => {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  };
  g.globalCompositeOperation = 'destination-in';
  pfad();
  g.fillStyle = '#000';
  g.fill();
  g.globalCompositeOperation = 'source-over';
  pfad();
  g.strokeStyle = 'rgba(92,62,30,.8)';
  g.lineWidth = 2;
  g.stroke();
  try { return c.toDataURL('image/webp', 0.82); } catch (e) { return null; }
}
function schatzRiss(W, H, rnd) {
  const pts = [];
  const st = 9;
  const ins = () => 2 + rnd() * 7;
  for (let x = 0; x < W; x += st) pts.push([x, ins()]);
  for (let y = 0; y < H; y += st) pts.push([W - ins(), y]);
  for (let x = W; x > 0; x -= st) pts.push([x, H - ins()]);
  for (let y = H; y > 0; y -= st) pts.push([ins(), y]);
  // ein Eck ist abgerissen
  const ex = rnd() < 0.5 ? 0 : W;
  const ey = rnd() < 0.5 ? 0 : H;
  const R = 34 + rnd() * 14;
  for (const q of pts) {
    const dd = Math.hypot(q[0] - ex, q[1] - ey);
    if (dd >= R) continue;
    const f = (R - dd) * (0.55 + rnd() * 0.25);
    q[0] += Math.sign(W / 2 - ex) * f * 0.7;
    q[1] += Math.sign(H / 2 - ey) * f * 0.7;
  }
  return pts;
}
function schatzRnd(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function schatzHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
// kleines Bild für die Beuteanzeige
let SCHATZ_ICON = null;
function schatzIcon() {
  if (SCHATZ_ICON) return SCHATZ_ICON;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const g = c.getContext('2d');
    g.translate(24, 24);
    g.rotate(-0.14);
    g.beginPath();
    const ecke = [[-18, -12], [-6, -14], [4, -12], [18, -13], [16, -2], [18, 12], [6, 14], [-4, 12], [-17, 13], [-15, 1]];
    ecke.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = '#e8d3a0';
    g.fill();
    g.strokeStyle = '#7a5428';
    g.lineWidth = 2;
    g.stroke();
    g.strokeStyle = 'rgba(120,80,40,.65)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-13, -5);
    g.quadraticCurveTo(-3, -10, 7, -5);
    g.moveTo(-11, 6);
    g.quadraticCurveTo(-2, 2, 4, 8);
    g.stroke();
    g.strokeStyle = '#b3261a';
    g.lineWidth = 3.4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(5, -2);
    g.lineTo(13, 7);
    g.moveTo(13, -2);
    g.lineTo(5, 7);
    g.stroke();
    SCHATZ_ICON = c.toDataURL('image/png');
  } catch (e) {
    SCHATZ_ICON = '';
  }
  return SCHATZ_ICON;
}

// --- Suchen und Graben ---------------------------------------------------------------------------------------------------
// Karte, deren Kreuz in Reichweite ist (Abstand in Kacheln bis zur Mitte der Kachel)
function schatzAbstand(p, k) {
  return Math.hypot(p.x / TILE - (k.tx + 0.5), p.y / TILE - (k.ty + 0.5));
}
function schatzHier(p) {
  p = p || game.player;
  if (!p || !p.schatz || !p.schatz.k || !p.schatz.k.length) return null;
  const here = schatzHierMap(p);
  if (!here) return null;
  let best = null;
  let bd = SCHATZ.grabR;
  for (const k of p.schatz.k) {
    if (k.m !== here.id) continue;
    const d = schatzAbstand(p, k);
    if (d <= bd) {
      bd = d;
      best = k;
    }
  }
  return best;
}
const SCHATZ_UI = { grabe: null, weg: null, nah: new Set(), btn: null, at: 0 };
function schatzGraben() {
  const p = game.player;
  if (!p || p.dead || !game.running || SCHATZ_UI.grabe) return false;
  const k = schatzHier(p);
  if (!k) return false;
  if (p.riding && typeof toggleRide === 'function') {
    toggleRide(false);
    if (p.riding) {
      ui.log('Erst absteigen.', 'warn');
      return false;
    }
  }
  const x = (k.tx + 0.5) * TILE;
  const y = (k.ty + 0.5) * TILE;
  SCHATZ_UI.grabe = { id: k.id, px: p.x, py: p.y };
  schatzTon('erde_einschlag', { vol: 0.22 });
  for (let i = 0; i < 3; i++) later(i * 0.3, () => schatzErde(x, y, 9 + i * 3));
  later(SCHATZ.grabZeit, () => schatzGrabEnde(k.id));
  return true;
}
function schatzErde(x, y, n) {
  particles(x, y, { count: n, color: ['#6b4a2a', '#8a6236', '#4a3220', '#a07a48'], speed: [60, 170], life: [0.35, 0.7], size: [2, 4], angle: -Math.PI / 2, spread: 1.3, drag: 2.2, shape: 'square', glow: false });
}
function schatzGrabEnde(id) {
  const G = SCHATZ_UI.grabe;
  SCHATZ_UI.grabe = null;
  const p = game.player;
  if (!G || G.id !== id || !p || p.dead) return;
  if (Math.hypot(p.x - G.px, p.y - G.py) > 40) {
    ui.log('Graben abgebrochen.', 'warn');
    return;
  }
  const S = schatzState(p);
  const i = S.k.findIndex((k) => k.id === id);
  if (i < 0) return;
  const k = S.k[i];
  S.k.splice(i, 1);
  schatzBildWeg(k.id);
  const x = (k.tx + 0.5) * TILE;
  const y = (k.ty + 0.5) * TILE;
  const r = Math.random();
  let art = r < SCHATZ.gewoelbe ? 'gewoelbe' : r < SCHATZ.gewoelbe + SCHATZ.waechter ? 'waechter' : 'truhe';
  const client = typeof net !== 'undefined' && net.mode === 'client';
  if (client && art === 'waechter') art = 'truhe';
  schatzErde(x, y, 22);
  shakeScreen(3);
  if (art !== 'truhe' && !client && schatzWaechter(art, x, y, art === 'gewoelbe' ? 3 : 1)) {
    if (art === 'gewoelbe') ui.banner('Ein Schatzgewölbe!', 'Drei Wächter bewachen es.');
    else ui.banner('Ein Schatzwächter!', 'Besiege ihn, dann gehört die Truhe dir.');
    schatzTon('beben', { vol: 0.3 });
    saveGame();
    return;
  }
  schatzTruhe(art === 'gewoelbe' ? 'gewoelbe' : 'truhe', x, y);
}
// Wächter aus den Arten des Gebiets, Stufe 80; der letzte gibt die Truhe frei (killMonster unten)
function schatzWaechter(art, x, y, n) {
  const p = game.player;
  const z = typeof zoneAt === 'function' ? zoneAt(x, y) : null;
  const arten = (z && Array.isArray(z.groups) ? z.groups.map((g) => g[0]) : []).filter((id) => MONSTER_TYPES[id]);
  if (!arten.length) return false;
  const W = { art, left: n, x, y };
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + Math.random() * 0.8;
    let sx = x + Math.cos(ang) * 70;
    let sy = y + Math.sin(ang) * 70;
    if (!canStand(sx, sy, 14, true)) {
      sx = x;
      sy = y;
    }
    const m = createMonster(arten[randInt(0, arten.length - 1)], sx, sy, { respawn: false, level: 80, zone: z });
    m.maxHp = m.hp = Math.round(m.maxHp * SCHATZ.wHp);
    m.atk = Math.round(m.atk * SCHATZ.wAtk);
    m.xp = Math.round(m.xp * SCHATZ.wXp);
    m.name = 'Schatzwächter';
    m.schatzW = W;
    m.stun = 0.6;
    m.state = 'chase';
    m.target = p;
    game.monsters.push(m);
    const bc = typeof bodyCenter === 'function' ? bodyCenter(m) : m;
    particles(bc.x, bc.y, { count: 16, color: ['#6b4a2a', '#8a6236', '#c9a35a'], speed: [80, 200], life: [0.4, 0.8], size: [2, 4], drag: 2.4, shape: 'square', glow: false });
  }
  return true;
}
if (typeof killMonster === 'function') {
  const _schatzKill = killMonster;
  // eslint-disable-next-line no-global-assign
  killMonster = function (m) {
    const r = _schatzKill.apply(this, arguments);
    if (m && m.schatzW && m.dead && !m._schatzTot) {
      m._schatzTot = true;
      const W = m.schatzW;
      W.left--;
      if (W.left <= 0) later(0.6, () => schatzTruhe(W.art, W.x, W.y));
      else ui.log(`Schatzwächter · Noch ${W.left}`, 'info');
    }
    return r;
  };
}
function schatzTruhe(art, x, y) {
  const p = game.player;
  if (!p) return;
  const B = SCHATZ_BEUTE[art] || SCHATZ_BEUTE.truhe;
  const S = schatzState(p);
  ui.dropAt = { x, y };
  let teil = '';
  try {
    const gold = monsterGold(Math.round(20000 * B.gold * (0.85 + Math.random() * 0.3)));
    p.gold += gold;
    ui.loot('Gold', gold, lootIconUrl('gold'), '#ffd96a');
    giveSplinters(randInt(B.spl[0], B.spl[1]));
    const kerne = B.kern >= 1 ? Math.round(B.kern) : Math.random() < B.kern ? 1 : 0;
    if (kerne) {
      p.materials.aetherkern = (p.materials.aetherkern || 0) + kerne;
      ui.loot('Ätherkern', kerne, materialIconUrl('aetherkern'), MATERIAL_COLORS.aetherkern);
    }
    let item = null;
    if (B.leg && Math.random() < B.leg) item = rollRarityItem(80, 4);
    else if (Math.random() < B.epic) item = rollRarityItem(80, 3, null, Math.random() < 0.35 ? 'waffe' : null);
    else if (Math.random() < B.selten) item = rollRarityItem(Math.max(p.level, 78), 2);
    if (item && giveRarityItem(item, null)) teil = rarityOf(item) >= 4 ? 'Ein legendäres Teil!' : rarityOf(item) >= 3 ? 'Ein episches Teil!' : '';
    if (Math.random() < B.juwel && typeof juwelDrop === 'function') juwelDrop(2);
  } finally {
    ui.dropAt = null;
  }
  S.n++;
  if (art === 'gewoelbe') S.g++;
  particles(x, y, { count: 34, color: ['#ffd96a', '#ffe7a0', '#c9a35a', '#fff3d0'], speed: [90, 260], life: [0.5, 1.1], size: [2, 4], angle: -Math.PI / 2, spread: 1.1, drag: 1.6 });
  schatzErde(x, y, 14);
  schatzTon('beute', { vol: 0.35 });
  schatzTon('gold', { vol: 0.3 }, 'coin');
  if (art === 'gewoelbe') {
    if (typeof flashScreen === 'function') flashScreen('#ffd34d', 0.35);
    ui.banner('Schatzgewölbe geöffnet!', teil || 'Gold, Seelensplitter und Ätherkerne');
  } else ui.banner('Schatz gefunden!', teil || 'Gold und Seelensplitter');
  saveGame();
}

// --- Knopf „Graben“ und Hinweis in der Nähe (viermal je Sekunde) ----------------------------------------------------------
function schatzTick() {
  if (typeof game === 'undefined') return; // die Seite lädt noch (langsames Gerät)
  const p = game.player;
  const now = performance.now();
  let zeig = false;
  if (p && game.running && !p.dead && p.schatz && p.schatz.k && p.schatz.k.length) {
    const here = schatzHierMap(p);
    const frei = !(typeof ui !== 'undefined' && ui.anyPanelOpen && ui.anyPanelOpen()) && !game.duel && !(typeof AN !== 'undefined' && AN.phase);
    for (const k of p.schatz.k) {
      if (!here || k.m !== here.id) continue;
      const d = schatzAbstand(p, k);
      if (d <= SCHATZ.grabR && frei && !SCHATZ_UI.grabe) zeig = true;
      if (d <= SCHATZ.nah && !SCHATZ_UI.nah.has(k.id)) {
        SCHATZ_UI.nah.add(k.id);
        ui.log('Schatzkarte · Die Stelle ist ganz nah.', 'info');
      }
      // Bild nachholen, sobald die Kartengrafik dieser Map fertig ist (nicht erzwingen)
      if (!SCHATZ_BILD.has(k.id) && now - SCHATZ_UI.at > 2000) {
        SCHATZ_UI.at = now;
        schatzBild(k, false);
      }
    }
  }
  if (!zeig && !SCHATZ_UI.btn) return;
  const b = schatzKnopf();
  if (!b) return;
  if (zeig) {
    const touch = typeof input !== 'undefined' && input.touchUi;
    const sicht = (id) => {
      const e = document.getElementById(id);
      return !!e && !e.hidden;
    };
    const ueber = (sicht('btnTalk') && touch ? 1 : 0) + (sicht('btnAngeln') ? 1 : 0);
    b.className = 'sk-graben' + (touch ? ' touch-talk' : ' sk-pc');
    b.style.transform = touch ? (ueber ? `translateY(${-72 * ueber}px)` : '') : 'translateX(-50%)';
    b.style.bottom = touch ? '' : `calc(var(--edge-b, 0px) + ${104 + 34 * ueber}px)`;
    const k = touch ? '' : typeof keyLabel === 'function' && typeof actionKey === 'function' ? keyLabel(actionKey('interact')) : 'F';
    const lab = b.querySelector('span');
    if (lab && (lab.dataset.k || '') !== k) {
      lab.dataset.k = k;
      lab.innerHTML = k ? `<kbd>${escapeHtml(k)}</kbd> Graben` : 'Graben';
    }
  }
  b.hidden = !zeig;
}
function schatzKnopf() {
  if (SCHATZ_UI.btn) return SCHATZ_UI.btn;
  const hud = document.getElementById('hud');
  if (!hud) return null;
  schatzCss();
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'btnGraben';
  b.className = 'sk-graben';
  b.hidden = true;
  b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M33 7 L21 29" stroke-width="3.4" fill="none"/><path d="M28 5 l9 5" stroke-width="3" fill="none"/>' +
    '<path d="M16 26 l10 5.5 -4.5 9.5 c-2 3 -7.5 2.5 -10 -0.8 c-2.2 -3 -1.4 -6.4 0 -8.4z" stroke-width="1.6"/></svg><span>Graben</span>';
  b.addEventListener('click', (e) => {
    e.preventDefault();
    schatzGraben();
  });
  hud.appendChild(b);
  SCHATZ_UI.btn = b;
  return b;
}
setInterval(schatzTick, 250);

// Sprechen (F) ohne jemanden in der Nähe: auf dem Kreuz graben (vor dem Angeln, nicht während man angelt)
if (typeof interact === 'function') {
  const _schatzInteract = interact;
  // eslint-disable-next-line no-global-assign
  interact = function () {
    if (!game.nearNpc && !(typeof AN !== 'undefined' && AN.phase) && schatzHier(game.player)) {
      schatzGraben();
      return;
    }
    return _schatzInteract.apply(this, arguments);
  };
}

// --- Erfolge und Titel (erfolge.js) ----------------------------------------------------------------------------------
if (typeof ERFOLGE !== 'undefined' && typeof ERFOLG_BY_ID !== 'undefined') {
  const add = (E) => {
    ERFOLGE.push(E);
    ERFOLG_BY_ID[E.id] = E;
  };
  const gehoben = (p) => schatzState(p).n;
  add({ id: 'schatz-1', kat: 'Schatzkarten', name: 'Erster Spatenstich', text: 'Grabe einen Schatz aus', need: 1, val: gehoben, pts: 5 });
  add({ id: 'schatz-10', kat: 'Schatzkarten', name: 'Schatzsucher', text: 'Grabe {n} Schätze aus', need: 10, val: gehoben, pts: 15 });
  add({ id: 'schatz-100', kat: 'Schatzkarten', name: 'Schatzjäger', text: 'Grabe {n} Schätze aus', need: 100, val: gehoben, pts: 40, titel: 'Schatzjäger' });
  add({ id: 'schatz-gewoelbe', kat: 'Schatzkarten', name: 'Gewölbeknacker', text: 'Öffne {n} Schatzgewölbe', need: 5, val: (p) => schatzState(p).g, pts: 30, titel: 'Gewölbeknacker' });
}

// --- Seite „Schatzkarten“ in der Sammlung (garderobe.js, SAMMLUNG_SEITEN) ---------------------------------------------
function schatzCss() {
  if (document.getElementById('schatzCss')) return;
  const st = document.createElement('style');
  st.id = 'schatzCss';
  st.textContent =
    '.sk-kopf{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;margin:2px 0 6px}.sk-kopf b{font:700 18px/1.2 system-ui,sans-serif;color:#ffd96a}' +
    '.sk-kopf span{font-size:12px;color:#c9c0ae}.sk-regel{margin:0 0 8px;font-size:12px;line-height:1.45;color:#b8ae9a}.sk-regel span{display:block}' +
    '.sk-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:8px}' +
    '.sk-k{padding:8px;border-radius:9px;background:rgba(255,255,255,.04);border:1px solid rgba(232,201,138,.22);font-size:12px;color:#c9c0ae}' +
    '.sk-k b{display:block;color:#e8e0d0;font-size:14px;margin-top:4px}.sk-k small{display:block;line-height:1.4}' +
    '.sk-bild{display:flex;align-items:center;justify-content:center;aspect-ratio:28/18;border-radius:6px;background:rgba(0,0,0,.18)}' +
    '.sk-bild img{width:100%;height:auto;display:block}.sk-blass{padding:10px;text-align:center;color:#a89c84;font-size:12px}' +
    '.sk-blass b{color:#d9c7a0;font-size:13px}.sk-hin{margin-top:3px;font-weight:600}.sk-hin.h0{color:#a89c84}.sk-hin.h1{color:#d9c7a0}' +
    '.sk-hin.h2{color:#ffd96a}.sk-hin.h3{color:#ffb35a}.sk-hin.h4{color:#9fe7b4}' +
    '.sk-k button{margin-top:6px;font-size:11.5px;padding:3px 9px;border-radius:7px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#c9c0ae;cursor:pointer}' +
    '.sk-k button.scharf{border-color:rgba(255,120,90,.6);color:#ffb09a;background:rgba(255,90,60,.1)}' +
    '.sk-leer{display:flex;gap:10px;align-items:center;padding:10px;border-radius:9px;background:rgba(255,255,255,.03);color:#b8ae9a;font-size:12.5px}' +
    '.sk-leer img{width:40px;height:40px;opacity:.75}' +
    '.sk-graben{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;color:#fff3d0;cursor:pointer}' +
    '.sk-graben svg{width:26px;height:26px;stroke:#f4ead0;fill:#c8a060;stroke-linecap:round;stroke-linejoin:round}' +
    '.sk-graben.touch-talk{background:radial-gradient(circle at 40% 35%,#8a6a2f,#3e2a14);border:2px solid var(--brass,#c9a35a)}' +
    '.sk-graben.sk-pc{position:absolute;left:50%;flex-direction:row;gap:6px;padding:4px 12px;border-radius:14px;' +
    'background:rgba(34,24,12,.86);border:1px solid rgba(230,200,140,.5);font-size:13px;z-index:39}' +
    '.sk-graben.sk-pc svg{width:20px;height:20px}.sk-graben kbd{font-size:11px;padding:0 4px;border:1px solid rgba(255,255,255,.4);border-radius:3px;margin-right:2px}';
  document.head.appendChild(st);
}
function schatzHinweis(p, k) {
  const here = schatzHierMap(p);
  if (!here || here.id !== k.m) return ['h0', 'Du bist nicht in diesem Gebiet.'];
  const d = schatzAbstand(p, k);
  if (d <= SCHATZ.grabR) return ['h4', 'Hier! Grab nach dem Schatz.'];
  if (d <= SCHATZ.nah) return ['h3', 'Ganz nah.'];
  if (d <= SCHATZ.weit) return ['h2', 'Nicht mehr weit.'];
  return ['h1', 'Irgendwo in diesem Gebiet.'];
}
function schatzKarte(p, k) {
  const wm = schatzWm(k.m);
  const z = typeof zoneAt === 'function' ? zoneAt((k.tx + 0.5) * TILE, (k.ty + 0.5) * TILE) : null;
  const url = schatzBild(k, true);
  const bild = url ? `<img src="${url}" alt="">` : '<div class="sk-blass"><b>Verblasst</b><small>Im Gebiet wird die Karte wieder lesbar.</small></div>';
  const [cls, hin] = schatzHinweis(p, k);
  const scharf = SCHATZ_UI.weg === k.id;
  return `<div class="sk-k"><div class="sk-bild">${bild}</div><b>${escapeHtml(wm ? wm.name : '?')}</b>` +
    `${z && !z.safe && (!wm || z.name !== wm.name) ? `<small>${escapeHtml(z.name)}</small>` : ''}<small class="sk-hin ${cls}">${hin}</small>` +
    `<button type="button" data-skweg="${escapeHtml(k.id)}" class="${scharf ? 'scharf' : ''}">${scharf ? 'Wirklich wegwerfen?' : 'Wegwerfen'}</button></div>`;
}
function schatzHtml(p) {
  schatzCss();
  const S = schatzState(p);
  S.neu = 0;
  const kopf = `<div class="sk-kopf"><b>Schatzkarten</b><span>Karten ${S.k.length} / ${SCHATZ.max}</span>` +
    `<span>Gehobene Schätze ${S.n}</span><span>Gewölbe ${S.g}</span></div>` +
    '<p class="sk-regel"><span>Monster und Seelensteine auf den Stufe-80-Karten lassen ab Stufe 78 manchmal eine zerrissene Karte fallen.</span>' +
    '<span>Sie zeigt einen Ausschnitt der Gegend mit einem roten Kreuz. Vergleiche ihn mit der großen Karte.</span>' +
    '<span>Stell dich auf das Kreuz und grabe. Manchmal springt ein Wächter heraus, selten öffnet sich ein Schatzgewölbe.</span></p>';
  const liste = S.k.length ? `<div class="sk-grid">${S.k.map((k) => schatzKarte(p, k)).join('')}</div>` :
    `<div class="sk-leer">${schatzIcon() ? `<img src="${schatzIcon()}" alt="">` : ''}<span>Noch keine Schatzkarte. Jage auf den Stufe-80-Karten.</span></div>`;
  return `<div class="schatz">${kopf}${liste}</div>`;
}
function schatzBind(root) {
  if (!root) return;
  root.querySelectorAll('[data-skweg]').forEach((el) => el.addEventListener('click', () => {
    const id = el.dataset.skweg;
    if (SCHATZ_UI.weg !== id) {
      SCHATZ_UI.weg = id;
      ui.renderCharPanel();
      return;
    }
    SCHATZ_UI.weg = null;
    const S = schatzState(game.player);
    S.k = S.k.filter((k) => k.id !== id);
    schatzBildWeg(id);
    saveGame();
    ui.renderCharPanel();
  }));
}
if (typeof SAMMLUNG_SEITEN !== 'undefined') {
  SAMMLUNG_SEITEN.push({
    id: 'schatzkarten', label: 'Schatzkarten', html: schatzHtml, bind: schatzBind, haupt: true,
    show: (p) => !!p && (p.level >= 70 || !!(p.schatz && ((p.schatz.k && p.schatz.k.length) || p.schatz.n))),
    dot: (p) => Math.min(99, (p && p.schatz && p.schatz.neu) | 0)
  });
}
