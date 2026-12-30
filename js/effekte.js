// Effekte: Partikel, Schwungspuren, Treffer, Schadenszahlen, Geschosse,
// Bildschirmwackeln und kurzes Einfrieren bei harten Treffern.

// Größen bewusst klein: Zahlen sollen Figur und Gegner nicht verdecken. center: mittig statt rechts versetzt
const TEXT_STYLES = {
  dmg: { color: '#fff7e6', size: 18 },
  dot: { color: '#c6e8a0', size: 14 },
  // Gift aus der Ausrüstung (seit 14.15)
  toxin: { color: '#7ee05a', size: 14 },
  crit: { color: '#ffd34d', size: 27, glow: '#ff7a1a' },
  hurt: { color: '#ff5a4a', size: 18 },
  heal: { color: '#8ff08f', size: 17 },
  mana: { color: '#8fb8ff', size: 15 },
  xp: { color: '#d6b8ff', size: 14 },
  other: { color: '#d8e8f0', size: 14 },
  xpgain: { color: '#e8d4ff', size: 17, glow: '#9a5ae8' },
  gold: { color: '#f0cf6a', size: 13 },
  info: { color: '#e8e0cc', size: 14, center: true },
  block: { color: '#e6eef8', size: 16, glow: '#7fb8ff' },
  level: { color: '#ffd34d', size: 32, glow: '#ff9a1a', center: true }
};

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
// leicht über das Ziel hinaus und zurück (Felsen brechen hervor)
const easeOutBack = (t) => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
const smooth01 = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };
// Höhe eines Sprungs (0 … 1) über den Anteil lk: Bogen, beim Sprungschlag schnelles Steigen und hartes Fallen
function leapCurve(leap, lk) {
  if (!leap.slam) return Math.sin(lk * Math.PI);
  return lk < 0.55 ? Math.sin(lk / 0.55 * Math.PI / 2) : Math.cos((lk - 0.55) / 0.45 * Math.PI / 2);
}
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const rand = (a, b) => a + Math.random() * (b - a);

// Weitere Effektarten aus anderen Dateien (z. B. ultimativ.js): type -> (ctx, e, k, x, y)
const EXTRA_EFFECTS = {};

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

// Mitte des Körpers, dort sitzen Treffer und Funken
function bodyCenter(e) {
  if (e.isStone) return { x: e.x, y: e.y - 18 };
  return { x: e.x, y: feetY(e) - figureHeight(e) * 0.45 };
}

// --- Bildschirm --------------------------------------------------------------------

function shakeScreen(amount) {
  if (!opts.shake) return;
  game.shake = Math.max(game.shake, amount);
}

function hitStop(seconds) {
  game.hitStop = Math.max(game.hitStop, seconds);
}

// Beben und Ansagen an einem Ort der Welt (seit 16.95): nur für den, der dort ist. Der Host rechnet die ganze Welt – vorher
// wackelte und stockte sein Bild auch, wenn ein Mitspieler weit weg einen Boss oder einen Seelenstein schlug, und er las
// dessen Ansagen mitten in der Stadt.
const ORT_NAH = 1400;
const nahBei = (o) => !!game.player && hyp(game.player.x - o.x, game.player.y - o.y) < ORT_NAH;
const bebenBei = (o, amount) => { if (nahBei(o)) shakeScreen(amount); };
const bossSagt = (m, text) => { if (nahBei(m)) ui.banner(m.name, text); };

function updateScreenEffects(realDt) {
  game.shake *= Math.pow(0.0004, realDt);
  if (game.shake < 0.15) game.shake = 0;
  game.hurtFlash = Math.max(0, game.hurtFlash - realDt);
  game.screenFlash = Math.max(0, (game.screenFlash || 0) - realDt);
}

// Heller Schein über den ganzen Bildschirm (Stufenaufstieg, starke Fertigkeiten)
// seit 14.91: kleine Blitze (unter 0,2 – normale Fertigkeiten, Treffer, Rang-Effekte) zeichnen nichts mehr; sie kamen
// oft hintereinander und wirkten als weißes Flackern. Große Momente (Stufenaufstieg, Ulti, Boss) bleiben, aber deutlich
// sanfter: höchstens 14 % Deckkraft, weich ein- und ausgeblendet statt schlagartig.
// Flimmer-Meldung „weißes Blinzeln am Handy“ (docs/leistung.md, Abschnitt Flimmern): nur noch ein schwacher Farbton –
// höchstens 6 % Deckkraft, helle und weiße Farben (Blitz, Licht, Stufenaufstieg) höchstens 3 % und zur Farbe hin
// statt nach Weiß. Blitze, die nicht vom eigenen Tun kommen (Angriffe der Bosse, Wetter), rufen das gar nicht mehr auf.
const FLASH_MIN = 0.2;
const FLASH_MAX = 0.06;
const FLASH_MAX_HELL = 0.03;
function flashScreen(color, amount) {
  if (!(amount >= FLASH_MIN)) return;
  game.flashColor = color;
  if (!(game.screenFlash > 0)) game.flashPeak = amount;
  else game.flashPeak = Math.max(game.flashPeak || 0, amount);
  game.screenFlash = Math.max(game.screenFlash || 0, amount);
}

function drawScreenFlash(ctx, w, h) {
  if (!(game.screenFlash > 0)) return;
  const peak = game.flashPeak || game.screenFlash;
  const u = game.screenFlash / peak; // 1 → 0
  const env = Math.min(1, (1 - u) / 0.15) * Math.pow(u, 1.4); // kurz einblenden, weich ausklingen
  const rgb = hexRgb(game.flashColor || '#fff0c8').split(',').map(Number);
  // hell = alle drei Anteile hoch (Weiß, Pastell): noch schwächer, sonst hellt es das ganze Bild auf
  const hell = Math.min(rgb[0], rgb[1], rgb[2]) > 150;
  const a = Math.min(hell ? FLASH_MAX_HELL : FLASH_MAX, peak * 0.15) * env;
  if (a < 0.004) return;
  ctx.fillStyle = `rgba(${rgb.join(',')},${a.toFixed(3)})`;
  ctx.fillRect(0, 0, w, h);
}

// Stufenaufstieg: Lichtsäule vom Himmel, Ringe am Boden, aufsteigende Funken, Figur leuchtet
function vfxLevelUp(p) {
  addEffect({ type: 'lightbeam', follow: p, dur: 1.7, color: '#ffe9a0' });
  for (let i = 0; i < 3; i++) {
    later(0.15 + i * 0.2, () => addEffect({ type: 'ring', follow: p, ox: 0, oy: 0, r: 70, dur: 0.9, color: '#ffd34d', width: 6, grow: true }));
  }
  particles(p.x, feetY(p), { count: 60, color: ['#ffd34d', '#fff2c0', '#ffffff'], angle: -Math.PI / 2, spread: 0.5, speed: [80, 260], life: [0.8, 1.5], size: [1.5, 3.5], jitter: 18, drag: 1.2 });
  later(0.3, () => particles(p.x, feetY(p) - 30, { count: 30, color: ['#ffd34d', '#ffffff'], speed: [40, 120], life: [0.6, 1], size: [1.5, 3] }));
  addText(p.x, feetY(p) - 76, 'Stufe ' + p.level + '!', 'level');
  flashScreen('#fff0c8', 0.55);
  p.glowUntil = game.time + 1.5;
  shakeScreen(3);
}

// Auftrag abgegeben (seit 13.85): statt des Stufenaufstiegs nur ein kleiner, weicher Blinker – ein goldener Schimmer
// an der Brust für etwa eine halbe Sekunde, ein paar langsam aufsteigende Lichtpünktchen, die Figur leuchtet kaum
// merklich auf, dazu ein leiser Glockenton. Kein Lichtstrahl, keine Ringe, kein Bildschirmblitz und kein Wackeln;
// Belohnungstext und Banner bleiben. Der Stufenaufstieg (vfxLevelUp) bleibt groß.
function vfxQuestDone(p) {
  addEffect({ type: 'questglow', follow: p, ox: 0, oy: 0, dur: 0.55 });
  particles(p.x, feetY(p) - 24, { count: 9, color: ['#ffe9a0', '#fff6d8', '#ffd34d'], angle: -Math.PI / 2, spread: 0.7, speed: [18, 46], life: [0.5, 0.8], size: [1.4, 2.4], drag: 1.4, jitter: 10 });
  p.glowUntil = Math.max(p.glowUntil || 0, game.time + 0.3);
  if (typeof snd !== 'undefined') snd.player('item', { vol: 0.25 });
}
EXTRA_EFFECTS.questglow = (ctx, e, k, x, y) => {
  ctx.globalCompositeOperation = 'lighter';
  const a = Math.sin(Math.min(1, k) * Math.PI);
  glow(ctx, x, y - 26, 30, '#ffe9a0', 0.5 * a);
  glow(ctx, x, y - 28, 12, '#fffbe8', 0.45 * a);
};

// Roter Rand, wenn die Figur getroffen wird (in Bildschirmkoordinaten)
function drawHurtVignette(ctx, w, h) {
  if (game.hurtFlash <= 0) return;
  const a = game.hurtFlash / 0.35 * 0.5;
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7);
  g.addColorStop(0, 'rgba(200,30,20,0)');
  g.addColorStop(1, `rgba(200,30,20,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// --- Partikel -------------------------------------------------------------------------

// o: color, count, speed [min,max], life [min,max], size [min,max], angle + spread (Richtung),
//    gravity, drag, shape ('dot' | 'spark' | 'square' | 'ember'), glow (leuchtend addieren)
// Höchstzahl gleichzeitiger Partikel: bei vielen Effekten auf einmal fallen die ältesten weg
const MAX_PARTICLES = 320;
// Rang der gerade wirkenden Fertigkeit (-1 = normale Stufe 1–15, sonst Index in SKILL_RANKS). useSkill setzt ihn,
// later(), Sturmangriffe und Geschosse tragen ihn weiter. So kennt jeder Effekt einer Fertigkeit ihren Rang:
// ab Erwacht leuchtet alles in der Rangfarbe, ist größer und sprüht mehr Funken – jeder Rang ein Stück mehr.
let fxRank = -1;
function withRank(rank, fn) {
  const prev = fxRank;
  fxRank = rank;
  try {
    return fn();
  } finally {
    fxRank = prev;
  }
}
// nova3 und sigil3 (Magier) tragen ihren Radius in R: der Rang färbt sie, vergrößert sie aber nicht (Front-Takt)
const RANK_FX_TYPES = new Set(['ring', 'slash', 'swoosh', 'pillar', 'impact', 'runes', 'bolt', 'beam', 'chain', 'tornado', 'decal', 'bladearc', 'bladespin', 'nova3', 'sigil3']);
function rankLook(e) {
  if (fxRank < 0 || e.rank != null || !RANK_FX_TYPES.has(e.type)) return;
  e.rank = fxRank;
  e.rankColor = SKILL_RANKS[fxRank].color;
  const s = 1 + 0.1 * (fxRank + 1); // E +10 %, H +20 %, L +30 %, V +40 %
  for (const key of ['r', 'len', 'w', 'width']) if (typeof e[key] === 'number') e[key] *= s;
}

// Rang-Schein: Effekte mit Rang leuchten in der Rangfarbe (Schein der Breite 7 + 5 × Rang Bildpunkte).
// Früher bekam dafür jeder einzelne Strich und jede Fläche einen eigenen Schatten (shadowBlur). Zusammen mit dem
// Mischmodus 'lighter' baut der Browser dafür je Zeichenbefehl zwei bildschirmgroße Zwischenebenen – ein Treffer mit
// Rang V auf 13 Gegner ergab so hunderte bildschirmgroße Ebenen je Bild (gemessen in 2D bis über 1 s je Bild, am
// Handy ein Standbild; Spieler-Rückmeldung „Schamane ruckelt“). Jetzt zeichnet rankHaloPass alle Effekte mit Rang
// eines Durchgangs einmal verkleinert (¼) in eine eigene Ebene, zeichnet deren Umriss einmal weich in der Rangfarbe
// (derselbe Schatten wie vorher, nur einmal für alle) und legt ihn vergrößert unter die Effekte. Aussehen wie vorher:
// gleiche Farbe, gleiche Breite, gleicher Mischmodus (Lichtwellen und Bodenspuren deckend, alles andere addierend).
const RANK_HALO = { s: 0.25, a: null, b: null, ac: null, bc: null, drawing: false, part: null };
// Effekte, deren Schein deckend (source-over) lag; alle anderen zeichnen mit 'lighter' und leuchteten addierend
const RANK_HALO_OVER = { ring: 1 };
// zeichnen nichts (Runenkreise gibt es seit 14.89 nicht mehr) – kein Schein
const RANK_HALO_NONE = { runes: 1 };
// Bodenspuren liegen deckend, nur der leuchtende Runenkreis (andere Arten) zeichnet mit 'lighter'
const RANK_HALO_DECAL_OVER = new Set(['scorch', 'splash', 'crack', 'ring', 'rune']);
function rankHaloMode(e) {
  if (e.type === 'decal') return !e.kind || RANK_HALO_DECAL_OVER.has(e.kind) ? 1 : 0;
  return RANK_HALO_OVER[e.type] ? 1 : 0;
}
// Anteile eines Effekts am Schein dieses Durchgangs: Bit 1 addierend, Bit 2 deckend. late: Schein nach den Effekten
// (nur die Geisterklinge: ihr Lichtschein lag früher mit seinem Schatten über der Klinge, nicht darunter)
function rankHaloModes(e, late) {
  if (e.type === 'bladespin') return late ? 1 : 3;
  if (late) return 0;
  return rankHaloMode(e) ? 2 : 1;
}
// Reichweite eines Effekts mit Rang in Weltpixeln um seinen Ursprung (großzügig): [links, oben, rechts, unten].
// Nur damit der fertige Schein nicht bildschirmgroß, sondern nur dort aufgetragen wird, wo Effekte sind.
const _rhExt = [0, 0, 0, 0];
function rankHaloExtent(e, x, y) {
  const E = _rhExt;
  let r = Math.max(e.r || 0, e.len || 0, e.R || 0, 30);
  switch (e.type) {
    case 'bolt': E[0] = x - 60; E[1] = y - 260; E[2] = x + 60; E[3] = y + 15; return E;
    case 'chain':
    case 'beam': {
      // Kette: Zacken ±7 um die Gerade; Strahl: Bogen bis 36 über der Mitte
      const x2 = e.follow2 ? e.follow2.x : e.x2;
      const y2 = e.follow2 ? feetY(e.follow2) - 20 : e.y2;
      const x1 = e.type === 'chain' ? e.x : x;
      const y1 = e.type === 'chain' ? e.y : y;
      const q = e.type === 'chain' ? 16 : 24;
      E[0] = Math.min(x1, x2) - q; E[1] = Math.min(y1, y2) - q - (e.type === 'chain' ? 0 : 24); E[2] = Math.max(x1, x2) + q; E[3] = Math.max(y1, y2) + q;
      return E;
    }
    // Schnitt: Linse der Länge len um den Mittelpunkt; Leuchtschweif: Bogen mit Radius r (Breite nach innen)
    case 'slash': r = (e.len || 30) * 0.6 + 12; break;
    case 'swoosh': r = (e.r || 30) + 12; break;
    case 'pillar': E[0] = x - 40; E[1] = y - 110; E[2] = x + 40; E[3] = y + 30; return E;
    case 'tornado': E[0] = x - r - 30; E[1] = y - 70 - r * 0.4; E[2] = x + r + 30; E[3] = y + r * 0.4 + 30; return E;
    case 'bladearc':
    case 'bladespin': r = (e.len || 30) * 2.2 + 30; break;
    case 'nova3':
    case 'sigil3': r = (e.R || 40) * 1.6 + 60; break;
    case 'impact': r = (e.big ? 26 : 15) * 1.4 + 12; break;
    case 'ring': {
      // Lichtwelle bis 1,2 × r, Schein darum rund (glow), Funkenstriche flach
      const q = (e.r || 30) * 1.25 + 12;
      E[0] = x - q; E[1] = y - q; E[2] = x + q; E[3] = y + q;
      return E;
    }
    case 'decal': {
      // flach am Boden: Brandfleck und Riss halb so hoch wie breit, der Lichtfleck (ring, rune) rund mit 0,8 × r
      const rr = (e.r || 30) + 12;
      const ry = e.kind === 'ring' || e.kind === 'rune' || !e.kind ? rr : (e.r || 30) * 0.5 + 14;
      E[0] = x - rr; E[1] = y - ry; E[2] = x + rr; E[3] = y + ry;
      return E;
    }
    default: r = r * 1.4 + 40;
  }
  E[0] = x - r; E[1] = y - r; E[2] = x + r; E[3] = y + r;
  return E;
}
// ctx: Zeichenfläche (Welt-Transformation gesetzt), pick(e): gehört der Effekt in diesen Durchgang,
// anchor(ctx, e) (nur 3D): setzt die Transformation je Effekt und sagt, ob er gezeichnet wird,
// late: Aufruf nach dem Zeichnen der Effekte (Teile, deren Schein darüber lag, siehe rankHaloModes)
function rankHaloPass(ctx, pick, anchor, late = false) {
  // Grafik „Niedrig“: ohne Schein (die Effekte selbst tragen die Rangfarbe weiter)
  if (opts.graphics === 'niedrig') return;
  const list = game.effects;
  // Gruppen nach Rang (Farbe, Breite) und Mischmodus: Bit (rang * 2 + modus)
  let groups = 0;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (!(e.rank >= 0 && e.rank < SKILL_RANKS.length) || RANK_HALO_NONE[e.type]) continue;
    const md = rankHaloModes(e, late);
    if (md && pick(e)) groups |= md << (e.rank * 2);
  }
  if (!groups) return;
  const H = RANK_HALO;
  const s = H.s;
  const cv = ctx.canvas;
  const w = Math.max(1, Math.ceil(cv.width * s));
  const h = Math.max(1, Math.ceil(cv.height * s));
  if (!H.a) {
    H.a = newCanvas(w, h);
    H.b = newCanvas(w, h);
    H.ac = H.a.getContext('2d');
    H.bc = H.b.getContext('2d');
  }
  if (H.a.width !== w || H.a.height !== h) {
    H.a.width = H.b.width = w;
    H.a.height = H.b.height = h;
  }
  const ac = H.ac;
  const bc = H.bc;
  const m = anchor ? null : ctx.getTransform();
  for (let g = 0; g < SKILL_RANKS.length * 2; g++) {
    if (!(groups & (1 << g))) continue;
    const rank = g >> 1;
    const mode = g & 1;
    ac.setTransform(1, 0, 0, 1, 0, 0);
    ac.globalAlpha = 1;
    ac.globalCompositeOperation = 'source-over';
    ac.clearRect(0, 0, w, h);
    // Bereich (Bildpunkte der Zeichenfläche), in dem Effekte dieser Gruppe liegen, samt Breite des Scheins
    const pad = 2 * (7 + 5 * rank) + 8;
    let bx0 = Infinity;
    let by0 = Infinity;
    let bx1 = -Infinity;
    let by1 = -Infinity;
    H.drawing = true;
    H.part = late ? 'late' : mode ? 'over' : 'add';
    try {
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (e.rank !== rank || RANK_HALO_NONE[e.type] || !(rankHaloModes(e, late) & (1 << mode)) || !pick(e)) continue;
        let t = m;
        if (anchor) {
          if (!anchor(ctx, e)) continue;
          t = ctx.getTransform();
        }
        ac.setTransform(t.a * s, t.b * s, t.c * s, t.d * s, t.e * s, t.f * s);
        drawEffect(ac, e);
        if (t.b || t.c || t.a <= 0 || t.d <= 0) {
          bx0 = by0 = -Infinity;
          bx1 = by1 = Infinity;
        } else {
          const o = effectOrigin(e);
          const E = rankHaloExtent(e, o.x, o.y);
          bx0 = Math.min(bx0, t.a * E[0] + t.e - pad);
          by0 = Math.min(by0, t.d * E[1] + t.f - pad);
          bx1 = Math.max(bx1, t.a * E[2] + t.e + pad);
          by1 = Math.max(by1, t.d * E[3] + t.f + pad);
        }
      }
    } finally {
      H.drawing = false;
      H.part = null;
    }
    // in Bildpunkten der kleinen Ebene, auf die Fläche begrenzt
    const sx0 = Math.max(0, Math.floor(bx0 * s));
    const sy0 = Math.max(0, Math.floor(by0 * s));
    const sx1 = Math.min(w, Math.ceil(bx1 * s));
    const sy1 = Math.min(h, Math.ceil(by1 * s));
    if (sx1 <= sx0 || sy1 <= sy0) continue;
    // weicher Umriss in der Rangfarbe: das Bild liegt links außerhalb, nur sein Schatten fällt in die Fläche
    bc.setTransform(1, 0, 0, 1, 0, 0);
    bc.clearRect(0, 0, w, h);
    bc.shadowColor = SKILL_RANKS[rank].color;
    bc.shadowBlur = (7 + 5 * rank) * s;
    bc.shadowOffsetX = w + 16;
    bc.drawImage(H.a, -w - 16, 0);
    bc.shadowColor = 'rgba(0,0,0,0)';
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = mode ? 'source-over' : 'lighter';
    ctx.drawImage(H.b, sx0, sy0, sx1 - sx0, sy1 - sy0, sx0 / s, sy0 / s, (sx1 - sx0) / s, (sy1 - sy0) / s);
    ctx.restore();
  }
}

function particles(x, y, o) {
  // beim Vorzeichnen des Rang-Scheins (rankHaloPass) entstehen keine Teilchen – die kommen beim eigentlichen Zeichnen
  if (RANK_HALO.drawing) return;
  if (fxRank >= 0 && !o.rankExtra) {
    // mehr Teilchen, dazu Funken in der Rangfarbe
    o = { ...o, count: (o.count || 8) * (1 + 0.25 * (fxRank + 1)) };
    // seit 15.79: bei Vollendet sprüht die Attacke selbst deutlich mehr Glut in Rot und Gold (statt Flammen an der Figur)
    const v = fxRank >= 3;
    particles(x, y, { ...o, count: Math.ceil(o.count * (0.25 + 0.1 * fxRank + (v ? 0.4 : 0))), color: v ? ['#ff6a2a', '#ffd34d', '#ffffff'] : [SKILL_RANKS[fxRank].color, '#ffffff'], shape: v ? 'ember' : fxRank >= 2 ? 'spark' : o.shape, glow: true, rankExtra: true });
  }
  const n = Math.max(1, Math.round((o.count || 8) * gfx().particles));
  // seit 15.16: die Höchstzahl kommt vom Lastschutz (am Handy und unter Last weniger)
  const over = game.particles.length + n - (typeof LOAD !== 'undefined' ? LOAD.parts : MAX_PARTICLES);
  if (over > 0) game.particles.splice(0, over);
  for (let i = 0; i < n; i++) {
    const ang = o.angle != null ? o.angle + rand(-1, 1) * (o.spread != null ? o.spread : Math.PI) : rand(0, Math.PI * 2);
    const sp = rand(...(o.speed || [40, 120]));
    const life = rand(...(o.life || [0.3, 0.6]));
    game.particles.push({
      x: x + rand(-1, 1) * (o.jitter || 0), y: y + rand(-1, 1) * (o.jitter || 0),
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
      life, max: life, size: rand(...(o.size || [1.5, 3])),
      color: Array.isArray(o.color) ? o.color[Math.floor(Math.random() * o.color.length)] : o.color,
      gravity: o.gravity || 0, drag: o.drag != null ? o.drag : 2.5,
      shape: o.shape || 'dot', glow: o.glow !== false, rot: rand(0, 6), spin: rand(-8, 8)
    });
  }
  if (game.particles.length > 700) game.particles.splice(0, game.particles.length - 700);
}

function updateParticles(dt) {
  // seit 15.16: abgelaufene Teilchen an Ort und Stelle entfernen statt in jedem Bild eine neue Liste zu bauen
  const ps = game.particles;
  let n = 0;
  for (let i = 0; i < ps.length; i++) {
    const q = ps[i];
    q.life -= dt;
    if (q.life <= 0) continue;
    const dr = Math.exp(-q.drag * dt);
    q.vx *= dr;
    q.vy = q.vy * dr + q.gravity * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.rot += q.spin * dt;
    ps[n++] = q;
  }
  ps.length = n;
}

function drawParticles(ctx) {
  ctx.save();
  for (const q of game.particles) {
    // seit 14.66: Teilchen neben/hinter der Kamera auslassen (sonst bildschirmgroß, siehe v3Anchor)
    if (V3.on && !v3Anchor(ctx, q.x, q.y)) continue;
    const k = q.life / q.max;
    ctx.globalCompositeOperation = q.glow ? 'lighter' : 'source-over';
    ctx.globalAlpha = Math.min(1, k * 1.5);
    ctx.fillStyle = q.color;
    ctx.strokeStyle = q.color;
    if (q.shape === 'spark') {
      ctx.lineWidth = q.size;
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      ctx.lineTo(q.x - q.vx * 0.045, q.y - q.vy * 0.045);
      ctx.stroke();
    } else if (q.shape === 'shard') {
      // spitzer Splitter in Flugrichtung (Eis, seit 9.7)
      const a = Math.atan2(q.vy, q.vx);
      const L = q.size * 1.8;
      ctx.beginPath();
      ctx.moveTo(q.x + Math.cos(a) * L, q.y + Math.sin(a) * L);
      ctx.lineTo(q.x + Math.cos(a + 2.6) * q.size * 0.6, q.y + Math.sin(a + 2.6) * q.size * 0.6);
      ctx.lineTo(q.x - Math.cos(a) * L * 0.6, q.y - Math.sin(a) * L * 0.6);
      ctx.lineTo(q.x + Math.cos(a - 2.6) * q.size * 0.6, q.y + Math.sin(a - 2.6) * q.size * 0.6);
      ctx.closePath();
      ctx.fill();
    } else if (q.shape === 'square') {
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.rot);
      ctx.fillRect(-q.size / 2, -q.size / 2, q.size, q.size * 0.6);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size * (q.shape === 'ember' ? k : 0.4 + 0.6 * k), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// --- Fertige Effekt-Bausteine ------------------------------------------------------------

function localFacingAngle(dir) {
  return dir === 'side' ? 0 : dir === 'down' ? Math.PI / 2 : -Math.PI / 2;
}

// Bogen, den die Waffe beim aktuellen Schlag beschreibt (in Figuren-Koordinaten)
function swingArc(p, dir) {
  const fa = localFacingAngle(dir);
  if (p.swingKind === 'skill') return { a0: fa - 2.2, a1: fa + 1.7 };
  if (p.combo === 1) return { a0: fa + 1.5, a1: fa - 1.4 };
  if (p.combo === 2) return { a0: fa - 0.2, a1: fa };
  return { a0: fa - 1.7, a1: fa + 1.2 };
}

// Schwungspur am Arm der Figur, folgt ihr während des Schlags
function vfxSwing(p, color, radius = 32, width = 14) {
  // Krieger mit Hiebwaffe (seit 15.52): Klingenbogen aus der Bahn der Klingenspitze (klingenbogen.js)
  if (typeof kbSwing === 'function' && kbSwing(p)) return;
  const dir = facingDir(p.facing);
  const flip = dir === 'side' && p.facing.x < 0;
  const hand = handPosition(dir, 0, 'right');
  const { a0, a1 } = swingArc(p, dir);
  const world = (a) => (flip ? Math.PI - a : a);
  // Dolch-Kombo (seit 13.36): Wirbel = Spur einmal rundherum, Abschluss = zwei gekreuzte Schnitte (X)
  if (p.swingKind !== 'skill' && weaponKindOf(p) === 'dagger') {
    const ang = Math.atan2(p.facing.y, p.facing.x);
    if (p.combo === 2) {
      addEffect({ type: 'swoosh', follow: p, ox: 0, oy: -14, r: radius * 1.1, width, a0: ang, a1: ang + Math.PI * 2, dur: 0.3, color });
      return;
    }
    if (p.combo === 3) {
      for (const d of [-0.7, 0.7]) addEffect({ type: 'slash', follow: p, ox: Math.cos(ang) * 24, oy: -16 + Math.sin(ang) * 10, ang: ang + Math.PI / 2 + d, len: 44, w: 7, dur: 0.26, color });
      return;
    }
    if (p.combo === 1) {
      addEffect({ type: 'swoosh', follow: p, ox: flip ? hand.x : -hand.x, oy: hand.y, r: radius, width, a0: world(localFacingAngle(dir) + 1.4), a1: world(localFacingAngle(dir) - 1.5), dur: 0.24, color });
      return;
    }
  }
  if (p.swingKind !== 'skill' && p.combo === 2) {
    // Stich nach vorn
    const ang = Math.atan2(p.facing.y, p.facing.x);
    addEffect({ type: 'slash', follow: p, ox: Math.cos(ang) * 22, oy: -16 + Math.sin(ang) * 10, ang, len: 46, w: 7, dur: 0.22, color });
    return;
  }
  addEffect({ type: 'swoosh', follow: p, ox: flip ? -hand.x : hand.x, oy: hand.y, r: radius, width, a0: world(a0), a1: world(a1), dur: 0.28, color });
}

// Großer Schwung um die Körpermitte, für Flächenangriffe
function vfxSweep(p, radius, a0, a1, color, dur = 0.3, width = 22) {
  addEffect({ type: 'swoosh', follow: p, ox: 0, oy: -14, r: radius, width, a0, a1, dur, color });
}

// Treffer: Lichtblitz, Funken, bei kritischen Treffern stärker
function vfxImpact(target, crit, color = '#fff2d0') {
  // Treffer des Klingenbogens (seit 15.52): Ziel blitzt und ruckt, kurzer Treffer-Stopp nur im Bild (klingenbogen.js)
  if (typeof kbStruck === 'function') kbStruck(target, crit);
  const c = bodyCenter(target);
  addEffect({ type: 'impact', x: c.x, y: c.y, dur: crit ? 0.32 : 0.22, color: crit ? '#ffd34d' : color, big: crit });
  particles(c.x, c.y, {
    count: crit ? 16 : 8, color: crit ? ['#ffd34d', '#ff9a3a', '#fff2d0'] : [color, '#ffffff'],
    speed: crit ? [120, 280] : [80, 180], life: [0.15, 0.35], size: [1.4, 2.4], shape: 'spark', drag: 6
  });
}

// Waffe der Figur, vergrößert und in der Ebene des Bodens gedreht (Griff in der Mitte)
function drawPhantomBlade(ctx, e, x, y, a) {
  const sp = weaponSprite(e.kind, e.tier || 0);
  const sc = e.len / 26;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.55);
  ctx.rotate(a);
  ctx.scale(sc, sc);
  ctx.drawImage(sp.img, sp.bounds.x, sp.bounds.y, sp.bounds.w, sp.bounds.h);
  ctx.restore();
}

// Klinge der Figur für Wirbel- und Schwungangriffe
function playerBlade(p) {
  const w = p.equipment && p.equipment.waffe;
  return { kind: weaponKindOf(p), tier: w ? w.tier : 0 };
}

// Block: der Schild leuchtet auf, Funken springen zum Angreifer hin ab
function vfxBlock(p, attacker) {
  const shield = p.equipment && p.equipment.schild;
  const ang = attacker ? Math.atan2(attacker.y - p.y, attacker.x - p.x) : 0;
  const x = p.x + Math.cos(ang) * 14;
  const y = feetY(p) - 18 + Math.sin(ang) * 6;
  addEffect({ type: 'blockflash', x, y, dur: 0.4, tier: shield ? shield.tier : 0, color: '#ffe9a0' });
  particles(x, y, { count: 14, color: ['#ffffff', '#ffe9a0', '#e6eef8'], angle: ang, spread: 0.9, speed: [80, 200], life: [0.15, 0.35], size: [1.5, 2.8], shape: 'spark', drag: 6 });
  shakeScreen(1.5);
}

// Beute fliegt in einem Bogen vom Seelenstein zur Figur
function vfxLootFly(from, img) {
  const c = bodyCenter(from);
  addEffect({ type: 'lootfly', x: c.x + rand(-12, 12), y: c.y + rand(-8, 8), img, dur: 0.7, arc: rand(50, 90) });
}

// Beute am Boden: springt aus dem Monster, liegt 1,6 s mit Namen und Anzahl da, fliegt dann zur Figur
const lootImgs = new Map();
function lootImg(src) {
  let img = lootImgs.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    lootImgs.set(src, img);
  }
  return img;
}
function groundLoot(at, name, count, icon, color, done) {
  at.n = (at.n || 0) + 1;
  const ang = at.n * 2.4 + Math.random() * 0.5;
  const r = 14 + at.n * 7;
  const x = at.x + Math.cos(ang) * r;
  const y = at.y + Math.sin(ang) * r * 0.6;
  const img = lootImg(icon);
  addEffect({ type: 'grounditem', x, y, sx: at.x, sy: at.y, img, name, count, color: color || '#fff2c0', dur: 1.6 });
  later(1.6, () => {
    addEffect({ type: 'lootfly', x, y: y - 12, img, dur: 0.5, arc: 36 });
    later(0.45, done);
  });
}

function vfxCorpse(m) {
  const e = { type: 'corpse', typeId: m.typeId, v3: m.__v3, x: m.x, y: feetY(m), flip: m.facing < 0, dur: 0.55, rand3: m.__rand3, k3: m.__k3 };
  // seit 14.68: Aelvyr stirbt langsam (Zusammensinken, Kristalle zerspringen; aelvyr.js)
  if (m.typeId === 'aelvyr' && typeof aelCorpse === 'function') aelCorpse(m, e);
  // seit 14.80: ebenso die Endbosse der Karten (eigene Todesanimation, bosse3d.js)
  else if (typeof isBoss3 === 'function' && isBoss3(m.typeId)) bossCorpse(m, e);
  // seit 15.67 in 2D eigene Sterbeanimation: wegfliegen, umfallen, liegen, auflösen (tod2d.js)
  if (!(typeof V3 !== 'undefined' && V3.on) && typeof tod2dSetup === 'function') tod2dSetup(m, e);
  addEffect(e);
}

// Kraftpose beim Buffen: Lichtringe steigen an der Figur auf, Lichtstreifen und Funken
function vfxPowerUp(p, color) {
  addEffect({ type: 'powerup', follow: p, ox: 0, oy: 0, dur: 0.75, color });
  particles(p.x, feetY(p) - 4, { count: 22, color: [color, '#ffffff', lighter(color, 0.4)], angle: -Math.PI / 2, spread: 0.9, speed: [60, 170], life: [0.4, 0.8], size: [1.5, 3], drag: 2, jitter: 10 });
  particles(p.x, feetY(p), { count: 10, color: ['#a88f62', '#c9b28a'], speed: [40, 110], life: [0.3, 0.5], size: [2, 4], drag: 4, glow: false });
}

EXTRA_EFFECTS.powerup = (ctx, e, k, x, y) => {
  ctx.globalCompositeOperation = 'lighter';
  // Bodenblitz
  ctx.globalAlpha = 0.5 * (1 - k);
  ctx.fillStyle = e.color;
  ctx.beginPath();
  ctx.ellipse(x, y, 16 + 22 * k, (16 + 22 * k) * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // aufsteigende Ringe
  ctx.strokeStyle = e.color;
  for (let a = 0; a < 3; a++) {
    const kk = k * 1.3 - a * 0.18;
    if (kk < 0 || kk > 1) continue;
    ctx.globalAlpha = (1 - kk) * 0.9;
    ctx.lineWidth = 2.5 * (1 - kk) + 0.8;
    const r = 13 + kk * 9;
    ctx.beginPath();
    ctx.ellipse(x, y - kk * 52, r, r * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Lichtstreifen
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const ox = Math.sin(i * 2.4) * 13;
    const h = 20 + ((i * 37) % 23);
    const yy = y - k * 70 - (i % 3) * 6;
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.75;
    ctx.strokeStyle = i % 2 ? '#ffffff' : e.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + ox, yy);
    ctx.lineTo(x + ox, yy - h);
    ctx.stroke();
  }
};

function vfxPillar(p, color, dur = 0.8) {
  addEffect({ type: 'pillar', follow: p, dur, color });
  particles(p.x, feetY(p), { count: 18, color: [color, '#ffffff'], angle: -Math.PI / 2, spread: 0.35, speed: [60, 160], life: [0.4, 0.8], size: [1.5, 3], jitter: 12, drag: 1.5 });
}

// Trinken: Drachenblut lässt rote Funken und kleine Herzen aufsteigen, Mondtau blaue Sterne
function vfxPotion(p, kind) {
  const hp = kind === 'hp';
  const col = hp ? ['#ff5a3a', '#ffb48a', '#ffd96a'] : ['#7ad8ff', '#d8f4ff', '#2f7ae8'];
  addEffect({ type: 'ring', follow: p, ox: 0, oy: 0, r: 34, dur: 0.5, color: hp ? '#ff6a4a' : '#6ab8ff', width: 3, grow: true });
  particles(p.x, feetY(p) - 4, { count: 22, color: col, angle: -Math.PI / 2, spread: 0.6, speed: [40, 120], life: [0.5, 0.9], size: [1.5, 3.2], shape: hp ? 'ember' : 'spark', jitter: 14, drag: 1.2 });
}

// --- Effekte zeichnen ---------------------------------------------------------------------

function addEffect(e) {
  e.start = game.time;
  // Lastschutz (seit 15.12): im Gedränge entfallen reine Zier-Effekte (Funken, Trefferblitze)
  if (typeof LOAD !== 'undefined' && LOAD_SKIP[e.type] && game.effects.length >= LOAD.fx) return e;
  if (e.type === 'burst') {
    e.parts = Array.from({ length: e.count || 10 }, () => {
      const a = Math.random() * Math.PI * 2;
      const s = 20 + Math.random() * 40;
      return { x: Math.cos(a) * s, y: Math.sin(a) * s };
    });
  }
  if (e.type === 'bolt') {
    e.points = [];
    for (let k = 0; k <= 8; k++) e.points.push({ x: e.x + (k && k < 8 ? (Math.random() - 0.5) * 34 : 0), y: e.y - 240 + k * 30 });
    e.branch = [];
    const from = e.points[3];
    for (let k = 1; k <= 3; k++) e.branch.push({ x: from.x + k * 12 * (Math.random() < 0.5 ? -1 : 1), y: from.y + k * 16 });
  }
  rankLook(e);
  game.effects.push(e);
  return e;
}

function addText(x, y, text, style) {
  // Hinweise in der gewählten Sprache (seit 13.9); Zahlen bleiben, wie sie sind
  if (typeof text === 'string' && typeof trText === 'function') text = trText(text);
  const long = style === 'level' || style === 'crit';
  // Lastschutz (seit 15.12): sind schon sehr viele Zahlen im Bild, entfallen weitere gewöhnliche Schadenszahlen
  // (kritische Treffer, Heilung, Hinweise und Stufenaufstieg kommen immer)
  if (style === 'dmg' && typeof LOAD !== 'undefined' && game.texts.length >= LOAD.texts) return;
  const lift = textFlyLift(x, y);
  game.texts.push({ x: x + (style === 'dmg' || style === 'crit' ? rand(-10, 10) : 0), y, text, style, start: game.time, dur: long ? 1.4 : 1.05, ...(lift ? lift : {}) });
}
// seit 14.39: Texte an einer Figur auf dem fliegenden Drachen entstehen auf Höhe des Reiters statt am Boden darunter
// (l2: Zusatzhöhe „hoch“ in 2D-Pixeln, wo die Reithöhe schon im Bild steckt; h3: Sitzhöhe des Reiters in 3D-Einheiten;
// Höhe beim Entstehen)
function textFlyLift(x, y) {
  if (typeof dragonHighLift2d !== 'function') return null;
  const near = (p) => p && p.riding && !p.dragonGround && rideTierOf(p) === 3 && Math.abs(x - p.x) < 28 && y > p.y - 90 && y < p.y + 12;
  let who = near(game.player) ? game.player : null;
  if (!who && typeof net !== 'undefined' && net.players) for (const rp of net.players.values()) if (near(rp)) { who = rp; break; }
  if (!who) return null;
  const a = typeof actors3 !== 'undefined' && who.__k3 ? actors3.get(who.__k3) : null;
  const l2 = dragonHighLift2d(who);
  const h3 = a && a.rideH3 ? a.rideH3 : 0;
  return l2 > 0.5 || h3 > 0 ? { l2, h3 } : null;
}

function updateEffects(dt) {
  game.effects = game.effects.filter((e) => game.time - e.start < e.dur);
  game.texts = game.texts.filter((t) => game.time - t.start < t.dur);
  const tMax = typeof LOAD !== 'undefined' ? LOAD.texts + 12 : 60;
  if (game.texts.length > tMax) game.texts.splice(0, game.texts.length - tMax);
  updateParticles(dt);
}

function updateTimers() {
  const due = game.timers.filter((t) => t.at <= game.time);
  game.timers = game.timers.filter((t) => t.at > game.time);
  for (const t of due) t.fn();
}

function effectOrigin(e) {
  if (e.follow) return { x: e.follow.x + (e.ox || 0), y: feetY(e.follow) + (e.oy || 0) };
  return { x: e.x, y: e.y };
}

function lens(ctx, x, y, ang, len, w) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  ctx.beginPath();
  ctx.moveTo(x - c * len / 2, y - s * len / 2);
  ctx.quadraticCurveTo(x - s * w, y + c * w, x + c * len / 2, y + s * len / 2);
  ctx.quadraticCurveTo(x + s * w * 0.3, y - c * w * 0.3, x - c * len / 2, y - s * len / 2);
  ctx.closePath();
}

// --- Magier (seit 8.6): Dreiecks-Siegel und Novas ohne 3D ------------------------------------------------

// Siegel wie die Textur msig0–3: Dreieck als Silhouette (Spitze oben bei Feuer und Blitz, unten bei Frost und Erde),
// Inkreis, Kreise an den Ecken, kurze Striche an den Seitenmitten, Balken bei Blitz und Erde. Flach (für Karten
// und Symbole); am Boden vorher ctx.scale(1, 0,5).
function drawSigil(ctx, x, y, r, el, rot = 0, color = '#ffffff', alpha = 1) {
  const n = { feuer: 0, frost: 1, blitz: 2, erde: 3 }[el] || 0;
  const sg = n === 1 || n === 3 ? -1 : 1;
  const k = r / 60;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineJoin = 'round';
  const P = [0, 1, 2].map((i) => {
    const a = -Math.PI / 2 * sg + (i * 2 * Math.PI) / 3;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
  ctx.lineWidth = Math.max(1, 5 * k);
  ctx.beginPath();
  ctx.moveTo(P[0][0], P[0][1]);
  ctx.lineTo(P[1][0], P[1][1]);
  ctx.lineTo(P[2][0], P[2][1]);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = Math.max(0.8, 2 * k);
  ctx.beginPath();
  ctx.arc(0, 0, r / 2, 0, Math.PI * 2);
  ctx.stroke();
  for (const [px, py] of P) {
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1, 6 * k), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = Math.max(0.8, 3 * k);
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const [ax, ay] = P[i];
    const [bx, by] = P[(i + 1) % 3];
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const l = hyp(mx, my) || 1;
    const ox = mx / l;
    const oy = my / l;
    const tx = (bx - ax) / (hyp(bx - ax, by - ay) || 1);
    const ty = (by - ay) / (hyp(bx - ax, by - ay) || 1);
    for (const d of [-12 * k, 12 * k]) {
      ctx.moveTo(mx + tx * d + ox * 4 * k, my + ty * d + oy * 4 * k);
      ctx.lineTo(mx + tx * d + ox * 13 * k, my + ty * d + oy * 13 * k);
    }
  }
  ctx.stroke();
  if (n >= 2) {
    ctx.lineWidth = Math.max(1, 4 * k);
    ctx.beginPath();
    ctx.moveTo(-44 * k, -sg * 6 * k);
    ctx.lineTo(44 * k, -sg * 6 * k);
    ctx.stroke();
  }
  ctx.restore();
}

// Nova ohne 3D: dieselben Formen wie nova3 mit Canvas-Pfaden (Flammenzähne, Sechseck mit Strahlen, Zackenlinien,
// Vielecke), flach am Boden (Höhe halbiert)
function drawNova2d(ctx, e, x, y) {
  const E = MAGE_EL[e.el] || MAGE_EL.arkan;
  const age = game.time - e.start;
  const t = age - (e.lead || 0);
  if (t < 0) return;
  const lite = e.small || e.echo;
  const R = e.R;
  const rf = R * (0.08 + 0.92 * (1 - Math.pow(1 - clamp01(t / e.grow), 2)));
  const fade = t < e.grow ? 1 : clamp01(1 - (t - e.grow) / 0.55);
  const run = clamp01(t / e.grow);
  ctx.globalAlpha = lite ? 0.6 : 1;
  if (e.rank >= 0 && fade > 0) {
    ctx.strokeStyle = e.rankColor;
    ctx.lineWidth = 2;
    ctx.globalAlpha *= fade * 0.7;
    ctx.beginPath();
    ctx.ellipse(x, y, rf * 1.15, rf * 0.575, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = lite ? 0.6 : 1;
  }
  const a0 = e.rot || 0;
  if (e.el === 'feuer') {
    if (fade <= 0) return;
    ctx.globalAlpha *= fade;
    ctx.strokeStyle = E.main;
    ctx.lineWidth = 6 - 4 * run;
    ctx.beginPath();
    ctx.ellipse(x, y, rf, rf * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    // zwölf dreieckige Flammenzähne auf der Front
    const n = lite ? 6 : 12;
    const hgt = (16 - 9 * run) * (lite ? 0.7 : 1);
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2;
      const px = x + Math.cos(a) * rf;
      const py = y + Math.sin(a) * rf * 0.5;
      const fl = 0.85 + 0.25 * Math.sin(age * 17 + i);
      ctx.fillStyle = i % 2 ? E.deep : E.main;
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.quadraticCurveTo(px - 3, py - hgt * fl * 0.6, px, py - hgt * fl);
      ctx.quadraticCurveTo(px + 3, py - hgt * fl * 0.6, px + 4, py);
      ctx.closePath();
      ctx.fill();
      if (i % 2 === 0) {
        ctx.fillStyle = E.core;
        ctx.beginPath();
        ctx.ellipse(px, py - 2, 1.6, 3 * fl, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (e.el === 'frost') {
    const hold = clamp01((e.dur - (e.lead || 0) - t) / 0.35);
    const hex = (r) => {
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = a0 + (i / 6) * Math.PI * 2;
        if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5);
        else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.5);
      }
    };
    ctx.globalAlpha *= hold;
    ctx.fillStyle = 'rgba(58,123,255,0.28)';
    hex(rf);
    ctx.fill();
    ctx.strokeStyle = E.main;
    ctx.lineWidth = 3;
    ctx.stroke();
    if (fade > 0) {
      // zwölf weiße Eisnadeln an der Front nach außen
      ctx.globalAlpha = (lite ? 0.6 : 1) * fade;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const n = lite ? 6 : 12;
      for (let i = 0; i < n; i++) {
        const a = a0 + (i / n) * Math.PI * 2 + Math.PI / 6;
        ctx.moveTo(x + Math.cos(a) * rf * 0.85, y + Math.sin(a) * rf * 0.425);
        ctx.lineTo(x + Math.cos(a) * (rf + 12), y + Math.sin(a) * (rf + 12) * 0.5);
      }
      ctx.stroke();
    }
  } else if (e.el === 'blitz') {
    if (fade <= 0 || age > e.grow + 0.3) return;
    const seed = Math.floor(age / 0.05);
    const ts = e.ts || [];
    const nT = lite ? 0 : Math.min(8, ts.length);
    const nArc = lite ? 3 : Math.max(5, nT);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < nArc; i++) {
      let ax;
      let ay;
      let L;
      if (i < nT) {
        const dx = ts[i][0] - x;
        const dy = (ts[i][1] + 9 - y) * 2;
        L = hyp(dx, dy) || 1;
        ax = dx / L;
        ay = dy / L;
        L = Math.min(L, rf);
      } else {
        const a = a0 + (i / nArc) * Math.PI * 2;
        ax = Math.cos(a);
        ay = Math.sin(a);
        L = rf * 0.85;
      }
      for (const [w, c, al] of [[4, E.deep, 0.7], [1.5, '#ffffff', 1]]) {
        ctx.globalAlpha = fade * al;
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let j = 1; j <= 4; j++) {
          const f = j / 4;
          const r = Math.sin(i * 12.9898 + j * 7.1 + seed * 78.233) * 43758.5453;
          const off = j < 4 ? (r - Math.floor(r) - 0.5) * 18 : 0;
          ctx.lineTo(x + ax * L * f - ay * off, y + (ay * L * f + ax * off) * 0.5);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = fade * 0.8;
    ctx.strokeStyle = E.deep;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x, y, rf, rf * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (e.el === 'erde') {
    if (fade <= 0) return;
    ctx.globalAlpha *= fade;
    // acht gezackte Bernsteinstrahlen, dunkle Basaltvielecke mit Bernsteinpunkt nach außen
    ctx.strokeStyle = E.main;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = a0 + (i / 8) * Math.PI * 2;
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a + 0.18) * rf * 0.5, y + Math.sin(a + 0.18) * rf * 0.25);
      ctx.lineTo(x + Math.cos(a) * rf, y + Math.sin(a) * rf * 0.5);
    }
    ctx.stroke();
    const n = lite ? 4 : 8;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2 + 0.2;
      const px = x + Math.cos(a) * Math.max(10, rf);
      const py = y + Math.sin(a) * Math.max(10, rf) * 0.5 - Math.max(0, 16 - 40 * t * t);
      ctx.fillStyle = '#3e3532';
      ctx.strokeStyle = '#1a1614';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let j = 0; j < 5; j++) {
        const b = j * 1.257 + age * 6 + i;
        const rr = 4.5 + (j % 2) * 1.5;
        if (j) ctx.lineTo(px + Math.cos(b) * rr, py + Math.sin(b) * rr * 0.8);
        else ctx.moveTo(px + Math.cos(b) * rr, py + Math.sin(b) * rr * 0.8);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = E.main;
      ctx.beginPath();
      ctx.arc(px, py, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Großes Siegel ohne 3D: Dreieck am Boden, darauf die Nutzlast je Element
function drawSigil2d(ctx, e, x, y) {
  const E = MAGE_EL[e.el] || MAGE_EL.arkan;
  const age = game.time - e.start;
  const end = clamp01((e.dur - age) / (e.flash ? e.dur * 0.5 : 0.35));
  const draw = e.flash ? 1 : clamp01(age / Math.max(0.05, e.delay));
  const r = (0.6 + 0.4 * easeOut(draw)) * e.R;
  const rot = age * 0.4 + (e.el === 'frost' || e.el === 'erde' ? Math.PI : 0);
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.5);
  if (e.rank >= 0) {
    ctx.globalAlpha = end * 0.6;
    ctx.strokeStyle = e.rankColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  drawSigil(ctx, 0, 0, r * 1.04, e.el, rot, E.deep, end * 0.7);
  // helle Elemente (Blitz, Erde) würden mit „lighter“ weiß überstrahlen
  if (e.el === 'feuer' || e.el === 'frost') ctx.globalCompositeOperation = 'lighter';
  drawSigil(ctx, 0, 0, r, e.el, rot, E.main, end * (e.flash || draw >= 1 ? 1 : 0.75 + 0.25 * Math.sin(age * 18)));
  ctx.restore();
  if (e.flash) return;
  const T = age - e.delay;
  if (T < 0) return;
  const R = e.R;
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = end;
  if (e.el === 'feuer') {
    for (let k = 0; k < e.ticks; k++) {
      const u = (T - k * e.every) / 0.4;
      if (u < 0 || u > 1) continue;
      const rr = R * (1 - 0.85 * easeOut(u));
      const hh = 26 * (1 - 0.35 * u);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + k * 0.26;
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr * 0.5;
        ctx.fillStyle = i % 2 ? E.deep : E.main;
        ctx.beginPath();
        ctx.moveTo(px - 5, py);
        ctx.quadraticCurveTo(px - 4, py - hh * 0.6, px, py - hh);
        ctx.quadraticCurveTo(px + 4, py - hh * 0.6, px + 5, py);
        ctx.closePath();
        ctx.fill();
      }
      if (u > 0.85) glow(ctx, x, y - 10, 30, E.core, 0.9);
    }
  } else if (e.el === 'frost') {
    const up = T < 0.15 ? easeOutBack(T / 0.15) : 1;
    const crack = clamp01((T - 1.6) / 0.15);
    if (crack >= 1) return;
    for (let i = 0; i < 7; i++) {
      const a = i ? ((i - 1) / 6) * Math.PI * 2 + Math.PI / 6 : 0;
      const d = i ? R * 0.6 : 0;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d * 0.5;
      const hh = (i ? 38 : 56) * up * (1 - crack);
      const w = i ? 8 : 10;
      ctx.fillStyle = E.main;
      ctx.strokeStyle = E.core;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px - w, py);
      ctx.lineTo(px - w * 0.6, py - hh * 0.75);
      ctx.lineTo(px, py - hh);
      ctx.lineTo(px + w * 0.6, py - hh * 0.75);
      ctx.lineTo(px + w, py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(px - 2, py - 3);
      ctx.lineTo(px - 1, py - hh * 0.8);
      ctx.stroke();
    }
  } else if (e.el === 'blitz') {
    const rise = easeOut(clamp01(T / 0.3));
    const big = T >= e.last - e.delay - 0.05 ? 1.4 : 1;
    const by = y - 6 - 26 * rise;
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, x, by, 20 * big, E.main, 0.9 * end);
    glow(ctx, x, by, 8 * big, '#ffffff', end);
    ctx.strokeStyle = E.hi;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      const a = age * 7 + i * 2.094;
      const px = x + Math.cos(a) * 13;
      const py = by + Math.sin(a) * 5;
      zigzag(ctx, x, by, px, py, Math.floor(age / 0.05) + i, 3);
      ctx.stroke();
    }
  } else if (e.el === 'erde') {
    const lastT = e.last - e.delay;
    const done = clamp01(T / Math.max(0.01, lastT));
    const crash = clamp01((T - lastT) / 0.15);
    if (crash >= 1) return;
    const rr = R * 0.5 * (1 - 0.45 * done) * (1 - crash);
    for (let i = 0; i < 3; i++) {
      const a = age * 2.2 + i * 2.094;
      const px = x + Math.cos(a) * rr;
      const py = y + Math.sin(a) * rr * 0.5 - 20 * (1 - crash);
      ctx.fillStyle = '#3e3532';
      ctx.strokeStyle = '#1a1614';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        const b = j * 1.047 + age * 3 + i;
        const q = 8 + (j % 2) * 2;
        if (j) ctx.lineTo(px + Math.cos(b) * q, py + Math.sin(b) * q * 0.8);
        else ctx.moveTo(px + Math.cos(b) * q, py + Math.sin(b) * q * 0.8);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = E.main;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawEffect(ctx, e) {
  const k = Math.min(1, (game.time - e.start) / e.dur);
  const { x, y } = effectOrigin(e);
  ctx.save();
  ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = e.color;
  ctx.fillStyle = e.color;
  // Fertigkeit mit Rang: der Schein in der Rangfarbe um alles, was sie zeichnet, liegt schon darunter
  // (rankHaloPass, einmal je Bild statt eines Schattens je Strich)
  switch (e.type) {
    case 'swoosh': {
      // Leuchtschweif: vorn breit und hell, nach hinten spitz auslaufend
      const head = e.a0 + (e.a1 - e.a0) * easeOut(Math.min(1, k * 2.2));
      const tail = e.a0 + (head - e.a0) * clamp01((k - 0.12) / 0.88);
      const ccw = e.a1 < e.a0;
      const fade = 1 - k * 0.75;
      ctx.globalCompositeOperation = 'lighter';
      const n = 12;
      for (let i = 0; i < n; i++) {
        const t0 = i / n;
        const t1 = (i + 1) / n;
        const w = e.width * Math.pow(t1, 0.8);
        ctx.globalAlpha = 0.75 * fade * (0.25 + 0.75 * t1);
        ctx.beginPath();
        ctx.arc(x, y, e.r, tail + (head - tail) * t0, tail + (head - tail) * t1, ccw);
        ctx.arc(x, y, Math.max(1, e.r - w), tail + (head - tail) * t1, tail + (head - tail) * t0, !ccw);
        ctx.closePath();
        ctx.fill();
      }
      // äußerer Schimmer und weißer Kern an der Schneide
      ctx.globalAlpha = 0.25 * fade;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x, y, e.r + 2, tail + (head - tail) * 0.5, head, ccw);
      ctx.stroke();
      ctx.globalAlpha = 0.95 * (1 - k);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, e.r, tail + (head - tail) * 0.45, head, ccw);
      ctx.stroke();
      break;
    }
    case 'blockflash': {
      // vergrößerter Schild mit hellem Rand, schnell ausblendend
      const sp = shieldSprite(e.tier || 0);
      const s = 1.2 + k * 0.6;
      ctx.globalAlpha = 1 - k;
      ctx.drawImage(sp.img, x + sp.bounds.x * s, y + sp.bounds.y * s, sp.bounds.w * s, sp.bounds.h * s);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (1 - k) * 0.8;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 14 + k * 16, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'bladespin': {
      // Die Waffe selbst wirbelt als leuchtende Riesenklinge um die Figur, mit Nachbildern
      const turn = e.a0 + e.turns * Math.PI * 2 * easeOut(k) * (e.dir || 1);
      // Rang-Schein in drei Teilen (rankHaloPass): Ring und Nachbilder addierend darunter, die Klinge deckend darunter,
      // der Schein entlang der Klinge danach darüber – wie früher der Schatten je Strich in dieser Reihenfolge
      const hp = RANK_HALO.drawing ? RANK_HALO.part : null;
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.35 * (1 - k);
      if (!hp || hp === 'add') {
        ctx.beginPath();
        ctx.ellipse(x, y, e.len, e.len * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let b = 0; b < (e.count || 1); b++) {
        const base = turn + (b * Math.PI * 2) / (e.count || 1);
        for (let j = 5; j >= 0; j--) {
          const a = base - j * 0.32 * (e.dir || 1);
          ctx.globalCompositeOperation = j ? 'lighter' : 'source-over';
          ctx.globalAlpha = (j ? 0.45 * (1 - j / 6) : 1) * Math.min(1, (1 - k) * 2.5);
          if (!hp || hp === (j ? 'add' : 'over')) drawPhantomBlade(ctx, e, x, y, a);
          if (!j && (!hp || hp === 'late')) {
            // heller Schein entlang der Klinge
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.5 * (1 - k);
            for (const f of [0.45, 0.75, 1]) glow(ctx, x + Math.cos(a) * e.len * f, y + Math.sin(a) * e.len * f * 0.55, 12, e.color, 0.6);
          }
        }
        // Funken an der Spitze
        if (Math.random() < 0.5) {
          const tip = { x: x + Math.cos(base) * e.len, y: y + Math.sin(base) * e.len * 0.5 };
          particles(tip.x, tip.y, { count: 1, color: [e.color, '#ffffff'], speed: [40, 120], life: [0.15, 0.3], size: [1.2, 2], shape: 'spark', drag: 5 });
        }
      }
      break;
    }
    case 'bladearc': {
      // Riesige Geisterklinge, die den Schlag einmal sichtbar mitführt
      const head = e.a0 + (e.a1 - e.a0) * easeOut(Math.min(1, k * 2.2));
      for (let j = 4; j >= 0; j--) {
        const a = head - (e.a1 - e.a0) * j * 0.07;
        ctx.globalCompositeOperation = j ? 'lighter' : 'source-over';
        ctx.globalAlpha = (j ? 0.35 * (1 - j / 5) : 0.95) * Math.min(1, (1 - k) * 2);
        drawPhantomBlade(ctx, e, x, y, a);
      }
      break;
    }
    case 'slash': {
      const len = (e.len || 30) * Math.min(1, k * 5);
      const w = (e.w || 6) * (1 - k * 0.6);
      ctx.globalCompositeOperation = 'lighter';
      lens(ctx, x, y, e.ang, len, w);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      lens(ctx, x, y, e.ang, len * 0.8, w * 0.35);
      ctx.fill();
      break;
    }
    case 'impact': {
      ctx.globalCompositeOperation = 'lighter';
      const r = (e.big ? 26 : 15) * easeOut(k);
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = (1 - k) * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = e.big ? 3 : 2;
      ctx.globalAlpha = 1 - k;
      const rays = e.big ? 10 : 7;
      // alle Strahlen in einem Pfad (sie berühren sich nicht – gleiches Bild, ein Zeichenbefehl statt zehn)
      ctx.beginPath();
      for (let i = 0; i < rays; i++) {
        const a = i / rays * Math.PI * 2 + e.start * 7;
        ctx.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5);
        ctx.lineTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4);
      }
      ctx.stroke();
      break;
    }
    case 'claw': {
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ff5a4a';
      for (let i = -1; i <= 1; i++) {
        const len = 22 * Math.min(1, k * 5);
        ctx.beginPath();
        ctx.moveTo(x - 10 + i * 6, y - 12);
        ctx.quadraticCurveTo(x + i * 6 + 4, y - 2, x - 6 + i * 6 + len * 0.5, y - 12 + len);
        ctx.stroke();
      }
      break;
    }
    // Zielkreis beim Zielen (Blizzard): gestrichelter Ring, der dem gewählten Punkt folgt
    case 'aim': {
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 6]);
      ctx.lineDashOffset = -game.time * 30;
      ctx.beginPath();
      ctx.ellipse(x, y, e.r, e.r / 1.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.15;
      ctx.fill();
      break;
    }
    // Warnkreis am Boden vor einem Boss-Stampfer: füllt sich, bis der Schlag kommt
    case 'warn': {
      const ry = e.r / 1.2;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -game.time * 40;
      ctx.beginPath();
      ctx.ellipse(x, y, e.r, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.18 + 0.1 * Math.sin(game.time * 20);
      ctx.fill();
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.ellipse(x, y, e.r * k, ry * k, 0, 0, Math.PI * 2);
      ctx.fill();
      // sicherer Bereich in der Mitte (Nova der Endbosse): grün
      if (e.inner) {
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = 'rgba(90,230,110,0.35)';
        ctx.strokeStyle = '#7aff8a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y, e.inner, e.inner / 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    case 'ring': {
      // seit 14.89 kein Kreis mehr (Regel: keine Bodenringe): eine weiche Lichtwelle mit Funkenstrichen, die nach
      // außen fliegen. Vorher legte jede Attacke mit Rang große orange und rote Ringe ins Bild (2D-Durchsicht 13.11.)
      const R = e.r * (e.grow ? 0.3 + 0.9 * k : 0.4 + 0.6 * k);
      if (e.spin == null) e.spin = Math.random() * 6.28;
      glow(ctx, x, y, R * 0.9, e.color, 0.3 * (1 - k));
      ctx.lineWidth = Math.max(1, (e.width || 4) * 0.4 * (1 - k) + 0.8);
      ctx.lineCap = 'round';
      const n = 10;
      // ein Pfad für alle Funkenstriche (berühren sich nicht)
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = e.spin + (i / n) * Math.PI * 2;
        const c = Math.cos(a);
        const sn = Math.sin(a) * 0.62;
        ctx.moveTo(x + c * R * 0.72, y + sn * R * 0.72);
        ctx.lineTo(x + c * R, y + sn * R);
      }
      ctx.stroke();
      ctx.lineCap = 'butt';
      break;
    }
    case 'runes': {
      // seit 14.89 nicht mehr gezeichnet (keine Runenkreise am Boden)
      break;
    }
    case 'runesOld': {
      ctx.lineWidth = 2;
      const r = e.r * (0.6 + 0.4 * easeOut(k));
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.7, r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + k * 2;
        const rx = Math.cos(a) * r * 0.85;
        const ry = Math.sin(a) * r * 0.38;
        ctx.beginPath();
        ctx.moveTo(x + rx - 3, y + ry);
        ctx.lineTo(x + rx, y + ry - 4);
        ctx.lineTo(x + rx + 3, y + ry);
        ctx.stroke();
      }
      break;
    }
    case 'pillar': {
      ctx.globalCompositeOperation = 'lighter';
      const h = 80 * easeOut(Math.min(1, k * 2));
      const w = 30 * (1 - k * 0.6);
      const g = ctx.createLinearGradient(0, y, 0, y - h);
      g.addColorStop(0, `rgba(${hexRgb(e.color)},0.55)`);
      g.addColorStop(1, `rgba(${hexRgb(e.color)},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, w / 2, w * 0.2, 0, 0, Math.PI);
      ctx.lineTo(x - w / 2, y - h);
      ctx.lineTo(x + w / 2, y - h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'beam': {
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 7 * (1 - k) + 1;
      const tx = e.follow2 ? e.follow2.x : e.x2;
      const ty = e.follow2 ? feetY(e.follow2) - 20 : e.y2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + tx) / 2 + Math.sin(game.time * 30) * 12, (y + ty) / 2 - 24, tx, ty);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 * (1 - k);
      ctx.stroke();
      break;
    }
    case 'chain': {
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      for (let i = 1; i < 6; i++) {
        const t = i / 6;
        ctx.lineTo(e.x + (e.x2 - e.x) * t + rand(-7, 7), e.y + (e.y2 - e.y) * t + rand(-7, 7));
      }
      ctx.lineTo(e.x2, e.y2);
      ctx.stroke();
      break;
    }
    case 'bolt':
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      e.points.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(e.points[3].x, e.points[3].y);
      e.branch.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.globalAlpha = (1 - k) * 0.45;
      ctx.lineWidth = 12;
      ctx.beginPath();
      e.points.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
      ctx.stroke();
      break;
    case 'burst':
      for (const part of e.parts) circle(ctx, x + part.x * k, y + part.y * k - 8, 2.5 * (1 - k) + 0.5);
      break;
    case 'afterimage': {
      ctx.globalAlpha = (1 - k) * 0.45;
      const b = e.sprite.bounds;
      ctx.translate(e.x, e.y);
      if (e.flip) ctx.scale(-1, 1);
      ctx.drawImage(e.sprite.img, b.x, b.y, b.w, b.h);
      if (e.tint) {
        // getönter Schein über dem Nachbild
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (1 - k) * 0.35;
        ctx.filter = 'none';
        ctx.drawImage(flashOf(e.sprite), b.x, b.y, b.w, b.h);
      }
      break;
    }
    case 'decal': {
      // Spuren am Boden, verblassen langsam. Risse, Ruß und Pfützen seit 16.73 aus bodenspuren.js (gleiche Bilder wie
      // in 3D; dort liegen sie als Flächen unter den Figuren und kommen hier gar nicht mehr an)
      ctx.globalAlpha = Math.pow(1 - k, 0.6) * 0.75;
      const r = e.r;
      if (e.kind === 'crack' || e.kind === 'scorch' || e.kind === 'splash') {
        spurDecal2d(ctx, e, k, x, y);
      } else if (e.kind === 'ring' || e.kind === 'rune' || !e.kind) {
        // seit 14.89: keine Ringe und Runenkreise mehr am Boden – nur ein schwacher Lichtfleck, der verblasst
        glow(ctx, x, y + 2, r * 0.8, e.color, 0.35 * (1 - k));
      } else {
        // Runenkreis, leuchtend
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 2.5;
        const rr = r * (0.7 + 0.3 * easeOut(Math.min(1, k * 4)));
        ctx.beginPath();
        ctx.ellipse(x, y, rr, rr * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x, y, rr * 0.72, rr * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5 + k * 1.5;
          const px = x + Math.cos(a) * rr * 0.72;
          const py = y + Math.sin(a) * rr * 0.3;
          if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      break;
    }
    case 'cage3': {
      // Seelenkäfig ohne 3D (seit 8.5): Rune, sechs weiße Rippenbögen zu einer Spitze, darin ein blasser Geist
      // mit zwei Augen, der bei jedem Schrei den Mund aufreißt (die Schreie selbst sind ring-Effekte)
      const t = game.time - e.start;
      const last = e.rise + (e.pulses - 1) * e.every;
      let scream = 0;
      if (t >= e.rise) {
        const st = t - e.rise - Math.min(e.pulses - 1, Math.floor((t - e.rise) / e.every)) * e.every;
        scream = st < 0.12 ? st / 0.12 : Math.max(0, 1 - (st - 0.12) / 0.2);
      }
      const end = clamp01((t - last) / Math.max(0.1, e.dur - last));
      const burst = clamp01((t - last) / 0.3);
      const H = 54 * easeOutBack(clamp01(t / e.rise));
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.6 * (1 - end);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, e.r * 0.35, e.r * 0.15, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      if (burst >= 1) break;
      const flex = 1 + 0.08 * scream;
      const rib = (a) => {
        const out = burst * 26;
        const bx = x + Math.cos(a) * (19 * flex + out);
        const by = y + Math.sin(a) * (8 * flex + out * 0.4) + burst * 6;
        const tx = x + Math.cos(a) * (3 + out * 1.4);
        const ty = y - H + burst * 10;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(x + Math.cos(a) * (24 * flex + out), y - H * 0.6 + Math.sin(a) * 4, tx, ty);
        ctx.strokeStyle = '#3a3428';
        ctx.lineWidth = 4.5;
        ctx.stroke();
        ctx.strokeStyle = '#f4eedc';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      };
      ctx.globalAlpha = 1 - burst;
      // hintere Rippen, Geist, vordere Rippen
      for (let i = 0; i < 6; i++) if (Math.sin((i / 6) * Math.PI * 2 + 0.26) < 0) rib((i / 6) * Math.PI * 2 + 0.26);
      if (t < last + 0.05) {
        const gy = y - H * 0.42 + Math.sin(t * 3) * 1.5;
        glow(ctx, x, gy, 20, e.color, 0.45 + 0.3 * scream);
        ctx.fillStyle = 'rgba(216,245,220,0.85)';
        ellipse(ctx, x, gy, 7, 11);
        ctx.fillStyle = e.eye || '#a7e37f';
        circle(ctx, x - 2.6, gy - 3.5, 1.5);
        circle(ctx, x + 2.6, gy - 3.5, 1.5);
        ctx.fillStyle = '#0b1a0e';
        ellipse(ctx, x, gy + 2.5, 1.7, 1.5 * (1 + scream));
      }
      for (let i = 0; i < 6; i++) if (Math.sin((i / 6) * Math.PI * 2 + 0.26) >= 0) rib((i / 6) * Math.PI * 2 + 0.26);
      ctx.strokeStyle = '#f4eedc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - H - 1 + burst * 10, 4, 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'reaper3': {
      // Seelenschnitter ohne 3D (seit 8.5): Schatten, dunkelviolette Kapuzengestalt hinter der Figur (doppelte
      // Figurhöhe), zwei grüne Augen, Sense; die Sichelspur ist ein vfxSweep aus reaperFx
      const t = game.time - e.start;
      const fade = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.3);
      ctx.globalAlpha = 0.4 * Math.min(1, t / 0.12) * fade;
      ctx.fillStyle = '#1a1224';
      ellipse(ctx, x, y - 26, 34, 12);
      if (t < 0.1) break;
      const decay = clamp01((t - 0.55) / 0.4);
      const H = 96 * easeOut(clamp01((t - 0.1) / 0.25));
      const by = y - 26 + decay * 8;
      ctx.globalAlpha = 0.92 * (1 - decay);
      ctx.fillStyle = '#2a1c3a';
      ctx.strokeStyle = '#0a0610';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 20, by);
      ctx.quadraticCurveTo(x - 16, by - H * 0.6, x - 7, by - H * 0.88);
      ctx.quadraticCurveTo(x, by - H * 1.04, x + 7, by - H * 0.88);
      ctx.quadraticCurveTo(x + 16, by - H * 0.6, x + 20, by);
      for (let i = 0; i < 4; i++) ctx.lineTo(x + 15 - i * 10, by + (i % 2 ? -4 : 3) + Math.sin(t * 8 + i) * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0a0610';
      ellipse(ctx, x, by - H * 0.8, 6, 8);
      ctx.fillStyle = '#e8e0c8';
      ellipse(ctx, x, by - H * 0.79, 4, 5.5);
      ctx.fillStyle = e.eye || '#a7e37f';
      circle(ctx, x - 1.8, by - H * 0.8, 1.3);
      circle(ctx, x + 1.8, by - H * 0.8, 1.3);
      // Sense: erhoben, dann im Schwung in Richtung des Sichelkopfs
      const a0 = e.ang + e.half;
      const a1 = e.ang - e.half;
      const head = t < 0.35 ? -Math.PI * 0.7 : a0 + (a1 - a0) * easeOut(clamp01((t - 0.35) / 0.15));
      const hx = x + 8;
      const hy = by - H * 0.45;
      const len = t < 0.35 ? H * 0.75 : 46;
      const ex = hx + Math.cos(head) * len;
      const ey = hy + Math.sin(head) * len * (t < 0.35 ? 1 : 0.5);
      ctx.strokeStyle = '#3a2c44';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(hx - Math.cos(head) * 12, hy - Math.sin(head) * 6);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = '#a7e37f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex - Math.cos(head + 1.2) * 12, ey - Math.sin(head + 1.2) * 12, 12, head + 1.2 - 0.2, head + 1.2 + 1.5);
      ctx.stroke();
      break;
    }
    case 'tornado': {
      // drei gedrehte Ringe übereinander, wie ein Wirbelsturm aus Klingen
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = e.color;
      for (let i = 0; i < 3; i++) {
        const rr = e.r * (1 - i * 0.22) * (0.6 + 0.4 * easeOut(Math.min(1, k * 3)));
        const yy = y - 6 - i * 16;
        const rot = game.time * 14 + i * 1.7;
        ctx.lineWidth = 5 - i;
        ctx.beginPath();
        ctx.ellipse(x, yy, rr, rr * 0.34, 0, rot, rot + Math.PI * 1.3);
        ctx.stroke();
      }
      break;
    }
    case 'halo': {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 3;
      const yy = y - 54 - Math.sin(k * Math.PI) * 6;
      ctx.beginPath();
      ctx.ellipse(x, yy, 14, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      glow(ctx, x, yy, 22, '#ffe9a0', 0.4 * (1 - k));
      break;
    }
    case 'corpse': {
      // seit 15.67 zeichnet die Szene die Leiche als Weltobjekt (tod2d.js)
      if (e.d2) break;
      const sp = monsterSprite(e.typeId, 0);
      const b = sp.bounds;
      ctx.globalAlpha = 1 - k;
      ctx.translate(e.x, e.y + k * 3);
      ctx.scale(e.flip ? -1 : 1, 1 - k * 0.35);
      ctx.drawImage(flashOf(sp), b.x, b.y, b.w, b.h);
      ctx.globalAlpha = (1 - k) * 0.6;
      ctx.drawImage(sp.img, b.x, b.y, b.w, b.h);
      break;
    }
    case 'lightbeam': {
      ctx.globalCompositeOperation = 'lighter';
      const grow = k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88;
      const w = 54 * grow;
      const top = y - 460;
      const gh = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      gh.addColorStop(0, 'rgba(255,233,160,0)');
      gh.addColorStop(0.35, 'rgba(255,233,160,0.55)');
      gh.addColorStop(0.5, 'rgba(255,255,255,0.95)');
      gh.addColorStop(0.65, 'rgba(255,233,160,0.55)');
      gh.addColorStop(1, 'rgba(255,233,160,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = gh;
      ctx.fillRect(x - w / 2, top, w, y - top);
      const gg = ctx.createRadialGradient(x, y, 0, x, y, 70 * grow + 10);
      gg.addColorStop(0, 'rgba(255,255,230,0.9)');
      gg.addColorStop(1, 'rgba(255,210,90,0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.ellipse(x, y, 70 * grow + 10, (70 * grow + 10) * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'grounditem': {
      const t = game.time - e.start;
      const land = Math.min(1, t / 0.35);
      const px = e.sx + (e.x - e.sx) * land;
      const py = e.sy + (e.y - e.sy) * land - Math.sin(land * Math.PI) * 26 - (land >= 1 ? Math.abs(Math.sin(t * 5)) * 2 : 0);
      ctx.globalAlpha = k > 0.9 ? (1 - k) / 0.1 : 1;
      // Lichtschein am Boden in der Farbe des Fundes
      glow(ctx, e.x, e.y + 3, 16, e.color, 0.45);
      if (e.img.complete && e.img.naturalWidth) ctx.drawImage(e.img, px - 11, py - 22, 22, 22);
      // seit 15.97: Name als fertiges Bild (labelBild, zeichnen.js; gleiche Schrift, Randbreite und Farben). Vorher setzte
      // jede liegende Beute in jedem Bild die Schrift neu (ctx.font) und malte Rand und Füllung – im Massenkampf mit viel
      // Beute bis 2 % der ganzen Rechenzeit allein für das Setzen der Schrift; dazu toLocaleString je Bild
      if (e._labN !== e.count || e._labName !== e.name) {
        e._labN = e.count;
        e._labName = e.name;
        const nm = typeof trName === 'function' ? trName(e.name) : e.name; // (in der gewählten Sprache, seit 16.74)
        e._lab = e.count > 1 ? `${nm} ×${e.count.toLocaleString('de-DE')}` : nm;
      }
      if (typeof labelBild === 'function') {
        // Bild am Effekt gemerkt (kein Schlüssel-Text je Bild, solange sich nichts ändert; wie heldText, zeichnen.js)
        const base = ctx.textBaseline;
        const join = ctx.lineJoin;
        const s = labelScale();
        let g = e._labImg;
        if (!g || g.t !== e._lab || g.col !== e.color || g.base !== base || g.join !== join || g.s !== s || g.gen !== LABEL_FONT.gen) {
          g = e._labImg = { t: e._lab, col: e.color, base, join, s, gen: LABEL_FONT.gen, lab: groundItemLabel(e._lab, e.color, base, join) };
        }
        const lab = g.lab;
        ctx.drawImage(lab.c, px + lab.x0, py - 26 + lab.y0, lab.w, lab.h);
      } else {
        ctx.font = '700 10px "Alegreya Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeText(e._lab, px, py - 26);
        ctx.fillStyle = e.color;
        ctx.fillText(e._lab, px, py - 26);
      }
      break;
    }
    case 'lootfly': {
      const p = game.player;
      const tx = p.x;
      const ty = feetY(p) - 24;
      const e2 = easeOut(k);
      const px = e.x + (tx - e.x) * e2;
      const py = e.y + (ty - e.y) * e2 - Math.sin(k * Math.PI) * e.arc;
      const size = 22 * (1 - k * 0.4);
      ctx.globalAlpha = k > 0.85 ? (1 - k) / 0.15 : 1;
      glow(ctx, px, py, size, '#fff2c0', 0.5);
      ctx.drawImage(e.img, px - size / 2, py - size / 2, size, size);
      if (k > 0.97 && !e.done) {
        e.done = true;
        particles(tx, ty, { count: 8, color: ['#fff2c0', '#ffffff'], speed: [40, 100], life: [0.2, 0.4], size: [1.5, 2.5] });
      }
      break;
    }
    case 'nova3':
      drawNova2d(ctx, e, x, y);
      break;
    case 'sigil3':
      drawSigil2d(ctx, e, x, y);
      break;
    case 'levelup':
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffd34d';
      for (let a = 0; a < 3; a++) {
        const kk = (k + a * 0.2) % 1;
        ctx.globalAlpha = 1 - kk;
        ctx.beginPath();
        ctx.ellipse(x, y + 8 - kk * 60, 24, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    default:
      if (EXTRA_EFFECTS[e.type]) EXTRA_EFFECTS[e.type](ctx, e, k, x, y);
  }
  ctx.restore();
}

// Name einer liegenden Beute als fertiges Bild (seit 15.97, siehe 'grounditem' oben): Schrift, Rand und Farben wie vorher
// direkt gemalt; Grundlinie und Linienecken der Zeichenfläche gehören zum Schlüssel (der Rand sieht damit gleich aus)
function groundItemLabel(text, color, base, join) {
  const font = '700 10px "Alegreya Sans", sans-serif';
  return labelBild(font + '|beute|' + color + '|' + base + '|' + join + '|' + text, (m) => {
    m.font = font;
    m.textBaseline = base;
    // spitze Ecken (miter) können um bis zu miterLimit × halbe Randbreite überstehen
    const b = labelBox(m, text, 10, join === 'miter' ? 16.5 : 3);
    return {
      x0: b.x0, y0: b.y0, x1: b.x1, y1: b.y1,
      paint: (g) => {
        g.font = font;
        g.textBaseline = base;
        g.lineJoin = join;
        g.lineWidth = 3;
        g.strokeStyle = 'rgba(0,0,0,0.85)';
        g.strokeText(text, 0, 0);
        g.fillStyle = color;
        g.fillText(text, 0, 0);
      }
    };
  });
}

// --- Schadenszahlen ------------------------------------------------------------------------

function drawTexts(ctx) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  // seit 15.97 ohne save/restore je Zahl (im Massenkampf 40–50 Zahlen je Bild): geändert werden nur Lage und
  // Deckkraft – die Lage setzt jede Zahl ganz neu, am Ende kommen beide zurück
  const T0 = ctx.getTransform ? ctx.getTransform() : null;
  if (T0) {
    const a0 = ctx.globalAlpha;
    for (const t of game.texts) drawText1(ctx, t, T0);
    ctx.setTransform(T0);
    ctx.globalAlpha = a0;
    ctx.textBaseline = 'alphabetic';
    textSpriteSweep();
    return;
  }
  for (const t of game.texts) {
    const age = game.time - t.start;
    const k = age / t.dur;
    const st = TEXT_STYLES[t.style] || TEXT_STYLES.info;
    // Aufploppen: kurz groß, dann normal
    const popTime = 0.12;
    const popFrom = st.glow ? 1.6 : 1.35;
    const scale = age < popTime ? popFrom - (popFrom - 1) * easeOut(age / popTime) : 1;
    // schräg nach rechts oben wegziehen, damit die Mitte (Figur und Gegner) frei bleibt
    const rise = easeOut(Math.min(1, k * 1.3));
    const y = t.y - 12 - rise * 34 - (V3.on ? 0 : t.l2 || 0);
    const x = st.center ? t.x : t.x + 24 + rise * 16;
    ctx.save();
    if (V3.on && !v3Anchor(ctx, t.x, t.y, t.h3 || 0)) {
      ctx.restore();
      continue;
    }
    // seit 15.57: schräge 2D-Sicht (pixel2d.js) – Zahl am projizierten Punkt, mit der Entfernung kleiner
    if (!V3.on && typeof TILT !== 'undefined' && TILT.on) tiltAnchor(ctx, t.x, t.y, 0, TILT.lab || 1);
    ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    ctx.translate(x, y);
    if (st.glow && age < 0.3) ctx.rotate(Math.sin(age * 60) * 0.06 * (1 - age / 0.3));
    ctx.scale(scale, scale);
    // seit 15.12: jede Zahl wird einmal als kleines Bild gemalt und danach nur noch kopiert (textSprite) – vorher
    // zwei bis drei Schriftzüge mit breitem Rand je Zahl und Bild, bei vielen Treffern der teuerste Teil der Anzeige
    const sp = textSprite(t, st);
    ctx.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
    ctx.restore();
  }
  ctx.textBaseline = 'alphabetic';
  textSpriteSweep();
}
// eine Zahl wie in der Schleife oben (gleiche Rechnung), Lage von Grund auf: 3D-Anker, schräge 2D-Sicht oder die Lage,
// mit der drawTexts gerufen wurde (T0)
function drawText1(ctx, t, T0) {
  const age = game.time - t.start;
  const k = age / t.dur;
  const st = TEXT_STYLES[t.style] || TEXT_STYLES.info;
  const popTime = 0.12;
  const popFrom = st.glow ? 1.6 : 1.35;
  const scale = age < popTime ? popFrom - (popFrom - 1) * easeOut(age / popTime) : 1;
  const rise = easeOut(Math.min(1, k * 1.3));
  const y = t.y - 12 - rise * 34 - (V3.on ? 0 : t.l2 || 0);
  const x = st.center ? t.x : t.x + 24 + rise * 16;
  if (V3.on) {
    if (!v3Anchor(ctx, t.x, t.y, t.h3 || 0)) return;
  } else if (typeof TILT !== 'undefined' && TILT.on) tiltAnchor(ctx, t.x, t.y, 0, TILT.lab || 1);
  else ctx.setTransform(T0);
  ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
  ctx.translate(x, y);
  if (st.glow && age < 0.3) ctx.rotate(Math.sin(age * 60) * 0.06 * (1 - age / 0.3));
  ctx.scale(scale, scale);
  const sp = textSprite(t, st);
  ctx.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
}
// Vorrat fertig gemalter Zahlen und Hinweise: Schlüssel Stil + Text; ungenutzte Bilder gehen nach 1,5 s zurück in den
// Vorrat an Zeichenflächen (keine neuen Flächen je Treffer)
const TEXT_SPR = { map: new Map(), pool: [], sweepAt: 0, q: 2 };
function textSprite(t, st) {
  const key = t.style + '|' + t.text;
  let sp = TEXT_SPR.map.get(key);
  if (sp) { sp.used = game.time; return sp; }
  const c = TEXT_SPR.pool.pop() || document.createElement('canvas');
  const g = c.getContext('2d');
  const font = `800 ${st.size}px "Alegreya Sans", sans-serif`;
  g.font = font;
  const pad = Math.ceil(st.size * (st.glow ? 0.34 : 0.2)) + 2;
  const w = Math.ceil(g.measureText(t.text).width) + pad * 2;
  const h = Math.ceil(st.size * 1.3) + pad * 2;
  const q = TEXT_SPR.q;
  c.width = Math.max(2, w * q);
  c.height = Math.max(2, h * q);
  g.setTransform(q, 0, 0, q, (w * q) / 2, (h * q) / 2);
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  if (st.glow) {
    g.strokeStyle = `rgba(${hexRgb(st.glow)},0.55)`;
    g.lineWidth = st.size * 0.42;
    g.strokeText(t.text, 0, 0);
  }
  g.strokeStyle = 'rgba(12,8,6,0.92)';
  g.lineWidth = st.size * 0.22;
  g.strokeText(t.text, 0, 0);
  if (st.glow) {
    const gr = g.createLinearGradient(0, -st.size / 2, 0, st.size / 2);
    gr.addColorStop(0, '#fff6c0');
    gr.addColorStop(0.5, st.color);
    gr.addColorStop(1, st.glow);
    g.fillStyle = gr;
  } else {
    g.fillStyle = st.color;
  }
  g.fillText(t.text, 0, 0);
  sp = { c, w, h, used: game.time };
  TEXT_SPR.map.set(key, sp);
  return sp;
}
function textSpriteSweep() {
  if (game.time - TEXT_SPR.sweepAt < 1 && game.time >= TEXT_SPR.sweepAt) return;
  TEXT_SPR.sweepAt = game.time;
  for (const [key, sp] of TEXT_SPR.map) {
    if (game.time - sp.used < 1.5 && game.time >= sp.used) continue;
    TEXT_SPR.map.delete(key);
    if (TEXT_SPR.pool.length < 48) TEXT_SPR.pool.push(sp.c);
  }
}

// --- Geschosse ----------------------------------------------------------------------------

const PROJECTILE_LIFT = 15; // Geschosse fliegen auf Brusthöhe

// Grundangriff des Magiers je Element: Feuer kleiner Komet mit zwei Glutpunkten, Frost Raute, Blitz Kern mit zwei
// zuckenden Zacken, Erde Bernsteinkiesel mit dunklem Rand
function drawMageShot2d(ctx, pr, ang) {
  const E = (typeof MAGE_EL !== 'undefined' && MAGE_EL[pr.el]) || null;
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, 0, 0, 10, pr.color, 0.7);
  ctx.globalCompositeOperation = 'source-over';
  ctx.rotate(ang);
  if (!E || pr.el === 'arkan') {
    ctx.fillStyle = '#ffffff';
    circle(ctx, 0, 0, 3);
  } else if (pr.el === 'feuer') {
    ctx.fillStyle = E.main;
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-2, -5, 4, 0);
    ctx.quadraticCurveTo(-2, 5, -11, 0);
    ctx.fill();
    ctx.fillStyle = E.core;
    circle(ctx, 1, 0, 3);
    ctx.fillStyle = E.hi;
    circle(ctx, -7, Math.sin(game.time * 22) * 2.5, 1.2);
    circle(ctx, -10, -Math.sin(game.time * 22) * 2.5, 1);
  } else if (pr.el === 'frost') {
    ctx.fillStyle = E.main;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(0, -4);
    ctx.lineTo(-5, 0);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pr.el === 'blitz' && typeof mageShotBlitz2 === 'function') {
    // seit 15.48: fliegender Blitzpfeil mit gezacktem Kanal (magier-neu.js)
    mageShotBlitz2(ctx, pr);
  } else if (pr.el === 'blitz') {
    ctx.strokeStyle = E.hi;
    ctx.lineWidth = 1.4;
    const seed = Math.floor(game.time / 0.05);
    zigzag(ctx, 0, 0, -12, -4, seed, 4);
    ctx.stroke();
    zigzag(ctx, 0, 0, -12, 4, seed + 3, 4);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    circle(ctx, 0, 0, 3);
  } else {
    ctx.fillStyle = E.main;
    ctx.strokeStyle = E.deep;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawProjectile(ctx, pr) {
  const y = pr.y - PROJECTILE_LIFT;
  const style = pr.style || 'orb';
  // Schädel der Schädelsalve stehen in 3D als eigener Körper in der Szene (drei-fx.js), ebenso Magier-Geschosse,
  // die in diesem Bild einen Körper bekommen haben (pr.body3)
  if ((style === 'skullfire' || pr.body3 === game.time) && V3.on) return;
  // Geschosse der Monster in 2D: Feuer, Gift, Kristall, Pfeil … statt einer Leuchtkugel (seit 16.91, mobs2d.js)
  if (pr.owner === 'monster' && !V3.on && typeof mob2dGeschoss === 'function' && mob2dGeschoss(ctx, pr)) return;
  ctx.save();
  // Leuchtspur (nicht beim Blitzpfeil des Blitzmagiers: der zieht seinen eigenen Blitzkanal hinter sich her)
  if (pr.trail && pr.trail.length > 1 && !(style === 'mage' && pr.el === 'blitz')) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = pr.color;
    for (let i = 1; i < pr.trail.length; i++) {
      const a = pr.trail[i - 1];
      const b = pr.trail[i];
      ctx.globalAlpha = (i / pr.trail.length) * 0.55;
      ctx.lineWidth = (i / pr.trail.length) * pr.radius * 1.4;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - PROJECTILE_LIFT);
      ctx.lineTo(b.x, b.y - PROJECTILE_LIFT);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  const ang = Math.atan2(pr.vy, pr.vx);
  ctx.translate(pr.x, y);
  switch (style) {
    case 'wind':
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = pr.color;
      ctx.beginPath();
      ctx.arc(-4, 0, 10, -1.3, 1.3);
      ctx.arc(-9, 0, 9, 1.2, -1.2, true);
      ctx.closePath();
      ctx.fill();
      break;
    case 'dart':
    case 'arrow':
      ctx.rotate(ang);
      // seit 13.67 kürzer (wirkte wie ein Speer): etwa so lang wie ein Arm der Figur
      ctx.strokeStyle = style === 'arrow' ? '#8a6a44' : '#5a7a3a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(3, 0);
      ctx.stroke();
      ctx.fillStyle = style === 'arrow' ? '#cfd3da' : pr.color;
      ctx.beginPath();
      ctx.moveTo(6.5, 0);
      ctx.lineTo(2.5, -2.4);
      ctx.lineTo(2.5, 2.4);
      ctx.closePath();
      ctx.fill();
      break;
    case 'fist':
      // Geisterfaust: leuchtende Faust mit Wirbel
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, 0, 18, pr.color, 0.7);
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(ang);
      ctx.fillStyle = '#e8fffb';
      ctx.strokeStyle = '#2a6a64';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(2, 0, 7, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(5, k * 2.6);
        ctx.lineTo(8.5, k * 2.6);
        ctx.stroke();
      }
      ctx.fillRect(-7, -3, 4, 6);
      break;
    case 'bone':
      // Knochenspeer
      ctx.rotate(ang);
      ctx.fillStyle = '#ece4cc';
      ctx.strokeStyle = '#5a5240';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(6, -3);
      ctx.lineTo(-14, -1.6);
      ctx.lineTo(-14, 1.6);
      ctx.lineTo(6, 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-15, -2, 2.4, 0, Math.PI * 2);
      ctx.arc(-15, 2, 2.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'skull': {
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, 0, 16, pr.color, 0.7);
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(ang);
      ctx.fillStyle = '#e8f6d8';
      ctx.beginPath();
      ctx.arc(1, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-4, -3, 4, 6);
      ctx.fillStyle = '#1a3a12';
      ctx.beginPath();
      ctx.arc(3, -2.2, 1.6, 0, Math.PI * 2);
      ctx.arc(3, 2.2, 1.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'skullfire': {
      // Schädelsalve (seit 8.5): brennender Schädel mit klapperndem Kiefer, Glut fliegt hinterher
      particles(pr.x - pr.vx * 10, y - pr.vy * 10, { count: 2, color: ['#a7e37f', '#e0ffd0', '#5aa83a'], speed: [10, 40], life: [0.2, 0.4], size: [1.5, 3], shape: 'ember', drag: 3 });
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, 0, 20, pr.color, 0.75);
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(ang);
      const jaw = Math.abs(Math.sin(game.time * 18 + (pr.seed || 0))) * 2.2;
      ctx.fillStyle = '#ece4cc';
      ctx.strokeStyle = '#3a3428';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(1 + jaw, -4, 7, 8);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#123012';
      ctx.beginPath();
      ctx.arc(3.5, -3, 2.3, 0, Math.PI * 2);
      ctx.arc(3.5, 3, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pr.rank >= 0 ? SKILL_RANKS[pr.rank].color : '#a7e37f';
      ctx.beginPath();
      ctx.arc(3.8, -3, 1.2, 0, Math.PI * 2);
      ctx.arc(3.8, 3, 1.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    // Magier (seit 8.6): Grundangriff je Element und die vier Element-Geschosse
    case 'mage':
      drawMageShot2d(ctx, pr, ang);
      break;
    case 'fireball': {
      // Komet mit Siegelring und Glutpunkten
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, 0, 16, '#e8362a', 0.8);
      ctx.fillStyle = '#a0102e';
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.quadraticCurveTo(-4, -8, 6, 0);
      ctx.quadraticCurveTo(-4, 8, -18, 0);
      ctx.fill();
      ctx.fillStyle = '#fff1c8';
      circle(ctx, 1, 0, 5);
      ctx.strokeStyle = '#ff8a4a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 3, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ff8a4a';
      for (let i = 0; i < 3; i++) circle(ctx, -9 - i * 5, Math.sin(game.time * 20 + i * 2) * 3, 1.4);
      break;
    }
    case 'frostlance':
      // lange Raute mit Glanzlinie, blaue Schleppe
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, -6, 0, 12, '#3a7bff', 0.6);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#9ff6ff';
      ctx.strokeStyle = '#1a3fb0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-2, -4);
      ctx.lineTo(-16, 0);
      ctx.lineTo(-2, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(10, -0.5);
      ctx.lineTo(-10, -0.5);
      ctx.stroke();
      break;
    case 'arc': {
      // Funke mit Zackenschweif
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, 0, 12, '#ffe94a', 0.8);
      const seed = Math.floor(game.time / 0.04);
      for (const [w, c] of [[4, '#8a5aff'], [1.5, '#ffffff']]) {
        ctx.strokeStyle = c;
        ctx.lineWidth = w;
        zigzag(ctx, 0, 0, -26, 0, seed, 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      circle(ctx, 0, 0, 3.5);
      break;
    }
    case 'stone':
      // Basaltbrocken mit Bernsteinkern
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, 0, 0, 13, '#f0a830', 0.6);
      ctx.globalCompositeOperation = 'source-over';
      ctx.rotate(game.time * 8);
      ctx.fillStyle = '#3e3532';
      ctx.strokeStyle = '#1a1614';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-7, -3);
      ctx.lineTo(-2, -7);
      ctx.lineTo(6, -5);
      ctx.lineTo(7, 3);
      ctx.lineTo(1, 7);
      ctx.lineTo(-6, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f0a830';
      circle(ctx, 0, 0, 2.6);
      break;
    case 'talisman':
      ctx.rotate(game.time * 14);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(240,210,122,0.5)';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#efe6cc';
      ctx.fillRect(-4, -6, 8, 12);
      ctx.strokeStyle = '#b33a2c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-2, -4); ctx.lineTo(2, -1); ctx.lineTo(-2, 2); ctx.lineTo(2, 4);
      ctx.stroke();
      break;
    default: {
      ctx.globalCompositeOperation = 'lighter';
      const r = pr.radius;
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.4);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.3, pr.color);
      g.addColorStop(1, `rgba(${hexRgb(pr.color)},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
