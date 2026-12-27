'use strict';
// Zuhause, Teil 22: der Bauernhof in der 2D-Ansicht (seit 16.68)
//   Dieselben Modelle und Bewegungen wie in 3D, gemalt vom Zeichner der Bauleute (b2Raster, zuhause-bauleute2d.js). Jedes Teil des Hofs
//   (hoTeile, zuhause-hof.js) ist ein eigenes Bild mit seiner vorderen Kante als Fußlinie: So laufen Hühner hinter dem Tisch und vor dem
//   Stall, und in der schrägen Sicht sitzt alles auf dem Boden. Zäune in die Tiefe sind je Feld ein Bild
//   Tiere: Die Haltung wird gerundet, jede gerundete Haltung einmal gemalt und dann nur noch kopiert; Bienen malt ho2Biene direkt
const HO2 = { teile: new Map(), alt: new Map(), t0: 0, aus: false, tier: 1.55 };

// Grundfläche eines Teils nach q Vierteldrehungen, in Kacheln um die Mitte des Hofs: [x0, z0, x1, z1]
function ho2Kasten(B, q) {
  const [a, b] = zuUm(B[0] * HO_G, B[1] * HO_G, q);
  const [c, d] = zuUm(B[2] * HO_G, B[3] * HO_G, q);
  return [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)];
}
// Bilder des Hofs: { key, x, z Fußpunkt (Kacheln um die Mitte), M Lage für den Zeichner, bau, S, sch Schatten }
function ho2Teile(st, f, q) {
  const key = st + '|' + f + '|' + q;
  let L = HO2.teile.get(key);
  if (L) return L;
  L = [];
  const bild = (T, id, box, k, bau, o = {}) => {
    const K = ho2Kasten(box, q);
    const x = (K[0] + K[2]) / 2;
    const z = o.z != null ? o.z : K[3];
    const M = new THREE.Matrix4().makeTranslation(-x, 0, -z * k).multiply(new THREE.Matrix4().makeScale(HO_G, HO_G, HO_G * k)).multiply(new THREE.Matrix4().makeRotationY((q * Math.PI) / 2));
    L.push({ id: id + 'r' + q, art: T.id, form: T.k, key: 'ho2:' + id + ':' + T.k + ':r' + q, x, z, M, bau, w: K[2] - K[0], d: K[3] - K[1], hoch: (T.hoch || 0) * HO_G, breit: T.breit, luft: T.luft });
  };
  for (const T of hoTeile(st, f)) {
    if (T.flach) {
      // Stroh, Körner und Kiesel in Streifen quer zum Bild, direkt gemalt (als Bild bekäme jeder Halm einen Umriss); Fußlinie ist die
      // hintere Kante
      const h = (q & 1 ? 2.05 : 1.6) * HO_G;
      for (let i = 0; i < 5; i++) {
        const [a, c] = [-h + (2 * h * i) / 5, -h + (2 * h * (i + 1)) / 5];
        L.push({ id: T.id + i, streu: ho2Streu(+T.k, q, a, c), x: 0, z: a });
      }
    } else if (T.felder && (T.id === 'zaunh' || T.id === 'zaunv') === !!(q & 1)) {
      // Zaun, der in die Tiefe läuft
      T.felder.forEach((e, i) => bild(T, T.id + i, [Math.min(e[0], e[2]) - 0.03, Math.min(e[1], e[3]) - 0.03, Math.max(e[0], e[2]) + 0.03, Math.max(e[1], e[3]) + 0.03], 1.667, (b, M) => T.bau(b, M, [e])));
    } else bild(T, T.id, T.box, T.felder ? 1 : T.luft ? 1.6 : 1.25, T.bau);
  }
  if (HO2.teile.size > 24) HO2.teile.clear();
  HO2.teile.set(key, L);
  return L;
}
// Stroh, Körner, Kiesel zwischen den Tiefen a und c: [Farbe, Strichbreite, [x, y, dx, dy, …]] in Bildpunkten ab der Tiefe a
function ho2Streu(scheune, q, a, c) {
  const F = new Map();
  const strich = (farbe, w, x, z, dx, dz) => {
    const [px, pz] = zuUm(x * HO_G, z * HO_G, q);
    if (pz < a || pz >= c) return;
    let G = F.get(farbe);
    if (!G) F.set(farbe, G = [farbe, w, []]);
    G[2].push(px * 32, (pz - a) * 32, dx, dz);
  };
  const halme = (x, z, n, R, v) => {
    for (let k = 0; k < n; k++) {
      const [w, r, d] = [zuHash(k, v) * 6.28, Math.sqrt(zuHash(k, v + 20)) * R, zuHash(k, v + 40) * 3.14];
      strich(k % 3 ? '#f0d68c' : '#94702f', 1.1, x + Math.cos(w) * r, z + Math.sin(w) * r, Math.cos(d) * 4.6, Math.sin(d) * 2.8);
    }
  };
  halme(-1.0, 0.05, 20, 0.45, 7);
  halme(-0.45, 0.5, 22, 0.6, 8);
  halme(0.05, 1.15, 8, 0.3, 11);
  if (scheune) halme(0.9, 0.04, 18, 0.5, 9);
  for (let k = 0; k < 14; k++) strich('#fbe08c', 1.2, -0.42 + (zuHash(k, 79) - 0.5) * 0.5, 0.46 + (zuHash(k, 81) - 0.5) * 0.36, 1.1, 0);
  for (let k = 0; k < 9; k++) { const w = k * 2.39; strich(k % 2 ? '#8c8170' : '#c2b8a2', 1.5, -0.4 + Math.cos(w) * 0.8, 0.42 + Math.sin(w) * 0.55, 1.6, 0); }
  // Büschel im Gras und am Zaun
  for (let k = 0; k < 30; k++) {
    const am = k > 19;
    const [x, z] = am ? [k < 25 ? -1.75 + (k - 20) * 0.3 : 0.55 + (k - 25) * 0.32, 1.52] : [0.42 + zuHash(k, 71) * 1.44, 0.2 + zuHash(k, 73) * 1.1];
    for (const [d, f] of [[-1.3, '#4f8230'], [0, '#9dcc62'], [1.3, '#6fa343']]) strich(f, 1, x + d / 36, z, d * 0.9, -4.2);
  }
  return [...F.values()];
}
// Heuschober: im Zeichner fehlt das Strohmuster der 3D-Fassung, dafür liegen hier Halme in Lagen auf dem Haufen
function ho2Halme(b, M, x, z, g) {
  const P = [[0.44, 0.1], [0.46, 0.24], [0.42, 0.38], [0.33, 0.52], [0.21, 0.66], [0.09, 0.78]];
  P.forEach(([r, y], j) => {
    const n = Math.round(9 + r * 34);
    for (let k = 0; k < n; k++) {
      const w = ((k + (j % 2) * 0.5) / n) * 6.283;
      const q = zuHash(k, j + 3);
      b.add(gmQ(0.03, 0.12, 0.012), ['#a87c30', '#f3d98c', '#c4963f', '#8f6726'][Math.floor(q * 4)], { parent: M, p: [x + Math.cos(w) * r * g * 1.01, (y + (q - 0.5) * 0.05) * g, z + Math.sin(w) * r * g * 1.01], r: [0, Math.PI / 2 - w, 0], mat: 'detail' });
    }
  });
}
// Bild holen; je Weltbild ist nur wenig Zeit zum Malen da, solange bleibt das vorige Bild desselben Teils stehen
function ho2Hol(id, key, machen, S, sofort) {
  if (!sofort && !b2Da(key) && performance.now() > HO2.t0) return HO2.alt.get(id) || null;
  const sp = b2Bild(key, machen, S);
  if (!sofort) HO2.alt.set(id, sp);
  return sp;
}

// === Tiere =================================================================================================================
// Figur für den Zeichner: Rohdaten und Knochen (wie b2Figur)
function ho2Figur(typ, i) {
  const key = 'ho' + typ + i;
  let F = B2.leute.get(key);
  if (F) return F;
  const rig = [{ parent: -1, pos: [0, 0, 0] }];
  const { R } = b2Roh((b) => (typ === 'huhn' ? hoHuhn(b, rig, 1, HO_ART[HO_HUEHNER[i].art], 10) : hoRind(b, rig, 1, HO_RINDER[i].fell, i)), true);
  const group = new THREE.Group();
  const bones = rig.map(() => new THREE.Bone());
  rig.forEach((r, n) => {
    const pp = r.parent >= 0 ? rig[r.parent].pos : [0, 0, 0];
    bones[n].position.set(r.pos[0] - pp[0], r.pos[1] - pp[1], r.pos[2] - pp[2]);
    if (r.parent >= 0) bones[r.parent].add(bones[n]);
  });
  group.add(bones[0]);
  F = { key, R, m: { rig }, group, a: { group, bones, rest: bones.map((q) => q.position.clone()) }, K: bones.map(() => new THREE.Matrix4()) };
  B2.leute.set(key, F);
  return F;
}
// Haltung auf ein Raster runden: gleiche Zahlen, gleiches Bild
const HO2_RUND = {
  huhn: { leib: 0.16, hals: 0.24, kopf: 0.24, ky: 0.45, kr: 0.2, fl: 0.4, bl: 0.31, br: 0.31, vor: 0.017 },
  rind: { hx: 0.26, hy: 0.3, kx: 0.3, ky: 0.3, mx: 0.13, s1: 0.4, s2: 0.5 }
};
function ho2Runden(typ, P) {
  const R = HO2_RUND[typ];
  const N = {};
  let key = '';
  for (const k in R) {
    const n = Math.round(P[k] / R[k]);
    N[k] = n * R[k];
    key += (n || 0) + ',';
  }
  return [N, key];
}
// Teile einer Figur in fester Haltung am Fußpunkt x, z (Kacheln), schon in der Größe des Hofs
function ho2Stellen(typ, i, N, ry, gr, x = 0, z = 0) {
  const F = ho2Figur(typ, i);
  const B = (n) => F.a.bones[1 + n];
  const R = (n) => F.a.rest[1 + n];
  const W = { x: 0, z: 0, ry: 0 };
  if (typ === 'huhn') hoHuhnLage(B, R, i, 0, HO_HUEHNER[i].g, W, Object.assign({ hoch: 0, atem: 0 }, N));
  else hoRindLage(B, R, Object.assign({}, HO_RINDER[i], W), i, 0, Object.assign({ atem: 0, kipp: HO_RINDER[i].was === 'liegt' ? 0.07 : 0, kz: 0, mz: 0 }, N));
  const T = b2Steh(F, gr, { x, y: 0, z, ry });
  // zwei Hühner derselben Art teilen sich die Figur nicht, dasselbe Huhn an zwei Orten schon: Lage mitnehmen
  return { R: T.R, K: T.K.map((m) => m.clone()) };
}
const ho2Bau = (T) => [{ R: b2Roh((b) => { T.bau(b, placeAt(0, 0, 0)); if (T.art === 'schober') ho2Halme(b, placeAt(0, 0, 0), 1.02, -0.74, +T.form); }).R, M: T.M }];
// Tiere zur Zeit t als { typ, i, x, z (Kacheln um die Mitte des Hofs), g, id, key, machen }
function ho2Tiere(st, t, q) {
  const L = [];
  const dir = (ry) => ((Math.round((ry + (q * Math.PI) / 2) / 0.7854) % 8) + 8) % 8;
  const dazu = (typ, i, x, z, ry, P, g) => {
    const [N, k] = ho2Runden(typ, P);
    const d = dir(ry);
    const [a, c] = zuUm(x * HO_G, z * HO_G, q);
    const gr = HO_G * (typ === 'huhn' ? HO2.tier : 1.08);
    L.push({ typ, i, x: a, z: c, g: g * gr, id: typ + i, key: 'ho2:' + typ + i + ':' + d + ':' + k, machen: () => [ho2Stellen(typ, i, N, d * 0.7854, gr)] });
  };
  HO_HUEHNER.forEach((h, i) => {
    if (st < h.ab) return;
    const W = hoWeg(i, t);
    const { x, z, ry } = W;
    dazu('huhn', i, x, z, ry, hoHuhnHaltung(W, i, t), h.g);
  });
  HO_RINDER.forEach((o, i) => { if (st >= o.ab) dazu('rind', i, o.x, o.z, o.ry, hoRindHaltung(o, i, t), o.g); });
  return L;
}
// Biene: Leib mit Streifen, die Flügel schwirren
function ho2Biene(ctx, x, y, i, t, dx) {
  const s = dx < 0 ? -1 : 1;
  ctx.fillStyle = 'rgba(255,255,255,' + (Math.sin(t * 60 + i) > 0 ? 0.85 : 0.45) + ')';
  ctx.beginPath();
  ctx.ellipse(x - 0.4 * s, y - 1.7, 1.5, 0.9, -0.5 * s, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#ffc531';
  ctx.beginPath();
  ctx.ellipse(x, y, 1.9, 1.35, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#3a2614';
  ctx.fillRect(x - 0.9, y - 1.3, 0.8, 2.6);
  ctx.fillRect(x + 0.6 * s, y - 1, 1.1, 2);
}

// === In die Welt ===========================================================================================================
function ho2Sammeln(list, x0, y0, x1, y1) {
  const w = game.world;
  // Karte und Fotos (dann läuft das Spiel „nicht“) brauchen sofort alles
  const sofort = !game.running;
  HO2.t0 = performance.now() + 7;
  const t = game.time;
  for (const g of w.zg) {
    const pr = g && g.props.find((e) => e.type === 'zhhof');
    if (!pr || pr.x < (x0 - 4) * TILE || pr.x > (x1 + 4) * TILE || pr.y < (y0 - 4) * TILE || pr.y > (y1 + 6) * TILE) continue;
    const [st, f] = hoRoof(pr.roof);
    const q = Math.round((pr.rot || 0) / (Math.PI / 2)) & 3;
    const [cx, cy] = [pr.x, pr.y - 0.25 * TILE];
    for (const T of ho2Teile(st, f, q)) {
      if (T.streu) {
        list.push({ worldObj: 'ho2', x: cx, y: cy + T.z * TILE, T });
        continue;
      }
      const sp = ho2Hol(T.id, T.key, () => ho2Bau(T), T.w * T.d > 3 || T.hoch ? 3 : 5, sofort);
      if (sp) list.push({ worldObj: 'ho2', x: cx + T.x * TILE, y: cy + T.z * TILE + (T.luft ? 0.3 : 0), sp, T, q });
    }
    const da = hoBaustelle(g, pr) ? 0 : hoDa(pr, t);
    if (da <= 0) continue;
    const zeit = t + (pr.x % 11);
    const s = hoGlatt(da);
    for (const A of ho2Tiere(st, zeit, q)) {
      const sp = ho2Hol(A.id + 'r' + q, A.key, A.machen, A.typ === 'huhn' ? 6 : 4, sofort);
      if (sp) list.push({ worldObj: 'ho2', x: cx + A.x * TILE, y: cy + A.z * TILE + 0.1, sp, A, s });
    }
    if (st >= 3) for (let i = 0; i < HO_BIENEN; i++) {
      const [a, h, c] = hoBieneOrt(i, zeit, st);
      const [x, z] = zuUm(a * HO_G, c * HO_G, q);
      const [vx] = zuUm(Math.cos(zeit * (1.05 + 0.13 * i) + i * 2.1), 0, q);
      list.push({ worldObj: 'ho2', x: cx + x * TILE, y: cy + z * TILE + 3, biene: i, h: h * HO_G * B2.H + 3, t: zeit, vx, s });
    }
    if (da < 1) for (let i = 0; i < 6; i++) {
      const [a, c] = zuUm((-1.0 + (i % 3) * 0.85) * HO_G, (0.1 + (i > 2 ? 0.6 : 0)) * HO_G, q);
      list.push({ worldObj: 'ho2', x: cx + a * TILE, y: cy + c * TILE + 1, staub: da });
    }
  }
}
// Figur hinter Stall, Scheune oder Baum: das Bild wird durchsichtig
function ho2Verdeckt(o) {
  const p = game.player;
  if (!o.T.hoch || !p || !game.running || p.dead) return false;
  const dy = feetY(p) - o.y;
  return Math.abs(p.x - o.x) < ((o.T.breit || o.T.w) / 2) * TILE + 8 && dy < -o.T.d * TILE && dy > -o.T.hoch * B2.H - o.T.d * 24 - 6;
}
function ho2Malen(ctx, o) {
  if (o.biene != null) {
    if (o.s < 0.5) return;
    ctx.fillStyle = 'rgba(20,14,8,.22)';
    ctx.fillRect(o.x - 1.5, o.y - 3.5, 3, 1.2);
    ho2Biene(ctx, o.x, o.y - o.h, o.biene, o.t, o.vx);
    return;
  }
  if (o.staub != null) {
    ctx.fillStyle = 'rgba(217,203,168,' + (0.5 * Math.sin(Math.PI * o.staub)).toFixed(3) + ')';
    ctx.beginPath();
    ctx.arc(o.x, o.y - 5 - 10 * (1 - o.staub), 6 + 5 * (1 - o.staub), 0, 6.283);
    ctx.fill();
    return;
  }
  if (o.T && o.T.streu) {
    for (const [f, w, L] of o.T.streu) {
      ctx.strokeStyle = f;
      ctx.lineWidth = w;
      ctx.beginPath();
      for (let i = 0; i < L.length; i += 4) {
        ctx.moveTo(o.x + L[i] - L[i + 2] / 2, o.y + L[i + 1] - L[i + 3] / 2);
        ctx.lineTo(o.x + L[i] + L[i + 2] / 2, o.y + L[i + 1] + L[i + 3] / 2);
      }
      ctx.stroke();
    }
    return;
  }
  const b = o.sp.bounds;
  if (o.A) {
    const g = o.A.g * o.s;
    if (o.A.typ === 'huhn') softShadow(ctx, o.x + 0.6, o.y, 4.4 * g, 2 * g, 0.34);
    else softShadow(ctx, o.x + 1, o.y, 12.5 * g, 5.2 * g, 0.36);
    ctx.save();
    ctx.translate(o.x, o.y);
    ctx.scale(o.s, o.s);
    ctx.drawImage(o.sp.img, b.x, b.y - B2.OY, b.w, b.h);
    ctx.restore();
    return;
  }
  const T = o.T;
  if (!T.luft) {
    const d = T.d * B2.T * 1.25;
    if (T.breit) softShadow(ctx, o.x + 3, o.y - 2, 17, 7, 0.34);
    else softShadow(ctx, o.x + 2, o.y - d / 2 + 1, T.w * 18 + 3, d / 2 + 3.5, T.hoch ? 0.42 : 0.26);
  }
  ctx.save();
  if (ho2Verdeckt(o)) ctx.globalAlpha *= 0.5;
  ctx.drawImage(o.sp.img, o.x + b.x, o.y - B2.OY + b.y, b.w, b.h);
  ctx.restore();
  // Laternen am Tor, goldenes Ei auf dem Bogen
  if (T.art === 'tor') {
    const t = game.time;
    const auf = (px, py, pz) => { const [a, c] = zuUm(px * HO_G, pz * HO_G, o.q); return [o.x + (a - T.x) * 32, o.y - (T.z - c) * B2.T * 1.25 - py * HO_G * B2.H]; };
    if (parseInt(T.form, 10) >= 3) for (const s of [-1, 1]) { const [x, y] = auf(s * 0.51, 0.74, 1.44); glow(ctx, x, y, 10, '#ffcf6a', 0.32 + 0.07 * Math.sin(t * 4 + s)); }
    if (T.form.endsWith('g')) { const [x, y] = auf(0, 1.18, 1.42); glow(ctx, x, y, 11, '#ffe08a', 0.34 + 0.2 * Math.max(0, Math.sin(t * 1.9)) ** 4); }
  }
}
if (typeof collectWorldObjects === 'function') {
  const _ho2Collect = collectWorldObjects;
  // eslint-disable-next-line no-global-assign
  collectWorldObjects = function (list, x0, y0, x1, y1) {
    const n0 = list.length;
    const r = _ho2Collect.apply(this, arguments);
    if (HO2.aus || !game.world || !game.world.zg) return r;
    try {
      ho2Sammeln(list, x0, y0, x1, y1);
      for (let i = list.length - 1; i >= n0; i--) if (list[i].worldObj === 'prop' && list[i].prop.type === 'zhhof') list.splice(i, 1);
    } catch (err) {
      // zur Not steht der Hof als ein Bild da
      HO2.aus = true;
      console.warn('Bauernhof 2D:', err);
    }
    return r;
  };
}
if (typeof drawWorldObject === 'function') {
  const _ho2Draw = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (o.worldObj === 'ho2') return ho2Malen(ctx, o);
    return _ho2Draw.apply(this, arguments);
  };
}

// === Als ein Bild: Laden, Stück in der Hand, Karte =========================================================================
function ho2Ganz(pr) {
  const [st, f] = hoRoof(pr.roof);
  const q = Math.round((pr.rot || 0) / (Math.PI / 2)) & 3;
  return b2Bild('ho2ganz:' + st + 'f' + f + ':r' + q, () => {
    const S = new THREE.Matrix4().makeScale(1, 1, 1.5);
    const M = S.clone().multiply(new THREE.Matrix4().makeRotationY((q * Math.PI) / 2)).multiply(new THREE.Matrix4().makeScale(HO_G, HO_G, HO_G));
    const T = [{ R: b2Roh((b) => { hoErde3(b, placeAt(0, 0, 0), st); for (const Q of hoTeile(st, f)) if (!Q.flach) Q.bau(b, placeAt(0, 0, 0)); if (st < 5) ho2Halme(b, placeAt(0, 0, 0), 1.02, -0.74, st >= 2 ? 1.06 : 0.82); }).R, M }];
    for (const A of ho2Tiere(st, 3.3, q)) {
      const [N] = ho2Runden(A.typ, A.typ === 'huhn' ? hoHuhnHaltung(hoWeg(A.i, 3.3), A.i, 3.3) : hoRindHaltung(HO_RINDER[A.i], A.i, 3.3));
      const ry = (A.typ === 'huhn' ? hoWeg(A.i, 3.3).ry : HO_RINDER[A.i].ry) + (q * Math.PI) / 2;
      T.push(ho2Stellen(A.typ, A.i, N, ry, HO_G * (A.typ === 'huhn' ? 1.15 : 1), A.x, A.z * 1.5));
    }
    return T;
  }, 3);
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhhof = (ctx, pr) => { const sp = ho2Ganz(pr || {}); const b = sp.bounds; ctx.drawImage(sp.img, b.x, b.y, b.w, b.h); };
  PROP_BOUNDS.zhhof = { x: -84, y: -100, w: 168, h: 170 };
}
if (typeof propSprite === 'function') {
  const _ho2PropSprite = propSprite;
  // eslint-disable-next-line no-global-assign
  propSprite = function (pr) {
    if (pr && pr.type === 'zhhof') return ho2Ganz(pr);
    return _ho2PropSprite.apply(this, arguments);
  };
}
