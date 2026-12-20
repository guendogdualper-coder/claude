'use strict';
// Meisterprüfung je Weg (seit 16.09, docs/meisterpruefung.md): Endgame-Idee 4 aus docs/endgame-langzeit.md (Abschnitt 16).
// Allein gegen die Meister des eigenen Weges, in einer Halle der Turnierarena: drei Stufen nacheinander – Schüler,
// Geselle, Meister. Die Gegner sind KI-Figuren aus der Bot-Technik der Turnierarena (arena-bots.js, abotMake) mit Klasse
// und Weg der eigenen Figur, sie kämpfen also mit denselben Fertigkeiten. Ihre Rolle steht im Namen („Schülerin Lysora“,
// „Meister Raiden“); der Meister jedes Weges hat einen festen Namen und trägt die Meisterwaffe und den Titel des Weges.
//
// - Start beim Turniermeister (Abschnitt „Meisterprüfung“), ab Stufe MPR.minLevel. Keine Rangpunkte, kein Eintrag in
//   Rang, Saison und den Siegen der Turnierarena: Das Ende rechnet diese Datei selbst (mprEnde statt pvpOnEnd), Verlassen
//   und Aufgeben ebenso (pvpLeave). Wer fällt, aufgibt, die Halle verlässt oder nach MPR.zeit Sekunden nicht gewonnen
//   hat, besteht die Stufe nicht und versucht es nach der kurzen Pause der Bot-Kämpfe (ABOT.pause) noch einmal.
// - Stärke: Ausrüstung, Statuspunkte, Klassensegen, Seelenstufen und Fertigkeitsstufe wie bei den Bots der
//   Turnierarena (der eigenen Figur nachgebaut), dazu je Stufe der Faktor k auf Leben und Schaden (wie der Rangfaktor
//   der Bots) und hp nur auf das Leben (MPR.stufen). Der Meister wird bei halbem Leben zornig: Schaden × MPR.zorn.dmg.
// - Belohnung je Stufe einmal (MPR.stufen: Gold, Seelensplitter, Ätherkerne). Der Meister schaltet die Meisterwaffe des
//   Weges für die Garderobe frei (je Waffenart bzw. -gruppe, die der Weg tragen darf) und über den Erfolg den Titel
//   „Meister der Klinge“ usw. Danach kann man den Meister erneut fordern: einmal am Tag je Weg MPR.wieder.
// - Meisterwaffe: Garderobe-Farbe „m<Klasse><Weg>“ (Schlüssel z. B. waffe:sword:9:mkrieger0), nur auf Ewig-Waffen.
//   Farben je Weg (MPR_WEG: c Stoff/Griff, m Metall, a Leuchtfarbe). 3D: Waffe in diesen Farben, dazu am Griff ein Ring,
//   eine Quaste mit leuchtender Perle und ein Leuchtstein (mprMerkmal3). 2D: ein Hauch der Leuchtfarbe über der Waffe.
//   Symbol: dazu eine kleine Krone. Mitspieler sehen sie wie jedes andere Aussehen (gdLies kennt die Farbe).
// Spielstand: p.mpr = { w: { 'krieger:0': bestandene Stufen 0–3 }, tag: { 'krieger:0': JJJJMMTT der letzten
// Tagesbelohnung }, n: Siege insgesamt }.

const MPR = {
  minLevel: 80,
  zeit: 240,   // Sekunden Kampfzeit nach dem Countdown; danach ist die Stufe nicht bestanden
  endShow: 8,  // so lange (s) bleibt man nach dem Ende in der Halle
  // k: Faktor auf Leben und Schaden (wie ABOT.rankMul), hp: nur Leben; Belohnung beim ersten Sieg
  stufen: [
    { name: 'Schüler', w: 'Schülerin', k: 0.9, hp: 1, gold: 60000, spl: 6, kern: 0, sagt: 'Zeig mir, was du gelernt hast!' },
    { name: 'Geselle', w: 'Gesellin', k: 1, hp: 1.12, gold: 120000, spl: 12, kern: 1, sagt: 'Nur wer mich besiegt, darf zum Meister.' },
    { name: 'Meister', w: 'Meisterin', k: 1, hp: 1.25, gold: 250000, spl: 25, kern: 2, sagt: 'Ich prüfe dich mit allem, was dieser Weg lehrt.' }
  ],
  zorn: { at: 0.5, dmg: 1.15 },          // der Meister bei halbem Leben
  wieder: { gold: 50000, spl: 5 }       // Meister erneut besiegt: einmal am Tag je Weg
};
// je Weg (Klasse:Weg wie ABOT.weg): Name und Geschlecht des Meisters, Farben der Meisterwaffe
const MPR_WEG = {
  'krieger:0': { n: 'Raiden', sex: 0, c: '#24344e', m: '#dce6f2', a: '#9fd8ff' },
  'krieger:1': { n: 'Hagane', sex: 1, c: '#561a18', m: '#9a8a80', a: '#ff7a3a' },
  'ninja:0': { n: 'Kage', sex: 1, c: '#1e1628', m: '#77708a', a: '#c47aff' },
  'ninja:1': { n: 'Takao', sex: 0, c: '#24402a', m: '#c8a060', a: '#a8f07a' },
  'schamane:0': { n: 'Ryu', sex: 0, c: '#6a1a14', m: '#e8b850', a: '#ffb43a' },
  'schamane:1': { n: 'Hana', sex: 1, c: '#d8e8dc', m: '#d8c070', a: '#8ff0b0' },
  'nekromant:0': { n: 'Yomi', sex: 0, c: '#123234', m: '#c8d0c0', a: '#6affe0' },
  'nekromant:1': { n: 'Mukuro', sex: 1, c: '#3a0e12', m: '#e0d6c0', a: '#ff3a4a' },
  'magier:0': { n: 'Homura', sex: 1, c: '#7a2a10', m: '#f0c060', a: '#ff8a2a' },
  'magier:1': { n: 'Fuyuki', sex: 0, c: '#2a5a7a', m: '#e8f4ff', a: '#bff0ff' },
  'magier:2': { n: 'Inazuma', sex: 1, c: '#24205a', m: '#d0d4f0', a: '#fff07a' },
  'magier:3': { n: 'Daichi', sex: 0, c: '#4a3a22', m: '#b88a4a', a: '#e8c86a' }
};
// Namen der Meisterwaffen je Art; dahinter steht in Klammern der Weg („Meisterschwert (Weg der Klinge)“)
const MPR_WAFFE = {
  sword: 'Meisterschwert', greatsword: 'Meisterzweihänder', dagger: 'Meisterdolch', bow: 'Meisterbogen', fan: 'Meisterfächer',
  bell: 'Meisterglocke', staff: 'Meisterstab', scythe: 'Meistersense', rod: 'Meisterzepter'
};
const MPR_UI = { saved: null, gesagt: '' };
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('mpr')) SAVE_FIELDS.push('mpr');

const mprHas = (o, k) => typeof k === 'string' && !!o && Object.prototype.hasOwnProperty.call(o, k);
const mprDe = (n) => Math.round(n).toLocaleString('de-DE');
const mprTr = (s) => (typeof trText === 'function' ? trText(s) : s);
const mprHeute = () => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};
// Weg der Figur: Schlüssel „klasse:weg“ (nur Wege, die es gibt)
function mprKey(p) {
  const k = p && p.classId + ':' + ((p.path | 0) || 0);
  return mprHas(MPR_WEG, k) && CLASSES[p.classId] && CLASSES[p.classId].paths[(p.path | 0) || 0] ? k : null;
}
const mprWegName = (key) => {
  const [cls, path] = key.split(':');
  return CLASSES[cls].paths[+path].name;
};
// Titel des Weges: aus „Weg der Klinge“ wird „Meister der Klinge“
const mprTitel = (key) => mprWegName(key).replace(/^Weg /, 'Meister ');
const mprErfId = (key) => 'mpr-' + key.replace(':', '-');

function mprState(p) {
  p = p || game.player;
  if (!p.mpr || typeof p.mpr !== 'object' || Array.isArray(p.mpr)) p.mpr = {};
  const S = p.mpr;
  for (const f of ['w', 'tag']) if (!S[f] || typeof S[f] !== 'object' || Array.isArray(S[f])) S[f] = {};
  for (const k of Object.keys(S.w)) {
    const v = S.w[k];
    if (!mprHas(MPR_WEG, k) || !Number.isInteger(v) || v < 0) delete S.w[k];
    else if (v > 3) S.w[k] = 3;
  }
  for (const k of Object.keys(S.tag)) if (!mprHas(MPR_WEG, k) || !Number.isInteger(S.tag[k])) delete S.tag[k];
  S.n = Math.max(0, S.n | 0);
  return S;
}

// --- Meisterwaffe in der Garderobe ------------------------------------------------------------------------------------
// Waffenarten des Weges, je Gruppe nur eine (Schwert gilt auch für die Axt, Zweihänder auch für die Streitaxt); hat der
// Weg eine eigene Waffe (Ninja: Dolch bzw. Bogen, pathWeapon), nur diese
function mprKinds(cls, path) {
  const out = [];
  const seen = new Set();
  const own = CLASSES[cls] && CLASSES[cls].paths[path] ? CLASSES[cls].paths[path].weapon : null;
  for (const k of CLASS_WEAPON_KINDS[cls] || []) {
    const W = WEAPON_KINDS[k];
    if (!W || (W.path != null && W.path !== path) || (own && k !== own)) continue;
    const g = (typeof GD_KIND_GRUPPE !== 'undefined' && GD_KIND_GRUPPE[k]) || k;
    if (seen.has(g)) continue;
    seen.add(g);
    out.push(k);
  }
  return out;
}
const mprLookKey = (kind, key) => `waffe:${kind}:${E80.tier}:m${key.replace(':', '')}`;
// Farbcode „m<klasse><weg>“ → { key, cls, path, c, m, a, hue } oder null (gemerkt)
const MPR_FARBE = new Map();
function mprFarbe(code) {
  if (typeof code !== 'string' || code.length > 20) return null;
  let F = MPR_FARBE.get(code);
  if (F !== undefined) return F;
  F = null;
  const m = /^m([a-z]+)(\d)$/.exec(code);
  if (m && mprHas(MPR_WEG, m[1] + ':' + m[2]) && CLASSES[m[1]] && CLASSES[m[1]].paths[+m[2]]) {
    const W = MPR_WEG[m[1] + ':' + m[2]];
    F = { key: m[1] + ':' + m[2], cls: m[1], path: +m[2], c: W.c, m: W.m, a: W.a, hue: { c: W.c, m: W.m, a: W.a, f: 0.8, fm: 0.62, k: code } };
  }
  if (MPR_FARBE.size < 200) MPR_FARBE.set(code, F);
  return F;
}
// Aussehen, das eine Figur gerade an der Waffe trägt: { F, kind } oder null (echtes Teil mit optik oder Sicht-Teil)
function mprWaffeVon(p) {
  const it = p && p.equipment && p.equipment.waffe;
  if (!it || typeof it !== 'object') return null;
  let c = it.__gdc;
  let kind = it.kind;
  if (!(typeof c === 'string' && c[0] === 'm')) {
    if (!it.optik || typeof gdLies !== 'function') return null;
    const L = gdLies(it.optik);
    if (!L || L.c[0] !== 'm' || !gdPasst(L, it)) return null;
    c = L.c;
    kind = L.f;
  }
  const F = mprFarbe(c);
  return F ? { F, kind } : null;
}
// Garderobe: Schlüssel mit Meister-Farbe gelten (Stufe Ewig, Waffenart des Weges)
const MPR_LIES = new Map();
if (typeof gdLies === 'function') {
  const _mprGdLies = gdLies;
  // eslint-disable-next-line no-global-assign
  gdLies = function (key) {
    const L = _mprGdLies(key);
    if (L || typeof key !== 'string' || key.length > 90) return L;
    let r = MPR_LIES.get(key);
    if (r !== undefined) return r;
    r = null;
    const parts = key.split(':');
    if (parts.length === 4 && parts[0] === 'waffe' && parts[2] === String(E80.tier)) {
      const F = mprFarbe(parts[3]);
      if (F && mprKinds(F.cls, F.path).includes(parts[1])) r = { key, s: 'waffe', f: parts[1], t: E80.tier, c: parts[3] };
    }
    if (MPR_LIES.size > 400) MPR_LIES.clear();
    MPR_LIES.set(key, r);
    return r;
  };
}
// Farben (Schlüssel für Symbol und 3D-Modell), Name und Symbol der Meisterwaffe
if (typeof gearHue === 'function') {
  const _mprGearHue = gearHue;
  // eslint-disable-next-line no-global-assign
  gearHue = function (it) {
    const c = it && it.__gdc;
    if (typeof c === 'string' && c[0] === 'm') {
      const F = mprFarbe(c);
      if (F) return F.hue;
    }
    return _mprGearHue(it);
  };
}
if (typeof itemName === 'function') {
  const _mprItemName = itemName;
  // eslint-disable-next-line no-global-assign
  itemName = function (item) {
    const c = item && item.__gdc;
    if (typeof c === 'string' && c[0] === 'm' && mprHas(MPR_WAFFE, item.kind)) {
      const F = mprFarbe(c);
      if (F) return `${MPR_WAFFE[item.kind]} (${mprWegName(F.key)})`;
    }
    return _mprItemName(item);
  };
}
// Krone als Plakette unten rechts (wie die Prägungen, e80Badge)
function mprBadge(ctx, F) {
  ctx.save();
  ctx.translate(12, 12);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(14,12,22,0.9)';
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = F.a;
  ctx.stroke();
  ctx.fillStyle = F.a;
  ctx.beginPath();
  ctx.moveTo(-4, 2.2); ctx.lineTo(-4.2, -2.6); ctx.lineTo(-1.9, -0.4); ctx.lineTo(0, -3.6); ctx.lineTo(1.9, -0.4); ctx.lineTo(4.2, -2.6); ctx.lineTo(4, 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = F.m;
  ctx.fillRect(-4, 2.4, 8, 1.4);
  ctx.restore();
}
function mprTint(ctx, F, x, y, w, h, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = F.a;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}
if (typeof drawItemArt === 'function') {
  const _mprDrawItemArt = drawItemArt;
  // eslint-disable-next-line no-global-assign
  drawItemArt = function (ctx, item) {
    _mprDrawItemArt(ctx, item);
    const c = item && item.__gdc;
    const F = typeof c === 'string' && c[0] === 'm' ? mprFarbe(c) : null;
    if (!F) return;
    mprTint(ctx, F, -20, -20, 40, 40, 0.3);
    mprBadge(ctx, F);
  };
}
// 2D: Waffe der Figur mit einem Hauch der Leuchtfarbe (eigenes gebackenes Bild je Art, Stufe und Weg)
const MPR_DRAW = { F: null, kind: '' };
if (typeof drawPlayer === 'function') {
  const _mprDrawPlayer = drawPlayer;
  // eslint-disable-next-line no-global-assign
  drawPlayer = function (ctx, p) {
    const W = mprWaffeVon(p);
    if (!W) return _mprDrawPlayer(ctx, p);
    const keepF = MPR_DRAW.F;
    const keepK = MPR_DRAW.kind;
    MPR_DRAW.F = W.F;
    MPR_DRAW.kind = W.kind;
    try { return _mprDrawPlayer(ctx, p); } finally { MPR_DRAW.F = keepF; MPR_DRAW.kind = keepK; }
  };
}
if (typeof drawWeaponSprite === 'function' && typeof getSprite === 'function' && typeof weaponArt === 'function') {
  const _mprDrawWeaponSprite = drawWeaponSprite;
  // eslint-disable-next-line no-global-assign
  drawWeaponSprite = function (ctx, kind, x, y, angle, tier = 0, accent) {
    const F = MPR_DRAW.F;
    if (!F || kind !== MPR_DRAW.kind) return _mprDrawWeaponSprite(ctx, kind, x, y, angle, tier, accent);
    const B = WEAPON_BOUNDS;
    const sp = getSprite(`w:${kind}:${tier}${accent ? ':' + accent : ''}:m${F.key}`, B, (c2) => {
      weaponArt(c2, kind, tier, accent);
      mprTint(c2, F, B.x, B.y, B.w, B.h, 0.34);
    });
    const b = sp.bounds;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(sp.img, b.x, b.y, b.w, b.h);
    ctx.restore();
  };
}
// 3D: Bauplan merkt sich die Meisterwaffe als Zeichen „~m:<farbe>|“ (reist wie die Prägung über o.v80 zu weapon3)
if (typeof playerConfig3 === 'function') {
  const _mprConfig3 = playerConfig3;
  // eslint-disable-next-line no-global-assign
  playerConfig3 = function (p) {
    const c = _mprConfig3(p);
    if (!c || !c.weapon) return c;
    const W = mprWaffeVon(p);
    if (W && c.weapon.kind === W.kind) c.weapon.v80 = '~m:' + W.F.hue.k + '|';
    return c;
  };
}
// Merkmal (Rahmen der Waffe: y entlang der Klinge, Hand bei 0, Knauf darunter): am Griff Ring, Quaste mit leuchtender
// Perle und Leuchtstein; Bogen, Fächer und Glocke (kurz) tragen es dichter an der Hand. Dazu von weitem erkennbar:
// Schwert und Zweihänder eine Leuchtrille die Klinge hinauf (Maße der Ewig-Klinge aus weapon3: Breite 0,92 ×, Länge
// 1,08 ×), Stäbe, Zepter, Sensen und Äxte drei Leuchtringe um den Schaft unter dem Kopf
const MPR_RINGE3 = { staff: [0.3, 0.034], scythe: [0.3, 0.034], rod: [0.28, 0.028], axe: [0.18, 0.036], greataxe: [0.3, 0.036] };
function mprMerkmal3(W, F, len, kurz, kind) {
  if (kind === 'sword' || kind === 'greatsword') {
    const big = kind === 'greatsword';
    const bw = (big ? 0.128 : 0.086) * 0.92;
    const bl = (big ? 1.06 : 0.74) * 1.08;
    W(roundBox(bw * 0.11, bl * 0.56, bw * 0.3, 0.004), F.a, { mat: 'glow', p: [0, 0.08 + bl * 0.5, 0] });
  } else if (mprHas(MPR_RINGE3, kind)) {
    const [y0, r] = MPR_RINGE3[kind];
    for (let k = 0; k < 3; k++) W(torus3(r, 0.0065, Math.PI * 2, 4, 12), F.a, { mat: 'glow', p: [0, y0 + k * 0.075, 0], r: [Math.PI / 2, 0, 0] });
  }
  const yq = kurz ? -0.07 : -0.16;
  W(torus3(0.024, 0.0055, Math.PI * 2, 3, 12), F.m, { p: [0, kurz ? -0.02 : -0.05, 0], r: [Math.PI / 2, 0, 0], shine: 1 });
  W(sphere3(0.014, 8, 6), F.m, { p: [0, yq, 0], shine: 1 });
  for (const [dx, dz, rz] of [[-0.009, 0.004, 0.14], [0.009, 0.004, -0.14], [0, -0.009, 0]]) {
    W(roundBox(0.007, 0.07, 0.007, 0.003), F.c, { p: [dx, yq - 0.045, dz], r: [0, 0, rz], shine: 0.2 });
  }
  W(sphere3(0.011, 8, 6), F.a, { mat: 'glow', p: [0, yq - 0.088, 0] });
  W(G3.gem(), F.a, { mat: 'glow', p: [0, kurz ? len * 0.5 : 0.06, 0.024], s: [0.016, 0.024, 0.012] });
}
if (typeof weapon3 === 'function') {
  const _mprWeapon3 = weapon3;
  // eslint-disable-next-line no-global-assign
  weapon3 = function (A, kind, tier, bone, at, rot, wg, o = {}) {
    const v = o && typeof o.v80 === 'string' && o.v80.startsWith('~m:') ? o.v80 : null;
    if (!v) return _mprWeapon3.apply(this, arguments);
    const o2 = Object.assign({}, o);
    delete o2.v80;
    const F = mprFarbe(v.slice(3).split('|')[0]);
    if (!F) return _mprWeapon3(A, kind, tier, bone, at, rot, wg, o2);
    // dunkle Teile (Griff, Wicklung) zur Stofffarbe, helle (Klinge, Beschläge) zum Metall, Leuchtteile zur Leuchtfarbe
    const tint = (col, oo) => {
      if (typeof col !== 'string' || col[0] !== '#' || col.length !== 7) return col;
      if (oo && oo.mat === 'wglow') return col;
      if (oo && oo.mat === 'glow') return mixColor(col, F.a, 0.85);
      const n = parseInt(col.slice(1), 16);
      const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
      return lum < 0.32 ? mixColor(col, F.c, 0.7) : mixColor(col, F.m, 0.62);
    };
    const r = _mprWeapon3((geo, col, oo) => A(geo, tint(col, oo), oo), kind, tier, bone, at, rot, wg, o2);
    const M = partFrame(at, rot);
    if (o.left) M.multiply(new THREE.Matrix4().makeRotationY(Math.PI));
    const kurz = kind === 'bow' || kind === 'fan' || kind === 'bell';
    const len = (typeof WEAPON_LEN3 !== 'undefined' && WEAPON_LEN3[kind]) || 0.6;
    mprMerkmal3(framed(A, M, bone), F, kurz ? 0.12 : len, kurz, kind);
    return r;
  };
}
// Meisterwaffen eines Weges in die Garderobe (ohne die Obergrenze GD.max: eine Belohnung geht nie verloren)
function mprWaffenGeben(p, key) {
  if (typeof gdState !== 'function') return [];
  const g = gdState(p);
  const [cls, path] = key.split(':');
  const neu = [];
  for (const kind of mprKinds(cls, +path)) {
    const k = mprLookKey(kind, key);
    if (!gdLies(k) || g.__set.has(k)) continue;
    g.L.push(k);
    g.__set.add(k);
    g.neu++;
    neu.push(k);
  }
  return neu;
}

// --- Kampf ------------------------------------------------------------------------------------------------------------
const mprActive = () => !!(abot.run && abot.run.mpr && game.pvpMatch && game.pvpMatch.mpr && game.pvpMatch.id === abot.run.id);
const mprRolle = (D, sex) => (sex === 1 ? D.w : D.name);
// Grund, warum es gerade nicht geht (leer = los)
function mprSperre(p) {
  if (!p || !game.running) return 'Kein Charakter.';
  if (typeof abotMake !== 'function' || typeof PVP_MODES === 'undefined' || !PVP_MODES.r1) return 'Die Meisterprüfung gibt es hier nicht.';
  if (p.level < MPR.minLevel) return `Die Meisterprüfung öffnet sich ab Stufe ${MPR.minLevel}.`;
  if (!mprKey(p)) return 'Für diesen Weg gibt es keine Meisterprüfung.';
  if (game.pvpMatch) return 'Du kämpfst gerade schon.';
  if (p.dead) return 'Erst wieder auf die Beine kommen.';
  if (game.arenaRun || game.duel || game.turmRun) return 'Erst den laufenden Kampf beenden.';
  if (typeof WAECHTER !== 'undefined' && WAECHTER) return 'Die Meisterprüfung gibt es hier nicht.';
  if (abotPauseLeft() > 0) return `Nächster Kampf in ${Math.ceil(abotPauseLeft())} s`;
  return '';
}
// Gegner einrichten: Rolle und Name, Geschlecht des Meisters, Titel und Meisterwaffe, Faktoren auf Leben und Schaden
function mprGegner(b, key, st) {
  const W = MPR_WEG[key];
  const D = MPR.stufen[st];
  const look = b.ch.look;
  if (st === 2) {
    look.sex = W.sex;
    if (W.sex === 1) look.bart = 0;
  }
  const nm = st === 2 ? W.n : String(b.name).replace(/ \(Bot\)$/, '');
  b.name = `${mprRolle(D, look.sex)} ${nm}`;
  b.fig.name = b.name;
  b.px.name = b.name;
  b.rt = 0;
  b.fig.rk = 0;
  b.mpr = st;
  b.mprHp = D.hp;
  b.mprDmg = 1;
  b.zorn = false;
  if (st === 2) {
    b.fig.titelId = mprErfId(key);
    mprWaffeAnlegen(b, key);
  }
  abotStats(b);
  b.hp = b.maxHp;
}
function mprWaffeAnlegen(b, key) {
  const it = b.ch.equipment.waffe;
  if (!it || it.optik) return;
  const [cls, path] = key.split(':');
  const kind = mprKinds(cls, +path).find((k) => k === it.kind || (GD_KIND_GRUPPE[k] && GD_KIND_GRUPPE[k] === GD_KIND_GRUPPE[it.kind]));
  if (kind) it.optik = mprLookKey(kind, key);
}
// Halle der Turnierarena (Art 1 gegen 1) als Meisterprüfung zeigen: Name der Art während des Kampfes
function mprLooks() {
  if (!MPR_UI.saved) MPR_UI.saved = Object.assign({}, PVP_MODES.r1);
  Object.assign(PVP_MODES.r1, { name: 'Meisterprüfung', short: 'Meisterprüfung', tag: 'MP' });
}
function mprRestore() {
  if (!MPR_UI.saved) return;
  Object.assign(PVP_MODES.r1, MPR_UI.saved);
  MPR_UI.saved = null;
}
const mprSag = (b, text, s = 4) => {
  if (!b || !b.fig) return;
  b.fig.say = mprTr(text);
  b.fig.sayUntil = game.time + s;
};
// Kampf beginnen (wie abotStart, ein Gegner, eigenes Team Blau); true = läuft
function mprStart() {
  const p = game.player;
  mprCss();
  const why = mprSperre(p);
  if (why) {
    ui.log(why, 'warn');
    return false;
  }
  const slot = abotFreeSlot('r1');
  if (slot < 0) {
    ui.log('Alle Hallen dieser Art sind gerade belegt – versuch es gleich noch einmal.', 'warn');
    return false;
  }
  // aus der Warteschlange gehen (sonst holt der Host einen gleichzeitig in einen echten Kampf)
  if (netOnline() && ((pvpState.status && pvpState.status.in) || pvpState.pending)) {
    pvpToHost({ k: 'pvx' });
    if (pvpState.status) pvpState.status.in = '';
    pvpState.pending = null;
  }
  abot.q = null;
  const A = pvpSave(p);
  if (pvpSlotAt(p.x, p.y) < 0) A.ret = { x: Math.round(p.x), y: Math.round(p.y) };
  const key = mprKey(p);
  const S = mprState(p);
  const st = Math.min(2, S.w[key] | 0);
  const D = MPR.stufen[st];
  const peak = abotPeak(p);
  const ctx = {
    level: p.level, ref: peak.eq, fromCls: p.classId, k: D.k, lvl: abotSkillLvl(p),
    seele: p.level >= MAX_LEVEL && p.seele ? p.seele : null, used: new Set([String(p.name || '').toLowerCase()]), pts: 0
  };
  const b = abotMake(1, 'B', 0, ctx, p.classId, (p.path | 0) || 0);
  mprGegner(b, key, st);
  const mid = -(abot.nextId++);
  const team = 'A';
  const me = { pid: 'me', name: p.name, cls: p.classId, lvl: p.level, rt: A.pts || 0, team, kills: 0, deaths: 0, dead: false, deadAt: 0, left: false, bot: null };
  const players = [me, { pid: b.pid, name: b.name, cls: b.cls, lvl: b.level, rt: 0, team: 'B', kills: 0, deaths: 0, dead: false, deadAt: 0, left: false, bot: b }];
  const now = game.time;
  const R = {
    id: mid, mode: 'r1', slot, ranked: true, team, state: 'count', fightAt: now + PVP.countdown, fightStart: null,
    endAt: now + PVP.countdown + MPR.zeit, score: { A: 0, B: 0 }, tower: { pct: 0, owner: '' }, inside: { A: 0, B: 0 },
    players, units: [], sentAt: 0, dirty: true, dealt: 0, gs: peak.gs, valid: true, won: null, foeHp: b.maxHp,
    mpr: { key, st, wieder: (S.w[key] | 0) >= 3 }
  };
  const roster = players.map((P) => [P.pid, P.name, P.cls, P.lvl, P.rt, P.team, 0, 0, 0, 0]);
  abot.run = R;
  abot.bots = [b];
  abot.lastT = now;
  mprLooks();
  // pvpOnMatch meldet „Du kämpfst für Team Blau.“ – in der Meisterprüfung nicht
  const log = ui.log;
  ui.log = function (t, ty) { if (typeof t === 'string' && /^Du kämpfst für Team /.test(t)) return; return log.call(this, t, ty); };
  try {
    pvpOnMatch({ k: 'pvm', id: mid, m: 'r1', s: slot, me: 'me', tm: team, i: 0, cd: PVP.countdown, left: Math.round(R.endAt - now), r: roster, sc: [0, 0], tw: [0, ''] });
  } finally {
    ui.log = log;
  }
  const M = game.pvpMatch;
  if (!M || M.id !== mid) {
    abot.run = null;
    abot.bots = [];
    mprRestore();
    return false;
  }
  M.bot = true;
  M.mpr = R.mpr;
  // keine Rangwertung: kein offener Rangkampf im Spielstand (pvpOnMatch hatte ihn eingetragen)
  A.open = null;
  saveGame();
  R.units.push({ pid: 'me', team, e: p, b: null, alive: true, vis: true, r: 11 });
  const at = pvpSpawnSpot(slot, 'B', 0);
  b.fig.x = b.fig.tx = at.x;
  b.fig.y = b.fig.ty = at.y;
  b.fig.facing = { x: -1, y: 0 };
  b.last = { x: at.x, y: at.y };
  b.gcdUntil = R.fightAt + abRand(0.3, 1.2);
  pvpState.proxies.set(b.pid, b.px);
  R.units.push({ pid: b.pid, team: 'B', e: b.fig, b, alive: true, vis: true, r: 11 });
  vfxPillar(b.fig, PVP.gate, 1);
  abot.pLast = { x: p.x, y: p.y };
  abotSyncFigs();
  mprSag(b, D.sagt, PVP.countdown + 1);
  ui.log(`Meisterprüfung · ${mprWegName(key)} · Stufe ${st + 1} von 3 · ${b.name}`, 'level');
  pvpHud();
  return true;
}
// je Bild vor abotTick: Countdown und Kampfbeginn mit eigenen Bannern, Meisterzorn, Meisterwaffe am Meister
function mprTick() {
  if (!mprActive()) {
    if (MPR_UI.saved && !(abot.run && abot.run.mpr)) mprRestore();
    return;
  }
  const M = game.pvpMatch;
  const R = abot.run;
  const b = abot.bots[0];
  const now = game.time;
  if (!b) return;
  if (M.state === 'count') {
    const left = Math.ceil(M.fightAt - now);
    if (now >= M.fightAt) {
      M.state = 'fight';
      M.shown = 0;
      ui.banner('Kampf!', `Besiege deinen Gegner in ${Math.round(MPR.zeit / 60)} Minuten`);
    } else if (left !== M.shown && left > 0) {
      M.shown = left;
      ui.banner(String(left), `Stufe ${R.mpr.st + 1} von 3 · ${b.name}`);
    }
  }
  if (R.mpr.st === 2) {
    mprWaffeAnlegen(b, R.mpr.key);
    if (R.state === 'fight' && !b.zorn && !b.dead && b.hp < b.maxHp * MPR.zorn.at) {
      b.zorn = true;
      b.mprDmg = MPR.zorn.dmg;
      const W = MPR_WEG[R.mpr.key];
      mprSag(b, 'Jetzt kämpfe ich ernst!', 3);
      ui.banner('Meisterzorn!', 'Dein Gegner kämpft jetzt mit aller Kraft');
      if (typeof particles === 'function') {
        const f = b.fig;
        particles(f.x, feetY(f) - 14, { count: 34, color: [W.a, '#ffffff', W.m], angle: -Math.PI / 2, spread: 1.4, speed: [70, 190], life: [0.5, 1], size: [1.6, 3.4], drag: 1.6, jitter: 14 });
      }
    }
  }
}
// Belohnung nach einem Sieg (Stufe st des Weges key)
function mprLohn(p, key, st) {
  const S = mprState(p);
  const had = S.w[key] | 0;
  S.n++;
  const give = (gold, spl, kern) => {
    if (gold > 0) {
      p.gold += gold;
      ui.loot('Gold', gold, lootIconUrl('gold'), '#ffd96a');
    }
    if (spl > 0) giveSplinters(spl);
    if (kern > 0) {
      p.materials.aetherkern = (p.materials.aetherkern || 0) + kern;
      ui.loot('Ätherkern', kern, materialIconUrl('aetherkern'), MATERIAL_COLORS.aetherkern);
    }
  };
  if (st >= had) {
    S.w[key] = st + 1;
    const D = MPR.stufen[st];
    give(D.gold, D.spl, D.kern);
    if (st === 2) {
      S.tag[key] = mprHeute();
      ui.banner('Meisterprüfung bestanden!', `Titel: ${mprTitel(key)}`);
      ui.log(`Meisterprüfung bestanden · Titel: ${mprTitel(key)}`, 'level');
      for (const k of mprWaffenGeben(p, key)) ui.log(`Meisterwaffe für die Garderobe · ${gdName(gdLies(k))}`, 'level');
    } else {
      ui.banner('Stufe bestanden!', `Stufe ${st + 1} von 3`);
      ui.log(`Meisterprüfung · Stufe ${st + 1} von 3 bestanden`, 'level');
    }
    return;
  }
  ui.banner('Sieg!', 'Der Meister ist erneut besiegt');
  if (S.tag[key] !== mprHeute()) {
    S.tag[key] = mprHeute();
    give(MPR.wieder.gold, MPR.wieder.spl, 0);
    ui.log('Meisterprüfung · Der Meister ist erneut besiegt', 'level');
  } else ui.log('Meisterprüfung · Heute schon belohnt – morgen wieder.', 'info');
}
// Ende (statt pvpOnEnd: keine Rangpunkte, keine Siege und Niederlagen der Turnierarena)
function mprEnde(R, won, why) {
  const M = game.pvpMatch;
  const p = game.player;
  if (!M || M.id !== R.id || M.state === 'end') return;
  M.lastMsgAt = game.time;
  M.state = 'end';
  pvpRosterIn(M, abotRoster(R));
  const A = pvpSave(p);
  A.open = null;
  M.result = { w: won ? R.team : 'B', won, why, before: A.pts || 0, after: A.pts || 0 };
  M.returnAt = game.time + MPR.endShow;
  M.respawnAt = 0;
  if (p.dead) pvpRevive(4);
  pvpState.proxies.clear();
  pvpState.foes.length = 0;
  setTarget(null);
  const b = abot.bots[0];
  if (won) {
    if (typeof particles === 'function') {
      particles(p.x, feetY(p) - 6, { count: 30, color: ['#ffd34d', '#ffffff', '#ffe9a0'], angle: -Math.PI / 2, spread: 1, speed: [60, 180], life: [0.5, 0.9], size: [1.5, 3.2], drag: 1.8, jitter: 12 });
    }
    startSwing(p, 'pose', 0.7);
    try { if (typeof sfx !== 'undefined' && sfx.success) sfx.success(); } catch (err) { /* ohne Ton */ }
    mprLohn(p, R.mpr.key, R.mpr.st);
  } else {
    if (b && !b.dead) mprSag(b, 'Komm wieder, wenn du bereit bist.', 5);
    const grund = why === 'zeit' ? 'Die Zeit ist um.' : why === 'weg' ? 'Aufgegeben.' : 'Du bist gefallen.';
    ui.banner('Nicht bestanden', why === 'zeit' ? 'Die Zeit ist um' : 'Versuch es noch einmal');
    ui.log(`Meisterprüfung · Nicht bestanden · ${grund}`, 'warn');
  }
  saveGame();
  pvpHud();
}

// --- Haken in die Bot-Technik und die Turnierarena --------------------------------------------------------------------
if (typeof abotEnd === 'function') {
  const _mprAbotEnd = abotEnd;
  // eslint-disable-next-line no-global-assign
  abotEnd = function (R, w, why) {
    if (!R || !R.mpr) return _mprAbotEnd(R, w, why);
    if (R.state === 'end') return;
    R.state = 'end';
    for (const b of abot.bots) {
      if (b.chan) abotStopChan(b);
      if (b.cast) abotFx(b, b.cast.e, b.cast.u ? b.cast.u.e : null, { cx: 1 });
      b.cast = null;
      b.want = null;
    }
    // bestanden nur, wenn der Gegner fällt (bei abgelaufener Zeit zählt das Leben nicht)
    const won = !!w && w === R.team && why === 'sieg';
    R.won = won;
    mprEnde(R, won, why);
    abotSyncFigs();
  };
}
// Leben × hp der Stufe (abotStats rechnet den Faktor k schon ein)
if (typeof abotStats === 'function') {
  const _mprAbotStats = abotStats;
  // eslint-disable-next-line no-global-assign
  abotStats = function (b) {
    if (!b || !(b.mprHp > 0) || b.mprHp === 1) return _mprAbotStats(b);
    const fr = b.maxHp ? b.hp / b.maxHp : 1;
    _mprAbotStats(b);
    b.maxHp = Math.max(1, Math.round(b.maxHp * b.mprHp));
    b.st.maxHp = b.maxHp;
    if (!b.dead) b.hp = Math.max(1, Math.min(b.maxHp, Math.round(b.maxHp * fr)));
  };
}
// Schaden × Meisterzorn
if (typeof abotOut === 'function') {
  const _mprAbotOut = abotOut;
  // eslint-disable-next-line no-global-assign
  abotOut = function (b, mul, o) {
    return _mprAbotOut(b, b && b.mprDmg > 0 ? mul * b.mprDmg : mul, o);
  };
}
// aufräumen: Name der Art zurück
if (typeof abotCleanup === 'function') {
  const _mprCleanup = abotCleanup;
  // eslint-disable-next-line no-global-assign
  abotCleanup = function () {
    const r = _mprCleanup();
    if (!abot.run) mprRestore();
    return r;
  };
}
// selbst gehen: aufgeben ohne Rangpunkte
if (typeof pvpLeave === 'function') {
  const _mprPvpLeave = pvpLeave;
  // eslint-disable-next-line no-global-assign
  pvpLeave = function (why) {
    const M = game.pvpMatch;
    if (!M || !M.mpr) return _mprPvpLeave(why);
    const p = game.player;
    if (M.state !== 'end') ui.log('Meisterprüfung · Nicht bestanden · Aufgegeben.', 'warn');
    pvpSave(p).open = null;
    game.pvpMatch = null;
    pvpState.proxies.clear();
    pvpState.foes.length = 0;
    if (game.target && game.target.pvp) setTarget(null);
    if (p.dead) pvpRevive();
    if (why !== 'weg' || pvpInside(p)) pvpWarp(pvpReturnSpot());
    saveGame();
    pvpHud();
    abotCleanup();
  };
}
if (typeof pvpTick === 'function') {
  const _mprPvpTick = pvpTick;
  // eslint-disable-next-line no-global-assign
  pvpTick = function () {
    try { mprTick(); } catch (err) { console.warn('Meisterprüfung:', err); }
    return _mprPvpTick();
  };
}
// Anzeige im Kampf: Aufgeben statt Rangpunkte
if (typeof pvpHud === 'function') {
  const _mprPvpHud = pvpHud;
  // eslint-disable-next-line no-global-assign
  pvpHud = function () {
    const r = _mprPvpHud();
    const M = game.pvpMatch;
    const el = typeof pvpUi !== 'undefined' ? pvpUi.el : null;
    if (!el) return r;
    // „gegen Bots“ (arena-bots.js) passt hier nicht: per Stil ausgeblendet
    if (M && M.mpr) el.dataset.mpr = '1';
    else if (el.dataset.mpr) delete el.dataset.mpr;
    if (!M || !M.mpr || el.hidden) return r;
    const lb = el.querySelector('[data-pv="leave"]');
    if (lb && pvpUi.confirm && lb.dataset.mpr !== '1') {
      lb.textContent = 'Ja, aufgeben';
      lb.dataset.mpr = '1';
    }
    el.querySelectorAll('.info').forEach((x) => {
      if (/Rangkampf/.test(x.textContent)) x.textContent = 'Wer geht, besteht die Prüfung nicht.';
    });
    return r;
  };
}
// kein Rang-Stein am Gegner
if (typeof pvpLabelInfo === 'function') {
  const _mprLabel = pvpLabelInfo;
  // eslint-disable-next-line no-global-assign
  pvpLabelInfo = function (e) {
    const r = _mprLabel(e);
    if (r && e && e !== game.player && mprActive()) return Object.assign({}, r, { tier: null });
    return r;
  };
}

// --- Fenster beim Turniermeister ---------------------------------------------------------------------------------------
function mprCss() {
  if (document.getElementById('mprCss')) return;
  const st = document.createElement('style');
  st.id = 'mprCss';
  st.textContent =
    '.mpr-box{border:1px solid rgba(255,211,77,.35);border-radius:10px;padding:8px 10px;margin:6px 0 10px;background:rgba(255,211,77,.05)}' +
    '.mpr-weg{margin:2px 0 6px;color:#ffe2a0}.mpr-stufen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}' +
    '.mpr-stufe{border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:6px 7px;background:rgba(0,0,0,.25);font-size:12px;min-width:0}' +
    '.mpr-stufe b{display:block;color:#e8e0d0;font-size:13px;overflow-wrap:anywhere}.mpr-stufe small{display:block;color:#c8c0b0;margin-top:2px}' +
    '.mpr-stufe .mpr-st{font-weight:700;font-size:11px;letter-spacing:.2px;color:#9a9284}' +
    '.mpr-stufe.done{border-color:rgba(120,220,140,.5);background:rgba(120,220,140,.08)}.mpr-stufe.done .mpr-st{color:#8fe8a4}' +
    '.mpr-stufe.next{border-color:rgba(255,211,77,.7);background:rgba(255,211,77,.1)}.mpr-stufe.next .mpr-st{color:#ffd96a}' +
    '.mpr-stufe.zu{opacity:.62}.mpr-lohn{margin:7px 0 2px;font-size:12.5px;color:#ffe2a0}.mpr-los{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:7px}' +
    '#pvpHud[data-mpr="1"] .abot-tag{display:none}.mpr-los .hint-text{margin:0}.mpr-los .btn:disabled{opacity:.5;filter:grayscale(.6);cursor:not-allowed}@media (max-width:420px){.mpr-stufen{grid-template-columns:1fr}}';
  document.head.appendChild(st);
}
function mprHtml(p) {
  const key = mprKey(p);
  if (!key) return '';
  const S = mprState(p);
  const w = S.w[key] | 0;
  const W = MPR_WEG[key];
  const M = game.pvpMatch;
  const lohn = (D) => [D.gold ? `${mprDe(D.gold)} Gold` : '', D.spl ? `${D.spl} Seelensplitter` : '', D.kern ? `${D.kern} Ätherkern${D.kern > 1 ? 'e' : ''}` : ''].filter(Boolean).join(' · ');
  let h = '<h3>Meisterprüfung</h3><div class="mpr-box">' +
    '<p class="hint-text">Allein gegen die Meister deines Weges: Sie kämpfen mit denselben Fertigkeiten wie du. Besiege nacheinander Schüler, Geselle und Meister – ohne Rangpunkte und ohne Verlust.</p>' +
    `<p class="mpr-weg"><b>${mprWegName(key)}</b></p><div class="mpr-stufen">`;
  h += MPR.stufen.map((D, i) => {
    const done = w > i;
    const next = w === i;
    const name = i === 2 ? `${mprRolle(D, W.sex)} ${W.n}` : D.name;
    const st = done ? 'Bestanden' : next ? 'Nächster Gegner' : 'Gesperrt';
    return `<div class="mpr-stufe${done ? ' done' : next ? ' next' : ' zu'}"><span class="mpr-st">${st}</span><b>${name}</b><small>${lohn(D)}</small></div>`;
  }).join('') + '</div>';
  h += `<p class="mpr-lohn"><span>Meister:</span> <span>Meisterwaffe für die Garderobe</span> · <span>Titel: ${mprTitel(key)}</span></p>`;
  if (w >= 3) {
    h += `<p class="hint-text">${S.tag[key] === mprHeute() ? 'Heute schon belohnt – morgen wieder.' : `<span>Jeden Tag einmal:</span> <span>${mprDe(MPR.wieder.gold)} Gold · ${MPR.wieder.spl} Seelensplitter</span>`}</p>`;
  }
  const why = M ? '' : mprSperre(p);
  h += '<div class="mpr-los">';
  if (p.level < MPR.minLevel) h += `<p class="hint-text">Die Meisterprüfung öffnet sich ab Stufe ${MPR.minLevel}.</p>`;
  else if (!M) {
    h += `<button type="button" class="btn btn-primary" data-mpr="go" ${why ? 'disabled' : ''}>${w >= 3 ? 'Meister erneut fordern' : 'Antreten'}</button>`;
    if (why) h += `<p class="hint-text">${why}</p>`;
  }
  h += `<p class="hint-text"><span>Zeit je Kampf: ${Math.round(MPR.zeit / 60)} Minuten.</span> <span>Wer fällt, aufgibt oder die Halle verlässt, versucht es einfach noch einmal.</span></p>`;
  return h + '</div></div>';
}
function mprMasterExtras() {
  const body = $('npcBody');
  const p = game.player;
  if (!body || !p || !mprKey(p)) return;
  mprCss();
  const html = mprHtml(p);
  const tiers = body.querySelector('.pvp-tiers');
  const anchor = tiers && tiers.previousElementSibling && tiers.previousElementSibling.tagName === 'H3' ? tiers.previousElementSibling : null;
  if (anchor) anchor.insertAdjacentHTML('beforebegin', html);
  else body.insertAdjacentHTML('beforeend', html);
  const btn = body.querySelector('[data-mpr="go"]');
  if (btn) btn.addEventListener('click', () => { if (mprStart() && typeof pvpRefreshNpc === 'function') pvpRefreshNpc(); });
}
if (typeof pvpRenderMaster === 'function') {
  const _mprRenderMaster = pvpRenderMaster;
  // eslint-disable-next-line no-global-assign
  pvpRenderMaster = function () {
    _mprRenderMaster();
    try {
      mprMasterExtras();
    } catch (err) {
      console.warn('Meisterprüfung:', err);
    }
  };
}

// --- Erfolge und Titel (erfolge.js) ------------------------------------------------------------------------------------
if (typeof ERFOLGE !== 'undefined' && typeof ERFOLG_BY_ID !== 'undefined') {
  const add = (E) => {
    ERFOLGE.push(E);
    ERFOLG_BY_ID[E.id] = E;
  };
  const stufenSumme = (p) => Object.values(mprState(p).w).reduce((a, v) => a + v, 0);
  add({ id: 'mpr-erst', kat: 'Meisterprüfung', name: 'Prüfling', text: 'Bestehe eine Stufe der Meisterprüfung', need: 1, val: stufenSumme, pts: 5 });
  for (const key of Object.keys(MPR_WEG)) {
    const cls = key.split(':')[0];
    if (!CLASSES[cls] || !CLASSES[cls].paths[+key.split(':')[1]]) continue;
    add({
      id: mprErfId(key), kat: 'Meisterprüfung', name: `Meisterprüfung: ${mprWegName(key)}`, text: 'Besiege Schüler, Geselle und Meister dieses Weges',
      need: 3, val: (p) => mprState(p).w[key] | 0, pts: 25, titel: mprTitel(key), mprCls: cls
    });
  }
  add({
    id: 'mpr-gross', kat: 'Meisterprüfung', name: 'Großmeister', text: 'Bestehe die Meisterprüfung in jedem Weg deiner Klasse', need: 1,
    val: (p) => (CLASSES[p.classId] && CLASSES[p.classId].paths.every((x, i) => (mprState(p).w[p.classId + ':' + i] | 0) >= 3) ? 1 : 0), pts: 50, titel: 'Großmeister'
  });
}
// Erfolge-Seite: die Meisterprüfungen der anderen Klassen nicht zeigen (für diese Figur unerreichbar)
function mprOhneFremde(p, fn) {
  if (typeof ERFOLGE === 'undefined' || !p) return fn();
  const raus = [];
  for (let i = ERFOLGE.length - 1; i >= 0; i--) {
    const E = ERFOLGE[i];
    if (E.mprCls && E.mprCls !== p.classId) {
      raus.push([i, E]);
      ERFOLGE.splice(i, 1);
    }
  }
  try {
    return fn();
  } finally {
    for (let k = raus.length - 1; k >= 0; k--) ERFOLGE.splice(raus[k][0], 0, raus[k][1]);
  }
}
if (typeof CHAR_TABS_EXTRA !== 'undefined') {
  const T = CHAR_TABS_EXTRA.find((t) => t.id === 'erfolge');
  if (T && typeof T.html === 'function') {
    const h0 = T.html;
    T.html = (p) => mprOhneFremde(p, () => h0(p));
  }
}
