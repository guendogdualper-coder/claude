// Bodenspuren: Risse, Ruß, Pfützen und Lachen (seit 16.73)
//
// Was ein Schlag, ein Einschlag oder ein Zauber am Boden hinterlässt (Effekte decal, ultshock, ipool). Bis 16.72 malte
// auch in der 3D-Ansicht die flache 2D-Ebene diese Spuren, und die liegt über der ganzen Szene: Risse liefen quer über
// Beine und Rücken der Figuren und bestanden aus geraden Strichen. Jetzt liegen sie in 3D als Flächen auf dem Boden,
// Figuren, Gras und Häuser verdecken sie richtig. Ein Riss ist eine gemalte Spalte: gezackt, nach außen spitz, mit
// Seitenästen, verschobenen Platten, Splittern und hellen Bruchkanten in der Farbe des Bodens. Ruß ist ausgefranst und
// glimmt kurz nach, Wasser ist eine Pfütze mit Spritzern. Die 2D-Ansicht benutzt dieselben Bilder.
//
// Leistung: jedes Bild wird einmal gemalt (kurz nach dem Start, spurVorbereiten) und von allen Spuren geteilt; Spuren
// mit demselben Bild fasst fxm3Merge (drei-fx.js) zu einem Aufruf zusammen. Weil die 2D-Ebene die Spuren nicht mehr
// zeichnet, muss sie ihretwegen auch nicht mehr in jedem Bild neu gemalt werden (ov3Live, drei-kern.js).

const SPUR_RISSE = 3;                       // so viele verschiedene Rissbilder (dazu jede Drehung)
const SPUR_R = 0.96;                        // Rand der Bilder bleibt frei
const SPUR_IMG = {};                        // Bildname -> Leinwand
const SPUR_FORM = {};                       // Formen der Risse (Riss und seine Glut passen genau aufeinander)
const SPUR_2D = new Map();                  // eingefärbte Bilder für die 2D-Ansicht

// --- Formen (Einheitskreis) -----------------------------------------------------------------------------------

// Ein Riss als Fläche: läuft in ungleichen Zacken nach außen, wird schmaler und treibt Seitenäste.
// Gibt die Mittellinie zurück (für die Querrisse zwischen zwei Strahlen).
function spurAst(out, rnd, x, y, a, len, w, tiefe) {
  const n = Math.max(3, Math.round(len / 0.085));
  const li = [];
  const re = [];
  const mitte = [];
  let seite = rnd() < 0.5 ? 1 : -1;
  let dir = a;
  for (let i = 0; i <= n; i++) {
    const ende = i === n || x * x + y * y > SPUR_R * SPUR_R * 0.94;
    const b = ende ? 0 : w * Math.pow(1 - i / n, 0.75) * (0.55 + 0.9 * rnd());
    const nx = -Math.sin(dir) * b;
    const ny = Math.cos(dir) * b;
    li.push([x + nx, y + ny]);
    re.push([x - nx, y - ny]);
    mitte.push([x, y]);
    if (ende) break;
    if (tiefe > 0 && i > 1 && i < n - 1 && rnd() < 0.42) {
      spurAst(out, rnd, x, y, dir - seite * (0.5 + 0.6 * rnd()), len * (1 - i / n) * (0.4 + 0.35 * rnd()), Math.max(b * 0.75, w * 0.22), tiefe - 1);
    }
    // meist abwechselnd geknickt, ab und zu läuft er ein Stück weiter – Stein bricht nicht im Takt
    if (rnd() < 0.72) seite = -seite;
    dir = a + seite * (0.1 + 0.62 * rnd());
    const s = (len / n) * (0.6 + 0.8 * rnd());
    x += Math.cos(dir) * s;
    y += Math.sin(dir) * s;
  }
  out.push(li.concat(re.reverse()));
  return mitte;
}

// Riss zwischen zwei Punkten (Querriss), leicht nach außen gebogen
function spurQuer(out, rnd, p, q, w) {
  const n = 4;
  const li = [];
  const re = [];
  const mitte = [];
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const len = Math.hypot(dx, dy) || 1;
  const raus = Math.hypot(p[0] + q[0], p[1] + q[1]) / 2 || 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const v = i === 0 || i === n ? 0 : (rnd() - 0.5) * 0.2 * len;
    const bg = Math.sin(t * Math.PI) * len * 0.16;
    const x = p[0] + dx * t - (dy / len) * v + ((p[0] + q[0]) / 2 / raus) * bg;
    const y = p[1] + dy * t + (dx / len) * v + ((p[1] + q[1]) / 2 / raus) * bg;
    const b = w * (0.45 + 0.75 * rnd());
    li.push([x + (dy / len) * b, y - (dx / len) * b]);
    re.push([x - (dy / len) * b, y + (dx / len) * b]);
    mitte.push([x, y]);
  }
  out.push(li.concat(re.reverse()));
  return mitte;
}

// Form eines Einschlags: n Strahlen, dazwischen gebrochene Platten, in der Mitte ein Loch, drum herum Splitter
// (korn: Größe der Splitter – das große Bild wird viel weiter gestreckt)
function spurForm(id, seed, n, breit, korn = 1) {
  if (SPUR_FORM[id]) return SPUR_FORM[id];
  const rnd = mulberry32(seed);
  const F = { riss: [], platten: [], loch: [], splitter: [] };
  const dreh = rnd() * Math.PI * 2;
  const strahl = [];
  for (let i = 0; i < n; i++) {
    const a = dreh + ((i + (rnd() - 0.5) * 0.6) / n) * Math.PI * 2;
    // lange und kurze Strahlen im Wechsel, sonst sieht der Bruch aus wie ein Stern
    const len = i % 2 ? 0.5 + 0.28 * rnd() : 0.8 + 0.2 * rnd();
    strahl.push(spurAst(F.riss, rnd, Math.cos(a) * 0.035, Math.sin(a) * 0.035, a, len, breit * (0.75 + 0.6 * rnd()), 2));
  }
  for (let i = 0; i < n; i++) {
    if (rnd() < 0.22) continue;
    const A = strahl[i];
    const B = strahl[(i + 1) % n];
    const ia = Math.min(A.length - 2, 2 + Math.floor(rnd() * 2.6));
    const ib = Math.min(B.length - 2, 2 + Math.floor(rnd() * 2.6));
    const quer = spurQuer(F.riss, rnd, A[ia], B[ib], breit * 0.4);
    // Platte: zwischen den beiden Strahlen bis zum Querriss, mal angehoben (hell), mal abgesackt (dunkel)
    F.platten.push({ p: A.slice(0, ia + 1).concat(quer, B.slice(0, ib + 1).reverse()), t: rnd() });
  }
  const ln = 7 + Math.floor(rnd() * 3);
  for (let i = 0; i < ln; i++) {
    const a = (i / ln) * Math.PI * 2;
    const r = breit * (1.5 + 1.7 * rnd());
    F.loch.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i < n * 3; i++) {
    const a = rnd() * Math.PI * 2;
    const d = 0.1 + 0.62 * Math.pow(rnd(), 1.3);
    const s = (0.012 + 0.026 * rnd() * (1 - d * 0.6)) * korn;
    const ec = 3 + Math.floor(rnd() * 3);
    const p = [];
    for (let j = 0; j < ec; j++) {
      const b = (j / ec) * Math.PI * 2 + rnd() * 0.7;
      p.push([Math.cos(a) * d + Math.cos(b) * s * (0.7 + 0.6 * rnd()), Math.sin(a) * d + Math.sin(b) * s * (0.7 + 0.6 * rnd())]);
    }
    F.splitter.push({ p, t: rnd() });
  }
  return (SPUR_FORM[id] = F);
}

// --- Bilder ----------------------------------------------------------------------------------------------------
// Weiß im Bild bekommt die Farbe des Materials (Bruchkante, Asche, Wasserglanz), Dunkel bleibt dunkel (Spalte, Ruß).

function spurPfad(g, p, S, dx = 0, dy = 0) {
  const m = S / 2;
  g.beginPath();
  for (let i = 0; i < p.length; i++) {
    if (i) g.lineTo(m + p[i][0] * m + dx, m + p[i][1] * m + dy);
    else g.moveTo(m + p[i][0] * m + dx, m + p[i][1] * m + dy);
  }
  g.closePath();
}

function spurMalRiss(g, F, S) {
  const m = S / 2;
  // aufgewirbelter Staub: der Boden ist um den Einschlag herum dunkler
  const d = g.createRadialGradient(m, m, 0, m, m, m * 0.72);
  d.addColorStop(0, 'rgba(26,20,16,0.42)');
  d.addColorStop(0.45, 'rgba(26,20,16,0.16)');
  d.addColorStop(1, 'rgba(26,20,16,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, S, S);
  // gebrochene Platten: jede liegt ein wenig anders im Licht
  for (const q of F.platten) {
    spurPfad(g, q.p, S);
    g.fillStyle = q.t < 0.5 ? `rgba(20,15,12,${0.1 + 0.26 * q.t})` : `rgba(255,255,255,${0.05 + 0.2 * (q.t - 0.5)})`;
    g.fill();
  }
  // weicher Schatten der Spalten, darauf die hellen Bruchkanten, zuletzt die Spalten selbst
  g.save();
  g.shadowColor = 'rgba(14,10,8,0.7)';
  g.shadowBlur = S * 0.03;
  g.fillStyle = 'rgba(30,24,20,0.6)';
  for (const p of F.riss) { spurPfad(g, p, S); g.fill(); }
  g.restore();
  g.lineJoin = 'round';
  g.strokeStyle = 'rgba(255,255,255,0.5)';
  g.lineWidth = S * 0.0085;
  for (const p of F.riss) { spurPfad(g, p, S); g.stroke(); }
  spurPfad(g, F.loch, S);
  g.stroke();
  g.fillStyle = '#17110d';
  for (const p of F.riss) { spurPfad(g, p, S); g.fill(); }
  spurPfad(g, F.loch, S);
  g.fill();
  // lose Splitter mit kleinem Schatten
  for (const q of F.splitter) {
    spurPfad(g, q.p, S, S * 0.006, S * 0.008);
    g.fillStyle = 'rgba(16,12,10,0.6)';
    g.fill();
    spurPfad(g, q.p, S);
    const v = Math.round(150 + 90 * q.t);
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fill();
  }
}

// Glut in denselben Spalten (nur für den Titanenzorn und Fertigkeiten mit Rang)
function spurMalGlut(g, F, S) {
  g.save();
  g.shadowColor = '#ffffff';
  g.shadowBlur = S * 0.035;
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (const p of F.riss) { spurPfad(g, p, S); g.fill(); }
  spurPfad(g, F.loch, S);
  g.fill();
  g.restore();
}

// Ruß: weiche Flecken übereinander (kein runder Verlauf), in der Mitte am dunkelsten, nach außen kurze Rußfahnen,
// darin feine Trockenrisse und Aschekrümel
function spurMalRuss(g, S) {
  const rnd = mulberry32(4711);
  const m = S / 2;
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    const r0 = m * 0.1;
    const r1 = m * (i % 3 ? 0.5 + 0.22 * rnd() : 0.72 + 0.24 * rnd());
    const b = 0.09 + 0.1 * rnd();
    const v = g.createRadialGradient(m, m, r0, m, m, r1);
    v.addColorStop(0, `rgba(24,19,17,${0.2 + 0.14 * rnd()})`);
    v.addColorStop(0.55, `rgba(24,19,17,${0.12 + 0.1 * rnd()})`);
    v.addColorStop(1, 'rgba(24,19,17,0)');
    g.fillStyle = v;
    g.beginPath();
    g.moveTo(m, m);
    g.quadraticCurveTo(m + Math.cos(a - b) * r1 * 0.75, m + Math.sin(a - b) * r1 * 0.75, m + Math.cos(a) * r1, m + Math.sin(a) * r1);
    g.quadraticCurveTo(m + Math.cos(a + b) * r1 * 0.75, m + Math.sin(a + b) * r1 * 0.75, m, m);
    g.closePath();
    g.fill();
  }
  for (let i = 0; i < 80; i++) {
    const a = rnd() * Math.PI * 2;
    const d = m * 0.56 * rnd();
    const x = m + Math.cos(a) * d;
    const y = m + Math.sin(a) * d;
    const r = m * (0.1 + 0.17 * rnd());
    const al = 0.12 + 0.13 * rnd();
    const v = g.createRadialGradient(x, y, 0, x, y, r);
    v.addColorStop(0, `rgba(20,16,14,${al})`);
    v.addColorStop(0.6, `rgba(20,16,14,${al * 0.6})`);
    v.addColorStop(1, 'rgba(20,16,14,0)');
    g.fillStyle = v;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.fillStyle = 'rgba(6,4,3,0.7)';
  for (const p of spurGlutRisse()) { spurPfad(g, p, S); g.fill(); }
  for (let i = 0; i < 60; i++) {
    const a = rnd() * Math.PI * 2;
    const d = m * 0.72 * Math.sqrt(rnd());
    g.fillStyle = `rgba(255,255,255,${0.1 + 0.32 * rnd()})`;
    g.beginPath();
    g.ellipse(m + Math.cos(a) * d, m + Math.sin(a) * d, S * (0.003 + 0.006 * rnd()), S * (0.002 + 0.003 * rnd()), a, 0, Math.PI * 2);
    g.fill();
  }
}

// feine Risse im verkohlten Boden, verstreut (dieselben für den Ruß und für die Glut darin)
function spurGlutRisse() {
  if (SPUR_FORM.glut) return SPUR_FORM.glut;
  const rnd = mulberry32(3307);
  const out = [];
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + rnd() * 0.5;
    const d = 0.08 + 0.36 * rnd();
    spurAst(out, rnd, Math.cos(a) * d, Math.sin(a) * d, a + (rnd() - 0.5) * 2.6, 0.2 + 0.16 * rnd(), 0.013, 1);
  }
  return (SPUR_FORM.glut = out);
}

// Glut im Ruß (leuchtend, verlischt in der ersten Hälfte): glühende Risse und einzelne Funken
function spurMalGlutnester(g, S) {
  const rnd = mulberry32(815);
  const m = S / 2;
  g.save();
  g.shadowColor = '#ffffff';
  g.shadowBlur = S * 0.028;
  g.fillStyle = 'rgba(255,255,255,0.8)';
  for (const p of spurGlutRisse()) { spurPfad(g, p, S); g.fill(); }
  g.restore();
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2;
    const d = m * 0.62 * Math.sqrt(rnd());
    const x = m + Math.cos(a) * d;
    const y = m + Math.sin(a) * d;
    const r = S * (0.006 + 0.012 * rnd() * rnd());
    const v = g.createRadialGradient(x, y, 0, x, y, r * 2);
    v.addColorStop(0, 'rgba(255,255,255,0.95)');
    v.addColorStop(0.4, 'rgba(255,255,255,0.4)');
    v.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = v;
    g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
  }
}

// Pfütze: unregelmäßiger Umriss, heller Saum, ein paar Glanzlichter, Spritzer außen herum
function spurMalNass(g, S) {
  const rnd = mulberry32(1609);
  const m = S / 2;
  const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
  const rad = (a) => 0.7 + 0.07 * Math.sin(a * 2 + ph[0]) + 0.06 * Math.sin(a * 3 + ph[1]) + 0.045 * Math.sin(a * 7 + ph[2]);
  const umriss = (k) => {
    g.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r = m * rad(a) * k;
      if (i) g.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r);
      else g.moveTo(m + Math.cos(a) * r, m + Math.sin(a) * r);
    }
    g.closePath();
  };
  // nasser Boden rundherum, dann die Pfütze
  g.save();
  g.shadowColor = 'rgba(60,60,60,0.55)';
  g.shadowBlur = S * 0.06;
  g.fillStyle = 'rgba(96,96,96,0.5)';
  umriss(1);
  g.fill();
  g.restore();
  // der Himmel spiegelt sich: auf einer Seite heller; der Saum glänzt dort und verliert sich gegenüber
  const sp = g.createLinearGradient(m * 0.4, m * 0.4, m * 1.6, m * 1.6);
  sp.addColorStop(0, 'rgba(235,235,235,0.5)');
  sp.addColorStop(0.5, 'rgba(160,160,160,0.3)');
  sp.addColorStop(1, 'rgba(110,110,110,0.22)');
  g.fillStyle = sp;
  umriss(0.88);
  g.fill();
  const saum = g.createLinearGradient(m * 0.4, m * 0.4, m * 1.6, m * 1.6);
  saum.addColorStop(0, 'rgba(255,255,255,0.75)');
  saum.addColorStop(0.6, 'rgba(255,255,255,0.28)');
  saum.addColorStop(1, 'rgba(255,255,255,0.12)');
  g.lineJoin = 'round';
  g.strokeStyle = saum;
  g.lineWidth = S * 0.007;
  umriss(1);
  g.stroke();
  // Glanzlichter: kurze Bögen, nicht rundherum
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = rnd() * Math.PI * 2;
    const r = m * (0.22 + 0.36 * rnd());
    g.strokeStyle = `rgba(255,255,255,${0.35 + 0.35 * rnd()})`;
    g.lineWidth = S * (0.006 + 0.008 * rnd());
    g.beginPath();
    g.arc(m, m, r, a, a + 0.25 + 0.4 * rnd());
    g.stroke();
  }
  for (let i = 0; i < 22; i++) {
    const a = rnd() * Math.PI * 2;
    const d = m * (0.8 + 0.15 * rnd());
    const r = S * (0.006 + 0.014 * rnd());
    g.fillStyle = 'rgba(150,150,150,0.6)';
    g.beginPath();
    g.ellipse(m + Math.cos(a) * d, m + Math.sin(a) * d, r * 1.5, r, a, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.beginPath();
    g.arc(m + Math.cos(a) * d - r * 0.3, m + Math.sin(a) * d - r * 0.3, r * 0.35, 0, Math.PI * 2);
    g.fill();
  }
}

// Leinwand zu einem Bildnamen: spurriss0…2, spurrissG0…2 (Glut dazu), spurgross, spurgrossG, spurruss, spurglut, spurnass
function spurBild(kind) {
  if (SPUR_IMG[kind]) return SPUR_IMG[kind];
  const gross = kind.startsWith('spurgross');
  const S = gross ? 512 : 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  if (gross) {
    const F = spurForm('gross', 90125, 13, 0.0165, 0.45);
    if (kind === 'spurgrossG') spurMalGlut(g, F, S);
    else spurMalRiss(g, F, S);
  } else if (kind.startsWith('spurriss')) {
    const i = parseInt(kind.slice(-1), 10) || 0;
    const F = spurForm('riss' + i, [2112, 1984, 5150][i], 6 + i, 0.034);
    if (kind[8] === 'G') spurMalGlut(g, F, S);
    else spurMalRiss(g, F, S);
  } else if (kind === 'spurruss') spurMalRuss(g, S);
  else if (kind === 'spurglut') spurMalGlutnester(g, S);
  else spurMalNass(g, S);
  return (SPUR_IMG[kind] = c);
}

// fester Zufall je Spur (Bild und Drehung): gleiche Spur, gleiches Aussehen in jedem Bild
function spurZufall(e) {
  const v = Math.sin(e.start * 12.9898 + e.x * 0.0782 + e.y * 0.0377) * 43758.5453;
  return v - Math.floor(v);
}

// Farbe der Bruchkanten: der Boden an dieser Stelle, heller, mit einem Hauch der Farbe der Spur (Talisman: blau)
function spurKante(e) {
  tileSample(Math.floor(e.x / TILE), Math.floor(e.y / TILE), _x3tile);
  const S = e._spur;
  S.nass = _x3tile.h < 0;
  _x3col.setRGB(_x3tile.r || 0.4, _x3tile.g || 0.36, _x3tile.b || 0.3);
  _x3col.multiplyScalar(1.25);
  _spurC.set(e.color || '#2a1a10').multiplyScalar(2.6);
  _x3col.lerp(_spurC, 0.28);
  _x3col.r = Math.min(1, _x3col.r);
  _x3col.g = Math.min(1, _x3col.g);
  _x3col.b = Math.min(1, _x3col.b);
  S.kante = '#' + _x3col.getHexString();
}
const _spurC = new THREE.Color();

// --- 3D ----------------------------------------------------------------------------------------------------------

function spurTex(kind) {
  if (!FX3.tex[kind]) {
    const t = new THREE.CanvasTexture(spurBild(kind));
    // schräg gesehen (Kamera von vorn oben) blieben die feinen Spitzen sonst matschig
    t.anisotropy = 4;
    FX3.tex[kind] = t;
  }
  return kind;
}

// Farbe einer Pfütze: helles Wasser kräftiger blau (auf hellem Pflaster wäre es sonst grau), dunkler Schleim heller,
// weil das Bild selbst schon abgetönt ist
function spurWasser(c) {
  const hell = Math.max(c.r, c.g, c.b);
  if (hell > 0.8) c.setRGB(c.r * c.r * c.r, c.g * c.g, c.b);
  else c.multiplyScalar(Math.min(1.9, 0.9 / hell));
  return c;
}

// Höchstens so viele Spuren gleichzeitig; kommt eine neue dazu, verblasst die älteste
const SPUR_MAX = { niedrig: 6, mittel: 10 };
const SPUR_ARTEN = { crack: 1, scorch: 1, splash: 1 };
function spurNeu(e) {
  const z = spurZufall(e);
  e._spur = { bild: Math.floor(z * SPUR_RISSE) % SPUR_RISSE, rot: z * 37.7, weg: null, kante: '#c8bca4', nass: false };
  spurKante(e);
  const live = [];
  for (const q of game.effects) if (q !== e && q.type === 'decal' && q._spur && q._spur.weg == null) live.push(q);
  if (live.length >= (SPUR_MAX[opts.graphics] || 16)) live[0]._spur.weg = game.time;
  return e._spur;
}

// Wiesen und Plätze sind ganz leicht gewellt (±0,035, drei-kern.js): alles darunter verschwände stellenweise im Boden
const SPUR_Y = 0.041;
// Fläche am Boden (Radius in Einheiten, dy: Stufe über dem Boden); hell: leuchtend statt normal gemischt
function spurFlaeche(h, kind, e, r, dy, rot, color, op, hell) {
  if (op <= 0.004) return null;
  const o = fx3Take(h, hell ? 'plane' : 'planeN');
  fx3Ground(o, e.x, e.y, Math.max(0.001, r), SPUR_Y + dy, spurTex(kind), rot);
  fx3Color(o, color, op);
  return o;
}

FX3_TYPES.add('decal');
FX3_DRAW.decal = function (h, e, k) {
  if (!SPUR_ARTEN[e.kind]) {
    // ring, rune oder ohne Art: nur ein schwacher Lichtfleck (seit 14.89 keine Ringe und Runen am Boden)
    const o = fx3Take(h, 'plane');
    fx3Ground(o, e.x, e.y, e.r * 0.8 * U3, SPUR_Y + 0.004, 'disc', 0);
    fx3Color(o, e.color, 0.35 * (1 - k));
    return;
  }
  const S = e._spur || spurNeu(e);
  const t = game.time - e.start;
  // auf Wasser und Lava bricht und brennt nichts
  if (S.nass && e.kind !== 'splash') return;
  let a = Math.pow(1 - k, 0.6);
  if (S.weg != null) a *= clamp01(1 - (game.time - S.weg) / 0.5);
  if (a <= 0.01) return;
  const low = n3low();
  const nacht = 1 - 0.4 * (V3.nightK || 0);
  const r = e.r * U3;
  if (e.kind === 'crack') {
    // der Riss springt in einem Zehntel auf; ein Stück über den Radius hinaus, weil die Spitzen fein auslaufen
    const auf = r * 1.18 * (0.5 + 0.5 * easeOut(clamp01(t / 0.1)));
    _spurC.set(S.kante).multiplyScalar(nacht);
    spurFlaeche(h, 'spurriss' + S.bild, e, auf, 0.002, S.rot, _spurC, 0.96 * a, false);
    // Fertigkeit mit Rang: die Spalte glüht kurz in der Rangfarbe
    if (!low && e.rank >= 0 && e.rankColor) spurFlaeche(h, 'spurrissG' + S.bild, e, auf, 0.006, S.rot, e.rankColor, 0.75 * (1 - clamp01(t / 0.7)), true);
  } else if (e.kind === 'scorch') {
    _spurC.set(e.color || '#1a1210').multiplyScalar(2.2);
    _x3col.setRGB(0.6, 0.55, 0.5).multiplyScalar(nacht).lerp(_spurC, 0.3);
    spurFlaeche(h, 'spurruss', e, r * 1.15, 0.001, S.rot, _x3col, 0.9 * a, false);
    if (!low) spurFlaeche(h, 'spurglut', e, r * 1.15, 0.005, S.rot, '#ff8a30', 0.95 * smooth01(1 - k * 2), true);
  } else {
    spurWasser(_spurC.set(e.color || '#d8f0ff')).multiplyScalar(nacht);
    spurFlaeche(h, 'spurnass', e, r * 1.2 * (0.7 + 0.3 * easeOut(clamp01(t / 0.18))), 0, S.rot, _spurC, 0.85 * a, false);
  }
};

// Titanenzorn: der Boden bricht weit auf, in den Spalten glüht es und erkaltet
FX3_TYPES.add('ultshock');
FX3_DRAW.ultshock = function (h, e, k) {
  if (!e.ground) return; // Probelauf beim Start (v3WarmFx): das große Bild noch nicht malen
  const S = e._spur || spurNeu(e);
  const t = game.time - e.start;
  const r = (e.r || 210) * 1.12 * U3 * (0.3 + 0.7 * easeOut(clamp01(t / 0.3)));
  _spurC.set(S.kante).multiplyScalar(1 - 0.4 * (V3.nightK || 0));
  if (!S.nass) spurFlaeche(h, 'spurgross', e, r, 0.002, S.rot, _spurC, Math.pow(1 - k, 0.6), false);
  spurFlaeche(h, 'spurgrossG', e, r, 0.006, S.rot, e.color, 0.95 * Math.pow(1 - k, 1.3), true);
  const o = fx3Take(h, 'plane');
  fx3Ground(o, e.x, e.y, 60 * U3, SPUR_Y + 0.008, 'disc', 0);
  fx3Color(o, e.color, 0.45 * (1 - k));
};

// Lachen der Instanz-Bosse: wer darin steht, nimmt Schaden – Pfütze in der Farbe des Bosses mit dunklem Grund
FX3_TYPES.add('ipool');
FX3_DRAW.ipool = function (h, e) {
  const S = e._spur || spurNeu(e);
  const t = game.time - e.start;
  const a = Math.min(1, t / 0.3) * clamp01((e.dur - t) / 0.8);
  // Umriss der Pfütze reicht im Bild bis 0,7: so weit gestreckt, dass er auf der Schadensgrenze liegt (oval wie dort)
  const r = (e.r / 0.7) * U3 * (0.75 + 0.25 * easeOut(clamp01(t / 0.3)));
  const o = spurFlaeche(h, 'spurnass', e, r, 0, 0, spurWasser(_spurC.set(e.color)), 0.9 * a, false);
  if (o) o.scale.set(r, r / 1.2, 1);
  const g = spurFlaeche(h, 'spurnass', e, r * 0.62, 0.005, 2.1 + 0.12 * Math.sin(t * 1.4), e.color, 0.3 * a * (0.8 + 0.2 * Math.sin(t * 2.2)), true);
  if (g) g.scale.set(r * 0.62, (r * 0.62) / 1.2, 1);
};

// Bilder nach dem Start in kleinen Schritten malen und hochladen (v3WarmFx, drei-fx.js): der erste Riss im Kampf soll
// nicht haken. Die großen Bilder und die Glut für Ränge folgen erst, wenn sie gebraucht werden.
function spurVorbereiten() {
  const liste = ['spurriss0', 'spurriss1', 'spurriss2', 'spurruss', 'spurglut', 'spurnass'];
  const weiter = () => {
    const kind = liste.shift();
    if (!kind || !V3.on || !V3.gl) return;
    spurTex(kind);
    try { if (V3.gl.initTexture) V3.gl.initTexture(FX3.tex[kind]); } catch (err) { /* nur Vorbereitung */ }
    setTimeout(weiter, 160);
  };
  setTimeout(weiter, 400);
}

// --- 2D ----------------------------------------------------------------------------------------------------------

// Bild in Bodenfarbe (Weiß im Bild → color), einmal je Farbe
function spur2d(kind, color) {
  const key = kind + color;
  let c = SPUR_2D.get(key);
  if (!c) {
    const b = spurBild(kind);
    c = document.createElement('canvas');
    c.width = c.height = b.width;
    const g = c.getContext('2d');
    g.drawImage(b, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(b, 0, 0);
    if (SPUR_2D.size > 24) SPUR_2D.clear();
    SPUR_2D.set(key, c);
  }
  return c;
}

// wie spurWasser, ohne three.js
function spurWasser2d(hex) {
  const n = parseInt(hex.slice(1), 16);
  let c = [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const hell = Math.max(...c);
  c = hell > 0.8 ? [c[0] ** 3, c[1] ** 2, c[2]] : c.map((v) => v * Math.min(1.9, 0.9 / hell));
  return `rgb(${c.map((v) => Math.round(v * 255)).join(',')})`;
}

// flach gemalt: gedreht, dann in die Bodenebene gestaucht
function spur2dMalen(ctx, bild, x, y, r, rot, flach) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flach);
  ctx.rotate(rot);
  ctx.drawImage(bild, -r, -r, r * 2, r * 2);
  ctx.restore();
}

// decal in 2D (effekte.js): gleiche Bilder, gleiche Dauer wie in 3D
function spurDecal2d(ctx, e, k, x, y) {
  const z = spurZufall(e);
  const a = Math.pow(1 - k, 0.6);
  const t = game.time - e.start;
  if (e.kind === 'crack') {
    ctx.globalAlpha = 0.95 * a;
    const kante = mixColor('#cbbb98', lighter(e.color || '#2a1a10', 0.25), 0.3);
    spur2dMalen(ctx, spur2d('spurriss' + (Math.floor(z * SPUR_RISSE) % SPUR_RISSE), kante), x, y, e.r * 1.18 * (0.5 + 0.5 * easeOut(clamp01(t / 0.1))), z * 37.7, 0.5);
  } else if (e.kind === 'scorch') {
    ctx.globalAlpha = 0.9 * a;
    spur2dMalen(ctx, spur2d('spurruss', '#8c8074'), x, y, e.r * 1.15, z * 37.7, 0.5);
    if (k < 0.5) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.95 * smooth01(1 - k * 2);
      spur2dMalen(ctx, spur2d('spurglut', '#ff8a30'), x, y, e.r * 1.15, z * 37.7, 0.5);
    }
  } else {
    ctx.globalAlpha = 0.8 * a;
    spur2dMalen(ctx, spur2d('spurnass', spurWasser2d(e.color || '#d8f0ff')), x, y, e.r * 1.2 * (0.7 + 0.3 * easeOut(clamp01(t / 0.18))), z * 37.7, 0.5);
  }
}

// Titanenzorn (ultimativ.js)
function spurBeben2d(ctx, e, k, x, y) {
  const rot = spurZufall(e) * 37.7;
  const r = (e.r || 210) * 1.12 * (0.3 + 0.7 * easeOut(clamp01((game.time - e.start) / 0.3)));
  ctx.globalAlpha = Math.pow(1 - k, 0.6);
  spur2dMalen(ctx, spur2d('spurgross', '#cbbb98'), x, y, r, rot, 0.5);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.95 * Math.pow(1 - k, 1.3);
  spur2dMalen(ctx, spur2d('spurgrossG', e.color), x, y, r, rot, 0.5);
  glow(ctx, x, y, 60, e.color, 0.45 * (1 - k));
}

// Lachen der Instanz-Bosse (instanzen.js): Umriss der Pfütze auf der Schadensgrenze, wie in 3D
function spurLache2d(ctx, e, x, y) {
  const t = game.time - e.start;
  const a = Math.min(1, t / 0.3) * clamp01((e.dur - t) / 0.8);
  if (a <= 0) return;
  const r = (e.r / 0.7) * (0.75 + 0.25 * easeOut(clamp01(t / 0.3)));
  ctx.globalAlpha = 0.9 * a;
  spur2dMalen(ctx, spur2d('spurnass', spurWasser2d(e.color)), x, y, r, 0, 1 / 1.2);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.3 * a * (0.8 + 0.2 * Math.sin(t * 2.2));
  spur2dMalen(ctx, spur2d('spurnass', e.color), x, y, r * 0.62, 2.1 + 0.12 * Math.sin(t * 1.4), 1 / 1.2);
}
