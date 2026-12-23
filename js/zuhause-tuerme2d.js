'use strict';
// Zuhause Teil 10 (16.54, docs/zuhause.md): Mauern, Tore, Türme und Wasserspender in der 2D-Ansicht – so hoch und mit
// denselben Merkmalen wie in 3D (zuhause-tuerme.js): Palisade mit Seilen, Zinnenmauern, Pfeiler an Ecken und Enden,
// Türme mit Krone, Wache und Armbrust, schwebendem Kristall oder Feuerschale, wehende Fahnen.
// - Ursprung am Fuß, Kachelmitte bei (0, -8): Kachel x −16 … 16, y −24 … 8. Höhen gehen nach oben (y kleiner).
// - Mauerstücke enden genau an der Kachelgrenze und tragen dort keinen Umriss, damit ein Zug ohne Striche durchläuft;
//   oben und unten malen sie ihren dunklen Rand selbst (Schlüssel „wall:v…“: der Bildbäcker umrandet nur links und rechts).
// - Türme haben vier Bilder (Fahne, Flammen, Funkeln), einmal gebacken und dann aus dem Speicher.

const ZT2_RAND = '#1d1512';
const ZT2_PX = 1.35;
const zt2F = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
function zt2P(ctx, pts, c, rand) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = c;
  ctx.fill();
  if (rand) { ctx.strokeStyle = rand === true ? ZT2_RAND : rand; ctx.lineWidth = 1.2; ctx.stroke(); }
}
function zt2L(ctx, pts, c, w = ZT2_PX) {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
}
function zt2O(ctx, x, y, rx, ry, c, rand) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = c;
  ctx.fill();
  if (rand) { ctx.strokeStyle = rand === true ? ZT2_RAND : rand; ctx.lineWidth = 1.2; ctx.stroke(); }
}
// Kasten mit Rand: Vorderseite ab y nach unten h hoch, Oberseite d tief darüber
function zt2Kasten(ctx, x, y, w, h, d, S, o = {}) {
  zt2F(ctx, x, y - d, w, d, o.oben || S.h);
  zt2F(ctx, x, y, w, h, o.vorn || S.s);
  zt2F(ctx, x + w - Math.min(2, w * 0.22), y, Math.min(2, w * 0.22), h, darker(o.vorn || S.s, 0.2));
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y - d, w, h + d);
}
// Mauerwerk: Lagen mit versetzten Fugen, einzelne Steine heller oder dunkler. Das Muster wiederholt sich alle 32
// Einheiten (eine Kachel), so passen Nachbarn aneinander.
function zt2Werk(ctx, x, y, w, h, S, bw = 32 / 3, bh = 6, seed = 0) {
  zt2F(ctx, x, y, w, h, S.s);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const fuge = darker(S.s, 0.3);
  const hell = lighter(S.s, 0.13);
  const tief = darker(S.s, 0.13);
  let r = 0;
  for (let yy = y + h; yy > y; yy -= bh, r++) {
    const off = (r % 2) * (bw / 2);
    for (let i = Math.floor((x - off) / bw); off + i * bw < x + w; i++) {
      const xx = off + i * bw;
      const k = zuHash((((Math.round(xx * 3) % 96) + 96) % 96) + seed * 17, r + seed);
      if (k > 0.74) zt2F(ctx, xx, yy - bh, bw, bh, hell);
      else if (k < 0.28) zt2F(ctx, xx, yy - bh, bw, bh, tief);
      zt2F(ctx, xx - 0.6, yy - bh, 1.2, bh, fuge);
    }
    zt2F(ctx, x, yy - bh - 0.6, w, 1.2, fuge);
  }
  ctx.restore();
}
// rundes oder kantiges Licht über einer Fläche (links hell, rechts dunkel)
function zt2Licht(ctx, x, y, w, h, rund) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  if (rund) {
    g.addColorStop(0, 'rgba(20,12,30,0.22)');
    g.addColorStop(0.22, 'rgba(255,250,232,0.2)');
    g.addColorStop(0.5, 'rgba(255,250,232,0)');
    g.addColorStop(1, 'rgba(20,12,30,0.42)');
  } else {
    g.addColorStop(0, 'rgba(255,250,232,0.14)');
    g.addColorStop(0.6, 'rgba(255,250,232,0)');
    g.addColorStop(1, 'rgba(20,12,30,0.28)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// --- Mauern ------------------------------------------------------------------------------------------------------------
// Höhe (Vorderseite) und Tiefe (Oberseite) je Stufe in Pixeln
const ZT2_H = [0, 32, 30, 33, 36, 38, 38, 40, 42];
const ZT2_T = [0, 8, 13, 14, 15, 15, 14, 14, 15];
const zt2Zinnen = [-32 / 3, 0, 32 / 3];
// Aufsatz auf der Mauerkante: Zinne, Metallspitze oder Kristall; (x, y) Fuß
function zt2Zinne(ctx, x, y, st, S, hinten) {
  if (st === 2) return;
  if (st <= 5) {
    const w = 6.6;
    const h = 7;
    zt2F(ctx, x - w / 2, y - h, w, h, hinten ? darker(S.s, 0.12) : S.s);
    zt2F(ctx, x - w / 2, y - h - 2.6, w, 3.6, st === 5 ? (hinten ? '#d3a637' : ZT_GOLD) : S.h);
    zt2F(ctx, x + w / 2 - 1.4, y - h + 1, 1.4, h - 1, darker(S.s, 0.24));
    zt2L(ctx, [[x - w / 2, y], [x - w / 2, y - h - 2.6], [x + w / 2, y - h - 2.6], [x + w / 2, y]], ZT2_RAND, 1.2);
    if (st === 4 && !hinten) zt2P(ctx, [[x - 1.7, y - h - 2.4], [x, y - h - 9], [x + 1.7, y - h - 2.4]], '#2b2f36', true);
    return;
  }
  if (st <= 7) {
    const c = st === 6 ? '#2b2f36' : '#e9f0f7';
    zt2F(ctx, x - 3.4, y - 3, 6.8, 3, S.d);
    zt2P(ctx, [[x - 2.6, y - 3], [x, y - 13], [x + 2.6, y - 3]], c, true);
    zt2P(ctx, [[x - 2, y - 3.6], [x, y - 11], [x - 0.2, y - 3.6]], lighter(c, st === 6 ? 0.3 : 0.6));
    return;
  }
  zt2Kristall(ctx, x, y, 2.6, 12, '#7a4fd0', '#d2b2ff');
}
function zt2Kristall(ctx, x, y, w, h, c, hi) {
  zt2P(ctx, [[x - w, y], [x - w, y - h * 0.6], [x, y - h], [x + w, y - h * 0.6], [x + w, y]], c, true);
  zt2P(ctx, [[x - w * 0.62, y - 0.6], [x - w * 0.62, y - h * 0.58], [x, y - h * 0.9], [x - 0.1, y - 0.6]], hi);
}
// waagerechter Zug von x0 bis x1 (Vorderseite, Wehrgang, zwei Reihen Aufsätze); p: Strebepfeiler in der Mitte
function zt2Quer(ctx, x0, x1, st, p) {
  const S = ztStufe(st);
  const H = ZT2_H[st];
  const T = ZT2_T[st];
  const yv = -8 + T / 2;
  const yh = -8 - T / 2;
  const w = x1 - x0;
  const auf = zt2Zinnen.filter((x) => x > x0 - 1 && x < x1 + 1);
  if (st >= 3) for (const x of auf) zt2Zinne(ctx, x, yh - H + 3, st, S, true);
  // Wehrgang
  zt2F(ctx, x0, yh - H, w, T, st === 2 ? S.h : lighter(S.s, 0.12));
  zt2F(ctx, x0, yh - H, w, 1.2, ZT2_RAND);
  if (st === 2) {
    // Deckplatten
    for (const x of [-8, 8]) if (x > x0 && x < x1) zt2F(ctx, x - 0.6, yh - H, 1.2, T, S.d);
    zt2F(ctx, x0, yh - H + 2, w, 2, lighter(S.h, 0.25));
  } else zt2F(ctx, x0, yh - H + T * 0.45, w, 1, darker(S.s, 0.14));
  // Vorderseite
  const platte = st === 6 || st === 7;
  zt2Werk(ctx, x0, yv - H, w, H, S, platte ? 16 : 32 / 3, platte ? H / 2.5 : st === 2 ? 7.4 : 6, st);
  zt2F(ctx, x0, yv - H, w, 2.4, S.h);
  zt2F(ctx, x0, yv - 5, w, 5, S.d);
  zt2F(ctx, x0, yv - 5, w, 1.2, darker(S.d, 0.3));
  if (st >= 3 && st <= 5) {
    zt2F(ctx, x0, yv - H * 0.62, w, 2.4, S.h);
    zt2F(ctx, x0, yv - H * 0.62 + 2.4, w, 1.2, darker(S.s, 0.3));
  }
  if (st === 4) for (const x of [-12, -4, 4, 12]) if (x > x0 && x < x1) zt2O(ctx, x, yv - H * 0.3, 1.3, 1.3, '#23262c');
  if (st === 5) {
    // Nischen mit Spitzbogen, darüber die Goldleiste
    zt2F(ctx, x0, yv - H + 2.4, w, 1.6, ZT_GOLD);
    for (const x of [-8, 8]) if (x - 4 > x0 && x + 4 < x1 && !p) {
      zt2P(ctx, [[x - 3.4, yv - 7], [x - 3.4, yv - 16], [x, yv - 20.5], [x + 3.4, yv - 16], [x + 3.4, yv - 7]], darker(S.s, 0.26));
      zt2L(ctx, [[x - 3.4, yv - 7], [x - 3.4, yv - 16], [x, yv - 20.5], [x + 3.4, yv - 16], [x + 3.4, yv - 7]], S.h, 1.2);
    }
  }
  if (platte) {
    for (const x of [-14, -2, 2, 14]) for (const q of [0.24, 0.62, 0.9]) if (x > x0 && x < x1) zt2O(ctx, x, yv - H * q, 1, 1, st === 6 ? '#a9b1bb' : '#ffffff');
    if (st === 7) for (const x of [-9, 7]) if (x > x0 && x + 5 < x1) zt2P(ctx, [[x, yv - 7], [x + 6, yv - H + 4], [x + 9, yv - H + 4], [x + 3, yv - 7]], 'rgba(255,255,255,0.22)');
  }
  if (st === 8) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0, yv - H, w, H);
    ctx.clip();
    zt2L(ctx, [[-19, yv - H * 0.41], [-16, yv - H * 0.42], [-6.4, yv - H * 0.55], [3.2, yv - H * 0.36], [16, yv - H * 0.42], [19, yv - H * 0.45]], '#a274ff', 1.8);
    zt2L(ctx, [[-6.4, yv - H * 0.55], [-2.6, yv - H * 0.8]], '#d2b2ff', 1.3);
    ctx.restore();
  }
  zt2F(ctx, x0, yv - 1.2, w, 1.3, ZT2_RAND);
  if (p) {
    // Strebepfeiler; Zitadelle mit Wappentuch
    zt2Kasten(ctx, -4.6, yv - H + 5, 9.2, H - 4, 2.4, S);
    if (st === 5) {
      zt2P(ctx, [[-3.6, yv - H + 7], [3.6, yv - H + 7], [3.6, yv - 11], [0, yv - 8], [-3.6, yv - 11]], ZT_BLAU, '#c99a2e');
      zt2F(ctx, -1.4, yv - H * 0.55, 2.8, 4, ZT_GOLD);
    } else if (st === 8) zt2Kristall(ctx, 0, yv - H + 5, 2.4, 9, '#7a4fd0', '#d2b2ff');
  }
  if (st >= 3) for (const x of auf) zt2Zinne(ctx, x, yv - H + 1, st, S, false);
}
// senkrechter Zug von y0 bis y1 (am Boden): man sieht den Wehrgang von oben, links und rechts die Aufsätze
function zt2Laengs(ctx, y0, y1, st) {
  const S = ztStufe(st);
  const H = ZT2_H[st];
  const w = 16;
  const x0 = -w / 2;
  zt2F(ctx, x0, y0 - H, w, y1 - y0, st === 2 ? S.h : lighter(S.s, 0.12));
  zt2F(ctx, x0, y0 - H, 2, y1 - y0, lighter(S.h, 0.2));
  zt2F(ctx, x0 + w - 3, y0 - H, 3, y1 - y0, darker(S.s, 0.18));
  for (const q of [-32 / 3, 0, 32 / 3]) {
    const y = -8 + q;
    if (y < y0 - 0.5 || y > y1 + 0.5) continue;
    if (st === 2) zt2F(ctx, x0, y - H + 4, w, 1.2, S.d);
    else {
      zt2F(ctx, x0 + 5, y - H, w - 10, 1, darker(S.s, 0.12));
      for (const s of [-1, 1]) {
        const x = s * (w / 2 - 2.6);
        if (st <= 5) {
          const c = s > 0 ? darker(S.s, 0.12) : S.s;
          zt2F(ctx, x - 2.6, y - H - 4.6, 5.2, 5, st === 5 ? ZT_GOLD : S.h);
          zt2F(ctx, x - 2.6, y - H + 0.2, 5.2, 4.4, c);
          zt2L(ctx, [[x - 2.6, y - H + 4.6], [x + 2.6, y - H + 4.6]], darker(S.s, 0.4), 1.2);
          if (st === 4) zt2P(ctx, [[x - 1.4, y - H - 2], [x, y - H - 8], [x + 1.4, y - H - 2]], '#2b2f36');
        } else if (st <= 7) zt2P(ctx, [[x - 2, y - H + 2], [x, y - H - 7], [x + 2, y - H + 2]], st === 6 ? '#2b2f36' : '#e9f0f7', st === 7 ? '#5c6878' : true);
        else zt2Kristall(ctx, x, y - H + 2, 2, 9, '#7a4fd0', '#d2b2ff');
      }
    }
  }
}
// Pfeiler an Ecken, Enden und Abzweigen
function zt2Pfeiler(ctx, st) {
  const S = ztStufe(st);
  const H = ZT2_H[st] + 9;
  const B = 11;
  const yv = -8 + 9;
  const platte = st === 6 || st === 7;
  zt2F(ctx, -B, yv - H - 16, B * 2, 16, lighter(S.s, 0.12));
  zt2Werk(ctx, -B, yv - H, B * 2, H, S, platte ? 22 : 8, platte ? 11 : 6, st + 1);
  zt2Licht(ctx, -B, yv - H, B * 2, H);
  zt2F(ctx, -B - 1, yv - H, B * 2 + 2, 3, S.h);
  zt2F(ctx, -B - 1, yv - 6, B * 2 + 2, 6, S.d);
  if (st >= 4) zt2F(ctx, -B, yv - H * 0.6, B * 2, 3, st === 5 ? ZT_GOLD : st === 8 ? '#a274ff' : st === 7 ? '#eef4fa' : '#23262c');
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-B, yv - H - 16, B * 2, H + 16);
  const o = yv - H;
  if (st === 2) {
    zt2P(ctx, [[-B, o - 3], [0, o - 21], [B, o - 3]], S.s, true);
    zt2P(ctx, [[-B + 1, o - 3.6], [0, o - 20], [0, o - 3.6]], S.h);
    zt2O(ctx, 0, o - 22, 3, 3, S.h, true);
  } else if (st <= 4) {
    for (const [x, y] of [[-7.6, o - 11], [7.6, o - 11], [-7.6, o + 1], [7.6, o + 1]]) zt2Zinne(ctx, x, y, st, S, y < o - 5);
  } else if (st === 5) {
    zt2P(ctx, [[-B + 0.5, o - 2], [0, o - 25], [B - 0.5, o - 2]], darker(ZT_BLAU, 0.12), true);
    zt2P(ctx, [[-B + 1.6, o - 2.6], [0, o - 23], [1, o - 2.6]], lighter(ZT_BLAU, 0.14));
    zt2O(ctx, 0, o - 26, 2.4, 2.4, ZT_GOLD, true);
  } else if (st <= 7) {
    const c = st === 6 ? '#2b2f36' : '#dfe8f1';
    for (const x of [-8, 8]) zt2P(ctx, [[x - 2.4, o - 8], [x, o - 17], [x + 2.4, o - 8]], c, true);
    zt2P(ctx, [[-6, o - 5], [0, o - 27], [6, o - 5]], c, true);
    zt2P(ctx, [[-4.8, o - 5.6], [0, o - 24], [0, o - 5.6]], lighter(c, st === 6 ? 0.25 : 0.6));
    for (const x of [-8, 8]) zt2P(ctx, [[x - 2.4, o + 2], [x, o - 8], [x + 2.4, o + 2]], c, true);
  } else {
    for (const s of [-1, 1]) zt2P(ctx, [[s * 9, o], [s * 10, o - 11], [s * 5.4, o - 17], [s * 5, o - 1]], S.d, true);
    zt2Kristall(ctx, 0, o - 1, 5, 25, '#7a4fd0', '#d2b2ff');
  }
}
// Palisade: angespitzte Pfähle, Querbalken mit Seilen, Erdwall am Fuß
function zt2Pfahl(ctx, x, y, H, k) {
  const c = ['#8f6a45', '#9b7650', '#82603e'][k % 3];
  zt2F(ctx, x - 4, y - H, 8, H, c);
  zt2F(ctx, x - 4, y - H, 2.4, H, lighter(c, 0.2));
  zt2F(ctx, x + 1.8, y - H, 2.2, H, darker(c, 0.24));
  zt2P(ctx, [[x - 4, y - H + 0.4], [x - 0.6, y - H - 7], [x + 4, y - H + 0.4]], '#d9b27c', true);
  zt2P(ctx, [[x, y - H + 0.4], [x - 0.6, y - H - 7], [x + 4, y - H + 0.4]], '#b98f5c');
  zt2L(ctx, [[x - 4, y - H], [x - 4, y]], ZT2_RAND, 1);
  zt2L(ctx, [[x + 4, y - H], [x + 4, y]], ZT2_RAND, 1);
}
function zt2Palisade(ctx, m, dmg) {
  const L = [];
  const H = ZT2_H[1];
  if (m & 8) L.push([0, -21, 0], [0, -14, 1]);
  if (m & 4) L.push([-12, -7, 0], [-4, -7, 1]);
  if (m & 1) L.push([4, -7, 2], [12, -7, 0]);
  if (!(m & 5) || (m & 10 && m & 5)) L.push([0, -7, 2]);
  if (m & 2) L.push([0, 0, 0], [0, 7, 1]);
  if (!m) L.push([-6, -5, 0], [6, -5, 1], [0, -2, 2]);
  L.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of L) {
    // Eckpfosten höher
    const eck = x === 0 && y === -7;
    if (dmg && (x === 4 || y === 0)) { zt2F(ctx, x - 4, y - 13, 8, 13, '#82603e'); zt2P(ctx, [[x - 4, y - 12], [x - 1.5, y - 19], [x + 0.5, y - 13], [x + 4, y - 16], [x + 4, y - 11]], '#d9b27c', true); continue; }
    zt2Pfahl(ctx, x, y, H + (eck ? 6 : (k * 1.7) % 3), k);
    if (y === -7 && !eck) for (const q of [0.34, 0.76]) zt2F(ctx, x - 4.4, y - H * q - 2, 8.8, 4, '#5a3d26');
    else if (eck) for (const q of [0.34, 0.76]) zt2F(ctx, -4.6, y - H * q - 2, 9.2, 4.4, '#d8c49a');
  }
  if (m & 5) {
    for (const x of [-8, 8]) if (m & (x > 0 ? 1 : 4)) for (const q of [0.34, 0.76]) zt2F(ctx, x - 1.6, -7 - H * q - 2.6, 3.2, 5.2, '#d8c49a');
    // Erdwall
    const x0 = m & 4 ? -19 : -5;
    const x1 = m & 1 ? 19 : 5;
    zt2F(ctx, x0, -9.5, x1 - x0, 4, '#7a5a3a');
    zt2F(ctx, x0, -9.5, x1 - x0, 1.3, '#96724a');
    zt2F(ctx, x0, -5.6, x1 - x0, 1.2, ZT2_RAND);
  }
  if (dmg) for (const [x, y, r] of [[10, -1, 0.2], [-9, 0, -0.3], [2, 3, 0.05]]) zt2Splitter(ctx, x, y, r);
}
function zt2Splitter(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(r);
  zt2F(ctx, -6, -1.6, 12, 3.2, '#8f6a45');
  zt2F(ctx, -6, -1.6, 12, 1.1, '#c9a271');
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1;
  ctx.strokeRect(-6, -1.6, 12, 3.2);
  ctx.restore();
}
// Bresche: ein Stück der Mauer fehlt oben, darunter Risse und Brocken am Fuß
function zt2Bresche(ctx, S, x, y, b, h) {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  zt2P(ctx, [[x - b, y - h - 30], [x - b, y - h], [x - b * 0.55, y - h * 0.72], [x - b * 0.4, y - h * 0.3], [x, y - h * 0.18], [x + b * 0.3, y - h * 0.5], [x + b * 0.7, y - h * 0.62], [x + b, y - h], [x + b, y - h - 30]], '#000');
  ctx.restore();
  zt2L(ctx, [[x - b, y - h], [x - b * 0.55, y - h * 0.72], [x - b * 0.4, y - h * 0.3], [x, y - h * 0.18], [x + b * 0.3, y - h * 0.5], [x + b * 0.7, y - h * 0.62], [x + b, y - h]], darker(S.d, 0.35), 2);
}
function zt2Brocken(ctx, S, L) {
  for (const [x, y, r] of L) {
    zt2P(ctx, [[x - r, y], [x - r * 0.9, y - r], [x - r * 0.2, y - r * 1.5], [x + r * 0.7, y - r * 1.2], [x + r, y - r * 0.3], [x + r * 0.7, y]], S.s, true);
    zt2P(ctx, [[x - r * 0.8, y - r], [x - r * 0.2, y - r * 1.4], [x + r * 0.6, y - r * 1.1], [x, y - r * 0.8]], S.h);
  }
}
function zt2Risse(ctx, x, y) {
  zt2L(ctx, [[x - 4, y - 12], [x - 1, y - 6], [x - 4, y - 1], [x - 1, y + 4]], 'rgba(24,18,16,0.85)', 1.3);
  zt2L(ctx, [[x + 5, y - 8], [x + 3, y - 3], [x + 6, y + 2]], 'rgba(24,18,16,0.85)', 1.3);
}
// eingeschlagen: Mauerrest und Schutt
function zt2Schutt(ctx, st, breit) {
  if (st === 1) {
    for (const [x, h] of [[-11, 9], [-3, 13], [8, 7]]) { zt2F(ctx, x - 4, -5 - h, 8, h, '#82603e'); zt2P(ctx, [[x - 4, -4 - h], [x - 2, -11 - h], [x + 1, -5 - h], [x + 4, -8 - h], [x + 4, -4 - h]], '#d9b27c', true); }
    for (const [x, y, r] of [[-6, 0, 0.15], [7, 2, -0.25], [-10, 4, -0.1], [2, -4, 0.4]]) zt2Splitter(ctx, x, y, r);
    return;
  }
  const S = ztStufe(st);
  const b = breit || 13;
  zt2Kasten(ctx, -b, -7, b * 2, 6, 7, S);
  zt2Kasten(ctx, -b + 1, -16, 9, 10, 4, S);
  zt2Brocken(ctx, S, [[b - 6, -8, 5], [1, -9, 4.4], [-4, 1, 4], [8, 2, 4.8], [-b + 2, 3, 3.4], [1, 5, 3]]);
}
function zt2Mauer(ctx, R) {
  const st = R.st;
  const m = R.mask & 15;
  if (R.kap) return zt2Schutt(ctx, st);
  if (st === 1) return zt2Palisade(ctx, m, R.dmg);
  const S = ztStufe(st);
  const yv = -8 + ZT2_T[st] / 2;
  if (m === 5) {
    zt2Quer(ctx, -19, 19, st, R.pf);
    if (R.dmg) {
      zt2Bresche(ctx, S, 5, yv, 8, ZT2_H[st]);
      zt2Risse(ctx, -9, yv - 14);
      zt2Brocken(ctx, S, [[4, yv + 3, 3.6], [11, yv + 1, 2.8], [-3, yv + 5, 2.4]]);
    }
    return undefined;
  }
  if (m === 10) {
    zt2Laengs(ctx, -28, 12, st);
    if (R.dmg) {
      zt2Risse(ctx, 0, -8 - ZT2_H[st]);
      zt2Brocken(ctx, S, [[-3, -6 - ZT2_H[st], 3.4], [4, -1 - ZT2_H[st], 2.8]]);
    }
    return undefined;
  }
  if (m & 8) zt2Laengs(ctx, -24, -8, st);
  if (m & 4) zt2Quer(ctx, -19, 0, st);
  if (m & 1) zt2Quer(ctx, 0, 19, st);
  zt2Pfeiler(ctx, st);
  if (R.dmg) {
    zt2Risse(ctx, 0, -14);
    zt2Brocken(ctx, S, [[-8, 5, 3.4], [6, 6, 3]]);
  }
  if (m & 2) zt2Laengs(ctx, 0, 8, st);
  return undefined;
}

// --- Tore ---------------------------------------------------------------------------------------------------------------
function zt2TorPfosten(ctx, x, yv, st, S, H, b = 5) {
  if (st === 1) {
    zt2Pfahl(ctx, x, yv, H, 1);
    return;
  }
  zt2Werk(ctx, x - b, yv - H, b * 2, H, S, 7, 6, st + 2);
  zt2Licht(ctx, x - b, yv - H, b * 2, H);
  zt2F(ctx, x - b, yv - 5, b * 2, 5, S.d);
  zt2F(ctx, x - b, yv - H - 7, b * 2, 7, S.h);
  zt2F(ctx, x - b, yv - H, b * 2, 2, S.h);
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - b, yv - H - 7, b * 2, H + 7);
  const o = yv - H - 1;
  if (st === 2 || st === 5) {
    const c = st === 2 ? ZT_ZIEGEL : ZT_BLAU;
    zt2P(ctx, [[x - b, o - 1], [x, o - 17], [x + b, o - 1]], darker(c, 0.12), true);
    zt2P(ctx, [[x - b + 1, o - 1.6], [x, o - 15], [x + 0.6, o - 1.6]], lighter(c, 0.12));
    if (st === 5) zt2O(ctx, x, o - 17.5, 2, 2, ZT_GOLD, true);
  } else zt2Zinne(ctx, x, o, st, S, false);
}
// auf: offen, wenn jemand davor steht
function zt2Tor(ctx, R, auf) {
  const st = R.st;
  const S = ztStufe(st);
  const T = ZT2_T[st];
  const H = ZT2_H[st] + (st === 1 ? 4 : 11);
  const yv = -8 + T / 2;
  const holz = st === 7 ? '#8f9db1' : st === 6 ? '#5b616b' : st === 8 ? '#3a2d52' : '#96693e';
  const band = st <= 2 ? '#5a3d26' : st === 5 ? ZT_GOLD : st === 8 ? '#a274ff' : '#2b2f36';
  if (R.kap) {
    zt2Schutt(ctx, st);
    for (const [x, y, r] of [[4, -3, 0.35], [-5, 2, -0.2]]) zt2Splitter(ctx, x, y, r);
    return;
  }
  if (!R.quer) {
    // Mauer läuft senkrecht: hinterer Pfosten, Sturz von oben, vorderer Pfosten
    const b = 9;
    zt2TorPfosten(ctx, 0, -16, st, S, H, b);
    if (st === 1) {
      zt2F(ctx, -9, -20 - H, 18, 28, '#d8b765');
      zt2F(ctx, -9, -20 - H, 5, 28, '#eccf86');
      zt2F(ctx, 5, -20 - H, 4, 28, '#b0904a');
      zt2F(ctx, -1, -20 - H, 2, 28, '#b0904a');
      ctx.strokeStyle = ZT2_RAND;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-9, -20 - H, 18, 28);
    } else {
      zt2F(ctx, -7, -16 - H + 3, 14, 18, S.h);
      zt2F(ctx, 3.4, -16 - H + 3, 3.6, 18, S.s);
      ctx.strokeStyle = ZT2_RAND;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-7, -16 - H + 3, 14, 18);
    }
    zt2TorPfosten(ctx, 0, 8, st, S, H, b);
    if (auf) for (const s of [-1, 1]) zt2Kasten(ctx, s * 12 - 2, -20, 4, 16, 3, { s: holz, h: lighter(holz, 0.2), d: band });
    if (R.dmg) zt2Risse(ctx, 0, -8);
    return;
  }
  const h = H - (st === 1 ? 8 : 15);
  // Durchgang, dann Torflügel (zu: vorn; offen: an den Seiten nach hinten)
  zt2F(ctx, -9.5, yv - h, 19, h, '#2a1f18');
  if (auf) {
    zt2F(ctx, -9.5, yv - h, 19, h, '#3b4a2c');
    zt2F(ctx, -9.5, yv - h, 19, 5, '#2a1f18');
    for (const s of [-1, 1]) zt2P(ctx, [[s * 9.5, yv - h + 2], [s * 5.4, yv - h + 4], [s * 5.4, yv - 5], [s * 9.5, yv]], darker(holz, 0.16), true);
  } else {
    zt2F(ctx, -9, yv - h + 1, 18, h - 1, holz);
    for (let x = -9; x <= 9; x += 3.6) zt2F(ctx, x - 0.5, yv - h + 1, 1, h - 1, darker(holz, 0.36));
    zt2F(ctx, -9, yv - h + 1, 18, 2, darker(holz, 0.3));
    for (const q of [0.24, 0.72]) {
      zt2F(ctx, -9, yv - h * q - 1.6, 18, 3.2, band);
      for (const x of [-7, -2.4, 2.4, 7]) zt2O(ctx, x, yv - h * q, 0.9, 0.9, st === 5 ? '#fff2c0' : '#d8c08a');
    }
    zt2F(ctx, -0.6, yv - h + 1, 1.2, h - 1, ZT2_RAND);
    for (const s of [-1, 1]) zt2O(ctx, s * 2.6, yv - h * 0.47, 1.5, 1.5, '#e6c56a', true);
  }
  if (st === 1) {
    for (const s of [-1, 1]) zt2TorPfosten(ctx, s * 12, yv, st, S, H);
    // Strohdach
    zt2P(ctx, [[-16, yv - H + 3], [-11, yv - H - 13], [11, yv - H - 13], [16, yv - H + 3]], '#d8b765', true);
    for (const y of [2, -3, -8]) for (let x = -14; x < 14; x += 4.6) zt2L(ctx, [[x, yv - H + y], [x + 1.4, yv - H + y - 3]], '#b0904a', 1.3);
    zt2F(ctx, -11.5, yv - H - 15, 23, 3.4, '#b0904a');
  } else {
    // Bogen und Wand darüber
    zt2F(ctx, -10, yv - H - 5, 20, H - h + 6, S.s);
    zt2Werk(ctx, -10, yv - H + 1, 20, H - h, S, 7, 6, st + 3);
    zt2F(ctx, -10, yv - H - 5, 20, 6, S.h);
    zt2L(ctx, [[-9.5, yv - h + 6], [-7, yv - h + 2], [0, yv - h - 1], [7, yv - h + 2], [9.5, yv - h + 6]], S.h, 3);
    zt2F(ctx, -10, yv - H - 5, 20, 1.2, ZT2_RAND);
    if (st >= 4) {
      zt2P(ctx, [[-3.4, yv - H + 1], [3.4, yv - H + 1], [3.4, yv - H + 7], [0, yv - H + 10.5], [-3.4, yv - H + 7]], st === 5 ? ZT_BLAU : st === 8 ? '#7a4fd0' : '#8a929e', st === 5 ? '#c99a2e' : true);
    }
    if (st >= 3) for (const x of [-4, 4]) zt2Zinne(ctx, x, yv - H - 3, st === 4 ? 3 : st, S, false);
    for (const s of [-1, 1]) {
      zt2TorPfosten(ctx, s * 12, yv, st, S, H, 4.4);
      // Fackel
      zt2F(ctx, s * 12 - 0.8, yv - h + 3, 1.6, 6, '#3a2a1e');
      zt2P(ctx, [[s * 12 - 2.2, yv - h + 3.6], [s * 12, yv - h - 4], [s * 12 + 2.2, yv - h + 3.6]], st === 8 ? '#c79bff' : '#ff9a3a');
      zt2P(ctx, [[s * 12 - 1, yv - h + 3.4], [s * 12, yv - h - 0.5], [s * 12 + 1, yv - h + 3.4]], '#fff0b0');
    }
  }
  if (R.dmg) {
    zt2Risse(ctx, -12, yv - 14);
    zt2Brocken(ctx, S, [[-10, 5, 3], [11, 6, 2.6]]);
  }
}

// --- Türme --------------------------------------------------------------------------------------------------------------
// Höhe der Plattform in Pixeln (26 je Kachel der 3D-Höhe)
const zt2PH = (ai, st) => Math.round(ZT_PH[ai][st] * 26);
function zt2Fahne(ctx, x, y, l, h, c, saum, fr) {
  // wehendes Tuch in fünf Streifen
  const O = [];
  const U = [];
  for (let i = 0; i <= 5; i++) {
    const k = i / 5;
    const dy = Math.sin(k * 4.4 - (fr * Math.PI) / 2) * 2.6 * k + k * 1.5;
    O.push([x + l * k, y + dy + k * h * 0.14]);
    U.push([x + l * k * (i === 5 ? 0.86 : 1), y + dy + h - k * h * 0.14]);
  }
  zt2P(ctx, [...O, ...U.reverse()], c, true);
  zt2L(ctx, O, saum, 1.4);
}
// Wache mit Helm und Armbrust; (x, y) Boden der Plattform
function zt2Wache(ctx, x, y, st) {
  const [rock, helm, busch] = st >= 5 ? [ZT_BLAU, ZT_GOLD, '#2f5db0'] : st >= 4 ? ['#8a2730', '#aab3bf', '#c8452f'] : ['#c8452f', st === 1 ? '#8a6a45' : '#aab3bf', '#c8452f'];
  zt2P(ctx, [[x - 5, y], [x - 4, y - 11], [x + 4, y - 11], [x + 5, y]], rock, true);
  zt2F(ctx, x - 4.6, y - 4, 9.2, 2, '#4a3222');
  zt2O(ctx, x, y - 14, 4.2, 4.2, '#e6b98e', true);
  zt2P(ctx, [[x - 5, y - 14], [x - 4.4, y - 18.6], [x, y - 20.6], [x + 4.4, y - 18.6], [x + 5, y - 14]], helm, true);
  if (st > 1) zt2P(ctx, [[x - 1.4, y - 20], [x + 0.4, y - 25], [x + 2, y - 20]], busch, true);
}
// Armbrust auf der Brüstung: Bogen quer, Schaft und Bolzen
function zt2Armbrust(ctx, x, y, st) {
  const holz = st >= 4 ? '#5e4128' : '#8f6a45';
  const metall = st >= 5 ? ZT_GOLD : st >= 3 ? '#4a4f57' : '#6b4a2e';
  zt2L(ctx, [[x - 4, y - 9], [x + 11, y - 5]], ZT2_RAND, 5);
  zt2L(ctx, [[x - 4, y - 9], [x + 11, y - 5]], holz, 3);
  ctx.beginPath();
  ctx.moveTo(x + 11, y - 17);
  ctx.quadraticCurveTo(x + 17, y - 6, x + 5, y + 5);
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 4.6;
  ctx.stroke();
  ctx.strokeStyle = metall;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  zt2L(ctx, [[x + 11, y - 17], [x - 1, y - 8.4], [x + 5, y + 5]], '#efe6d2', 1);
  zt2L(ctx, [[x, y - 8.6], [x + 17, y - 4]], '#e9d6b0', 1.6);
  zt2P(ctx, [[x + 22, y - 2.6], [x + 16, y - 6.6], [x + 15, y - 2]], '#dfe6ee', true);
}
// Zinnenkranz: Oberseite, vordere Zinnen; (0, y) Boden der Plattform, B halbe Breite, D Tiefe
function zt2Krone(ctx, y, B, D, S, st, rund, vorne, kappe) {
  if (!vorne) {
    if (rund) {
      zt2O(ctx, 0, y - D / 2, B, D / 2 + 2, S.h, true);
      zt2O(ctx, 0, y - D / 2 + 0.5, B - 4.5, D / 2 - 1.5, '#a37a4c', darker('#a37a4c', 0.4));
    } else {
      zt2F(ctx, -B, y - D, B * 2, D, S.h);
      zt2F(ctx, -B + 4, y - D + 3, B * 2 - 8, D - 3, '#a37a4c');
      for (let x = -B + 8; x < B - 5; x += 5) zt2F(ctx, x, y - D + 3, 1, D - 3, '#7d5a36');
      ctx.strokeStyle = ZT2_RAND;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-B, y - D, B * 2, D);
    }
    for (const x of rund ? [-B * 0.62, 0, B * 0.62] : [-B + 4, 0, B - 4]) zt2Zinn(ctx, x, y - D + (rund && x ? 5 : 1), S, kappe);
    return;
  }
  // Kranz unter den vorderen Zinnen
  if (rund) {
    ctx.beginPath();
    ctx.moveTo(-B, y - D / 2);
    ctx.lineTo(-B, y + 3);
    ctx.ellipse(0, y + 3, B, 6, 0, Math.PI, 0, true);
    ctx.lineTo(B, y - D / 2);
    ctx.ellipse(0, y - D / 2, B, D / 2 + 2, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = S.s;
    ctx.fill();
    ctx.strokeStyle = ZT2_RAND;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    zt2Licht(ctx, -B, y - D, B * 2, D + 14, true);
    ctx.restore();
  } else {
    zt2Werk(ctx, -B, y, B * 2, 11, S, 9, 5.5, 5);
    zt2Licht(ctx, -B, y, B * 2, 11);
    zt2F(ctx, -B, y, B * 2, 2, S.h);
    zt2P(ctx, [[-B, y + 11], [B, y + 11], [B - 4, y + 15], [-B + 4, y + 15]], darker(S.s, 0.3), true);
    ctx.strokeStyle = ZT2_RAND;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-B, y, B * 2, 11);
  }
  for (const x of rund ? [-B + 3, -B * 0.42, B * 0.42, B - 3] : [-B + 4, 0, B - 4]) {
    const yy = rund ? y + (Math.abs(x) > B * 0.6 ? 1 : 6) : y + 2;
    zt2Zinn(ctx, x, yy, S, kappe);
  }
}
function zt2Zinn(ctx, x, y, S, kappe) {
  zt2F(ctx, x - 4, y - 8, 8, 8, S.s);
  zt2F(ctx, x + 2, y - 8, 2, 8, darker(S.s, 0.22));
  zt2F(ctx, x - 4, y - 11, 8, 4, kappe || S.h);
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - 4, y - 11, 8, 11);
}
// Erker mit Spitzdach; (x, y) Fuß des Erkers an der Krone
function zt2Erker(ctx, x, y, S, dach, knauf, g = 1) {
  const b = 5.4 * g;
  zt2P(ctx, [[x - b, y], [x, y + 8 * g], [x + b, y]], darker(S.s, 0.2), true);
  zt2F(ctx, x - b, y - 20 * g, b * 2, 20 * g, S.s);
  zt2Licht(ctx, x - b, y - 20 * g, b * 2, 20 * g, true);
  zt2F(ctx, x - 1, y - 14 * g, 2, 6 * g, '#1c1a18');
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - b, y - 20 * g, b * 2, 20 * g);
  zt2P(ctx, [[x - b - 2, y - 19 * g], [x, y - 41 * g], [x + b + 2, y - 19 * g]], darker(dach, 0.1), true);
  zt2P(ctx, [[x - b - 0.6, y - 19.6 * g], [x, y - 39 * g], [x + 0.4, y - 19.6 * g]], lighter(dach, 0.16));
  if (knauf) zt2O(ctx, x, y - 42 * g, 1.9, 1.9, knauf, true);
}
function zt2Tuer(ctx, y, S) {
  zt2P(ctx, [[-6.4, y], [-6.4, y - 9], [-3.4, y - 14], [3.4, y - 14], [6.4, y - 9], [6.4, y]], S.h, true);
  zt2P(ctx, [[-4.2, y], [-4.2, y - 8.4], [-2.2, y - 11.4], [2.2, y - 11.4], [4.2, y - 8.4], [4.2, y]], '#7a5230', true);
  zt2F(ctx, -0.5, y - 11, 1, 11, '#4a3020');
  zt2O(ctx, 2.2, y - 5, 0.9, 0.9, ZT_GOLD);
}
function zt2Scharte(ctx, x, y, S, c = '#1c1a18') {
  zt2F(ctx, x - 3, y - 6, 6, 12, S.h);
  zt2F(ctx, x - 1.2, y - 4.6, 2.4, 9.2, c);
  zt2L(ctx, [[x - 3, y + 6], [x - 3, y - 6], [x + 3, y - 6], [x + 3, y + 6], [x - 3, y + 6]], darker(S.s, 0.45), 1);
}
// Banner mit Zeichen: 0 Pfeil, 1 Schneeflocke, 2 Flamme
function zt2Banner(ctx, y, ai, tuch, saum) {
  zt2P(ctx, [[-6, y], [6, y], [6, y + 19], [0, y + 14.5], [-6, y + 19]], tuch, saum);
  zt2F(ctx, -7.4, y - 1.6, 14.8, 3, saum);
  const c = ai === 2 ? '#ffb347' : '#f6f2e4';
  if (ai === 0) {
    zt2L(ctx, [[0, y + 4], [0, y + 13]], c, 1.6);
    zt2P(ctx, [[-2.6, y + 6.4], [0, y + 2.4], [2.6, y + 6.4]], c);
  } else if (ai === 1) for (const a of [0, 1.05, 2.1]) zt2L(ctx, [[-Math.cos(a) * 3.8, y + 8 - Math.sin(a) * 3.8], [Math.cos(a) * 3.8, y + 8 + Math.sin(a) * 3.8]], c, 1.3);
  else zt2P(ctx, [[-3, y + 12], [-2.6, y + 7], [-0.4, y + 9], [0.4, y + 3], [3, y + 8.4], [3, y + 12]], c);
}
// Schaft: B halbe Breite, von y0 (Fuß) H hoch
function zt2Schaft(ctx, y0, B, H, S, rund, st) {
  zt2Werk(ctx, -B, y0 - H, B * 2, H, S, rund ? 9 : 10, 6.2, st + 7);
  zt2Licht(ctx, -B, y0 - H, B * 2, H, rund);
  // Sockel und Gesims
  zt2F(ctx, -B - 1.6, y0 - 6, B * 2 + 3.2, 6, S.d);
  zt2F(ctx, -B - 1.6, y0 - 6, B * 2 + 3.2, 1.6, S.s);
  const g = y0 - H * 0.5;
  zt2F(ctx, -B - 1, g, B * 2 + 2, 3, S.h);
  zt2F(ctx, -B - 1, g + 3, B * 2 + 2, 1.2, darker(S.s, 0.34));
  zt2L(ctx, [[-B, y0 - H], [-B, y0 - 6]], ZT2_RAND, 1.2);
  zt2L(ctx, [[B, y0 - H], [B, y0 - 6]], ZT2_RAND, 1.2);
}
function zt2TurmSchaden(ctx, S, H) {
  zt2Risse(ctx, -5, -8 - H * 0.35);
  zt2Risse(ctx, 6, -8 - H * 0.72);
  zt2P(ctx, [[-10, -H * 0.62], [-5, -H * 0.66], [-3, -H * 0.56], [-8, -H * 0.52]], '#1c1917');
  zt2Brocken(ctx, S, [[-13, 5, 4], [12, 6, 4.4], [3, 8, 3]]);
}
function zt2Ruine(ctx, S, ai, st) {
  // hinten stehen gebliebene Wand, vorn Stumpf, dazwischen Schutt
  zt2Werk(ctx, -15, -44, 9, 34, S, 9, 6, 3);
  zt2L(ctx, [[-15, -10], [-15, -44], [-11, -47], [-9, -41], [-6, -39], [-6, -10]], ZT2_RAND, 1.2);
  zt2Werk(ctx, -6, -34, 13, 22, S, 9, 6, 4);
  zt2L(ctx, [[-6, -34], [0, -37], [4, -32], [7, -30], [7, -12]], ZT2_RAND, 1.2);
  zt2Kasten(ctx, 6, -20, 9, 14, 4, S);
  zt2F(ctx, -13, -16, 26, 8, '#2a211c');
  if (ai === 1) for (const [x, r] of [[-4, -0.5], [5, 0.4]]) { ctx.save(); ctx.translate(x, -9); ctx.rotate(r); zt2Kristall(ctx, 0, 0, 3.4, 15, '#4aa8e0', '#d8f6ff'); ctx.restore(); }
  if (ai === 2) for (const [x, y] of [[-5, -12], [2, -14], [7, -11]]) zt2O(ctx, x, y, 2.2, 1.7, '#ff8a3a');
  if (!ai) { zt2Splitter(ctx, -2, -13, 0.5); zt2Splitter(ctx, 4, -11, -0.6); }
  zt2Kasten(ctx, -15, -8, 30, 11, 4, S);
  zt2Brocken(ctx, S, [[-12, 8, 4.4], [2, 9, 3.6], [13, 7, 5], [6, -10, 4], [-6, -9, 3.4]]);
  if (!ai && st >= 3) zt2P(ctx, [[8, 9], [14, -5], [22, 6]], st === 3 ? ZT_ZIEGEL : st === 4 ? '#3d4654' : ZT_BLAU, true);
}
function zt2Holzturm(ctx, R, fr) {
  const H = zt2PH(0, 1);
  if (R.kap) return zt2Schutt(ctx, 1);
  const y = 4 - H;
  const bein = (x0, y0, x1, y1) => { zt2L(ctx, [[x0, y0], [x1, y1]], ZT2_RAND, 6); zt2L(ctx, [[x0, y0], [x1, y1]], '#8f6a45', 4); zt2L(ctx, [[x0 - 1, y0], [x1 - 1, y1]], '#b48a5c', 1.3); };
  bein(-11, -14, -9, y - 6);
  bein(11, -14, 9, y - 6);
  for (const [a, b] of [[0, 0.5], [0.5, 1]]) for (const s of [-1, 1]) {
    zt2L(ctx, [[s * 13, 4 - H * a], [-s * 12, 4 - H * b]], ZT2_RAND, 4);
    zt2L(ctx, [[s * 13, 4 - H * a], [-s * 12, 4 - H * b]], '#6f5132', 2.4);
  }
  zt2L(ctx, [[-13, 4 - H * 0.5], [13, 4 - H * 0.5]], '#5a3d26', 3.4);
  // Leiter
  for (const x of [-3, 3]) zt2L(ctx, [[x, 4], [x, y]], '#c9a271', 1.6);
  for (let q = 6; q < H; q += 7) zt2L(ctx, [[-3, 4 - q], [3, 4 - q]], '#c9a271', 1.4);
  bein(-14, 4, -12, y);
  bein(14, 4, 12, y);
  // Plattform
  zt2F(ctx, -19, y - 13, 38, 16, '#a37a4c');
  for (let x = -14; x < 19; x += 5) zt2F(ctx, x, y - 13, 1, 13, '#7d5a36');
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-19, y - 13, 38, 16);
  for (const x of [-16, 16]) zt2L(ctx, [[x, y - 12], [x, y - 42]], '#6f5132', 3);
  zt2Wache(ctx, -4, y - 3, 1);
  zt2Armbrust(ctx, 3, y - 4, 1);
  // Brüstung
  zt2F(ctx, -19, y - 1, 38, 11, '#8f6a45');
  for (let x = -19; x < 19; x += 5.4) zt2F(ctx, x, y - 1, 1.2, 11, '#5a3d26');
  zt2F(ctx, -20, y - 3, 40, 3.4, '#b48a5c');
  zt2F(ctx, -19, y + 8.4, 38, 2.4, '#5a3d26');
  ctx.strokeRect(-19, y - 3, 38, 13);
  for (const x of [-18, 18]) { zt2L(ctx, [[x, y + 2], [x, y - 38]], ZT2_RAND, 5); zt2L(ctx, [[x, y + 2], [x, y - 38]], '#8f6a45', 3); }
  // Strohdach mit drei Lagen
  const d = y - 36;
  zt2P(ctx, [[-24, d], [-3, d - 30], [3, d - 30], [24, d]], '#d8b765', true);
  zt2P(ctx, [[2, d], [0, d - 30], [3, d - 30], [24, d]], '#bd9a4e');
  for (const [q, w] of [[0, 24], [10, 16.6], [20, 9.4]]) for (let x = -w + 2; x < w - 1; x += 4.4) zt2P(ctx, [[x - 2, d - q - 2], [x + 2, d - q - 2], [x, d - q + 3]], x > 0 ? '#a98740' : '#c9a655');
  zt2F(ctx, -4, d - 32, 8, 4, '#a98740');
  zt2L(ctx, [[0, d - 31], [0, d - 47]], '#6b4a2e', 2);
  zt2Fahne(ctx, 1, d - 47, 15, 9, '#c8452f', '#f1d48a', fr);
  if (R.dmg) { zt2Splitter(ctx, -9, 6, 0.4); zt2Splitter(ctx, 8, 7, -0.3); zt2P(ctx, [[-16, d - 3], [-8, d - 13], [-4, d - 4]], '#3a2a1e'); }
  return undefined;
}
function zt2Pfeilturm(ctx, R, fr) {
  const st = R.st;
  if (st === 1) return zt2Holzturm(ctx, R, fr);
  const S = ztStufe(st);
  if (R.kap) return zt2Ruine(ctx, S, 0, st);
  const H = zt2PH(0, st);
  const rund = st === 2;
  const B = rund ? 14 : 15;
  const K = rund ? 20 : 21;
  const y = 5 - H;
  zt2Schaft(ctx, 5, B, H, S, rund, st);
  zt2Tuer(ctx, 4, S);
  if (rund) {
    // Efeu
    for (const [x, q, r] of [[10, 5, 5], [12, 12, 4], [8, 17, 3.4], [12, 21, 2.6], [-12, 4, 4]]) zt2O(ctx, x, 3 - q, r, r * 0.9, q % 2 ? '#4f7f3a' : '#3f6d31', '#2a4a22');
    zt2Scharte(ctx, 0, 5 - H * 0.7, S);
  } else {
    if (st === 3) {
      // Wappenscheibe mit Pfeil
      zt2O(ctx, 0, y + 25, 6.4, 6.4, '#d94f2f', '#f1d48a');
      zt2L(ctx, [[0, y + 21.4], [0, y + 29]], '#f6f2e4', 1.6);
      zt2P(ctx, [[-2.6, y + 24], [0, y + 20.4], [2.6, y + 24]], '#f6f2e4');
    } else {
      zt2Banner(ctx, y + 18, 0, st === 4 ? '#8a2730' : ZT_BLAU, st === 4 ? '#c9ced6' : ZT_GOLD);
      if (st === 5) { zt2F(ctx, -B - 1, 5 - H * 0.5, B * 2 + 2, 3, ZT_GOLD); zt2F(ctx, -B - 1.6, -1, B * 2 + 3.2, 1.6, ZT_GOLD); }
    }
  }
  const dach = st === 3 ? ZT_ZIEGEL : st === 4 ? '#3d4654' : ZT_BLAU;
  const kn = st === 4 ? '#c9ced6' : ZT_GOLD;
  const kappe = st === 5 ? ZT_GOLD : null;
  // hintere Erker, Krone, Fahnen, Wache, vordere Zinnen, vordere Erker
  if (st >= 4) for (const s of [-1, 1]) zt2Erker(ctx, s * 20, y - 8, S, dach, kn);
  if (st === 3) zt2Erker(ctx, 19, y - 8, S, dach, kn);
  const mast = (x, yy, h, c, k, tuch, saum, l) => { zt2L(ctx, [[x, yy], [x, yy - h]], ZT2_RAND, 3.4); zt2L(ctx, [[x, yy], [x, yy - h]], c, 1.8); zt2O(ctx, x, yy - h - 1, 2, 2, k, true); zt2Fahne(ctx, x + 1, yy - h + 1, l, 10, tuch, saum, fr); };
  zt2Krone(ctx, y, K, 17, S, st, rund, false, kappe);
  if (st === 2) mast(-4, y - 13, 36, '#6b4a2e', ZT_GOLD, '#c8452f', '#f1d48a', 17);
  else if (st === 3) mast(-17, y - 14, 38, '#6b4a2e', ZT_GOLD, '#c8452f', '#f1d48a', 20);
  else if (st === 4) mast(0, y - 14, 44, '#3a3f47', '#c9ced6', '#8a2730', '#c9ced6', 23);
  zt2Wache(ctx, -5, y - 1, st);
  zt2Armbrust(ctx, 3, y - 3, st);
  zt2Krone(ctx, y, K, 17, S, st, rund, true, kappe);
  if (st === 5) {
    for (const s of [-1, 1]) {
      zt2Fahne(ctx, s * 20 + 1, y - 60, 15, 9, '#2f5db0', '#f1d48a', fr + (s > 0 ? 1 : 0));
      zt2L(ctx, [[s * 20, y - 48], [s * 20, y - 61]], '#c99a2e', 1.8);
      zt2Erker(ctx, s * 21, y + 8, S, dach, kn, 0.86);
    }
  }
  if (R.dmg) zt2TurmSchaden(ctx, S, H);
  return undefined;
}
const ZT2_EIS = { s: '#9fb6cd', h: '#dbe8f3', d: '#7189a2' };
const ZT2_GLUT = { s: '#5c5049', h: '#7d6e64', d: '#3a322e' };
function zt2Frostturm(ctx, R, fr) {
  const st = R.st;
  const S = ZT2_EIS;
  if (R.kap) return zt2Ruine(ctx, S, 1, st);
  const H = zt2PH(1, st);
  const y = 5 - H;
  // Schnee und Eis am Fuß
  zt2O(ctx, 0, 5, 19, 6, '#f2f9ff', '#b9cfe2');
  zt2Schaft(ctx, 5, 13.5, H, S, true, st);
  zt2Tuer(ctx, 4, S);
  if (st >= 4) zt2Banner(ctx, y + 18, 1, '#2f6fb0', '#dfe9f2');
  else zt2Scharte(ctx, 0, y + 25, S, '#7fe0ff');
  for (const [x, h, r] of [[-15, 9 + st, -0.3], [15, 11 + st, 0.3], [-11, 6 + st, 0.1], [11, 6 + st, -0.1]]) { ctx.save(); ctx.translate(x, 5); ctx.rotate(r); zt2Kristall(ctx, 0, 0, 2.6, h, '#4aa8e0', '#d8f6ff'); ctx.restore(); }
  zt2Krone(ctx, y, 19, 16, S, st, true, false, '#f2f9ff');
  // Klauen und schwebender Kristall
  const kl = 24 + st * 3;
  const yk = y - 10 - (fr % 2 ? 1.35 : 0);
  for (const s of [-1, 1]) { zt2L(ctx, [[s * 8, y - 4], [s * 12, y - 15], [s * 9, y - 26 - st]], ZT2_RAND, 5); zt2L(ctx, [[s * 8, y - 4], [s * 12, y - 15], [s * 9, y - 26 - st]], '#e8f1f8', 2.8); }
  ctx.globalAlpha = 0.9;
  zt2P(ctx, [[0, yk + 4], [-7 - st * 0.4, yk - kl * 0.3], [-6 - st * 0.4, yk - kl * 0.62], [0, yk - kl], [6 + st * 0.4, yk - kl * 0.62], [7 + st * 0.4, yk - kl * 0.3]], '#3f9fe0', '#17507c');
  ctx.globalAlpha = 1;
  zt2P(ctx, [[-1, yk + 1], [-5, yk - kl * 0.3], [-4.4, yk - kl * 0.6], [-0.6, yk - kl * 0.93]], '#bff0ff');
  zt2P(ctx, [[1, yk], [1.4, yk - kl * 0.86], [4, yk - kl * 0.58], [4.4, yk - kl * 0.32]], '#74c8f4');
  zt2F(ctx, -3.4, yk - kl * 0.62, 1.6, kl * 0.34, '#ffffff');
  // kreisende Splitter
  for (let i = 0; i < 3; i++) {
    const a = (fr / 4) * 2.1 + i * 2.1;
    zt2P(ctx, [[Math.cos(a) * 14, yk - kl * 0.45 + Math.sin(a) * 4 - 4], [Math.cos(a) * 14 + 1.8, yk - kl * 0.45 + Math.sin(a) * 4], [Math.cos(a) * 14, yk - kl * 0.45 + Math.sin(a) * 4 + 4], [Math.cos(a) * 14 - 1.8, yk - kl * 0.45 + Math.sin(a) * 4]], '#d8f6ff', '#2a78b8');
  }
  zt2Krone(ctx, y, 19, 16, S, st, true, true, '#f2f9ff');
  // Eiszapfen am Kranz
  for (const x of [-15, -9, -3, 4, 10, 15]) zt2P(ctx, [[x - 1.7, y + 6 + (Math.abs(x) < 12 ? 2 : 0)], [x + 1.7, y + 6 + (Math.abs(x) < 12 ? 2 : 0)], [x, y + 14 + ((x * 3) & 3)]], '#d8f6ff', '#5f9fc4');
  if (R.dmg) zt2TurmSchaden(ctx, S, H);
  return undefined;
}
function zt2Feuerturm(ctx, R, fr) {
  const st = R.st;
  const S = ZT2_GLUT;
  if (R.kap) return zt2Ruine(ctx, S, 2, st);
  const H = zt2PH(2, st);
  const y = 5 - H;
  zt2Schaft(ctx, 5, 15, H, S, false, st);
  // Glutadern
  for (const L of [[[-12, 5 - H * 0.2], [-8, 5 - H * 0.3], [-11, 5 - H * 0.4]], [[12, 5 - H * 0.24], [8, 5 - H * 0.36], [12, 5 - H * 0.44]], [[-13, 5 - H * 0.64], [-9, 5 - H * 0.72], [-12, 5 - H * 0.82]], [[13, 5 - H * 0.62], [10, 5 - H * 0.74]]]) { zt2L(ctx, L, '#c43d10', 3); zt2L(ctx, L, fr % 2 ? '#ffb347' : '#ff9a3a', 1.5); }
  zt2Tuer(ctx, 4, S);
  if (st >= 4) zt2Banner(ctx, y + 18, 2, '#a5261d', ZT_GOLD);
  else zt2Scharte(ctx, 0, y + 24, S, '#ffb347');
  zt2Krone(ctx, y, 20, 16, S, st, false, false);
  // Feuerschale mit Flammen
  const r = 8 + st * 0.9;
  const fl = (dx, w, h, c) => {
    const q = Math.sin(fr * 1.57 + dx) * 2.4;
    zt2P(ctx, [[dx - w, y - 12], [dx - w * 0.9, y - 12 - h * 0.4], [dx - w * 0.4 + q * 0.3, y - 12 - h * 0.62], [dx - w * 0.2 + q, y - 12 - h], [dx + w * 0.3 + q * 0.4, y - 12 - h * 0.6], [dx + w * 0.75 + q * 0.6, y - 12 - h * 0.74], [dx + w, y - 12 - h * 0.26], [dx + w, y - 12]], c);
  };
  fl(0, r, 27 + st * 3 + (fr % 2) * 3, '#e8481a');
  fl(0.6, r * 0.72, 21 + st * 2.4 + ((fr + 1) % 2) * 3, '#ff9a2e');
  fl(0.2, r * 0.42, 14 + st * 1.6 + (fr % 2) * 2, '#ffe9a0');
  zt2P(ctx, [[-r - 1, y - 14], [r + 1, y - 14], [r - 3, y - 4], [-r + 3, y - 4]], '#2e2a28', true);
  zt2F(ctx, -r - 1, y - 14.6, r * 2 + 2, 2.4, st >= 5 ? ZT_GOLD : '#57504b');
  zt2Krone(ctx, y, 20, 16, S, st, false, true);
  // Hörner an den Ecken
  for (const s of [-1, 1]) {
    zt2P(ctx, [[s * 17, y + 3], [s * 24, y - 1], [s * 26, y - 12], [s * 20, y - 21], [s * 21.4, y - 11], [s * 17, y - 5]], '#4a3c35', true);
    zt2P(ctx, [[s * 13, y - 13], [s * 19, y - 17], [s * 20, y - 25], [s * 15, y - 32], [s * 16, y - 24], [s * 12, y - 18]], '#3f332d', true);
  }
  if (st >= 3) zt2F(ctx, -20, y + 2, 40, 1.6, st >= 5 ? ZT_GOLD : '#8a5a2c');
  if (R.dmg) zt2TurmSchaden(ctx, S, H);
  return undefined;
}
// Wasserspender: Regentonne mit Rinne, Pumpe mit Steintrog, Sprühbrunnen
function zt2Wasser(ctx, R, fr) {
  const st = R.st;
  const stein = { s: '#a19a89', h: '#cfc7b4', d: '#7d7667' };
  const spritz = (x, y, n) => { for (let i = 0; i < n; i++) { const k = ((fr + i * 1.7) % 4) / 4; zt2O(ctx, x + (zuHash(i, 3) - 0.5) * 12 * k, y - 8 * k * (1 - k) * 3, 1.2, 1.2, '#d8f0ff'); } };
  if (R.kap) {
    zt2O(ctx, 0, -2, 15, 6, '#4f93c4', '#2f6a94');
    if (st === 3) zt2Brocken(ctx, stein, [[-9, 1, 5], [3, -2, 6], [10, 3, 4], [-2, 6, 3.6]]);
    else for (const [x, y, r] of [[-7, -5, 0.4], [6, -4, -0.3], [0, 2, 0.1], [-2, -10, -0.7]]) zt2Splitter(ctx, x, y, r);
    return;
  }
  if (st === 1) {
    // Rinne am Pfosten
    zt2L(ctx, [[-13, 2], [-13, -50]], ZT2_RAND, 5);
    zt2L(ctx, [[-13, 2], [-13, -50]], '#8f6a45', 3);
    zt2P(ctx, [[-15, -51], [6, -44], [6, -40], [-15, -47]], '#a37a4c', true);
    zt2F(ctx, 1, -40 + fr * 2, 1.6, 4, '#a8d8f6');
    // Tonne: Dauben, Reifen, Wasser
    zt2P(ctx, [[-9, 5], [-11, -12], [-9, -31], [9, -31], [11, -12], [9, 5]], '#96693e', true);
    for (const x of [-6, -2, 2, 6]) zt2L(ctx, [[x, 4], [x * 1.14, -12], [x, -30]], '#6b4526', 1.2);
    zt2P(ctx, [[-9, 5], [-11, -12], [-9, -31], [-5, -31], [-6.4, -12], [-5, 5]], 'rgba(255,240,205,0.22)');
    for (const [y, w] of [[0, 9.6], [-13, 11], [-26, 9.6]]) { zt2F(ctx, -w, y - 1.6, w * 2, 3.4, '#4a4f57'); zt2F(ctx, -w, y - 1.6, w * 2, 1, '#8a929c'); }
    zt2O(ctx, 0, -31, 9, 3.4, '#5a3d26', true);
    zt2O(ctx, 0, -31, 7.2, 2.4, '#4f9bd8');
    zt2O(ctx, -2, -31.6, 3, 0.9, '#c8e8fb');
    zt2F(ctx, 7, -14, 6, 2.6, '#c99a2e');
    zt2Kasten(ctx, 9, -1, 8, 7, 3, { s: '#96693e', h: '#4f9bd8', d: '#6b4526' });
    if (R.dmg) { zt2Risse(ctx, 0, -8); zt2Splitter(ctx, -9, 7, 0.3); }
    return;
  }
  if (st === 2) {
    // Trog mit Wasser, dahinter die Pumpe
    zt2F(ctx, -4, -46, 8, 32, '#2f6d8c');
    zt2F(ctx, -4, -46, 2.6, 32, '#5aa2c4');
    zt2F(ctx, 2, -46, 2, 32, '#1f4c64');
    ctx.strokeStyle = ZT2_RAND;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-4, -46, 8, 32);
    for (const y of [-20, -40]) zt2F(ctx, -5, y, 10, 3, '#c99a2e');
    zt2O(ctx, 0, -48, 5.4, 4, '#2f6d8c', true);
    zt2O(ctx, 0, -52.6, 2.2, 2.2, '#c99a2e', true);
    zt2L(ctx, [[-3, -47], [-15, -56], [-17, -50]], ZT2_RAND, 4.4);
    zt2L(ctx, [[-3, -47], [-15, -56], [-17, -50]], '#7d8894', 2.4);
    zt2L(ctx, [[3, -36], [10, -35], [11, -31]], ZT2_RAND, 5);
    zt2L(ctx, [[3, -36], [10, -35], [11, -31]], '#3f86a8', 3);
    zt2F(ctx, 9.6, -30, 3, 15, '#a8d8f6');
    zt2F(ctx, 10.4, -30 + fr * 3, 1.4, 5, '#ffffff');
    zt2Werk(ctx, -16, -9, 32, 14, stein, 10.6, 7, 2);
    zt2F(ctx, -17, -17, 34, 9, stein.h);
    zt2F(ctx, -13.6, -15.4, 27.2, 6, '#3f8ccc');
    zt2F(ctx, -12, -14.6, 9, 1.4, '#c8e8fb');
    ctx.strokeStyle = ZT2_RAND;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-17, -17, 34, 9);
    ctx.strokeRect(-16, -8, 32, 13);
    spritz(11, -13, 4);
    if (R.dmg) { zt2Risse(ctx, -4, 0); zt2Brocken(ctx, stein, [[-12, 8, 3], [9, 8, 3.4]]); }
    return;
  }
  // Becken, Säule, Schale, Wasserbögen
  zt2O(ctx, 0, -1, 18.5, 8.4, stein.d, true);
  zt2F(ctx, -18.5, -9, 37, 8, stein.s);
  zt2L(ctx, [[-18.5, -9], [-18.5, -1]], ZT2_RAND, 1.2);
  zt2L(ctx, [[18.5, -9], [18.5, -1]], ZT2_RAND, 1.2);
  for (const x of [-12, -4, 4, 12]) zt2F(ctx, x, -3 + (Math.abs(x) < 6 ? 3 : 0), 1.2, 6, stein.d);
  zt2O(ctx, 0, -10, 18.5, 8, stein.h, true);
  zt2O(ctx, 0, -10, 15, 6, '#3f8ccc', '#2a6796');
  zt2O(ctx, -5, -12, 5, 1.6, '#a8d8f6');
  zt2F(ctx, -3, -30, 6, 20, stein.s);
  zt2F(ctx, -3, -30, 2, 20, stein.h);
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-3, -30, 6, 20);
  zt2P(ctx, [[-10, -34], [10, -34], [4, -27], [-4, -27]], stein.s, true);
  zt2O(ctx, 0, -34, 10, 3.6, stein.h, true);
  zt2O(ctx, 0, -34, 7.6, 2.4, '#4f9bd8');
  zt2F(ctx, -1.6, -43, 3.2, 9, ZT_GOLD);
  zt2O(ctx, 0, -44, 2.6, 2.6, ZT_GOLD, true);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, -46);
    ctx.quadraticCurveTo(s * 7, -53, s * 9, -36);
    ctx.strokeStyle = '#bfe4fb';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 9.6, -33);
    ctx.quadraticCurveTo(s * 13, -30, s * 13, -12);
    ctx.stroke();
    zt2O(ctx, s * (3 + fr * 1.8), -49 + Math.abs(fr - 1) * 2.4, 1.4, 1.4, '#ffffff');
    zt2O(ctx, s * 13, -28 + fr * 4.5, 1.2, 1.2, '#ffffff');
  }
  spritz(-12, -11, 3);
  spritz(12, -11, 3);
  if (R.dmg) { zt2Risse(ctx, -8, 0); zt2Brocken(ctx, stein, [[-15, 7, 3.6], [13, 7, 3]]); }
}

// --- Einhängen: eigene Bilder statt der einfachen ----------------------------------------------------------------------------
const ZT2_R = new Map();
function zt2Roof(r) {
  let R = ZT2_R.get(r);
  if (!R) { R = zuRoof(r); ZT2_R.set(r, R); }
  return R;
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhmauer = (ctx, pr) => zt2Mauer(ctx, zt2Roof(pr && pr.roof));
  PROP_ART.zhtor = (ctx, pr) => zt2Tor(ctx, zt2Roof(pr && pr.roof), false);
  PROP_ART.zhturm = (ctx, pr, fr) => {
    const R = zt2Roof(pr && pr.roof);
    ([zt2Pfeilturm, zt2Frostturm, zt2Feuerturm, zt2Wasser][R.ai] || zt2Pfeilturm)(ctx, R, fr | 0);
  };
  if (typeof PROP_BOUNDS !== 'undefined') {
    PROP_BOUNDS.zhmauer = { x: -16, y: -86, w: 32, h: 98 };
    PROP_BOUNDS.zhtor = { x: -18, y: -88, w: 36, h: 100 };
    PROP_BOUNDS.zhturm = { x: -36, y: -158, w: 76, h: 172 };
  }
}
if (typeof propSprite === 'function') {
  const _zt2Bild = propSprite;
  // eslint-disable-next-line no-global-assign
  propSprite = function (pr) {
    const typ = pr && pr.type;
    if (typ === 'zhturm') {
      const R = zt2Roof(pr.roof);
      const fr = R.kap || (R.dmg && R.ai === 3) ? 0 : Math.floor(((game && game.time) || 0) * 6 + (pr.x || 0) * 0.13) & 3;
      return getSprite('p:zhturm:' + pr.roof + ':' + fr, PROP_BOUNDS.zhturm, (ctx) => PROP_ART.zhturm(ctx, pr, fr));
    }
    if (typ === 'zhtor') {
      const R = zt2Roof(pr.roof);
      const auf = !R.kap && zt2Nah(pr);
      return getSprite('wall:vzht' + (auf ? 'o' : '') + ':' + pr.roof, zt2Rahmen(R, true), (ctx) => zt2Tor(ctx, R, auf));
    }
    if (typ === 'zhmauer') {
      const R = zt2Roof(pr.roof);
      return getSprite('wall:vzhm:' + pr.roof, zt2Rahmen(R, false), (ctx) => zt2Mauer(ctx, R));
    }
    return _zt2Bild(pr);
  };
}
// Bildrahmen eines Mauerstücks: an der Kachelgrenze zum Nachbarn genau abgeschnitten (kein Umriss, kein Spalt)
const ZT2_RAHMEN = new Map();
function zt2Rahmen(R, tor) {
  const m = R.mask & 15;
  const k = (tor ? 100 : 0) + R.st * 1000 + m + (R.kap ? 50 : 0);
  let b = ZT2_RAHMEN.get(k);
  if (b) return b;
  const H = ZT2_H[R.st];
  const glatt = !tor && !R.kap && R.st > 1;
  if (glatt && m === 10) b = { x: -13, y: -24 - H - 0.7, w: 26, h: 33.4 };
  else {
    const x0 = !R.kap && m & 4 ? -16.7 : -19;
    const x1 = !R.kap && m & 1 ? 16.7 : 19;
    b = { x: x0, y: -34 - H - 32, w: x1 - x0, h: 34 + H + 32 + 13 };
  }
  ZT2_RAHMEN.set(k, b);
  return b;
}
// steht jemand vor dem Tor? (2D: offenes Bild)
function zt2Nah(pr) {
  const y = pr.y - 0.25 * TILE;
  return typeof ztLeute === 'function' && ztLeute().some((o) => hyp(o.x - pr.x, o.y - y) < 1.55 * TILE);
}
// wer hinter Mauer oder Turm steht, bleibt sichtbar
if (typeof occludesPlayer === 'function') {
  const _zt2Verdeckt = occludesPlayer;
  // eslint-disable-next-line no-global-assign
  occludesPlayer = function (o) {
    if (o.worldObj === 'prop' && (o.prop.type === 'zhmauer' || o.prop.type === 'zhtor' || o.prop.type === 'zhturm')) {
      const p = game.player;
      if (!p || !game.running || p.dead) return false;
      const fy = feetY(p);
      const turm = o.prop.type === 'zhturm';
      return Math.abs(p.x - o.x) < (turm ? 27 : 21) && fy < o.y - 6 && fy > o.y - (turm && !/w3/.test(o.prop.roof) ? 118 : 54);
    }
    return _zt2Verdeckt(o);
  };
}
