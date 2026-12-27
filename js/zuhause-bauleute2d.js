// Baustellen und Bauleute in der 2D-Ansicht (seit 16.63).
// Es sind dieselben Modelle und Bewegungen wie in 3D (zuhause-bauhof.js, zuhause-bauleute.js): Ein kleiner Zeichner malt ihre
// Dreiecke ohne Grafikkarte in ein Bild – je Bewegungsbild einmal, danach wird nur noch kopiert (getSprite). Damit die Kelle auf dem
// Stein liegt und die Säge im Balken steckt, wird das Werkstück beim Malen einer Figur mitgerechnet, aber nicht mitgezeichnet.
//
// Bild: 32 Punkte je Kachel zur Seite, 30 je Kachel Höhe, 19,2 je Kachel Tiefe; der Ursprung eines Stücks liegt wie immer an pr.x, pr.y.

const B2 = { H: 30, T: 19.2, OY: -7, stuecke: new Map(), leute: new Map(), lokal: new Map(), rand: new Map(), t: 0, neu: 0, L: [] };

// === Zeichner ==============================================================================================================
// Rohdaten eines Modells: [Art, Daten]; Art 0 beleuchtet, 1 leuchtet, 2 beidseitig sichtbar
function b2Roh(bauen, haut = false) {
  const b = new Bake3(haut);
  const alt = GEO3_LOD;
  let info;
  GEO3_LOD = 0.6;
  try {
    info = bauen(b);
  } finally {
    GEO3_LOD = alt;
  }
  const R = [];
  for (const k of Object.keys(b.lists)) if (k !== 'shadow' && k !== 'umriss') R.push([k === 'glow' ? 1 : k === 'grass' ? 2 : 0, mergeRaw(b.lists[k], haut)]);
  return { R, info };
}
// Licht von links oben vorn; Glanz: Mitte zwischen Licht und Blick
const B2_L = [-0.46, 0.7, 0.55];
const B2_G = (() => { const v = [B2_L[0], B2_L[1] + 0.54, B2_L[2] + 0.84]; const l = Math.hypot(...v); return v.map((q) => q / l); })();
// Ecken ins Bild rechnen: x, y (Bildeinheiten), Nähe, Licht, Glanz
function b2Ecken(T, r) {
  const n = r.n;
  const E = { x: new Float32Array(n), y: new Float32Array(n), d: new Float32Array(n), l: new Float32Array(n), g: new Float32Array(n) };
  const P = r.pos;
  const N = r.nor;
  const K = T.K;
  const m = T.M ? T.M.elements : null;
  for (let i = 0; i < n; i++) {
    const o = i * 3;
    let [x, y, z, a, b, c] = [P[o], P[o + 1], P[o + 2], N[o], N[o + 1], N[o + 2]];
    if (K) {
      let [X, Y, Z, A, B, C] = [0, 0, 0, 0, 0, 0];
      for (let k = 0; k < 4; k++) {
        const w = r.sw[i * 4 + k];
        if (w <= 0) continue;
        const e = K[r.si[i * 4 + k]].elements;
        X += w * (e[0] * x + e[4] * y + e[8] * z + e[12]);
        Y += w * (e[1] * x + e[5] * y + e[9] * z + e[13]);
        Z += w * (e[2] * x + e[6] * y + e[10] * z + e[14]);
        A += w * (e[0] * a + e[4] * b + e[8] * c);
        B += w * (e[1] * a + e[5] * b + e[9] * c);
        C += w * (e[2] * a + e[6] * b + e[10] * c);
      }
      [x, y, z, a, b, c] = [X, Y, Z, A, B, C];
    } else if (m) {
      [x, y, z] = [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
      [a, b, c] = [m[0] * a + m[4] * b + m[8] * c, m[1] * a + m[5] * b + m[9] * c, m[2] * a + m[6] * b + m[10] * c];
    }
    const l = 1 / (Math.hypot(a, b, c) || 1);
    E.x[i] = x * 32;
    E.y[i] = z * B2.T - y * B2.H + B2.OY;
    E.d[i] = y * 0.54 + z * 0.84;
    E.l[i] = (a * B2_L[0] + b * B2_L[1] + c * B2_L[2]) * l;
    E.g[i] = r.shine[i] ? r.shine[i] * Math.max(0, (a * B2_G[0] + b * B2_G[1] + c * B2_G[2]) * l) ** 16 : 0;
  }
  return E;
}
// Rand des Bildes aus allen sichtbaren Teilen, mit Platz für den Umriss
function b2Rand(teile) {
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const T of teile) {
    T.E = T.R.map(([, r]) => b2Ecken(T, r));
    if (T.nur) continue;
    for (const E of T.E) for (let i = 0; i < E.x.length; i++) {
      if (E.x[i] < x0) x0 = E.x[i];
      if (E.x[i] > x1) x1 = E.x[i];
      if (E.y[i] < y0) y0 = E.y[i];
      if (E.y[i] > y1) y1 = E.y[i];
    }
  }
  if (x1 < x0) return { x: 0, y: 0, w: 4, h: 4 };
  x0 = Math.floor(x0 - 2);
  y0 = Math.floor(y0 - 2);
  return { x: x0, y: y0, w: Math.ceil(x1 + 2) - x0, h: Math.ceil(y1 + 2) - y0 };
}
// teile: [{ R, M | K, nur }] – nur: verdeckt, wird aber selbst nicht gemalt. S: Punkte je Bildeinheit; vorn: Tiefe von einem früheren
// Bild gleicher Größe (b2Raster.tief), die ebenso verdeckt
function b2Raster(teile, rand, S, vorn) {
  const W = Math.ceil(rand.w * S);
  const H = Math.ceil(rand.h * S);
  const tief = vorn ? new Float32Array(vorn) : new Float32Array(W * H).fill(-1e6);
  const c = newCanvas(W, H);
  const x = c.getContext('2d', CPU_CANVAS);
  const bild = x.createImageData(W, H);
  const F = bild.data;
  for (const T of teile) T.R.forEach(([art, r], q) => {
    const E = T.E ? T.E[q] : b2Ecken(T, r);
    const { d: D, l: L, g: G } = E;
    const I = r.idx;
    const C = r.col;
    for (let i = 0; i + 2 < I.length; i += 3) {
      const a = I[i];
      const b = I[i + 1];
      const e = I[i + 2];
      const ax = (E.x[a] - rand.x) * S;
      const ay = (E.y[a] - rand.y) * S;
      const bx = (E.x[b] - rand.x) * S;
      const by = (E.y[b] - rand.y) * S;
      const ex = (E.x[e] - rand.x) * S;
      const ey = (E.y[e] - rand.y) * S;
      const fl = (bx - ax) * (ey - ay) - (ex - ax) * (by - ay);
      // Rückseiten weglassen
      if (fl === 0 || (fl > 0 && art !== 2)) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, ex) - 0.5));
      const x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, ex) - 0.5));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, ey) - 0.5));
      const y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, ey) - 0.5));
      if (x0 > x1 || y0 > y1) continue;
      const k = 1 / fl;
      const da = (by - ey) * k;
      const db = (ey - ay) * k;
      for (let py = y0; py <= y1; py++) {
        const v = py + 0.5;
        const u = x0 + 0.5;
        let wa = ((bx - u) * (ey - v) - (ex - u) * (by - v)) * k;
        let wb = ((ex - u) * (ay - v) - (ax - u) * (ey - v)) * k;
        for (let px = x0, j = py * W + x0; px <= x1; px++, j++, wa += da, wb += db) {
          const we = 1 - wa - wb;
          if (wa < -1e-5 || wb < -1e-5 || we < -1e-5) continue;
          const t = wa * D[a] + wb * D[b] + we * D[e];
          if (t <= tief[j]) continue;
          tief[j] = t;
          const f = j * 4;
          if (T.nur) { F[f + 3] = 0; continue; }
          let [R1, G1, B1] = [wa * C[a * 3] + wb * C[b * 3] + we * C[e * 3], wa * C[a * 3 + 1] + wb * C[b * 3 + 1] + we * C[e * 3 + 1], wa * C[a * 3 + 2] + wb * C[b * 3 + 2] + we * C[e * 3 + 2]];
          if (art !== 1) {
            // drei Stufen wie der Zeichenstil in 3D, der Schatten leicht kühl
            const l = art === 2 ? 0.5 : wa * L[a] + wb * L[b] + we * L[e];
            const h = l > 0.38 ? 1.08 : l > -0.02 ? 0.88 : 0.66;
            R1 *= h * (h < 0.7 ? 0.95 : 1);
            G1 *= h * (h < 0.7 ? 0.98 : 1);
            B1 *= h * (h < 0.7 ? 1.1 : 1);
            const g = wa * G[a] + wb * G[b] + we * G[e];
            if (g > 0.34) { R1 += 0.26; G1 += 0.26; B1 += 0.24; }
          }
          F[f] = R1 * 255;
          F[f + 1] = G1 * 255;
          F[f + 2] = B1 * 255;
          F[f + 3] = 255;
        }
      }
    }
  });
  // Innenkanten: liegt gleich daneben etwas deutlich näher, wird der Punkt dunkel (wie der Umriss in 3D)
  const n = Math.max(1, Math.round(S * 0.42));
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const j = py * W + px;
    if (!F[j * 4 + 3]) continue;
    const t = tief[j] + 0.06;
    if ((px >= n && tief[j - n] > t) || (px < W - n && tief[j + n] > t) || (py >= n && tief[j - n * W] > t) || (py < H - n && tief[j + n * W] > t)) {
      F[j * 4] *= 0.4;
      F[j * 4 + 1] *= 0.36;
      F[j * 4 + 2] *= 0.38;
    }
  }
  x.putImageData(bild, 0, 0);
  if (teile.every((T) => T.nur)) b2Raster.tief = tief;
  return c;
}
// Fertiges Bild aus dem Speicher; machen() liefert die Teile und wird nur beim ersten Mal gebraucht. S: Punkte je Bildeinheit
function b2Bild(key, machen, S) {
  let r = B2.rand.get(key);
  let T = null;
  if (!r) {
    T = machen();
    B2.rand.set(key, r = b2Rand(T));
  }
  return getSprite(key, r, (ctx) => {
    if (!T) { T = machen(); b2Rand(T); }
    ctx.drawImage(b2Raster(T, r, S || (r.w * r.h > 12000 ? 3 : 6)), r.x, r.y, r.w, r.h);
    T = null;
  });
}
const b2Da = (key) => spriteCache.has(typeof PIX !== 'undefined' && PIX.inWorld ? key + '|px' : key);

// === Gerüst und Arbeitsplätze ==============================================================================================
function b2Stueck(pr) {
  const key = pr.type + ':' + (pr.roof || '');
  let s = B2.stuecke.get(key);
  if (!s) {
    const p = { type: pr.type, roof: pr.roof };
    // vom Gerüst nur die Vorderseite: Seiten und Rückseite lägen in dieser Ansicht auf dem Haus
    s = b2Roh((b) => (pr.type === 'zhgeruest' ? bhGeruest3(b, zwM(null), ...zwGeruestRoof(pr.roof), true) : PROP3.zhbau(b, null, p)));
    B2.stuecke.set(key, s);
  }
  return s;
}
const b2Klein = (key, bauen) => { let s = B2.stuecke.get(key); if (!s) B2.stuecke.set(key, s = b2Roh(bauen)); return s; };
const b2StueckBild = (pr) => b2Bild('p:' + pr.type + ':' + (pr.roof || ''), () => [{ R: b2Stueck(pr).R }]);
if (typeof PROP_ART !== 'undefined') {
  for (const typ of ['zhgeruest', 'zhbau']) {
    PROP_ART[typ] = (ctx, pr) => { const sp = b2StueckBild({ type: typ, roof: pr && pr.roof }); const b = sp.bounds; ctx.drawImage(sp.img, b.x, b.y, b.w, b.h); };
    PROP_BOUNDS[typ] = { x: -40, y: -60, w: 80, h: 80 };
  }
}
if (typeof propSprite === 'function') {
  const _b2PropSprite = propSprite;
  // eslint-disable-next-line no-global-assign
  propSprite = function (pr) {
    return pr && (pr.type === 'zhgeruest' || pr.type === 'zhbau') ? b2StueckBild(pr) : _b2PropSprite.apply(this, arguments);
  };
}

// === Leute =================================================================================================================
function b2Figur(art, wz, v) {
  const key = art + wz + 'v' + (v || 0);
  let F = B2.leute.get(key);
  if (F) return F;
  const { R, info } = b2Roh((b) => blMann(b, art, wz, v), true);
  const group = new THREE.Group();
  const bones = info.rig.map(() => new THREE.Bone());
  info.rig.forEach((r, i) => {
    const pp = r.parent >= 0 ? info.rig[r.parent].pos : [0, 0, 0];
    bones[i].position.set(r.pos[0] - pp[0], r.pos[1] - pp[1], r.pos[2] - pp[2]);
    if (r.parent >= 0) bones[r.parent].add(bones[i]);
  });
  group.add(bones[0]);
  F = { key, R, m: info, group, a: { group, bones, model: info, rest: bones.map((q) => q.position.clone()) }, K: bones.map(() => new THREE.Matrix4()) };
  B2.leute.set(key, F);
  return F;
}
// Figur mit fertiger Haltung an P: Knochen ins Bild rechnen
function b2Steh(F, gr, P) {
  F.group.position.set(P.x, P.y, P.z);
  F.group.rotation.set(0, P.ry, 0);
  F.group.scale.setScalar(gr);
  F.group.updateMatrixWorld(true);
  F.a.bones.forEach((q, i) => { const r = F.m.rig[i].pos; F.K[i].makeTranslation(-r[0], -r[1], -r[2]).premultiply(q.matrixWorld); });
  return { R: F.R, K: F.K };
}
const b2Lage = (x, y, z, ry = 0, rx = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry)).multiply(new THREE.Matrix4().makeRotationX(rx));
const b2Punkt = (x, y, z) => [x * 32, z * B2.T - y * B2.H + B2.OY];
// derselbe Arbeitsplatz ohne Ort: Stück bei 0/0
function b2Lokal(O) {
  const key = O.pr.type + ':' + O.pr.roof + ':' + O.k + O.rang;
  let L = B2.lokal.get(key);
  if (!L) {
    L = blOrte({ props: [{ type: O.pr.type, roof: O.pr.roof, x: 0, y: 0.25 * TILE }] }).find((q) => q.k === O.k && q.rang === O.rang) || null;
    B2.lokal.set(key, L);
  }
  return L;
}

// Welches Bild der Bewegung gerade dran ist: [Kennung, Zeitpunkt, für den es gemalt wird]
const B2_MAUER = [0, 0.05, 0.1, 0.15, 0.21, 0.28, 0.34, 0.4, 0.45, 0.5, 0.55, 0.6, 0.66, 0.7];
const B2_PLAN = [0, 0.9, 1.8, 2.7, 3.45, 3.7, 4.05, 4.4, 4.6, 4.8, 5.1, 5.4, 5.7, 6, 6.3, 6.6, 7, 7.4, 7.65, 7.9, 8.6, 8.8, 9.05];
function b2Takt(O, T) {
  const k = O.k;
  if (O.wz === 'hammer' || O.wz === 'schmied') {
    const [n0, takt, pause] = BL_TAKT[k] || BL_TAKT.rahmen;
    const n = k === 'buehne' ? 3 + (Math.round(O.sd * 7) % 2) : n0;
    const P = n * takt + pause;
    const u = blRest(T, P);
    if (u < n * takt) { const f = Math.floor(blRest(u / takt, 1) * 7); return ['s' + f, ((f + 0.5) / 7) * takt]; }
    const f = Math.floor(((u - n * takt) / pause) * 6);
    const g = ((Math.floor(T / P) % 2) + 2) % 2;
    return ['p' + g + f, g * (n0 * takt + pause) + n0 * takt + ((f + 0.5) / 6) * pause];
  }
  if (k === 'buehne') { const f = Math.floor((blRest(T, 4.6) / 4.6) * 26); return ['v' + f, ((f + 0.5) / 26) * 4.6]; }
  if (k === 'saege') {
    const u = blRest(T, BL_SAEGE.d);
    if (u < BL_SAEGE.an) { const f = Math.floor(blRest(u / BL_SAEGE.takt, 1) * 8); return ['s' + f, (3 + (f + 0.5) / 8) * BL_SAEGE.takt]; }
    const f = Math.floor(((u - BL_SAEGE.an) / (BL_SAEGE.d - BL_SAEGE.an)) * 7);
    return ['p' + f, BL_SAEGE.an + ((f + 0.5) / 7) * (BL_SAEGE.d - BL_SAEGE.an)];
  }
  if (k === 'mauer') {
    const M = blMauerStand(T, O.st);
    const q = M.q;
    let f;
    let m;
    if (M.schau) { f = Math.floor(q * 8); m = (f + 0.5) / 8; } else if (q >= BL_MAUER.fertig) { f = q > 0.95 ? 21 : 20; m = f > 20 ? 0.975 : 0.925; } else if (q >= BL_MAUER.klopf) {
      f = Math.abs(Math.sin(((q - BL_MAUER.klopf) / (BL_MAUER.fertig - BL_MAUER.klopf)) * Math.PI * 4)) > 0.55 ? 31 : 30;
      m = f > 30 ? 0.725 : 0.754;
    } else { f = B2_MAUER.findIndex((g, i) => q < (B2_MAUER[i + 1] || 1)); m = (B2_MAUER[f] + B2_MAUER[f + 1]) / 2; }
    return [M.nr + '_' + f, (M.nr + m) * BL_MAUER.d];
  }
  if (k === 'moertel') { const f = Math.floor(blRest((T * 2.5) / 6.2832, 1) * 12); return ['r' + f, (4 + (f + 0.5) / 12) * (6.2832 / 2.5)]; }
  // Polier am Plantisch
  const u = blRest(T, BL_PLAN);
  const f = B2_PLAN.findIndex((g, i) => u < (B2_PLAN[i + 1] || BL_PLAN));
  return ['z' + O.wo + '_' + f, (B2_PLAN[f] + (B2_PLAN[f + 1] || BL_PLAN)) / 2];
}
// Teile für das Bild einer Figur an ihrem Arbeitsplatz
function b2Platz(O, tm) {
  const L = Object.assign({}, b2Lokal(O), { sd: 0, wo: O.wo });
  const F = b2Figur(O.art, O.wz, O.v);
  const gr = BL.gr * BL_MANN[O.art].gr;
  const P = { x: L.x, y: L.y, z: L.z, ry: L.ry };
  const E = blHaltung(F.a, tm, 0, L, P, gr, {});
  const T = [{ R: b2Stueck(O.pr).R, nur: 1 }, b2Steh(F, gr, P)];
  if (E.stein) T.push({ R: b2Klein('stein' + O.st, (b) => blSteinBau(b, O.st)).R, M: b2Lage(E.stein[0], E.stein[1], E.stein[2], E.stein[3]) });
  return T;
}
// Seilzieher: die Haltung hängt nur davon ab, wie weit das Seil gezogen ist
function b2Seil(O, f, zug) {
  const L = b2Lokal(O);
  const F = b2Figur(O.art, O.wz, O.v);
  const gr = BL.gr * BL_MANN[O.art].gr;
  blZiehen3(F.a, 0.6, 0, { P: blFig(L, gr, ...blEimer(L, 0).R), l: (1 + (f + 0.5) / 8) * BL_GRIFF, zug });
  return [b2Steh(F, gr, { x: L.x, y: 0, z: L.z, ry: L.ry })];
}
// Träger: Schritt oder Heben, mit oder ohne Brett; der Ursprung ist sein Fußpunkt
function b2Trag(O, was, ry, f) {
  const F = b2Figur(O.art, O.wz, O.v);
  const gr = BL.gr * BL_MANN[O.art].gr;
  const P = { x: 0, y: 0, z: 0, ry };
  let b = null;
  if (was === 'auf' || was === 'ab') b = blHeben(F.a, 0.4, 0, P, gr, (f + 0.5) / 8, was === 'auf');
  else {
    const phi = (f + 0.5) / 8;
    blGang3(F.a, 0.4, 0, { phi, v: 1, last: was === 'last' ? 1 : 0 });
    if (was === 'last') b = blSchulter(P, gr, 0.014 * Math.cos(phi * 12.566 + 0.9));
  }
  const T = [b2Steh(F, gr, P)];
  if (b) T.push({ R: b2Klein('brett', (q) => blTeil3.brett(q)).R, M: b2Lage(...b) });
  return T;
}
function b2Jubel(O, f) {
  const F = b2Figur(O.art, O.wz, O.v);
  const gr = BL.gr * BL_MANN[O.art].gr;
  const y = blJubel3(F.a, ((f + 0.5) / 8) * 1.1636, 0) * gr;
  return [b2Steh(F, gr, { x: 0, y, z: 0, ry: 0 })];
}

// === Je Bild ===============================================================================================================
// Bild der Figur besorgen: höchstens ein neues alle 50 ms, solange bleibt das vorige stehen
function b2Hol(D, key, machen) {
  if (!b2Da(key)) {
    const j = performance.now();
    if (D.sp && j < B2.neu) return D.sp;
    const sp = b2Bild(key, machen);
    // Rechenzeit auf mehrere Bilder verteilen: nach dem Malen viermal so lange Pause
    const e = performance.now();
    B2.neu = e + Math.max(50, (e - j) * 4);
    return (D.sp = sp);
  }
  return (D.sp = b2Bild(key, machen));
}
// eine Figur in die Liste der Welt-Objekte stellen (O aus blOrte, D gemerkter Zustand)
function b2Leute(list, t, O, D, k) {
  const pr = O.pr;
  const sd = O.sd;
  const T = t + sd * 3.1;
  const wer = 'b2:' + O.art + O.wz + 'v' + (O.v || 0) + ':';
  const e = { worldObj: 'b2', x: pr.x, y: pr.y + 0.02 + O.rang * 0.001, s: D.s, k, O, D, t };
  if (D.jubel != null) {
    // Freude: von der Bühne springt man herunter
    const u = t - D.jubel;
    const q = blWeich(u / 0.45);
    const h = D.y || 0;
    const f = Math.floor(blRest(t / 1.1636, 1) * 8);
    e.sp = b2Hol(D, wer + 'jubel' + f, () => b2Jubel(O, f));
    e.fx = D.fx;
    e.fy = D.fy + (h > 0.1 ? (h * B2.H + 0.75 * B2.T) * q - 14 * Math.sin(Math.PI * Math.min(1, u / 0.45)) : 0);
    e.ox = e.fx;
    e.oy = e.fy - B2.OY;
    e.y = Math.max(e.y, e.fy);
    list.push(e);
    return;
  }
  D.y = O.y;
  if (O.k === 'holz') {
    const W = O.weg;
    const S = blTrag(T, W);
    const [x, z, r] = blWegOrt(W, S.s);
    const vorn = (pr.y - 0.25 * TILE) * U3;
    const stapel = vorn > W.P[0][1] ? 0.12 * Math.sign(pr.x * U3 - W.P[0][0]) : Math.PI;
    const geht = S.ph === 'hin' || S.ph === 'her';
    // acht Blickrichtungen reichen; am Stapel zu ihm, am Ziel zur Baustelle
    let ry = S.ph === 'auf' ? stapel : S.ph === 'ab' ? Math.PI : r + (S.ph === 'her' ? Math.PI : 0);
    if (geht) ry = Math.round(ry / 0.7854) * 0.7854;
    const f = geht ? Math.floor(blRest((S.ph === 'hin' ? S.s : W.L - S.s) / (BL_TRAG.zyk * BL_MANN[3].gr), 1) * 8) : Math.min(7, Math.floor((S.ph === 'auf' ? S.k : 1 - S.k) * 8));
    const was = S.ph === 'hin' ? 'last' : S.ph === 'her' ? 'leer' : S.ph;
    e.sp = b2Hol(D, wer + was + Math.round(blRest(ry, 6.2832) * 10) + '_' + f, () => b2Trag(O, was, ry, f));
    // am Stapel gilt die flachere Tiefe der Stücke, unterwegs die der Karte
    const nah = 1 - Math.min(1, S.s / 0.9);
    D.fx = x * TILE;
    D.fy = z * TILE - (z - vorn) * (TILE - B2.T) * nah + B2.OY * nah;
    e.ox = D.fx;
    e.oy = D.fy - B2.OY;
    e.y = D.fy + 2;
    // das zuletzt abgelegte Brett bleibt am Ziel liegen, bis er das nächste holt
    if (S.ph === 'her' || (S.ph === 'ab' && S.k > 0.66)) {
      const z1 = W.P[W.P.length - 1];
      list.push({ worldObj: 'b2', x: z1[0] * TILE, y: z1[1] * TILE - 12, ox: z1[0] * TILE, oy: (z1[1] - 0.3) * TILE - B2.OY, s: 1, sp: b2Bild('b2:brett', () => [{ R: b2Klein('brett', (q) => blTeil3.brett(q)).R, M: b2Lage(0, 0.03, 0, Math.PI / 2 + 0.1) }]) });
    }
  } else if (O.k === 'seil') {
    const S = blSeil(T);
    const L = b2Lokal(O);
    const R = blEimer(L, S.h);
    const gr = BL.gr * BL_MANN[O.art].gr;
    const f = Math.floor(blRest(R.l / gr / BL_GRIFF, 1) * 8);
    e.sp = b2Hol(D, wer + pr.roof + S.zug + '_' + (S.zug ? f : 'h' + (S.h > 0.5 ? 1 : 0)), () => b2Seil(O, S.zug ? f : S.h > 0.5 ? 2 : 0, S.zug));
    [e.ox, e.oy] = [pr.x, pr.y];
    const P = b2Punkt(L.x, 0, L.z);
    [D.fx, D.fy] = [pr.x + P[0], pr.y + P[1]];
    // Rolle, Eimer und Hände für das Seil
    const wx = 0.03 * Math.sin(t * 1.7 + sd) * (0.4 + S.h);
    const q = L.G.sp * 0.07;
    e.seil = { r: b2Punkt(...R.R), q: q * 32, e: b2Punkt(R.R[0] + q + wx, R.y, R.R[2]), h: b2Punkt(...blWelt(L, gr, 0, 0.5, 0.2)), v: S.voll ? O.st : -1 };
  } else {
    const [id, tm] = b2Takt(O, T);
    e.sp = b2Hol(D, wer + pr.type + pr.roof + ':' + id, () => b2Platz(O, tm));
    [e.ox, e.oy] = [pr.x, pr.y];
    const L = b2Lokal(O);
    let fx = L.x;
    if (O.k === 'mauer') {
      const M = blMauerStand(T, O.st);
      const P = { x: L.x, z: L.z };
      blMauerRuck(M, P);
      fx = P.x;
      const n = blReihe(M);
      if (n) e.reihe = b2Bild('b2:reihe' + O.st + '_' + n, () => [{ R: b2Klein('reihe' + O.st + '_' + n, (b) => blReiheBau(b, O.st, n, M)).R, M: b2Lage(0, M.y, 0.2) }]);
      D.hit = M.q > BL_MAUER.klopf && M.q < BL_MAUER.fertig && !M.schau ? blRest((M.q - BL_MAUER.klopf) * BL_MAUER.d, 0.28) : 9;
      D.klang = 'stein';
    } else if (O.k === 'saege') {
      const S = blSaegeStand(T);
      D.hit = S.an > 0.5 ? blRest(T / BL_SAEGE.takt, 1) * BL_SAEGE.takt : 9;
      D.klang = 'saege';
      if (S.an > 0.3) e.span = b2Punkt(O.P[0], O.P[1] - 0.06, O.P[2]);
    } else if (O.wz === 'hammer' || O.wz === 'schmied') {
      const B = BL_TAKT[O.k];
      const S = blTakt(T, O.k === 'buehne' ? 3 + (Math.round(sd * 7) % 2) : B[0], B[1], B[2]);
      D.hit = S.alt;
      D.klang = O.wz === 'schmied' ? 'eisen' : 'holz';
      if (O.wz === 'schmied' && S.alt < 0.34) e.funken = [...b2Punkt(O.P[0], O.P[1] + 0.05, O.P[2]), S.alt / 0.34, S.k];
    }
    const P = b2Punkt(fx, L.y, L.z);
    [D.fx, D.fy] = [pr.x + P[0], pr.y + P[1]];
  }
  if (e.sp) list.push(e);
}
function b2Malen(ctx, o) {
  const b = o.sp.bounds;
  if (o.D && o.D.y < 0.1 || (o.D && o.D.jubel != null)) softShadow(ctx, o.D.jubel != null ? o.fx : o.D.fx, (o.D.jubel != null ? o.fy : o.D.fy) + 1, 11 * o.s, 4.2 * o.s, 0.32);
  ctx.save();
  if (o.s < 0.999) {
    const [x, y] = [o.D.fx, o.D.fy];
    ctx.translate(x, y);
    ctx.scale(o.s, o.s);
    ctx.translate(-x, -y);
  }
  if (o.seil) {
    // Seil: von den Händen über die Rolle zum Eimer
    const S = o.seil;
    const [x, y] = [o.ox, o.oy];
    const linie = (f, w) => {
      ctx.strokeStyle = f;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x + S.h[0], y + S.h[1]);
      ctx.lineTo(x + S.r[0] - S.q, y + S.r[1]);
      ctx.moveTo(x + S.r[0] + S.q, y + S.r[1]);
      ctx.lineTo(x + S.e[0], y + S.e[1]);
      ctx.stroke();
    };
    linie('#3a2a1c', 2.2);
    linie('#e2d3a8', 1.1);
    const E = b2Bild('b2:eimer' + S.v, () => [{ R: b2Klein('eimer' + S.v, (q) => (S.v < 0 ? blTeil3.eimer(q) : blTeil3.eimerv(q, S.v))).R }]);
    ctx.drawImage(E.img, x + S.e[0] + E.bounds.x, y + S.e[1] + E.bounds.y - B2.OY, E.bounds.w, E.bounds.h);
  }
  ctx.drawImage(o.sp.img, o.ox + b.x, o.oy + b.y, b.w, b.h);
  if (o.reihe) { const r = o.reihe.bounds; ctx.drawImage(o.reihe.img, o.ox + r.x, o.oy + r.y, r.w, r.h); }
  ctx.restore();
  if (o.funken) {
    const [fx, fy, u, k] = o.funken;
    glow(ctx, o.ox + fx, o.oy + fy, 15, '#ffb04a', 0.6 * (1 - u));
    for (let i = 0; i < 6; i++) {
      const w = i * 1.27 + k * 0.9;
      ctx.fillStyle = i % 2 ? '#ffe08a' : '#ff9a3c';
      const g = 2.1 * (1 - u * 0.6);
      ctx.fillRect(o.ox + fx + Math.cos(w) * 13 * u - g / 2, o.oy + fy - (12 + 3 * (i % 3)) * u + 15 * u * u + Math.sin(w) * 5 * u - g / 2, g, g);
    }
  }
  if (o.span) for (let i = 0; i < 3; i++) {
    const u = blRest((o.t + o.O.sd * 3.1) / BL_SAEGE.takt + i / 3, 1);
    ctx.fillStyle = i % 2 ? '#f6e2ae' : '#e2be7c';
    ctx.fillRect(o.ox + o.span[0] - 2 + i * 1.7 + 2 * u, o.oy + o.span[1] + 9 * u * u, 1.7, 1.4);
  }
  // Staub beim Kommen und Gehen
  if (o.k) for (let i = -1; i <= 1; i++) {
    ctx.fillStyle = 'rgba(217,203,168,' + (0.5 * Math.sin(Math.PI * o.k)).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(o.D.fx + i * 8 * (1.3 - o.k * 0.4), o.D.fy - 3 - 6 * o.k - (i ? 0 : 3), 4 + 3 * o.k, 0, 6.283);
    ctx.fill();
  }
}

if (typeof collectWorldObjects === 'function') {
  const _b2Collect = collectWorldObjects;
  // eslint-disable-next-line no-global-assign
  collectWorldObjects = function (list, x0, y0, x1, y1) {
    _b2Collect.apply(this, arguments);
    const w = game.world;
    if (!game.running || !w || !w.zg || (typeof V3 !== 'undefined' && V3.on)) return;
    const t = game.time;
    const dt = Math.max(0, Math.min(0.1, t - B2.t));
    B2.t = t;
    try {
      blWer(t, dt, (O) => O.x > x0 - 2 && O.x < x1 + 3 && O.z > y0 - 2 && O.z < y1 + 4, (O, D, k) => b2Leute(list, t, O, D, k));
    } catch (e) {
      if (!B2.fehler) console.error('Bauleute 2D', e);
      B2.fehler = e;
    }
  };
}
if (typeof drawWorldObject === 'function') {
  const _b2Draw = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (o.worldObj === 'b2') { b2Malen(ctx, o); return; }
    const pr = o.worldObj === 'prop' ? o.prop : null;
    const mein = pr && (pr.type === 'zhbau' || pr.type === 'zhgeruest');
    if (mein) {
      if (pr.type === 'zhbau') softShadow(ctx, o.x + 2, o.y - 2, 38, 13, 0.34);
      else { const w = zwGeruestRoof(pr.roof)[0]; softShadow(ctx, o.x, o.y + 2, w * 17 + 14, 9, 0.34); }
    }
    _b2Draw.apply(this, arguments);
    if (!mein) return;
    const an = 0.42 + 0.06 * Math.sin(game.time * 5 + o.x);
    if (pr.type === 'zhgeruest') { const L = b2Punkt(...bhLaterne(bhMass(...zwGeruestRoof(pr.roof)))); glow(ctx, o.x + L[0], o.y + L[1], 13, '#ffcf6a', an); return; }
    const k = bhBauRoof(pr.roof)[0];
    if (k === 'amboss') { const L = b2Punkt(0.66, 0.35, 0.12); glow(ctx, o.x + L[0], o.y + L[1], 16, '#ff8a4a', an + 0.1); }
    if (k === 'tisch') { const L = b2Punkt(0.08, 0.4, 0.02); glow(ctx, o.x + L[0], o.y + L[1], 10, '#ffcf6a', an); }
  };
}
