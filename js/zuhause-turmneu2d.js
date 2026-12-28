'use strict';
// =====================================================================
// Gewitter-, Golem-, Drachen- und Seelenturm in der 2D-Ansicht (seit 16.67, docs/zuhause.md Teil 21).
// Es sind dieselben Modelle und Haltungen wie in 3D (zuhause-turmneu.js, zuhause-turmwesen.js), gemalt vom Zeichner der Bauleute
// (zuhause-bauleute2d.js): der Turm einmal je Seite, die Figur einmal je Haltung und Blickrichtung. Neue Bilder entstehen nur nach und
// nach (b2Hol macht nach jedem Bild eine Pause), bis dahin bleibt das letzte stehen – so stockt nichts.
// =====================================================================
const TN2 = { fig: new Map(), roh: new Map(), maul: new Map(), feinde: [], tf: -1 };
const TN2_R = 8; // Blickrichtungen
const TN2_REIF = 12; // Bilder der Kupferreifen (halbe Umdrehung, danach sehen sie wieder gleich aus)

// Rohdaten des Turms (verdeckt den unteren Teil der Figur)
function tn2Roh(roof) {
  let r = TN2.roh.get(roof);
  if (!r) TN2.roh.set(roof, r = b2Roh((b) => PROP3.zhturm(b, placeAt(0, 0, 0), { type: 'zhturm', roof, x: 0 })).R);
  return r;
}
function tn2Figur(ai, st) {
  const key = ai * 10 + st;
  let F = TN2.fig.get(key);
  if (F !== undefined) return F;
  const { R, info } = b2Roh((b) => tnFigurBau(b, ai, st), true);
  if (!info) { TN2.fig.set(key, null); return null; }
  const group = new THREE.Group();
  const bones = info.rig.map(() => new THREE.Bone());
  info.rig.forEach((r, i) => {
    const pp = r.parent >= 0 ? info.rig[r.parent].pos : [0, 0, 0];
    bones[i].position.set(r.pos[0] - pp[0], r.pos[1] - pp[1], r.pos[2] - pp[2]);
    if (r.parent >= 0) bones[r.parent].add(bones[i]);
  });
  group.add(bones[0]);
  F = { key, R, m: info, group, a: { group, bones, model: info, rest: bones.map((q) => q.position.clone()), ai, st }, K: bones.map(() => new THREE.Matrix4()) };
  TN2.fig.set(key, F);
  return F;
}
// Haltungen: Name → Angaben für tnHaltung3 (alt: Zeit seit dem Schuss)
const TN2_H = {
  5: { r0: { t: 0.6, wach: 0, alt: 9, cd: 3 }, r1: { t: 9.3, wach: 0, alt: 9, cd: 3 }, h: { wach: 1, alt: 2.9, cd: 3 }, a: { wach: 1, alt: 0.15, cd: 3 }, w: { wach: 1, alt: 0.3, cd: 3 }, n: { wach: 1, alt: 0.47, cd: 3 }, g: { wach: 1, alt: 1.3, cd: 3 }, z: { wach: 1, alt: 1.64, cd: 3 } },
  6: { r0: { t: 1, wach: 0, alt: 99, kopf: -0.5 }, r1: { t: 2.2, wach: 0, alt: 99, kopf: 0.45 }, w: { t: 1, wach: 1, alt: 99, neig: 0.5 }, l: { wach: 1, alt: 0.27, atem: 1.2, neig: 0.6 }, f0: { wach: 1, alt: 0.62, atem: 1.2, neig: 0.75 }, f1: { wach: 1, alt: 0.86, atem: 1.2, neig: 0.75 },
    d0: { t: 0.121, wach: 1, alt: 99, flug: 1 }, d1: { t: 0.242, wach: 1, alt: 99, flug: 1 }, d2: { t: 0.363, wach: 1, alt: 99, flug: 1 }, d3: { t: 0.483, wach: 1, alt: 99, flug: 1 } },
  7: { r0: { t: 0, wach: 0, alt: 9 }, r1: { t: 1.05, wach: 0, alt: 9 }, r2: { t: 2.1, wach: 0, alt: 9 }, r3: { t: 3.14, wach: 0, alt: 9 }, s0: { t: 0.4, wach: 1, alt: 0.1, kraft: 0.6 }, s1: { t: 1.3, wach: 1, alt: 0.1, kraft: 0.6 }, s2: { t: 2.3, wach: 1, alt: 0.1, kraft: 0.6 } }
};
// Schlüssel und Bauplan eines Figurenbilds; q: Drehung des Turms, dir: Blick (0 … 7), h: Name der Haltung bzw. Nummer des Reifenbilds
function tn2Figurbild(ai, st, q, dir, h) {
  const flug = ai === 6 && h[0] === 'd';
  const key = `tn2:${ai}${st}:${flug ? 'f' : q}:${dir}:${h}`;
  return [key, () => {
    const F = tn2Figur(ai, st);
    if (!F) return [];
    const f = zqForm('zhturm', '', 0);
    if (ai === 4) {
      tnHaltungSpule(F.a, 0, 0, { alt: 99 });
      const w = (+h / TN2_REIF) * Math.PI;
      const B = F.a.bones;
      B[1].rotation.set(0, w * 0.34, 0);
      B[2].rotation.set(0.5 + w, 0.2, 0, 'YXZ');
      B[3].rotation.set(1 - w, 0.7, 0.4, 'YXZ');
      B[4].rotation.set(2.2 + w, -1.1, 0.2, 'YXZ');
      if (B[5]) B[5].rotation.set(0.12, w * 2, 0.1, 'YXZ');
      if (B[6]) B[6].rotation.set(0.24, -w / 3, 0.12, 'XYZ');
    } else tnHaltung3(F.a, (TN2_H[ai][h].t || 0) + 4.189, 1, Object.assign({ fest: 1, dt: 0 }, TN2_H[ai][h]));
    const T = b2Steh(F, tnFigurG(ai, st) * f.g, { x: 0, y: flug ? 0 : tnFigurY(ai, st) * f.g - f.dy / B2.H, z: 0, ry: (dir / TN2_R) * Math.PI * 2 });
    if (ai === 6) {
      const p = new THREE.Vector3(0, -0.02, 0.36).applyMatrix4(F.a.bones[BQ.head].matrixWorld);
      TN2.maul.set(key, b2Punkt(p.x, p.y, p.z));
    }
    return flug ? [T] : [{ R: tn2Roh('w' + ai + st), M: zqMat(q, f), nur: true }, T];
  }];
}
// Turm mit seiner Figur in einem Bild (Karte im Bauladen, Stück in der Hand)
function tn2Ganz(roof, q) {
  const R = zt2Roof(roof);
  if (R.kap) return zqPropBild({ type: 'zhturm', roof, x: 0 }, 0);
  return b2Bild('tn2g:' + roof + ':' + q, () => {
    const f = zqForm('zhturm', '', 0);
    const [, machen] = tn2Figurbild(R.ai, R.st, q, (q * 2 + (R.ai === 6 ? 1 : 0)) % TN2_R, R.ai === 4 ? '2' : R.ai === 6 ? 'l' : 'r0');
    const T = machen();
    return [{ R: tn2Roh(roof), M: zqMat(q, f) }, T[T.length - 1]];
  });
}
function tn2Feinde() {
  if (TN2.tf !== game.time) {
    TN2.tf = game.time;
    TN2.feinde = ZUH.size || ZUL ? monstersNear(game.player.x, game.player.y, 26 * TILE).filter((m) => m.zuRole && !m.dead) : [];
  }
  return TN2.feinde;
}
// welche Haltung gerade?
function tn2Haltung(ai, t, sd, S, alt, T, wach) {
  if (ai === 4) return String(Math.floor(t * 6 + sd * 3) % TN2_REIF);
  if (ai === 5) {
    if (wach < 0.5) return Math.sin(t * 0.5 + sd) > 0 ? 'r0' : 'r1';
    const g1 = Math.min(1.35, T.cd * 0.56);
    const g2 = Math.min(1.9, T.cd * 0.84);
    return alt < 0.07 ? 'h' : alt < 0.22 ? 'a' : alt < 0.37 ? 'w' : alt < 0.75 ? 'n' : alt < g1 + 0.12 ? 'g' : alt < (g1 + g2) / 2 + 0.12 ? 'z' : 'h';
  }
  if (ai === 6) {
    if (S && !S.k) {
      if (alt < TN_ATEM) return 'l';
      if (alt < TN_ATEM + tnAtemZeit(T)) return Math.floor(alt * 7) & 1 ? 'f1' : 'f0';
    }
    return wach > 0.5 ? 'w' : Math.sin(t * 0.4 + sd) > 0.2 ? 'r0' : 'r1';
  }
  return S && alt < T.cd * 1.5 ? 's' + (Math.floor(t * 5 + sd) % 3) : 'r' + (Math.floor(t * 1.6 + sd) & 3);
}
const tn2Schweb = (ai, t, sd) => (ai === 7 ? 1.4 * Math.sin(t * 1.5 + sd) : 0);
// Figur auf dem Turm o.prop malen (nach dem Turm selbst)
function tn2Wesen(ctx, o, R) {
  const pr = o.prop;
  const t = game.time;
  const { ai, st } = R;
  const py = pr.y - 0.25 * TILE;
  const sd = (pr.x * 0.013 + pr.y * 0.007) % 7;
  const code = pr.zuCode || R.code;
  const S = ZT_SCHUSS.get(ztRund(pr.x, py));
  const alt = S ? t - S.t : 99;
  const T = tnWerte(pr, code);
  const dt = Math.max(0, Math.min(0.1, t - (pr.tn2T == null ? t : pr.tn2T)));
  pr.tn2T = t;
  const D = pr.tn2 || (pr.tn2 = {});
  const q = zuDreh(code);
  let dir = 0;
  if (ai !== 4) {
    tnBlick(pr, py, t, dt, sd, ai, q, tnZiel(pr, py, S, alt, T, tn2Feinde()), 9);
    dir = ((Math.round((pr.ztW / (Math.PI * 2)) * TN2_R) % TN2_R) + TN2_R) % TN2_R;
  }
  if (ai === 6 && S && S.k === 12 && alt < TN_FLUG.dauer) return; // fliegt gerade (tn2FlugMalen)
  const [key, machen] = tn2Figurbild(ai, st, q, dir, tn2Haltung(ai, t, sd, S, alt, T, pr.tnWach || 0));
  const sp = b2Hol(D, key, machen);
  if (b2Da(key)) D.key = key;
  const b = sp.bounds;
  const f = zqForm('zhturm', '', 0);
  const y0 = pr.y - tnFigurY(ai, st) * f.g * B2.H + f.dy + B2.OY; // Fuß der Figur im Bild
  if (ai === 7) glow(ctx, pr.x, y0 - 4, 24 + 5 * Math.sin(t * 2.3 + sd), '#a86cff', 0.3);
  ctx.drawImage(sp.img, pr.x + b.x, pr.y + b.y + tn2Schweb(ai, t, sd), b.w, b.h);
  if (ai === 4) {
    // Blitze zwischen Kugel und Fangarmen, beim Schuss flammt die Kugel auf
    const an = Math.exp(-alt * 7);
    glow(ctx, pr.x, y0, 15 + 4 * Math.sin(t * 3 + sd) + 26 * an, '#8fc8ff', 0.34 + 0.5 * an);
    const F = TN_ARM[st];
    const n = F.n;
    for (let j = 0; j < 2 + (an > 0.3 ? n : 0); j++) {
      const z = Math.floor(t / 0.08 + j * 0.37 + sd * 9);
      if (j < 2 && zuHash(z >> 1, j + sd) > 0.5) continue;
      const w = F.a + (q * Math.PI) / 2 + ((j < 2 ? Math.floor(zuHash(z >> 2, j * 3 + 1) * n) : j - 2) / n) * Math.PI * 2;
      blz2(ctx, pr.x + Math.sin(w) * 4, y0 + Math.cos(w) * 3, pr.x + Math.sin(w) * F.r * 32, y0 + Math.cos(w) * F.r * 19.2 - F.h * B2.H, 1.5, 0.95, z * 1.7 + j, { segs: 4, jit: 2.2, color: '#8fdcff' });
    }
  } else if (ai === 7) for (let i = 0; i < 4; i++) {
    const u = (t * 0.42 + zuHash(i, sd)) % 1;
    dot(ctx, pr.x + Math.sin(i * 2 + u * 4) * 9 * (1 - u * 0.6), y0 + 14 - u * 30, 1.3, 1.3, i % 2 ? '#e2d0ff' : '#ffffff');
  }
}
if (typeof drawWorldObject === 'function') {
  const _tn2Malen = drawWorldObject;
  // eslint-disable-next-line no-global-assign
  drawWorldObject = function (ctx, o) {
    if (o.worldObj === 'tnflug') { tn2FlugMalen(ctx, o); return undefined; }
    const r = _tn2Malen.apply(this, arguments);
    if (o.worldObj !== 'prop' || o.prop.type !== 'zhturm') return r;
    const R = zt2Roof(o.prop.roof);
    if (R.ai < 4 || R.kap) return r;
    ctx.save();
    if (occludesPlayer(o)) ctx.globalAlpha = 0.45;
    try { tn2Wesen(ctx, o, R); } catch (err) { if (!TN2.fehler) console.error('Zuhause: Figur auf dem Turm', err); TN2.fehler = err; }
    ctx.restore();
    return r;
  };
}

const _tn2A = { x: 0, y: 0 };
const _tn2B = { x: 0, y: 0 };
// --- Strahlen, Feuer und Flug (über allem) -------------------------------------------------------------------------------------------------
function tn2Seelenstrahl(ctx, x, y, m, k, t, sd) {
  ztOrt2(m.x, ztFuss(m), 15, _tn2B);
  const X = _tn2B.x;
  const Y = _tn2B.y;
  const L = Math.hypot(X - x, Y - y) || 1;
  const qx = -(Y - y) / L;
  const qy = (X - x) / L;
  ctx.lineCap = 'round';
  for (const [w, a, f] of [[7 + 4 * k, 0.28, '#7a3ce0'], [3 + 1.6 * k, 0.95, '#a873ff'], [1.2 + 0.8 * k, 1, '#ffffff']]) for (let s = 0; s < 2; s++) {
    ctx.globalAlpha = a;
    ctx.strokeStyle = f;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const e = Math.sin(u * Math.PI) * (2.4 + 2.6 * k) * Math.sin(u * L * 0.09 - t * 11 + s * Math.PI + sd);
      if (i) ctx.lineTo(x + (X - x) * u + qx * e, y + (Y - y) * u + qy * e);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 7; i++) {
    const u = 1 - ((t * 0.85 + i / 7 + sd) % 1);
    const w = t * 5 + i * 2.4;
    dot(ctx, x + (X - x) * u + Math.cos(w) * 5, y + (Y - y) * u + Math.sin(w) * 4, 2, 2, i % 2 ? '#ffffff' : '#d9b8ff');
  }
  glow(ctx, X, Y, 20 + 8 * k, '#b07cff', 0.5);
}
function tn2Feuerstrahl(ctx, ax, ay, bx, by, op, t, sd) {
  const w = Math.atan2(by - ay, bx - ax);
  const L = Math.hypot(bx - ax, by - ay);
  const n = Math.max(6, Math.min(13, Math.round(L / 15)));
  for (let i = n - 1; i >= 0; i--) {
    const u = (i + ((t * 5) % 1)) / n;
    const s = 9 + 20 * u;
    const q = Math.sin(t * 13 + i * 2.1 + sd) * 4 * u;
    flame2d(ctx, ax + (bx - ax) * u - Math.sin(w) * q, ay + (by - ay) * u + Math.cos(w) * q, s * 1.15, s * 1.9, t + i * 0.13, sd + i, op * (1 - u * 0.25), w + Math.PI / 2);
  }
  ctx.globalAlpha = op;
  dot(ctx, ax + Math.cos(w) * 5, ay + Math.sin(w) * 5, 4.5, 3.6, '#fff1c8');
  for (let i = 0; i < 5; i++) flame2d(ctx, bx + Math.cos(i * 1.26 + sd) * 15, by + 5 + Math.sin(i * 1.26 + sd) * 7, 16, 25 + 6 * Math.sin(t * 9 + i), t + i * 0.3, sd + i * 2, 0.95 * op);
  ctx.globalAlpha = 1;
  glow(ctx, bx, by - 6, 44, '#ff7a2a', 0.36 * op);
  for (let i = 0; i < 6; i++) {
    const u = (t * 2.6 + i * 0.17) % 1;
    ctx.globalAlpha = op * (1 - u);
    dot(ctx, ax + (bx - ax) * u + Math.sin(i * 5) * 12 * u, ay + (by - ay) * u - 10 * u * zuHash(i, 3), 1.4, 1.4, i % 2 ? '#ffd27a' : '#fff1c8');
  }
  ctx.globalAlpha = 1;
}
// Sturzflug: Ort auf der Bahn (Welt-Einheiten) und Blickrichtung. Der Drache steht als eigenes Ding in der Welt, sein Feuer liegt in der
// Effekt-Ebene darüber
function tn2Bahn(S, t) {
  const st = zuTSt(S.code);
  const H = ZT_PH[6][st];
  const u = Math.max(0, Math.min(1, (t - S.t) / TN_FLUG.dauer));
  tnBahnOrt(S, H, u, _tnO);
  tnBahnOrt(S, H, Math.min(1, u + 0.02), _tnO2);
  const dx = _tnO2.x - _tnO.x;
  const dz = _tnO2.z - _tnO.z;
  if (Math.hypot(dx, dz) > 0.004) S.w2 = Math.atan2(dx, dz);
  S.dir = ((Math.round(((S.w2 || 0) / (Math.PI * 2)) * TN2_R) % TN2_R) + TN2_R) % TN2_R;
  S.fx = _tnO.x * TILE;
  S.fy = _tnO.z * TILE;
  S.fh = _tnO.y * B2.H;
  return st;
}
function tn2FlugMalen(ctx, o) {
  const { S, st } = o;
  const [key, machen] = tn2Figurbild(6, st, 0, S.dir, 'd' + (Math.floor(game.time * 8.3) & 3));
  const sp = b2Hol(S, key, machen);
  if (b2Da(key)) S.key = key;
  softShadow(ctx, S.fx, S.fy, 24, 8, 0.3);
  const b = sp.bounds;
  ctx.drawImage(sp.img, S.fx + b.x, S.fy - S.fh + b.y, b.w, b.h);
}
if (typeof collectWorldObjects === 'function') {
  const _tn2Sammeln = collectWorldObjects;
  // eslint-disable-next-line no-global-assign
  collectWorldObjects = function (list) {
    const r = _tn2Sammeln.apply(this, arguments);
    const t = game.time;
    if (!ZT_SCHUSS.size || !(TN.schuss > t - 4) || (typeof V3 !== 'undefined' && V3.on)) return r;
    for (const S of ZT_SCHUSS.values()) if (S.k === 12 && S.code && zuTAi(S.code) === 6 && t - S.t < TN_FLUG.dauer) {
      const st = tn2Bahn(S, t);
      list.push({ worldObj: 'tnflug', x: S.fx, y: S.fy, S, st });
    }
    return r;
  };
}
function tn2Oben(ctx) {
  const t = game.time;
  for (const S of ZT_SCHUSS.values()) {
    if (!S.code || t - S.t > 4) continue;
    const ai = zuTAi(S.code);
    const st = zuTSt(S.code);
    const alt = t - S.t;
    const T = S.T || (S.T = zuTWerte(S.code));
    const f = zqForm('zhturm', '', 0);
    if (ai === 6) {
      if (S.k === 12) {
        const fz = tnS(TN_FLUG.feuer[0] - 0.12, TN_FLUG.feuer[0] + 0.08, alt) * (1 - tnS(TN_FLUG.feuer[1] - 0.2, TN_FLUG.feuer[1], alt));
        if (alt >= TN_FLUG.dauer || fz < 0.03) continue;
        tn2Bahn(S, t);
        const M = TN2.maul.get(S.key) || [0, 0];
        ztOrt2(S.fx, S.fy, S.fh - M[1], _tn2A, M[0]);
        tn2Feuerstrahl(ctx, _tn2A.x, _tn2A.y, S.fx + Math.sin(S.w2) * 50, S.fy + Math.cos(S.w2) * 44, fz, t, S.sd * 7);
        continue;
      }
      const at = tnAtemZeit(T);
      const op = tnS(TN_ATEM, TN_ATEM + 0.12, alt) * (1 - tnS(TN_ATEM + at - 0.05, TN_ATEM + at + 0.15, alt));
      if (op < 0.03) continue;
      if (S.m && !S.m.dead) { S.zx = S.m.x; S.zy = ztFuss(S.m); }
      const w = Math.atan2(S.zx - S.x, S.zy - S.y);
      const dir = ((Math.round((w / (Math.PI * 2)) * TN2_R) % TN2_R) + TN2_R) % TN2_R;
      const M = TN2.maul.get(`tn2:6${st}:${zuDreh(S.code)}:${dir}:f0`) || [Math.sin(w) * 14, -tnSpitzeH(6, st) * B2.H + Math.cos(w) * 10];
      ztOrt2(S.x, S.y + 0.25 * TILE, -M[1], _tn2A, M[0]);
      tn2Feuerstrahl(ctx, _tn2A.x, _tn2A.y, S.zx, S.zy - 6, op, t, 1 + st);
      if (t - (S.bt || 0) > 0.2) {
        S.bt = t;
        const reich = (T.reich + (T.eigen >= 1 ? 1 : 0)) * TILE;
        for (const q of tn2Feinde()) if (tnImFeuer(S.x, S.y, w, reich, q.x, ztFuss(q), q.r || 10)) q.zuBrandBis = Math.max(q.zuBrandBis || 0, t + (T.eigen >= 2 ? 4 : 0.5));
        if (S.gt === undefined || t - S.gt > 0.5) { S.gt = t; ztNach({ art: 'tnglut', x: S.zx, y: S.zy, dur: 1.5, ab: 0, r: 0.85 * TILE, klein: true }); }
      }
    } else if (ai === 7 && alt < T.cd * 1.5) {
      const M = S.m || S.m2;
      const w = Math.atan2(M.x - S.x, M.y - S.y);
      ztOrt2(S.x, S.y + 0.25 * TILE, tnFigurY(7, st) * f.g * B2.H - f.dy - B2.OY - 1 - Math.cos(w) * 4, _tn2A, Math.sin(w) * 7);
      const { x, y } = _tn2A;
      if (S.m && !S.m.dead) tn2Seelenstrahl(ctx, x, y, S.m, S.k, t, st);
      if (S.m2 && !S.m2.dead && t - S.t2 < T.cd * 1.5) tn2Seelenstrahl(ctx, x, y, S.m2, S.k2, t, st + 3);
    }
  }
  if (TN.lahmBis > t) for (const m of tn2Feinde()) if (m.tnLahmBis > t) for (let j = 0; j < 2; j++) {
    const z = Math.floor(t / 0.07 + j * 0.5);
    const w = zuHash(z, (m.id || 0) + j) * 6.28;
    ztOrt2(m.x, ztFuss(m), 6 + 20 * zuHash(z, j + 4), _tn2A, Math.cos(w) * 9);
    ztOrt2(m.x, ztFuss(m), 6 + 22 * zuHash(z, j + 9), _tn2B, -Math.cos(w + 0.6) * 9);
    blz2(ctx, _tn2A.x, _tn2A.y, _tn2B.x, _tn2B.y, 1.4, 1, z + j * 5, { segs: 4, jit: 3, color: '#93d6ff' });
  }
}
if (typeof drawParticles === 'function') {
  const _tn2Teilchen = drawParticles;
  // eslint-disable-next-line no-global-assign
  drawParticles = function (ctx) {
    const r = _tn2Teilchen.apply(this, arguments);
    if (!(typeof V3 !== 'undefined' && V3.on) && ZT_SCHUSS.size && TN.schuss > game.time - 4) {
      ctx.save();
      try { tn2Oben(ctx); } catch (err) { if (!TN2.fehler) console.error('Zuhause: Angriffe der Türme', err); TN2.fehler = err; }
      ctx.restore();
    }
    return r;
  };
}

// --- Geschosse und Nachbilder (aus ztBild2) -------------------------------------------------------------------------------------------------
// Rauchballen: im Pixel-Stil gerastert mit Licht von oben links, sonst ein weicher Fleck
function tn2Ballen(ctx, x, y, r, farbe, a) {
  if (a < 0.03) return;
  if (typeof PIX !== 'undefined' && PIX.inWorld && typeof pxGlow === 'function') {
    ctx.globalAlpha = 1;
    pxGlow(ctx, x, y, r, farbe, a, 'puff');
  } else {
    ctx.globalAlpha = a * 0.6;
    dot(ctx, x, y, r, r * 0.8, farbe);
  }
}
const TN2_FELS = [[13, 1], [9, -8], [1, -12], [-8, -9], [-13, -1], [-9, 8], [1, 11], [9, 7]];
function tnGeschoss2(ctx, f, k, t, x, y) {
  if (f.art !== 6) return;
  const G = TN_GOLEM[f.st];
  const g = f.gr * (0.95 + f.st * 0.08);
  for (let i = 4; i > 0; i--) {
    ztFlugOrt(f, Math.max(0, k - i * 0.05), _ztB);
    ztOrt2(_ztB.x, _ztB.y, _ztB.h, _tn2A);
    tn2Ballen(ctx, _tn2A.x + (zuHash(i, f.seed) - 0.5) * 5, _tn2A.y, 9 * g, '#d8ccb2', 0.6 - i * 0.12);
  }
  ctx.globalAlpha = 1;
  if (f.st >= 4) glow(ctx, x, y, 22 * g, f.st === 5 ? '#ffcf6a' : '#7fd0ff', 0.4);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 6 + f.seed);
  ctx.scale(g, g);
  zt2P(ctx, TN2_FELS, G.fels || G.s, '#1f1a18');
  zt2P(ctx, [[9, -8], [1, -12], [-8, -9], [-3, -3], [6, -2]], G.fels ? '#cdb27a' : G.h);
  if (f.st >= 4) { dot(ctx, 4, 4, 1.8, 1.8, f.st === 5 ? '#ffd86a' : '#7fd8ff'); dot(ctx, -5, 2, 1.5, 1.5, f.st === 5 ? '#ffd86a' : '#7fd8ff'); }
  ctx.restore();
}
function tnNachbild2(ctx, N, a, k, t) {
  if (N.art === 'tnblitz') {
    if (N.m && !N.m.dead) { N.x = N.m.x; N.y = ztFuss(N.m); }
    const zu = Math.floor(a / 0.055);
    const op = (zu % 3 === 2 ? 0.55 : 1) * (1 - k * k);
    const [x, y] = [ztOrt2(N.x, N.y, N.h, _tn2B).x, _tn2B.y];
    ztOrt2(N.ax, N.ay, N.himmel ? 5.6 * TILE : N.ah - (N.j ? 0 : 5), _tn2A);
    glow(ctx, x, y, N.himmel ? 44 : 24, '#8fc8ff', 0.6 * op);
    blz2(ctx, _tn2A.x, _tn2A.y, x, y, N.himmel ? 5 : 2.6 + 0.3 * N.st - 0.2 * N.j, op, N.seed * 9 + zu * 3.7, N.himmel ? { segs: 11, jit: 10, branch: 4, color: '#a8dcff' } : { segs: 8, jit: 6, branch: 2, color: '#93d6ff' });
    for (let i = 0; i < (N.himmel ? 8 : 5); i++) {
      const q = i * 2.4 + N.seed;
      const v = (50 + 60 * zuHash(i, N.seed)) * a;
      ctx.globalAlpha = 1 - k;
      dot(ctx, x + Math.cos(q) * v, y + Math.sin(q) * v * 0.7 + 90 * a * a, 1.5, 1.5, i % 2 ? '#ffffff' : '#9fdcff');
    }
  } else if (N.art === 'tnwolke') {
    const op = Math.min(1, a / 0.35) * Math.min(1, (N.dur - a) / 0.6);
    const hell = zuHash(Math.floor(t / 0.09), N.seed) > 0.72;
    ztOrt2(N.x, N.y, 5.6 * TILE, _tn2A);
    // unten dunkel, oben heller; beim Wetterleuchten hellen einzelne Ballen auf
    for (let j = 0; j < 22; j++) {
      const oben = j >= 12;
      const w = j * 2.4 + N.seed;
      const r = N.r * (oben ? 0.7 : 0.95) * Math.sqrt((j % 12 + 0.5) / 12);
      tn2Ballen(ctx, _tn2A.x + Math.cos(w) * r + 5 * Math.sin(t * 0.8 + j), _tn2A.y + Math.sin(w) * r * 0.24 - (oben ? 11 : 0), (oben ? 15 : 19) + 8 * zuHash(j, 6), hell && j % 4 === 1 ? '#c6d6fa' : oben ? '#7a849f' : j % 3 ? '#3f465e' : '#4d5570', op);
    }
  } else if (N.art === 'tnfels') {
    const G = TN_GOLEM[N.st];
    for (let j = 0; j < 7; j++) {
      const u = Math.min(1, a / (0.6 + 0.4 * zuHash(j, 9)));
      if (u >= 1) continue;
      const w = j * 0.9 + N.seed * 2;
      const r = N.r * (0.2 + 0.85 * easeOut(u));
      tn2Ballen(ctx, N.x + Math.cos(w) * r, N.y - 4 - 9 * u + Math.sin(w) * r * 0.5, 9 + 10 * u, j % 2 ? '#d8ccb2' : '#b9ab8e', 0.95 * (1 - u));
    }
    ctx.globalAlpha = Math.min(1, (N.dur - a) / 0.35);
    for (let j = 0; j < 9; j++) {
      const w = j * 2.4 + N.seed;
      const up = 66 + 50 * zuHash(j, 2);
      const tt = Math.min(a, up / 160);
      const r = N.r * 0.2 + (28 + 44 * zuHash(j, N.seed)) * tt;
      const s = 0.13 + 0.15 * zuHash(j, 6);
      ctx.save();
      ctx.translate(N.x + Math.cos(w) * r, N.y + Math.sin(w) * r * 0.65 - (up * tt - 160 * tt * tt) - 2);
      ctx.rotate(tt * 9 + j);
      ctx.scale(s, s);
      zt2P(ctx, TN2_FELS, j % 3 ? G.s : G.h, '#1f1a18');
      ctx.restore();
    }
  } else if (N.art === 'tnglut') {
    const b = a - N.ab;
    if (b < 0) return;
    const rest = Math.min(1, b / 0.3) * Math.min(1, (N.dur - a) / 0.7);
    const n = N.klein ? 4 : 13;
    if (!N.klein) glow(ctx, N.x, N.y, N.r * 1.2, '#ff7a2a', 0.26 * rest);
    for (let j = 0; j < n; j++) {
      const w = j * 2.4 + N.seed * 2;
      const r = N.r * Math.sqrt((j + 0.4) / n) * 0.92;
      const g = (N.klein ? 0.7 : 0.85 + 0.45 * zuHash(j, 13)) * rest;
      flame2d(ctx, N.x + Math.cos(w) * r, N.y + 5 + Math.sin(w) * r * 0.6, 15 * g, 26 * g, t + j * 0.7, N.seed + j, 0.95 * rest);
    }
  } else if (N.art === 'tnheil') for (let j = 0; j < 9; j++) {
    const u = (k * 1.4 + zuHash(j, N.seed) * 0.5) % 1;
    ctx.globalAlpha = Math.sin(u * Math.PI) * (1 - k * k);
    dot(ctx, N.x + (zuHash(j, 5) - 0.5) * 2 * N.b * TILE, N.y - u * 48, 1.8, 1.8, j % 2 ? '#d9b8ff' : '#ffffff');
  }
  ctx.globalAlpha = 1;
}
