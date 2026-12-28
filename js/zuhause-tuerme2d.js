'use strict';
// Zuhause Teil 10 (16.54, docs/zuhause.md): Mauern, Tore, Türme und Wasserspender in der 2D-Ansicht – so hoch und mit
// denselben Merkmalen wie in 3D (zuhause-tuerme.js): Palisade mit Seilen, Zinnenmauern, Pfeiler an Ecken und Enden,
// Türme mit Krone, Wache und Armbrust, schwebendem Kristall oder Feuerschale, wehende Fahnen.
// - Ursprung am Fuß, Kachelmitte bei (0, -8): Kachel x −16 … 16, y −24 … 8. Höhen gehen nach oben (y kleiner).
// - Mauerstücke enden genau an der Kachelgrenze und tragen dort keinen Umriss, damit ein Zug ohne Striche durchläuft;
//   oben und unten malen sie ihren dunklen Rand selbst (Schlüssel „wall:v…“: der Bildbäcker umrandet nur links und rechts).
// - Pfeilturm und Wasserspender haben vier Bilder (Fahne, Funkeln), einmal gebacken und dann aus dem Speicher.
// - Frost- und Feuerturm (seit 16.70) malt der Zeichner aus den 3D-Modellen (ZT2W, weiter unten).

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
// Bollwerk (seit 16.70): angespitzte Bohlen vor dem Stein, zwei Eisenbänder mit Bolzen, Dornen darüber (wie ztBohlen in 3D)
function zt2Bohlen(ctx, x0, x1, yv, h) {
  const B = 16 / 3;
  for (let i = Math.floor(x0 / B); i * B < x1 - 0.2; i++) {
    const a = Math.max(x0, i * B);
    const e = Math.min(x1, (i + 1) * B);
    const k = (((i % 6) + 6) * 5) % 7;
    const y = yv - h + (k % 3) * 0.9;
    zt2P(ctx, [[a, yv], [a, y], [(a + e) / 2, y - 3.6], [e, y], [e, yv]], ZT_BOHLE[k % 4]);
    zt2F(ctx, a, y, 1.1, yv - y, lighter(ZT_BOHLE[k % 4], 0.16));
    zt2F(ctx, e - 0.9, y, 0.9, yv - y, '#241710');
    zt2P(ctx, [[a, y], [(a + e) / 2, y - 3.6], [e, y], [(a + e) / 2, y - 1.4]], '#8a6748');
  }
  for (const q of [0.24, 0.7]) {
    const y = yv - h * q;
    zt2F(ctx, x0, y - 1.8, x1 - x0, 3.6, '#2b2f36');
    zt2F(ctx, x0, y - 1.8, x1 - x0, 0.9, '#5a626d');
    for (const x of [-13.3, -8, -2.7, 2.7, 8, 13.3]) if (x > x0 && x < x1) zt2O(ctx, x, y + 0.3, 0.95, 0.95, '#a9b1bb');
  }
  for (const x of [-10.7, 0, 10.7]) if (x > x0 + 2 && x < x1 - 2) zt2P(ctx, [[x - 1.9, yv - h - 2.2], [x + 1.9, yv - h - 2.2], [x + 0.4, yv - h + 5.4]], '#b9c1cb', true);
}
// Schieferdach mit Eisenspitze: Mitte x, Traufe vorn y, halbe Breite B, Tiefe t, Höhe h
function zt2Schieferdach(ctx, x, y, B, t, h) {
  const c = '#465064';
  const f1 = y - t * 0.36 - h;
  const f2 = y - t * 0.64 - h;
  zt2P(ctx, [[x + B, y], [x, f1], [x, f2], [x + B, y - t]], darker(c, 0.24), true);
  zt2P(ctx, [[x - B, y], [x, f1], [x, f2], [x - B, y - t]], lighter(c, 0.2), true);
  zt2P(ctx, [[x - B, y], [x, f1], [x + B, y]], c, true);
  for (const q of [0.3, 0.58]) zt2L(ctx, [[x - B * (1 - q), y + (f1 - y) * q], [x + B * (1 - q), y + (f1 - y) * q]], darker(c, 0.26), 1);
  for (const q of t > 14 ? [f2, f1] : [f1]) zt2P(ctx, [[x - 1.5, q + 1], [x, q - 9], [x + 1.5, q + 1]], '#2b2f36', true);
}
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
  if (st === 3 || st === 5) {
    zt2F(ctx, x0, yv - H * 0.62, w, 2.4, S.h);
    zt2F(ctx, x0, yv - H * 0.62 + 2.4, w, 1.2, darker(S.s, 0.3));
  }
  if (st === 4) zt2Bohlen(ctx, x0, x1, yv - 1, H * 0.62);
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
          if (st === 4) {
            zt2P(ctx, [[s * w / 2, y - H + 3.4], [s * (w / 2 + 5.4), y - H + 6.4], [s * w / 2, y - H + 6.6]], '#b9c1cb', true);
            zt2P(ctx, [[x - 1.4, y - H - 2], [x, y - H - 8], [x + 1.4, y - H - 2]], '#2b2f36');
          }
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
  if (st === 4) zt2Bohlen(ctx, -B, B, yv - 1, H * 0.5);
  zt2Licht(ctx, -B, yv - H, B * 2, H);
  zt2F(ctx, -B - 1, yv - H, B * 2 + 2, 3, S.h);
  zt2F(ctx, -B - 1, yv - (st === 4 ? 2.6 : 6), B * 2 + 2, st === 4 ? 2.6 : 6, S.d);
  if (st >= 5) zt2F(ctx, -B, yv - H * 0.6, B * 2, 3, st === 5 ? ZT_GOLD : st === 8 ? '#a274ff' : st === 7 ? '#eef4fa' : '#23262c');
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-B, yv - H - 16, B * 2, H + 16);
  const o = yv - H;
  if (st === 2) {
    zt2P(ctx, [[-B, o - 3], [0, o - 21], [B, o - 3]], S.s, true);
    zt2P(ctx, [[-B + 1, o - 3.6], [0, o - 20], [0, o - 3.6]], S.h);
    zt2O(ctx, 0, o - 22, 3, 3, S.h, true);
  } else if (st <= 4) {
    for (const [x, y] of [[-7.6, o - 11], [7.6, o - 11], [-7.6, o + 1], [7.6, o + 1]]) {
      if (st === 4 && x < 0 && y > o) zt2Schieferdach(ctx, 0, o - 2, 7.6, 11, 15);
      zt2Zinne(ctx, x, y, st, S, y < o - 5);
    }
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
  if (st === 4) zt2Bohlen(ctx, x - b, x + b, yv - 1.4, 21);
  if (st === 4) for (const q of [47]) {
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
    if (st === 4) zt2Schieferdach(ctx, x, o - 2, b - 2.6, t - 5, 15);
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
  if (st === 4) for (const x of [-20, -10, 0, 10, 20]) {
    // Fallgitter, hochgezogen: die Zähne schauen unter dem Bogen heraus
    const y = yv - k - (s - k) * Math.sqrt(1 - (x / B) ** 2);
    zt2F(ctx, x - 1.3, y - 1, 2.6, 7, '#2b2f36');
    zt2P(ctx, [[x - 2, y + 5.4], [x + 2, y + 5.4], [x, y + 11]], '#8b939e', true);
  }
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
// Besatzung der Türme (seit 16.62 dieselben Leute wie in 3D, zuhause-besatzung.js): (x, y) Boden, etwa 32 hoch, Gesicht zum
// Betrachter
const zt2Arm = (ctx, pts, c, w = 3.4) => { zt2L(ctx, pts, ZT2_RAND, w + 1.8); zt2L(ctx, pts, c, w); };
// Fell entlang einer Linie: Zotteln der Länge l nach außen (Seite s = 1 oder -1 der Laufrichtung)
function zt2Fell(ctx, pts, l, s, c, c2, rand) {
  const Z = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const n = Math.max(1, Math.round(w / 2.1));
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const h = l * (0.78 + 0.44 * (((i * 3 + k) * 5) % 4) / 3);
      const p = (q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      const m = p(u);
      Z.push([p(k / n), [m[0] + ((b[1] - a[1]) / w) * h * s, m[1] - ((b[0] - a[0]) / w) * h * s + h * 0.18], p((k + 1) / n), (i + k) % 2 ? c : c2]);
    }
  }
  if (rand) for (const [a, m, b] of Z) zt2L(ctx, [a, m, b], ZT2_RAND, 2.2);
  for (const [a, m, b, f] of Z) zt2P(ctx, [a, m, b], f);
}
// Bart in Strähnen, unten gezackt; glut: Farbe der Spitzen
function zt2Bart(ctx, x, y, b, l, c, glut) {
  const P = [[x - b, y - 1.6]];
  const q = [0.56, 0.86, 1, 0.8, 0.6];
  q.forEach((h, i) => { P.push([x + b * (-0.84 + i * 0.42), y + l * h]); if (i < 4) P.push([x + b * (-0.62 + i * 0.42), y + l * Math.min(h, q[i + 1]) * 0.66]); });
  P.push([x + b, y - 1.6]);
  zt2P(ctx, P, c, darker(c, 0.62));
  if (glut) q.forEach((h, i) => { const u = x + b * (-0.84 + i * 0.42); zt2P(ctx, [[u - 0.9, y + l * h * 0.6], [u, y + l * h], [u + 0.9, y + l * h * 0.6]], glut); });
  for (const u of [-0.55, -0.1, 0.42]) zt2L(ctx, [[x + b * u, y - 0.6], [x + b * u * 0.92, y + l * 0.62]], lighter(c, 0.22), 0.8);
  for (const u of [-0.32, 0.2]) zt2L(ctx, [[x + b * u, y], [x + b * u * 0.9, y + l * 0.7]], darker(c, 0.24), 0.7);
}
// Augen: schmal, unter schweren Brauen
function zt2Augen(ctx, x, y, haar, iris = '#2b2320') {
  for (const q of [-2, 2]) {
    zt2F(ctx, x + q - 1, y - 0.9, 2, 1.3, '#f3ece0');
    zt2F(ctx, x + q - 0.3, y - 0.9, 1, 1.3, iris);
    zt2L(ctx, [[x + q - 1.5 * Math.sign(q) * -1, y - 1.9], [x + q - 1.3 * Math.sign(q), y - 1.3]], haar, 1);
  }
}
const ZT2_WACHE = [null,
  { arm: '#e9dcb8', hand: '#8a5a3c', schiene: '#5a3c28', hose: '#5b4532', stiefel: '#6e4526' },
  { arm: '#e9dcb8', hand: '#5e4028', schiene: '#5e4028', hose: '#5b4532', stiefel: '#6e4526' },
  { arm: '#96a2af', hand: '#aab6c2', schiene: '#cbd4dd', hose: '#98a4b1', stiefel: '#5a3d26' },
  { arm: '#454d59', hand: '#39404a', schiene: '#626d7b', hose: '#454d59', stiefel: '#25282e' },
  { arm: '#ecbb45', hand: '#d9a02e', schiene: '#2f62c8', hose: '#ecbb45', stiefel: '#9a6a2a' }];
// Schützen: Waldläufer, Armbruster, Burgwache, Festungswache, Königsgarde (die Hände malt zt2Haende vor der Armbrust)
function zt2Wache(ctx, x, y, st) {
  const C = ZT2_WACHE[st];
  // hinter dem Rücken: Umhang, Setzschild, Köcher
  if (st === 1) zt2P(ctx, [[x - 5, y - 18], [x - 9.6, y - 4], [x - 7.4, y - 5.4], [x - 5.6, y - 2.6], [x + 5, y - 2.6], [x + 7.4, y - 5.6], [x + 9, y - 4], [x + 5, y - 18]], '#3d5c28', true);
  if (st === 2) { zt2P(ctx, [[x - 10.4, y - 21], [x + 1, y - 22], [x + 1, y - 3], [x - 9.8, y - 4]], '#7d5433', true); zt2L(ctx, [[x - 7.4, y - 21], [x - 7, y - 4]], '#5a3a22', 0.9); zt2F(ctx, x - 9.8, y - 13.4, 3, 1.2, '#b9a27c'); }
  if (st === 5) { zt2P(ctx, [[x - 5.6, y - 19], [x - 9.8, y - 2.4], [x - 6, y - 4], [x + 6, y - 4], [x + 9.8, y - 2.4], [x + 5.6, y - 19]], '#d8c48c', true); zt2L(ctx, [[x - 9.4, y - 3.6], [x - 6, y - 5]], '#fff3cc', 1.2); }
  if (st !== 2) {
    zt2P(ctx, [[x - 9.8, y - 24.4], [x - 6.2, y - 25.6], [x - 4, y - 15], [x - 7, y - 14]], st >= 5 ? '#d9a02e' : '#6b4428', true);
    for (const [a, b] of [[-10.6, -28], [-8.8, -29.4], [-7, -28.6]]) { zt2L(ctx, [[x + a + 1.4, y - 24], [x + a, y + b]], '#e9dcb8', 0.9); zt2P(ctx, [[x + a - 1.2, y + b + 2.6], [x + a - 0.4, y + b - 1], [x + a + 1.4, y + b + 2.2]], st >= 5 ? '#3f78dc' : '#d23b2c', ZT2_RAND); }
  }
  // Beine und Stiefel
  for (const q of [-3, 3]) {
    zt2P(ctx, [[x + q - 2.4, y - 9], [x + q + 2.4, y - 9], [x + q + 2, y - 3], [x + q - 2, y - 3]], C.hose, ZT2_RAND);
    if (st === 3 || st === 5) zt2O(ctx, x + q, y - 5.4, 1.7, 1.5, lighter(C.hose, 0.3), ZT2_RAND);
    if (st === 4) for (const h of [4.4, 6]) zt2L(ctx, [[x + q - 1.9, y - h], [x + q + 1.9, y - h]], '#6b7684', 0.8);
    zt2P(ctx, [[x + q - 2.8, y], [x + q - 2.3, y - 4], [x + q + 2.3, y - 4], [x + q + 3, y]], C.stiefel, true);
    zt2L(ctx, [[x + q - 2.2, y - 3.6], [x + q + 2.2, y - 3.6]], lighter(C.stiefel, 0.3), 0.9);
  }
  const rumpf = (c) => zt2P(ctx, [[x - 4.8, y - 10], [x - 6.4, y - 17], [x - 4.2, y - 19.6], [x + 4.2, y - 19.6], [x + 6.4, y - 17], [x + 4.8, y - 10]], c, true);
  const k = y - 24.6;
  if (st === 1) {
    // Kittel mit Fransen, Leinenhemd, Lederweste mit Schnüren
    zt2P(ctx, [[x - 6.2, y - 4.4], [x - 4.8, y - 11.4], [x + 4.8, y - 11.4], [x + 6.2, y - 4.4], [x + 4, y - 5.6], [x + 2, y - 4], [x, y - 5.4], [x - 2, y - 4], [x - 4, y - 5.6]], '#6a4a2c', true);
    rumpf('#7a5634');
    zt2P(ctx, [[x - 1.8, y - 18], [x + 1.8, y - 18], [x + 1.4, y - 11], [x - 1.4, y - 11]], '#e9dcb8');
    for (const h of [16.6, 14.6, 12.6]) { zt2L(ctx, [[x - 1.8, y - h], [x + 1.6, y - h + 1.6]], '#4a301c', 0.8); zt2L(ctx, [[x + 1.8, y - h], [x - 1.6, y - h + 1.6]], '#4a301c', 0.8); }
    zt2F(ctx, x - 5, y - 11.6, 10, 1.8, '#4a301c');
    zt2F(ctx, x - 1.2, y - 11.8, 2.4, 2.2, '#c9a35a');
    zt2P(ctx, [[x + 2.4, y - 10.8], [x + 5.4, y - 10.6], [x + 5.2, y - 7.6], [x + 2.6, y - 7.6]], '#8a5e38', ZT2_RAND);
    // Gugel: Kragen mit Zacken, Kapuze, rotes Halstuch bis über die Nase
    zt2P(ctx, [[x - 4.6, y - 21], [x - 8, y - 16.6], [x - 6, y - 17], [x - 4.4, y - 14.6], [x - 2.2, y - 16.4], [x, y - 14], [x + 2.2, y - 16.4], [x + 4.4, y - 14.6], [x + 6, y - 17], [x + 8, y - 16.6], [x + 4.6, y - 21]], '#587f36', true);
    zt2P(ctx, [[x - 5.6, k + 4.6], [x - 6.6, k - 1.4], [x - 4.8, k - 6.2], [x - 0.6, k - 8.6], [x + 4.4, k - 7], [x + 6.6, k - 1.8], [x + 5.6, k + 4.6]], '#587f36', true);
    zt2P(ctx, [[x - 5.4, k - 1.6], [x - 3.8, k - 5.4], [x - 0.6, k - 7.2], [x - 1.6, k - 5.6], [x - 4, k - 1.4]], '#7ba34e');
    zt2P(ctx, [[x - 4.2, k + 3], [x - 4.4, k - 1.6], [x - 0.4, k - 5.4], [x + 4.4, k - 1.6], [x + 4.2, k + 3]], '#25331a');
    zt2P(ctx, [[x - 3.6, k + 2], [x - 3.6, k - 1], [x - 1.6, k - 2.8], [x + 1.6, k - 2.8], [x + 3.6, k - 1], [x + 3.6, k + 2]], '#8a5a3c');
    zt2Augen(ctx, x, k - 0.4, '#1f140e');
    zt2P(ctx, [[x - 3.9, k + 0.9], [x, k + 0.2], [x + 3.9, k + 0.9], [x + 3.4, k + 4.2], [x + 0.4, k + 6.6], [x - 3.2, k + 4.4]], '#cf2f2b', darker('#cf2f2b', 0.5));
    zt2L(ctx, [[x - 3, k + 2.6], [x + 0.4, k + 3.4], [x + 3, k + 2.4]], '#ee5a4c', 0.8);
    // rote Feder
    zt2P(ctx, [[x + 5, k - 4.4], [x + 7.6, k - 9], [x + 7, k - 13.4], [x + 5.2, k - 9.6]], '#d23b2c', ZT2_RAND);
    return;
  }
  if (st === 2) {
    // halb rot, halb leinen gesteppt, darunter die Taschen am Gürtel
    for (const [s, c] of [[-1, '#b8332b'], [1, '#e9dcb8']]) {
      zt2P(ctx, [[x, y - 11.4], [x + s * 4.8, y - 11.4], [x + s * 6.4, y - 4], [x, y - 4]], c, true);
      zt2P(ctx, [[x, y - 19.4], [x + s * 4.2, y - 19.6], [x + s * 6.4, y - 17], [x + s * 4.8, y - 10], [x, y - 10]], s < 0 ? c : '#b8332b', true);
      for (const h of [5.6, 7.6, 9.4]) zt2L(ctx, [[x + s * 0.6, y - h], [x + s * 5.6, y - h]], darker(c, 0.18), 0.7);
    }
    zt2F(ctx, x - 5, y - 11.4, 10, 1.9, '#5a3a22');
    zt2F(ctx, x - 1.2, y - 11.7, 2.4, 2.4, '#d8b25a');
    zt2P(ctx, [[x - 5.8, y - 10.4], [x - 2.4, y - 10.2], [x - 2.6, y - 6.6], [x - 5.8, y - 6.8]], '#7a5030', ZT2_RAND);
    // Kettenhaube
    zt2P(ctx, [[x - 4.8, k + 1], [x - 7, y - 16.4], [x - 3.4, y - 14.4], [x, y - 13.6], [x + 3.4, y - 14.4], [x + 7, y - 16.4], [x + 4.8, k + 1]], '#8f9aa6', true);
    for (let r = 0; r < 4; r++) for (let q = -4; q <= 4; q += 2) zt2F(ctx, x + q - 0.4 + (r % 2), y - 20.4 + r * 1.7, 0.9, 0.9, r % 2 ? '#5f6974' : '#c3ccd5');
    zt2O(ctx, x, k + 0.6, 4.4, 4.7, '#dda27a', ZT2_RAND);
    zt2Augen(ctx, x, k + 0.2, '#5e3618');
    zt2P(ctx, [[x - 0.9, k + 0.6], [x + 0.9, k + 0.6], [x + 1.3, k + 2.5], [x - 1.3, k + 2.5]], '#c4845e');
    // Schnauzbart
    zt2P(ctx, [[x, k + 2.2], [x - 3, k + 2.4], [x - 5.6, k + 5.4], [x - 4.6, k + 6], [x - 2.4, k + 4.4], [x, k + 3.8], [x + 2.4, k + 4.4], [x + 4.6, k + 6], [x + 5.6, k + 5.4], [x + 3, k + 2.4]], '#9a5a24', '#4c2a10');
    // Eisenhut mit breiter Krempe, Beule und Niete
    zt2P(ctx, [[x - 5, k - 2.6], [x - 4.6, k - 6], [x - 2, k - 8.4], [x + 2, k - 8.4], [x + 4.6, k - 6], [x + 5, k - 2.6]], '#a3aeba', true);
    zt2P(ctx, [[x - 4, k - 3.4], [x - 3.6, k - 5.8], [x - 1.4, k - 7.6], [x - 1.4, k - 3.4]], '#dde4ea');
    zt2P(ctx, [[x - 9, k - 0.6], [x - 5, k - 3.6], [x + 5, k - 3.6], [x + 9, k - 0.6], [x + 5, k - 1.2], [x - 5, k - 1.2]], '#b9c3cd', true);
    zt2L(ctx, [[x - 7.6, k - 1.4], [x - 4.6, k - 2.9], [x + 3, k - 2.9]], '#eef2f5', 0.8);
    zt2O(ctx, x + 2.4, k - 5.6, 1.1, 0.8, '#7f8a96');
    return;
  }
  if (st === 3) {
    // Schurz in Schachfeldern, Brigantine mit Nieten, orangefarbener Bart unter dem Visier
    zt2P(ctx, [[x - 6.4, y - 4.2], [x - 4.8, y - 11.4], [x + 4.8, y - 11.4], [x + 6.4, y - 4.2]], '#efe4c8', true);
    zt2P(ctx, [[x - 4.8, y - 11], [x, y - 11], [x, y - 7.8], [x - 5.5, y - 7.8]], '#b32a26');
    zt2P(ctx, [[x, y - 7.8], [x + 5.5, y - 7.8], [x + 6.2, y - 4.8], [x, y - 4.8]], '#b32a26');
    zt2L(ctx, [[x - 6, y - 4.8], [x + 6, y - 4.8]], '#e6b548', 1.3);
    rumpf('#93282a');
    for (const h of [17.4, 14.8, 12.2]) for (const q of [-3.6, -1.2, 1.2, 3.6]) zt2F(ctx, x + q - 0.45, y - h, 0.9, 0.9, '#f0c755');
    zt2F(ctx, x - 5, y - 11.4, 10, 1.8, '#5a3a22');
    zt2F(ctx, x - 1.2, y - 11.6, 2.4, 2.2, '#e6b548');
  } else if (st === 4) {
    // geschuppte Platten, roter Saum und rote Binde
    zt2P(ctx, [[x - 6.4, y - 4.4], [x - 4.8, y - 11.4], [x + 4.8, y - 11.4], [x + 6.4, y - 4.4]], '#4e5764', true);
    for (const h of [6.6, 8.6]) zt2L(ctx, [[x - 5.4, y - h], [x + 5.4, y - h]], '#76818f', 0.9);
    zt2L(ctx, [[x - 6.2, y - 4.9], [x + 6.2, y - 4.9]], '#c02a2e', 1.6);
    rumpf('#4e5764');
    for (const h of [12.6, 14.4, 16.2]) zt2L(ctx, [[x - 5, y - h], [x + 5, y - h]], '#76818f', 0.9);
    zt2F(ctx, x - 5, y - 11.6, 10, 1.9, '#2a2320');
    zt2P(ctx, [[x - 1.8, y - 11.2], [x + 1.8, y - 11.2], [x + 2.2, y - 3], [x + 0.6, y - 4.2], [x - 1, y - 2.4], [x - 2, y - 4]], '#c02a2e', '#5a1014');
  } else {
    // goldene Schienen, blauer Saum, Wappenrock und Stein auf der Brust
    zt2P(ctx, [[x - 6.4, y - 4.2], [x - 4.8, y - 11.4], [x + 4.8, y - 11.4], [x + 6.4, y - 4.2]], '#ecbb45', true);
    for (const h of [6.8, 8.8]) zt2L(ctx, [[x - 5.4, y - h], [x + 5.4, y - h]], '#fff0b8', 0.9);
    zt2L(ctx, [[x - 6.2, y - 4.8], [x + 6.2, y - 4.8]], '#2f62c8', 1.6);
    rumpf('#ecbb45');
    zt2P(ctx, [[x - 5.8, y - 16.8], [x - 4.2, y - 18.6], [x + 5, y - 11.6], [x + 4.8, y - 10.2], [x + 2.6, y - 10.2]], '#2f62c8');
    zt2F(ctx, x - 5, y - 11.6, 10, 1.9, '#fff0b8');
    zt2P(ctx, [[x - 2, y - 11.2], [x + 2, y - 11.2], [x + 2.2, y - 3.4], [x + 0.8, y - 4.6], [x, y - 2.8], [x - 0.8, y - 4.6], [x - 2.2, y - 3.4]], '#2f62c8', '#143074');
    zt2O(ctx, x, y - 14.4, 1.4, 1.4, '#9fe6ff', '#7a5410');
  }
  // Schulterstücke, darüber Kragen aus Fell (4) oder Hermelin (5)
  const sch = st === 3 ? ['#a3aeba', '#e6b548'] : st === 4 ? ['#59636f', '#8f9aa8'] : ['#f0c14a', '#fff0b8'];
  for (const q of [-1, 1]) {
    zt2P(ctx, [[x + q * 3.4, y - 19.2], [x + q * 6.8, y - 20], [x + q * 9.6, y - 17.4], [x + q * 9.4, y - 14], [x + q * 4.6, y - 14.6]], sch[0], true);
    zt2L(ctx, [[x + q * 4.4, y - 17.2], [x + q * 9.2, y - 16.6]], sch[1], 1);
    zt2L(ctx, [[x + q * 4.8, y - 15.2], [x + q * 9, y - 14.8]], sch[1], 1);
  }
  if (st >= 4) {
    const K = [[x - 7.6, y - 17.4], [x - 4, y - 15.6], [x, y - 15], [x + 4, y - 15.6], [x + 7.6, y - 17.4]];
    zt2P(ctx, [[x - 4.4, y - 21.6], [x - 8, y - 17.6], ...K, [x + 8, y - 17.6], [x + 4.4, y - 21.6]], st === 4 ? '#a79c8e' : '#fbf6ea', st === 4 ? null : ZT2_RAND);
    if (st === 4) { zt2Fell(ctx, K.slice().reverse(), 3, -1, '#b9ada0', '#8e8478', true); zt2Fell(ctx, [[x - 5.6, y - 20], [x, y - 18], [x + 5.6, y - 20]].reverse(), 2.2, -1, '#d2c8ba', '#a79c8e'); }
    else for (const [a, b] of [[-5.4, -18.2], [-2.6, -16.8], [0.4, -16.4], [3.2, -17], [5.8, -18.4]]) zt2F(ctx, x + a - 0.5, y + b, 1, 1.7, '#22252c');
  }
  if (st === 3) {
    zt2Bart(ctx, x, k + 3, 4.4, 6.8, '#c4591f');
    // Büsche rot und weiß, runder Helm mit Sehschlitz und Atemlöchern
    for (const [c, P] of [['#efe4c8', [[1.4, -7.4], [4.4, -13.4], [7.8, -13], [5.6, -10.6], [3.4, -6.8]]], ['#c92f2a', [[0.6, -7.6], [-0.6, -14], [-5.4, -15.4], [-9.4, -11.2], [-6, -11.8], [-3, -10.8], [-1.8, -7]]], ['#e2493c', [[1.6, -7.6], [2.4, -15.6], [-1.8, -16.6], [-3.6, -14.4], [-0.6, -12.6], [-0.4, -7.4]]]]) zt2P(ctx, P.map(([a, b]) => [x + a, k + b]), c, ZT2_RAND);
    zt2P(ctx, [[x - 5.6, k + 2.6], [x - 5.8, k - 2.4], [x - 4.4, k - 6], [x - 1.6, k - 8], [x + 1.6, k - 8], [x + 4.4, k - 6], [x + 5.8, k - 2.4], [x + 5.6, k + 2.6], [x + 2.6, k + 4], [x - 2.6, k + 4]], '#a9b4c0', true);
    zt2P(ctx, [[x - 4.8, k - 2.2], [x - 3.6, k - 5.4], [x - 1.2, k - 7], [x - 1.4, k - 2.2]], '#e2e8ee');
    zt2L(ctx, [[x, k - 7.6], [x, k - 1.4]], '#7f8a96', 0.9);
    zt2F(ctx, x - 5.2, k - 1.2, 10.4, 1.5, '#14110f');
    zt2F(ctx, x - 5.2, k - 2.2, 10.4, 0.9, '#d9e0e7');
    for (const q of [-2.8, -1.2, 1.2, 2.8]) zt2F(ctx, x + q - 0.4, k + 1.4, 0.8, 1.2, '#3a4048');
    for (const q of [-1, 1]) zt2O(ctx, x + q * 5.6, k - 0.4, 1.2, 1.2, '#e6b548', ZT2_RAND);
    return;
  }
  if (st === 4) {
    // Topfhelm mit schwarzem Schlitz, darüber der Wolfskopf mit Ohren, Schnauze und Zähnen
    zt2P(ctx, [[x - 5.4, k + 4.4], [x - 5.8, k - 2.6], [x - 4.4, k - 6], [x + 4.4, k - 6], [x + 5.8, k - 2.6], [x + 5.4, k + 4.4], [x, k + 6]], '#56616f', true);
    zt2P(ctx, [[x - 4.8, k + 3.4], [x - 5, k - 0.6], [x - 1.8, k - 0.6], [x - 1.6, k + 4.6]], '#7b8796');
    zt2F(ctx, x - 5, k - 1.4, 10, 1.9, '#0d0c0e');
    zt2F(ctx, x - 0.9, k - 1.4, 1.8, 6.2, '#0d0c0e');
    for (const q of [-2.6, 2.6]) zt2F(ctx, x + q - 0.5, k - 0.9, 1.1, 0.8, '#ffb04a');
    zt2P(ctx, [[x - 7.4, k + 3], [x - 7, k - 4], [x - 6.4, k - 11.4], [x - 3.2, k - 8.4], [x + 3.2, k - 8.4], [x + 6.4, k - 11.4], [x + 7, k - 4], [x + 7.4, k + 3], [x + 5.2, k + 0.6], [x + 4.8, k - 2.6], [x + 2, k - 3], [x, k - 1.6], [x - 2, k - 3], [x - 4.8, k - 2.6], [x - 5.2, k + 0.6]], '#8f867d', true);
    for (const q of [-1, 1]) zt2P(ctx, [[x + q * 5.8, k - 9.6], [x + q * 3.8, k - 7.8], [x + q * 5.6, k - 6.4]], '#4b433d');
    zt2P(ctx, [[x - 2.4, k - 7.6], [x + 2.4, k - 7.6], [x + 1.6, k - 3.4], [x, k - 2.2], [x - 1.6, k - 3.4]], '#c9beb0');
    zt2F(ctx, x - 1.1, k - 3.6, 2.2, 1.4, '#1a1614');
    for (const q of [-1, 1]) { zt2F(ctx, x + q * 3.2 - 0.7, k - 6.2, 1.4, 0.9, '#1a1614'); zt2P(ctx, [[x + q * 4.6, k - 2.8], [x + q * 3.8, k - 0.6], [x + q * 3, k - 2.8]], '#f4ecd8'); }
    return;
  }
  // Königsgarde: Federbusch, Flügel, offener Helm, blonder Bart
  for (const [c, P] of [['#fbf6ea', [[1, -8], [3.4, -16.4], [6, -17], [5.2, -12.4], [2.8, -7.6]]], ['#2456b8', [[0, -8], [-1.4, -15.6], [-6.6, -17.6], [-11, -11.4], [-7, -13], [-3.6, -11.6], [-1.8, -7.6]]], ['#3f78dc', [[1, -8], [1.6, -18.4], [-3.4, -19.6], [-6.6, -16.8], [-1.8, -14.4], [-0.8, -8]]]]) zt2P(ctx, P.map(([a, b]) => [x + a, k + b]), c, ZT2_RAND);
  for (const q of [-1, 1]) {
    zt2P(ctx, [[x + q * 4.8, k - 1], [x + q * 10.6, k - 11.4], [x + q * 9.8, k - 7], [x + q * 9.4, k - 4.2], [x + q * 8, k - 1.6], [x + q * 5.4, k + 0.8]], '#fbf8f0', true);
    zt2P(ctx, [[x + q * 9.1, k - 8.8], [x + q * 10.6, k - 11.4], [x + q * 9.9, k - 7.4]], '#7fb4f0');
    zt2L(ctx, [[x + q * 6, k - 1], [x + q * 9.4, k - 7]], '#b9c6d8', 0.8);
  }
  zt2O(ctx, x, k + 0.4, 4.6, 5, '#e6b48e', ZT2_RAND);
  zt2Bart(ctx, x, k + 3, 4, 4.4, '#cf8f3c');
  zt2Augen(ctx, x, k + 0.2, '#a8702c', '#2f62c8');
  zt2P(ctx, [[x, k + 2.6], [x - 3, k + 4.2], [x - 0.4, k + 3.8], [x + 0.4, k + 3.8], [x + 3, k + 4.2]], '#b87630');
  zt2P(ctx, [[x - 5.6, k + 3.8], [x - 5.8, k - 2], [x - 4.4, k - 6], [x - 1.6, k - 8.2], [x + 1.6, k - 8.2], [x + 4.4, k - 6], [x + 5.8, k - 2], [x + 5.6, k + 3.8], [x + 3.9, k + 2.8], [x + 3.9, k - 1.8], [x + 0.8, k - 1.8], [x + 0.7, k + 1.8], [x - 0.7, k + 1.8], [x - 0.8, k - 1.8], [x - 3.9, k - 1.8], [x - 3.9, k + 2.8]], '#ecb93e', true);
  zt2P(ctx, [[x - 4.6, k - 3], [x - 3.6, k - 5.6], [x - 1.2, k - 7.2], [x - 1.4, k - 3]], '#fff0b8');
  zt2F(ctx, x - 5.4, k - 3, 10.8, 1.2, '#fff0b8');
  zt2O(ctx, x, k - 4.2, 1.2, 1.4, '#8fe0ff', '#7a5410');
}
// Arme und Hände am Schaft der Armbrust
function zt2Haende(ctx, x, y, st) {
  const C = ZT2_WACHE[st];
  for (const [q, hx, hy, ex, ey] of [[-1, x + 3.4, y - 11.4, x - 7, y - 10.4], [1, x + 9.6, y - 10, x + 8.4, y - 13.4]]) {
    zt2Arm(ctx, [[x + q * (st >= 3 ? 7 : 6.2), y - 15], [ex, ey], [hx, hy]], C.arm);
    if (st <= 2) for (const u of [0.35, 0.7]) zt2L(ctx, [[x + q * 6.2 + (ex - x - q * 6.2) * u - 1.4, y - 15 + (ey - y + 15) * u], [x + q * 6.2 + (ex - x - q * 6.2) * u + 1.4, y - 15 + (ey - y + 15) * u]], '#c4b48c', 0.8);
    zt2L(ctx, [[ex + (hx - ex) * 0.22, ey + (hy - ey) * 0.22], [ex + (hx - ex) * 0.74, ey + (hy - ey) * 0.74]], C.schiene, 3.4);
    for (const u of [0.32, 0.6]) zt2L(ctx, [[ex + (hx - ex) * u, ey + (hy - ey) * u - 1.6], [ex + (hx - ex) * u, ey + (hy - ey) * u + 1.6]], lighter(C.schiene, 0.35), 0.8);
    zt2O(ctx, hx, hy, 2.1, 2, C.hand, true);
    zt2L(ctx, [[hx - 1.2, hy - 0.2], [hx + 1.2, hy - 0.2]], darker(C.hand, 0.35), 0.6);
  }
}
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
// Gedrehter Turm (seit 16.66): rq 0 Tür vorn, 1 rechts, 2 hinten, 3 links. Von der Seite sieht man Tür und Banner nur als schmale Kante
const zt2Seite = (rq) => (rq === 1 ? 1 : rq === 3 ? -1 : 0);
function zt2TuerSeite(ctx, y, S, s, B) {
  zt2P(ctx, [[s * (B - 1), y], [s * (B - 1), y - 14], [s * (B + 1.4), y - 13], [s * (B + 2.6), y - 9], [s * (B + 2.6), y]], S.h, true);
  zt2F(ctx, s > 0 ? B + 0.6 : -B - 2, y - 9.4, 1.4, 9, '#7a5230');
  zt2P(ctx, [[s * (B + 1), y - 0.4], [s * (B + 5.6), y - 0.4], [s * (B + 5.6), y + 2.2], [s * (B - 1), y + 2.2]], S.d, true);
}
function zt2BannerSeite(ctx, y, s, B, tuch, saum) {
  zt2P(ctx, [[s * (B - 0.4), y], [s * (B + 2.4), y + 0.6], [s * (B + 3), y + 17], [s * (B - 0.4), y + 18.6]], tuch, saum);
  zt2F(ctx, s > 0 ? B - 1 : -B - 3.2, y - 1.6, 4.2, 2.8, saum);
}
function zt2Scharte(ctx, x, y, S, c = '#1c1a18') {
  zt2F(ctx, x - 3, y - 6, 6, 12, S.h);
  zt2F(ctx, x - 1.2, y - 4.6, 2.4, 9.2, c);
  zt2L(ctx, [[x - 3, y + 6], [x - 3, y - 6], [x + 3, y - 6], [x + 3, y + 6], [x - 3, y + 6]], darker(S.s, 0.45), 1);
}
// Banner mit Zeichen: 0 Pfeil, 1 Schneeflocke, 2 Flamme
function zt2Banner(ctx, y, tuch, saum) {
  zt2P(ctx, [[-6, y], [6, y], [6, y + 19], [0, y + 14.5], [-6, y + 19]], tuch, saum);
  zt2F(ctx, -7.4, y - 1.6, 14.8, 3, saum);
  const c = '#f6f2e4';
  zt2L(ctx, [[0, y + 4], [0, y + 13]], c, 1.6);
  zt2P(ctx, [[-2.6, y + 6.4], [0, y + 2.4], [2.6, y + 6.4]], c);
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
function zt2Ruine(ctx, S, st) {
  // hinten stehen gebliebene Wand, vorn Stumpf, dazwischen Schutt
  zt2Werk(ctx, -15, -44, 9, 34, S, 9, 6, 3);
  zt2L(ctx, [[-15, -10], [-15, -44], [-11, -47], [-9, -41], [-6, -39], [-6, -10]], ZT2_RAND, 1.2);
  zt2Werk(ctx, -6, -34, 13, 22, S, 9, 6, 4);
  zt2L(ctx, [[-6, -34], [0, -37], [4, -32], [7, -30], [7, -12]], ZT2_RAND, 1.2);
  zt2Kasten(ctx, 6, -20, 9, 14, 4, S);
  zt2F(ctx, -13, -16, 26, 8, '#2a211c');
  zt2Splitter(ctx, -2, -13, 0.5);
  zt2Splitter(ctx, 4, -11, -0.6);
  zt2Kasten(ctx, -15, -8, 30, 11, 4, S);
  zt2Brocken(ctx, S, [[-12, 8, 4.4], [2, 9, 3.6], [13, 7, 5], [6, -10, 4], [-6, -9, 3.4]]);
  if (st >= 3) zt2P(ctx, [[8, 9], [14, -5], [22, 6]], st === 3 ? ZT_ZIEGEL : st === 4 ? '#3d4654' : ZT_BLAU, true);
}
function zt2Holzturm(ctx, R, fr, rq = 0) {
  const H = zt2PH(0, 1);
  if (R.kap) return zt2Schutt(ctx, 1);
  const y = 4 - H;
  const leiter = (x0, y0, y1, c) => {
    for (const x of [-3, 3]) zt2L(ctx, [[x0 + x, y0], [x0 + x, y1]], c, 1.6);
    for (let q = 6; q < H - 4; q += 7) zt2L(ctx, [[x0 - 3, y0 - q], [x0 + 3, y0 - q]], c, 1.4);
  };
  // von hinten steht die Leiter jenseits der Beine
  if (rq === 2) leiter(0, -5, y - 4, '#94714a');
  const bein = (x0, y0, x1, y1) => { zt2L(ctx, [[x0, y0], [x1, y1]], ZT2_RAND, 6); zt2L(ctx, [[x0, y0], [x1, y1]], '#8f6a45', 4); zt2L(ctx, [[x0 - 1, y0], [x1 - 1, y1]], '#b48a5c', 1.3); };
  bein(-11, -14, -9, y - 6);
  bein(11, -14, 9, y - 6);
  for (const [a, b] of [[0, 0.5], [0.5, 1]]) for (const s of [-1, 1]) {
    zt2L(ctx, [[s * 13, 4 - H * a], [-s * 12, 4 - H * b]], ZT2_RAND, 4);
    zt2L(ctx, [[s * 13, 4 - H * a], [-s * 12, 4 - H * b]], '#6f5132', 2.4);
  }
  zt2L(ctx, [[-13, 4 - H * 0.5], [13, 4 - H * 0.5]], '#5a3d26', 3.4);
  if (!rq) leiter(0, 4, y, '#c9a271');
  bein(-14, 4, -12, y);
  bein(14, 4, 12, y);
  const ls = zt2Seite(rq);
  if (ls) {
    // Leiter von der Seite: ein Holm, die Sprossen als Köpfe
    zt2L(ctx, [[ls * 18.6, 3], [ls * 16, y]], ZT2_RAND, 4);
    zt2L(ctx, [[ls * 18.6, 3], [ls * 16, y]], '#c9a271', 2.2);
    for (let q = 6; q < H; q += 7) zt2O(ctx, ls * (18.6 - (2.6 * q) / H), 4 - q, 1.1, 1.1, '#7d5a36');
  }
  // Plattform
  zt2F(ctx, -19, y - 13, 38, 16, '#a37a4c');
  for (let x = -14; x < 19; x += 5) zt2F(ctx, x, y - 13, 1, 13, '#7d5a36');
  ctx.strokeStyle = ZT2_RAND;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-19, y - 13, 38, 16);
  // Schutzdach aus Stroh über der hinteren Hälfte (seit 16.60 wie in 3D), auf zwei Stützen mit Streben
  const d = y - 45;
  for (const x of [-16, 16]) { zt2L(ctx, [[x, y - 9], [x, d]], ZT2_RAND, 5); zt2L(ctx, [[x, y - 9], [x, d]], '#8f6a45', 3); zt2L(ctx, [[x, d + 9], [x * 0.5, d]], '#6f5132', 2); }
  const mx = rq > 1 ? 17 : -17;
  zt2L(ctx, [[mx, d - 8], [mx, d - 24]], ZT2_RAND, 3.4);
  zt2L(ctx, [[mx, d - 8], [mx, d - 24]], '#6b4a2e', 1.8);
  zt2O(ctx, mx, d - 25, 1.9, 1.9, ZT_GOLD, true);
  zt2Fahne(ctx, mx + 1, d - 24, 16, 9, '#c8452f', '#f1d48a', fr);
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
function zt2Pfeilturm(ctx, R, fr, rq = 0) {
  const st = R.st;
  if (st === 1) return zt2Holzturm(ctx, R, fr, rq);
  const S = ztStufe(st);
  if (R.kap) return zt2Ruine(ctx, S, st);
  const H = zt2PH(0, st);
  const rund = st === 2;
  const B = rund ? 14 : 15;
  const K = rund ? 20 : 21;
  const y = 5 - H;
  const ls = zt2Seite(rq);
  const [tuch, saum] = st === 4 ? ['#8a2730', '#c9ced6'] : [ZT_BLAU, ZT_GOLD];
  if (ls) {
    zt2TuerSeite(ctx, 4, S, ls, B);
    if (st >= 4) zt2BannerSeite(ctx, y + 18, ls, B, tuch, saum);
  }
  zt2Schaft(ctx, 5, B, H, S, rund, st);
  if (!rq) zt2Tuer(ctx, 4, S);
  else zt2Scharte(ctx, 0, 5 - H * 0.24, S);
  if (rund) {
    // Efeu
    for (const [x, q, r] of [[10, 5, 5], [12, 12, 4], [8, 17, 3.4], [12, 21, 2.6], [-12, 4, 4]]) zt2O(ctx, rq > 1 ? -x : x, 3 - q, r, r * 0.9, q % 2 ? '#4f7f3a' : '#3f6d31', '#2a4a22');
    zt2Scharte(ctx, 0, 5 - H * 0.7, S);
  } else {
    if (rq) {
      // an den Seiten von Stufe 3 blaue Scheiben, hinten eine Scharte
      if (st === 3 && ls) { zt2O(ctx, 0, y + 25, 5.4, 5.4, '#2f62c0', '#f1d48a'); zt2F(ctx, -2.6, y + 24.2, 5.2, 1.7, '#f6f2e4'); }
      else zt2Scharte(ctx, 0, y + 25, S);
      if (st === 5) { zt2F(ctx, -B - 1, 5 - H * 0.5, B * 2 + 2, 3, ZT_GOLD); zt2F(ctx, -B - 1.6, -1, B * 2 + 3.2, 1.6, ZT_GOLD); }
    } else if (st === 3) {
      // Wappenscheibe mit Pfeil
      zt2O(ctx, 0, y + 25, 6.4, 6.4, '#d94f2f', '#f1d48a');
      zt2L(ctx, [[0, y + 21.4], [0, y + 29]], '#f6f2e4', 1.6);
      zt2P(ctx, [[-2.6, y + 24], [0, y + 20.4], [2.6, y + 24]], '#f6f2e4');
    } else {
      zt2Banner(ctx, y + 18, tuch, saum);
      if (st === 5) { zt2F(ctx, -B - 1, 5 - H * 0.5, B * 2 + 2, 3, ZT_GOLD); zt2F(ctx, -B - 1.6, -1, B * 2 + 3.2, 1.6, ZT_GOLD); }
    }
  }
  const dach = st === 3 ? ZT_ZIEGEL : st === 4 ? '#3d4654' : ZT_BLAU;
  const kn = st === 4 ? '#c9ced6' : ZT_GOLD;
  const kappe = st === 5 ? ZT_GOLD : null;
  // hintere Erker, Krone, Fahnen, Wache, vordere Zinnen, vordere Erker
  // Ecken mit Erker (x rechts, z vorn), mitgedreht: hinten kommen sie vor der Krone, vorn danach
  const ecken = (st === 3 ? [[1, -1]] : st === 4 ? [[-1, -1], [1, -1]] : st === 5 ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : []).map(([x, z]) => (rq === 1 ? [z, -x] : rq === 2 ? [-x, -z] : rq === 3 ? [-z, x] : [x, z]));
  for (const [x, z] of ecken) if (z < 0) zt2Erker(ctx, x * (st === 3 ? 19 : 20), y - 8, S, dach, kn);
  const mast = (x, yy, h, c, k, tuch, saum, l) => { zt2L(ctx, [[x, yy], [x, yy - h]], ZT2_RAND, 3.4); zt2L(ctx, [[x, yy], [x, yy - h]], c, 1.8); zt2O(ctx, x, yy - h - 1, 2, 2, k, true); zt2Fahne(ctx, x + 1, yy - h + 1, l, 10, tuch, saum, fr); };
  zt2Krone(ctx, y, K, 17, S, st, rund, false, kappe);
  // der Fahnenmast steht hinten links: gedreht vorn links, vorn rechts, hinten rechts
  const mv = rq === 1 || rq === 2 ? 11 : 0;
  const ms = rq > 1 ? -1 : 1;
  const fahne = () => {
    if (st === 2) mast(-15 * ms, y - 10 + mv, 46, '#6b4a2e', ZT_GOLD, '#c8452f', '#f1d48a', 17);
    else if (st === 3) mast(-17 * ms, y - 14 + mv, 48, '#6b4a2e', ZT_GOLD, '#c8452f', '#f1d48a', 20);
    else if (st === 4) mast(-13 * ms, y - 14 + mv, 58, '#3a3f47', '#c9ced6', '#8a2730', '#c9ced6', 23);
  };
  if (!mv) fahne();
  zt2Wache(ctx, -5, y - 3, st);
  zt2Armbrust(ctx, 3, y - 5, st);
  zt2Haende(ctx, -5, y - 3, st);
  if (mv) fahne();
  zt2Krone(ctx, y, K, 17, S, st, rund, true, kappe);
  if (st === 5) {
    for (const s of [-1, 1]) {
      zt2Fahne(ctx, s * 20 + 1, y - 60, 15, 9, '#2f5db0', '#f1d48a', fr + (s > 0 ? 1 : 0));
      zt2L(ctx, [[s * 20, y - 48], [s * 20, y - 61]], '#c99a2e', 1.8);
    }
  }
  for (const [x, z] of ecken) if (z > 0) zt2Erker(ctx, x * 21, y + 8, S, dach, kn, st === 5 ? 0.86 : 0.94);
  if (R.dmg) zt2TurmSchaden(ctx, S, H);
  return undefined;
}
// --- Frost- und Feuerturm (seit 16.70) ---------------------------------------------------------------------------------------
// Bis 16.69 von Hand gemalt und in allen fünf Formen fast gleich. Jetzt malt sie der Zeichner der Bauleute (zuhause-bauleute2d.js) aus
// denselben Modellen wie in 3D (zuhause-tuerme.js), je Form und Seite einmal. Flammen bzw. Kristall und die Figur liegen als eigene
// kleine Bilder darüber; was vom Turm davorsteht, verdeckt sie. zt2wHol malt neue Bilder nach und nach
const ZT2W = { roh: new Map(), fig: new Map(), tief: new Map(), welt: false };
const ZT2W_R = 8; // Blickrichtungen der Figur
const ZT2W_F = 4; // Bilder der Flammen
const ZT2W_K = [0, 8, 8, 8, 8, 14]; // Bilder der kreisenden Splitter je Form
const zt2wMat = (rq) => zqMat(rq, zqForm('zhturm', '', 0));
function zt2wRoh(roof) {
  let r = ZT2W.roh.get(roof);
  if (r) return r;
  ZT_2D.an = true; // mit Fugen als Formen (ztFugen)
  try { r = b2Roh((b) => PROP3.zhturm(b, placeAt(0, 0, 0), { type: 'zhturm', roof, x: 0 })).R; } finally { ZT_2D.an = false; }
  ZT2W.roh.set(roof, r);
  return r;
}
// Flamme als flaches Bild zur Kamera: rot, davor orange, davor gelb; Höhe 1, halbe Breite etwa 0,5. f Bild, v Spielart
const zt2wFlammeGeo = (f, v) => geo3(`zt2wfl${f},${v}`, () => {
  const [P, N, F, I] = [[], [], [], []];
  const zunge = (x0, w, xt, h, z, farbe, ph) => {
    const c = new THREE.Color(farbe);
    const o = P.length / 3;
    const T = [[0, 0.62], [0.12, 0.94], [0.28, 1], [0.46, 0.8], [0.66, 0.5], [0.84, 0.24], [1, 0]];
    for (const [u, k] of T) {
      const x = x0 + (xt - x0) * u ** 1.5 + 0.075 * u * Math.sin(u * 5 + ph);
      for (const s of [-1, 1]) { P.push(x + s * w * k, h * u, z); N.push(0, 0, 1); F.push(c.r, c.g, c.b); }
    }
    for (let i = 0; i + 1 < T.length; i++) { const q = o + i * 2; I.push(q, q + 1, q + 3, q, q + 3, q + 2); }
  };
  const ph = (f / ZT2W_F) * Math.PI * 2 + v * 1.7;
  const [a, b, c] = [Math.sin(ph), Math.sin(ph + 2.1), Math.sin(ph + 4.2)];
  for (const [farbe, z, w, h] of [['#e8481a', 0, 1, 1], ['#ff9a2e', 0.012, 0.74, 0.76], ['#ffe9a0', 0.024, 0.44, 0.5]]) {
    zunge(0, 0.34 * w, 0.05 * a, h * (0.95 + 0.05 * b), z, farbe, ph);
    zunge(-0.22 * w, 0.2 * w, -0.34 * w + 0.05 * b, h * (0.62 + 0.09 * c), z, farbe, ph + 1.3);
    zunge(0.23 * w, 0.19 * w, 0.36 * w + 0.05 * c, h * (0.56 + 0.1 * a), z, farbe, ph + 2.6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(F, 3));
  g.setIndex(I);
  return g;
});
// was sich bewegt: Flammen der Schale und der Becken, Drachenfeuer; Kristall mit Splittern. M: Lage des Turms
function zt2wBewegt(b, M, ai, st, f, dmg) {
  const H = ZT_PH[ai][st];
  const g = zqForm('zhturm', '', 0).g;
  if (ai === 1) {
    const KL = ZT_KRISTALL[st];
    const y = H + 0.42 + KL;
    const E = kristallPal3(...ZT_EIS);
    kristall3(b, ztLage(M, [0, y - KL * 0.42, 0], [0, 0.35, 0]), 0.17 + st * 0.012, +(KL * 0.84).toFixed(3), E, { v: 2, both: true, tip: 1.7, tipLow: 1 });
    if (ztHatZier(1, st)) { ztZier3(b, new THREE.Matrix4().multiplyMatrices(M, ztLage(new THREE.Matrix4(), [0, H, 0], [0, (f / ZT2W_K[st]) * Math.PI * 2, 0])), 1, st, 0, dmg); return; }
    const n = 3 + (st > 3 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const a = ((i + f / ZT2W_K[st]) / n) * Math.PI * 2;
      kristall3(b, ztLage(M, [Math.cos(a) * 0.44, y - 0.05 + 0.1 * Math.sin(a * n), Math.sin(a) * 0.44], [0.4, -a, 0.3]), 0.045, 0.1, E, { v: i & 3, both: true, tip: 1.8, tipLow: 1.4, lod: 1 });
    }
    return;
  }
  const v = new THREE.Vector3();
  const flamme = (x, y, z, w, h, i) => {
    v.set(x, y, z).applyMatrix4(M);
    b.add(zt2wFlammeGeo((f + i * 3) % ZT2W_F, i & 3), null, { p: [v.x, v.y, v.z], s: [w * g, h * g, 1], mat: 'glow' });
  };
  const R0 = ZT_SCHALE[st];
  flamme(0, H + 0.42, 0, R0 * 1.95, R0 * 3, 0);
  ztZierOrte(st, dmg).forEach(([x, y, z, q], i) => flamme(x, H + y, z, q * 0.8, q * 1.15, i + 1));
  if (st > 4) ztDrachenfeuer(b, new THREE.Matrix4().multiplyMatrices(M, new THREE.Matrix4().makeTranslation(0, H, 0)), f, dmg);
}
const zt2wTurm = (roof, rq) => b2Bild(`zt2w:${roof}:${rq}`, () => [{ R: zt2wRoh(roof), M: zt2wMat(rq) }], 3);
// Rahmen der kleinen Zusatzbilder (0 Flammen bzw. Kristall, 1 Figur) und darin die Tiefe des Turms: Sie verdeckt, was hinter ihm liegt
function zt2wTief(roof, rq, art) {
  const key = `${roof}:${rq}:${art}`;
  let T = ZT2W.tief.get(key);
  if (T) return T;
  const { ai, st } = zt2Roof(roof);
  const f = zqForm('zhturm', '', 0);
  const oben = (h) => Math.floor(f.dy + B2.OY - h * f.g * B2.H);
  const H = ZT_PH[ai][st];
  let r;
  if (art) {
    const [x, z] = zuUm(ZT_KANZEL.x, ZT_KANZEL.z, rq);
    r = { x: Math.round(x * f.g * 32) - 38, y: oben(H + 2) + Math.round(z * f.g * B2.T), w: 76, h: 76 };
  } else {
    const y = oben(H + (ai === 1 ? 0.62 + ZT_KRISTALL[st] * 2.2 : 0.5 + ZT_SCHALE[st] * 3.1));
    r = { x: -46, y, w: 92, h: oben(H - 0.9) + 14 - y };
  }
  b2Raster([{ R: zt2wRoh(roof), M: zt2wMat(rq), nur: true }], r, 3);
  ZT2W.tief.set(key, T = { r, t: b2Raster.tief });
  return T;
}
// Zusatzbild aus dem Speicher oder neu gemalt; machen liefert seine Teile. Der Pixel-Stil zieht um jedes Bild einen dunklen Rand
// (bakePixelSprite) – auch dort, wo der Turm etwas verdeckt. An diesen Schnittkanten kommt er wieder weg
function zt2wBild(key, roof, rq, art, machen) {
  const { r, t } = zt2wTief(roof, rq, art);
  let T = null;
  const sp = getSprite(key, r, (x) => { T = machen(); x.drawImage(b2Raster(T, r, 3, t), r.x, r.y, r.w, r.h); });
  if (!T || !PIX.inWorld) return sp;
  const ganz = bakePixelSprite(r, (x) => x.drawImage(b2Raster(T, r, 3), r.x, r.y, r.w, r.h));
  const [w, h] = [sp.img.width, sp.img.height];
  const x = sp.img.getContext('2d', CPU_CANVAS);
  const bild = x.getImageData(0, 0, w, h);
  const [A, G] = [bild.data, ganz.img.getContext('2d', CPU_CANVAS).getImageData(0, 0, w, h).data];
  const rand = (D, i) => D[i] === PIX_OUT[0] && D[i + 1] === PIX_OUT[1] && D[i + 2] === PIX_OUT[2];
  for (let i = 0; i < A.length; i += 4) if (A[i + 3] && rand(A, i) && G[i + 3] && !rand(G, i)) A[i + 3] = 0;
  x.putImageData(bild, 0, 0);
  return sp;
}
// wie b2Hol: je Augenblick höchstens ein neues Bild, so lange bleibt das vorige stehen
function zt2wHol(D, ...a) {
  if (b2Da(a[0])) return (D.sp = zt2wBild(...a));
  const j = performance.now();
  if (D.sp && j < B2.neu) return D.sp;
  D.sp = zt2wBild(...a);
  const e = performance.now();
  B2.neu = e + Math.max(50, (e - j) * 4);
  return D.sp;
}
const zt2wBewegtBild = (R, roof, rq, f) => [`zt2wb:${roof}:${rq}:${f}`, roof, rq, 0, () => [{ R: b2Roh((b) => zt2wBewegt(b, zt2wMat(rq), R.ai, R.st, f, R.dmg)).R }]];
// Figuren aus zuhause-besatzung.js mit den Haltungen aus zuhause-turmwache.js
function zt2wFigur(ai, st) {
  const key = ai * 10 + st;
  let F = ZT2W.fig.get(key);
  if (F) return F;
  const { R, info } = b2Roh((b) => (ai === 1 ? bzMagierin : bzHueter)(b, st), true);
  const group = new THREE.Group();
  const bones = info.rig.map(() => new THREE.Bone());
  info.rig.forEach((r, i) => {
    const pp = r.parent >= 0 ? info.rig[r.parent].pos : [0, 0, 0];
    bones[i].position.set(r.pos[0] - pp[0], r.pos[1] - pp[1], r.pos[2] - pp[2]);
    if (r.parent >= 0) bones[r.parent].add(bones[i]);
  });
  group.add(bones[0]);
  F = { R, m: info, group, a: { group, bones, model: info, rest: bones.map((q) => q.position.clone()) }, K: bones.map(() => new THREE.Matrix4()) };
  ZT2W.fig.set(key, F);
  return F;
}
// Haltungen: [Zeit für twMagierin3 bzw. twHueter3, Zeit seit dem Schuss]. s: er stochert in der Glut, r: Ruhe, a/w/n: der Wurf
const ZT2W_H = {
  1: { r0: [0, 99], r1: [1.2, 99], r2: [2.4, 99], r3: [3.6, 99], a: [1, 0.07], w: [1, 0.2], n: [1, 0.5] },
  2: { s0: [0.95, 99], s1: [1.12, 99], s2: [1.29, 99], s3: [1.46, 99], r0: [3.2, 99], r1: [3.8, 99], r2: [4.4, 99], a: [1, 0.08], w: [1, 0.24], n: [1, 0.55] }
};
// Teile der Figur auf der Kanzel; dir: Blick (0 … 7), −1: in Ruhe halb zur Mitte, halb nach Süden
function zt2wFigurTeile(ai, st, rq, dir, h) {
  const F = zt2wFigur(ai, st);
  const f = zqForm('zhturm', '', 0);
  const boden = ZT_PH[ai][st] + (ai === 1 ? 0.042 : 0.067);
  const [x, z] = zuUm(ZT_KANZEL.x, ZT_KANZEL.z, rq);
  const w = dir < 0 ? (rq * Math.PI) / 2 + (ai === 1 ? -0.62 : -0.95) : (dir / ZT2W_R) * Math.PI * 2;
  const gr = TURMW.gr[ai];
  const yk = ai === 1 ? ZT_PH[1][st] + 0.42 + ZT_KRISTALL[st] : ZT_PH[2][st] + 0.48;
  const [t, alt] = ZT2W_H[ai][h];
  const o = { alt, ziel: dir >= 0, x: (-x * Math.cos(w) + z * Math.sin(w)) / gr, y: (yk - boden) / gr, z: (-x * Math.sin(w) - z * Math.cos(w)) / gr };
  (ai === 1 ? twMagierin3 : twHueter3)(F.a, t, 0, o);
  return b2Steh(F, gr * f.g, { x: x * f.g, y: boden * f.g - f.dy / B2.H, z: z * f.g, ry: w });
}
const zt2wFigurBild = (R, roof, rq, dir, h) => [`zt2wm:${roof}:${rq}:${dir}:${h}`, roof, rq, 1, () => [zt2wFigurTeile(R.ai, R.st, rq, dir, h)]];
// alles in einem Bild (Karte im Bauladen, Stück in der Hand, Ruine)
function zt2wGanz(roof, rq) {
  const R = zt2Roof(roof);
  if (R.kap) return zt2wTurm(roof, rq);
  return b2Bild(`zt2wg:${roof}:${rq}`, () => {
    const M = zt2wMat(rq);
    return [{ R: zt2wRoh(roof), M }, { R: b2Roh((b) => zt2wBewegt(b, M, R.ai, R.st, 1, R.dmg)).R }, zt2wFigurTeile(R.ai, R.st, rq, -1, R.ai === 1 ? 'r0' : 's0')];
  }, 3);
}
// welche Haltung gerade?
function zt2wHaltung(ai, t, sd, alt) {
  if (alt < 0.13) return 'a';
  if (alt < 0.32) return 'w';
  if (alt < (ai === 1 ? 0.72 : 0.8)) return 'n';
  if (ai === 1) return 'r' + (Math.floor(t * 1.5 + sd) & 3);
  const p = (t * 0.21 + sd) % 1;
  return p < 0.6 ? 's' + (Math.floor(p * 28) & 3) : 'r' + Math.min(2, Math.floor((p - 0.6) * 7.5));
}
// Flammen bzw. Kristall und Figur auf den fertigen Turm o.prop malen
function zt2wWesen(ctx, o, R) {
  const pr = o.prop;
  const t = game.time;
  const { ai, st } = R;
  const py = pr.y - 0.25 * TILE;
  const sd = (pr.x * 0.013 + pr.y * 0.007) % 7;
  const rq = pr.rot ? zqViertel(pr.rot) : 0;
  const S = ZT_SCHUSS.get(ztRund(pr.x, py));
  const alt = S ? t - S.t : 99;
  const auf = Math.exp(-Math.max(0, alt) * 5);
  const D = pr.zt2w || (pr.zt2w = { b: {}, m: {} });
  const f = zqForm('zhturm', '', 0);
  const setz = (sp, dy = 0) => ctx.drawImage(sp.img, pr.x + sp.bounds.x, pr.y + sp.bounds.y + dy, sp.bounds.w, sp.bounds.h);
  const oben = (h) => pr.y - h * f.g * B2.H + f.dy + B2.OY;
  const [kx, kz] = zuUm(ZT_KANZEL.x, ZT_KANZEL.z, rq);
  const figur = () => {
    const m = S && S.m && !S.m.dead && alt < (ai === 1 ? 2.4 : 0.95) ? S.m : null;
    const w = m ? Math.atan2(m.x - pr.x - kx * TILE, ztFuss(m) - py - kz * TILE) : 0;
    const dir = m ? ((Math.round((w / (Math.PI * 2)) * ZT2W_R) % ZT2W_R) + ZT2W_R) % ZT2W_R : -1;
    setz(zt2wHol(D.m, ...zt2wFigurBild(R, pr.roof, rq, dir, zt2wHaltung(ai, t, sd, alt))));
  };
  if (kz < -0.3) figur();
  if (ai === 1) {
    const y = oben(ZT_PH[1][st] + 0.42 + ZT_KRISTALL[st]);
    glow(ctx, pr.x, y, 24 + 3 * st + 3 * Math.sin(t * 2.2 + sd) + 22 * auf, '#7fd8ff', 0.26 + 0.45 * auf);
    const n = ZT2W_K[st];
    const u = (t * 1.5 + sd + auf) / (Math.PI * 2);
    setz(zt2wHol(D.b, ...zt2wBewegtBild(R, pr.roof, rq, Math.floor((st > 4 ? u * 0.45 : u * (3 + (st > 3 ? 1 : 0))) * n) % n)), 1.2 * Math.sin(t * 1.7 + sd));
    // Schneeflocken rieseln von der Krone
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.24 + zuHash(i, sd)) % 1;
      const a = zuHash(i, sd + 2) * 6.28 + q * 1.4;
      dot(ctx, pr.x + Math.cos(a) * 21, oben(ZT_PH[1][st] * (1 - q)) + Math.sin(a) * 12, 1.1, 1.1, '#ffffff');
    }
  } else {
    const R0 = ZT_SCHALE[st];
    const y = oben(ZT_PH[2][st] + 0.42 + R0 * 1.1);
    glow(ctx, pr.x, y, (60 + 14 * auf) * (0.6 + R0), '#ff7a2a', 0.26 + 0.05 * Math.sin(t * 9 + sd) + 0.3 * auf);
    setz(zt2wHol(D.b, ...zt2wBewegtBild(R, pr.roof, rq, Math.floor(t * 8.5 + sd * 3) % ZT2W_F)));
    // Funken
    for (let i = 0; i < 4; i++) {
      const q = (t * (0.55 + 0.25 * zuHash(i, 4)) + zuHash(i, sd)) % 1;
      dot(ctx, pr.x + (zuHash(i, sd + 1) - 0.5) * (12 + 24 * q), y - 12 - q * 40, 1.1 - 0.5 * q, 1.1 - 0.5 * q, i % 2 ? '#ffd36a' : '#ff9a3a');
    }
  }
  if (kz >= -0.3) figur();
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
    if (R.ai > 3 || R.ai === 1 || R.ai === 2) {
      const rq = pr.rot && !R.kap ? zqViertel(pr.rot) : 0;
      const sp = R.ai > 3 ? zqPropBild(pr, rq) : zt2wGanz(pr.roof, rq);
      const b = sp.bounds;
      ctx.drawImage(sp.img, b.x, b.y, b.w, b.h);
      return;
    }
    (R.ai === 3 ? zt2Wasser : zt2Pfeilturm)(ctx, R, fr | 0, pr && pr.rot ? zqViertel(pr.rot) : 0);
  };
  if (typeof PROP_BOUNDS !== 'undefined') {
    PROP_BOUNDS.zhmauer = { x: -16, y: -86, w: 32, h: 98 };
    PROP_BOUNDS.zhtor = { x: -18, y: -88, w: 36, h: 100 };
    PROP_BOUNDS.zhturm = { x: -42, y: -164, w: 84, h: 178 };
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
      const rq = pr.rot && !R.kap ? zqViertel(pr.rot) : 0;
      // Gewitter-, Golem-, Drachen- und Seelenturm malt der Zeichner (zuhause-turmneu2d.js)
      if (R.ai > 3) return zqPropBild({ type: typ, roof: pr.roof, x: 0 }, rq);
      if (R.ai === 1 || R.ai === 2) return ZT2W.welt ? zt2wTurm(pr.roof, rq) : zt2wGanz(pr.roof, rq);
      // Tonne und Pumpe malt von den anderen Seiten der Zeichner, der Sprühbrunnen ist rundum gleich
      if (rq && R.ai === 3) return R.st < 3 ? zqPropBild({ type: typ, roof: pr.roof, zuCode: R.code }, rq) : propSprite({ type: typ, roof: pr.roof, x: pr.x });
      return getSprite('p:zhturm:' + pr.roof + ':' + fr + (rq ? ':r' + rq : ''), PROP_BOUNDS.zhturm, (ctx) => PROP_ART.zhturm(ctx, pr, fr));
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
      const ai = turm ? zt2Roof(o.prop.roof).ai : 3;
      const st = turm ? zt2Roof(o.prop.roof).st : 0;
      return Math.abs(p.x - o.x) < (turm ? 27 : 21) && fy < o.y - 6 && fy > o.y - (ai > 3 ? 138 : ai === 1 || ai === 2 ? 28 + ZT_PH[ai][st] * 31 : ai < 3 ? 118 : 54);
    }
    return _zt2Verdeckt(o);
  };
}
// Frost- und Feuerturm (seit 16.70): erst der Turm, darüber Flammen bzw. Kristall und die Figur
if (typeof drawWorldObject === 'function') {
  const _zt2wMalen = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    const R = o.worldObj === 'prop' && o.prop.type === 'zhturm' ? zt2Roof(o.prop.roof) : null;
    if (!R || (R.ai !== 1 && R.ai !== 2)) return _zt2wMalen.apply(this, arguments);
    let r;
    ZT2W.welt = true;
    try { r = _zt2wMalen.apply(this, arguments); } finally { ZT2W.welt = false; }
    if (R.kap) return r;
    ctx.save();
    if (occludesPlayer(o)) ctx.globalAlpha = 0.45;
    try { zt2wWesen(ctx, o, R); } catch (err) { if (!ZT2W.fehler) console.error('Zuhause: Frost- und Feuerturm in 2D', err); ZT2W.fehler = err; }
    ctx.restore();
    return r;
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
