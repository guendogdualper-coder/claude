'use strict';
// Drehen (seit 16.66, Teil 20): Was eine Vorderseite hat, lässt sich in Vierteln drehen – beim Bauen, beim Umstellen und mit
// „Drehen“ auf der Karte (zuhause-baukasten.js, zuhause-umstellen.js, zuhause-ausbau.js). Beete liegen quer oder längs.
// In 3D dreht sich das Modell mit (pr.rot). Die 2D-Ansicht hat für jedes Stück nur ein gemaltes Bild von vorn, darum steht hier,
// wie es von der Seite und von hinten aussieht:
// - Beete längs (1 × 3 Kacheln): eigenes Bild, darin jede Pflanze für sich – so wiegt sich jede um ihren eigenen Fuß
// - Goldmine, Kochstelle, Schmuck und Möbel: der Zeichner aus zuhause-bauleute2d.js malt das 3D-Modell von dieser Seite,
//   je Seite einmal, danach kommt das Bild aus dem Speicher
// Die Türme malt zuhause-tuerme2d.js selbst (Tür, Fahnen, Kanzel je Seite).

// Wie viele Stellungen gibt es? 1 = rundum gleich (oder fest an seinem Platz), 2 = quer oder längs, 4 = in Vierteln
function zqSeiten(id) {
  if (id === 'beet' || id === 'mtor') return 2;
  if (id === 'haus' || id === 'mauer' || !id) return 1;
  if (id.slice(0, 4) === 'turm') return 4;
  const S = zgSt(id);
  return S && S.dreh ? 4 : 1;
}
// Lässt sich dieses Stück drehen? Bei der Mainbase wandert stattdessen die Tür (zqTuer)
const zqDrehbar = (T) => !!T && (T.art === 'haus' ? zqTueren().length > 1 : zqSeiten(T.id) > 1 && !zqRund(T));
// der Sprühbrunnen (Wasserspender der höchsten Stufe) sieht von allen Seiten gleich aus
const zqRund = (T) => T.art === 'turm' && !!T.e && zuIstWasser(T.e[2]) && zuTSt(T.e[2]) === 3;
// Warum nicht?
function zqNein(T) {
  if (!T) return 'Erst ein Stück antippen.';
  if (T.art === 'haus') return `Die Mainbase schaut immer nach vorn${T.key ? ', und in diese hier passt die Tür nur in die Mitte' : ''}.`;
  if (T.art === 'mauer') return 'Mauern fügen sich von selbst an ihre Nachbarn.';
  if (T.S && T.S.wand) return `${T.name}: hängt immer an der Rückwand.`;
  if (T.S && T.S.art === 'tor') return 'Der Ausgang schaut immer nach vorn.';
  return `${T.name}: sieht von allen Seiten gleich aus.`;
}
const zqViertel = (rot) => Math.round((rot || 0) / (Math.PI / 2)) & 3;

// === Beete längs ==========================================================================================================
// Wie zwBeet2 (zuhause-werk.js), nur um eine Vierteldrehung: oben die Fläche von −47 bis 38, vorn die kurze Wand bis 48
function zqBeet2(ctx, art) {
  const erde = () => {
    box(ctx, -11.4, -43.5, 22.8, 78, 1.5, '#6b4a32');
    box(ctx, -11.4, -43.5, 22.8, 2.6, 1, '#4a3222');
    box(ctx, -11.4, -43.5, 1.8, 78, 0.8, '#553924');
    for (let k = 0; k < 14; k++) box(ctx, -8.5 + (k % 3) * 5.4 + (k % 2), -38 + k * 5.2, 4.6, 1.2, 0.6, '#553924');
  };
  const gras = (x, y) => { for (const [a, l] of [[-0.5, 5], [0, 7], [0.45, 5]]) stroke(ctx, a ? '#5b8f3c' : '#7aae50', 1.2, [[x, y], [x + a * 6, y - l]]); };
  if (art === 'stein') {
    box(ctx, -17, 37, 34, 11, 2, '#6e685e');
    const F = ['#a39c8e', '#8f897c', '#b1aa9b', '#9a9384', '#a8a092'];
    let x = -15.5;
    for (const [k, w] of [[0, 11], [1, 9], [2, 11]]) {
      box(ctx, x, 38.2, w - 1, 8.4, 1.4, F[k]);
      box(ctx, x + 1, 38.6, w - 3, 1.4, 0.6, lighter(F[k], 0.18));
      x += w;
    }
    box(ctx, -16, -47.5, 32, 86, 2, '#b8b1a2');
    erde();
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box(ctx, s < 0 ? -15.6 : 11.6, -46.4 + i * 13.9, 4, 13.2, 1, (i + (s > 0 ? 1 : 0)) % 2 ? '#c8c1b2' : '#bcb5a6');
    for (let i = 0; i < 2; i++) { box(ctx, -15.4 + i * 15.6, -47, 15, 3.6, 1, i % 2 ? '#bcb5a6' : '#c8c1b2'); box(ctx, -15.4 + i * 15.6, 34.6, 15, 3.8, 1, i % 2 ? '#c8c1b2' : '#bcb5a6'); }
    for (const [a, c] of [[-13.6, -20], [-14, -16], [13.4, 8], [13.8, 12.6], [-6, 40], [-2.6, 41.4]]) oval(ctx, a, c, 2.6, 2.2, a % 2 ? '#6a9a42' : '#84b454');
    for (const s of [-1, 1]) {
      box(ctx, s * 13.4 - 4, -52, 8, 8, 1, '#8a8478');
      box(ctx, s * 13.4 - 5, -54.4, 10, 3.6, 1, '#d0c9ba');
      box(ctx, s * 13.4 - 4, 30, 8, 18, 1, '#8a8478');
      box(ctx, s * 13.4 - 5, 27.4, 10, 3.6, 1, '#d0c9ba');
      poly(ctx, [[s * 13.4 - 3.6, 27.6], [s * 13.4 + 3.6, 27.6], [s * 13.4, 24]], '#bcb5a6');
    }
    gras(-20.5, 46);
    gras(20, 48);
    gras(20.5, -20);
    return;
  }
  if (art === 'edel') {
    box(ctx, -17.5, 44.4, 35, 4, 1.2, '#b8ae98');
    box(ctx, -16, 38, 32, 8, 1.2, '#e4dcc8');
    for (const s of [-1, 1]) {
      box(ctx, s * 6.4 - 5, 39.6, 10, 5, 0.8, '#c8bda4');
      poly(ctx, [[s * 6.4, 39.4], [s * 6.4 + 2.6, 42.1], [s * 6.4, 44.8], [s * 6.4 - 2.6, 42.1]], s > 0 ? '#4ab87a' : ZW.lila);
    }
    box(ctx, -16, -47.5, 32, 86, 2, '#f0e9d8');
    erde();
    for (const s of [-1, 1]) box(ctx, s * 13.8 - 0.8, -44, 1.6, 78, 0.6, ZW.gold);
    box(ctx, -13, 36.6, 26, 1.6, 0.6, ZW.gold);
    box(ctx, -13, -47.4, 26, 1.4, 0.6, ZW.gold);
    for (const s of [-1, 1]) for (const [y, hh] of [[-52, 8], [30, 18]]) {
      box(ctx, s * 13.4 - 4, y, 8, hh, 1, '#ece5d3');
      box(ctx, s * 13.4 - 5, y - 2.4, 10, 3.2, 1, ZW.gold);
      oval(ctx, s * 13.4, y - 5, 3, 3, ZW.gold);
      dot(ctx, s * 13.4 - 1, y - 6, 1, 0.9, '#fff6d0');
    }
    return;
  }
  // Holz: vorn zwei Bretter, oben die Kanten, Bänder an den langen Seiten
  box(ctx, -16, 43, 32, 5, 1, '#94683c');
  box(ctx, -16, 38, 32, 5, 1, '#b07c46');
  for (const [x, y, w] of [[-9, 45.4, 8], [3, 45.8, 7]]) box(ctx, x, y, w, 0.8, 0.3, '#7a5230');
  box(ctx, -16, -47.5, 32, 86, 2, '#c08c52');
  box(ctx, -15, -47, 30, 1.4, 0.7, '#e0b070');
  box(ctx, -15.4, -46, 1.2, 82, 0.6, '#e0b070');
  for (const [x, y, l] of [[-13.6, -36, 14], [-13.2, 2, 18], [13.2, -14, 16], [13.8, 14, 12], [13.4, -40, 9]]) box(ctx, x, y, 0.8, l, 0.3, '#8f6238');
  erde();
  box(ctx, -15, 36.4, 30, 1.6, 0.6, '#e0b070');
  for (const y of [-23, 13]) for (const s of [-1, 1]) {
    box(ctx, s < 0 ? -16.4 : 11.2, y - 1.6, 5.2, 3.2, 0.6, '#4a4a50');
    dot(ctx, s * 13.8, y, 0.8, 0.8, '#c0c8d2');
  }
  for (const s of [-1, 1]) for (const [y, hh] of [[-52, 9], [30, 18]]) {
    box(ctx, s * 13.4 - 3.4, y, 6.8, hh, 1, '#8a5e36');
    box(ctx, s * 13.4 - 3.4, y, 2.4, hh, 0.8, '#b07c46');
    poly(ctx, [[s * 13.4 - 4.6, y + 0.8], [s * 13.4 + 4.6, y + 0.8], [s * 13.4, y - 4]], '#e0b070');
  }
  // Schildchen mit Blatt an der kurzen Wand
  box(ctx, -7, 39.2, 14, 7.2, 1.2, '#e0c088');
  oval(ctx, 0, 42.8, 4, 2.1, '#5a9a3c');
  stroke(ctx, '#3f7a34', 0.8, [[-3.6, 43.8], [3.6, 41.8]]);
  gras(-20, 47);
  gras(19.6, 45);
  gras(-20.4, -8);
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhbeetl = (ctx, pr) => zqBeet2(ctx, (pr && pr.roof) || 'holz');
  PROP_BOUNDS.zhbeetl = { x: -27, y: -62, w: 54, h: 114 };
}

// --- Pflanzen im längs gestellten Beet -------------------------------------------------------------------------------------
// Ein Bild je Pflanze (Ursprung am Fuß), die Erde darunter und das Schild davor sind eigene Bilder
const ZQ_PFL = { x: -26, y: -70, w: 52, h: 86 };
const ZQ_ERDE = { x: -14, y: -46, w: 28, h: 84 };
const ZQ_SCHILD = { x: -10, y: -24, w: 20, h: 28 };
// Fuß der Pflanze q (zpPlaetze(cid)) in Bildpunkten ab der Mitte des Beets
const zqFuss = (q) => [q.z * 32, -q.x * 32 * 0.92 - 5];
function zqErde(cid, nass) {
  const E = ZP_ERDE[nass] || ZP_ERDE[''];
  const eine = !ZPFL[cid] || ZPFL[cid].reihen === 1;
  return (c) => {
    for (const [x, w] of eine ? [[0, 13]] : [[-5.3, 7.4], [5.3, 7.4]]) {
      box(c, x - w / 2 - 0.4, -42.5, w + 0.8, 76, 2.4, E[2]);
      box(c, x - w / 2, -42, w, 75, 1.8, E[0]);
      for (let k = 0; k < 20; k++) box(c, x - w / 2 + 0.8 + zpZufall(k, w) * (w - 3.4), -40 + k * 3.7, 2, 1, 0.4, k % 3 ? E[1] : E[2]);
    }
    if (nass === 'n') for (const [x, y, w] of eine ? [[-8.6, -28, 3.6], [8.4, -6, 3.6], [-8.4, 16, 3.4]] : [[0, -30, 3.2], [0, -4, 3.2], [0, 20, 3.2]]) {
      box(c, x - w / 2, y - 3, w, 6, 0.8, '#465a70');
      box(c, x - w / 2 + 0.6, y - 2.4, w * 0.45, 3, 0.4, '#9ab4cc');
    }
    else if (nass === 't') for (let k = 0; k < 9; k++) stroke(c, E[2], 0.8, [[k % 2 ? -7 : 2, -37 + k * 8], [k % 2 ? -2 : 7, -35 + k * 8]]);
  };
}
// Stroh der Erdbeeren, Gestell der Tomaten
function zqDazu(cid, st) {
  if (cid === 'erdbeeren' && st >= 2) return (c) => {
    const w = (k) => zpZufall((zpNr(cid) + 1) * 77, k);
    for (let k = 0; k < 40; k++) {
      const [x, y, a] = [-9 + w(k + 60) * 18, -39 + w(k) * 70, w(k + 120) * 3.1];
      stroke(c, ['#dcbc68', '#b89450', '#ead28a'][k % 3], 0.9, [[x - Math.cos(a) * 2.8, y - Math.sin(a) * 1.4], [x + Math.cos(a) * 2.8, y + Math.sin(a) * 1.4]]);
    }
  };
  return null;
}
function zqPflanze(cid, st, i, schlaff) {
  const P = ZPFL[cid];
  const nr = zpNr(cid) + 1;
  const f = ZPS.hoehe[st];
  const w = (k) => zpZufall(nr * 131 + i * 17, k);
  return (c) => {
    if (st === 0) {
      const korn = (typeof ZS !== 'undefined' && ZS.saat[cid] && ZS.saat[cid][1]) || '#e8d8a0';
      oval(c, 0, 0, 4, 2, '#24160c');
      for (const d of [-1.9, 0.1, 2]) oval(c, d, -0.3 + (d > 0 ? 0.5 : 0), 0.95, 0.75, lighter(korn, d > 1 ? 0.25 : 0.05));
      return;
    }
    zp2Kante(c, '#1a2412', (k) => {
      if (schlaff) zp2Kippen(k, 0, 0, cid, nr * 131 + i * 17);
      if (st === 1) {
        const g = (typeof ZB_FARBE !== 'undefined' && cid !== 'sonnenblumen' && ZB_FARBE[cid] && ZB_FARBE[cid][1]) || '#5aa83a';
        stroke(k, '#74b446', 1.3, [[0, 0], [0, -3.6]]);
        zp2Blatt(k, 0, -3, -1.15, 5.6, 4.2, g, 0);
        zp2Blatt(k, 0, -3, 1.15, 5.6, 4.2, lighter(g, 0.12), 0);
        zp2Blatt(k, 0, -3, 0.1, 4.6, 2.8, lighter(g, 0.24), 0);
      } else P.bild(k, 0, 0, f, st, i, w);
      if (schlaff) zp2Trocken(k);
    });
  };
}
// Lage auf dem Bildschirm (CSS-Bildpunkte): [a, c, d, e, f] – Punkt (u, v) des Bildes, ab seiner Mitte, liegt bei a·u + c·v + e und
// d·v + f. In der schrägen 2D-Sicht (TILT, pixel2d.js) laufen Linien nach hinten zusammen und der Boden ist verkürzt; ein langes
// Beet muss dem folgen, sonst stünde es neben seinem Platz. Sein Fuß reicht im Bild von −37 bis 48
const _zqP = { x: 0, y: 0, s: 1 };
function zqLage(x, y) {
  if (typeof TILT === 'undefined' || !TILT.on) {
    worldToScreen2d(x, y, _zqP);
    return [renderer.zoom, 0, renderer.zoom, _zqP.x, _zqP.y];
  }
  worldToScreen2d(x, y - 48, _zqP);
  const [nx, ny] = [_zqP.x, _zqP.y];
  worldToScreen2d(x, y + 48, _zqP);
  const c = (_zqP.x - nx) / 85;
  const d = (_zqP.y - ny) / 85;
  worldToScreen2d(x, y, _zqP);
  return [renderer.zoom * _zqP.s, c, d, nx + 37 * c, ny + 37 * d];
}
// Zeichenfläche für ein Beet mit der Mitte (x, y): boden() für alles, was flach auf dem Beet liegt, auf(u, v) für Aufrechtes mit
// dem Fuß an diesem Punkt. Auf der Karte und in der flachen Ansicht ist beides einfach verschoben
function zqFlaeche(ctx, x, y) {
  if (typeof TILTBUF === 'undefined' || ctx !== TILTBUF.p || !TILT.on) {
    const M = ctx.getTransform();
    return {
      boden: () => ctx.setTransform(M.a, M.b, M.c, M.d, M.e + M.a * x + M.c * y, M.f + M.b * x + M.d * y),
      auf: (u, v) => ctx.setTransform(M.a, M.b, M.c, M.d, M.e + M.a * (x + u) + M.c * (y + v), M.f + M.b * (x + u) + M.d * (y + v))
    };
  }
  const pu = renderer.zoom * PIX.units;
  const [a, c, d, e, f] = zqLage(x, y).map((n) => n / pu);
  return { boden: () => ctx.setTransform(a, 0, c, d, e, f), auf: (u, v) => ctx.setTransform(a, 0, 0, a, a * u + c * v + e, d * v + f) };
}
// Einträge für die Szene (aus zhShowUpdate): gleich nach dem Rahmen gemalt, hinten beginnend. sicht: bis hierher reicht das Beet
// nach vorn (solange davon etwas im Bild ist, werden die Pflanzen gezeichnet), lang: dasselbe für die schräge Sicht
function zqBeetBilder2(pfl, i, B) {
  return pfl === 'leer:0' ? [] : [{ worldObj: 'zqpfl', pfl, zpNr: i, x: B.x, y: B.y - 46, y0: B.y, sicht: { x: B.x, y: B.y + 48 }, lang: 96 }];
}
function zqMalPflanzen(ctx, o) {
  const [cid, st0, nass] = o.pfl.split(':');
  const st = +st0;
  if (!ZPFL[cid]) return;
  const F = zqFlaeche(ctx, o.x, o.y0);
  const mal = (sp, b) => { if (sp) ctx.drawImage(sp.img, b.x, b.y, b.w, b.h); };
  ctx.save();
  F.boden();
  mal(getSprite('zqerde:' + cid + ':' + (nass || 'x'), ZQ_ERDE, zqErde(cid, nass || '')), ZQ_ERDE);
  const dazu = zqDazu(cid, st);
  if (dazu) mal(getSprite('zqdazu:' + cid, ZQ_ERDE, dazu), ZQ_ERDE);
  const t = performance.now() / 1000;
  const L = zh.show && zh.show.beete;
  const b = L && o.zpNr != null ? L[o.zpNr] : null;
  const S = b ? zhBeetStand(b) : null;
  const gr = st >= 5 || st === 0 || !S ? 1 : 0.9 + 0.17 * zpAnteil(S, st);
  const [welk, schlaff, hoch] = zp2Welk(cid, o.zpNr, S, st);
  const Q = zpPlaetze(cid).map((q, k) => [k, ...zqFuss(q)]).sort((a, c) => a[2] - c[2]);
  // Tomaten: zwei Latten längs über den Pfosten, die hinteren Pflanzen davor und dahinter
  const latte = cid === 'tomaten' && st >= 1;
  for (const [k, x, y] of Q) {
    const ph = (o.x + x * 9 + o.y0 + y) * 0.013;
    const boe = 0.55 + 0.45 * Math.sin(t * 0.43 + ph);
    const neig = st >= 2 ? Math.sin(t * 1.55 + ph) * 0.03 * boe * (1 - 0.6 * welk) : 0;
    F.auf(x, y);
    if (latte) {
      ctx.fillStyle = '#74502e';
      ctx.fillRect(-7.4, -36, 2.4, 37);
      ctx.fillRect(-8, -32, 16, 2);
      ctx.fillStyle = '#a87848';
      ctx.fillRect(-7.4, -36, 1, 37);
      ctx.fillRect(-8, -32, 16, 0.9);
    }
    const sp = getSprite('zqpfl:' + cid + ':' + st + ':' + k + (schlaff ? ':w' : ''), ZQ_PFL, zqPflanze(cid, st, k, schlaff));
    if (!sp) continue;
    ctx.transform(1, 0, neig, gr * hoch, 0, 0);
    ctx.drawImage(sp.img, ZQ_PFL.x, ZQ_PFL.y, ZQ_PFL.w, ZQ_PFL.h);
  }
  // Schild vorn rechts
  if (typeof zbSchild2 === 'function' && cid !== 'leer') {
    F.auf(9.5, 37);
    mal(getSprite('zqschild:' + cid, ZQ_SCHILD, (c) => { c.translate(42.5, 0); zbSchild2(c, cid); }), ZQ_SCHILD);
  }
  F.auf(0, 0);
  if (!schlaff && (st === 3 || (st >= 4 && (cid === 'kraeuter' || cid === 'sonnenblumen')))) {
    zp2Falter(ctx, 0, Math.sin(t * 0.31 + o.x) * 24 - 12 - ZPFL[cid].h * 24 * ZPS.hoehe[st], cid, t, (o.x + o.y0) * 0.039);
  }
  ctx.restore();
}

// === Alles andere: von der Seite und von hinten ============================================================================
// Lage des Modells im Bild, damit es zum gemalten Bild von vorn passt. Schlüssel: Bauart, Bauart:Form oder f:Möbel.
// g Größe, dy Bildpunkte nach unten (dq von der Seite), k Streckung in die Tiefe (kq von der Seite: eine Kachel Tiefe ist im
// Zeichner 19 Bildpunkte, auf dem Boden 32), w Dinge wie eine Wäscheleine stehen seitlich leicht schräg, sonst sähe man nur einen Strich
const ZQ_FORM = {
  zhmine: { k: 1.5, dy: 2 }, herd: { dy: 2 }, zhturm: { g: 1.05, dy: 4 },
  'zhdeko:tonne': { g: 1.1, dy: 2 }, 'zhdeko:scheuche': { g: 1.25, dy: 7 }, 'zhdeko:bienen': { g: 1.3, dy: 2 },
  'zhdeko:laterne': { g: 1.2, dy: 5 }, 'zhdeko:bank': { g: 1.1, dy: 0 }, 'zhdeko:rosen': { dy: 5, dq: 2, w: 0.38 },
  'zhdeko:vogel': { g: 1.2, dy: 1 }, 'zhdeko:uhr': { g: 1.2, dy: 1 },
  herbs: { dy: 5, dq: 2 }, hay: { dy: 5, dq: 2 }, bench: { dy: 5, kq: 1.25, dq: 2 }, well: {},
  'planter:blumen': { dy: 3, dq: 1 }, 'planter:farn': { dy: 2 }, 'planter:pilz': { dy: 3 }, 'planter:palme': { dy: 4 },
  woodpile: { g: 1.12, dy: 2, dq: 0 }, waesche: { dy: 7, dq: 2, kq: 1.2, w: 0.4 }, barrel: { dy: 4 }, crate: { g: 1.1, dy: 3 },
  sacks: { dy: 2 }, pots: { dy: 1 }, karren: { kq: 1.2, dq: 3 }, stall: { dy: 1, kq: 1.2, dq: 1 }, targets: { dy: 7, w: 0.55 },
  anvil: { dy: 3 }, statue: { dy: -5 },
  'f:bett': { k: 1.3, dy: 7 }, 'f:zhbett_flicken': { k: 1.3, dy: 7 }, 'f:zhbett_himmel': { k: 1.3, dy: 6, g: 1.05 },
  'f:tisch': { dy: 4, dq: 1 }, 'f:zhtisch_gedeckt': { dy: 4, dq: 1 }, 'f:zhtisch_fest': { dy: 5, dq: 0 },
  'f:zhecke_pflanze': { g: 1.25, dy: 3 }, 'f:zhecke_zitrone': { g: 1.3, dy: 4 }, 'f:kiste': { g: 1.1, dy: 2 }, 'f:zhtruhe': { g: 1.2, dy: 2 },
  'f:zhleuchter': { g: 1.2, dy: 4, w: 0.5 }, 'f:fass': { dy: 3 }, 'f:krug': { dy: 7 }, 'f:zhvase': { g: 1.1, dy: 4 }, 'f:zhsessel': { g: 1.3, dy: 3 }
};
function zqForm(typ, roof, q) {
  const F = ZQ_FORM[typ + ':' + roof] || ZQ_FORM[typ] || {};
  const s = q & 1;
  return { k: (s && F.kq) || (!s && F.k) || 1, g: F.g || 1, dy: (s ? F.dq : null) ?? F.dy ?? 0, w: s ? F.w || 0 : 0 };
}
function zqMat(q, F) {
  const M = new THREE.Matrix4().makeScale(F.g, F.g, F.g * F.k);
  // schräg: von der Seite ein Stück zurück zur Vorderseite gedreht
  M.multiply(new THREE.Matrix4().makeRotationY((q * Math.PI) / 2 + (q === 1 ? -F.w : F.w)));
  // dy Bildpunkte nach unten sind im Zeichner −dy / B2.H Kacheln Höhe
  M.elements[13] = -F.dy / B2.H;
  return M;
}
function zqPropBild(pr, q) {
  const F = zqForm(pr.type, pr.roof || '', q);
  return b2Bild('p:' + pr.type + ':' + (pr.roof || '') + ':r' + q, () => [{
    R: b2Roh((b) => {
      PROP3[pr.type](b, placeAt(0, 0, 0), pr);
      // Seilrad, Kübel und Lore sind im Spiel eigene Teile
      if (pr.type === 'zhmine') gmStill3(b, zwMineRoof(pr.roof)[0]);
    }).R, M: zqMat(q, F)
  }]);
}
if (typeof propSprite === 'function') {
  const _zqPropSprite = propSprite;
  // eslint-disable-next-line no-global-assign
  propSprite = function (pr) {
    const q = pr && pr.rot && pr.type !== 'zhturm' && pr.type !== 'zhbeetl' ? zqViertel(pr.rot) : 0;
    if (!q || !zqEigen(pr.type) || typeof PROP3[pr.type] !== 'function') return _zqPropSprite.apply(this, arguments);
    try {
      return zqPropBild(pr, q);
    } catch (err) {
      if (!ZQ_FORM.fehler) console.error('Drehen 2D', pr.type, err);
      ZQ_FORM.fehler = err;
      return _zqPropSprite.apply(this, arguments);
    }
  };
}
// Bauteile, die daheim gedreht werden (Bänke und Stände in den Städten behalten ihr gemaltes Bild: dort meint rot etwas anderes)
let ZQ_TYPEN = null;
function zqEigen(typ) {
  if (!ZQ_TYPEN) ZQ_TYPEN = new Set(ZG.liste.filter((S) => S.dreh && S.typ).map((S) => S.typ));
  return ZQ_TYPEN.has(typ);
}

if (typeof collectWorldObjects === 'function') {
  const _zqCollect = collectWorldObjects;
  // eslint-disable-next-line no-global-assign
  collectWorldObjects = function (list, x0, y0, x1) {
    const n0 = list.length;
    const r = _zqCollect.apply(this, arguments);
    // ein langes Beet ist noch zu sehen, wenn seine Mitte schon über dem Bildrand liegt
    const g = zh.show && game.world.zg && game.world.zg[zh.show.s];
    if (g) for (const pr of g.props) if (pr.type === 'zhbeetl' && pr.y < y0 * TILE && pr.y > (y0 - 2) * TILE && pr.x > (x0 - 3) * TILE && pr.x < (x1 + 3) * TILE) list.push({ worldObj: 'prop', prop: pr, x: pr.x, y: pr.y });
    let F = null; // Möbel des Hauses, in dem man steht (zhFurnFor), in der Reihenfolge der Liste
    let j = 0;
    for (let i = n0; i < list.length; i++) {
      const o = list[i];
      if (o.worldObj === 'prop' && o.prop.type === 'zhbeetl') {
        // an der hinteren Kante einsortiert: dahinter steht man hinter dem Beet, sonst davor
        list[i] = { worldObj: 'zqbeet', prop: o.prop, x: o.x, y: o.y - 47, lang: 96 };
      } else if (o.worldObj === 'furn' && Number.isInteger(o.house.zuhause)) {
        if (!F) F = zhFurnFor(o.house.zuhause).filter((f) => FURN2[f[0]]);
        const f = F[j++];
        const q = f && f[0] === o.kind ? zqViertel(f[3]) : 0;
        if (!q) continue;
        // vorn liegt nach einer Vierteldrehung die Schmalseite
        const my = (o.house.y + f[2]) * TILE;
        o.zqRot = q;
        o.zqY = my;
        o.y = my + zqTiefe(o.kind, q) * TILE;
      }
    }
    return r;
  };
}
// halbe Tiefe eines gedrehten Möbels in Kacheln
let ZQ_MOEBEL = null;
function zqTiefe(kind, q) {
  if (!ZQ_MOEBEL) ZQ_MOEBEL = new Map(ZG.liste.filter((S) => S.art === 'furn').map((S) => [S.kind, S]));
  const S = ZQ_MOEBEL.get(kind);
  return S ? (q & 1 ? S.w : S.h) * 0.42 : 0.25;
}
function zqMoebelBild(kind, q) {
  const F = zqForm('f', kind, q);
  return b2Bild('f2:' + kind + ':r' + q, () => [{ R: b2Roh((b) => FURN3[kind](b, placeAt(0, 0, 0))).R, M: zqMat(q, F) }]);
}
if (typeof drawWorldObject === 'function') {
  const _zqDrawWorldObject = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (o.worldObj === 'zqpfl') return zqMalPflanzen(ctx, o);
    if (o.worldObj === 'zqbeet') {
      const sp = propSprite(o.prop);
      const b = sp.bounds;
      ctx.save();
      zqFlaeche(ctx, o.x, o.prop.y).boden();
      ctx.drawImage(sp.img, b.x, b.y, b.w, b.h);
      ctx.restore();
      return undefined;
    }
    if (o.worldObj === 'furn' && o.zqRot && FURN3[o.kind]) {
      const sp = zqMoebelBild(o.kind, o.zqRot);
      const b = sp.bounds;
      // Mitte des Modells auf der Mitte des Möbels (der Zeichner setzt sie B2.OY über den Ursprung)
      ctx.drawImage(sp.img, o.x + b.x, o.zqY - B2.OY + b.y, b.w, b.h);
      return undefined;
    }
    return _zqDrawWorldObject.apply(this, arguments);
  };
}

// === Kochstelle in 2D ======================================================================================================
const zqHerdBild = (q) => b2Bild('kochherd:r' + q, () => [{ R: b2Roh((b) => { (typeof fwHerd3 === 'function' ? fwHerd3 : kochHerdBuild3)(b); }).R, M: zqMat(q, zqForm('herd', '', q)) }]);

// === Mainbase: Die Tür wandert =============================================================================================
// Welche Türplätze (0 links, 1 Mitte, 2 rechts) geben wirklich verschiedene Türen? Von links nach rechts
const zqTuerBei = (hs, t) => zgHausTuer(Object.assign(hs.slice(), { 7: t }));
function zqTueren() {
  const Z = zbkZ();
  if (!Z || !Z.hs) return [];
  const da = new Map();
  for (const t of [1, 0, 2]) if (!da.has(zqTuerBei(Z.hs, t))) da.set(zqTuerBei(Z.hs, t), t);
  return [...da.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
}
// die anderen Plätze, vom nächsten rechts an; hinter dem rechten geht es links weiter
function zqTuerWeiter() {
  const { hs } = zbkZ();
  const L = zqTueren();
  const i = L.findIndex((t) => zqTuerBei(hs, t) === zgHausTuer(hs));
  return L.slice(i + 1).concat(L.slice(0, i));
}

// === Knöpfe und Drehen ohne Baumenü =======================================================================================
// Taste „Drehen“ am Handy (art: zhhTaste groß, zhhKlein2 klein neben dem Namen, zuhause-handy.js); der Knopf am PC steht in zuhause-ausbau.js (zaUmstellenKnopf)
const zqTaste = (T, art) => (zqDrehbar(T) ? (T.art === 'haus' ? art('dreh', 'tuer', 'Tür') : art('dreh', 'dreh', 'Drehen')) : '');
// Etwas mit den Mitteln des Baukastens tun, ohne dass er aufgeht. Danach ist er wieder, wie er war
function zqDraussen(sel, fn) {
  const alt = { s: ZBK.s, wz: ZBK.wz, sel: ZBK.sel, stk: ZBK.stk, undo: ZBK.undo, meld: ZBK.meld, g: ZBK.g };
  Object.assign(ZBK, { s: zbkEigen(), wz: 'hand', sel, stk: '', undo: [], meld: null, g: null });
  zbkNeu();
  try {
    const ok = !!fn();
    return { ok, sel: ZBK.sel, grund: ZBK.meld ? ZBK.meld.t : '' };
  } finally {
    Object.assign(ZBK, alt);
    zbkNeu();
  }
}
// Das Stück dort drehen, wo es steht (Karte, Blatt am Handy, Taste R). Gibt den Grund zurück, wenn es nicht geht, sonst ''
function zqDreheDraussen(T) {
  if (!T || zbkEigen() < 0 || ZBK.an) return '';
  if (typeof ZUL !== 'undefined' && ZUL) return 'Während eines Überfalls wird nichts gedreht.';
  const { ok, sel: neu, grund } = zqDraussen(T.key, zbkDrehe);
  if (!ok) return /wenig Platz/.test(grund) ? 'Zum Drehen ist hier zu wenig Platz. Mit „Umstellen“ kannst du es woanders gedreht hinstellen.' : grund || 'Das geht gerade nicht.';
  // die Karte bleibt offen (Stücke heißen nach ihrem Platz, und der kann um ein Feld gerückt sein)
  if (zaK.sel === T.key) zaK.sel = neu || T.key;
  return '';
}
