// Monsterbuch (seit 16.06, docs/monsterbuch.md): Jede Monsterart der offenen Welt hat eine Seite, die sich mit den
// eigenen Siegen füllt. Ab 10 Siegen ist sie aufgedeckt (Bild, Name, Stufe, Gebiet, Familie, Angriffsart), ab 100 ist man
// Kenner (+2 % Schaden gegen die Familie), ab 500 Meister (+4 % Schaden und +4 % Abwehr). Ein Kapitel ist eine Karte;
// bis Stufe 49 hat jede Seite (Licht, Schatten) ihre eigenen Karten mit gleich vielen Arten, ab Stufe 50 sind die Karten
// gemeinsam. Ein Kapitel mit allen Arten auf Meister schaltet einen Erfolg mit Titel frei (erfolge.js).
// Spielstand: p.mbuch = { k: { Art: Siege }, neu: neue Stufen seit dem letzten Blick ins Buch }.
// Gezählt werden nur die Arten selbst; der Bonus gilt für die ganze Familie: Arten, deren Aussehen (look) auf die Art
// zurückgeht (Instanzen, Turm, Riss) – nie gegen Bosse, Weltbosse, Seelensteine oder andere Spieler.

const MBUCH = { stufen: [10, 100, 500], kenner: 0.02, meister: 0.04, abwehr: 0.04 };
// Kapitel: Lichtkarte und Schattenkarte derselben Stufe oder eine gemeinsame Karte. Der Seelenhain (Map 17) hat nur
// Arten des Kristallabgrunds und darum kein eigenes Kapitel. Die Titel passen zu beiden Seiten.
const MBUCH_KAPITEL = [
  { id: 'wiesen', licht: 1, schatten: 11, titel: 'Wolfsbann' },
  { id: 'wald', licht: 4, schatten: 12, titel: 'Waldläufer' },
  { id: 'staub', licht: 5, schatten: 13, titel: 'Skorpionjäger' },
  { id: 'oede', licht: 6, schatten: 14, titel: 'Ogertöter' },
  { id: 'frost', licht: 7, schatten: 15, titel: 'Frostbezwinger' },
  { id: 'schlangen', licht: 2, schatten: 16, titel: 'Schlangenbändiger' },
  { id: 'moor', map: 8, titel: 'Moorwächter' },
  { id: 'klamm', map: 3, titel: 'Titanenbrecher' },
  { id: 'feuer', map: 9, titel: 'Drachentöter' },
  { id: 'abgrund', map: 10, titel: 'Abgrundwächter' },
  { id: 'kueste', map: 18, titel: 'Nebelläufer' },
  { id: 'himmel', map: 19, titel: 'Sonnenjäger' }
];
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('mbuch')) SAVE_FIELDS.push('mbuch');

function mbuchState(p) {
  p = p || game.player;
  if (!p.mbuch || typeof p.mbuch !== 'object') p.mbuch = {};
  const b = p.mbuch;
  if (!b.k || typeof b.k !== 'object') b.k = {};
  return b;
}
const mbuchStufe = (n) => (n >= MBUCH.stufen[2] ? 3 : n >= MBUCH.stufen[1] ? 2 : n >= MBUCH.stufen[0] ? 1 : 0);
const mbuchSeite = (p) => (typeof factionOf === 'function' ? factionOf(p) : 'licht');

// Kapitel einer Seite mit ihren Arten (einmal berechnet): erst die Arten des Tages, dann die Nachtarten, je nach Stufe.
// Eine Art steht nur im ersten Kapitel, in dem sie vorkommt (Nachtwesen gibt es auf mehreren Karten).
const MBUCH_CACHE = {};
function mbuchKapitel(seite) {
  if (MBUCH_CACHE[seite]) return MBUCH_CACHE[seite];
  const seen = new Set();
  const out = [];
  for (const K of MBUCH_KAPITEL) {
    const map = K.map || K[seite];
    const wm = WORLD_MAPS.find((w) => w.id === map);
    const zones = ZONES.filter((z) => z.map === map && z.groups);
    const arten = [];
    for (const nacht of [false, true]) {
      const teil = [];
      for (const z of zones) {
        for (const g of (nacht ? z.night : z.groups) || []) {
          const id = g[0];
          if (seen.has(id) || !MONSTER_TYPES[id]) continue;
          seen.add(id);
          teil.push({ id, zone: z.name, nacht });
        }
      }
      teil.sort((a, b) => MONSTER_TYPES[a.id].level - MONSTER_TYPES[b.id].level);
      arten.push(...teil);
    }
    // Name: das Gebiet, wenn die Karte nur eines hat (Sonnenwiesen statt der Stadt Kazehana), sonst die Karte
    const name = zones.length === 1 ? zones[0].name : wm ? wm.name : K.id;
    out.push({ K, map, name, levels: wm ? wm.levels : '', arten });
  }
  return (MBUCH_CACHE[seite] = out);
}
// alle Arten beider Seiten (für das Zählen und die Familien)
let MBUCH_ALLE = null;
function mbuchAlle() {
  if (MBUCH_ALLE) return MBUCH_ALLE;
  MBUCH_ALLE = new Set();
  for (const s of ['licht', 'schatten']) for (const k of mbuchKapitel(s)) for (const a of k.arten) MBUCH_ALLE.add(a.id);
  return MBUCH_ALLE;
}
// Familie einer Monsterart: die Art selbst, wenn sie im Buch steht, sonst die erste Buchart in ihrer Aussehen-Kette
const MBUCH_FAM = new Map();
function mbuchFamilie(typeId) {
  if (MBUCH_FAM.has(typeId)) return MBUCH_FAM.get(typeId);
  const alle = mbuchAlle();
  let id = typeId;
  let r = null;
  for (let n = 0; id && n < 8; n++) {
    if (alle.has(id)) { r = id; break; }
    const t = MONSTER_TYPES[id];
    if (!t || !t.look || t.look === id) break;
    id = t.look;
  }
  MBUCH_FAM.set(typeId, r);
  return r;
}
const mbuchBossArtig = (t) => !t || !!(t.boss || t.raid || t.raidBoss || t.crystal || t.weltboss || t.inst);
// Stufe im Buch gegen dieses Ziel (0 ohne Bonus)
function mbuchStufeGegen(m) {
  const p = typeof game !== 'undefined' ? game.player : null;
  if (!p || !p.mbuch || !p.mbuch.k || !m || m.isStone || m.duelProxy || !m.typeId) return 0;
  if (mbuchBossArtig(m.type || MONSTER_TYPES[m.typeId])) return 0;
  const f = mbuchFamilie(m.typeId);
  return f ? mbuchStufe(p.mbuch.k[f] | 0) : 0;
}
function mbuchSchaden(m) {
  const st = mbuchStufeGegen(m);
  return st >= 3 ? MBUCH.meister : st >= 2 ? MBUCH.kenner : 0;
}
const mbuchAbwehr = (m) => (mbuchStufeGegen(m) >= 3 ? MBUCH.abwehr : 0);
const mbuchPct = (v) => Math.round(v * 100) + ' %';

// Sieg über ein Monster (questEvent in quests.js, auch auf Mitspieler-Seite über rewardKill)
function mbuchSieg(m) {
  const p = game.player;
  if (!p || !m || m.isStone || m.duelProxy || !m.typeId || !mbuchAlle().has(m.typeId)) return;
  const b = mbuchState(p);
  const alt = b.k[m.typeId] | 0;
  b.k[m.typeId] = alt + 1;
  const st = mbuchStufe(alt + 1);
  if (st === mbuchStufe(alt)) return;
  b.neu = Math.min(99, (b.neu | 0) + 1);
  const name = MONSTER_TYPES[m.typeId].name;
  if (st === 1) ui.log(`Monsterbuch · Neue Seite · ${name}`, 'level');
  else if (st === 2) ui.log(`Monsterbuch · Kenner · ${name} · +${mbuchPct(MBUCH.kenner)} Schaden`, 'level');
  else {
    ui.log(`Monsterbuch · Meister · ${name} · +${mbuchPct(MBUCH.meister)} Schaden · +${mbuchPct(MBUCH.abwehr)} Abwehr`, 'level');
    ui.banner('Monsterbuch · Meister', name);
  }
}

// Zähler für die Erfolge (Kapitel der eigenen Seite)
const mbuchKapDerSeite = (i) => mbuchKapitel(mbuchSeite(typeof game !== 'undefined' ? game.player : null))[i];
function mbuchZaehl(p, stufe, arten) {
  const k = (p && p.mbuch && p.mbuch.k) || {};
  let n = 0;
  for (const a of arten) if (mbuchStufe(k[a.id] | 0) >= stufe) n++;
  return n;
}
const mbuchAlleArten = (p) => mbuchKapitel(mbuchSeite(p)).flatMap((K) => K.arten);

// --- Erfolge und Titel (erfolge.js) ----------------------------------------------------------------------------------
// Name und Anzahl der Arten hängen von der Seite ab (Sonnenwiesen oder Dämmerwiesen) – darum als Getter
if (typeof ERFOLGE !== 'undefined' && typeof ERFOLG_BY_ID !== 'undefined') {
  const add = (E) => {
    ERFOLGE.push(E);
    ERFOLG_BY_ID[E.id] = E;
  };
  add({ id: 'mbuch-seiten', kat: 'Monsterbuch', name: 'Erste Seiten', text: 'Decke {n} Seiten im Monsterbuch auf', need: 25, val: (p) => mbuchZaehl(p, 1, mbuchAlleArten(p)), pts: 10 });
  MBUCH_KAPITEL.forEach((K, i) => add({
    id: 'mbuch-' + K.id, kat: 'Monsterbuch', text: 'Bringe alle {n} Arten auf Meister', pts: i < 6 ? 20 : 30, titel: K.titel,
    get name() { return 'Monsterbuch · ' + mbuchKapDerSeite(i).name; },
    get need() { return mbuchKapDerSeite(i).arten.length || 1; },
    val: (p) => mbuchZaehl(p, 3, mbuchKapitel(mbuchSeite(p))[i].arten)
  }));
  add({
    id: 'mbuch-alle', kat: 'Monsterbuch', name: 'Das ganze Buch', text: 'Bringe alle {n} Arten deines Monsterbuchs auf Meister', pts: 100, titel: 'Meister des Monsterbuchs',
    get need() { return mbuchAlleArten(typeof game !== 'undefined' ? game.player : null).length || 1; },
    val: (p) => mbuchZaehl(p, 3, mbuchAlleArten(p))
  });
}

// --- Bonus im Kampf ----------------------------------------------------------------------------------------------------
// Schaden: wie „Stark gegen …“ (kindDmgBonus in hitMonster, nur die eigene Figur – Begleiter rechnen mit eigenen Werten)
if (typeof kindDmgBonus === 'function') {
  const _mbKind = kindDmgBonus;
  // eslint-disable-next-line no-global-assign
  kindDmgBonus = function (s, m) {
    const r = _mbKind.apply(this, arguments);
    if (!s || !m || typeof game === 'undefined' || s !== game.stats) return r;
    return r + mbuchSchaden(m);
  };
}
// Abwehr: zählt wie die Abwehr je Angriffsart (attackResist in damagePlayer, mit derselben Untergrenze); nur während
// damagePlayer für den Treffer eines Monsters (im PvP rechnet pvpIncoming selbst und ruft damagePlayer mit o.pvp)
let mbuchAngreifer = null;
if (typeof damagePlayer === 'function' && typeof attackResist === 'function') {
  const _mbDamage = damagePlayer;
  // eslint-disable-next-line no-global-assign
  damagePlayer = function (amount, attacker, o) {
    const vorher = mbuchAngreifer;
    mbuchAngreifer = attacker && attacker.type && !attacker.duelProxy && !(o && o.pvp) ? attacker : null;
    try {
      return _mbDamage.apply(this, arguments);
    } finally {
      mbuchAngreifer = vorher;
    }
  };
  const _mbResist = attackResist;
  // eslint-disable-next-line no-global-assign
  attackResist = function (s) {
    const r = _mbResist.apply(this, arguments);
    if (!mbuchAngreifer || !s || typeof game === 'undefined' || s !== game.stats) return r;
    return r + mbuchAbwehr(mbuchAngreifer);
  };
}

// --- Seite „Monsterbuch“ in der Sammlung (garderobe.js, SAMMLUNG_SEITEN) ---------------------------------------------
const MBUCH_UI = { kap: null };
function mbuchCss() {
  if (document.getElementById('mbuchCss')) return;
  const st = document.createElement('style');
  st.id = 'mbuchCss';
  st.textContent =
    '.mb-kopf{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;margin:2px 0 6px}.mb-kopf b{font:700 18px/1.2 system-ui,sans-serif;color:#ffd96a}' +
    '.mb-kopf span{font-size:12px;color:#c9c0ae}.mb-regel{margin:0 0 8px;font-size:12px;line-height:1.45;color:#b8ae9a}.mb-regel span{display:block}' +
    '.mb-kaps{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px}.mb-kaps button{font-size:12px;padding:4px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.14);' +
    'background:rgba(255,255,255,.04);color:#d8cfbf;cursor:pointer}.mb-kaps button.on{border-color:rgba(255,211,77,.6);background:rgba(255,211,77,.12);color:#ffe7a0}' +
    '.mb-kaps button.fertig{color:#ffd96a}.mb-kaps small{margin-left:5px;color:#9a917f}.mb-kap h3{margin:4px 0 2px}.mb-kap p{margin:0 0 8px;font-size:12px;color:#c9c0ae}' +
    '.mb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:6px}' +
    '.mb-k{position:relative;padding:6px 8px 7px;border-radius:9px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);font-size:11.5px;color:#c9c0ae;text-align:center}' +
    '.mb-k b{display:block;color:#e8e0d0;font-size:13px;margin-top:2px}.mb-k small{display:block;line-height:1.35}' +
    '.mb-bild{height:76px;display:flex;align-items:center;justify-content:center;border-radius:7px;background:radial-gradient(circle at 50% 60%,rgba(255,255,255,.08),rgba(0,0,0,0) 70%)}' +
    '.mb-bild img{width:76px;height:76px;object-fit:contain}.mb-bild img.weg{visibility:hidden}.mb-k.zu .mb-bild img{filter:brightness(0);opacity:.5}' +
    '.mb-k.zu b{color:#8a8172}.mb-st{display:inline-block;margin-top:3px;padding:1px 7px;border-radius:7px;font-size:11px;background:rgba(255,255,255,.07)}' +
    '.mb-k.s2{border-color:rgba(159,231,180,.4)}.mb-k.s2 .mb-st{color:#9fe7b4}.mb-k.s3{border-color:rgba(255,211,77,.55);background:rgba(255,211,77,.07)}.mb-k.s3 .mb-st{color:#ffd96a}' +
    '.mb-nacht{position:absolute;top:5px;right:7px;font-size:12px;opacity:.8}.mb-bon{color:#9fe7b4}' +
    '.mb-bar{position:relative;height:5px;margin-top:4px;border-radius:3px;background:rgba(0,0,0,.4);overflow:hidden}.mb-bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#8a5cff,#ffd34d)}';
  document.head.appendChild(st);
}
// Kapitel der Karte, auf der die Figur steht (sonst das erste noch nicht volle)
function mbuchKapHier(p, kaps) {
  const wm = typeof mapOfTile === 'function' && typeof TILE !== 'undefined' ? mapOfTile(p.x / TILE, p.y / TILE) : null;
  let i = wm ? kaps.findIndex((K) => K.map === wm.id) : -1;
  if (wm && wm.id === 17) i = kaps.findIndex((K) => K.map === 10);
  if (i >= 0) return i;
  i = kaps.findIndex((K) => mbuchZaehl(p, 3, K.arten) < K.arten.length);
  return i >= 0 ? i : 0;
}
function mbuchKarte(p, a) {
  const t = MONSTER_TYPES[a.id];
  const n = (mbuchState(p).k[a.id] | 0);
  const st = mbuchStufe(n);
  const ziel = MBUCH.stufen[st];
  const fmt = (v) => v.toLocaleString('de-DE');
  const bar = ziel ? `<div class="mb-bar"><i style="width:${((n / ziel) * 100).toFixed(1)}%"></i></div><small>${fmt(n)} / ${fmt(ziel)} Siege</small>` : `<small>${fmt(n)} Siege</small>`;
  const bild = `<div class="mb-bild"><img src="wiki/bilder/monster-${a.id}.webp" alt="" loading="lazy" decoding="async"></div>`;
  const nacht = a.nacht ? '<span class="mb-nacht" title="nur nachts">☾</span>' : '';
  if (!st) return `<div class="mb-k zu">${nacht}${bild}<b>???</b>${a.nacht ? '<small>nur nachts</small>' : ''}${bar}</div>`;
  const kind = typeof monsterTypeKind === 'function' && typeof MONSTER_KINDS !== 'undefined' ? MONSTER_KINDS[monsterTypeKind(a.id)] : null;
  const ak = typeof monsterAttackKind === 'function' ? monsterAttackKind({ type: t, typeId: a.id }) : 'm';
  const art = ak === 's' ? 'Magie' : ak === 'r' ? 'Fernkampf' : 'Nahkampf';
  const bon = st >= 3 ? `+${mbuchPct(MBUCH.meister)} Schaden · +${mbuchPct(MBUCH.abwehr)} Abwehr` : st >= 2 ? `+${mbuchPct(MBUCH.kenner)} Schaden` : '';
  return `<div class="mb-k s${st}">${nacht}${bild}<b>${escapeHtml(t.name)}</b><small>Stufe ${t.level}${kind ? ` · ${kind.name}` : ''} · ${art}</small>` +
    `<small>${escapeHtml(a.zone)}${a.nacht ? ' · nur nachts' : ''}</small>` +
    `<span class="mb-st">${st >= 3 ? 'Meister' : st >= 2 ? 'Kenner' : 'Entdeckt'}</span>${bon ? `<small class="mb-bon">${bon}</small>` : ''}${bar}</div>`;
}
function mbuchHtml(p) {
  mbuchCss();
  const b = mbuchState(p);
  b.neu = 0;
  const kaps = mbuchKapitel(mbuchSeite(p));
  if (MBUCH_UI.kap == null || !kaps[MBUCH_UI.kap]) MBUCH_UI.kap = mbuchKapHier(p, kaps);
  const cur = kaps[MBUCH_UI.kap];
  const alle = kaps.flatMap((K) => K.arten);
  const m = (K) => mbuchZaehl(p, 3, K.arten);
  const kopf = `<div class="mb-kopf"><b>Monsterbuch</b><span>Seiten ${mbuchZaehl(p, 1, alle)} / ${alle.length}</span>` +
    `<span>Kenner ${mbuchZaehl(p, 2, alle)}</span><span>Meister ${mbuchZaehl(p, 3, alle)}</span></div>` +
    `<p class="mb-regel"><span>Jede Monsterart hat eine Seite. Sie füllt sich mit deinen Siegen.</span>` +
    `<span>${MBUCH.stufen[0]} Siege: Seite aufgedeckt · ${MBUCH.stufen[1]}: Kenner, +${mbuchPct(MBUCH.kenner)} Schaden · ` +
    `${MBUCH.stufen[2]}: Meister, +${mbuchPct(MBUCH.meister)} Schaden und +${mbuchPct(MBUCH.abwehr)} Abwehr</span>` +
    `<span>Der Bonus gilt gegen die ganze Familie, auch in Instanzen, im Turm und im Riss – nicht gegen Bosse.</span>` +
    `<span>Ein Kapitel mit allen Arten auf Meister bringt einen Titel.</span></p>`;
  const knoepfe = `<nav class="mb-kaps">${kaps.map((K, i) => {
    const fertig = m(K) >= K.arten.length;
    return `<button type="button" data-mbkap="${i}" class="${i === MBUCH_UI.kap ? 'on' : ''}${fertig ? ' fertig' : ''}">${fertig ? '★ ' : ''}${escapeHtml(K.name)}<small>${m(K)}/${K.arten.length}</small></button>`;
  }).join('')}</nav>`;
  const done = typeof erfState === 'function' && !!erfState(p).done['mbuch-' + cur.K.id];
  const kap = `<div class="mb-kap"><h3>${escapeHtml(cur.name)} · ${escapeHtml(cur.levels)}</h3>` +
    `<p>Meister ${m(cur)} / ${cur.arten.length} · Titel: ${cur.K.titel}${done ? ' ★' : ''}</p>` +
    `<div class="mb-grid">${cur.arten.map((a) => mbuchKarte(p, a)).join('')}</div></div>`;
  return `<div class="mbuch">${kopf}${knoepfe}${kap}</div>`;
}
function mbuchBind(root) {
  if (!root) return;
  root.querySelectorAll('[data-mbkap]').forEach((el) => el.addEventListener('click', () => {
    MBUCH_UI.kap = +el.dataset.mbkap;
    ui.renderCharPanel();
  }));
  // Bilder kommen aus dem Wiki (wiki/bilder); ohne Netz oder in einer App ohne Wiki bleibt der Platz leer
  root.querySelectorAll('.mb-bild img').forEach((img) => {
    img.addEventListener('error', () => img.classList.add('weg'), { once: true });
  });
}
if (typeof SAMMLUNG_SEITEN !== 'undefined') {
  SAMMLUNG_SEITEN.push({ id: 'monsterbuch', label: 'Monsterbuch', html: mbuchHtml, bind: mbuchBind, dot: (p) => Math.min(99, (p && p.mbuch && p.mbuch.neu) | 0) });
}
