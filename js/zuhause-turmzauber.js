'use strict';
// =====================================================================
// Die Angriffe der vier neuen Türme (seit 16.67, docs/zuhause.md Teil 21): Blitze springen durch die Gruppe, der Golem wirft Felsen,
// der Drache speit Feuer, die Seele zieht mit einem Strahl das Leben heraus. Türme: zuhause-turmneu.js, Figuren: zuhause-turmwesen.js.
//
// Beim Host rechnet tnAngriff (aus zuTuermeSchiessen), alle anderen sehen nur zu: Über 'zuf' kommt je Schuss [x, y, Ziel, Code, k], daraus
// macht tnSchuss bei jedem dasselbe Bild. Bedeutung von k:
//   Gewitterturm 0 direkt, 21 … 29 Sprung (Start ist der vorige Getroffene), 30 … 39 aus der Wolke, 40 … 49 wie 0 und 21 … 29, lähmt
//   Golemturm    0 ein Fels, 50 … 54 Steinhagel
//   Drachenturm  0 Feuerstoß, 12 Sturzflug
//   Seelenturm   0 … 9 Stärke des Strahls, 20 … 29 dasselbe für den zweiten Strahl
// Alles hängt nur von der Spielzeit ab. Keine Ringe, Runen oder Sterne am Boden.
// =====================================================================
const TN_FLUG = { dauer: 3, feuer: [1.0, 2.0], brand: 3.4, r: 2.3 }; // Sturzflug: Dauer, Feuer von … bis (s), so lange brennt der Boden, Umkreis
const tnAtemZeit = (T) => Math.max(0.7, Math.min(T.atem, T.cd - 0.62));
const TN_BOGEN = 0.46; // halber Winkel des Feuers

// --- Host: Schaden ---------------------------------------------------------------------------------------------------------------------
const tnMelden = (R, x, y, m, code, k) => { if (net.mode === 'host') (R.netz || (R.netz = [])).push([Math.round(x), Math.round(y), m.id, code, k]); };
function tnLahm(m, dauer, bild) {
  if (!m || m.dead || m.isStone || (m.type && m.type.boss)) return;
  const d = m.zuRole === 'leader' ? dauer * 0.4 : dauer;
  m.stun = Math.max(m.stun || 0, d);
  if (bild) tnLahmBild(m, d);
}
function tnLahmBild(m, d) {
  m.tnLahmBis = game.time + d;
  TN.lahmBis = Math.max(TN.lahmBis || 0, m.tnLahmBis);
}
// der Plünderer mit den meisten anderen um sich
function tnDichteste(R, L, r) {
  let best = L[0][1];
  let bn = -1;
  for (const [, m] of L.slice(0, 14)) {
    const n = ztNahe(R, m.x, m.y, r).length;
    if (n > bn) { bn = n; best = m; }
  }
  return best;
}
// Angriff eines der neuen Türme. L: Ziele in Reichweite [[Abstand, Plünderer], …], der nächste zuerst
function tnAngriff(R, W, T, L, now, dmg, wx, wy) {
  const code = W.code;
  const gross = T.eigen >= 3 && W.n % 6 === 0;
  if (W.ai === 4) {
    const hell = '#bfe4ff';
    if (gross) {
      const m0 = tnDichteste(R, L, 3 * TILE);
      ztNahe(R, m0.x, m0.y, 3.4 * TILE).slice(0, 10).forEach((m, i) => {
        tnSchuss(wx, wy, m, code, (q) => { if (q) zuTurmTreffer(R, q, Math.max(1, Math.round(dmg * 1.15)), hell); }, 30 + i);
        tnMelden(R, wx, wy, m, code, 30 + i);
      });
      return;
    }
    const lahm = T.eigen >= 2 && W.n % 3 === 0;
    const schon = new Set();
    let m = L[0][1];
    let x = wx;
    let y = wy;
    const n = 1 + T.kette + (T.eigen >= 1 ? 2 : 0);
    for (let j = 0; j < n && m; j++) {
      schon.add(m);
      const k = (lahm ? 40 : j ? 20 : 0) + j;
      const d = Math.max(1, Math.round(dmg * Math.pow(0.84, j)));
      tnSchuss(x, y, m, code, (q) => { if (!q) return; zuTurmTreffer(R, q, d, hell); if (lahm) tnLahm(q, 0.9); }, k);
      tnMelden(R, x, y, m, code, k);
      x = m.x;
      y = m.y;
      m = ztNahe(R, x, y, 2.9 * TILE).find((q) => !schon.has(q)) || null;
    }
    return;
  }
  if (W.ai === 5) {
    const n = gross ? 5 : 1;
    for (let i = 0; i < n; i++) {
      const m = L[gross ? Math.floor((i * L.length) / n) : 0][1];
      const k = gross ? 50 + i : 0;
      tnSchuss(wx, wy, m, code, (q, x, y) => tnFelsTrifft(R, q, x, y, dmg * (gross ? 0.7 : 1), T), k);
      tnMelden(R, wx, wy, m, code, k);
    }
    return;
  }
  if (W.ai === 6) {
    if (gross) {
      const m = tnDichteste(R, L, TN_FLUG.r * TILE);
      W.cdAt = now + TN_FLUG.dauer + 0.5;
      tnSchuss(wx, wy, m, code, null, 12);
      tnMelden(R, wx, wy, m, code, 12);
      const an = now + TN_FLUG.feuer[0] + 0.2;
      (R.zonen || (R.zonen = [])).push({ x: m.x, y: m.y, r: TN_FLUG.r * TILE, bis: an + TN_FLUG.brand - 0.4, next: an, dmg: Math.max(1, Math.round(dmg * 0.4)), wirkt: (q, d) => { zuTurmTreffer(R, q, d, '#ff8a4a'); tnBrennt(R, q, now, 3, dmg); } });
      return;
    }
    const m = L[0][1];
    const at = tnAtemZeit(T);
    W.cdAt = now + Math.max(T.cd, TN_ATEM + at + 0.3);
    tnSchuss(wx, wy, m, code, null, 0);
    tnMelden(R, wx, wy, m, code, 0);
    (R.tnAtem || (R.tnAtem = [])).push({ W, m, wx, wy, at, next: now + TN_ATEM + 0.12, bis: now + TN_ATEM + at, dmg, T, w: Math.atan2(m.x - wx, m.y - wy), n: 0 });
    return;
  }
  // Seele: bleibt an einem Ziel, solange es lebt; nimmt am liebsten die Zähen (Anführer, Elite)
  const da = (m) => m && !m.dead && m.hp > 0 && L.some((e) => e[1] === m);
  const frisch = now - (W.tnZuletzt || -9) < 1.2;
  if (!da(W.tnZiel)) {
    const e = L.find((q) => q[1].zuRole === 'leader') || L.find((q) => q[1].zuRole === 'elite') || L[0];
    W.tnZiel = e[1];
    W.tnKraft = frisch ? (W.tnKraft || 0) * 0.4 : 0;
  } else if (!frisch) W.tnKraft = 0;
  W.tnZuletzt = now;
  W.tnKraft = Math.min(1, W.tnKraft + T.cd / 3);
  const Z = [W.tnZiel];
  if (T.eigen >= 1) {
    if (!da(W.tnZiel2) || W.tnZiel2 === W.tnZiel) W.tnZiel2 = (L.find((q) => q[1] !== W.tnZiel) || [])[1] || null;
    if (W.tnZiel2) Z.push(W.tnZiel2);
  }
  Z.forEach((m, i) => {
    const q = i ? W.tnKraft * 0.7 : W.tnKraft;
    const k = Math.round(q * 9) + (i ? 20 : 0);
    tnSchuss(wx, wy, m, code, null, k);
    tnMelden(R, wx, wy, m, code, k);
    if (T.eigen >= 2 && typeof setSlow === 'function') setSlow(m, 0.45, 0.7);
    zuTurmTreffer(R, m, Math.max(1, Math.round(dmg * (1 + (T.strahl - 1) * q))), '#c9a0ff', W.n % 3 !== 0);
    if (T.eigen >= 3 && (m.dead || m.hp <= 0)) tnHeilen(R);
  });
}
// Fels schlägt ein: voll im Kern, am Rand etwas weniger; Splitter fliegen weiter, Erschütterung lässt taumeln
function tnFelsTrifft(R, m, x, y, dmg, T) {
  const r = T.flaeche * TILE;
  for (const q of ztNahe(R, x, y, r * (T.eigen >= 1 ? 1.9 : 1))) {
    const d = hyp(q.x - x, q.y - y) - (q.r || 0);
    const f = q === m || d < r * 0.5 ? 1 : d <= r ? 0.75 : 0.35;
    zuTurmTreffer(R, q, Math.max(1, Math.round(dmg * f)), '#e8dcc0');
    if (T.eigen >= 2 && d <= r) tnLahm(q, 0.8);
  }
}
function tnBrennt(R, m, now, dauer, dmg) {
  if (m.dead || m.hp <= 0) return;
  const B = R.brand || (R.brand = new Map());
  const alt = B.get(m);
  B.set(m, { bis: now + dauer, next: alt ? alt.next : now + 0.5, dmg: Math.max(1, Math.round(dmg * 0.08)) });
}
// Seelenkraft: die am stärksten beschädigte Stelle (Mauer, Turm oder Mainbase) heilt ein Stück
function tnHeilen(R) {
  let W = null;
  let q = 0.999;
  for (const w of R.walls.values()) if (w.hp > 0 && w.hp / w.max < q) { q = w.hp / w.max; W = w; }
  const H = R.haus;
  const RR = zhRect(R.s);
  if (H && H.hp > 0 && H.hp / H.max < q) {
    H.hp = Math.min(H.max, H.hp + H.max * 0.02);
    const F = typeof zhHausRect === 'function' ? zhHausRect(R.s) : null;
    if (F) ztNach({ art: 'tnheil', x: (F.x + F.w / 2) * TILE, y: (F.y + F.h) * TILE, dur: 1.3, b: F.w / 2 });
  } else if (W) {
    W.hp = Math.min(W.max, W.hp + W.max * 0.08);
    R.hp.add(W.x + ',' + W.y);
    ztNach({ art: 'tnheil', x: (RR.cx + W.x + 0.5) * TILE, y: (RR.cy + W.y + 0.7) * TILE, dur: 1.1, b: 0.5 });
  }
}
// trifft das Feuer des Drachen den Punkt (x, y)? w: Richtung, reich in Pixeln
function tnImFeuer(wx, wy, w, reich, x, y, r) {
  const d = hyp(x - wx, y - wy);
  if (d > reich + r) return false;
  const a = Math.atan2(x - wx, y - wy) - w;
  return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < TN_BOGEN + r / Math.max(40, d);
}
// läuft beim Host in jedem Bild (zuTuermeSchiessen): das Feuer trifft viermal je Sekunde alle, die darin stehen
function tnNachwirken(R, now) {
  if (!R.tnAtem || !R.tnAtem.length) return;
  R.tnAtem = R.tnAtem.filter((A) => now <= A.bis && A.W.hp > 0);
  for (const A of R.tnAtem) {
    if (now < A.next) continue;
    A.next += 0.25;
    if (A.m && !A.m.dead) A.w = Math.atan2(A.m.x - A.wx, A.m.y - A.wy);
    const d = Math.max(1, Math.round((A.dmg * 0.25) / Math.max(0.25, A.at - 0.12)));
    const reich = (A.T.reich + (A.T.eigen >= 1 ? 1 : 0)) * TILE;
    for (const m of R.mons) {
      if (m.dead || m.hp <= 0 || !tnImFeuer(A.wx, A.wy, A.w, reich, m.x, m.y, m.r || 10)) continue;
      zuTurmTreffer(R, m, d, '#ff8a4a', A.n > 0);
      if (A.T.eigen >= 2) tnBrennt(R, m, now, 4, A.dmg);
    }
    A.n++;
  }
}

// --- Bild eines Schusses: beim Host und bei allen, die zusehen ----------------------------------------------------------------------------
function tnSchuss(x, y, m, code, onHit, k = 0) {
  if (!m) return;
  const ai = zuTAi(code);
  const st = zuTSt(code);
  const key = ztRund(x, y);
  const t = game.time;
  const h0 = zuSpitzeH(code) * TILE;
  const fx = m.x - x;
  const fy = ztFuss(m) - y;
  const d = Math.max(1, hyp(fx, fy));
  TN.schuss = t;
  if (ai === 4) {
    if (k >= 30 && k < 40) {
      const i = k - 30;
      if (!i) {
        ZT_SCHUSS.set(key, { t, m, k });
        ztNach({ art: 'tnwolke', x: m.x, y: ztFuss(m), dur: 2.3, r: 3 * TILE });
        ztTon('donner', 0.32, x, y, 900);
      }
      ztFlug({ art: 5, st, x: m.x, y: ztFuss(m) - 0.4 * TILE, h0: 8.5 * TILE, h1: 0.4 * TILE, m, T: 0.14, ab: 0.34 + i * 0.13, himmel: true, onHit });
      return;
    }
    const j = k % 20;
    if (!j) {
      ZT_SCHUSS.set(key, { t, m, k });
      ztTon('blitz_wirken', 0.13, x, y, 260, 'blitz');
    }
    ztFlug({ art: 5, st, x, y, h0: j ? 0.7 * TILE : h0, h1: 0.7 * TILE, m, T: 0.14, ab: j * 0.075, j, lahm: k >= 40, onHit });
    return;
  }
  if (ai === 5) {
    const i = k >= 50 ? k - 50 : 0;
    if (!i) {
      ZT_SCHUSS.set(key, { t, m, k });
      ztTon('schwung_schwer', 0.2, x, y, 300);
      if (k >= 50) ztTon('golem_wut', 0.2, x, y, 1500);
    }
    // der Fels verlässt die Hände vor der Brust des Riesen
    const g = TN.gr[5][st];
    const v = 0.47 * g * TILE;
    const T = Math.max(0.5, Math.min(1.15, d / 300)) + i * 0.05;
    ztFlug({ art: 6, st, x: x + (fx / d) * v, y: y + (fy / d) * v, h0: (ZT_PH[5][st] + 1.28 * g) * TILE, h1: 0.3 * TILE, m, T, ab: TN_WURF + i * 0.09, bogen: (0.7 + (d / TILE) * 0.16 + i * 0.18) * TILE, seite: i ? (i % 2 ? -1 : 1) * 9 * i : 0, gr: k >= 50 ? 0.8 : 1, onHit });
    return;
  }
  if (ai === 6) {
    const S = { t, m, k, zx: m.x, zy: ztFuss(m), code, x, y };
    ZT_SCHUSS.set(key, S);
    if (k === 12) {
      S.sd = ((m.id || 0) * 0.37) % 1;
      ztTon('drache_wut', 0.4, x, y, 900);
      ztNach({ art: 'tnglut', x: m.x, y: ztFuss(m), dur: TN_FLUG.feuer[0] + 0.2 + TN_FLUG.brand, ab: TN_FLUG.feuer[0] + 0.1, r: TN_FLUG.r * TILE });
    } else {
      ztTon('drache_wut', 0.13, x, y, 2600, 'drache');
      ztTon('feuer_wirken', 0.2, x, y, 700, 'odem');
    }
    return;
  }
  const S = Object.assign(ZT_SCHUSS.get(key) || {}, { x, y, code });
  const zweite = k >= 20;
  if (zweite) Object.assign(S, { t2: t, m2: m, k2: (k - 20) / 9 });
  else {
    if (S.m !== m || t - (S.t || 0) > 1.5) S.seit = t;
    Object.assign(S, { t, m, k: k / 9 });
    ztTon('seele', 0.05 + 0.05 * S.k, x, y, 1900, 'strahl');
  }
  ZT_SCHUSS.set(key, S);
}
// Aufschlag (ztTreff): Blitz und Fels
function tnTreff(f, m) {
  const x = f.zx;
  const y = f.zy;
  const P = typeof particles === 'function' ? particles : () => {};
  if (f.art === 5) {
    ztNach({ art: 'tnblitz', x, y, h: f.h1, ax: f.x, ay: f.y, ah: f.h0, m, dur: f.himmel ? 0.42 : 0.32, st: f.st, j: f.j || 0, himmel: !!f.himmel });
    P(x, y - f.h1, { count: f.himmel ? 14 : 7, color: ['#ffffff', '#bfe4ff', '#c9a8ff'], speed: [50, 150], life: [0.12, 0.34], size: [1.1, 2.4], drag: 4, shape: 'spark' });
    ztTon('blitz_einschlag', f.himmel ? 0.24 : 0.12, x, y, f.himmel ? 140 : 240);
    if (f.lahm && m) tnLahmBild(m, m.zuRole === 'leader' ? 0.4 : 0.9);
    if (f.himmel) {
      const p = game.player;
      if (typeof shakeScreen === 'function' && p && hyp(p.x - x, p.y - y) < 7 * TILE) shakeScreen(2);
    }
    return;
  }
  const r = ZU.arten[5].stufen[Math.max(0, Math.min(4, f.st - 1))].flaeche * TILE * f.gr;
  P(x, y - 4, { count: 14, color: ['#cbbfa6', '#a3967c', '#7d725e'], angle: -Math.PI / 2, spread: 2.8, speed: [30, 130], life: [0.3, 0.8], size: [2, 4.6], drag: 3, glow: false });
  ztNach({ art: 'tnfels', x, y, dur: 1.5, r, st: f.st, w: Math.atan2(f.zx - f.x, f.zy - f.y) });
  ztTon(Math.random() < 0.5 ? 'erde_einschlag' : 'stein_bruch', 0.26, x, y, 160, 'fels');
  const p = game.player;
  if (typeof shakeScreen === 'function' && p && hyp(p.x - x, p.y - y) < 8 * TILE) shakeScreen(2.4);
}

// --- Bahn des Sturzflugs --------------------------------------------------------------------------------------------------------------------
// Stützpunkte: [Zeit 0 … 1, längs (Anteil des Wegs), längs (Kacheln), quer (Kacheln), Höhe über dem Horst bzw. (wenn < 0) über dem Boden]
const TN_BAHN = [[0, 0, 0, 0, 0.1], [0.12, 0.02, -0.25, 0, 0.9], [0.3, 0.42, 0, 0.5, 1.0], [0.44, 1, -0.9, 0.25, -2.1], [0.56, 1, 0.9, -0.3, -2.0], [0.68, 1, 2.4, -1.6, 0.4], [0.8, 0.7, 0.8, -2.7, 1.1], [0.92, 0.12, 0, -1.0, 0.9], [1, 0, 0, 0, 0.1]];
// so viel höher fliegt der Drache an und ab, damit er über Rippen, Klauen und Lehne kommt (je Form)
const TN_HUB = [0, 0, 0, 0.3, 0.4, 0.75];
const _tnO = { x: 0, y: 0, z: 0 };
const _tnO2 = { x: 0, y: 0, z: 0 };
function tnBahnOrt(S, H, u, out) {
  const dx = (S.zx - S.x) * U3;
  const dz = (S.zy - S.y) * U3;
  const L = Math.hypot(dx, dz) || 1;
  const s = S.sd < 0.5 ? 1 : -1;
  const K = TN_BAHN;
  const hub = TN_HUB[zuTSt(S.code)] || 0;
  let i = 0;
  while (i + 2 < K.length && u > K[i + 1][0]) i++;
  const a = Math.max(0, Math.min(1, (u - K[i][0]) / (K[i + 1][0] - K[i][0])));
  const P = (j) => { const q = K[Math.max(0, Math.min(K.length - 1, j))]; return [q[1] * L + q[2], q[3] * s, q[4] < 0 ? -q[4] : H + q[4] + (q[4] > 0.5 ? hub : 0)]; };
  const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
  const v = [0, 1, 2].map((n) => 0.5 * (2 * p1[n] + (p2[n] - p0[n]) * a + (2 * p0[n] - 5 * p1[n] + 4 * p2[n] - p3[n]) * a * a + (3 * p1[n] - p0[n] - 3 * p2[n] + p3[n]) * a * a * a));
  out.x = S.x * U3 + (dx / L) * v[0] - (dz / L) * v[1];
  out.z = S.y * U3 + (dz / L) * v[0] + (dx / L) * v[1];
  out.y = v[2];
  return out;
}

// --- 3D: Türme, je Bild ---------------------------------------------------------------------------------------------------------------------
const _tnA = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _tnB = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _tnC = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _tnD = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
// Ziel des Turms: worauf er zuletzt schoss, sonst der nächste Plünderer in Reichweite
function tnZiel(pr, py, S, alt, T, feinde) {
  let m = S && S.m && !S.m.dead && alt < T.cd * 1.1 ? S.m : null;
  if (m) return m;
  let bd = T.reich * TILE;
  for (const f of feinde) {
    const d = hyp(f.x - pr.x, f.y - py);
    if (d < bd) { bd = d; m = f; }
  }
  return m || (S && alt < 2 && S.m && !S.m.dead ? S.m : null);
}
// Blickrichtung und Aufmerksamkeit weiterrechnen (3D und 2D): pr.ztW Winkel, pr.tnWach 0 … 1
function tnBlick(pr, py, t, dt, sd, ai, rq, m, tempo) {
  const front = (rq * Math.PI) / 2;
  const ruhe = ai === 5 ? 0.22 : 0.4;
  const ziel = m ? Math.atan2(m.x - pr.x, ztFuss(m) - py) : front + ruhe * Math.sin(t * 0.21 + sd) * Math.sin(t * 0.13 + sd * 2);
  pr.ztW = pr.ztW == null ? ziel : ztWinkelZu(pr.ztW, ziel, Math.min(1, dt * (m ? tempo : 1.4)));
  const w = pr.tnWach || 0;
  pr.tnWach = m ? Math.min(1, w + dt * 2.6) : Math.max(0, w - dt * 0.8);
  return Math.atan2(Math.sin(ziel - pr.ztW), Math.cos(ziel - pr.ztW));
}
const tnWerte = (pr, code) => { if (pr.tnTc !== code) { pr.tnTc = code; pr.tnT = zuTWerte(code); } return pr.tnT; };
function tnTuerme3(h, t, dt, low, pr, R, code, S, alt, x, z, py, sd, rq, feinde) {
  const { ai, st } = R;
  const T = tnWerte(pr, code);
  const Hp = zuSpitzeH(code);
  const g = tnFigurG(ai, st);
  const o = fx3Own(h, 'tn' + (low ? 'L' : '') + ai + st + ':' + (V3.ctxGen || 0), () => tnFigur3(ai, st, low) || new THREE.Group());
  const a = o.userData.tn;
  if (!a) return;
  const m = tnZiel(pr, py, S, alt, T, feinde);
  o.position.set(x, tnFigurY(ai, st), z);
  o.scale.setScalar(g);
  if (ai === 4) return tnGewitter3(h, t, low, R, S, alt, T, x, z, Hp, sd, rq, o, a);
  const rest = tnBlick(pr, py, t, dt, sd, ai, rq, m, ai === 6 ? 5 : ai === 5 ? 6 : 8);
  o.rotation.set(0, pr.ztW, 0);
  const wach = tnS(0, 1, pr.tnWach);
  if (ai === 5) {
    tnHaltungGolem(a, t, sd, { alt: S && alt < T.cd * 1.6 ? alt : T.cd * 0.95, cd: T.cd, wach });
    // Glut in den Augen
    if (!low) {
      o.updateMatrixWorld(true);
      const q = a.model.rig[TNG.kopf].pos;
      for (const s of [-1, 1]) {
        _tnA.set(s * 0.122 - q[0], 0.9 - q[1], 0.31 - q[2]).applyMatrix4(a.bones[TNG.kopf].matrixWorld);
        ztGlow(h, _tnA.x, _tnA.y, _tnA.z, 0.36 * g, TN_GOLEM[st].auge, 0.24 + 0.05 * Math.sin(t * 2.1 + sd) + 0.16 * wach);
      }
    }
    // Staub, wenn er in den Turm greift
    const g1 = Math.min(1.35, T.cd * 0.56);
    if (!low && alt < g1 + 0.6 && alt > g1 - 0.15) for (let i = 0; i < 3; i++) {
      const u = (alt - g1 + 0.15) / 0.75;
      const w = pr.ztW + (i - 1) * 0.7;
      ztRauch(h, x + Math.sin(w) * (0.4 + 0.3 * u), ZT_PH[5][st] + 0.25 + 0.5 * u, z + Math.cos(w) * (0.4 + 0.3 * u), 0.3 + 0.4 * u, '#d8ccb2', 0.34 * (1 - u));
    }
    return;
  }
  if (ai === 6) return tnDrache3(h, t, dt, low, pr, R, S, alt, T, x, z, py, sd, o, a, m, wach, rest);
  // Seele: Strahl vom Kern zum Ziel, dazu steigen Seelenfunken aus der Schale
  const an = S && alt < T.cd * 1.5 ? 1 : 0;
  pr.tnAn = an ? Math.min(1, (pr.tnAn || 0) + dt * 6) : Math.max(0, (pr.tnAn || 0) - dt * 4);
  const kraft = an ? S.k : 0;
  tnHaltungSeele(a, t, sd, { alt, cd: T.cd, wach: Math.max(wach * 0.45, pr.tnAn), kraft: kraft * pr.tnAn });
  const y0 = tnFigurY(7, st);
  const vor = (0.2 + 0.1 * pr.tnAn) * g;
  const kx = x + Math.sin(pr.ztW) * vor;
  const kz = z + Math.cos(pr.ztW) * vor;
  const p = 0.5 + 0.5 * Math.sin(t * 2.3 + sd);
  ztGlow(h, kx, y0, kz, (0.8 + 0.2 * p + 0.9 * pr.tnAn + 0.5 * kraft) * g, '#a86cff', 0.26 + 0.1 * p + 0.25 * pr.tnAn);
  for (let i = 0; i < (low ? 2 : 7); i++) {
    const u = (t * 0.42 + zuHash(i, sd)) % 1;
    const w = zuHash(i, sd + 4) * 6.28 + u * 2.4;
    const r = 0.3 * (1 - u * 0.7);
    ztFunke(h, x + Math.cos(w) * r, ZT_PH[7][st] + 0.24 + u * 0.95, z + Math.sin(w) * r, 0.05 + 0.05 * Math.sin(u * 3.1), i % 3 ? '#e2d0ff' : '#ffffff', 0.85 * Math.sin(u * Math.PI));
  }
  if (pr.tnAn > 0.05 && S) {
    _tnA.set(kx, y0 + 0.03, kz);
    if (S.m && (!S.m.dead || alt < 0.35)) tnStrahl3(h, t, low, _tnA, S.m, pr.tnAn, S.k, sd);
    if (S.m2 && t - S.t2 < T.cd * 1.5 && !S.m2.dead) tnStrahl3(h, t, low, _tnA, S.m2, pr.tnAn, S.k2, sd + 3);
  }
}
// Gewitterturm: kleine Blitze springen von der Kugel zu den Fangarmen, vor dem Schuss mehr, beim Schuss flammt alles auf
function tnGewitter3(h, t, low, R, S, alt, T, x, z, Hp, sd, rq, o, a) {
  const { st } = R;
  tnHaltungSpule(a, t, sd, { alt: S ? alt : 99 });
  const b = Math.exp(-alt * 7);
  const lad = S && alt < T.cd ? Math.max(0, alt / T.cd - 0.4) : 0;
  const p = 0.5 + 0.5 * Math.sin(t * 3 + sd);
  ztGlow(h, x, Hp, z, 0.95 + 0.15 * p + 1.5 * b, '#8fc8ff', 0.22 + 0.08 * p + 0.55 * b);
  if (typeof n3Zap !== 'function') return;
  const F = TN_ARM[st];
  const arme = F.n;
  const a0 = F.a + (rq * Math.PI) / 2;
  const n = low ? 1 : 2 + (st >= 4 ? 1 : 0);
  for (let j = 0; j < n + (b > 0.3 ? arme : 0); j++) {
    const q = Math.floor(t / 0.075 + j * 0.37 + sd * 9);
    if (j < n && zuHash(q >> 1, j + sd) > 0.42 + 0.5 * lad) continue;
    const i = j < n ? Math.floor(zuHash(q >> 2, j * 3 + 1) * arme) : j - n;
    if (R.dmg && i === 0) continue;
    const w = a0 + (i / arme) * Math.PI * 2;
    _tnA.set(x + Math.sin(w) * 0.14, Hp + 0.04, z + Math.cos(w) * 0.14);
    _tnB.set(x + Math.sin(w) * F.r, Hp + F.h, z + Math.cos(w) * F.r);
    n3Zap(h, _tnA, _tnB, 0.011 + 0.006 * b, j < n ? 0.95 : b, q * 1.7 + j, { segs: 5, jit: 0.06, color: '#8fdcff', rim: false, halo: false });
  }
}
// Seelenstrahl: zwei Stränge winden sich umeinander, mit der Stärke dicker und unruhiger; Seelenfunken strömen zum Turm zurück
function tnStrahl3(h, t, low, A, m, op, k, sd) {
  const hh = typeof v3HeadHeight === 'function' ? v3HeadHeight(m) : 1.2;
  _tnB.set(m.x * U3, hh * 0.55, ztFuss(m) * U3);
  const d = _tnC.subVectors(_tnB, A);
  const L = d.length() || 1;
  d.divideScalar(L);
  // quer zum Strahl
  const qx = -d.z;
  const qz = d.x;
  const n = low ? 4 : 9;
  const am = 0.05 + 0.07 * k;
  for (let s = 0; s < 2; s++) {
    _ztP.copy(A);
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      const f = u * L * 3.1 - t * 11 + s * Math.PI + sd;
      const e = Math.sin(Math.PI * Math.min(1, u * 1.02)) * am;
      _ztQ.set(A.x + d.x * L * u + qx * Math.sin(f) * e, A.y + d.y * L * u + Math.cos(f) * e, A.z + d.z * L * u + qz * Math.sin(f) * e);
      const o = fx3Take(h, low ? 'seg' : 'segN');
      fx3Map(o, null);
      fx3Segment(o, _ztP, _ztQ, 0.03 + 0.035 * k);
      fx3Color(o, s ? '#8f5cf0' : '#b98cff', op * 0.85);
      const c = fx3Take(h, 'seg');
      fx3Map(c, null);
      fx3Segment(c, _ztP, _ztQ, 0.013 + 0.017 * k);
      fx3Color(c, '#ffffff', op * (0.7 + 0.3 * k));
      _ztP.copy(_ztQ);
    }
  }
  if (!low) for (let i = 1; i < 6; i++) { const u = i / 6; ztGlow(h, A.x + d.x * L * u, A.y + d.y * L * u, A.z + d.z * L * u, 0.5 + 0.5 * k, '#9a5cff', (0.16 + 0.14 * k) * op); }
  for (let i = 0; i < (low ? 3 : 8); i++) {
    const u = 1 - ((t * 0.85 + i / 8 + sd) % 1);
    const w = t * 5 + i * 2.4;
    const r = 0.16 * Math.sin(u * Math.PI);
    ztFunke(h, A.x + d.x * L * u + Math.cos(w) * r, A.y + d.y * L * u + Math.sin(w) * r, A.z + d.z * L * u + Math.sin(w) * r, 0.12 + 0.08 * k, i % 2 ? '#ffffff' : '#d9b8ff', 0.95 * op);
  }
  const p = 0.5 + 0.5 * Math.sin(t * 23 + sd);
  ztGlow(h, _tnB.x, _tnB.y, _tnB.z, 0.7 + 0.5 * k + 0.15 * p, '#b07cff', (0.35 + 0.25 * k) * op);
  // das Leben löst sich vom Getroffenen
  if (!low) for (let i = 0; i < 4; i++) {
    const u = (t * 1.3 + i * 0.25 + sd) % 1;
    const w = i * 1.57 + t * 2;
    ztFunke(h, _tnB.x + Math.cos(w) * 0.3 * (1 - u), hh * 0.3 + u * hh * 0.6, _tnB.z + Math.sin(w) * 0.3 * (1 - u), 0.09, '#e8dcff', 0.9 * (1 - u) * op);
  }
}
// Maul des Drachen in der Welt → out
function tnMaul(o, a, out) {
  o.updateMatrixWorld(true);
  return out.set(0, -0.02, 0.36).applyMatrix4(a.bones[BQ.head].matrixWorld);
}
function tnDrache3(h, t, dt, low, pr, R, S, alt, T, x, z, py, sd, o, a, m, wach, rest) {
  const { st } = R;
  const g = o.scale.x;
  a.wolf3 = pr.tnWolf || null; // die Figuren im Vorrat wechseln, Blinzeln und Flügelstrecken gehören zum Turm
  const y0 = o.position.y;
  const at = tnAtemZeit(T);
  if (S && S.k === 12 && alt < TN_FLUG.dauer) {
    // Sturzflug
    const u = alt / TN_FLUG.dauer;
    const H = ZT_PH[6][st];
    tnBahnOrt(S, H, u, _tnO);
    tnBahnOrt(S, H, Math.min(1, u + 0.02), _tnO2);
    const dx = _tnO2.x - _tnO.x;
    const dz = _tnO2.z - _tnO.z;
    const v = Math.hypot(dx, dz);
    const fl = tnS(0, 0.09, u) * (1 - tnS(0.93, 1, u));
    if (v > 0.004) {
      const w = Math.atan2(dx, dz);
      const vor = pr.ztW;
      pr.ztW = ztWinkelZu(pr.ztW, w, Math.min(1, dt * 7));
      pr.tnRoll = (pr.tnRoll || 0) * (1 - Math.min(1, dt * 5)) + Math.max(-0.7, Math.min(0.7, Math.atan2(Math.sin(pr.ztW - vor), Math.cos(pr.ztW - vor)) / Math.max(0.004, dt) * -0.16)) * Math.min(1, dt * 5);
    }
    o.position.set(_tnO.x, _tnO.y, _tnO.z);
    const nick = Math.max(-0.6, Math.min(0.7, -Math.atan2(_tnO2.y - _tnO.y, Math.max(0.05, v)) * 0.75)) * fl;
    o.rotation.set(nick, pr.ztW, (pr.tnRoll || 0) * fl, 'YXZ');
    const fz = tnS(TN_FLUG.feuer[0] - 0.12, TN_FLUG.feuer[0] + 0.08, alt) * (1 - tnS(TN_FLUG.feuer[1] - 0.2, TN_FLUG.feuer[1], alt));
    tnHaltungDrache(a, t, sd, { alt: 99, cd: T.cd, wach: 1, flug: fl, neig: 0.3 + 0.7 * fz, kopf: 0, dt });
    if (fz > 0.02) {
      a.bones[BQ_JAW].rotation.x += 0.5 * fz;
      tnMaul(o, a, _tnA);
      const w = pr.ztW;
      _tnB.set(_tnA.x + Math.sin(w) * 1.5, 0.12, _tnA.z + Math.cos(w) * 1.5);
      tnFeuer3(h, t, low, _tnA, _tnB, fz, g, sd, 1.1);
    }
    pr.tnWolf = a.wolf3;
    return;
  }
  pr.tnRoll = 0;
  o.rotation.order = 'YXZ';
  o.rotation.set(0, pr.ztW, 0);
  const da = S && S.k === 0 && alt < TN_ATEM + at + 0.6;
  const zm = S && S.m && !S.m.dead ? S.m : null;
  if (da && zm) {
    const q = Math.min(1, dt * 8);
    S.zx += (zm.x - S.zx) * q;
    S.zy += (ztFuss(zm) - S.zy) * q;
  }
  // Kopf zum Ziel: seitlich gleicht der Hals aus, was der Leib noch nicht gedreht hat, dazu nach unten
  let neig = 0.15;
  let kopf = m ? rest : 0.7 * Math.sin(t * 0.37 + sd) * Math.sin(t * 0.23 + sd * 2);
  const zx = da ? S.zx : m ? m.x : 0;
  const zy = da ? S.zy : m ? ztFuss(m) : 0;
  if (da || m) {
    const d = Math.max(0.8, Math.hypot((zx - pr.x) * U3, (zy - py) * U3));
    neig = Math.min(1.05, Math.atan2(y0 + 0.8 * g, d) * 1.05);
    if (da) kopf = Math.atan2(Math.sin(Math.atan2(zx - pr.x, zy - py) - pr.ztW), Math.cos(Math.atan2(zx - pr.x, zy - py) - pr.ztW));
  }
  const speit = tnHaltungDrache(a, t, sd, { alt: da ? alt : 99, cd: T.cd, wach, atem: at, neig, kopf, dt });
  pr.tnWolf = a.wolf3;
  if (speit > 0.03) {
    tnMaul(o, a, _tnA);
    // das Feuer reicht bis kurz hinter das Ziel
    const dx = zx * U3 - _tnA.x;
    const dz = zy * U3 - _tnA.z;
    const d = Math.hypot(dx, dz) || 1;
    const l = Math.min(d + 0.5, (T.reich + (T.eigen >= 1 ? 1 : 0)) + 0.4);
    _tnB.set(_tnA.x + (dx / d) * l, 0.15, _tnA.z + (dz / d) * l);
    tnFeuer3(h, t, low, _tnA, _tnB, speit, g, sd, 1);
    // wer im Feuer steht, brennt sichtbar
    if (t - (S.bt || 0) > 0.2) {
      S.bt = t;
      const w = Math.atan2(zx - pr.x, zy - py);
      const reich = (T.reich + (T.eigen >= 1 ? 1 : 0)) * TILE;
      for (const q of monstersNear(pr.x, pr.y, reich + 40)) if (!q.dead && wlPluenderer(q) && tnImFeuer(pr.x, py, w, reich, q.x, ztFuss(q), q.r || 10)) q.zuBrandBis = Math.max(q.zuBrandBis || 0, t + (T.eigen >= 2 ? 4 : 0.5));
      if (S.gt === undefined || t - S.gt > 0.5) { S.gt = t; ztNach({ art: 'tnglut', x: _tnB.x / U3, y: _tnB.z / U3, dur: 1.5, ab: 0, r: 0.85 * TILE, klein: true }); }
    }
    return;
  }
  // in Ruhe steigt ab und zu ein Rauchfaden aus den Nüstern
  if (low || st < 2) return;
  const u = (t * 0.5 + sd) % 3;
  if (u < 1) {
    tnMaul(o, a, _tnA);
    for (let i = 0; i < 2; i++) { const q = Math.max(0, u - i * 0.2); if (q > 0) n3Smoke(h, _tnA.x, _tnA.y + 0.1 + q * 0.5, _tnA.z, 0.1 + q * 0.24, '#6a6460', 0.3 * (1 - q)); }
  }
}
// Feuerstrahl von a (Maul) nach b (Boden): Feuerbälle laufen den Strahl entlang und werden größer, am Boden breitet er sich aus
function tnFeuer3(h, t, low, a, b, op, g, sd, weit) {
  if (typeof flmBall !== 'function' || typeof fire3 !== 'function') return;
  _tnD.subVectors(b, a);
  const L = _tnD.length() || 1;
  _tnD.divideScalar(L);
  const qx = _tnD.z;
  const qz = -_tnD.x;
  const n = low ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const u = (t * 2.3 + i / n) % 1;
    const s = Math.floor(t * 2.3 + i / n);
    const r = (0.1 + 0.42 * u * weit) * (0.75 + 0.25 * g);
    const q = (zuHash(s, i + sd) - 0.5) * 0.7 * u;
    flmBall(h, a.x + _tnD.x * L * u + qx * q, a.y + _tnD.y * L * u + 0.12 * u, a.z + _tnD.z * L * u + qz * q, r, r, r * 1.9, op * Math.min(1, u * 7 + 0.3) * (1 - 0.45 * u * u), sd + i * 1.7, t, 1.35 - 0.6 * u, 0.25 * u, 0.5, _tnD, 0.5, 3.4);
  }
  flmBall(h, a.x + _tnD.x * 0.22, a.y + _tnD.y * 0.22, a.z + _tnD.z * 0.22, 0.1 * g, 0.1 * g, 0.34 * g, op, sd + 9, t, 1.5, 0, 0.6, _tnD, 0.3, 4);
  if (typeof flmSpark === 'function') for (let i = 0; i < (low ? 3 : 11); i++) {
    const u = (t * 2.9 + i * 0.093 + zuHash(i, sd)) % 1;
    const q = (zuHash(i, 7) - 0.5) * 1.1 * u;
    flmSpark(h, a.x + _tnD.x * L * u + qx * q, a.y + _tnD.y * L * u + 0.3 * u * zuHash(i, 3), a.z + _tnD.z * L * u + qz * q, _tnD.x * 5, _tnD.y * 5 + 1.2, _tnD.z * 5, 0.2, 0.04, i % 3 ? '#ffb347' : '#fff1c8', op * (1 - u * 0.6));
  }
  // am Boden
  for (let i = 0; i < (low ? 3 : 6); i++) {
    const w = i * 1.05 + sd + Math.floor(t * 3 + i * 0.3) * 0.7;
    const r = (0.25 + 0.5 * zuHash(i, sd + 2)) * weit;
    fire3(h, b.x + Math.cos(w) * r, 0, b.z + Math.sin(w) * r * 0.85, 0.6, 0.85 + 0.35 * zuHash(i, 5), t + i * 0.4, sd + i, 0.95 * op);
  }
  if (!low) for (let i = 0; i < 4; i++) {
    const u = (t * 0.9 + i * 0.25) % 1;
    ztRauch(h, b.x + (zuHash(i, sd) - 0.5) * 1.3, 0.5 + u * 1.3, b.z + (zuHash(i, sd + 1) - 0.5), 0.55 + 0.7 * u, '#3a2c26', 0.36 * op * (1 - u));
  }
  ztGlow(h, b.x, 0.5, b.z, 2.9 * weit, '#ff7a2a', 0.34 * op);
  ztGlow(h, a.x, a.y, a.z, 0.8 * g, '#ffb347', 0.6 * op);
  if (typeof fireLight3 === 'function') fireLight3(b.x, 1, b.z, op, 7);
}

// --- 3D: Geschosse, Nachbilder, Gelähmte ----------------------------------------------------------------------------------------------------
const tnFelsGeo = (b, st) => {
  const G = TN_GOLEM[st];
  b.add(rockGeo(2, 1), G.fels || G.h, ztQ(BAU3_STATUE, { s: 0.24 }));
  b.add(rockGeo(4, 0), G.fels2 || G.s, ztQ(BAU3_STATUE, { p: [0.12, 0.1, 0.06], s: 0.12 }));
  b.add(rockGeo(1, 0), G.fels2 || G.s, ztQ(BAU3_STATUE, { p: [-0.13, -0.06, -0.08], s: 0.11 }));
  if (G.moos) b.add(rockGeo(3, 0), G.moos, { p: [0.02, 0.17, -0.06], s: [0.13, 0.07, 0.12], mat: 'detail' });
  if (st >= 4) for (const [x, y, z] of [[0.1, 0.13, 0.17], [-0.14, 0.05, 0.16], [0.17, -0.1, 0.1], [-0.05, -0.17, -0.12]]) b.add(rockGeo(3, 0), st === 5 ? '#ffd86a' : '#7fd8ff', { p: [x, y, z], s: 0.05, mat: 'glow' });
};
function tnGeschoss3(h, f, k, t, low, x, y, z) {
  if (f.art !== 6) return; // der Blitz ist nur ein Nachbild
  const g = f.gr * (0.95 + f.st * 0.07);
  const o = ztTeil(h, 'tnfels' + f.st, (b) => tnFelsGeo(b, f.st));
  o.position.set(x, y, z);
  o.scale.setScalar(g);
  o.rotation.set(t * 6 + f.seed, f.seed * 2, t * 2.2);
  ztSchweif(h, f, k, 62, 0.12 * g, '#d8ccb2', 0.3, 'segN', low ? 2 : 4);
  if (!low) for (let i = 1; i <= 4; i++) {
    const d = i * 0.24;
    ztRauch(h, x - _ztD.x * d + (zuHash(i, f.seed) - 0.5) * 0.2, y - _ztD.y * d, z - _ztD.z * d, (0.24 + i * 0.08) * g, '#cdbf9f', 0.34 - i * 0.07);
  }
  if (f.st >= 4) ztGlow(h, x, y, z, 1.0 * g, f.st === 5 ? '#ffcf6a' : '#7fd0ff', 0.35);
}
function tnNachbild3(h, N, a, k, t, low, x, z) {
  if (N.art === 'tnblitz') {
    if (typeof n3Zap !== 'function') return;
    if (N.m && !N.m.dead) { N.x = N.m.x; N.y = ztFuss(N.m); }
    const zu = Math.floor(a / 0.055);
    const op = (zu % 3 === 2 ? 0.55 : 1) * (1 - k * k);
    _tnA.set(N.ax * U3 + (N.himmel ? 0.9 * (zuHash(N.seed, 3) - 0.5) : 0), N.ah * U3, N.ay * U3);
    _tnB.set(N.x * U3, N.h * U3, N.y * U3);
    const w = N.himmel ? 0.06 : 0.026 + 0.004 * N.st - 0.002 * N.j;
    n3Zap(h, _tnA, _tnB, w, op, N.seed * 9 + zu * 3.7, N.himmel ? { segs: 13, jit: 0.45, branch: 5, color: '#a8dcff' } : { segs: 8, jit: 0.24, branch: 3, color: '#93d6ff' });
    ztGlow(h, _tnB.x, _tnB.y, _tnB.z, (N.himmel ? 2.4 : 1.2) * (1 - 0.4 * k), '#8fc8ff', 0.6 * op);
    if (N.himmel) ztGlow(h, _tnB.x, 0.3, _tnB.z, 2.6, '#dff0ff', 0.4 * op);
    if (typeof flmSpark === 'function') for (let i = 0; i < (low ? 2 : N.himmel ? 9 : 5); i++) {
      const q = i * 2.4 + N.seed;
      const v = 1.6 + 1.8 * zuHash(i, N.seed);
      flmSpark(h, _tnB.x + Math.cos(q) * v * a, _tnB.y + (1.4 * zuHash(i, 3) + 0.4) * a - 3 * a * a, _tnB.z + Math.sin(q) * v * a, Math.cos(q) * 3, 1, Math.sin(q) * 3, 0.16, 0.035, i % 2 ? '#ffffff' : '#9fdcff', 1 - k);
    }
    return;
  }
  if (N.art === 'tnwolke') {
    // dunkle Wolke über der Gruppe: hoch genug, dass man die Plünderer sieht
    const op = Math.min(1, a / 0.35) * Math.min(1, (N.dur - a) / 0.6);
    const r = N.r * U3;
    const hell = zuHash(Math.floor(t / 0.09), N.seed) > 0.72 ? 1 : 0;
    for (let j = 0; j < (low ? 5 : 13); j++) {
      const w = j * 2.4 + N.seed;
      const rr = r * 0.85 * Math.sqrt(zuHash(j, N.seed));
      n3Smoke(h, x + Math.cos(w) * rr + 0.2 * Math.sin(t + j), 5.4 + 0.5 * zuHash(j, 4), z + Math.sin(w) * rr * 0.6, 1.5 + 0.8 * zuHash(j, 6), hell && j % 3 === 0 ? '#c8dcff' : j % 2 ? '#454c66' : '#5b6480', 0.34 * op);
    }
    return;
  }
  if (N.art === 'tnfels') {
    // Einschlag: Staub quillt heraus, Brocken springen weg und bleiben kurz liegen
    const r = N.r * U3;
    const e = Math.min(1, a / 0.55);
    const G = TN_GOLEM[N.st];
    for (let j = 0; j < (low ? 5 : 11); j++) {
      const w = j * 2.4 + N.seed;
      const v = 0.9 + 1.5 * zuHash(j, N.seed);
      const up = 2.2 + 1.6 * zuHash(j, 2);
      const tt = Math.min(a, up / 4.9);
      const s = (0.07 + 0.09 * zuHash(j, 6)) * Math.min(1, (N.dur - a) / 0.35);
      if (s < 0.01) continue;
      const o = fx3Take(h, 'rock');
      o.position.set(x + Math.cos(w) * (r * 0.2 + v * tt), Math.max(s * 0.6, 0.15 + up * tt - 4.9 * tt * tt), z + Math.sin(w) * (r * 0.2 + v * tt));
      o.scale.set(s, s * 0.8, s);
      o.rotation.set(tt * 9 + j, tt * 7, j);
      o.material.color.set(j % 3 ? G.s : G.h);
    }
    if (e < 1 || !low) for (let j = 0; j < (low ? 4 : 9); j++) {
      const w = j * 0.7 + N.seed * 2;
      const u = Math.min(1, a / (0.7 + 0.5 * zuHash(j, 9)));
      if (u >= 1) continue;
      const rr = r * (0.2 + 0.85 * easeOut(u));
      ztRauch(h, x + Math.cos(w) * rr, 0.18 + 0.4 * u, z + Math.sin(w) * rr * 0.85, 0.4 + 0.7 * u, j % 2 ? '#d8ccb2' : '#b9ab8e', 0.5 * (1 - u));
    }
    if (typeof flmScorch === 'function') flmScorch(h, N.x, N.y, r * 0.5, 0.3 * Math.min(1, (N.dur - a) / 0.5), 0, N.seed);
    return;
  }
  if (N.art === 'tnglut') {
    // brennender Boden (nach dem Feuerstoß klein, nach dem Sturzflug groß)
    const b = a - N.ab;
    if (b < 0) return;
    const r = N.r * U3;
    const rest = Math.min(1, b / 0.3) * Math.min(1, (N.dur - a) / 0.7);
    const n = N.klein ? (low ? 2 : 4) : low ? 5 : 14;
    if (typeof fire3 === 'function') for (let j = 0; j < n; j++) {
      const w = j * 2.4 + N.seed * 2;
      const rr = r * Math.sqrt((j + 0.4) / n) * 0.92;
      const g = (N.klein ? 0.7 : 0.85 + 0.5 * zuHash(j, 13)) * rest;
      fire3(h, x + Math.cos(w) * rr, 0, z + Math.sin(w) * rr * 0.88, 0.46 * g, 0.85 * g, t + j * 0.7, N.seed + j, 0.95 * rest);
    }
    if (!low && !N.klein) for (let j = 0; j < 6; j++) {
      const u = (b * 0.55 + j / 6) % 1;
      ztRauch(h, x + (zuHash(j, N.seed) - 0.5) * r * 1.6, 0.6 + u * 2, z + (zuHash(j, N.seed + 1) - 0.5) * r * 1.3, 0.7 + u, '#33271f', 0.34 * (1 - u) * rest);
    }
    if (typeof flmScorch === 'function') flmScorch(h, N.x, N.y, r * 0.8, 0.5 * rest, 0, N.seed);
    if (!N.klein) {
      ztGlow(h, x, 0.6, z, r * 2.3, '#ff7a2a', 0.26 * rest);
      if (typeof fireLight3 === 'function') fireLight3(x, 0.9, z, rest, 8);
    }
    return;
  }
  if (N.art === 'tnheil') for (let j = 0; j < (low ? 4 : 10); j++) {
    const u = (k * 1.4 + zuHash(j, N.seed) * 0.5) % 1;
    ztFunke(h, x + (zuHash(j, 5) - 0.5) * 2 * N.b, 0.1 + u * 1.7, z + (zuHash(j, 8) - 0.5) * 0.5, 0.1 + 0.06 * Math.sin(t * 9 + j), j % 2 ? '#d9b8ff' : '#ffffff', 0.95 * Math.sin(u * Math.PI) * (1 - k * k));
  }
}
// Gelähmte: kleine Blitze zucken über den Leib
function tnZustand3(h) {
  if (!_tnA || !(TN.lahmBis > game.time) || typeof V3 === 'undefined' || !V3.on || typeof n3Zap !== 'function') return;
  const t = game.time;
  let n = 0;
  for (const m of v3Monsters()) {
    if (m.dead || !(m.tnLahmBis > t) || n >= 12) continue;
    n++;
    const hh = typeof v3HeadHeight === 'function' ? v3HeadHeight(m) : 1.2;
    const x = m.x * U3;
    const z = ztFuss(m) * U3;
    for (let j = 0; j < (ztNiedrig() ? 1 : 2); j++) {
      const q = Math.floor(t / 0.07 + j * 0.5);
      const w = zuHash(q, (m.id || 0) + j) * 6.28;
      _tnA.set(x + Math.cos(w) * 0.26, hh * (0.2 + 0.6 * zuHash(q, j + 4)), z + Math.sin(w) * 0.2);
      _tnB.set(x - Math.cos(w + 0.6) * 0.26, hh * (0.2 + 0.7 * zuHash(q, j + 9)), z - Math.sin(w + 0.6) * 0.2);
      n3Zap(h, _tnA, _tnB, 0.013, 1, q + j * 5, { segs: 4, jit: 0.12, color: '#93d6ff', rim: false });
    }
  }
}
if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: tnZustand3 });
