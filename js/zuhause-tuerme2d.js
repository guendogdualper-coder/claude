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

// --- Torhaus über drei Felder (seit 16.58) ---------------------------------------------------------------------------------
// Wie in 3D (ztTorhaus, zuhause-tuerme.js): zwei Türme und dazwischen ein Bogen, höher als die Figur. Damit man sie
// hindurchgehen sieht, besteht das Bild aus Teilen mit eigener Tiefe:
// - Mauer von West nach Ost: hinten Schwelle und Flügel (zhtorh), davor Türme und Bogen (zhtor), die Mitte ist wirklich frei.
// - Mauer von Nord nach Süd: hinten der nördliche Turm mit seinem Flügel (zhtorh), vorn Sturz und südlicher Turm (zhtorv).
// Alle Teile malen im selben Maß: Mitte des Durchgangs bei (0, −8), 26 Pixel je Kachel Höhe.
// H Gesims der Türme, W Wand über dem Bogen, k Kämpfer, s Scheitel
const ZT2_TH = { H: 74, W: 71, k: 40, s: 57 };
const ZT2_SCHWUNG = 4; // Stellungen der Flügel von zu bis offen
function zt2Fackel(ctx, x, y, st) {
  zt2F(ctx, x - 1.1, y, 2.2, 8, '#3a2a1e');
  zt2F(ctx, x - 3, y - 1, 6, 3.4, st === 5 ? ZT_GOLD : '#2b2f36');
  zt2P(ctx, [[x - 3.2, y - 1], [x - 1.6, y - 6], [x + 0.4, y - 12], [x + 2, y - 6.4], [x + 3.2, y - 1]], st === 8 ? '#b07aff' : '#ff8f2e');
  zt2P(ctx, [[x - 1.7, y - 1], [x + 0.2, y - 7.6], [x + 1.8, y - 1]], st === 8 ? '#f0e0ff' : '#ffedaa');
}
// Spitze oder Klinge aus Metall
const zt2Dorn = (ctx, x, y, w, h, c) => { zt2P(ctx, [[x - w, y], [x, y - h], [x + w, y]], c, true); zt2P(ctx, [[x - w * 0.7, y - 0.6], [x, y - h * 0.86], [x - 0.1, y - 0.6]], lighter(c, 0.45)); };
// ein Turm des Torhauses: Mitte x, Vorderkante yv, halbe Breite b, Tiefe der Oberseite t; vorn: mit Tuch und Fackel
function zt2Torturm(ctx, x, yv, b, t, R, k, vorn) {
  const st = R.st;
  const S = ztStufe(st);
  const leck = R.dmg && k > 0;
  if (st === 1) {
    // Holz: hinten und vorn je zwei Stämme, Bretter, Strebe und Seile
    const a = b - 4.4;
    zt2Pfahl(ctx, x - k * a, yv - t * 0.72, 64, 1);
    zt2Pfahl(ctx, x + k * a, yv - t * 0.72, 58, 2);
    zt2Pfahl(ctx, x - k * a, yv, 64, 0);
    zt2Pfahl(ctx, x + k * a, yv, leck ? 36 : 57, 2);
    for (const [y, c] of [[14, 0], [28, 1], [42, 2]]) {
      const B = leck && y > 30 ? b * 0.9 : b * 2;
      zt2F(ctx, k > 0 ? x - b : x + b - B, yv - y - 5, B, 5.4, ['#9b7650', '#8f6a45', '#a98155'][c]);
      zt2F(ctx, k > 0 ? x - b : x + b - B, yv - y - 5, B, 1.4, '#c9a271');
      zt2F(ctx, k > 0 ? x - b : x + b - B, yv - y, B, 1.2, ZT2_RAND);
    }
    zt2L(ctx, [[x - k * (b - 2), yv - 13], [x + k * (b - 2), yv - 40]], '#5a3d26', 3);
    zt2F(ctx, x - k * a - 4.6, yv - 53, 9.2, 4, '#d8c49a');
    zt2F(ctx, x - b - 2, yv - 4, b * 2 + 4, 5, '#7a5a3a');
    zt2F(ctx, x - b - 2, yv - 4, b * 2 + 4, 1.3, '#96724a');
    if (vorn) zt2Fackel(ctx, x - k * a, yv - 27, st);
    return;
  }
  const { H } = ZT2_TH;
  const o = yv - H;
  const platte = st === 6 || st === 7;
  zt2F(ctx, x - b, o - t, b * 2, t, lighter(S.s, 0.08));
  zt2F(ctx, x - b + 3, o - t + 3, b * 2 - 6, t - 4, S.d);
  zt2Werk(ctx, x - b, o, b * 2, H, S, platte ? b : 7.4, platte ? H / 5 : 6.2, st + 4 + k);
  zt2Licht(ctx, x - b, o, b * 2, H);
  if (st <= 5) for (let i = 0; i < 6; i++) for (const c of [-1, 1]) {
    const w = i % 2 ? 3.2 : 5;
    zt2F(ctx, c < 0 ? x - b : x + b - w, yv - 15 - i * 9.4, w, 5.4, c < 0 ? lighter(S.h, 0.08) : S.h);
  }
  // Sockel, Gesims, Schmuck der Stufe
  zt2F(ctx, x - b - 1.6, yv - 8, b * 2 + 3.2, 8, S.d);
  zt2F(ctx, x - b - 1.6, yv - 8, b * 2 + 3.2, 1.6, S.s);
  zt2F(ctx, x - b - 2, o - 1, b * 2 + 4, 5, S.h);
  zt2F(ctx, x - b - 2, o + 4, b * 2 + 4, 1.4, darker(S.s, 0.4));
  if (st === 5) zt2F(ctx, x - b, o + 6, b * 2, 2, ZT_GOLD);
  if (st === 4) for (const q of [22, 47]) {
    zt2F(ctx, x - b, yv - q, b * 2, 3, '#2b2f36');
    for (const c of [-0.66, 0, 0.66]) zt2O(ctx, x + c * b, yv - q + 1.5, 1, 1, '#8b939e');
  }
  if (platte) for (const q of [12, 40, 66]) {
    zt2F(ctx, x - b - 0.6, yv - q, b * 2 + 1.2, 3.4, st === 6 ? '#2b2f36' : '#e3ebf3');
    for (const c of [-0.72, 0.72]) zt2O(ctx, x + c * b, yv - q + 1.7, 1, 1, st === 6 ? '#a9b1bb' : '#8f9db1');
  }
  if (st === 8) zt2L(ctx, [[x - b + 1, yv - 14], [x - b * 0.3, yv - 24], [x + b * 0.3, yv - 18], [x + b - 1, yv - 30]], '#a274ff', 1.6);
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x - b, o, b * 2, H);
  // Krone
  if (st === 2 || st === 5) {
    // Zeltdach: links hell, rechts dunkel, vorn die Traufe
    const c = st === 2 ? ZT_ZIEGEL : ZT_BLAU;
    const B = b + 2.8;
    const u = o + 1.4;
    const hi = o - t - 2;
    const f1 = o - t * 0.36 - 17;
    const f2 = o - t * 0.64 - 17;
    zt2P(ctx, [[x + B, u], [x, f1], [x, f2], [x + B, hi]], darker(c, 0.22), true);
    zt2P(ctx, [[x - B, u], [x, f1], [x, f2], [x - B, hi]], lighter(c, 0.16), true);
    zt2P(ctx, [[x - B, u], [x, f1], [x + B, u]], c, true);
    for (const q of [0.3, 0.56, 0.78]) zt2L(ctx, [[x - B * (1 - q), u + (f1 - u) * q], [x + B * (1 - q), u + (f1 - u) * q]], darker(c, 0.24), 1.1);
    zt2F(ctx, x - B, u - 1.2, B * 2, 2.4, darker(c, 0.32));
    if (st === 5) for (const y of [f2, f1]) { zt2L(ctx, [[x, y - 2], [x, y - 8]], ZT_GOLD, 1.6); zt2O(ctx, x, y - 2.4, 2.4, 2.4, ZT_GOLD, true); }
    else zt2F(ctx, x - 1.6, f2 - 1.6, 3.2, f1 - f2 + 2.6, darker(c, 0.3));
  } else if (st <= 4) {
    const X = b > 12 ? [-11.2, -3.7, 3.7, 11.2] : [-7, 0, 7];
    for (const q of X) zt2Zinne(ctx, x + q, o - t + 4, st, S, true);
    for (const q of [X[0], X[X.length - 1]]) zt2Zinne(ctx, x + q, o - t * 0.5 + 2.6, st, S, true);
    for (const q of X) if (!leck || q < 2) zt2Zinne(ctx, x + q, o + 1, st, S, false);
  } else if (platte) {
    const c = st === 6 ? '#2b2f36' : '#dfe8f1';
    for (const q of [-1, 1]) zt2Dorn(ctx, x + q * (b - 1.6), o - t + 3, 2, 9, c);
    zt2P(ctx, [[x + b, o], [x, o - t * 0.36 - 13], [x, o - t * 0.64 - 13], [x + b, o - t]], darker(S.s, 0.24), true);
    zt2P(ctx, [[x - b, o], [x, o - t * 0.36 - 13], [x, o - t * 0.64 - 13], [x - b, o - t]], lighter(S.s, 0.18), true);
    zt2P(ctx, [[x - b, o], [x, o - t * 0.36 - 13], [x + b, o]], S.s, true);
    for (const q of [0.64, 0.36]) zt2Dorn(ctx, x, o - t * q - 11, 2.2, 12, c);
    for (const q of [-1, 1]) if (!leck || q < 0) zt2Dorn(ctx, x + q * (b - 1.6), o + 1, 2.2, 10, c);
  } else {
    for (const q of [-1, 1]) zt2P(ctx, [[x + q * (b - 1), o - t + 4], [x + q * b, o - t - 7], [x + q * (b - 5), o - t - 12], [x + q * (b - 5), o - t + 3]], S.d, true);
    zt2Kristall(ctx, x, o - t * 0.4, 5.6, 30, '#7a4fd0', '#d2b2ff');
    for (const q of [-1, 1]) zt2P(ctx, [[x + q * (b - 1), o], [x + q * (b + 0.4), o - 11], [x + q * (b - 4.6), o - 16], [x + q * (b - 5), o - 1]], S.d, true);
  }
  if (vorn) {
    if (st === 2) zt2Scharte(ctx, x, o + 20, S);
    else {
      const [c, zeichen] = ZT_WAPPEN[st];
      const y = o + 8;
      const l = leck ? 13 : 25;
      zt2P(ctx, [[x - 5.6, y], [x + 5.6, y], [x + 5.6, y + l], [x + (leck ? 2 : 0), y + l - 4.4], [x - 5.6, y + l]], c, darker(c, 0.35));
      zt2F(ctx, x - 5.6, y + 2, 11.2, 1.4, zeichen);
      zt2F(ctx, x - 7, y - 1.4, 14, 2.8, st === 5 ? ZT_GOLD : '#3a2a1e');
      if (!leck) zt2P(ctx, [[x, y + 6.4], [x + 3, y + 12], [x, y + 17.6], [x - 3, y + 12]], zeichen);
    }
    zt2Fackel(ctx, x, yv - 25, st);
  }
  if (R.dmg) zt2Risse(ctx, x, yv - (k > 0 ? 34 : 16));
}
// ein Flügel von der Angel (hx, hy) zum freien Ende (fx, fy), beide am Boden; außen 47, in der Mitte 56 Pixel hoch
function zt2Fluegel(ctx, hx, hy, fx, fy, st, S) {
  const holz = st === 7 ? '#8f9db1' : st === 6 ? '#5b616b' : st === 8 ? '#4a3569' : '#96693e';
  const band = st === 1 ? '#5a3d26' : st === 5 ? ZT_GOLD : st === 7 ? '#e3ebf3' : st === 8 ? '#a274ff' : '#2b2f36';
  const h0 = st === 1 ? 53 : 47;
  const h1 = st === 1 ? 54 : 56;
  const an = (q, h) => [hx + (fx - hx) * q, hy + (fy - hy) * q - h];
  const oben = (q) => h0 + (h1 - h0) * Math.sqrt(q);
  const b = Math.abs(fx - hx);
  if (b > 3) {
    zt2P(ctx, [an(0, 0), an(0, oben(0)), an(0.25, oben(0.25)), an(0.6, oben(0.6)), an(1, oben(1)), an(1, 0)], holz, true);
    for (let i = 0; i < 5; i++) if (i % 2) zt2P(ctx, [an(i / 5, 1), an(i / 5, oben(i / 5) - 1), an((i + 1) / 5, oben((i + 1) / 5) - 1), an((i + 1) / 5, 1)], lighter(holz, 0.1));
    for (let i = 1; i < 5; i++) zt2L(ctx, [an(i / 5, 1), an(i / 5, oben(i / 5) - 1)], darker(holz, 0.4), 1);
    for (const h of [9, 27, 42]) {
      zt2P(ctx, [an(0.02, h), an(0.02, h + 3.6), an(0.98, h + 3.6), an(0.98, h)], band);
      for (const q of [0.12, 0.5, 0.88]) zt2O(ctx, ...an(q, h + 1.8), 0.9, 0.9, st === 5 ? '#fff2c0' : st === 8 ? '#efe0ff' : '#cfd5dd');
    }
    const [rx, ry] = an(0.8, 21);
    zt2L(ctx, [[rx - 1.9, ry - 1], [rx, ry + 2], [rx + 1.9, ry - 1]], '#e6c56a', 1.4);
  }
  // Dicke: Oberkante und freie Kante
  zt2L(ctx, [an(0, h0), an(0.3, oben(0.3)), an(1, h1), an(1, 0)], ZT2_RAND, b > 14 ? 1.4 : 4.6);
  if (b <= 14) zt2L(ctx, [an(0, h0), an(0.3, oben(0.3)), an(1, h1), an(1, 1)], lighter(holz, 0.12), 2.8);
}
// Schwelle: Platten zwischen den Türmen, nach Norden im Schatten des Bogens
function zt2Schwelle(ctx, quer, st) {
  const S = ztStufe(st);
  const [bx, by] = quer ? [28, 15] : [16, 28];
  if (st === 1) for (let i = 0; i < 4; i++) {
    const c = ['#9b7650', '#8f6a45', '#a98155', '#82603e'][i];
    if (quer) { zt2F(ctx, -bx, -8 - by + i * 7.5, bx * 2, 7, c); zt2F(ctx, -bx, -8 - by + i * 7.5, bx * 2, 1.2, '#c9a271'); } else { zt2F(ctx, -bx + i * 8, -8 - by, 7.4, by * 2, c); zt2F(ctx, -bx + i * 8, -8 - by, 1.2, by * 2, '#c9a271'); }
  } else for (let i = 0; i < 6; i++) {
    const [w, h] = quer ? [bx * 2 / 3, by] : [bx, by * 2 / 3];
    const x = -bx + (quer ? i % 3 : i % 2) * w;
    const y = -8 - by + (quer ? (i / 3) | 0 : (i / 2) | 0) * h;
    zt2F(ctx, x + 0.4, y + 0.4, w - 0.8, h - 0.8, (quer ? i : i + ((i / 2) | 0)) % 2 ? S.h : lighter(S.s, 0.08));
    zt2F(ctx, x + 0.4, y + 0.4, w - 0.8, 1.2, lighter(S.h, 0.2));
  }
  if (quer) zt2F(ctx, -bx, -8 - by, bx * 2, 11, 'rgba(20,14,26,0.26)');
}
// Bogen und Wand zwischen den Türmen (Mauer von West nach Ost), die Öffnung bleibt frei
function zt2Torbogen(ctx, R) {
  const st = R.st;
  const S = ztStufe(st);
  if (st === 1) {
    // zwei Balken, Strohdach, Hirschschädel
    for (const [y, c] of [[-74, '#7d5a38'], [-64, '#8f6a45']]) {
      zt2F(ctx, -49, y, 98, 7.4, c);
      zt2F(ctx, -49, y, 98, 2, lighter(c, 0.22));
      ctx.strokeStyle = ZT2_RAND;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-49, y, 98, 7.4);
    }
    for (const q of [-1, 1]) zt2L(ctx, [[q * 29, -44], [q * 17, -57]], '#5a3d26', 3.2);
    zt2P(ctx, [[-31, -66], [-26, -95], [26, -95], [31, -66]], '#d8b765', true);
    for (let r = 0; r < 4; r++) for (let x = -28 + r * 1.2 + (r % 2) * 2.6; x < 29 - r * 1.2; x += 5.2) zt2L(ctx, [[x, -67.4 - r * 7], [x + 1, -72.4 - r * 7]], r % 2 ? '#b0904a' : '#eccf86', 1.5);
    zt2F(ctx, -31, -68, 62, 2.4, '#b0904a');
    zt2F(ctx, -27, -97.4, 54, 4, '#b0904a');
    const G = '#e6d8b8';
    for (const q of [-1, 1]) {
      zt2L(ctx, [[q * 2, -63], [q * 7.4, -68], [q * 9.6, -76]], G, 2);
      zt2L(ctx, [[q * 5.4, -66.4], [q * 4.6, -73]], G, 1.5);
      zt2L(ctx, [[q * 8.4, -71], [q * 12.4, -74]], G, 1.5);
    }
    zt2P(ctx, [[-3.4, -64], [3.4, -64], [2, -55], [-2, -55]], G, true);
    for (const q of [-1.5, 1.5]) zt2F(ctx, q - 0.7, -62, 1.4, 1.6, '#2a201a');
    return;
  }
  const T = ZT2_T[st] + 5;
  const yv = -8 + T / 2;
  const { W, k, s } = ZT2_TH;
  const o = yv - W;
  const platte = st === 6 || st === 7;
  const B = 28.4;
  // Oberseite mit hinterer Reihe
  zt2F(ctx, -B, o - T, B * 2, T, lighter(S.s, 0.12));
  zt2F(ctx, -B, o - T, B * 2, 1.2, ZT2_RAND);
  zt2F(ctx, -B, o - T * 0.5, B * 2, 1, darker(S.s, 0.14));
  const X = [-21.4, -10.7, 0, 10.7, 21.4];
  if (st >= 3) for (const x of X) zt2Zinne(ctx, x, o - T + 3, st, S, true);
  // Vorderseite mit Bogen
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-B, o);
  ctx.lineTo(B, o);
  ctx.lineTo(B, yv - k);
  ctx.ellipse(0, yv - k, B, s - k, 0, 0, Math.PI, true);
  ctx.closePath();
  ctx.clip();
  zt2Werk(ctx, -B, o, B * 2, W - k + 1, S, platte ? 14 : 8, platte ? 8 : 5, st + 3);
  zt2F(ctx, -B, o, B * 2, 3, S.h);
  ctx.restore();
  // Keilsteine
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.055 + 0.89 * ((i + 0.5) / 13));
    const p = (r, d) => [Math.cos(a + d) * (B + r), yv - k - Math.sin(a + d) * (s - k + r)];
    const d = 0.105;
    zt2P(ctx, [p(-0.4, -d), p(5.4, -d), p(5.4, d), p(-0.4, d)], i === 6 ? (st === 5 ? ZT_GOLD : lighter(S.h, 0.15)) : i % 2 ? S.s : S.h, darker(S.s, 0.45));
  }
  zt2L(ctx, Array.from({ length: 21 }, (_, i) => { const a = (Math.PI * i) / 20; return [Math.cos(a) * (B - 0.6), yv - k - Math.sin(a) * (s - k - 0.6)]; }), ZT2_RAND, 1.6);
  zt2F(ctx, -B, o - 1, B * 2, 4, S.h);
  zt2F(ctx, -B, o + 3, B * 2, 1.2, darker(S.s, 0.38));
  if (st === 5) zt2F(ctx, -B, o + 4.2, B * 2, 1.6, ZT_GOLD);
  if (platte) zt2F(ctx, -B, o + 4.6, B * 2, 2.4, st === 6 ? '#2b2f36' : '#e3ebf3');
  if (st === 2) for (let i = 0; i < 6; i++) { zt2F(ctx, -B + i * 9.5, o - 6, 8.9, 6, i % 2 ? S.h : '#cfc8b6'); zt2F(ctx, -B + i * 9.5, o - 6, 8.9, 1.4, lighter(S.h, 0.25)); }
  else for (const x of X) if (!R.dmg || x < 15) zt2Zinne(ctx, x, o + 1, st, S, false);
  if (st === 8) zt2Kristall(ctx, 0, o + 2, 4.6, 24, '#7a4fd0', '#d2b2ff');
  if (st >= 3) {
    // Schild über dem Scheitel
    const [c, zeichen] = ZT_WAPPEN[st];
    const y = o + 2.6;
    zt2P(ctx, [[-5.2, y], [5.2, y], [5.2, y + 6.4], [0, y + 12], [-5.2, y + 6.4]], st === 5 ? ZT_GOLD : '#c3cdd9', true);
    zt2P(ctx, [[-3.7, y + 1.4], [3.7, y + 1.4], [3.7, y + 6], [0, y + 10], [-3.7, y + 6]], c);
    zt2P(ctx, [[0, y + 2], [1.9, y + 5], [0, y + 8], [-1.9, y + 5]], zeichen);
  }
}
// Sturz von oben gesehen (Mauer von Nord nach Süd)
function zt2Torsturz(ctx, st) {
  const { W } = ZT2_TH;
  if (st === 1) {
    zt2P(ctx, [[16, -110], [16, -48], [0, -67], [0, -122]], '#c4a254', true);
    zt2P(ctx, [[-16, -110], [-16, -48], [0, -67], [0, -122]], '#e2c274', true);
    zt2P(ctx, [[-16, -48], [0, -67], [16, -48]], '#d8b765', true);
    for (let i = 0; i < 5; i++) for (const q of [-1, 1]) zt2L(ctx, [[q * 14, -56 - i * 12], [q * 4, -66 - i * 12]], q > 0 ? '#a5853f' : '#f0d892', 1.4);
    zt2F(ctx, -2, -122, 4, 56, '#b0904a');
    return;
  }
  const H = ZT2_H[st];
  for (const q of [0, 2 * 32 / 3]) {
    ctx.save();
    ctx.translate(0, -107 + 28 + H + q);
    zt2Laengs(ctx, -28, 12, st);
    ctx.restore();
  }
  for (const x of [-8, 8]) zt2L(ctx, [[x, -107], [x, -8 - W + 32]], ZT2_RAND, 1.2);
}
// Reste eines Turms, unten Schutt
function zt2Torstumpf(ctx, x, yv, b, t, st, k) {
  const S = ztStufe(st);
  if (st === 1) {
    for (const [dx, dy, h] of [[-b + 5, -t * 0.7, 12], [b - 5, -t * 0.7, 7], [-b + 5, 0, 8], [b - 5, 0, 13]]) { zt2F(ctx, x + dx - 4, yv + dy - h, 8, h, '#82603e'); zt2P(ctx, [[x + dx - 4, yv + dy - h + 1], [x + dx - 2, yv + dy - h - 6], [x + dx + 1, yv + dy - h], [x + dx + 4, yv + dy - h - 4], [x + dx + 4, yv + dy - h + 1]], '#d9b27c', true); }
    for (const [dx, dy, r] of [[-3, 3, 0.2 * k], [4, -9, -0.5 * k], [1, 6, -0.15]]) zt2Splitter(ctx, x + dx, yv + dy, r);
    return;
  }
  zt2Kasten(ctx, x - b, yv - 9, b * 2, 9, t, S);
  zt2Kasten(ctx, x - (k > 0 ? 0 : b), yv - 17, b, 12, t * 0.6, S);
  zt2Brocken(ctx, S, [[x - k * b * 0.5, yv - 9, 5], [x + k * 2, yv - 6, 4], [x - b * 0.6, yv + 5, 4.4], [x + b * 0.5, yv + 6, 3.8], [x, yv + 3, 3]]);
}
// Teil 0 hinten, 1 vorn (Mauer West–Ost), 2 vorn (Mauer Nord–Süd); auf 0 … 1, ri Richtung der Flügel (−1 Norden/Westen)
function zt2Torhaus(ctx, R, teil, auf, ri) {
  const st = R.st;
  const S = ztStufe(st);
  const a = auf * 1.52;
  const c = Math.cos(a);
  const n = Math.sin(a) * ri;
  if (teil === 0) {
    if (R.quer) {
      zt2Schwelle(ctx, true, st);
      if (R.kap) { for (const [x, y, r] of [[14, -14, 0.5], [18, -19, 0.35]]) zt2Splitter(ctx, x, y, r); return; }
      for (const q of [-1, 1]) zt2Fluegel(ctx, q * 28, -8, q * 28 * (1 - c), -8 + n * 25, st, S);
      return;
    }
    zt2Schwelle(ctx, false, st);
    if (R.kap) { zt2Torstumpf(ctx, 0, -37, 15, 17, st, -1); for (const [x, y, r] of [[-16, -12, 0.5], [-20, -6, 0.35]]) zt2Splitter(ctx, x, y, r); return; }
    zt2Torturm(ctx, 0, -37, 15, 17, R, -1, false);
    zt2Fluegel(ctx, 0, -36, n * 28, -36 + c * 28, st, S);
    return;
  }
  if (teil === 1) {
    if (R.kap) { for (const q of [-1, 1]) zt2Torstumpf(ctx, q * 38, 4, 10.4, 24, st, q); return; }
    if (st === 1) { for (const q of [-1, 1]) zt2Torturm(ctx, q * 38, 4, 10.4, 24, R, q, true); zt2Torbogen(ctx, R); } else { zt2Torbogen(ctx, R); for (const q of [-1, 1]) zt2Torturm(ctx, q * 38, 4, 10.4, 24, R, q, true); }
    if (R.dmg) { if (st === 1) for (const [x, y, r] of [[34, 6, 0.3], [-40, 8, -0.2]]) zt2Splitter(ctx, x, y, r); else zt2Brocken(ctx, S, [[33, 9, 4], [44, 10, 3], [-36, 10, 3.4]]); }
    return;
  }
  if (R.kap) { zt2Torstumpf(ctx, 0, 39, 15, 17, st, 1); return; }
  zt2Fluegel(ctx, 0, 20, n * 28, 20 - c * 28, st, S);
  if (st === 1) { zt2Torturm(ctx, 0, 39, 15, 17, R, 1, false); zt2Torsturz(ctx, st); } else { zt2Torsturz(ctx, st); zt2Torturm(ctx, 0, 39, 15, 17, R, 1, false); }
  if (R.dmg) zt2Brocken(ctx, S, [[-14, 44, 3.6], [12, 45, 3]]);
}
// Rahmen der Teile: [Bild, Verschiebung des Ursprungs gegen das Tor]
const ZT2_TEIL = [[{ x: -36, y: -176, w: 72, h: 214 }, 33.6], [{ x: -56, y: -128, w: 112, h: 148 }, 0], [{ x: -36, y: -134, w: 72, h: 190 }, -33.6]];
const ZT2_GANZ = [{ x: -56, y: -128, w: 112, h: 148 }, { x: -36, y: -176, w: 72, h: 232 }];
// das ganze Torhaus in einem Bild (Baukasten: Schattenbild und Symbol)
function zt2TorGanz(roof) {
  const R = zt2Roof(roof);
  return getSprite('p:zhtorg:' + roof, ZT2_GANZ[R.quer ? 0 : 1], (ctx) => { for (const t of R.quer ? [0, 1] : [0, 2]) zt2Torhaus(ctx, R, t, R.quer ? 0 : 1, 1); });
}
// Ausgang des Landes (seit 16.58): Hoftor wie in 3D (ztAusgang, zuhause-tuerme.js). Die Platten am Boden sind ein eigenes
// Bild und liegen unter der Figur (zhausgangb), Pfeiler, Bogen und Dach stehen davor (zhausgang). Die Öffnung bleibt frei,
// darin hängt der Schleier aus Licht (zt2Schleier, jedes Bild neu gemalt).
// B halbe Breite innen, k Kämpfer, s Scheitel, x Mitte der Pfeiler, W Unterkante des Dachs
const ZT2_AG = { B: 25, k: 37, s: 57, x: 33, W: 65 };
function zt2AusgangBoden(ctx) {
  const S = ZT_AG;
  for (const q of [-1, 1]) zt2O(ctx, q * ZT2_AG.x - 3, -5, 14, 8, 'rgba(20,14,26,0.22)');
  const platte = (x, y, w, h, c) => {
    zt2F(ctx, x, y, w, h, c);
    zt2F(ctx, x, y, w, 1.3, lighter(c, 0.22));
    zt2F(ctx, x, y + h - 1.2, w, 1.2, darker(c, 0.28));
  };
  for (const [x, y, w, h, k] of [[-20, -36, 19, 11, 1], [3, -37, 17, 12, 0], [-22, 9, 20, 12, 0], [1, 9, 20, 11, 1]]) platte(x, y, w, h, k ? S.h : S.s);
  for (let i = 0; i < 6; i++) platte(-24.6 + (i % 3) * 16.5, i < 3 ? -22 : -8, 16, 13.4, i % 2 ? S.h : lighter(S.s, 0.05));
}
function zt2Ausgang(ctx) {
  const S = ZT_AG;
  const { B, k, s, x: px, W } = ZT2_AG;
  const b = 7.6;
  for (const q of [-1, 1]) {
    // Pfeiler mit Ecksteinen, Sockel und Kämpferplatte
    const x = q * px;
    zt2Werk(ctx, x - b, -W, b * 2, W, S, 7.6, 6, 6 + q);
    zt2Licht(ctx, x - b, -W, b * 2, W);
    for (let i = 0; i < 6; i++) for (const c of [-1, 1]) {
      const w = i % 2 ? 2.8 : 4.4;
      zt2F(ctx, c < 0 ? x - b : x + b - w, -14 - i * 8.6, w, 5, c < 0 ? lighter(S.h, 0.1) : S.h);
    }
    ctx.strokeStyle = ZT2_RAND;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x - b, -W, b * 2, W);
    zt2F(ctx, x - b - 2.4, -8.4, b * 2 + 4.8, 8.6, S.d);
    zt2F(ctx, x - b - 2.4, -8.4, b * 2 + 4.8, 1.6, S.s);
    ctx.strokeRect(x - b - 2.4, -8.4, b * 2 + 4.8, 8.6);
    zt2F(ctx, x - b - 1.6, -k - 2, b * 2 + 3.2, 4, S.h);
    zt2F(ctx, x - b - 1.6, -k + 2, b * 2 + 3.2, 1.2, darker(S.s, 0.4));
  }
  // Wand über dem Bogen
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-B, -W);
  ctx.lineTo(B, -W);
  ctx.lineTo(B, -k);
  ctx.ellipse(0, -k, B, s - k, 0, 0, Math.PI, true);
  ctx.closePath();
  ctx.clip();
  zt2Werk(ctx, -B, -W, B * 2, W - k + 1, S, 8, 5, 5);
  ctx.restore();
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.05 + 0.9 * ((i + 0.5) / 11));
    const p = (r, d) => [Math.cos(a + d) * (B + r), -k - Math.sin(a + d) * (s - k + r)];
    const d = 0.125;
    zt2P(ctx, [p(-0.4, -d), p(5.6, -d), p(5.6, d), p(-0.4, d)], i % 2 ? S.h : S.s, darker(S.s, 0.45));
  }
  zt2L(ctx, Array.from({ length: 21 }, (_, i) => { const a = (Math.PI * i) / 20; return [Math.cos(a) * (B - 0.6), -k - Math.sin(a) * (s - k - 0.6)]; }), ZT2_RAND, 1.6);
  for (const q of [-1, 1]) zt2L(ctx, [[q * (B - 0.3), -k], [q * (B - 0.3), 0]], ZT2_RAND, 1.2);
  zt2P(ctx, [[-4, -s + 1], [4, -s + 1], [5, -s - 8], [-5, -s - 8]], S.h, true);
  zt2P(ctx, [[0, -s - 7], [2.2, -s - 3.4], [0, -s], [-2.2, -s - 3.4]], '#9fd8ff');
  // Ziegeldach: hinten ein schmaler Streifen, vorn die Schräge mit versetzten Reihen, First und Traufe
  const c = ZT_ZIEGEL;
  const y0 = -W + 1;
  const y1 = -W - 23;
  zt2P(ctx, [[-41, y1], [-47, y1 - 6], [47, y1 - 6], [41, y1]], lighter(c, 0.14), true);
  zt2P(ctx, [[-50, y0], [-41, y1], [41, y1], [50, y0]], c, true);
  for (let r = 0; r < 4; r++) {
    const y = y0 - 1.6 - r * 5.6;
    const w = 49 - r * 2.2;
    for (let i = 0, x = -w + (r % 2 ? 3.4 : 0); x < w - 1; x += 6.8, i++) {
      const v = Math.min(6.4, w - x);
      zt2P(ctx, [[x, y - 5], [x + v, y - 5], [x + v, y - 1.4], [x + v / 2, y + 0.4], [x, y - 1.4]], (i * 7 + r * 3) % 5 === 0 ? darker(c, 0.12) : (i + r) % 3 ? c : lighter(c, 0.1));
      zt2L(ctx, [[x, y - 1.4], [x + v / 2, y + 0.4], [x + v, y - 1.4]], darker(c, 0.34), 1);
    }
  }
  zt2F(ctx, -50.6, y0 - 1.4, 101.2, 3, '#7d3626');
  zt2F(ctx, -50.6, y0 + 1.6, 101.2, 1.2, ZT2_RAND);
  zt2F(ctx, -42, y1 - 2, 84, 3.6, '#7d3626');
  zt2F(ctx, -42, y1 - 2, 84, 1.1, lighter('#7d3626', 0.25));
  for (const q of [-1, 1]) {
    zt2O(ctx, q * 41, y1 - 2.6, 2.8, 2.8, S.h, true);
    zt2P(ctx, [[q * 41 - 1.6, y1 - 5], [q * 41, y1 - 10], [q * 41 + 1.6, y1 - 5]], S.h);
    // Laterne vor dem Pfeiler
    const x = q * px;
    zt2F(ctx, x - 0.8, -51, 1.6, 5, '#2b2f36');
    zt2P(ctx, [[x - 5, -42], [x - 1.4, -46.6], [x + 1.4, -46.6], [x + 5, -42]], '#3b3f46', true);
    zt2P(ctx, [[x - 3, -42], [x + 3, -42], [x + 2.5, -35], [x - 2.5, -35]], '#ffd27a', true);
    zt2F(ctx, x - 1.1, -41, 2.2, 5, '#fff3cc');
    zt2F(ctx, x - 3.6, -35.4, 7.2, 1.8, '#3b3f46');
  }
  // Rosen: links den Pfeiler hinauf und über den Bogen, rechts nur am Fuß
  const ranke = [];
  for (let i = 0; i < 9; i++) ranke.push([-px - 1 + 4.6 * Math.sin(i * 1.9), -4 - i * 5.8]);
  for (let i = 0; i < 4; i++) ranke.push([Math.cos(2.5 - i * 0.2) * (B + 4), -k - Math.sin(2.5 - i * 0.2) * (s - k + 4)]);
  for (let i = 0; i < 4; i++) ranke.push([px + 1 + 4 * Math.sin(i * 2.3 + 1), -3 - i * 4.4]);
  ranke.forEach(([x, y], i) => {
    zt2O(ctx, x - 1.8, y + 1, 2.3, 1.5, '#356a28');
    zt2O(ctx, x + 1.8, y - 0.2, 2.4, 1.5, i % 3 ? '#3f7a30' : '#4f8f3a');
    zt2O(ctx, x + 0.2, y - 2.2, 1.5, 2.1, '#4f8f3a');
    if (i % 2 === 0) { zt2O(ctx, x, y - 0.6, 2, 1.8, i % 4 ? '#f06a8a' : '#d8283a'); zt2O(ctx, x - 0.4, y - 1, 0.7, 0.6, i % 4 ? '#ffc2d0' : '#ff8a94'); }
  });
}
// Schleier aus Licht im Bogen: heller Kern, zwei langsam drehende Spiralarme, leuchtender Rand
function zt2Schleier(ctx, x, y, t, a = 0.62) {
  const { B, k, s } = ZT2_AG;
  const pfad = (e) => {
    ctx.beginPath();
    ctx.moveTo(-B + e, -1);
    ctx.lineTo(-B + e, -k);
    ctx.ellipse(0, -k, B - e, s - k - e, 0, Math.PI, 0);
    ctx.lineTo(B - e, -1);
    ctx.closePath();
  };
  ctx.save();
  ctx.translate(x, y);
  const ga = ctx.globalAlpha;
  ctx.save();
  pfad(0.6);
  ctx.clip();
  const g = ctx.createRadialGradient(0, -28, 2, 0, -28, 40);
  g.addColorStop(0, '#eaf7ff');
  g.addColorStop(0.24, '#a6d6ff');
  g.addColorStop(0.62, '#4c90df');
  g.addColorStop(1, '#1d4c94');
  ctx.globalAlpha = ga * a;
  ctx.fillStyle = g;
  ctx.fillRect(-B, -s, B * 2, s);
  ctx.lineCap = 'round';
  for (let n = 0; n < 3; n++) {
    ctx.strokeStyle = n ? '#c4e4ff' : '#ffffff';
    for (const [w, o] of [[6, 0.2], [2.6, 0.42]]) {
      ctx.globalAlpha = ga * a * o;
      ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const q = i / 14;
        const v = t * 1.2 + n * 2.094 - q * 3.1;
        const r = 3 + q * 38;
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(v) * r * 0.82, -28 + Math.sin(v) * r);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
  pfad(1.6);
  ctx.globalAlpha = ga * a * (1.05 + 0.15 * Math.sin(t * 2.3));
  ctx.strokeStyle = '#c9eaff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
// alles in einem Bild (Baukasten: Schattenbild beim Versetzen)
const zt2AusgangGanz = () => getSprite('p:zhausgangg', { x: -56, y: -108, w: 112, h: 134 }, (ctx) => { zt2AusgangBoden(ctx); zt2Schleier(ctx, 0, 0, 0.8, 0.5); zt2Ausgang(ctx); });
// Stellung der Flügel im 2D-Bild (in 3D rechnet ztTuerme3): [Stufe 0 … ZT2_SCHWUNG, Richtung]
function zt2Stand(tor, R) {
  const t = (game && game.time) || 0;
  if (tor.zt2T !== t && !R.kap && typeof ztTorAuf === 'function') {
    ztTorAuf(tor, R.quer, ztLeute(), Math.max(0, Math.min(0.1, t - (tor.zt2T == null ? t : tor.zt2T))));
    tor.zt2T = t;
  }
  return [Math.round((tor.ztAuf || 0) * ZT2_SCHWUNG), tor.ztRi || 1];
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
// Besatzung der Türme (seit 16.60 wie in 3D, zuhause-turmwache.js): (x, y) Boden, etwa 32 hoch, Gesicht zum Betrachter
const zt2Arm = (ctx, pts, c, w = 3.4) => { zt2L(ctx, pts, ZT2_RAND, w + 1.8); zt2L(ctx, pts, c, w); };
// Gesicht: Augen, Brauen, Nase; bart: Farbe oder null, art 'kurz' | 'schnurr' | 'lang' | 'zopf'
function zt2Gesicht(ctx, x, y, haut, haar, bart, art) {
  zt2O(ctx, x, y, 4.6, 5, haut, true);
  if (bart && art !== 'schnurr') {
    const l = art === 'kurz' ? 5.6 : art === 'zopf' ? 8.4 : 9.6;
    zt2P(ctx, [[x - 4.6, y + 0.2], [x - 4, y + 4], [x, y + l], [x + 4, y + 4], [x + 4.6, y + 0.2], [x + 2.4, y + 2.4], [x - 2.4, y + 2.4]], bart, darker(bart, 0.45));
    if (art === 'zopf') for (const q of [-1.6, 1.6]) { zt2F(ctx, x + q - 0.8, y + 6, 1.7, 5, bart); zt2F(ctx, x + q - 0.8, y + 9, 1.7, 1, '#f0c755'); }
  }
  for (const q of [-2, 2]) {
    zt2F(ctx, x + q - 1, y - 1.3, 2.1, 2.2, '#fbf8f0');
    zt2F(ctx, x + q - 0.3, y - 1.2, 1.2, 2.1, '#2b2320');
    zt2F(ctx, x + q - 1.3, y - 2.7, 2.6, 1, haar);
  }
  zt2F(ctx, x - 0.5, y + 0.4, 1.2, 1.7, darker(haut, 0.2));
  if (bart) zt2F(ctx, x - 2.5, y + 2, 5, 1.4, darker(bart, 0.12));
  else zt2F(ctx, x - 1.1, y + 2.9, 2.3, 0.9, '#b4574a');
}
const ZT2_WACHE = [null,
  { rumpf: '#8c8a50', arm: '#e3d2a6', rock: '#7a7844', hose: '#5b4632', stiefel: '#4b3423', hand: '#6b4a2e', haut: '#e2ad82', bart: '#7a4a26', art: 'kurz' },
  { rumpf: '#8b939d', arm: '#8b939d', rock: '#c03c2c', hose: '#4a3c34', stiefel: '#3c2c20', hand: '#6b4a2e', haut: '#edc49c', bart: '#b0702e', art: 'schnurr' },
  { rumpf: '#c4ccd6', arm: '#9aa3ae', rock: '#c5352a', hose: '#aeb7c2', stiefel: '#4a505a', hand: '#5a4030', haut: '#d29a70', bart: '#3b281c', art: 'kurz' },
  { rumpf: '#626c79', arm: '#4a515c', rock: '#7d2430', hose: '#525a66', stiefel: '#2c3038', hand: '#2c2a2e', haut: '#c98f68', bart: '#241c1a', art: 'lang' },
  { rumpf: '#f0c755', arm: '#e9edf4', rock: '#2f5fc0', hose: '#e2b444', stiefel: '#c99a34', hand: '#f4f6fa', haut: '#efc8a4', bart: '#d9a24a', art: 'kurz' }];
// Armbrustschütze (die Hände malt zt2Haende, wenn die Armbrust davor steht)
function zt2Wache(ctx, x, y, st) {
  const C = ZT2_WACHE[st];
  const gold = st >= 5 ? '#fff0bc' : st >= 3 ? '#d6ac50' : '#c9a35a';
  if (st >= 4) {
    const u = st >= 5 ? '#2f5fc0' : '#7a2231';
    zt2P(ctx, [[x - 6, y - 19], [x - 9.6, y - 2], [x + 9.6, y - 2], [x + 6, y - 19]], darker(u, 0.2), true);
    zt2L(ctx, [[x - 9.4, y - 2.8], [x + 9.4, y - 2.8]], st >= 5 ? '#f0cc66' : '#8e97a3', 1.4);
  }
  // Beine, Rock, Rumpf
  for (const q of [-3, 3]) { zt2F(ctx, x + q - 2.2, y - 8, 4.4, 6, C.hose); zt2P(ctx, [[x + q - 2.6, y], [x + q - 2.4, y - 3.6], [x + q + 2.4, y - 3.6], [x + q + 2.8, y]], C.stiefel, true); }
  zt2P(ctx, [[x - 6, y - 4.6], [x - 4.6, y - 11], [x + 4.6, y - 11], [x + 6, y - 4.6]], C.rock, true);
  if (st >= 2) { zt2F(ctx, x - 1.9, y - 10, 3.8, 6.6, lighter(C.rock, 0.12)); zt2F(ctx, x - 1.9, y - 4.4, 3.8, 1, gold); }
  zt2P(ctx, [[x - 4.8, y - 10], [x - 6.4, y - 17], [x - 4.2, y - 19.6], [x + 4.2, y - 19.6], [x + 6.4, y - 17], [x + 4.8, y - 10]], C.rumpf, true);
  zt2P(ctx, [[x - 4.8, y - 18.6], [x - 1.4, y - 19], [x - 2.2, y - 11], [x - 4.2, y - 11]], lighter(C.rumpf, 0.2));
  if (st === 1) {
    for (const q of [-3, 0, 3]) zt2L(ctx, [[x + q, y - 18.6], [x + q * 0.8, y - 11]], darker(C.rumpf, 0.28), 0.9);
    zt2L(ctx, [[x + 5, y - 19], [x - 4.4, y - 10.6]], '#5a3a20', 2);
    zt2P(ctx, [[x - 4.6, y - 20.6], [x + 4.6, y - 20.6], [x + 3.4, y - 17.6], [x - 3.4, y - 17.6]], '#c4532c', true);
  } else if (st === 2) {
    for (let r = 0; r < 4; r++) for (let q = -4; q <= 4; q += 2) zt2F(ctx, x + q - 0.5 + (r % 2), y - 18 + r * 1.9, 1, 1, '#5d656f');
    zt2P(ctx, [[x - 2.8, y - 19], [x + 2.8, y - 19], [x + 2.6, y - 11], [x - 2.6, y - 11]], C.rock, '#f1dcae');
    zt2L(ctx, [[x - 1.5, y - 17], [x + 1.5, y - 13]], '#fbeed0', 1);
    zt2L(ctx, [[x + 1.5, y - 17], [x - 1.5, y - 13]], '#fbeed0', 1);
  } else {
    zt2L(ctx, [[x, y - 19], [x, y - 11.4]], darker(C.rumpf, 0.25), 1);
    zt2L(ctx, [[x - 5.6, y - 17.4], [x, y - 14.8], [x + 5.6, y - 17.4]], gold, 1.2);
    zt2O(ctx, x, y - 14.6, 1.5, 1.5, st >= 5 ? '#6fb4ff' : gold);
  }
  zt2F(ctx, x - 5, y - 11.4, 10, 2, '#3a261a');
  zt2F(ctx, x - 1.2, y - 11.6, 2.4, 2.4, gold);
  // Schultern, ab Stufe 3 mit Schulterstücken
  for (const q of [-1, 1]) {
    zt2O(ctx, x + q * 6, y - 16.8, st >= 3 ? 3.4 : 2.7, st >= 3 ? 3.2 : 2.9, st >= 3 ? C.rumpf : C.arm, true);
    if (st >= 3) zt2L(ctx, [[x + q * 3.6, y - 14.6], [x + q * 8.6, y - 14.8]], gold, 1.2);
  }
  // Kopf und Helm
  const k = y - 24.6;
  if (st === 2) zt2O(ctx, x, k + 1, 5.9, 6.6, '#8b939d', true);
  zt2Gesicht(ctx, x, k, C.haut, darker(C.bart, 0.1), C.bart, C.art);
  if (st === 1) {
    zt2P(ctx, [[x - 5.6, k - 1.6], [x - 5.2, k - 5.4], [x - 2, k - 8], [x + 2, k - 8], [x + 5.2, k - 5.4], [x + 5.6, k - 1.6]], '#8d6238', true);
    zt2L(ctx, [[x, k - 7.8], [x, k - 2.4]], '#5f3f22', 1);
    zt2F(ctx, x - 5.6, k - 3, 11.2, 1.7, '#d8c8a8');
    for (const q of [-1, 1]) zt2P(ctx, [[x + q * 5.8, k - 2], [x + q * 5.8, k + 4], [x + q * 3.8, k + 3], [x + q * 4, k - 2]], '#7a5030', true);
  } else if (st === 2) {
    zt2P(ctx, [[x - 5, k - 3], [x - 4.4, k - 6.4], [x, k - 8.8], [x + 4.4, k - 6.4], [x + 5, k - 3]], '#b4bcc6', true);
    zt2P(ctx, [[x - 4.2, k - 4], [x - 3.4, k - 6.4], [x - 0.6, k - 7.8], [x - 1, k - 4]], '#e6ebf0');
    zt2P(ctx, [[x - 8.4, k - 1.8], [x - 5, k - 4], [x + 5, k - 4], [x + 8.4, k - 1.8]], '#c8d0d9', true);
  } else {
    const h = st === 3 ? '#c8d0da' : st === 4 ? '#6a7482' : '#f2ca5a';
    if (st === 5) for (const q of [-1, 1]) zt2P(ctx, [[x + q * 5, k - 3], [x + q * 9.8, k - 11.6], [x + q * 10, k - 6.6], [x + q * 8.6, k - 3.4], [x + q * 5.4, k - 0.8]], '#fdf6e4', true);
    zt2P(ctx, [[x - 5.6, k - 0.8], [x - 5.2, k - 5.2], [x - 2.4, k - 8.2], [x + 2.4, k - 8.2], [x + 5.2, k - 5.2], [x + 5.6, k - 0.8], [x + 5.8, k + 3.8], [x + 4, k + 3.4], [x + 3.8, k - 1.6], [x - 3.8, k - 1.6], [x - 4, k + 3.4], [x - 5.8, k + 3.8]], h, true);
    zt2P(ctx, [[x - 4.4, k - 3.4], [x - 3.8, k - 5.4], [x - 1.4, k - 7.2], [x - 1.6, k - 3.2]], lighter(h, 0.35));
    zt2F(ctx, x - 5.4, k - 3, 10.8, 1.5, st === 4 ? '#a83a46' : gold);
    zt2F(ctx, x - 0.8, k - 2.6, 1.7, 3.6, h);
    const f = st === 3 ? '#d2392a' : st === 4 ? '#a02c3a' : '#3a72d8';
    if (st === 4) zt2P(ctx, [[x - 6.4, k - 5.4], [x - 5, k - 10.6], [x, k - 12.8], [x + 5, k - 10.6], [x + 6.4, k - 5.4], [x + 3.4, k - 8], [x, k - 9], [x - 3.4, k - 8]], f, true);
    else { zt2P(ctx, [[x - 1.6, k - 7.8], [x - 3.4, k - 14], [x + 1, k - 16.4], [x + 5, k - 14.4], [x + 5.8, k - 10.6], [x + 2.4, k - 11.4], [x + 1.6, k - 7.8]], f, true); zt2L(ctx, [[x, k - 8.6], [x + 0.4, k - 13.6]], lighter(f, 0.3), 1.2); }
  }
}
// Arme und Hände am Schaft der Armbrust
function zt2Haende(ctx, x, y, st) {
  const C = ZT2_WACHE[st];
  const metall = st >= 5 ? '#eec04a' : st >= 4 ? '#525a66' : st >= 3 ? '#aeb7c2' : '#7a5030';
  for (const [q, hx, hy, ex, ey] of [[-1, x + 3.4, y - 11.4, x - 7, y - 10.4], [1, x + 9.6, y - 10, x + 8.4, y - 13.4]]) {
    zt2Arm(ctx, [[x + q * 6.2, y - 15.6], [ex, ey], [hx, hy]], C.arm);
    zt2L(ctx, [[ex + (hx - ex) * 0.25, ey + (hy - ey) * 0.25], [ex + (hx - ex) * 0.72, ey + (hy - ey) * 0.72]], metall, 3.2);
    zt2O(ctx, hx, hy, 2.1, 2, C.hand, true);
  }
}
// Kanzel rechts an der Krone: Kragstein, Platte, Geländer (vorn erst nach der Figur: vorne = true)
function zt2Kanzel(ctx, y, S, metall, knauf, vorne) {
  if (!vorne) {
    zt2P(ctx, [[15, y + 16], [15, y + 5], [36, y + 5]], S.d, true);
    zt2F(ctx, 16, y - 6, 21, 10, S.h);
    zt2F(ctx, 17.4, y - 4.6, 18.2, 7.6, '#a37a4c');
    for (let x = 21; x < 35; x += 4.4) zt2F(ctx, x, y - 4.6, 1, 7.6, '#7d5a36');
    zt2L(ctx, [[36, y - 5], [36, y - 14]], ZT2_RAND, 3.2);
    zt2L(ctx, [[36, y - 5], [36, y - 14]], metall, 1.6);
    return;
  }
  zt2F(ctx, 16, y + 3, 21, 4.6, S.s);
  zt2F(ctx, 16, y + 3, 21, 1.4, S.h);
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(16, y + 3, 21, 4.6);
  for (const h of [-1, -5]) { zt2L(ctx, [[18, y + h + 2], [36, y + h + 2]], ZT2_RAND, 2.8); zt2L(ctx, [[18, y + h + 2], [36, y + h + 2]], metall, 1.4); }
  for (const x of [18, 36]) { zt2L(ctx, [[x, y + 3], [x, y - 5]], ZT2_RAND, 3.6); zt2L(ctx, [[x, y + 3], [x, y - 5]], metall, 2); zt2O(ctx, x, y - 6, 1.9, 1.9, knauf, true); }
}
// Eismagierin am Frostturm: links die Hand zum Kristall, rechts der Eisstab
const ZT2_MAGIE = [null, ['#7fa6c6', '#c9a368', '#dfe9f2'], ['#6a9ccb', '#dcb766', '#dfe9f2'], ['#4f8fd0', '#a9512c', '#e6eef6'], ['#3c74c4', '#33272c', '#e6eef6'], ['#2d5cb4', '#dfe8f4', '#f4e6b0']];
function zt2Magierin(ctx, x, y, st, fr) {
  const [robe, haar, saum] = ZT2_MAGIE[st];
  const w = fr % 2 ? 0.8 : 0;
  if (st >= 2) { zt2P(ctx, [[x - 5, y - 20], [x - 9, y - 1], [x + 9, y - 1], [x + 5, y - 20]], darker(robe, 0.24), true); zt2L(ctx, [[x - 8.8, y - 1.8], [x + 8.8, y - 1.8]], saum, 1.4); }
  if (st >= 4) zt2P(ctx, [[x - 5.6, y - 27], [x - 6.6, y - 14], [x + 6.6, y - 14], [x + 5.6, y - 27]], haar, true);
  // Robe mit Saum, Gürtel und Schärpe
  zt2P(ctx, [[x - 7.4, y], [x - 3.6, y - 11.6], [x - 4.8, y - 19.4], [x + 4.8, y - 19.4], [x + 3.6, y - 11.6], [x + 7.4, y]], robe, true);
  zt2P(ctx, [[x - 6, y - 1], [x - 2.8, y - 11], [x - 0.8, y - 11], [x - 2.4, y - 1]], lighter(robe, 0.18));
  zt2F(ctx, x - 7.2, y - 2.2, 14.4, 2, saum);
  zt2F(ctx, x - 4, y - 12.6, 8, 1.8, st >= 3 ? '#eef4fa' : '#8a6a4a');
  if (st >= 3) { zt2F(ctx, x - 1.5, y - 11, 3, 8.4, '#eaf3fa'); zt2F(ctx, x - 0.6, y - 8, 1.2, 1.2, robe); zt2F(ctx, x - 0.6, y - 5.2, 1.2, 1.2, robe); }
  // Stab und rechter Arm
  zt2L(ctx, [[x + 9, y + 1], [x + 9.6, y - 28]], ZT2_RAND, 3.2);
  zt2L(ctx, [[x + 9, y + 1], [x + 9.6, y - 28]], st >= 4 ? '#dfe8f2' : '#8fa2b6', 1.6);
  zt2P(ctx, [[x + 9.6, y - 38], [x + 6.8, y - 32], [x + 9.6, y - 26.6], [x + 12.4, y - 32]], '#7fd4ff', true);
  zt2P(ctx, [[x + 9.4, y - 36.4], [x + 7.8, y - 32], [x + 9.4, y - 29]], '#e6fbff');
  zt2Arm(ctx, [[x + 4.6, y - 17], [x + 7.6, y - 13.6]], robe, 4);
  zt2P(ctx, [[x + 5.6, y - 15.6], [x + 9.4, y - 16], [x + 9, y - 10.4], [x + 5.2, y - 11.6]], darker(robe, 0.12), true);
  zt2O(ctx, x + 9.2, y - 13.4, 1.8, 1.8, '#f0cfb4', true);
  // linker Arm zum Kristall
  zt2Arm(ctx, [[x - 4.6, y - 17.4], [x - 8, y - 19], [x - 11, y - 23 - w]], robe, 3.6);
  zt2P(ctx, [[x - 7.4, y - 20.6], [x - 11.4, y - 23.6 - w], [x - 11.6, y - 18.4 - w], [x - 8.4, y - 16.6]], darker(robe, 0.12), true);
  zt2O(ctx, x - 11.8, y - 24 - w, 1.8, 1.8, '#f0cfb4', true);
  // Pelzkragen, Kopf
  for (let i = -2; i <= 2; i++) zt2O(ctx, x + i * 2.3, y - 19 + Math.abs(i) * 0.3, 1.9, 1.8, i % 2 ? '#e2ecf4' : '#ffffff', i === -2 || i === 2 ? '#8fa3b6' : null);
  const k = y - 25;
  if (st === 1) {
    zt2O(ctx, x, k - 0.6, 6.4, 7, robe, true);
    zt2Gesicht(ctx, x, k + 0.4, '#f3d2b8', haar, null);
    for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; zt2O(ctx, x + Math.cos(a) * 5, k + Math.sin(a) * 5.6, 1.4, 1.3, i % 2 ? '#dfeaf3' : '#ffffff'); }
    return;
  }
  zt2O(ctx, x, k - 1.4, 5.8, 6.2, haar, true);
  zt2Gesicht(ctx, x, k + 0.4, '#f3d2b8', haar, null);
  zt2P(ctx, [[x - 4.8, k - 0.6], [x - 4.4, k - 4.8], [x, k - 6.2], [x + 4.4, k - 4.8], [x + 4.8, k - 0.6], [x + 2.4, k - 3], [x - 1, k - 3.4]], haar);
  if (st < 4) zt2P(ctx, [[x + 4.6, k - 2], [x + 7, k + 2], [x + 6, k + 7], [x + 4.6, k + 2]], haar, true);
  const n = st + 0;
  for (let i = 0; i < n; i++) { const q = i - (n - 1) / 2; zt2P(ctx, [[x + q * 2.1 - 1, k - 5.2 + Math.abs(q) * 0.5], [x + q * 2.5, k - 9.6 - st * 0.5 + Math.abs(q) * 1.3], [x + q * 2.1 + 1, k - 5.2 + Math.abs(q) * 0.5]], '#9fe6ff', '#3f8fc0'); }
  zt2L(ctx, [[x - 5, k - 4.4], [x, k - 5.6], [x + 5, k - 4.4]], st >= 5 ? '#f0cc66' : '#dfe8f0', 1.6);
}
// Feuerhüter am Feuerturm: Schürze, Vollbart, Schürhaken in der Glut
function zt2Hueter(ctx, x, y, st, fr) {
  const haut = ['', '#d79a70', '#c98a62', '#b87a54', '#cf9068', '#d99c74'][st];
  const bart = ['', '#a8401c', '#c04a1a', '#8a2f14', '#d0581c', '#e0682a'][st];
  const leder = ['', '#8a5a34', '#7d4f2e', '#6a4028', '#5a3422', '#6a2f20'][st];
  const metall = st >= 5 ? '#f0c755' : st >= 3 ? '#77706c' : '#5a5048';
  const w = [0, 1, 1.6, 0.6][fr & 3];
  if (st >= 4) { const u = st >= 5 ? '#a32a18' : '#5a1e16'; zt2P(ctx, [[x - 5, y - 19], [x - 6, y - 2], [x + 10, y - 2], [x + 6, y - 19]], u, true); zt2L(ctx, [[x - 6, y - 2.8], [x + 9.8, y - 2.8]], metall, 1.4); }
  for (const q of [-3, 3]) { zt2F(ctx, x + q - 2.4, y - 7, 4.8, 5, '#3a2a24'); zt2P(ctx, [[x + q - 3, y], [x + q - 2.6, y - 3.6], [x + q + 2.6, y - 3.6], [x + q + 2.8, y]], '#2a201c', true); }
  zt2P(ctx, [[x - 6.4, y - 5], [x - 6.8, y - 17], [x - 4.4, y - 19.6], [x + 4.4, y - 19.6], [x + 6.8, y - 17], [x + 6.4, y - 5]], '#6b3a28', true);
  zt2P(ctx, [[x - 4.4, y - 2.6], [x - 3.8, y - 16], [x + 3.8, y - 16], [x + 4.4, y - 2.6]], leder, true);
  zt2P(ctx, [[x - 3.6, y - 3.6], [x - 3.2, y - 15.2], [x - 1.4, y - 15.2], [x - 1.6, y - 3.6]], lighter(leder, 0.16));
  zt2F(ctx, x - 6.4, y - 10, 12.8, 2.2, '#2a1c16');
  zt2F(ctx, x - 1.4, y - 10.2, 2.8, 2.6, metall);
  // Haken in die Glut
  zt2L(ctx, [[x + 1, y - 13], [x - 17 - w, y - 9.6]], ZT2_RAND, 3);
  zt2L(ctx, [[x + 1, y - 13], [x - 17 - w, y - 9.6]], '#77747c', 1.5);
  zt2F(ctx, x - 19.4 - w, y - 11.4, 3.6, 3, '#ffb347');
  // Arme, Handschuhe, Schulterstücke
  for (const [q, hx, hy, ex, ey] of [[-1, x - 7.6 - w * 0.6, y - 11.4, x - 8.6, y - 13.4], [1, x + 0.6 - w * 0.6, y - 12.8, x + 7.6, y - 11.6]]) {
    zt2Arm(ctx, [[x + q * 6.4, y - 16.4], [ex, ey], [hx, hy]], haut, 3.8);
    zt2F(ctx, ex - 1.8, ey - 0.8, 3.6, 1.8, metall);
    zt2O(ctx, hx, hy, 2.4, 2.2, '#3a2c26', true);
    if (st >= 3) { zt2O(ctx, x + q * 6.6, y - 17.2, 3.6, 3, metall, true); zt2L(ctx, [[x + q * 4, y - 15.2], [x + q * 9.4, y - 15.4]], st >= 5 ? '#fff0bc' : '#c8602a', 1.2); }
  }
  const k = y - 24.4;
  zt2Gesicht(ctx, x, k, haut, darker(bart, 0.1), bart, st >= 3 ? 'zopf' : 'lang');
  if (st <= 2) {
    if (st === 2) zt2P(ctx, [[x - 5.2, k - 1.8], [x - 4.8, k - 5.4], [x, k - 7.6], [x + 4.8, k - 5.4], [x + 5.2, k - 1.8], [x + 8.4, k + 1.8], [x + 5.4, k + 0.6]], '#c8361e', true);
    zt2F(ctx, x - 4.8, k - 4.4, 9.6, 1.6, '#3a2418');
    for (const q of [-2, 2]) { zt2O(ctx, x + q, k - 3.8, 1.9, 1.8, '#8a6a3a', true); zt2O(ctx, x + q, k - 3.8, 1, 0.9, '#ffb44a'); }
    return;
  }
  const h = st >= 5 ? '#f0c755' : '#6a6460';
  if (st < 5) for (const q of [-1, 1]) zt2P(ctx, [[x + q * 4.4, k - 4.6], [x + q * 8.6, k - 5.6], [x + q * 9.8, k - 11], [x + q * 7.2, k - 7.6], [x + q * 4.4, k - 6.8]], '#e6d8b8', true);
  zt2P(ctx, [[x - 5.6, k - 0.8], [x - 5.2, k - 5], [x - 2.4, k - 7.8], [x + 2.4, k - 7.8], [x + 5.2, k - 5], [x + 5.6, k - 0.8], [x + 5.8, k + 3], [x + 4, k + 2.6], [x + 3.8, k - 1.6], [x - 3.8, k - 1.6], [x - 4, k + 2.6], [x - 5.8, k + 3]], h, true);
  if (st >= 5) for (let i = -2; i <= 2; i++) zt2P(ctx, [[x + i * 2.1 - 1.2, k - 3], [x + i * 2.5, k - 9.6 + Math.abs(i) * 1.4 - (fr + i & 1)], [x + i * 2.1 + 1.2, k - 3]], i % 2 ? '#ff7a2a' : '#ffc24a', '#9c3a10');
  zt2F(ctx, x - 5.4, k - 3, 10.8, 1.5, st >= 5 ? '#fff0bc' : '#c8602a');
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
  // Schutzdach aus Stroh über der hinteren Hälfte (seit 16.60 wie in 3D), auf zwei Stützen mit Streben
  const d = y - 45;
  for (const x of [-16, 16]) { zt2L(ctx, [[x, y - 9], [x, d]], ZT2_RAND, 5); zt2L(ctx, [[x, y - 9], [x, d]], '#8f6a45', 3); zt2L(ctx, [[x, d + 9], [x * 0.5, d]], '#6f5132', 2); }
  zt2L(ctx, [[-17, d - 8], [-17, d - 24]], ZT2_RAND, 3.4);
  zt2L(ctx, [[-17, d - 8], [-17, d - 24]], '#6b4a2e', 1.8);
  zt2O(ctx, -17, d - 25, 1.9, 1.9, ZT_GOLD, true);
  zt2Fahne(ctx, -16, d - 24, 16, 9, '#c8452f', '#f1d48a', fr);
  zt2P(ctx, [[-24, d + 1], [-21, d - 12], [21, d - 12], [24, d + 1]], '#d8b765', true);
  zt2P(ctx, [[-21, d - 12], [21, d - 12], [21.6, d - 9], [-21.6, d - 9]], '#efd58c');
  for (const [q, w] of [[0, 23.6], [6, 22]]) for (let x = -w + 2; x < w; x += 3.9) zt2P(ctx, [[x - 1.8, d - q - 1], [x + 1.8, d - q - 1], [x, d - q + 4]], (x * 7 | 0) % 2 ? '#a98740' : '#c9a655');
  zt2Wache(ctx, -4, y - 4, 1);
  zt2Armbrust(ctx, 3, y - 5, 1);
  zt2Haende(ctx, -4, y - 4, 1);
  // Brüstung
  zt2F(ctx, -19, y - 1, 38, 11, '#8f6a45');
  for (let x = -19; x < 19; x += 5.4) zt2F(ctx, x, y - 1, 1.2, 11, '#5a3d26');
  zt2F(ctx, -20, y - 3, 40, 3.4, '#b48a5c');
  zt2F(ctx, -19, y + 8.4, 38, 2.4, '#5a3d26');
  ctx.strokeRect(-19, y - 3, 38, 13);
  for (const x of [-18, 18]) { zt2L(ctx, [[x, y + 2], [x, y - 8]], ZT2_RAND, 5); zt2L(ctx, [[x, y + 2], [x, y - 8]], '#8f6a45', 3); zt2O(ctx, x, y - 9, 2.4, 2.4, '#d0a876', true); }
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
  if (st === 2) mast(-15, y - 10, 46, '#6b4a2e', ZT_GOLD, '#c8452f', '#f1d48a', 17);
  else if (st === 3) mast(-17, y - 14, 48, '#6b4a2e', ZT_GOLD, '#c8452f', '#f1d48a', 20);
  else if (st === 4) mast(-13, y - 14, 58, '#3a3f47', '#c9ced6', '#8a2730', '#c9ced6', 23);
  zt2Wache(ctx, -5, y - 3, st);
  zt2Armbrust(ctx, 3, y - 5, st);
  zt2Haende(ctx, -5, y - 3, st);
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
  zt2Kanzel(ctx, y, S, '#a9bccf', st >= 5 ? ZT_GOLD : '#bfeaff', false);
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
  zt2Magierin(ctx, 26, y - 0.5, st, fr);
  zt2Kanzel(ctx, y, S, '#a9bccf', st >= 5 ? ZT_GOLD : '#bfeaff', true);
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
  zt2Kanzel(ctx, y, S, st >= 5 ? ZT_GOLD : '#6a6460', st >= 5 ? '#fff0c0' : '#ff9a3a', false);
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
    if (s < 0) zt2P(ctx, [[s * 17, y + 3], [s * 24, y - 1], [s * 26, y - 12], [s * 20, y - 21], [s * 21.4, y - 11], [s * 17, y - 5]], '#4a3c35', true);
    zt2P(ctx, [[s * 13, y - 13], [s * 19, y - 17], [s * 20, y - 25], [s * 15, y - 32], [s * 16, y - 24], [s * 12, y - 18]], '#3f332d', true);
  }
  if (st >= 3) zt2F(ctx, -20, y + 2, 40, 1.6, st >= 5 ? ZT_GOLD : '#8a5a2c');
  zt2Hueter(ctx, 27, y - 0.5, st, fr);
  zt2Kanzel(ctx, y, S, st >= 5 ? ZT_GOLD : '#6a6460', st >= 5 ? '#fff0c0' : '#ff9a3a', true);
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
  PROP_ART.zhtor = (ctx, pr) => { const R = zt2Roof(pr && pr.roof); if (R.gross) { for (const t of R.quer ? [0, 1] : [0, 2]) zt2Torhaus(ctx, R, t, 0, 1); } else zt2Tor(ctx, R, false); };
  // Teile des großen Tors (seit 16.58), nur für die 2D-Ansicht
  PROP_ART.zhtorh = (ctx, pr) => { ctx.translate(0, ZT2_TEIL[0][1]); zt2Torhaus(ctx, zt2Roof(pr && pr.roof), 0, 0, 1); };
  PROP_ART.zhtorv = (ctx, pr) => { ctx.translate(0, ZT2_TEIL[2][1]); zt2Torhaus(ctx, zt2Roof(pr && pr.roof), 2, 0, 1); };
  // Ausgang des Landes (seit 16.58)
  PROP_ART.zhausgang = zt2Ausgang;
  PROP_ART.zhausgangb = (ctx) => { ctx.translate(0, 40); zt2AusgangBoden(ctx); };
  PROP_ART.zhturm = (ctx, pr, fr) => {
    const R = zt2Roof(pr && pr.roof);
    ([zt2Pfeilturm, zt2Frostturm, zt2Feuerturm, zt2Wasser][R.ai] || zt2Pfeilturm)(ctx, R, fr | 0);
  };
  if (typeof PROP_BOUNDS !== 'undefined') {
    PROP_BOUNDS.zhmauer = { x: -16, y: -86, w: 32, h: 98 };
    PROP_BOUNDS.zhtor = { x: -18, y: -88, w: 36, h: 100 };
    PROP_BOUNDS.zhturm = { x: -36, y: -164, w: 78, h: 178 };
    PROP_BOUNDS.zhausgang = { x: -56, y: -108, w: 112, h: 114 };
    PROP_BOUNDS.zhausgangb = { x: -52, y: -2, w: 104, h: 66 };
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
    if (typ === 'zhtorh' || typ === 'zhtorv' || (typ === 'zhtor' && zt2Roof(pr.roof).gross)) {
      const R = zt2Roof(pr.roof);
      const teil = typ === 'zhtorh' ? 0 : typ === 'zhtorv' ? 2 : 1;
      const [B, dy] = ZT2_TEIL[teil];
      // vorn (Mauer West–Ost) bewegt sich nichts
      const [n, ri] = teil === 1 ? [0, 1] : zt2Stand(pr.tor || pr, R);
      return getSprite('p:zhtort' + teil + (n ? n + (ri > 0 ? 'p' : 'm') : '') + ':' + pr.roof, { x: B.x, y: B.y + dy, w: B.w, h: B.h }, (ctx) => { ctx.translate(0, dy); zt2Torhaus(ctx, R, teil, n / ZT2_SCHWUNG, ri); });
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
    const typ = o.worldObj === 'prop' ? o.prop.type : '';
    if (typ === 'zhausgang') {
      const p = game.player;
      if (!p || !game.running || p.dead) return false;
      const dy = feetY(p) - o.y;
      return Math.abs(p.x - o.x) < 56 && dy < -18 && dy > -104;
    }
    if (typ === 'zhtorh' || typ === 'zhtorv' || (typ === 'zhtor' && zt2Roof(o.prop.roof).gross)) {
      // großes Tor (seit 16.58): im Durchgang bleibt es ganz, dahinter scheint die Figur durch
      const p = game.player;
      const R = zt2Roof(o.prop.roof);
      if (!p || !game.running || p.dead || R.kap) return false;
      const T = o.prop.tor || o.prop;
      const dx = Math.abs(p.x - T.x);
      const dy = feetY(p) - (T.y - 8);
      if (R.quer) return typ === 'zhtor' && dx < 60 && dy < -20 && dy > -112;
      return dx < 28 && (typ === 'zhtorv' ? dy < 34 && dy > -84 : dy < -44 && dy > -150);
    }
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
// Das große Tor in einer Mauer von Nord nach Süd malen nur zhtorh und zhtorv (seit 16.58); an den Fackeln flackert Licht
if (typeof drawWorldObject === 'function') {
  const _zt2Malen = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    const typ = o.worldObj === 'prop' ? o.prop.type : '';
    const aus = typ === 'zhausgang' || typ === 'zhausgangb';
    if (typ !== 'zhtor' && typ !== 'zhtorh' && typ !== 'zhtorv' && !aus) return _zt2Malen(ctx, o);
    const R = aus ? { kap: false } : zt2Roof(o.prop.roof);
    if (!aus && !R.gross) return _zt2Malen(ctx, o);
    if (typ === 'zhtor' && !R.quer) return undefined;
    const t = (game && game.time) || 0;
    if (typ === 'zhausgang') {
      // steht die eigene Figur darin, wird das Licht vor ihr dünner: man sieht sie hindurchgehen
      const p = game.player;
      const nah = p ? clamp01(1.4 - Math.abs(p.x - o.x) / 34) * clamp01(1.6 - Math.abs(p.y - o.y + 12) / 32) : 0;
      zt2Schleier(ctx, o.x, o.y, t, 0.62 - 0.26 * nah);
    }
    // ohne den runden Schatten einfacher Bauten: er läge mitten im Durchgang
    const sp = propSprite(o.prop);
    const malen = (x0, x1, a) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(o.x + x0, o.y + sp.bounds.y, x1 - x0, sp.bounds.h);
      ctx.clip();
      ctx.globalAlpha *= a;
      ctx.drawImage(sp.img, o.x + sp.bounds.x, o.y + sp.bounds.y, sp.bounds.w, sp.bounds.h);
      ctx.restore();
    };
    if ((typ === 'zhtor' || typ === 'zhausgang') && occludesPlayer(o)) {
      // durchsichtig wird nur, wohinter die Figur steht: der Bogen oder einer der beiden Türme
      const dx = game.player.x - o.x;
      malen(-60, -28, dx < -16 ? 0.45 : 1);
      malen(-28, 28, Math.abs(dx) < 40 ? 0.45 : 1);
      malen(28, 60, dx > 16 ? 0.45 : 1);
    } else {
      ctx.save();
      if (occludesPlayer(o)) ctx.globalAlpha = 0.45;
      ctx.drawImage(sp.img, o.x + sp.bounds.x, o.y + sp.bounds.y, sp.bounds.w, sp.bounds.h);
      ctx.restore();
    }
    if (typ === 'zhausgang' && typeof glow === 'function') {
      glow(ctx, o.x, o.y - 26, 34, '#8fd0ff', 0.2 + 0.05 * Math.sin(t * 1.7));
      for (const q of [-1, 1]) glow(ctx, o.x + q * ZT2_AG.x, o.y - 39, 14, '#ffc35a', 0.34 + 0.05 * Math.sin(t * 9 + q * 2));
    }
    if (typ === 'zhtor' && !R.kap && typeof glow === 'function') {
      for (const q of [-1, 1]) glow(ctx, o.x + q * (R.st === 1 ? 32 : 38), o.y - 27, 13, R.st === 8 ? '#a870ff' : '#ff8a34', 0.3 + 0.08 * Math.sin(t * 11 + q * 2) + 0.05 * Math.sin(t * 17));
    }
    return undefined;
  };
}
