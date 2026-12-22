'use strict';
// Zuhause Teil 7 (16.51, docs/zuhause.md): Mauern und Tore im Bauen-Modus, Überfälle in Wellen.
// - Mauern zieht man im Bauen-Modus mit dem Werkzeug „Mauer“ über freie Kacheln (Gold je Stück). „Tor“ macht aus einem
//   Mauerstück ein Tor: die eigene Figur und Gäste gehen hindurch, Plünderer nicht. „Abreißen“ gibt die Hälfte zurück.
//   Alle Stücke haben die Stufe der Mauer: Holzpalisade, Steinmauer, Festungsmauer (je fester, desto teurer).
// - Überfall-Leiste: füllt sich mit der Zeit (vor Welle 1 in 30 Minuten, vor Welle 2 in einer Stunde, danach in zwei
//   Stunden), die Uhrzeit steht dabei. Ist sie voll und man ist im eigenen Tal, kommt nach 12 Sekunden die Welle.
// - Welle n: Plünderer (erst Banditen, später Orks) aus mehreren Richtungen, je Welle mehr und stärker, ab Welle 3 mit
//   Elite, jede fünfte mit einem Anführer. Sie ziehen zu den bepflanzten Beeten und zertrampeln, was sie erreichen.
//   Mauern und Tore halten sie auf, bis sie sie eingeschlagen haben. Wer alle besiegt, bekommt Gold und Erfahrung, und
//   die nächste Welle wird stärker. Nach dem Überfall stehen alle Mauern wieder.
// - Mehrspieler: die Plünderer führt, wer die Monster führt (allein man selbst, im Kanal der Host bzw. der
//   Welt-Wächter). Mitspieler bitten den Host ('zur' mit Mauern und Beeten), der Host meldet den Stand ('zus'),
//   eingeschlagene Mauern ('zuw'), zertrampelte Beete ('zut'), das Ende ('zue') oder eine Absage ('zua').
// Keine Bodenringe, Runen oder Sterne als Effekt – nur Partikel.

const ZU = {
  stufen: [
    { name: 'Holzpalisade', preis: 40, hp: 12, ws: 1, auf: 0, farbe: '#a07850' },
    { name: 'Steinmauer', preis: 90, hp: 24, ws: 2, auf: 6000, farbe: '#b0aa9e' },
    { name: 'Festungsmauer', preis: 160, hp: 40, ws: 4, auf: 25000, farbe: '#7d8590' }
  ],
  tor: { preis: 400, hp: 1.5 },
  max: 160, maxTore: 6, rueck: 0.5,
  leiste: [30, 60, 120],    // Minuten, bis die Leiste voll ist: vor Welle 1, vor Welle 2, danach
  warn: 12,                 // Sekunden Vorwarnung, wenn die Leiste voll ist und man im Tal steht
  dauer: 240,               // so lange (s) dauert ein Überfall höchstens
  zweite: 14,               // die zweite Gruppe kommt so viel später (s)
  seek: 8,                  // Plünderer jagen Spieler in dieser Nähe (Kacheln)
  trampel: 2.2,             // so lange (s) an einem Beet, dann ist es zertrampelt
  hit: { mob: 1, elite: 2, leader: 4 },
  weg: 8,                   // so lange (s) darf man während des Überfalls aus dem Tal sein
  warte: 10                 // so lange (s) wartet man als Mitspieler auf die Antwort des Hosts
};
// Plünderer: Arten nach Welle, Elite und Anführer (nur, was es gibt und kein Boss ist)
// (je Eintrag einmal gezogen; Nahkämpfer stehen öfter darin als Schützen)
const ZU_ARTEN = [
  { ab: 1, ids: ['bandit', 'bandit', 'bandit', 'banditschuetze'] },
  { ab: 3, ids: ['ork', 'ork', 'armbrustschuetze'] },
  { ab: 6, ids: ['orkberserker', 'orkberserker', 'orkschamane'] },
  { ab: 10, ids: ['orkelite', 'trollkrieger', 'trollkrieger'] }
];
const ZU_ELITE = ['orkelite', 'orkberserker', 'kellerwache', 'ork'];
const ZU_ANFUEHRER = ['orkhauptmann', 'kriegsherr', 'banditenfuerst', 'oger', 'orkelite'];
const zuArt = (id) => typeof MONSTER_TYPES !== 'undefined' && MONSTER_TYPES[id] && !MONSTER_TYPES[id].boss ? id : null;

// --- Stand -------------------------------------------------------------------------------------------------------------
// Z.mauer: [[ox, oy, t]] (Kachel ab der Mitte des Tals, t: 0 Mauer, 1 Tor) · Z.ms: Stufe 1–3 · Z.welle: nächste Welle
// Z.ueb: seit wann sich die Leiste füllt (ms) · Z.siege: abgewehrte Überfälle · Z.uebMeld: Leiste schon gemeldet
function zuMauerPruefen(m) {
  if (!Array.isArray(m)) return [];
  const out = [];
  const seen = new Set();
  let tore = 0;
  for (const e of m) {
    if (!Array.isArray(e) || out.length >= ZU.max + ZU.maxTore) break;
    const [x, y, t] = e;
    if (!Number.isInteger(x) || !Number.isInteger(y) || Math.abs(x) > ZH.hw + 1 || Math.abs(y) > ZH.hh + 1) continue;
    const k = x + ',' + y;
    if (seen.has(k)) continue;
    const tor = t === 1 && tore < ZU.maxTore;
    if (tor) tore++;
    seen.add(k);
    out.push([x, y, tor ? 1 : 0]);
  }
  return out;
}
function zuPruefen(Z) {
  Z.mauer = zuMauerPruefen(Z.mauer);
  Z.ms = Number.isInteger(Z.ms) && Z.ms >= 1 ? Math.min(Z.ms, ZU.stufen.length) : 1;
  Z.welle = Number.isInteger(Z.welle) && Z.welle >= 1 ? Math.min(Z.welle, 999) : 1;
  Z.siege = Number.isInteger(Z.siege) && Z.siege >= 0 ? Math.min(Z.siege, 1e6) : 0;
  if (!Number.isFinite(Z.ueb) || Z.ueb > Date.now() + 60e3) delete Z.ueb;
  if (!Number.isFinite(Z.uebMeld)) Z.uebMeld = 0;
  if (!Number.isFinite(Z.uebWarte)) Z.uebWarte = 0;
}
if (typeof zhDekoPruefen === 'function') {
  const _zuPruefen0 = zhDekoPruefen;
  // eslint-disable-next-line no-global-assign
  zhDekoPruefen = function (Z) {
    _zuPruefen0(Z);
    zuPruefen(Z);
  };
}
const zuStufe = (st) => ZU.stufen[Math.max(1, Math.min(ZU.stufen.length, st | 0)) - 1];
// Minuten bis zur vollen Leiste vor Welle n
const zuLeisteMin = (n) => ZU.leiste[Math.min(ZU.leiste.length, Math.max(1, n)) - 1];
function zuLeiste(Z, now = Date.now()) {
  if (!Number.isFinite(Z.ueb)) return { k: 0, voll: false, at: 0 };
  const dauer = zuLeisteMin(Z.welle) * 60e3;
  const at = Z.ueb + dauer;
  return { k: Math.max(0, Math.min(1, (now - Z.ueb) / dauer)), voll: now >= at, at };
}
const zuUhr = (t) => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

// --- Mauern im Tal aufstellen --------------------------------------------------------------------------------------------
// Tore sind feste Kacheln (PILLAR) wie Mauern – Monster suchen sich keinen Weg hindurch und rutschen auch nicht
// durch. Spieler (canStand ohne isMonster) gehen hindurch. Je Tal eine Menge (l: eigenes Bild, d: Überfall beim Host).
const ZU_TORE = new Map();
const zuTorKachel = (i) => {
  for (const set of ZU_TORE.values()) if (set.has(i)) return true;
  return false;
};
if (typeof canStand === 'function') {
  const _zuCanStand = canStand;
  // eslint-disable-next-line no-global-assign
  canStand = function (x, y, r, isMonster) {
    if (_zuCanStand(x, y, r, isMonster)) return true;
    if (isMonster || !ZU_TORE.size) return false;
    for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) {
      const tx = Math.floor((x + ox) / TILE);
      const ty = Math.floor((y + oy) / TILE);
      if (tileBlocked(tx, ty) && !zuTorKachel(ty * MAP_W + tx)) return false;
    }
    return true;
  };
}
// Woher kommen die Mauern dieses Tals? Eigenes Tal: eigener Stand; zu Besuch: was der Gastgeber geschickt hat
function zuQuelle(s) {
  const p = game.player;
  const B = p && typeof zhBesuchHier === 'function' ? zhBesuchHier(p, s) : null;
  if (B) return { m: (B.dat && B.dat.mauer) || [], st: (B.dat && B.dat.ms) || 1, kaputt: null };
  if (p && zhSlotOf(p.name) === s) {
    const Z = zhState(p);
    return { m: Z.mauer || [], st: Z.ms || 1, kaputt: ZUL && ZUL.s === s ? ZUL.kaputt : null };
  }
  return { m: [], st: 1, kaputt: null };
}
const zuKey3 = (x, y) => {
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  return Math.floor(x / TILE / C) + ':' + Math.floor(y / TILE / C);
};
// Kacheln, auf denen Mauer oder Tor stehen (auch eingeschlagene), je Tal: für zhKachelFrei und die Bodendeko
function zuBelegt(s) {
  const w = game.world;
  return (w && w.zuSet && w.zuSet[s]) || null;
}
function zuAnwenden(s) {
  const w = game.world;
  if (!w || !w.props) return;
  const Q = zuQuelle(s);
  const sig = JSON.stringify(Q.m) + '|' + Q.st + '|' + (Q.kaputt ? [...Q.kaputt].join(';') : '');
  if (!w.zuSig) { w.zuSig = []; w.zuProps = []; w.zuBlk = []; w.zuSet = []; }
  if (w.zuSig[s] === sig) return;
  w.zuSig[s] = sig;
  const keys = new Set();
  const alt = w.zuProps[s] || [];
  if (alt.length) {
    const weg = new Set(alt);
    w.props = w.props.filter((pr) => !weg.has(pr));
    for (const pr of alt) keys.add(zuKey3(pr.x, pr.y));
  }
  for (const i of w.zuBlk[s] || []) if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
  const R = zhRect(s);
  const da = new Map(Q.m.map(([x, y, t]) => [x + ',' + y, t]));
  const props = [];
  const blk = [];
  const tore = new Set();
  for (const [ox, oy, t] of Q.m) {
    const tx = R.cx + ox;
    const ty = R.cy + oy;
    const i = ty * MAP_W + tx;
    const k = ox + ',' + oy;
    const kap = !!(Q.kaputt && Q.kaputt.has(k));
    const n = (dx, dy) => da.has(ox + dx + ',' + (oy + dy));
    const mask = (n(1, 0) ? 1 : 0) | (n(0, 1) ? 2 : 0) | (n(-1, 0) ? 4 : 0) | (n(0, -1) ? 8 : 0);
    const roof = t ? 't' + Q.st + ((mask & 5) || !(mask & 10) ? 'h' : 'v') + (kap ? 'x' : '') : 'm' + Q.st + '-' + mask + (kap ? 'x' : '');
    const pr = { type: t ? 'zhtor' : 'zhmauer', roof, x: (tx + 0.5) * TILE, y: (ty + 0.75) * TILE, zuS: s };
    props.push(pr);
    keys.add(zuKey3(pr.x, pr.y));
    if (kap || w.obj[i] !== OBJ.NONE) continue;
    w.obj[i] = OBJ.PILLAR;
    blk.push(i);
    if (t) tore.add(i);
  }
  for (const pr of props) w.props.push(pr);
  w.zuProps[s] = props;
  w.zuBlk[s] = blk;
  w.zuSet[s] = new Set(da.keys());
  if (tore.size) ZU_TORE.set('l' + s, tore);
  else ZU_TORE.delete('l' + s);
  // Bodendeko und die Sperren der Stücke neu (zhDekoAnwenden läuft dann ganz durch, zhDecoFrei nimmt die Mauern dazu)
  if (w.zhSig) w.zhSig[s] = '';
  if (typeof zhRebake3 === 'function') zhRebake3(keys);
  // wer jetzt in einer Mauer steht, tritt heraus
  const p = game.player;
  if (p && zhSlotAt(p.x, p.y) === s && typeof canStand === 'function' && !canStand(p.x, p.y, 11, false)) {
    for (let k = 1; k <= 10; k++) {
      const d = k * 10;
      const ok = [[0, d], [0, -d], [d, 0], [-d, 0]].find(([dx, dy]) => canStand(p.x + dx, p.y + dy, 11, false));
      if (ok) {
        p.x += ok[0];
        p.y += ok[1];
        break;
      }
    }
  }
}
if (typeof zhDekoAnwenden === 'function') {
  const _zuDeko = zhDekoAnwenden;
  // eslint-disable-next-line no-global-assign
  zhDekoAnwenden = function (s, dk, gs, lage, plus) {
    try { zuAnwenden(s); } catch (err) { console.warn('Mauern:', err); }
    return _zuDeko.apply(this, arguments);
  };
}
// Mauern und Tore belegen ihre Kacheln: dort kein Beet und kein Schmuck
if (typeof zhKachelFrei === 'function') {
  const _zuFrei = zhKachelFrei;
  // eslint-disable-next-line no-global-assign
  zhKachelFrei = function (s, ox, oy, mein) {
    const B = zuBelegt(s);
    if (B && B.has(ox + ',' + oy)) return false;
    return _zuFrei(s, ox, oy, mein);
  };
}
// unter Mauern keine Blumen
if (typeof zhDecoFrei === 'function') {
  const _zuDecoFrei = zhDecoFrei;
  // eslint-disable-next-line no-global-assign
  zhDecoFrei = function (s, tiles, keys) {
    const B = zuBelegt(s);
    if (B && B.size) {
      const R = zhRect(s);
      const alle = new Set(tiles);
      for (const k of B) {
        const [x, y] = k.split(',').map(Number);
        alle.add((R.cy + y) * MAP_W + R.cx + x);
      }
      tiles = [...alle];
    }
    return _zuDecoFrei(s, tiles, keys);
  };
}
// Darf hier eine Mauer stehen? Wiese, Sand und Wege im Tal; nicht im Haus, auf dem Platz vor der Tür, im Wasser, in der
// Nische mit dem Ausgang, auf festen Stücken (Laternen, Bank …) oder unter Beeten und Schmuck
function zuKachelOk(s, ox, oy) {
  const R = zhRect(s);
  const x = R.cx + ox;
  const y = R.cy + oy;
  if (!zhInPlot(s, x, y) || oy >= ZH.hh - 1 || Math.abs(ox) > ZH.hw || oy < -ZH.hh) return false;
  if (ox >= -2 && ox <= 1 && oy >= -9 && oy <= -8) return false;
  // vorgemerkte Plätze (Kochstelle, Laternen, Fass …): Mauern nur, wo dort nichts steht – sonst blieben Lücken im Ring
  if (typeof ZH_BAU_RES !== 'undefined' && ZH_BAU_RES.has(ox + ',' + oy) && !zuResFrei(s, ox, oy)) return false;
  const H = typeof zhHausRect === 'function' ? zhHausRect(s) : null;
  if (H && x >= H.x && x < H.x + H.w && y >= H.y && y <= H.y + H.h) return false;
  const w = game.world;
  const i = y * MAP_W + x;
  if (w.ground[i] === GROUND.WATER) return false;
  return w.obj[i] === OBJ.NONE;
}

function zuResFrei(s, ox, oy) {
  const w = game.world;
  const R = zhRect(s);
  const cx = R.cx + ox + 0.5;
  const cy = R.cy + oy + 0.5;
  for (const pr of w.props) {
    if (pr.zuS !== undefined || pr.type === 'zhbeet' || pr.type === 'planter' || pr.type === 'zhdeko') continue;
    if (Math.abs(pr.x / TILE - cx) < 0.95 && Math.abs(pr.y / TILE - 0.25 - cy) < 0.95) return false;
  }
  for (const n of w.npcs || []) if (Math.abs(n.x / TILE - cx) < 0.95 && Math.abs(n.y / TILE - cy) < 0.95) return false;
  return true;
}

// --- Besuch: Gäste sehen die Mauern ----------------------------------------------------------------------------------
if (typeof zhBesuchStand === 'function') {
  const _zuStand = zhBesuchStand;
  // eslint-disable-next-line no-global-assign
  zhBesuchStand = function (p) {
    const S = _zuStand(p);
    const Z = zhState(p);
    if (Z.mauer && Z.mauer.length) {
      S.d.mauer = Z.mauer;
      S.d.ms = Z.ms || 1;
      S.sig += '|' + JSON.stringify(Z.mauer) + (Z.ms || 1);
    }
    return S;
  };
}
if (typeof zhStandBekommen === 'function') {
  const _zuBekommen = zhStandBekommen;
  // eslint-disable-next-line no-global-assign
  zhStandBekommen = function (pid, name, d) {
    _zuBekommen(pid, name, d);
    const B = zh.besuch;
    if (!B || B.name !== name || !B.dat) return;
    B.dat.mauer = zuMauerPruefen(d && d.mauer);
    B.dat.ms = d && Number.isInteger(d.ms) && d.ms >= 1 && d.ms <= ZU.stufen.length ? d.ms : 1;
  };
}

// --- Aussehen: 3D --------------------------------------------------------------------------------------------------------
// Bits: 1 Ost (+x), 2 Süd (+z), 4 West, 8 Nord; jedes Stück zeichnet den Pfosten in der Mitte und je Nachbar einen halben
// Arm bis zur Kachelkante – so laufen die Mauern ohne Lücke ineinander
const ZU_RICHT = [[1, 1, 0], [2, 0, 1], [4, -1, 0], [8, 0, -1]];
let ZU_ROT90 = null;
const zuDreh = (M) => {
  if (!ZU_ROT90) ZU_ROT90 = new THREE.Matrix4().makeRotationY(Math.PI / 2);
  return new THREE.Matrix4().multiplyMatrices(M, ZU_ROT90);
};
// Teile eines Dachs: roof 'm<Stufe>-<Maske>[x]' bzw. 't<Stufe><h|v>[x]'
function zuRoof(roof) {
  const r = String(roof || 'm1-0');
  const kap = r.endsWith('x');
  const st = Math.max(1, Math.min(3, +r[1] || 1));
  if (r[0] === 't') return { tor: true, st, quer: r[2] !== 'v', kap, mask: 0 };
  return { tor: false, st, mask: parseInt(r.slice(3), 10) || 0, kap };
}
function zuPfahl3(b, M, x, z, h, k) {
  const c = ['#7b5a3a', '#86643f', '#6f5132'][k % 3];
  b.add(cyl3(0.085, 0.095, h, 7), c, { parent: M, p: [x, h / 2, z], shade: 0.3 });
  b.add(horn3(0.15, 0.086, 7), '#a8875e', { parent: M, p: [x, h, z] });
  b.add(torus3(0.09, 0.012, Math.PI * 2, 4, 10), '#4a3420', { parent: M, p: [x, h * 0.62, z], r: [Math.PI / 2, 0, 0], mat: 'detail' });
}
function zuHolz3(b, M, mask) {
  zuPfahl3(b, M, 0, 0, 1.0, 0);
  let k = 1;
  for (const [bit, dx, dz] of ZU_RICHT) {
    if (!(mask & bit)) continue;
    for (const f of [0.19, 0.37]) zuPfahl3(b, M, dx * f, dz * f, 0.86 + (k % 3) * 0.05, k++);
    // Querbalken auf der sichtbaren Seite
    const ox = dz ? 0.1 : 0;
    const oz = dx ? 0.1 : 0;
    for (const y of [0.3, 0.66]) b.add(tinyBox(dx ? 0.52 : 0.045, 0.055, dz ? 0.52 : 0.045), '#5e4128', { parent: M, p: [dx * 0.25 + ox, y, dz * 0.25 + oz] });
  }
  if (!mask) {
    zuPfahl3(b, M, 0.2, 0.08, 0.86, 1);
    zuPfahl3(b, M, -0.18, 0.1, 0.9, 2);
  }
}
function zuStein3(b, M, mask, st) {
  const C = st >= 3 ? { s: '#6f7682', h: '#8d949f', d: '#4d535c', f: '#596069' } : { s: '#a39d90', h: '#c3bdb0', d: '#7f796d', f: '#8c867a' };
  const H = st >= 3 ? 0.9 : 0.74;
  const W = st >= 3 ? 0.34 : 0.28;
  for (const [bit, dx, dz] of ZU_RICHT) {
    if (!(mask & bit)) continue;
    const sx = dx ? 0.5 : W;
    const sz = dz ? 0.5 : W;
    const px = dx * 0.25;
    const pz = dz * 0.25;
    b.add(wbox(sx, H, sz, 0.02), C.s, { parent: M, p: [px, H / 2, pz], top: C.h, topK: 0.45, shade: 0.28 });
    b.add(wbox(dx ? 0.5 : W + 0.05, 0.12, dz ? 0.5 : W + 0.05, 0.02), C.d, { parent: M, p: [px, 0.06, pz] });
    b.add(wbox(dx ? 0.5 : W + 0.06, 0.06, dz ? 0.5 : W + 0.06, 0.015), C.h, { parent: M, p: [px, H + 0.03, pz] });
    // Fugen (dunkle Linien) auf den Seiten
    for (const y of [H * 0.38, H * 0.7]) {
      if (dx) for (const s of [-1, 1]) b.add(tinyBox(0.5, 0.012, 0.004), C.f, { parent: M, p: [px, y, s * (W / 2 + 0.003)], mat: 'detail' });
      else for (const s of [-1, 1]) b.add(tinyBox(0.004, 0.012, 0.5), C.f, { parent: M, p: [s * (W / 2 + 0.003), y, pz], mat: 'detail' });
    }
    for (const [f, y0, y1] of [[0.16, 0.12, H * 0.38], [0.36, H * 0.38, H * 0.7], [0.26, H * 0.7, H]]) {
      const yy = (y0 + y1) / 2;
      const hh = y1 - y0;
      if (dx) for (const s of [-1, 1]) b.add(tinyBox(0.012, hh, 0.004), C.f, { parent: M, p: [dx * f, yy, s * (W / 2 + 0.003)], mat: 'detail' });
      else for (const s of [-1, 1]) b.add(tinyBox(0.004, hh, 0.012), C.f, { parent: M, p: [s * (W / 2 + 0.003), yy, dz * f], mat: 'detail' });
    }
    // Festung: Zinnen
    if (st >= 3) b.add(wbox(dx ? 0.15 : W + 0.02, 0.16, dz ? 0.15 : W + 0.02, 0.015), C.s, { parent: M, p: [dx * 0.33, H + 0.14, dz * 0.33], top: C.h, topK: 0.5 });
  }
  // Pfeiler in der Mitte
  const P = W + 0.08;
  b.add(wbox(P, H + 0.14, P, 0.025), C.s, { parent: M, p: [0, (H + 0.14) / 2, 0], top: C.h, topK: 0.45, shade: 0.3 });
  b.add(wbox(P + 0.07, 0.08, P + 0.07, 0.02), C.h, { parent: M, p: [0, H + 0.18, 0] });
  b.add(wbox(P + 0.05, 0.12, P + 0.05, 0.02), C.d, { parent: M, p: [0, 0.06, 0] });
  if (st >= 3) {
    b.add(horn3(0.24, P * 0.62, 4), C.d, { parent: M, p: [0, H + 0.22, 0], r: [0, Math.PI / 4, 0] });
    b.add(wbox(P + 0.012, 0.07, P + 0.012, 0.01), '#3a3f47', { parent: M, p: [0, H * 0.55, 0], shine: 0.7 });
  }
}
function zuSchutt3(b, M, st, k) {
  const c = st === 1 ? ['#7b5a3a', '#6f5132', '#86643f'] : st >= 3 ? ['#6f7682', '#596069', '#8d949f'] : ['#a39d90', '#8c867a', '#c3bdb0'];
  if (st === 1) {
    b.add(cyl3(0.09, 0.1, 0.22, 7), c[0], { parent: M, p: [0, 0.11, 0] });
    b.add(cyl3(0.08, 0.08, 0.7, 7), c[1], { parent: M, p: [0.08, 0.09, 0.12], r: [0, 0.6, Math.PI / 2] });
    b.add(cyl3(0.08, 0.08, 0.55, 7), c[2], { parent: M, p: [-0.12, 0.08, -0.1], r: [0, -0.9, Math.PI / 2] });
    return;
  }
  const L = [[0, 0.07, 0, 0.3, 0.14, 0.22, 0.3], [0.2, 0.05, 0.14, 0.2, 0.1, 0.16, 1.1], [-0.2, 0.05, 0.12, 0.22, 0.1, 0.14, 2], [0.05, 0.16, -0.06, 0.18, 0.1, 0.14, 0.7], [-0.12, 0.04, -0.2, 0.14, 0.08, 0.12, 2.6]];
  L.forEach(([x, y, z, w, h, d, r], i) => b.add(wbox(w, h, d, 0.02), c[(i + k) % 3], { parent: M, p: [x, y, z], r: [0.1 * i, r, 0.15 * (i % 2 ? 1 : -1)], top: c[2], topK: 0.4 }));
}
function zuTor3(b, M, st, kap) {
  const holz = '#8a6240';
  const dunkel = '#5e4128';
  if (st === 1) {
    for (const sx of [-1, 1]) {
      const h = kap ? 0.3 : 1.18;
      b.add(cyl3(0.1, 0.11, h, 8), '#7b5a3a', { parent: M, p: [sx * 0.46, h / 2, 0], shade: 0.3 });
      if (!kap) b.add(horn3(0.16, 0.1, 8), '#a8875e', { parent: M, p: [sx * 0.46, h, 0] });
    }
    if (!kap) b.add(tinyBox(1.04, 0.1, 0.12), dunkel, { parent: M, p: [0, 1.02, 0] });
  } else {
    const C = st >= 3 ? { s: '#6f7682', h: '#8d949f' } : { s: '#a39d90', h: '#c3bdb0' };
    const H = st >= 3 ? 1.3 : 1.12;
    for (const sx of [-1, 1]) {
      const h = kap ? 0.35 : H;
      b.add(wbox(0.22, h, 0.36, 0.02), C.s, { parent: M, p: [sx * 0.47, h / 2, 0], top: C.h, topK: 0.45, shade: 0.3 });
      if (!kap) b.add(wbox(0.28, 0.07, 0.42, 0.015), C.h, { parent: M, p: [sx * 0.47, h + 0.035, 0] });
    }
    if (!kap) {
      b.add(wbox(1.16, 0.16, 0.36, 0.02), C.s, { parent: M, p: [0, H - 0.1, 0], top: C.h, topK: 0.5 });
      if (st >= 3) for (const x of [-0.42, 0, 0.42]) b.add(wbox(0.16, 0.14, 0.36, 0.015), C.s, { parent: M, p: [x, H + 0.05, 0], top: C.h, topK: 0.5 });
    }
  }
  if (kap) {
    // eingeschlagen: die Bretter liegen am Boden
    for (let k = 0; k < 4; k++) b.add(tinyBox(0.13, 0.05, 0.62 - k * 0.08), k % 2 ? holz : darker(holz, 0.1), { parent: M, p: [-0.24 + k * 0.16, 0.03 + k * 0.012, 0.18 + (k % 2) * 0.05], r: [0, 0.3 * (k - 1.5), 0] });
    return;
  }
  // Tür aus Brettern, Riegel und (ab Stein) Eisenbänder mit Nieten
  const iron = st >= 3;
  for (let k = 0; k < 6; k++) b.add(tinyBox(0.13, 0.84, 0.06), iron ? (k % 2 ? '#4a4f57' : '#545a63') : k % 2 ? holz : darker(holz, 0.08), { parent: M, p: [-0.36 + k * 0.145, 0.46, 0], shine: iron ? 0.6 : 0 });
  if (st === 1) {
    for (const y of [0.22, 0.7]) b.add(tinyBox(0.8, 0.07, 0.04), dunkel, { parent: M, p: [0, y, 0.05] });
    b.add(tinyBox(0.96, 0.06, 0.035), dunkel, { parent: M, p: [0, 0.46, 0.055], r: [0, 0, 0.55] });
  } else {
    for (const y of [0.24, 0.68]) {
      b.add(tinyBox(0.82, 0.05, 0.03), '#34343a', { parent: M, p: [0, y, 0.045], shine: 0.8 });
      for (let k = 0; k < 5; k++) b.add(sphere3(0.018, 5, 4), '#c9b27a', { parent: M, p: [-0.32 + k * 0.16, y, 0.065], shine: 1, mat: 'detail' });
    }
    b.add(torus3(0.05, 0.01, Math.PI * 2, 4, 12), '#c9b27a', { parent: M, p: [0.16, 0.46, 0.07], shine: 1, mat: 'detail' });
  }
}
if (typeof PROP3 !== 'undefined') {
  PROP3.zhmauer = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    if (R.kap) return zuSchutt3(b, MM, R.st, (pr.x / TILE) | 0);
    if (R.st === 1) zuHolz3(b, MM, R.mask);
    else zuStein3(b, MM, R.mask, R.st);
  };
  PROP3.zhtor = function (b, M, pr) {
    const R = zuRoof(pr && pr.roof);
    const MM = M || new THREE.Matrix4();
    zuTor3(b, R.quer ? MM : zuDreh(MM), R.st, R.kap);
  };
}

// --- Aussehen: 2D (Ursprung am Fuß: Kachelmitte bei (0, -8), Kachel x −16…16, y −24…8) -----------------------------
// Ohne eigene Schatten-Ovale: der Bildbäcker legt einen dunklen Umriss um alles Gemalte (halbdurchsichtige Schatten würden
// schwarz), den Bodenschatten malt drawWorldObject.
function zuKlotz2(ctx, x, y, w, d, H, C) {
  box(ctx, x, y + d - H, w, H, 0, C.face);
  box(ctx, x, y - H, w, d, 0, C.top);
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y - H + 0.5, w - 1, d + H - 1);
}
function zuStamm2(ctx, x, y, H, k) {
  const c = ['#7b5a3a', '#86643f', '#6f5132'][k % 3];
  box(ctx, x - 3, y - H, 6, H, 1.5, c);
  box(ctx, x - 3, y - H, 2, H, 1, lighter(c, 0.12));
  poly(ctx, [[x - 3, y - H], [x, y - H - 5], [x + 3, y - H]], '#a8875e');
  box(ctx, x - 3, y - H * 0.62, 6, 1.5, 0, '#4a3420');
}
function zuPalisade2(ctx, mask) {
  const L = [[0, -8, 21]];
  const arm = { 1: [[5.5, -8], [11, -8], [16, -8]], 4: [[-5.5, -8], [-11, -8], [-16, -8]], 8: [[0, -13.5], [0, -19], [0, -24]], 2: [[0, -2.5], [0, 3], [0, 8]] };
  for (const [bit, pts] of Object.entries(arm)) if (mask & +bit) for (const [x, y] of pts) L.push([x, y, 18 + ((x * 7 + y * 3) & 3)]);
  if (!mask) L.push([6, -5, 18], [-5, -4, 19]);
  L.sort((a, b) => a[1] - b[1]);
  L.forEach(([x, y, H], k) => zuStamm2(ctx, x, y, H, k));
  // Querbalken der Ost-West-Arme
  for (const [bit, x0, x1] of [[1, 0, 16], [4, -16, 0]]) if (mask & bit) for (const yy of [-14, -22]) box(ctx, Math.min(x0, x1), -8 + yy + 8 - 2, 16, 2.5, 0, '#5e4128');
}
function zuWand2(ctx, mask, st) {
  const C = st >= 3 ? { top: '#9aa1ac', face: '#646b75', line: 'rgba(40,44,50,0.55)', fug: 'rgba(40,44,50,0.45)' } : { top: '#cfc9bc', face: '#9d978a', line: 'rgba(70,66,58,0.5)', fug: 'rgba(80,74,64,0.45)' };
  const H = st >= 3 ? 22 : 18;
  const T = st >= 3 ? 12 : 10;
  const h = T / 2;
  const teile = [];
  if (mask & 8) teile.push([-h, -24, T, 16 - h]);
  if (mask & 4) teile.push([-16, -8 - h, 16 - h, T]);
  if (mask & 1) teile.push([h, -8 - h, 16 - h, T]);
  teile.push([-h - 1, -8 - h - 1, T + 2, T + 2, 4]);
  if (mask & 2) teile.push([-h, -8 + h, T, 16 - h]);
  for (const [x, y, w, d, extra] of teile) {
    const HH = H + (extra || 0);
    zuKlotz2(ctx, x, y, w, d, HH, C);
    // Fugen auf der Vorderseite
    const fy = y + d - HH;
    ctx.strokeStyle = C.fug;
    ctx.beginPath();
    ctx.moveTo(x + 1, fy + HH * 0.45);
    ctx.lineTo(x + w - 1, fy + HH * 0.45);
    for (let xx = x + 5 + (extra ? 2 : 0); xx < x + w - 2; xx += 8) {
      ctx.moveTo(xx, fy + 1);
      ctx.lineTo(xx, fy + HH * 0.45);
      ctx.moveTo(xx + 4, fy + HH * 0.45);
      ctx.lineTo(xx + 4, fy + HH - 1);
    }
    ctx.stroke();
    if (st >= 3 && !extra && w > 6 && d > 6) {
      const cx = x + w / 2;
      const cy = y + d / 2;
      box(ctx, cx - 3, cy - HH - 6, 6, 6, 0.5, C.top);
      box(ctx, cx - 3, cy - HH - 2, 6, 2, 0, C.face);
    }
  }
}
function zuSchutt2(ctx, st) {
  if (st === 1) {
    box(ctx, -12, -9, 18, 5, 2, '#7b5a3a');
    box(ctx, -3, -4, 15, 5, 2, '#6f5132');
    box(ctx, 2, -14, 6, 8, 2, '#86643f');
    return;
  }
  const c = st >= 3 ? ['#6f7682', '#596069', '#8d949f'] : ['#a39d90', '#8c867a', '#c3bdb0'];
  for (const [x, y, w, h, k] of [[-11, -8, 8, 6, 0], [-2, -11, 9, 7, 1], [6, -6, 7, 5, 2], [-5, -3, 8, 5, 1], [3, -2, 6, 4, 0]]) {
    box(ctx, x, y, w, h, 1.5, c[k]);
    box(ctx, x, y, w, 2, 1, c[2]);
  }
}
function zuTor2(ctx, R) {
  const st = R.st;
  const holz = '#8a6240';
  const C = st === 1 ? { top: '#a8875e', face: '#7b5a3a', line: 'rgba(60,40,24,0.6)' } : st >= 3 ? { top: '#9aa1ac', face: '#646b75', line: 'rgba(40,44,50,0.55)' } : { top: '#cfc9bc', face: '#9d978a', line: 'rgba(70,66,58,0.5)' };
  const H = st >= 3 ? 26 : 22;
  if (R.kap) {
    zuSchutt2(ctx, st);
    box(ctx, -10, -3, 20, 4, 1, darker(holz, 0.1));
    return;
  }
  if (R.quer) {
    zuKlotz2(ctx, -17, -13, 6, 10, H, C);
    // Tür: Bretter von vorn
    const y0 = -3 - (H - 4);
    box(ctx, -11, y0, 22, H - 4, 0, st >= 3 ? '#4f555e' : holz);
    ctx.strokeStyle = 'rgba(40,26,14,0.55)';
    ctx.beginPath();
    for (let x = -11 + 3.7; x < 11; x += 3.7) {
      ctx.moveTo(x, y0 + 1);
      ctx.lineTo(x, y0 + H - 5);
    }
    ctx.stroke();
    const band = st === 1 ? '#5e4128' : '#34343a';
    box(ctx, -11, y0 + 3, 22, 2.5, 0, band);
    box(ctx, -11, y0 + H - 10, 22, 2.5, 0, band);
    if (st >= 2) for (let k = 0; k < 5; k++) dot(ctx, -8 + k * 4, y0 + 4.2, 0.9, 0.9, '#d8c08a');
    dot(ctx, 5, y0 + (H - 4) / 2, 1.4, 1.4, '#d8c08a');
    zuKlotz2(ctx, 11, -13, 6, 10, H, C);
    // Sturz über der Tür (nur oben, die Tür bleibt sichtbar)
    if (st >= 2) {
      box(ctx, -17, -13 - (H + 4), 34, 10, 0, C.top);
      box(ctx, -17, -3 - (H + 4), 34, 6, 0, C.face);
      ctx.strokeStyle = C.line;
      ctx.lineWidth = 1;
      ctx.strokeRect(-16.5, -13 - (H + 4) + 0.5, 33, 15);
    }
  } else {
    zuKlotz2(ctx, -6, -24, 12, 6, H, C);
    // Tür von der Seite: ein schmales Brett mit Riegel
    box(ctx, -2, -18 - (H - 6), 4, 20, 1, st >= 3 ? '#4f555e' : holz);
    box(ctx, -2, -18 - (H - 6) + 20, 4, H - 6, 0, darker(st >= 3 ? '#4f555e' : holz, 0.15));
    zuKlotz2(ctx, -6, 2, 12, 6, H, C);
  }
}
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.zhmauer = (ctx, pr) => {
    const R = zuRoof(pr && pr.roof);
    if (R.kap) zuSchutt2(ctx, R.st);
    else if (R.st === 1) zuPalisade2(ctx, R.mask);
    else zuWand2(ctx, R.mask, R.st);
  };
  PROP_ART.zhtor = (ctx, pr) => zuTor2(ctx, zuRoof(pr && pr.roof));
  if (typeof PROP_BOUNDS !== 'undefined') {
    PROP_BOUNDS.zhmauer = { x: -20, y: -60, w: 40, h: 72 };
    PROP_BOUNDS.zhtor = { x: -22, y: -64, w: 44, h: 76 };
  }
}

// --- Bauen: Werkzeuge Mauer, Tor, Abreißen ---------------------------------------------------------------------------------
// Mauer: drücken und ziehen legt einen Mauerzug (waagerecht und senkrecht verbunden), losgelassen wird gebaut, so weit das
// Gold reicht. Tor: tippen macht aus Mauer ein Tor (oder setzt eines auf eine freie Kachel), auf einem Tor wieder Mauer.
// Abreißen: tippen oder darüberziehen, die Hälfte des Preises kommt zurück.
const ZUB = { zug: null };
const zuWerte = (st, t) => (t ? ZU.tor.preis : zuStufe(st).preis);
function zuZaehlen(m) {
  let tore = 0;
  for (const e of m) if (e[2]) tore++;
  return { mauer: m.length - tore, tore };
}
function zuBauHud(p) {
  if (ZHB.werkzeug === 'ziehen' && !ZHB.an) return null;
  const Z = zhState(p);
  const st = Z.ms || 1;
  const S = zuStufe(st);
  const N = ZU.stufen[st];
  const z = zuZaehlen(Z.mauer || []);
  const wz = ZHB.werkzeug;
  const ws = typeof zhWs === 'function' ? zhWs(p) : 1;
  const auf = N ? (ws >= N.ws ? `<button type="button" data-zu="aus"${p.gold >= N.auf ? '' : ' disabled'}>${zhEsc(N.name)} · ${zhGold(N.auf)} Gold</button>`
    : `<small class="zb-klein">${zhEsc(N.name)} ab Wohnstufe ${N.ws}</small>`) : '';
  const knopf = (id, t) => `<button type="button" data-zu="${id}" class="${wz === id ? 'zu-an' : ''}">${t}</button>`;
  const oben = `<div class="zh-b zu-wz">${knopf('ziehen', 'Verschieben')}${knopf('mauer', 'Mauer')}${knopf('tor', 'Tor')}${knopf('abriss', 'Abreißen')}</div>`;
  let zeile = '';
  const zug = ZUB.zug;
  if (wz === 'mauer') zeile = zug ? `${zug.ok.length} Stück · ${zhGold(zug.ok.length * S.preis)} Gold` : `${zhEsc(S.name)} · ${S.preis} Gold je Stück · ziehen zum Bauen`;
  else if (wz === 'tor') zeile = `Tor · ${zhGold(ZU.tor.preis)} Gold · auf eine Mauer tippen (Plünderer kommen nicht durch, du schon)`;
  else if (wz === 'abriss') zeile = 'Mauer oder Tor antippen · die Hälfte kommt zurück';
  const unten = wz === 'ziehen' ? '' : `<div class="zh-l zu-klein">Mauern ${z.mauer}/${ZU.max} · Tore ${z.tore}/${ZU.maxTore}</div>` + (auf ? `<div class="zh-b">${auf}</div>` : '');
  return {
    key: [wz, st, z.mauer, z.tore, zug ? zug.ok.length + ':' + zug.bad : '', N && p.gold >= N.auf ? 1 : 0, ws].join(','),
    oben, unten, zeile, ohneBeet: wz !== 'ziehen'
  };
}
function zuWerkzeug(wz) {
  if (!ZHB.an || ZHB.griff) return;
  ZHB.werkzeug = wz;
  ZUB.zug = null;
  zh.key = '';
  if (renderer && renderer.canvas) renderer.canvas.style.cursor = wz === 'ziehen' ? '' : 'crosshair';
  zbGitterMalen();
}
// Kacheln vom letzten Punkt zum neuen, waagerecht und senkrecht verbunden (Bresenham mit Ecken)
function zuLinie(a, b) {
  const out = [];
  let [x, y] = a;
  const [x1, y1] = b;
  const dx = Math.abs(x1 - x);
  const dy = Math.abs(y1 - y);
  const sx = x < x1 ? 1 : -1;
  const sy = y < y1 ? 1 : -1;
  let err = dx - dy;
  let guard = 0;
  while ((x !== x1 || y !== y1) && guard++ < 200) {
    const e2 = 2 * err;
    if (e2 > -dy && (dx >= dy || e2 >= dx)) { err -= dy; x += sx; } else { err += dx; y += sy; }
    out.push([x, y]);
  }
  return out;
}
function zuKachelAus(e) {
  const q = zbWelt(e);
  return q ? [Math.floor(q.fx), Math.floor(q.fy)] : null;
}
function zuZugPlus(ox, oy) {
  const zug = ZUB.zug;
  const k = ox + ',' + oy;
  if (zug.seen.has(k)) return;
  zug.seen.add(k);
  const B = zuBelegt(ZHB.s);
  if (B && B.has(k)) return;
  const Z = zhState(game.player);
  const S = zuStufe(Z.ms || 1);
  const frei = ZU.max - zuZaehlen(Z.mauer || []).mauer;
  if (zuKachelOk(ZHB.s, ox, oy) && zug.ok.length < frei && (zug.ok.length + 1) * S.preis <= game.player.gold) zug.ok.push([ox, oy]);
  else {
    zug.nein.push([ox, oy]);
    zug.bad++;
  }
}
function zuDown(e) {
  if (!ZHB.an || ZHB.griff || ZHB.werkzeug === 'ziehen' || !renderer || e.target !== renderer.canvas) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (zbEigenesTal() !== ZHB.s || (ZUL && ZUL.s === ZHB.s && ZUL.ph !== 'warte')) return;
  const t = zuKachelAus(e);
  if (!t) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  try { renderer.canvas.setPointerCapture(e.pointerId); } catch (err) { /* Finger schon weg */ }
  ZUB.zug = { id: e.pointerId, last: t, ok: [], nein: [], bad: 0, seen: new Set(), wz: ZHB.werkzeug };
  if (ZHB.werkzeug === 'mauer') zuZugPlus(t[0], t[1]);
  else ZUB.zug.ok.push(t);
  zh.key = '';
  zbGitterMalen();
}
function zuMove(e) {
  const zug = ZUB.zug;
  if (!zug || e.pointerId !== zug.id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const t = zuKachelAus(e);
  if (!t || (t[0] === zug.last[0] && t[1] === zug.last[1])) return;
  const neu = zuLinie(zug.last, t);
  zug.last = t;
  if (zug.wz === 'mauer') {
    for (const [x, y] of neu) zuZugPlus(x, y);
  } else if (zug.wz === 'abriss') {
    for (const [x, y] of neu) if (!zug.ok.some(([a, b]) => a === x && b === y)) zug.ok.push([x, y]);
  } else return;
  zh.key = '';
  zbGitterMalen();
}
function zuUp(e) {
  const zug = ZUB.zug;
  if (!zug || e.pointerId !== zug.id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  ZUB.zug = null;
  if (e.type === 'pointerup') {
    if (zug.wz === 'mauer') zuMauernBauen(zug.ok);
    else if (zug.wz === 'tor') zuTorSetzen(zug.ok[0]);
    else if (zug.wz === 'abriss') zuAbreissen(zug.ok);
  }
  zh.key = '';
  zbGitterMalen();
}
function zuNeuStellen() {
  const s = ZHB.s;
  if (typeof zuAnwenden === 'function') zuAnwenden(s);
  zh.showKey = '';
  zhShowUpdate();
  if (typeof saveGame === 'function') saveGame();
}
function zuFunken(ox, oy, farben, n = 10) {
  const R = zhRect(ZHB.s);
  if (typeof particles === 'function') particles((R.cx + ox + 0.5) * TILE, (R.cy + oy + 0.6) * TILE, { count: n, color: farben, angle: -Math.PI / 2, spread: 2.6, speed: [16, 46], life: [0.35, 0.8], size: [1.4, 2.8], drag: 1.8, jitter: 12 });
}
function zuMauernBauen(liste) {
  const p = game.player;
  const Z = zhState(p);
  const S = zuStufe(Z.ms || 1);
  const neu = [];
  for (const [x, y] of liste) {
    if (p.gold < S.preis || zuZaehlen(Z.mauer).mauer + neu.length >= ZU.max) break;
    if (!zuKachelOk(ZHB.s, x, y)) continue;
    p.gold -= S.preis;
    neu.push([x, y, 0]);
  }
  if (!neu.length) {
    zhMsg(p.gold < S.preis ? `Zu wenig Gold – ein Stück ${S.name} kostet ${S.preis} Gold.` : 'Hier kann keine Mauer stehen.');
    return;
  }
  Z.mauer = (Z.mauer || []).concat(neu);
  for (const [x, y] of neu) zuFunken(x, y, ['#c8b896', '#8e8270', '#fff2d0'], 6);
  if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
  zuNeuStellen();
}
function zuTorSetzen(t) {
  if (!t) return;
  const p = game.player;
  const Z = zhState(p);
  const [x, y] = t;
  const i = (Z.mauer || []).findIndex(([a, b]) => a === x && b === y);
  const z = zuZaehlen(Z.mauer || []);
  if (i >= 0 && Z.mauer[i][2]) {
    // Tor wieder zu Mauer (die Hälfte des Torpreises zurück)
    Z.mauer[i] = [x, y, 0];
    p.gold += Math.round(ZU.tor.preis * ZU.rueck);
    zhMsg('Das Tor ist wieder eine Mauer.');
  } else {
    if (z.tore >= ZU.maxTore) return zhMsg(`Höchstens ${ZU.maxTore} Tore je Tal.`);
    if (p.gold < ZU.tor.preis) return zhMsg(`Zu wenig Gold – ein Tor kostet ${zhGold(ZU.tor.preis)} Gold.`);
    if (i < 0 && !zuKachelOk(ZHB.s, x, y)) return zhMsg('Hier kann kein Tor stehen.');
    p.gold -= ZU.tor.preis;
    if (i >= 0) Z.mauer[i] = [x, y, 1];
    else Z.mauer.push([x, y, 1]);
    zhMsg('Tor gebaut · du und deine Gäste gehen hindurch, Plünderer nicht.');
  }
  zuFunken(x, y, ['#a07850', '#d8c8a0', '#fff2d0'], 12);
  if (typeof anTon === 'function') anTon('block', { vol: 0.3 }, 'item');
  zuNeuStellen();
}
function zuAbreissen(liste) {
  const p = game.player;
  const Z = zhState(p);
  const weg = new Set(liste.map(([x, y]) => x + ',' + y));
  let geld = 0;
  let n = 0;
  Z.mauer = (Z.mauer || []).filter(([x, y, t]) => {
    if (!weg.has(x + ',' + y)) return true;
    geld += Math.round(zuWerte(Z.ms || 1, t) * ZU.rueck);
    n++;
    zuFunken(x, y, ['#8e8270', '#6a5a48', '#c8b896'], 8);
    return false;
  });
  if (!n) return;
  p.gold += geld;
  if (typeof addText === 'function') addText(p.x + 12, p.y - 44, '+' + zhGold(geld) + ' Gold', 'gold');
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.25 }, 'item');
  zuNeuStellen();
}
function zuAusbauen() {
  const p = game.player;
  const Z = zhState(p);
  const N = ZU.stufen[Z.ms || 1];
  if (!N) return;
  const ws = typeof zhWs === 'function' ? zhWs(p) : 1;
  if (ws < N.ws) return zhMsg(`${N.name} gibt es ab Wohnstufe ${N.ws}.`);
  if (p.gold < N.auf) return zhMsg(`Zu wenig Gold – ${N.name} kostet ${zhGold(N.auf)} Gold.`);
  p.gold -= N.auf;
  Z.ms = (Z.ms || 1) + 1;
  for (const [x, y] of Z.mauer || []) zuFunken(x, y, ['#d8d2c4', '#9aa1ac', '#fff2d0'], 4);
  if (typeof ui !== 'undefined' && ui.banner) ui.banner('Mauern ausgebaut', `${N.name} · ${N.hp} Treffer je Stück`);
  if (typeof anTon === 'function') anTon('stufe', { vol: 0.35 }, 'item');
  zh.key = '';
  zuNeuStellen();
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => { try { zuDown(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  window.addEventListener('pointermove', (e) => { try { zuMove(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  window.addEventListener('pointerup', (e) => { try { zuUp(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  window.addEventListener('pointercancel', (e) => { try { zuUp(e); } catch (err) { console.warn('Mauern:', err); } }, true);
  // Knöpfe der Anzeige (data-zu): Werkzeuge und Ausbau
  window.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('#zhHud [data-zu]') : null;
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.zu === 'aus') zuAusbauen();
    else zuWerkzeug(b.dataset.zu);
  }, true);
}
// Raster: Mauern (blaugrau), Tore (orange), der Zug (grün/rot) und beim Abreißen die gewählten Stücke (rot)
function zuGitterMalen(g, R, K) {
  const s = ZHB.s;
  const Z = zhState(game.player);
  const zug = ZUB.zug;
  const wz = ZHB.werkzeug;
  if (wz === 'mauer' || wz === 'tor') {
    // Wege: dort dürfen Mauern auch stehen (das Raster der Stücke lässt sie frei)
    for (let y = 0; y < R.h; y++) {
      for (let x = 0; x < R.w; x++) {
        const ox = R.x + x - R.cx;
        const oy = R.y + y - R.cy;
        if (zhKachelFrei(s, ox, oy, null) || !zuKachelOk(s, ox, oy)) continue;
        const B = zuBelegt(s);
        if (B && B.has(ox + ',' + oy)) continue;
        g.fillStyle = 'rgba(255,255,255,0.08)';
        g.fillRect(x * K + 1, y * K + 1, K - 2, K - 2);
        g.strokeStyle = 'rgba(255,255,255,0.26)';
        g.lineWidth = 1;
        g.strokeRect(x * K + 1.5, y * K + 1.5, K - 3, K - 3);
      }
    }
  }
  const abr = zug && zug.wz === 'abriss' ? new Set(zug.ok.map(([a, b]) => a + ',' + b)) : null;
  for (const [ox, oy, t] of Z.mauer || []) {
    const x = (ox + R.cx - R.x) * K;
    const y = (oy + R.cy - R.y) * K;
    const rot = abr && abr.has(ox + ',' + oy);
    g.fillStyle = rot ? 'rgba(240,70,60,0.6)' : t ? 'rgba(255,160,60,0.55)' : 'rgba(150,170,200,0.5)';
    g.fillRect(x + 1, y + 1, K - 2, K - 2);
    g.strokeStyle = rot ? 'rgba(255,190,180,1)' : t ? 'rgba(255,214,150,0.95)' : 'rgba(210,222,240,0.9)';
    g.lineWidth = 1.5;
    g.strokeRect(x + 1.5, y + 1.5, K - 3, K - 3);
  }
  if (zug && zug.wz === 'mauer') {
    for (const [list, ok] of [[zug.ok, true], [zug.nein, false]]) {
      for (const [ox, oy] of list) {
        const x = (ox + R.cx - R.x) * K;
        const y = (oy + R.cy - R.y) * K;
        g.fillStyle = ok ? 'rgba(70,225,110,0.6)' : 'rgba(240,70,60,0.5)';
        g.fillRect(x, y, K, K);
        g.strokeStyle = ok ? 'rgba(190,255,205,1)' : 'rgba(255,185,175,1)';
        g.lineWidth = 2;
        g.strokeRect(x + 1, y + 1, K - 2, K - 2);
      }
    }
  }
}

// --- Überfall: eigener Stand (ZUL) -----------------------------------------------------------------------------------------
// ph: 'warn' (Glocke, Countdown), 'warte' (Mitspieler: Anfrage beim Host), 'lauf'
let ZUL = null;
// Überfälle, die dieses Gerät führt (allein bzw. als Host: s → R)
const ZUH = new Map();
let zuNextId = 1;
const zuJetzt = () => game.time;
const zuRand = (a) => a[Math.floor(Math.random() * a.length)];
const zuIstMein = (p, s) => !!p && zhSlotOf(p.name) === s && zhSlotAt(p.x, p.y) === s && !(typeof zhBesuchHier === 'function' && zhBesuchHier(p, s));
// bepflanzte Beete (Kacheln ab der Mitte des Tals) – dorthin ziehen die Plünderer
function zuBeeteListe(s, Z) {
  const R = zhRect(s);
  const out = [];
  if (!ZH.beete || !Array.isArray(Z.beet)) return out;
  for (let i = 0; i < Z.beet.length; i++) {
    if (!Z.beet[i] || !zhBeetDa(i, Z.plus)) continue;
    const B = zhBeetAt(s, i);
    out.push([i, B.tx - R.cx, B.ty - R.cy]);
  }
  return out;
}
function zuBanner(t, sub) {
  if (typeof ui !== 'undefined' && ui.banner) ui.banner(t, sub);
}
function zuChat(t) {
  if (typeof ui !== 'undefined' && ui.chat) ui.chat('', t, 'g', 'level');
}
const zuRichtungName = { S: 'Süden', W: 'Westen', E: 'Osten', N: 'Norden' };
function zuStarten(p, Z, s) {
  const d = { s, n: Z.welle || 1, l: p.level, m: Z.mauer || [], ms: Z.ms || 1, b: zuBeeteListe(s, Z), g: zh.gaeste ? [...zh.gaeste.keys()].slice(0, 8) : [] };
  if (net.mode === 'client') {
    ZUL.ph = 'warte';
    ZUL.at = Date.now();
    netSocial('host', Object.assign({ k: 'zur' }, d));
    return;
  }
  ZUL.lokal = true;
  // zuHostStart meldet den Beginn gleich selbst ('zus' mit start)
  if (!zuHostStart(d, '', p)) {
    ZUL = null;
    Z.uebWarte = Date.now() + 60e3;
  }
}
function zuLaufBeginnt(n, gesamt, dirs) {
  if (!ZUL) return;
  ZUL.ph = 'lauf';
  ZUL.n = n;
  ZUL.rest = gesamt;
  ZUL.gesamt = gesamt;
  ZUL.endAt = Date.now() + ZU.dauer * 1000;
  ZUL.seen = Date.now();
  const von = (dirs || ['S']).map((k) => zuRichtungName[k] || k).join(', ');
  zuBanner('Überfall!', `Welle ${n} · ${gesamt} Plünderer aus ${von}`);
  zh.key = '';
}
// Ende beim Besitzer (allein, als Host oder vom Host gemeldet)
function zuEnde(win, why, n) {
  const L = ZUL;
  ZUL = null;
  const p = game.player;
  if (!L || !p) return;
  const Z = zhState(p);
  Z.ueb = Date.now();
  Z.uebMeld = 0;
  if (win) {
    const w = n || L.n || Z.welle || 1;
    const lv = Math.max(1, Math.min(p.level + 3, p.level - 2 + Math.floor(w / 3)));
    const st = monsterStats(lv);
    const gold = Math.round(((st.gold[0] + st.gold[1]) / 2) * (3 + w) + 3 * lv);
    const xp = Math.max(1, Math.round(st.xp * (3 + w) * (typeof MOB_XP_MUL !== 'undefined' ? MOB_XP_MUL : 1)));
    p.gold += gold;
    if (typeof ui !== 'undefined' && ui.loot && typeof lootIconUrl === 'function') ui.loot('Gold', gold, lootIconUrl('gold'), '#ffd96a');
    if (typeof gainXp === 'function') gainXp(xp);
    Z.welle = Math.max(Z.welle || 1, w + 1);
    Z.siege = (Z.siege || 0) + 1;
    zuBanner('Überfall abgewehrt!', `Welle ${w} · +${zhGold(gold)} Gold · +${zhGold(xp)} Erfahrung`);
    zuChat(`Überfall abgewehrt – Welle ${w}. Die nächste Welle wird stärker. +${zhGold(gold)} Gold, +${zhGold(xp)} Erfahrung.`);
    if (typeof anTon === 'function') anTon('stufe', { vol: 0.4 }, 'item');
  } else {
    const grund = why === 'tot' ? 'Du bist gefallen' : why === 'weg' ? 'Du hast das Tal verlassen' : why === 'zeit' ? 'Die Zeit ist um' : 'Die Plünderer ziehen ab';
    zuBanner('Überfall verloren', `${grund} · Welle ${L.n || Z.welle} kommt wieder`);
    zuChat(`Überfall verloren (${grund}). Die Mauern stehen wieder, Welle ${L.n || Z.welle} kommt beim nächsten Mal noch einmal.`);
  }
  zh.key = '';
  zuAnwenden(L.s);
  if (typeof saveGame === 'function') saveGame();
}
// eine Mauer ist gefallen (beim Besitzer: Schutt statt Mauer, frei zum Durchgehen)
function zuKaputt(s, k) {
  if (!ZUL || ZUL.s !== s || ZUL.kaputt.has(k)) return;
  ZUL.kaputt.add(k);
  zuAnwenden(s);
  const [x, y] = k.split(',').map(Number);
  const R = zhRect(s);
  if (typeof particles === 'function') particles((R.cx + x + 0.5) * TILE, (R.cy + y + 0.5) * TILE, { count: 22, color: ['#8e8270', '#6a5a48', '#c8b896', '#a07850'], angle: -Math.PI / 2, spread: 3, speed: [30, 90], life: [0.5, 1.1], size: [2, 4.5], drag: 2, jitter: 14 });
  if (typeof anTon === 'function') anTon('schwung_mittel', { vol: 0.35 }, 'item');
  const now = Date.now();
  if (now - (ZUL.wandMeld || 0) > 4000) {
    ZUL.wandMeld = now;
    zhMsg('Eine Mauer ist gefallen!');
  }
}
// ein Beet wurde zertrampelt (die Pflanzen sind hin)
function zuZertrampelt(s, i) {
  const p = game.player;
  if (!ZUL || ZUL.s !== s || !p) return;
  const Z = zhState(p);
  const b = Array.isArray(Z.beet) ? Z.beet[i] : null;
  if (!b) return;
  const c = ZH.saatBy[b.c];
  Z.beet[i] = null;
  zh.showKey = '';
  const B = zhBeetAt(s, i);
  if (typeof particles === 'function') particles(B.x, B.y, { count: 18, color: ['#5a8a3a', '#7a5a3a', '#3f6a2a', '#a8916a'], angle: -Math.PI / 2, spread: 3, speed: [20, 60], life: [0.4, 0.9], size: [1.6, 3.2], drag: 2, jitter: 26 });
  zuChat(`Plünderer haben Beet ${i + 1} zertrampelt${c ? ` (${c.name})` : ''}.`);
  if (typeof saveGame === 'function') saveGame();
}
// Beschädigte Mauern (Stand vom Host): splittern sichtbar, wenn sie Treffer einstecken
function zuWandStand(s, h) {
  if (!ZUL || ZUL.s !== s || !h || typeof h !== 'object') return;
  const R = zhRect(s);
  const Z = zhState(game.player);
  for (const k of Object.keys(h).slice(0, 200)) {
    const v = +h[k];
    if (!Number.isFinite(v)) continue;
    const alt = ZUL.hp.has(k) ? ZUL.hp.get(k) : 100;
    ZUL.hp.set(k, v);
    if (v < alt && typeof particles === 'function') {
      const [x, y] = k.split(',').map(Number);
      const holz = (Z.ms || 1) === 1;
      particles((R.cx + x + 0.5) * TILE, (R.cy + y + 0.4) * TILE, { count: 7, color: holz ? ['#a07850', '#7b5a3a', '#d8c8a0'] : ['#a39d90', '#c3bdb0', '#7f796d'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 10 });
    }
  }
}

// --- Überfall: Führung (allein bzw. als Host) ------------------------------------------------------------------------------
function zuSpotFrei(s, ox, oy) {
  const R = zhRect(s);
  const x = (R.cx + ox + 0.5) * TILE;
  const y = (R.cy + oy + 0.5) * TILE;
  return zhInPlot(s, R.cx + ox, R.cy + oy) && canStand(x, y, 12, true) ? { x, y } : null;
}
// Anlaufpunkte: Süden (das Tor des Tals), Westen, Osten, Norden – je von der Kante nach innen die erste freie Stelle
function zuSpawnPunkte(s) {
  const out = {};
  const suche = (k, x0, y0, dx, dy) => {
    for (let d = 0; d < 14; d++) {
      for (const q of [0, 1, -1, 2, -2, 3, -3]) {
        const ox = x0 + dx * d + (dy ? q : 0);
        const oy = y0 + dy * d + (dx ? q : 0);
        const P = zuSpotFrei(s, ox, oy);
        if (P) { out[k] = P; return; }
      }
    }
  };
  suche('S', 0, ZH.hh + 1, 0, -1);
  const vy = Math.round((Math.random() - 0.5) * 10);
  suche('W', -ZH.hw, vy, 1, 0);
  suche('E', ZH.hw, vy + Math.round((Math.random() - 0.5) * 8), -1, 0);
  suche('N', Math.round((Math.random() - 0.5) * 16), -ZH.hh, 0, 1);
  return out;
}
function zuBeetZiele(s, liste) {
  const R = zhRect(s);
  const out = [];
  for (const e of Array.isArray(liste) ? liste.slice(0, 24) : []) {
    if (!Array.isArray(e)) continue;
    const [i, ox, oy] = e;
    if (![i, ox, oy].every(Number.isInteger) || Math.abs(ox) > ZH.hw || Math.abs(oy) > ZH.hh) continue;
    const breit = ZH.beete ? ZH.beete.breit : 3;
    const x = (R.cx + ox + breit / 2) * TILE;
    const y = (R.cy + oy + 0.5) * TILE;
    // Platz zum Hinlaufen: vor, hinter oder neben dem Beet
    let fx = x;
    let fy = y + TILE * 1.05;
    for (const [ax, ay] of [[0, 1.05], [0, -1.05], [-(breit / 2 + 0.7), 0], [breit / 2 + 0.7, 0]]) {
      if (canStand(x + ax * TILE, y + ay * TILE, 10, true)) { fx = x + ax * TILE; fy = y + ay * TILE; break; }
    }
    out.push({ i, x, y, fx, fy, t: 0, weg: false });
  }
  return out;
}
const zuTuer = (s) => {
  const R = zhRect(s);
  return { x: (R.cx + ZH.haus.dx + ZH.haus.door + 0.5) * TILE, y: (R.cy + ZH.haus.dy + ZH.haus.h + 1.2) * TILE };
};
function zuZielSetzen(R, m) {
  const offen = R.beds.filter((b) => !b.weg);
  let Zl = null;
  if (offen.length) {
    offen.sort((a, b) => hyp(a.fx - m.x, a.fy - m.y) - hyp(b.fx - m.x, b.fy - m.y));
    Zl = offen[Math.random() < 0.65 || offen.length < 2 ? 0 : 1];
  }
  const T = Zl ? { x: Zl.fx, y: Zl.fy } : zuTuer(R.s);
  m.homeX = T.x + (Math.random() - 0.5) * TILE;
  m.homeY = T.y + (Math.random() - 0.5) * TILE * 0.6;
  m.zuZiel = Zl;
  if (m.state !== 'chase') m.state = 'return';
  m.nav = null;
}
function zuWelleBauen(R) {
  const n = R.n;
  const N = Math.min(22, 3 + 2 * n);
  const nd = n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
  const alle = ['S', 'W', 'E', 'N'].filter((k) => R.spawns[k]);
  if (!alle.length) return false;
  const dirs = [alle[0], ...alle.slice(1).sort(() => Math.random() - 0.5)].slice(0, Math.max(1, Math.min(nd, alle.length)));
  R.dirs = dirs;
  const pool = ZU_ARTEN.filter((a) => n >= a.ab).flatMap((a) => a.ids).map(zuArt).filter(Boolean);
  const elitePool = ZU_ELITE.map(zuArt).filter(Boolean);
  if (!pool.length) return false;
  const elite = n >= 3 ? Math.min(6, Math.floor((n - 1) / 2)) : 0;
  const erst = Math.ceil(N * 0.6);
  const eliteAn = new Set();
  for (let j = 0; j < elite; j++) eliteAn.add(Math.min(N - 1, Math.round(((j + 0.5) * N) / elite)));
  for (let k = 0; k < N; k++) {
    const zweit = k >= erst;
    const role = eliteAn.has(k) && elitePool.length ? 'elite' : 'mob';
    R.queue.push({ at: R.t0 + 1 + (zweit ? ZU.zweite + (k - erst) * 0.45 : k * 0.45), type: role === 'elite' ? zuRand(elitePool) : zuRand(pool), role, dir: dirs[k % dirs.length] });
  }
  if (n % 5 === 0) {
    const lt = ZU_ANFUEHRER.map(zuArt).filter(Boolean);
    if (lt.length) R.queue.push({ at: R.t0 + ZU.zweite + 3, type: lt[Math.min(lt.length - 1, Math.floor(n / 5) - 1) % lt.length], role: 'leader', dir: dirs[0] });
  }
  R.queue.sort((a, b) => a.at - b.at);
  R.gesamt = R.queue.length;
  return true;
}
function zuSpawn(R, q) {
  const t = MONSTER_TYPES[q.type];
  const P = R.spawns[q.dir] || R.spawns.S;
  if (!t || !P) return null;
  let x = P.x;
  let y = P.y;
  for (let k = 0; k < 12; k++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * (q.role === 'leader' ? 0.5 : 1.6) * TILE;
    if (canStand(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r, 12, true)) {
      x = P.x + Math.cos(a) * r;
      y = P.y + Math.sin(a) * r;
      break;
    }
  }
  const m = createMonster(q.type, x, y, { level: R.L, respawn: false, zone: ZH_ZONE });
  const st = monsterStats(R.L, t.hpMul, t.atkMul);
  const hm = Math.min(2.2, 0.7 + 0.06 * R.n);
  const am = Math.min(1.5, 0.65 + 0.035 * R.n);
  const k = q.role === 'leader' ? [9, 1.5] : q.role === 'elite' ? [2.4, 1.3] : [1, 1];
  m.maxHp = m.hp = Math.max(1, Math.round(st.maxHp * hm * k[0]));
  m.atk = Math.max(1, Math.round(st.atk * am * k[1]));
  m.def = st.def;
  if (q.role === 'elite') m.name = t.name + ' (Elite)';
  if (q.role === 'leader') {
    m.name = t.name + ' (Anführer)';
    m.level = R.L + 1;
  }
  m.zuR = R.id;
  m.zuRole = q.role;
  m.stun = 0.4;
  m.flank = (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.6);
  zuZielSetzen(R, m);
  game.monsters.push(m);
  R.mons.add(m);
  if (typeof particles === 'function') particles(x, y - 10, { count: 12, color: ['#d8cfc0', '#b8ad9a', '#8a7e6e'], angle: -Math.PI / 2, spread: 3, speed: [20, 70], life: [0.5, 1.0], size: [2.4, 5], drag: 2.5, jitter: 16 });
  return m;
}
// Mauern im Tal des Mitspielers beim Host aufstellen (allein und als Host im eigenen Tal stehen sie schon, zuAnwenden)
function zuHostMauern(R, an) {
  if (R.lokal) return;
  const w = game.world;
  const RR = zhRect(R.s);
  if (an) {
    R.blk = [];
    const tore = new Set();
    for (const W of R.walls.values()) {
      if (W.hp <= 0) continue;
      const i = (RR.cy + W.y) * MAP_W + RR.cx + W.x;
      if (w.obj[i] !== OBJ.NONE) continue;
      w.obj[i] = OBJ.PILLAR;
      R.blk.push(i);
      if (W.t) tore.add(i);
    }
    if (tore.size) ZU_TORE.set('d' + R.s, tore);
  } else {
    for (const i of R.blk || []) if (w.obj[i] === OBJ.PILLAR) w.obj[i] = OBJ.NONE;
    R.blk = [];
    ZU_TORE.delete('d' + R.s);
  }
}
function zuHostStart(d, pid, o) {
  const s = d && d.s;
  if (!Number.isInteger(s) || s < 0 || s >= ZH.slots || ZUH.has(s)) return null;
  const n = Number.isInteger(d.n) ? Math.max(1, Math.min(999, d.n)) : 1;
  const lvl = Math.max(1, Math.min(200, (o && o.level) || d.l || 1));
  const ms = Number.isInteger(d.ms) ? Math.max(1, Math.min(ZU.stufen.length, d.ms)) : 1;
  const S = zuStufe(ms);
  const walls = new Map();
  for (const [x, y, t] of zuMauerPruefen(d.m)) {
    const max = Math.round(S.hp * (t ? ZU.tor.hp : 1));
    walls.set(x + ',' + y, { x, y, t, hp: max, max });
  }
  const R = {
    id: zuNextId++, s, pid, lokal: !pid, n, L: Math.max(1, Math.min(lvl + 3, lvl - 2 + Math.floor(n / 3))), ms, walls,
    beds: zuBeetZiele(s, d.b), mons: new Set(), queue: [], t0: zuJetzt(), end: zuJetzt() + ZU.dauer, spawns: zuSpawnPunkte(s),
    gesamt: 0, tot: 0, tickAt: 0, seekAt: 0, tellAt: 0, wegAt: 0, hp: new Set(), ende: 0, tonAt: 0
  };
  if (!zuWelleBauen(R)) return null;
  zuHostMauern(R, true);
  ZUH.set(s, R);
  zuHostSagen(R, { k: 'zus', s, n, g: R.gesamt, r: R.gesamt, t: ZU.dauer, dirs: R.dirs, start: 1 });
  return R;
}
// Meldung an den Besitzer (allein bzw. Host im eigenen Tal: direkt)
function zuHostSagen(R, d) {
  if (R.lokal) zuOnMsg(d, true);
  else if (net.mode === 'host') netSocial(R.pid, d);
}
// Bresche: unter den heilen Stücken bis 2,2 Kacheln um den Plünderer das, welches dem Ziel am nächsten liegt; steht keines
// so nah, das mit dem kürzesten Weg Plünderer → Stück → Ziel
function zuBresche(R, m, gx, gy) {
  const RR = zhRect(R.s);
  let nah = null;
  let nd = 1e9;
  let weit = null;
  let wd = 1e9;
  for (const W of R.walls.values()) {
    if (W.hp <= 0) continue;
    const wx = (RR.cx + W.x + 0.5) * TILE;
    const wy = (RR.cy + W.y + 0.5) * TILE;
    const d1 = hyp(wx - m.x, wy - m.y);
    const d2 = hyp(gx - wx, gy - wy);
    if (d1 <= 2.2 * TILE && d2 < nd) { nd = d2; nah = W; }
    if (d1 + d2 < wd) { wd = d1 + d2; weit = W; }
  }
  return nah || weit;
}
// Platz vor dem Stück auf der Seite des Plünderers
function zuVorWand(W, wx, wy, m) {
  const l = hyp(m.x - wx, m.y - wy) || 1;
  const ux = (m.x - wx) / l;
  const uy = (m.y - wy) / l;
  const kand = [[ux, uy], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ x: wx + a * TILE * 0.95, y: wy + b * TILE * 0.95 }));
  kand.sort((a, b) => hyp(a.x - m.x, a.y - m.y) - hyp(b.x - m.x, b.y - m.y));
  return kand.find((k) => canStand(k.x, k.y, 10, true)) || kand[0];
}
function zuWandBricht(R, W) {
  const k = W.x + ',' + W.y;
  W.hp = 0;
  if (!R.lokal) {
    const RR = zhRect(R.s);
    const i = (RR.cy + W.y) * MAP_W + RR.cx + W.x;
    const w = game.world;
    if (w.obj[i] === OBJ.PILLAR && R.blk && R.blk.includes(i)) w.obj[i] = OBJ.NONE;
    const tore = ZU_TORE.get('d' + R.s);
    if (tore) tore.delete(i);
  }
  for (const m of R.mons) {
    m.nav = null;
    if (m.zuBreach === W) {
      m.zuBreach = null;
      zuZielSetzen(R, m);
    }
    m.zuBestT = zuJetzt();
    m.zuBestD = undefined;
  }
  zuHostSagen(R, { k: 'zuw', s: R.s, w: k });
}
function zuHostEnde(R, win, why) {
  if (R.ende) return;
  R.ende = zuJetzt();
  zuHostMauern(R, false);
  // übrige Plünderer ziehen ab (Rauch), auch bei den Mitspielern
  const gone = [];
  game.monsters = game.monsters.filter((m) => {
    if (m.zuR !== R.id) return true;
    if (!m.dead && typeof particles === 'function') particles(m.x, m.y - 10, { count: 8, color: ['#d8cfc0', '#b8ad9a'], speed: [30, 90], life: [0.4, 0.8], size: [2, 4], drag: 3 });
    gone.push(m.id);
    return false;
  });
  if (game.target && game.target.zuR === R.id) game.target = null;
  if (gone.length && net.mode === 'host') netBroadcast({ t: 'gone', ids: gone });
  R.mons.clear();
  ZUH.delete(R.s);
  zuHostSagen(R, { k: 'zue', s: R.s, n: R.n, win: win ? 1 : 0, why: why || '' });
}
function zuHostTick() {
  if (net.mode === 'client' || !ZUH.size) return;
  const now = zuJetzt();
  for (const R of [...ZUH.values()]) {
    if (now < R.tickAt) continue;
    const dt = Math.min(0.5, now - (R.tickAt ? R.tickAt - 0.25 : now));
    R.tickAt = now + 0.25;
    // Besitzer: da, lebendig, im Tal?
    const o = R.lokal ? game.player : net.players.get(R.pid);
    if (!o || o.gone) { zuHostEnde(R, false, 'weg'); continue; }
    if (o.dead) { zuHostEnde(R, false, 'tot'); continue; }
    if (zhSlotAt(o.x, o.y) !== R.s) {
      if (!R.wegAt) R.wegAt = now;
      else if (now - R.wegAt > ZU.weg) { zuHostEnde(R, false, 'weg'); continue; }
    } else R.wegAt = 0;
    if (now > R.end) { zuHostEnde(R, false, 'zeit'); continue; }
    // neue Plünderer (höchstens 14 zugleich)
    let alive = 0;
    for (const m of R.mons) {
      if (m.dead || !game.monsters.includes(m)) {
        R.mons.delete(m);
        R.tot++;
        R.dirty = true;
      } else alive++;
    }
    while (R.queue.length && R.queue[0].at <= now && alive < 14) {
      const q = R.queue.shift();
      if (zuSpawn(R, q)) alive++;
      else { R.gesamt--; R.dirty = true; }
    }
    if (!R.queue.length && !alive) { zuHostEnde(R, true); continue; }
    // Ziele: Spieler im Tal in der Nähe jagen; sind alle Beete zertrampelt, das ganze Tal
    if (now >= R.seekAt) {
      R.seekAt = now + 0.5;
      const hunt = huntablePlayers().filter((h) => h && !h.dead && !h.gone && !playerHidden(h) && zhSlotAt(h.x, h.y) === R.s);
      const weit = R.beds.every((b) => b.weg) ? 40 : ZU.seek;
      for (const m of R.mons) {
        if (m.zuBreach || (m.state === 'chase' && m.target && !m.target.dead && !m.target.gone)) continue;
        let best = null;
        let bd = weit * TILE;
        for (const h of hunt) {
          const d = hyp(h.x - m.x, h.y - m.y);
          if (d < bd) { bd = d; best = h; }
        }
        if (best) {
          m.state = 'chase';
          m.target = best;
          m.windup = 0;
        } else if (m.state === 'idle' && hyp(m.x - m.homeX, m.y - m.homeY) > 1.5 * TILE) m.state = 'return';
      }
    }
    // Mauern im Weg: wer seinem Ziel 2,5 s lang nicht näher kommt, sucht sich eine Bresche (das Stück nahe bei sich, das
    // am nächsten zum Ziel liegt), stellt sich davor und schlägt es ein. Danach geht es weiter zu den Beeten.
    const RR = zhRect(R.s);
    for (const m of R.mons) {
      if (m.dead || m.stun > 0 || m.windup > 0 || m.rush) continue;
      if (m.zuBreach && m.zuBreach.hp <= 0) {
        m.zuBreach = null;
        zuZielSetzen(R, m);
        m.zuBestT = now;
        m.zuBestD = 1e9;
      }
      const chase = m.state === 'chase' && m.target && !m.target.dead;
      const T = m.zuZiel ? { x: m.zuZiel.fx, y: m.zuZiel.fy } : zuTuer(R.s);
      const gx = chase ? m.target.x : T.x;
      const gy = chase ? m.target.y : T.y;
      const dg = hyp(gx - m.x, gy - m.y);
      if (m.zuBestD === undefined || dg < m.zuBestD - 0.75 * TILE) {
        m.zuBestD = dg;
        m.zuBestT = now;
      }
      if (chase && m.type.ranged && dg <= m.type.range + 24 && (typeof navSees !== 'function' || navSees(m, gx, gy))) { m.zuBestT = now; continue; }
      if (!m.zuBreach) {
        if (dg < 1.6 * TILE || now - m.zuBestT < 2.5) continue;
        const W = zuBresche(R, m, gx, gy);
        if (!W) { m.zuBestT = now; continue; }
        m.zuBreach = W;
        const wx = (RR.cx + W.x + 0.5) * TILE;
        const wy = (RR.cy + W.y + 0.5) * TILE;
        const F = zuVorWand(W, wx, wy, m);
        m.homeX = F.x;
        m.homeY = F.y;
        m.state = 'return';
        m.target = null;
        m.nav = null;
        m.zuBreachT = now;
      }
      const W = m.zuBreach;
      const wx = (RR.cx + W.x + 0.5) * TILE;
      const wy = (RR.cy + W.y + 0.5) * TILE;
      // an der Bresche bleiben (nicht herumschlendern)
      m.wanderAt = game.time + 5;
      m.wx = m.x;
      m.wy = m.y;
      if (hyp(wx - m.x, wy - m.y) > 1.4 * TILE) {
        if (m.state === 'idle') m.state = 'return';
        // kommt nicht hin: eine andere Stelle suchen
        if (now - m.zuBreachT > 6) {
          m.zuBreach = null;
          m.zuBestT = now - 2;
          zuZielSetzen(R, m);
        }
        continue;
      }
      if (now < (m.zuHitAt || 0)) continue;
      m.zuHitAt = now + Math.max(0.9, m.type.cooldown || 1.2);
      m.facing = wx >= m.x ? 1 : -1;
      m.attackAnim = 0.25;
      if (typeof monsterStrikeFx === 'function') monsterStrikeFx(m, null);
      W.hp -= m.zuRole === 'leader' ? ZU.hit.leader : m.zuRole === 'elite' ? ZU.hit.elite : ZU.hit.mob;
      R.hp.add(W.x + ',' + W.y);
      if (R.lokal) {
        const holz = R.ms === 1;
        if (typeof particles === 'function') particles(wx, wy - 6, { count: 7, color: holz ? ['#a07850', '#7b5a3a', '#d8c8a0'] : ['#a39d90', '#c3bdb0', '#7f796d'], angle: -Math.PI / 2, spread: 2.6, speed: [20, 60], life: [0.3, 0.7], size: [1.4, 2.8], drag: 2, jitter: 10 });
        if (typeof anTon === 'function' && now - R.tonAt > 0.35 && hyp(game.player.x - wx, game.player.y - wy) < 14 * TILE) {
          R.tonAt = now;
          anTon('block', { vol: 0.18 }, 'item');
        }
      }
      if (W.hp <= 0) zuWandBricht(R, W);
    }
    // Beete zertrampeln: wer an einem bepflanzten Beet steht
    for (const b of R.beds) {
      if (b.weg) continue;
      let da = false;
      for (const m of R.mons) if (!m.dead && hyp(m.x - b.x, m.y - b.y) < 1.9 * TILE) { da = true; break; }
      if (!da) { b.t = Math.max(0, b.t - dt * 0.5); continue; }
      b.t += dt;
      if (b.t < ZU.trampel) continue;
      b.weg = true;
      zuHostSagen(R, { k: 'zut', s: R.s, i: b.i });
      for (const m of R.mons) if (m.zuZiel === b) zuZielSetzen(R, m);
    }
    // Stand an den Besitzer (jede Sekunde oder wenn sich etwas tat)
    if (R.dirty || now >= R.tellAt || R.hp.size) {
      if (now >= R.tellAt || R.dirty) {
        R.dirty = false;
        R.tellAt = now + 1;
        const h = {};
        for (const k of R.hp) {
          const W = R.walls.get(k);
          if (W) h[k] = Math.max(0, Math.round((W.hp / W.max) * 100));
        }
        R.hp.clear();
        zuHostSagen(R, { k: 'zus', s: R.s, n: R.n, g: R.gesamt, r: R.queue.length + alive, t: Math.max(0, Math.round(R.end - now)), h });
      }
    }
  }
}
// Anfrage eines Mitspielers beim Host
function zuHostAnfrage(pid, d) {
  if (net.mode !== 'host') return;
  const rp = net.players.get(pid);
  const nein = (why) => netSocial(pid, { k: 'zua', s: d && d.s, why });
  if (!rp || rp.gone || !d || !Number.isInteger(d.s)) return;
  const own = zhSlotOf(rp.name) === d.s || (rp.realName && zhSlotOf(rp.realName) === d.s);
  if (!own || zhSlotAt(rp.x, rp.y) !== d.s) return nein('ort');
  if (ZUH.has(d.s)) return nein('belegt');
  // im selben Tal steht der Host selbst (eigenes Bild) oder jemand Fremdes: später
  const p = game.player;
  if (p && !(typeof WAECHTER !== 'undefined' && WAECHTER) && zhSlotAt(p.x, p.y) === d.s) return nein('belegt');
  // Gäste des Besitzers (seine Liste) dürfen dabei sein
  const gaeste = new Set(Array.isArray(d.g) ? d.g.filter((x) => typeof x === 'string').slice(0, 8) : []);
  for (const [id, o] of net.players) {
    if (id === pid || o.gone || zhSlotAt(o.x, o.y) !== d.s) continue;
    if (!gaeste.has(o.name) && !(o.realName && gaeste.has(o.realName))) return nein('belegt');
  }
  if (!zuHostStart(d, pid, rp)) nein('fehler');
}
// Meldungen an den Besitzer
function zuOnMsg(d, lokal) {
  if (!d || !Number.isInteger(d.s)) return;
  if (d.k === 'zus') {
    if (!ZUL || ZUL.s !== d.s) return;
    if (d.start || ZUL.ph === 'warte') zuLaufBeginnt(d.n, d.g, d.dirs);
    ZUL.rest = Math.max(0, d.r | 0);
    ZUL.gesamt = Math.max(ZUL.rest, d.g | 0);
    ZUL.endAt = Date.now() + Math.max(0, +d.t || 0) * 1000;
    ZUL.seen = Date.now();
    if (!lokal) zuWandStand(d.s, d.h);
  } else if (d.k === 'zuw') {
    if (typeof d.w === 'string' && /^-?\d+,-?\d+$/.test(d.w)) zuKaputt(d.s, d.w);
  } else if (d.k === 'zut') {
    if (Number.isInteger(d.i)) zuZertrampelt(d.s, d.i);
  } else if (d.k === 'zue') {
    if (ZUL && ZUL.s === d.s && ZUL.ph === 'lauf') zuEnde(!!d.win, d.why, d.n);
  } else if (d.k === 'zua') {
    if (ZUL && ZUL.s === d.s) {
      ZUL = null;
      const Z = zhState(game.player);
      Z.uebWarte = Date.now() + (d.why === 'belegt' ? 30e3 : 60e3);
      zhMsg(d.why === 'belegt' ? 'Die Plünderer warten noch – gerade ist jemand anderes in diesem Tal.' : 'Die Plünderer zögern noch … gleich noch einmal.');
    }
  }
}
if (typeof onSocial === 'function') {
  const _zuOnSocial = onSocial;
  // eslint-disable-next-line no-global-assign
  onSocial = function (pid, d) {
    if (d && typeof d.k === 'string' && /^zu[a-z]$/.test(d.k)) {
      try {
        if (d.k === 'zur') zuHostAnfrage(pid, d);
        else if (d.k === 'zux') {
          const R = ZUH.get(d.s);
          if (R && R.pid === pid) zuHostEnde(R, false, 'weg');
        } else if (pid === 'host' && net.mode === 'client') zuOnMsg(d, false);
      } catch (e) { console.warn('Überfall:', e); }
      return;
    }
    return _zuOnSocial(pid, d);
  };
}
if (typeof raidWatch === 'function') {
  const _zuRaidWatch = raidWatch;
  // eslint-disable-next-line no-global-assign
  raidWatch = function () {
    _zuRaidWatch();
    try { zuHostTick(); } catch (e) { console.warn('Überfall:', e); }
  };
}

// --- Überfall: Leiste und Ablauf beim Besitzer (viermal je Sekunde) --------------------------------------------------------
function zuTick() {
  const p = game.player;
  if (!p || !game.running || (typeof WAECHTER !== 'undefined' && WAECHTER) || p.level < ZH.minLevel) return;
  const Z = zhState(p);
  const s = zhSlotOf(p.name);
  const hier = zuIstMein(p, s);
  const now = Date.now();
  if (ZUL) {
    if (ZUL.ph === 'warn') {
      if (!hier || p.dead) {
        ZUL = null;
        zh.key = '';
        zhMsg('Die Plünderer warten, bis du wieder in deinem Tal bist.');
        return;
      }
      if (ZHB.an) zhBauEnde();
      if (now >= ZUL.at) zuStarten(p, Z, s);
      return;
    }
    if (ZUL.ph === 'warte') {
      if (now - ZUL.at > ZU.warte * 1000) {
        ZUL = null;
        Z.uebWarte = now + 60e3;
        zh.key = '';
      }
      return;
    }
    if (ZHB.an) zhBauEnde();
    // Mitspieler: der Host entscheidet; meldet er sich nicht mehr, endet der Überfall von selbst
    if (!ZUL.lokal) {
      if (now - (ZUL.seen || now) > 15000) zuEnde(false, 'still');
      else if (p.dead) {
        netSocial('host', { k: 'zux', s });
        zuEnde(false, 'tot');
      } else if (!hier) {
        if (!ZUL.wegT) ZUL.wegT = now;
        else if (now - ZUL.wegT > ZU.weg * 1000) {
          netSocial('host', { k: 'zux', s });
          zuEnde(false, 'weg');
        }
      } else ZUL.wegT = 0;
    }
    return;
  }
  // die Leiste beginnt beim ersten Heimkommen
  if (!Number.isFinite(Z.ueb)) {
    if (hier) Z.ueb = now;
    return;
  }
  const L = zuLeiste(Z, now);
  if (!L.voll) return;
  if (!Z.uebMeld) {
    Z.uebMeld = 1;
    if (!hier) zuChat(`Die Überfall-Leiste ist voll · Welle ${Z.welle || 1} wartet in deinem Zuhause. Geh heim, um sie abzuwehren.`);
  }
  if (!hier || ZHB.an || p.dead || now < (Z.uebWarte || 0)) return;
  ZUL = { s, n: Z.welle || 1, ph: 'warn', at: now + ZU.warn * 1000, kaputt: new Set(), hp: new Map(), rest: 0, gesamt: 0, endAt: 0 };
  zh.key = '';
  zuBanner('Plünderer im Anmarsch!', `Welle ${ZUL.n} · in ${ZU.warn} Sekunden · verteidige deinen Garten`);
  if (typeof anTon === 'function') anTon('glocke', { vol: 0.5 }, 'item');
}
setInterval(() => {
  try {
    zuTick();
    // „Bauen“ ausblenden, sobald ein Überfall ansteht (auch schon während der Warnung)
    const bau = zh.el && zh.el.querySelector('[data-zh="bauen"]');
    if (bau && bau.hidden !== !!ZUL) bau.hidden = !!ZUL;
  } catch (err) {
    console.warn('Überfall:', err);
  }
}, 250);
// während eines Überfalls wird nicht gebaut
if (typeof zhBauStart === 'function') {
  const _zuBauStart = zhBauStart;
  // eslint-disable-next-line no-global-assign
  zhBauStart = function () {
    if (ZUL) return zhMsg('Während eines Überfalls wird nicht gebaut.');
    return _zuBauStart.apply(this, arguments);
  };
}
const zuDauerText = (ms) => {
  const m = Math.max(0, Math.round(ms / 60000));
  if (ms < 60000) return `${Math.max(1, Math.ceil(ms / 1000))} s`;
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
};
const zuUhrText = (sek) => `${Math.floor(sek / 60)}:${String(Math.floor(sek % 60)).padStart(2, '0')}`;
// Inhalt der Leiste (eigenes Tal): füllt sich, mit Uhrzeit; voll / Vorwarnung / Überfall läuft
function zuLeisteHtml(p) {
  const Z = zhState(p);
  const now = Date.now();
  const n = (ZUL && ZUL.n) || Z.welle || 1;
  let k = 0;
  let txt = '';
  let cls = '';
  if (ZUL && ZUL.ph === 'lauf') {
    k = ZUL.gesamt ? ZUL.rest / ZUL.gesamt : 0;
    txt = `Noch ${ZUL.rest} von ${ZUL.gesamt} Plünderern · ${zuUhrText(Math.max(0, (ZUL.endAt - now) / 1000))}`;
    cls = ' zu-lauf';
  } else if (ZUL) {
    k = 1;
    txt = ZUL.ph === 'warn' ? `Sie kommen in ${Math.max(0, Math.ceil((ZUL.at - now) / 1000))} s!` : 'Die Plünderer sammeln sich …';
    cls = ' zu-warn';
  } else if (Number.isFinite(Z.ueb)) {
    const L = zuLeiste(Z, now);
    k = L.k;
    txt = L.voll ? 'Bereit – gleich geht es los' : `um ${zuUhr(L.at)} Uhr · in ${zuDauerText(L.at - now)}`;
    if (L.voll) cls = ' zu-warn';
  } else txt = 'beginnt, wenn du daheim bist';
  return {
    key: [n, cls, Math.round(k * 100), txt].join('|'),
    html: `<div class="zu-kopf"><b>Überfall · Welle ${n}</b><span>${Math.round(k * 100)} %</span></div>` +
      `<div class="zu-balken${cls}"><i style="width:${Math.round(k * 100)}%"></i></div><div class="zu-txt">${zhEsc(txt)}</div>`
  };
}
function zuCss() {
  if (zuCss.da) return;
  zuCss.da = true;
  const st = document.createElement('style');
  st.textContent = '#zhHud .zu-box{margin-top:7px;padding-top:6px;border-top:1px solid rgba(214,200,140,.3)}' +
    '#zhHud .zu-kopf{display:flex;justify-content:space-between;gap:8px;font-size:12px;color:#ffd9a0}' +
    '#zhHud .zu-balken{height:8px;border-radius:5px;background:rgba(0,0,0,.4);border:1px solid rgba(214,200,140,.35);overflow:hidden;margin:3px 0 2px}' +
    '#zhHud .zu-balken i{display:block;height:100%;background:linear-gradient(90deg,#c0392b,#e8833a);transition:width .25s linear}' +
    '#zhHud .zu-balken.zu-warn i{background:linear-gradient(90deg,#ff5a3a,#ffb03a);animation:zuPuls 0.9s ease-in-out infinite}' +
    '#zhHud .zu-balken.zu-lauf i{background:linear-gradient(90deg,#8a2a2a,#d84a3a)}' +
    '#zhHud .zu-txt{font-size:11.5px;opacity:.9}#zhHud .zu-klein{font-size:11px;opacity:.85}' +
    '#zhHud .zu-wz button{padding:4px 8px;font-size:12px}#zhHud .zu-wz button.zu-an{background:linear-gradient(180deg,#bff0b0,#6ac060);border-color:#2f6a2a}' +
    '@keyframes zuPuls{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}' +
    '.zh-seite .zu-balken{height:10px;border-radius:5px;background:rgba(0,0,0,.35);overflow:hidden;margin:6px 0 2px}' +
    '.zh-seite .zu-balken i{display:block;height:100%;background:linear-gradient(90deg,#c0392b,#e8833a)}';
  document.head.appendChild(st);
}
// Anzeige im Tal: unter der normalen Anzeige die Leiste (nur im eigenen Tal, nicht im Bauen-Modus)
if (typeof zhHud === 'function') {
  const _zuHud = zhHud;
  // eslint-disable-next-line no-global-assign
  zhHud = function () {
    _zuHud();
    const el = zh.el;
    const p = game.player;
    if (!el || el.hidden || !p) return;
    let box = el.querySelector('.zu-box');
    if (ZHB.an || !zuIstMein(p, zhSlotOf(p.name)) || p.level < ZH.minLevel) {
      if (box) box.remove();
      return;
    }
    zuCss();
    if (!box) {
      box = document.createElement('div');
      box.className = 'zu-box';
      el.appendChild(box);
      box.dataset.key = '';
    }
    const L = zuLeisteHtml(p);
    if (box.dataset.key !== L.key) {
      box.dataset.key = L.key;
      box.innerHTML = L.html;
    }
    // während eines Überfalls kein „Bauen“
    const bau = el.querySelector('[data-zh="bauen"]');
    if (bau) bau.hidden = !!ZUL;
  };
}
// Reiter „Zuhause“: Karte „Überfälle“ (Leiste mit Uhrzeit, Welle, Mauern)
if (typeof CHAR_TABS_EXTRA !== 'undefined') {
  const tab = CHAR_TABS_EXTRA.find((t) => t.id === 'zuhause');
  if (tab && typeof tab.html === 'function') {
    const _zuSeite = tab.html;
    tab.html = function (p) {
      const html = _zuSeite(p);
      try {
        zuCss();
        const Z = zhState(p);
        const L = Number.isFinite(Z.ueb) ? zuLeiste(Z) : null;
        const z = zuZaehlen(Z.mauer || []);
        const zeile = (a, b) => `<p class="zh-zeile"><span>${a}</span> <b>${b}</b></p>`;
        const karte = '<section class="zh-karte"><h3>Überfälle</h3>' +
          '<p>Plünderer haben es auf deinen Garten abgesehen. Die Leiste füllt sich mit der Zeit – ist sie voll und du bist daheim, ' +
          'kommt eine Welle. Mit jeder abgewehrten Welle werden sie stärker. Mauern und Tore baust du im Bauen-Modus.</p>' +
          (L ? `<div class="zu-balken"><i style="width:${Math.round(L.k * 100)}%"></i></div>` +
            zeile('Nächster Überfall', L.voll ? 'bereit, sobald du daheim bist' : `um ${zuUhr(L.at)} Uhr (in ${zuDauerText(L.at - Date.now())})`)
            : zeile('Nächster Überfall', 'die Leiste beginnt beim ersten Heimkommen')) +
          zeile('Nächste Welle', Z.welle || 1) + zeile('Abgewehrt', Z.siege || 0) +
          zeile('Mauern', `${zuStufe(Z.ms || 1).name} · ${z.mauer} Stück, ${z.tore} Tore`) + '</section>';
        const i = html.indexOf('<section class="zh-karte">', 30);
        return i > 0 ? html.slice(0, i) + karte + html.slice(i) : html.replace(/<\/div>$/, karte + '</div>');
      } catch (err) {
        return html;
      }
    };
  }
}
