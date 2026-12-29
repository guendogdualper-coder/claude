'use strict';
// Zuhause, Teil 22: Säfte aus der eigenen Ernte (seit 16.68)
//   - Die Saftpresse (Bauen → Ressourcen, Modell in zuhause-presse.js) macht aus Obst, Gemüse, Milch und Honig neun Säfte. Antippen
//     öffnet die Karte: Saft wählen, pressen, trinken. Trinken geht auch überall aus dem Inventar.
//   - Ein Saft wirkt eine Stunde Spielzeit: Erfahrung, Intelligenz, Angriff, Leben, Gold … Immer nur einer, dazu passt eine Mahlzeit
//     (kochen.js). Im PvP helfen Säfte nicht.
//   - Fünf neue Gerichte mit Eiern, Milch und Honig (Bauernhof); alle Gerichte aus eigener Ernte wirken ebenfalls eine Stunde.
// Spielstand: p.koch.saft (Kennung), saftT (Sekunden), saftN (gepresst), saftRez { id: Anzahl }

const SAFT = { dauer: 3600 };
// zut wie in kochen.js; w Wirkung (int in Punkten, sonst Anteil); c Farbe; bild Früchte auf dem Schild; fl Flasche: 1 Kugel, 2 Kristall
const SAFT_REZEPTE = [
  { id: 'moehrensaft', name: 'Möhrensaft', kurz: 'Möhre', c: '#f0761e', zut: [['zutat', 'moehre', 3]], w: { xp: 0.08 }, r: 1, bild: ['moehre'] },
  { id: 'kraeuterlimo', name: 'Kräuterlimonade', kurz: 'Kräuter', c: '#86c440', zut: [['zutat', 'kraeuter', 3]], w: { regen: 0.003, mp: 0.1 }, r: 1, bild: ['kraeuter'] },
  { id: 'sonnenbeersaft', name: 'Sonnenbeersaft', kurz: 'Sonnenbeere', c: '#ffb01e', zut: [['zutat', 'sonnenbeere', 3]], w: { int: 15 }, r: 2, bild: ['sonnenbeere'] },
  { id: 'tomatensaft', name: 'Tomatensaft', kurz: 'Tomate', c: '#d8362a', zut: [['zutat', 'tomate', 3]], w: { atk: 0.04 }, r: 1, bild: ['tomate'] },
  { id: 'erdbeermilch', name: 'Erdbeermilch', kurz: 'Erdbeere', c: '#f79ab2', zut: [['zutat', 'erdbeere', 3], ['zutat', 'milch', 1]], w: { hp: 0.06 }, r: 2, bild: ['erdbeere'] },
  { id: 'kuerbispunsch', name: 'Kürbispunsch', kurz: 'Punsch', c: '#b9561c', zut: [['zutat', 'kuerbis', 2], ['zutat', 'honig', 1]], w: { def: 0.06, hp: 0.02 }, r: 2, bild: ['kuerbis'] },
  { id: 'goldmost', name: 'Goldmost', kurz: 'Goldmost', c: '#f6dc6a', zut: [['zutat', 'mais', 3], ['zutat', 'honig', 1]], w: { gold: 0.1 }, r: 2, bild: ['mais'] },
  { id: 'weisheitssaft', name: 'Saft der Weisheit', kurz: 'Weisheit', c: '#3d9be6', zut: [['zutat', 'sonnenbeere', 2], ['zutat', 'moehre', 2], ['zutat', 'honig', 1]], w: { xp: 0.12, int: 20 }, r: 3, bild: ['sonnenbeere', 'moehre'], fl: 1 },
  { id: 'seelennektar', name: 'Seelennektar', kurz: 'Nektar', c: '#a55cf0', zut: [['zutat', 'sonnenbeere', 2], ['zutat', 'erdbeere', 2], ['zutat', 'milch', 1], ['zutat', 'honig', 1]], w: { xp: 0.15, int: 25, gold: 0.1 }, r: 4, bild: ['sonnenbeere', 'erdbeere'], fl: 2 }
];
const SAFT_BY_ID = {};
for (const R of SAFT_REZEPTE) {
  SAFT_BY_ID[R.id] = R;
  // Verkaufswert etwas unter dem der Zutaten: Säfte sind zum Trinken da (oder für Freunde: Post, Auktionshaus)
  if (typeof FANG !== 'undefined') FANG[R.id] = { id: R.id, art: 'saft', name: R.name, form: 'saft', c: [R.c], bild: R.bild, fl: R.fl || 0, r: R.r, preis: Math.max(5, Math.round(R.zut.reduce((s, [, id, n]) => s + (FANG[id] ? FANG[id].preis : 10) * n, 0) * 0.9)) };
}
// Name der Wirkung und Art der Zahl: Nachkommastellen in Prozent, null = Punkte
const SAFT_WIRKUNG = [['xp', 'Erfahrung', 0], ['int', 'Intelligenz', null], ['atk', 'Angriff', 0], ['hp', 'Leben', 0], ['def', 'Verteidigung', 0], ['mp', 'Mana', 0], ['gold', 'Gold von Monstern', 0], ['regen', 'Lebensregeneration', 1]];
const saftText = (w) => SAFT_WIRKUNG.filter(([k]) => w[k]).map(([k, name, nk]) => `${name} ${nk == null ? '+' + w[k] : kochPct(w[k], nk)}`).join(' · ');
const saftTippText = (d) => { const R = d && SAFT_BY_ID[d.id]; return R ? `${saftText(R.w)} · 1 Stunde` : ''; };

// === Spielstand ============================================================================================================
function saftState(p) {
  const K = kochState(p || game.player);
  if (typeof K.saft !== 'string' || !SAFT_BY_ID[K.saft]) { K.saft = ''; K.saftT = 0; }
  K.saftT = anInt(K.saftT, 0, SAFT.dauer);
  if (!K.saftT) K.saft = '';
  K.saftN = anInt(K.saftN, 0, 1e9);
  if (!K.saftRez || typeof K.saftRez !== 'object') K.saftRez = {};
  return K;
}
const saftDa = (Z) => !!(Z && (Z.bau || []).some((e) => e[0] === 'presse'));
// was gerade wirkt: { R, t (Sekunden), min } oder null
function saftAktiv(p) {
  const K = p && p.koch;
  const R = K && K.saftT > 0 ? SAFT_BY_ID[K.saft] : null;
  return R ? { R, t: K.saftT, min: Math.ceil(K.saftT / 60) } : null;
}
const saftWirkung = (p) => { const A = saftAktiv(p); return A ? A.R.w : null; };

// === Pressen und Trinken ===================================================================================================
function saftPressen(id, mal = 1) {
  const p = game.player;
  const R = SAFT_BY_ID[id];
  if (!p || !R || p.dead) return '';
  if (typeof zbkEigen === 'function' && (zbkEigen() < 0 || !saftDa(zhState(p)))) return 'Dafür brauchst du eine Saftpresse.';
  const K = saftState(p);
  let n = 0;
  for (; n < mal; n++) {
    const b = kochBedarf(p, R, 1);
    if (!b) break;
    for (const z of b) fangTake(p, z.id, z.n);
  }
  if (!n) return 'Dafür fehlt noch etwas aus Garten oder Stall.';
  fangAdd(p, R.id, n);
  K.saftRez[R.id] = anInt(K.saftRez[R.id], 0, 1e9) + n;
  K.saftN += n;
  if (typeof saftStart === 'function') saftStart(R.c);
  anTon('block', { vol: 0.3, rate: 0.72 }, 'item');
  if (typeof later === 'function') later(0.5, () => anTon('wasser', { vol: 0.24, rate: 1.45, maxDur: 2.4 }));
  if (typeof ui !== 'undefined') ui.loot(R.name, n, fangIconUrl(R.id), fangFarbe(FANG[R.id]));
  if (typeof saveGame === 'function') saveGame();
  return n > 1 ? `Gepresst · ${n} × ${R.name}` : `Gepresst · ${R.name}`;
}
function saftTrinken(id) {
  const p = game.player;
  const R = SAFT_BY_ID[id];
  if (!p || !R || p.dead) return false;
  const K = saftState(p);
  // derselbe Saft wirkt noch fast die ganze Stunde: nicht vergeuden
  if (K.saft === id && K.saftT > SAFT.dauer - 120) {
    if (typeof ui !== 'undefined') ui.log(`${R.name} wirkt schon – noch ${Math.ceil(K.saftT / 60)} Minuten.`, 'info');
    return false;
  }
  if (!fangTake(p, id, 1)) return false;
  const alt = K.saft && K.saft !== id ? SAFT_BY_ID[K.saft] : null;
  K.saft = id;
  K.saftT = SAFT.dauer;
  game.stats = playerStats(p);
  anTon('wasser', { vol: 0.3, rate: 1.7, maxDur: 0.7 });
  anTon('heilung', { vol: 0.24, rate: 1.35 }, 'item');
  // Tropfen und Glanz in der Farbe des Safts
  if (typeof particles === 'function') {
    const y = (typeof feetY === 'function' ? feetY(p) : p.y) - 20;
    particles(p.x, y, { count: 12, color: [R.c, lighter(R.c, 0.35), '#ffffff'], angle: -Math.PI / 2, spread: 0.9, speed: [28, 80], life: [0.5, 0.95], size: [1.5, 2.7], drag: 2, jitter: 6 });
  }
  if (typeof ui !== 'undefined') {
    ui.banner(R.name, saftText(R.w) + ' · 1 Stunde');
    ui.log(`Getrunken · ${R.name} · ${saftText(R.w)} · 1 Stunde`, 'level');
    if (alt) ui.log(`Saft ersetzt · ${alt.name}`, 'info');
  }
  if (typeof saveGame === 'function') saveGame();
  return true;
}

// === Wirkung ===============================================================================================================
const saftImPvp = () => typeof hstImPvp === 'function' && hstImPvp();
if (typeof playerStats === 'function') {
  const _saftStats = playerStats;
  // eslint-disable-next-line no-global-assign
  playerStats = function (p) {
    const s = _saftStats.apply(this, arguments);
    const W = saftWirkung(p);
    if (!W || !s || saftImPvp()) return s;
    if (W.hp) { const add = Math.round(s.maxHp * W.hp); s.maxHp += add; s.bonusHp = (s.bonusHp || 0) + add; }
    if (W.def) s.def += Math.round(s.def * W.def);
    if (W.regen) s.regen += W.regen;
    if (W.gold) s.goldFind = (s.goldFind || 0) + W.gold;
    if (W.atk) {
      const k = 1 + W.atk;
      s.atk = Math.round(s.atk * k);
      if (s.wMax) { s.wMin = Math.round(s.wMin * k); s.wMax = Math.round(s.wMax * k); s.wAvg = Math.round((s.wAvg || 0) * k); }
      s.skillPower = (s.skillPower || s.atk * (s.skillDmg || 1)) * k;
    }
    if (W.int) {
      // zählt wie Statuspunkte (spieler.js), aber über deren Obergrenze hinaus: Ein Saft hilft auch, wenn die Klugheit voll ist
      const alt = s.skillDmg || 1;
      s.maxMp += W.int * 5;
      if (MAIN_ATTR[p.classId] === 'int') {
        s.skillDmg = (alt + W.int * MAIN_SKILL) * (1 + (W.int * MAIN_SKILL_FLAT) / Math.max(1, s.atk));
        s.basicDmg = (s.basicDmg || 0) + W.int * MAIN_BASIC;
        s.buffPower = (s.buffPower || 1) + W.int * MAIN_BUFF;
      } else s.skillDmg = alt + W.int * ATTR_PT.int;
      s.skillPower = ((s.skillPower || s.atk * alt) * s.skillDmg) / alt;
    }
    if (W.mp) s.maxMp += Math.round(s.maxMp * W.mp);
    return s;
  };
}
if (typeof gainXp === 'function') {
  const _saftGainXp = gainXp;
  // eslint-disable-next-line no-global-assign
  gainXp = function (amount) {
    const W = game.player ? saftWirkung(game.player) : null;
    if (W && W.xp && amount > 0) amount = Math.round(amount * (1 + W.xp));
    return _saftGainXp.call(this, amount);
  };
}
// Die Stunde läuft nur im Spiel (wie Mahlzeit und Erfahrungsring)
setInterval(() => {
  const p = typeof game !== 'undefined' ? game.player : null;
  if (!p || !game.running || document.hidden) return;
  try { saftHinweis(p); } catch (err) { anFehler(err); }
  const K = p.koch;
  if (!K || !(K.saftT > 0)) return;
  K.saftT = Math.max(0, K.saftT - 1);
  if (!K.saftT) {
    const R = SAFT_BY_ID[K.saft];
    K.saft = '';
    if (R && typeof ui !== 'undefined') ui.log(`Saft vorbei · ${R.name}`, 'info');
    game.stats = playerStats(p);
  } else if (K.saftT === 180 && typeof ui !== 'undefined') ui.log(`${SAFT_BY_ID[K.saft] ? SAFT_BY_ID[K.saft].name : 'Dein Saft'} wirkt noch 3 Minuten.`, 'info');
}, 1000);
// Einmal Bescheid sagen, sobald drei Möhren daliegen und noch keine Presse steht
function saftHinweis(p) {
  const Z = p.zuhause;
  if (!Z || Z.saftTipp || !Z.hs || Z.tut !== 9 || ZBK.an || !zaDaheim(p) || (typeof ZUL !== 'undefined' && ZUL)) return;
  if (saftDa(Z)) { Z.saftTipp = 1; return; }
  if (fangN(p, 'moehre') < 3) return;
  Z.saftTipp = 1;
  zhMsg('Neu unter „Bauen → Ressourcen“: die Saftpresse. Aus drei Möhren wird ein Saft, der eine Stunde mehr Erfahrung gibt.', 'level');
}

// === Symbol mit Restzeit in der Buff-Leiste (wie die Mahlzeit, kochen.js) ==================================================
const SAFT_BUFF = { el: null, key: '' };
function saftBuffTick() {
  const p = game.player;
  const list = document.getElementById('buffList');
  if (!p || !list) return;
  const A = saftAktiv(p);
  if (!A) {
    if (SAFT_BUFF.el && SAFT_BUFF.el.parentNode) SAFT_BUFF.el.remove();
    SAFT_BUFF.key = '';
    return;
  }
  if (!SAFT_BUFF.el) {
    SAFT_BUFF.el = document.createElement('div');
    SAFT_BUFF.el.className = 'buff-ico buff-saft';
    SAFT_BUFF.el.innerHTML = '<img alt=""><span></span>';
  }
  const el = SAFT_BUFF.el;
  if (el.parentNode !== list) { list.prepend(el); SAFT_BUFF.key = ''; }
  const pvp = saftImPvp();
  const key = A.R.id + '|' + A.min + (pvp ? 'p' : '');
  if (key !== SAFT_BUFF.key) {
    SAFT_BUFF.key = key;
    el.classList.toggle('ending', A.min <= 3);
    el.style.setProperty('--p', Math.min(1, A.t / SAFT.dauer).toFixed(3));
    const tr = (t) => (typeof trText === 'function' ? trText(t) : t);
    el.dataset.tip = [tr(A.R.name), tr(saftText(A.R.w)), tr(pvp ? 'im PvP ohne Wirkung' : `noch ${A.min} min`)].join('\n');
    const img = el.querySelector('img');
    if (img.dataset.id !== A.R.id) { img.dataset.id = A.R.id; img.src = fangIconUrl(A.R.id); img.alt = A.R.name; }
    el.querySelector('span').textContent = A.min + ' m';
  }
  const hud = document.getElementById('hud');
  if (hud && !hud.classList.contains('has-buffs')) hud.classList.add('has-buffs');
}
if (typeof ui !== 'undefined' && typeof ui.update === 'function') {
  const _saftUiUpdate = ui.update;
  ui.update = function () {
    const r = _saftUiUpdate.apply(this, arguments);
    try { saftBuffTick(); } catch (err) { anFehler(err); }
    return r;
  };
}

// === Karte der Saftpresse ==================================================================================================
// Gewählter Saft: zuletzt angetippt, sonst der erste, der sich pressen lässt, sonst einer aus dem Vorrat
function saftWahl(p) {
  return SAFT_BY_ID[zaK.saft] || SAFT_REZEPTE.find((R) => kochBedarf(p, R, 1)) || SAFT_REZEPTE.find((R) => fangN(p, R.id)) || SAFT_REZEPTE[0];
}
function saftZutaten(p, R) {
  return R.zut.map(([, id, n]) => { const da = fangN(p, id); return { id, n, da, ok: da >= n, name: FANG[id].name }; });
}
const saftVomHof = (L) => L.some((z) => !z.ok && typeof HOF !== 'undefined' && HOF.ware.includes(z.id));
// wie oft gleich hintereinander (höchstens fünfmal)
const saftOft = (p, R) => kochWieOft(p, R);
const saftUnter = (p) => { const A = saftAktiv(p); return A ? `${zhEsc(A.R.name)} wirkt noch <span data-za-live="sf"></span>` : 'Ein Saft wirkt eine Stunde'; };
function saftLive(p, set) {
  const A = saftAktiv(p);
  if (A) set('sf', A.min > 1 ? A.min + ' Minuten' : 'eine Minute');
}
function saftKarteHtml(p, Z, T) {
  saftCss();
  const R = saftWahl(p);
  const L = saftZutaten(p, R);
  const oft = saftOft(p, R);
  const da = fangN(p, R.id);
  const chip = (q) => {
    const n = fangN(p, q.id);
    return `<button type="button" class="za-chip sf-c${q === R ? ' an' : ''}${n || kochBedarf(p, q, 1) ? '' : ' zu'}" data-za="saft" data-c="${q.id}" title="${zhEsc(q.name)} · ${saftText(q.w)}" aria-label="${zhEsc(q.name)} · ${n} im Vorrat">` +
      `<img src="${fangIconUrl(q.id)}" alt=""><em>${zhEsc(q.kurz)}</em>${n ? `<b>${n}</b>` : ''}</button>`;
  };
  let tun = `<button type="button" class="za-k za-ja" data-za="pressen"${oft ? '' : ' disabled'}><span>Pressen</span></button>`;
  if (oft > 1) tun += zaKnopf('pressen5', `${oft}× pressen`, 'za-gold');
  if (da) tun += zaKnopf('trinken', `Trinken (${da})`, 'za-blau');
  tun += zaUmstellenKnopf(T);
  return zaKopfHtml(zaBildHtml('presse'), 'Saftpresse', '').replace('<small></small>', `<small>${saftUnter(p)}</small>`) +
    `<div class="sf-reihe">${SAFT_REZEPTE.map(chip).join('')}</div>` +
    `<div class="sf-wahl"><img src="${fangIconUrl(R.id)}" alt=""><div><b>${zhEsc(R.name)}</b><span>${saftText(R.w)}</span>` +
    `<div class="sf-zut">${L.map((z) => `<i class="${z.ok ? 'ok' : 'fehlt'}"><img src="${fangIconUrl(z.id)}" alt="">${z.n} × ${zhEsc(z.name)} <small>(${z.da})</small></i>`).join('')}</div></div></div>` +
    zaTunHtml(tun) +
    (oft ? '' : zaSatz(saftVomHof(L) ? 'Es fehlt noch etwas. Milch und Honig gibt der Bauernhof.' : 'Es fehlt noch etwas. Das wächst in deinen Beeten.', 'ruhig'));
}
// Mitte der Karte in Pixeln, wenn sie die Presse sonst verdecken würde (null: bleibt unten in der Mitte). Einmal je Öffnen bestimmt,
// damit die Karte beim Laufen nicht wandert
function saftKarteNeben(el, breit, unten) {
  if (!String(zaK.sel).startsWith('p|presse')) { zaK.saftOrt = null; return null; }
  const sig = [zaK.sel, innerWidth, innerHeight].join();
  if (zaK.saftOrt && zaK.saftOrt.sig === sig) return zaK.saftOrt.x;
  let x = null;
  const s = zbkEigen();
  const T = s < 0 ? null : zbkTeile(zhState(game.player)).find((q) => q.key === zaK.sel);
  const P = T && zaHuelle(zhRect(s), T.x, T.y, T.w, T.h, zaHoch(T));
  if (P && innerWidth >= 1000) {
    const x0 = Math.min(...P.map((q) => q[0])) - 16;
    const x1 = Math.max(...P.map((q) => q[0])) + 16;
    const y1 = Math.max(...P.map((q) => q[1]));
    const mitte = innerWidth / 2;
    const frei = (m) => m + breit / 2 <= x0 || m - breit / 2 >= x1;
    if (y1 > innerHeight - unten - el.offsetHeight && !frei(mitte)) {
      const rand = (id, sonst, k) => { const e = document.querySelector(id); const r = e && e.offsetWidth ? e.getBoundingClientRect() : null; return r ? r[k] : sonst; };
      const re = Math.min(x1 + breit / 2, rand('#btnChar', innerWidth, 'left') - 10 - breit / 2);
      const li = Math.max(x0 - breit / 2, rand('#zhHud', 0, 'right') + 10 + breit / 2);
      const zu = (m) => Math.max(0, Math.min(x1, m + breit / 2) - Math.max(x0, m - breit / 2));
      x = zu(re) <= zu(li) ? re : li;
    }
  }
  zaK.saftOrt = { sig, x };
  return x;
}
// Handy: erst alle neun Flaschen auf einen Blick, dann der gewählte Saft mit seinen Tasten
function saftHandyHtml(p, Z, T) {
  saftCss();
  if (zaK.seite !== 'saft') {
    return zhhKopf(T, `<div class="zhh-titel"><b>Saftpresse</b><small class="${saftAktiv(p) ? 'gruen' : ''}">${saftUnter(p)}</small></div>`) +
      `<div class="sf-gitter">${SAFT_REZEPTE.map((q) => {
        const n = fangN(p, q.id);
        return zhhTaste('saft', '', q.kurz, { cls: 'saat' + (n || kochBedarf(p, q, 1) ? '' : ' zu'), em: n ? '×' + n : '', bild: `<img alt="" src="${fangIconUrl(q.id)}">`, mehr: ` data-c="${q.id}"`, name: `${q.name} · ${saftText(q.w)} · ${n} im Vorrat` });
      }).join('')}</div>`;
  }
  const R = saftWahl(p);
  const L = saftZutaten(p, R);
  const oft = saftOft(p, R);
  const da = fangN(p, R.id);
  let t = zhhTaste('saftweg', 'zurueck', 'Säfte');
  t += zhhTaste('pressen', '', 'Pressen', { cls: oft ? 'gruen' : 'zu', bild: `<img alt="" src="${fangIconUrl(R.id)}">` });
  if (oft > 1) t += zhhTaste('pressen5', '', 'Pressen', { cls: 'gruen', em: oft + '×', bild: `<img alt="" src="${fangIconUrl(R.id)}">`, name: `${oft} Mal pressen` });
  if (da) t += zhhTaste('trinken', 'glas', 'Trinken', { cls: 'blau', em: '×' + da });
  return zhhTitel(R.name, saftText(R.w) + ' · 1 Stunde', 'gruen') +
    `<div class="sf-zut handy">${L.map((z) => `<i class="${z.ok ? 'ok' : 'fehlt'}"><img src="${fangIconUrl(z.id)}" alt="">${z.da}/${z.n}</i>`).join('')}</div>` + zhhReihe(t);
}
// Tasten der Karte (zaTun). true: erledigt, ein Text: Meldung unter der Karte
function saftTun(a, id) {
  const p = game.player;
  if (a === 'saft') {
    if (!SAFT_BY_ID[id]) return true;
    zaK.saft = id;
    zaK.saftArm = '';
    if (zhhKlein()) zaK.seite = 'saft';
    return true;
  }
  if (a === 'saftweg') { zaK.seite = ''; zaK.saftArm = ''; return true; }
  const R = saftWahl(p);
  zaK.saft = R.id;
  if (a === 'pressen') return saftPressen(R.id, 1);
  if (a === 'pressen5') return saftPressen(R.id, saftOft(p, R));
  // Trinken: Wirkt noch ein anderer, erst beim zweiten Tippen
  const A = saftAktiv(p);
  if (A && A.R !== R && A.t > 120 && !(zaK.saftArm === R.id && performance.now() < zaK.saftBis)) {
    zaK.saftArm = R.id;
    zaK.saftBis = performance.now() + 5000;
    return `${A.R.name} wirkt noch ${A.min} Minuten. Nochmal „Trinken“ ersetzt ihn.`;
  }
  zaK.saftArm = '';
  if (A && A.R === R && A.t > SAFT.dauer - 120) return `${R.name} wirkt schon – noch ${A.min} Minuten.`;
  return saftTrinken(R.id) ? `Getrunken · ${saftText(R.w)} für eine Stunde` : 'Davon hast du keinen mehr.';
}
function saftCss() {
  if (saftCss.da) return;
  saftCss.da = true;
  const st = document.createElement('style');
  st.textContent = `
#zaKarte .sf-reihe{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:8px}
#zaKarte .za-chip.sf-c{min-width:0;height:58px;padding:2px 1px 0}#zaKarte .za-chip.sf-c em{overflow:hidden;text-overflow:ellipsis}
#zaKarte .za-chip.sf-c.zu{filter:saturate(.45) brightness(.86)}#zaKarte .za-chip.sf-c.zu img{opacity:.62}
#zaKarte .za-chip.sf-c.an{border-color:#ffe27a;box-shadow:0 0 0 2px #ffe27a,0 2px 6px rgba(0,0,0,.4);filter:none}#zaKarte .za-chip.sf-c.an img{opacity:1}
#zaKarte .sf-wahl{display:flex;gap:9px;align-items:center;margin-top:8px;padding:6px 9px;border-radius:10px;background:rgba(0,0,0,.26)}
#zaKarte .sf-wahl>img{width:46px;height:46px;flex:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
#zaKarte .sf-wahl b{display:block;font-size:14.5px;color:#ffe6a0;line-height:1.15}#zaKarte .sf-wahl span{display:block;font-size:12.5px;font-weight:700;color:#c8f59a;line-height:1.25}
#zaKarte .sf-zut{display:flex;flex-wrap:wrap;gap:3px 5px;margin-top:3px}
#zaKarte .sf-zut i{display:inline-flex;align-items:center;gap:3px;padding:1px 7px 1px 3px;border-radius:9px;background:rgba(0,0,0,.34);font-style:normal;font-size:11.5px;font-weight:700;white-space:nowrap}
#zaKarte .sf-zut i img{width:19px;height:19px}#zaKarte .sf-zut i.ok{color:#b8f0a0}#zaKarte .sf-zut i.fehlt{color:#ffab98}#zaKarte .sf-zut small{font-weight:400;opacity:.8}
#zaKarte .sf-zut.handy{justify-content:center;margin:0;pointer-events:none}#zaKarte .sf-zut.handy i{background:rgba(18,12,6,.82);padding:2px 9px 2px 4px;font-size:12.5px}
#zaKarte .sf-gitter{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;width:338px;max-width:100%}
#zaKarte .sf-gitter .zhh-taste.saat,#zaKarte .sf-gitter .zhh-taste.saat.preis{width:62px;height:53px;padding:0 1px 4px}#zaKarte .sf-gitter .zhh-taste img{width:34px;height:34px}
#zaKarte .sf-gitter .zhh-taste.saat span{max-width:58px;font-size:10px}#zaKarte .sf-gitter .zhh-taste.zu{filter:saturate(.35) brightness(.8);opacity:.9}
#zaKarte.eng .sf-reihe{gap:3px;margin-top:6px}#zaKarte.eng .za-chip.sf-c{height:47px}#zaKarte.eng .sf-wahl{margin-top:6px;padding:4px 7px}#zaKarte.eng .sf-wahl>img{width:36px;height:36px}
.buff-ico.buff-saft img{border-radius:50%}`;
  document.head.appendChild(st);
}

// Zeichen für die Tasten am Handy
if (typeof ZHI !== 'undefined' && typeof zhiSvg === 'function') {
  ZHI.zurueck = zhiSvg('<path class="o" fill="#fff4dc" d="M4 24L22 7v10h22v14H22v10z"/><path class="hl" d="M9 23.500L19 14v6h22"/>');
  ZHI.glas = zhiSvg('<path class="o" fill="#e6f4fa" d="M10 12h28l-4 32H14z"/><path fill="#f58a28" d="M12.500 20h23l-2.700 22H15.200z"/><path fill="#ffc06a" d="M12.500 20h23l-.4 3.500H12.900z"/>' +
    '<path class="o" fill="none" stroke-width="5.5" d="M26 22L33 4l7-1"/><path fill="none" stroke="#e8574a" stroke-width="2.800" d="M26 22L33 4l7-1"/><path class="hl" d="M16.500 26l1.500 12"/>');
}
// Charakterfenster: Intelligenz aus dem Saft steht neben den eigenen Punkten
if (typeof ui !== 'undefined' && typeof ui.attrHtml === 'function') {
  const _saftAttrHtml = ui.attrHtml;
  ui.attrHtml = function (p) {
    const h = _saftAttrHtml.apply(this, arguments);
    const A = saftAktiv(p);
    if (!A || !A.R.w.int) return h;
    return h.replace(/(attr-card attr-int[\s\S]*?<b class="attr-val">[^<]*)<\/b>/, `$1 <em style="font-style:normal;font-size:.72em;color:#c8f59a" title="${zhEsc(A.R.name)}">+${A.R.w.int}</em></b>`);
  };
}

// === Fünf Gerichte vom Hof =================================================================================================
if (typeof KOCH_REZEPTE !== 'undefined' && typeof FANG !== 'undefined') {
  for (const R of [
    { id: 'ruehrei', name: 'Rührei mit Kräutern', stufe: 5, garten: 1, zut: [['zutat', 'ei', 2], ['zutat', 'kraeuter', 1]], w: { hp: 0.02, regen: 0.002 }, form: 'ruehrei', c: ['#ffd84a', '#6ab04a'] },
    { id: 'bauernfruehstueck', name: 'Bauernfrühstück', stufe: 25, garten: 1, zut: [['zutat', 'ei', 2], ['zutat', 'kartoffel', 2], ['zutat', 'zwiebel', 1]], w: { hp: 0.03, def: 0.03 }, form: 'spiegelei', c: ['#ffc02e', '#d8a04a'] },
    { id: 'pfannkuchen', name: 'Pfannkuchen mit Erdbeeren', stufe: 35, garten: 1, zut: [['zutat', 'ei', 2], ['zutat', 'milch', 1], ['zutat', 'erdbeere', 2]], w: { xp: 0.04, regen: 0.003 }, form: 'pfannkuchen', c: ['#e8b060', '#e0283a'] },
    { id: 'honigkuchen', name: 'Honigkuchen', stufe: 62, garten: 1, zut: [['zutat', 'ei', 2], ['zutat', 'milch', 1], ['zutat', 'honig', 1]], w: { xp: 0.05, def: 0.03 }, form: 'honigkuchen', c: ['#b8702a', '#f6b72c'] },
    { id: 'erntefestmahl', name: 'Erntefestmahl', stufe: 90, garten: 1, zut: [['zutat', 'ei', 3], ['zutat', 'milch', 1], ['zutat', 'honig', 1], ['zutat', 'kuerbis', 1], ['zutat', 'wildfleisch', 1]], w: { xp: 0.06, hp: 0.05, def: 0.04 }, form: 'erntemahl', c: ['#a5723f', '#e8822a'] }
  ]) {
    if (KOCH_BY_ID[R.id]) continue;
    KOCH_REZEPTE.push(R);
    KOCH_BY_ID[R.id] = R;
    FANG[R.id] = { id: R.id, art: 'mahl', name: R.name, form: R.form, c: R.c, r: R.stufe < 15 ? 1 : R.stufe < 40 ? 2 : R.stufe < 70 ? 3 : 4, preis: Math.round(15 + R.stufe * 1.5) };
  }
  KOCH_REZEPTE.sort((a, b) => a.stufe - b.stufe);
}

// === Bilder (64 × 64 wie die anderen Vorräte) ==============================================================================
if (typeof FANG_KUNST !== 'undefined' && typeof anOval === 'function') {
  // kleines Bild einer Zutat auf dem Schild
  const klein = (g, id, x, y, k) => {
    const d = FANG[id];
    if (!d || !FANG_KUNST[d.form]) return;
    g.save();
    g.translate(x - 32 * k, y - 32 * k);
    g.scale(k, k);
    FANG_KUNST[d.form](g, d);
    g.restore();
  };
  const weg = {
    // Flasche mit runden Schultern
    0: (g) => { g.beginPath(); g.moveTo(27, 15); g.lineTo(27, 21); g.bezierCurveTo(27, 28, 16.5, 27, 16.5, 37); g.lineTo(16.5, 51); g.quadraticCurveTo(16.5, 57, 22.5, 57); g.lineTo(41.5, 57); g.quadraticCurveTo(47.5, 57, 47.5, 51); g.lineTo(47.5, 37); g.bezierCurveTo(47.5, 27, 37, 28, 37, 21); g.lineTo(37, 15); g.closePath(); },
    // bauchige Flasche mit langem Hals
    1: (g) => { g.beginPath(); g.moveTo(28, 13); g.lineTo(28, 24); g.bezierCurveTo(15, 27, 12.5, 37, 13.5, 43.5); g.bezierCurveTo(15, 53, 22, 57, 32, 57); g.bezierCurveTo(42, 57, 49, 53, 50.5, 43.5); g.bezierCurveTo(51.5, 37, 49, 27, 36, 24); g.lineTo(36, 13); g.closePath(); },
    // geschliffener Kristall
    2: (g) => { g.beginPath(); g.moveTo(28, 15); g.lineTo(28, 22); g.lineTo(17, 31); g.lineTo(14, 43); g.lineTo(21, 56); g.lineTo(43, 56); g.lineTo(50, 43); g.lineTo(47, 31); g.lineTo(36, 22); g.lineTo(36, 15); g.closePath(); }
  };
  FANG_KUNST.saft = (g, d) => {
    const c = (d.c && d.c[0]) || '#f0761e';
    const fl = d.fl || 0;
    const U = AN_UMRISS;
    if (fl === 2) {
      const s = g.createRadialGradient(32, 37, 6, 32, 37, 26);
      s.addColorStop(0, 'rgba(214,160,255,.95)');
      s.addColorStop(1, 'rgba(160,90,240,0)');
      g.fillStyle = s;
      g.fillRect(0, 6, 64, 58);
    }
    anOval(g, 32, 57.5, 17, 4, 'rgba(0,0,0,.3)');
    weg[fl](g);
    g.fillStyle = '#e6f2f6';
    g.fill();
    // Saft bis zu den Schultern
    g.save();
    weg[fl](g);
    g.clip();
    const v = g.createLinearGradient(14, 24, 50, 58);
    v.addColorStop(0, lighter(c, 0.32));
    v.addColorStop(0.45, c);
    v.addColorStop(1, darker(c, 0.26));
    g.fillStyle = v;
    const y0 = fl === 1 ? 27 : 28;
    g.fillRect(8, y0, 48, 34);
    anOval(g, 32, y0, 15, 2.4, lighter(c, 0.5));
    if (fl === 2) {
      // Schliff
      g.strokeStyle = 'rgba(255,255,255,.55)';
      g.lineWidth = 1.2;
      for (const P of [[[28, 22], [25, 33], [21, 56]], [[36, 22], [39, 33], [43, 56]], [[17, 31], [25, 33], [39, 33], [47, 31]], [[14, 43], [23, 45], [41, 45], [50, 43]]]) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
      for (const [x, y, r] of [[27, 50, 1.5], [36, 38, 1.2], [31, 41, 1], [38, 51, 1.1]]) anOval(g, x, y, r, r, 'rgba(255,240,255,.95)');
    } else for (const [x, y, r] of [[23, 33, 1.3], [40, 31.5, 1], [42, 34.5, 0.8]]) anOval(g, x, y, r, r, 'rgba(255,255,255,.6)');
    g.restore();
    weg[fl](g);
    g.strokeStyle = U;
    g.lineWidth = 1.9;
    g.stroke();
    // Korken (Kristall: ein Edelstein), Schnur am Hals
    if (fl === 2) anPoly(g, [[27, 9], [32, 4.5], [37, 9], [36, 15.5], [28, 15.5]], '#e8ccff', U, 1.5);
    else {
      const h = fl === 1 ? 6 : 8;
      anPoly(g, [[27.5, h], [36.500, h], [37.2, h + 8], [26.8, h + 8]], '#c99a62', U, 1.5);
      anOval(g, 32, h, 4.6, 1.7, '#e2bb85', U, 1);
    }
    const ys = fl === 1 ? 19.5 : fl === 2 ? 18.5 : 19;
    anPoly(g, [[26, ys - 1.6], [38, ys - 1.6], [38, ys + 1.6], [26, ys + 1.6]], fl === 2 ? '#f0d070' : fl === 1 ? '#f0d070' : '#efe0b8', U, 0.9);
    // Schild mit der Frucht
    if (fl !== 2) {
      const b = fl === 1 ? [19, 45, 37, 51.5] : [18.500, 45.500, 36, 52.500];
      anPoly(g, [[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]]], '#fdf4dc', 'rgba(90,60,25,.75)', 1.1);
      const y = (b[2] + b[3]) / 2;
      const B = d.bild || [];
      if (B.length > 1) { klein(g, B[0], 26.4, y, 0.24); klein(g, B[1], 37.8, y, 0.24); } else if (B.length) klein(g, B[0], 32, y, 0.31);
    }
    // Glanz am Glas
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineCap = 'round';
    g.lineWidth = 2.200;
    g.beginPath();
    if (fl === 0) { g.moveTo(20, 34.500); g.quadraticCurveTo(21, 30, 24.500, 28); } else if (fl === 1) { g.moveTo(18.500, 36); g.quadraticCurveTo(20.500, 31, 25.500, 28.500); } else { g.moveTo(19.500, 33.500); g.lineTo(17.500, 42); }
    g.stroke();
  };
  // Pfanne von oben schräg
  const pfanne = (g) => {
    anOval(g, 30, 50, 24, 7, 'rgba(0,0,0,.3)');
    g.strokeStyle = AN_UMRISS;
    g.lineWidth = 7.5;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(47, 28); g.lineTo(58, 15); g.stroke();
    g.strokeStyle = '#8d5a30';
    g.lineWidth = 4.8;
    g.stroke();
    anOval(g, 29, 38, 24.500, 15.500, '#3c4048', AN_UMRISS, 1.8);
    anOval(g, 29, 36.500, 21.500, 12.500, '#565c67');
    anOval(g, 29, 37.500, 20.500, 11.500, '#2c2f36');
  };
  FANG_KUNST.ruehrei = (g) => {
    pfanne(g);
    for (const [x, y, rx, ry, f] of [[18, 38, 8, 5.500, '#f5c02a'], [38, 40, 8.500, 5.500, '#f5c02a'], [28, 42, 9, 5.500, '#eeb21e'], [25, 34, 9, 5.500, '#ffd84a'], [36, 34, 8, 5, '#ffd84a'], [30, 38, 8, 4.800, '#ffe476']]) anOval(g, x, y, rx, ry, f, 'rgba(150,90,10,.55)', 1);
    for (const [x, y, w] of [[20, 35, 0.4], [28, 33, -0.6], [36, 36, 0.8], [31, 41, 0.2], [23, 41, -0.4], [41, 40, 0.5]]) { g.save(); g.translate(x, y); g.rotate(w); anOval(g, 0, 0, 2.600, 1.200, '#5aa83a', 'rgba(20,60,10,.6)', 0.7); g.restore(); }
    anOval(g, 24, 32.500, 2.800, 1.200, 'rgba(255,255,240,.7)');
  };
  FANG_KUNST.spiegelei = (g) => {
    pfanne(g);
    for (const [x, y, w] of [[15, 34, 0.3], [20, 30, -0.4], [41, 31, 0.5], [45, 38, 0], [38, 45, -0.5], [15, 42, 0.6], [26, 46.500, 0]]) { g.save(); g.translate(x, y); g.rotate(w); anOval(g, 0, 0, 5, 3.600, '#e6b45a', 'rgba(110,60,10,.7)', 1); anOval(g, -1, -1, 2.200, 1.300, '#f8dc98'); g.restore(); }
    g.beginPath(); g.moveTo(18, 38); g.bezierCurveTo(17, 30, 26, 28, 31, 31); g.bezierCurveTo(38, 28, 45, 34, 41, 39); g.bezierCurveTo(41, 45, 32, 44, 29, 43.500); g.bezierCurveTo(22, 46, 17, 43, 18, 38); g.closePath();
    g.fillStyle = '#fffdf4'; g.fill(); g.strokeStyle = 'rgba(120,90,50,.7)'; g.lineWidth = 1.2; g.stroke();
    for (const [x, y] of [[25, 37], [35, 36.500]]) { anOval(g, x, y, 4.800, 3.800, '#ffb21e', 'rgba(150,80,0,.65)', 1); anOval(g, x - 1.500, y - 1.300, 1.600, 1, 'rgba(255,255,230,.9)'); }
  };
  FANG_KUNST.pfannkuchen = (g) => {
    anOval(g, 32, 52, 27, 7.500, '#f2f5f8', AN_UMRISS, 1.6);
    anOval(g, 32, 51, 21, 5, '#dbe3ea');
    for (let i = 0; i < 4; i++) {
      const y = 47 - i * 6;
      const x = 32 + (i % 2 ? 1 : -1);
      anOval(g, x, y, 20 - i * 0.6, 6.800, '#c07f34', AN_UMRISS, 1.500);
      anOval(g, x, y - 2, 19.200 - i * 0.6, 5.800, '#eebc6c', 'rgba(130,80,20,.5)', 0.9);
    }
    g.beginPath(); g.moveTo(19, 27); g.quadraticCurveTo(32, 19, 45, 27); g.quadraticCurveTo(48, 32, 44, 38); g.quadraticCurveTo(42, 40, 41, 35); g.quadraticCurveTo(36, 33, 33, 34); g.quadraticCurveTo(31, 42, 28, 39); g.quadraticCurveTo(27, 34, 22, 33); g.quadraticCurveTo(17, 32, 19, 27); g.closePath();
    g.fillStyle = '#f0a21e'; g.fill(); g.strokeStyle = 'rgba(130,70,0,.6)'; g.lineWidth = 1; g.stroke();
    klein(g, 'erdbeere', 32, 18.500, 0.5);
  };
  FANG_KUNST.honigkuchen = (g) => {
    anOval(g, 32, 51, 26, 6.500, 'rgba(0,0,0,.28)');
    anPoly(g, [[8, 34], [40, 42], [40, 55], [8, 46]], '#b06a28', AN_UMRISS, 1.6);
    anPoly(g, [[40, 42], [57, 31], [57, 43], [40, 55]], '#955420', AN_UMRISS, 1.6);
    anPoly(g, [[8, 34], [26, 23.500], [57, 31], [40, 42]], '#f2ae2c', AN_UMRISS, 1.6);
    g.fillStyle = '#f2ae2c';
    for (const [x, y, h] of [[13, 35, 5], [20, 37, 7.500], [29, 39, 5], [35, 40.500, 7]]) { g.beginPath(); g.moveTo(x - 2.500, y); g.lineTo(x + 2.500, y + 1.200); g.lineTo(x + 2, y + h); g.quadraticCurveTo(x, y + h + 2.500, x - 2, y + h - 0.5); g.closePath(); g.fill(); }
    for (const [x, y, w] of [[22, 32, 0.5], [32, 30, -0.3], [33, 36, 0.6], [44, 33, 0.1]]) { g.save(); g.translate(x, y); g.rotate(w); anOval(g, 0, 0, 4, 2.200, '#f7e2b4', 'rgba(110,60,10,.8)', 1); g.restore(); }
    g.strokeStyle = 'rgba(255,255,230,.8)'; g.lineWidth = 1.800; g.lineCap = 'round';
    g.beginPath(); g.moveTo(15, 32.500); g.lineTo(25, 26.800); g.stroke();
  };
  FANG_KUNST.erntemahl = (g) => {
    anOval(g, 32, 47, 28, 11, '#8d5a30', AN_UMRISS, 1.700);
    anOval(g, 32, 45.500, 25.500, 9, '#c08a50');
    klein(g, 'kuerbis', 20, 32, 0.62);
    klein(g, 'mais', 46, 31, 0.56);
    klein(g, 'wildfleisch', 36, 42, 0.56);
    klein(g, 'ei', 17, 47, 0.38);
    klein(g, 'honig', 52, 45, 0.4);
  };
}

// === Erfolge, Ratgeber, Tipps beim Laden ===================================================================================
if (typeof anErfolgeEintragen === 'function') {
  const zahl = (p) => (p.koch && Number.isFinite(p.koch.saftN) ? p.koch.saftN : 0);
  anErfolgeEintragen([
    { id: 'zhsaft1', kat: 'Angeln & Kochen', name: 'Frisch gepresst', text: 'Presse zu Hause deinen ersten Saft', need: 1, val: zahl, pts: 5 },
    { id: 'zhsaft2', kat: 'Angeln & Kochen', name: 'Saftladen', text: 'Presse {n} Säfte', need: 100, val: zahl, pts: 15 },
    { id: 'zhsaft3', kat: 'Angeln & Kochen', name: 'Einmal alles, bitte', text: 'Presse jeden der neun Säfte einmal', need: SAFT_REZEPTE.length, val: (p) => (p.koch && p.koch.saftRez ? SAFT_REZEPTE.filter((R) => p.koch.saftRez[R.id]).length : 0), pts: 20, titel: 'Saftmeister' }
  ]);
}
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push(
    {
      c: 'angeln', q: 'Wie mache ich Säfte?',
      a: () => 'Stell zu Hause eine Saftpresse auf (Bauen → Ressourcen) und tippe sie an: Saft wählen, „Pressen“, „Trinken“. Ein Saft wirkt eine Stunde Spielzeit, immer nur einer – eine Mahlzeit darf zusätzlich wirken. ' +
        SAFT_REZEPTE.map((R) => `<b>${R.name}</b> (${R.zut.map(([, id, n]) => `${n} × ${FANG[id].name}`).join(', ')}): ${saftText(R.w)}`).join('; ') + '. Trinken geht auch unterwegs im Inventar unter „Vorräte“. Im PvP helfen Säfte nicht.',
      k: 'saft saefte saftpresse presse trinken buff stunde erfahrung xp intelligenz moehre moehrensaft limonade nektar most milch honig'
    },
    {
      c: 'angeln', p: 2, q: 'Was bringt der Bauernhof?',
      a: () => `Ab Mainbase Stufe ${HOF.mb[0]} stellst du ihn unter Bauen → Ressourcen auf. Hühner legen Eier, Bienen machen Honig (ab Hofstufe 3), Kühe geben Milch (ab Hofstufe 5) – auch, wenn du nicht spielst. Das Lager fasst einen Tag. ` +
        'Tippe den Hof an, um alles einzusammeln oder ihn zu verbessern. Aus Eiern, Milch und Honig werden Säfte an der Saftpresse und Gerichte an der Kochstelle, die eine Stunde wirken. Händler kaufen sie auch.',
      k: 'bauernhof hof farm huhn huehner ei eier biene bienen honig kuh kuehe milch stall sammeln'
    }
  );
}
if (typeof MAPLOAD_TIPPS !== 'undefined' && typeof ZH !== 'undefined') {
  MAPLOAD_TIPPS.push(['', () => 'Drei Möhren aus deinem Garten werden an der Saftpresse zu einem Saft: eine Stunde lang mehr Erfahrung.', ZH.minLevel]);
  MAPLOAD_TIPPS.push(['', () => 'Auf dem Bauernhof liefern Hühner, Bienen und Kühe auch dann, wenn du gerade nicht spielst.', ZH.minLevel]);
}
