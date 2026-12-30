// Haustier-Expeditionen (seit 16.08, docs/haustier-expeditionen.md): Ein eigenes Haustier geht für 1, 4 oder 8 Stunden
// auf Expedition. Die Zeit läuft über die Uhr des Geräts weiter, auch wenn das Spiel zu ist. Zurück bringt es Gold,
// Seelensplitter und Monster-Teile für die eigene Ausrüstung, ab Stufe 45 manchmal Ätherkerne, auf Stufe 80 Juwelen und
// ganz selten ein Ei mit einem Haustier, das man noch nicht hat. Die Menge richtet sich nach der Stufe der Figur beim
// Losschicken, der Dauer und der Stufe des Tiers; jede Art bringt von einer Sache mehr (hexpArt). Unterwegs sammelt das
// Tier Erfahrung.
// Plätze: einer, ab 4 Haustieren zwei, ab 8 drei. Ein Tier auf Expedition lässt sich nicht rufen; das gerufene Tier
// verlässt einen beim Losschicken. Zurückrufen geht jederzeit, dann ohne Beute.
// Spielstand: p.hexp = { l: [{ id, h: Stunden, t0, t1: Start und Ende (ms), L: Stufe der Figur beim Start, s: Würfel }],
// n: abgeholte Expeditionen, e: gefundene Eier, tipp: Hinweis gezeigt }. Der Würfel steht schon beim Losschicken fest –
// Neuladen vor dem Abholen ändert die Beute nicht. Uhr zurückgestellt: Das Ende rückt höchstens auf die volle Dauer ab jetzt.
// Oberfläche: Reiter „Haustiere“ (haustiere.js) – Abschnitt „Expeditionen“ zwischen Steckbrief und Tieren, im Steckbrief
// die Knöpfe zum Losschicken, an Tieren auf Expedition „Unterwegs“ statt „Rufen“. Die Zahl am Reiter zählt fertige mit.

const HEXP = {
  minLevel: 10,
  // Dauer in Stunden; je Dauer: Beute-Einheiten, Chance auf einen Ätherkern (ab Stufe kernL), ein Juwel (ab juwelL),
  // ein Ei und Erfahrung für das Tier
  dauer: [1, 4, 8],
  einheit: [1, 3, 5],
  kern: [0.04, 0.15, 0.3], kernL: 45,
  juwel: [0.01, 0.04, 0.1], juwelL: 80,
  ei: [0.0015, 0.008, 0.02],
  ep: [50, 180, 320], eiEp: 400,
  // je Einheit: Gold × Grundgold eines Kills (killGoldBase: 3,5 × Stufe + 20), Seelensplitter, Monster-Teile (von–bis)
  gold: 30, spl: 1.5, teile: [2, 3],
  // ab so vielen Haustieren ein weiterer Platz
  plaetze: [0, 4, 8],
  // je Tierstufe über 1 +2,5 % (Stufe 20: × 1,475); Sonderbeute der Art (Splitter × 1,6, Ätherkern und Ei × 2)
  stufe: 0.025, art: 1.5, artSpl: 1.6
};
// Was eine Art unterwegs besser kann, nach ihrem Bonus (HST_BONI); alle anderen bringen mehr Monster-Teile
const HEXP_ART = { gold: 'gold', splitter: 'spl', stein: 'kern', boss: 'kern', ep: 'ep', tempo: 'ei' };
const HEXP_ART_TEXT = {
  gold: 'Bringt mehr Gold', spl: 'Bringt mehr Seelensplitter', kern: 'Findet öfter Ätherkerne',
  ep: 'Lernt unterwegs mehr', ei: 'Findet öfter ein Ei', teile: 'Bringt mehr Monster-Teile'
};
const HEXP_UI = { gemeldet: new Set(), zur: '' };
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('hexp')) SAVE_FIELDS.push('hexp');

// Ätherkerne gibt es erst ab Stufe 45 – darunter bringen ihre Finder Monster-Teile
function hexpArt(D, L) {
  const a = (D && HEXP_ART[D.bonus]) || 'teile';
  return a === 'kern' && L < HEXP.kernL ? 'teile' : a;
}
function hexpTon(id, o = {}, fb) {
  try {
    if (typeof sfxFiles !== 'undefined' && sfxFiles.play(id, o)) return;
    if (fb && typeof snd !== 'undefined') snd.player(fb, { vol: o.vol || 0.3 });
  } catch (err) { /* ohne Ton */ }
}
function hexpRnd(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Spielstand ------------------------------------------------------------------------------------------------------
function hexpState(p) {
  p = p || game.player;
  if (!p.hexp || typeof p.hexp !== 'object' || Array.isArray(p.hexp)) p.hexp = {};
  const X = p.hexp;
  X.n = Math.max(0, Math.floor(+X.n || 0));
  X.e = Math.max(0, Math.floor(+X.e || 0));
  if (!Array.isArray(X.l)) X.l = [];
  const H = hstState(p);
  const jetzt = Date.now();
  const ids = new Set();
  X.l = X.l.filter((e) => {
    if (!e || typeof e !== 'object' || !hstGueltig(e.id) || !H.own[e.id] || ids.has(e.id)) return false;
    if (!HEXP.dauer.includes(e.h) || !Number.isFinite(e.t0) || !Number.isFinite(e.t1)) return false;
    const lang = e.h * 3600e3;
    if (e.t1 - jetzt > lang) {
      e.t0 = jetzt;
      e.t1 = jetzt + lang;
    }
    e.L = Math.max(1, Math.min(MAX_LEVEL, Math.floor(+e.L || p.level || 1)));
    e.s = +e.s >>> 0;
    ids.add(e.id);
    return true;
  }).slice(0, HEXP.plaetze.length);
  // ein Tier auf Expedition ist nicht zugleich gerufen
  if (H.aktiv && X.l.some((e) => e.id === H.aktiv)) {
    H.aktiv = '';
    if (p === game.player && game.stats) game.stats = playerStats(p);
  }
  return X;
}
const hexpPlaetze = (p) => HEXP.plaetze.filter((n) => hstZahl(p) >= n).length;
const hexpUnterwegs = (p, id) => !!(p && p.hexp && Array.isArray(p.hexp.l) && p.hexp.l.some((e) => e && e.id === id));
const hexpFertig = (p, jetzt = Date.now()) => (p && p.hexp && Array.isArray(p.hexp.l) ? p.hexp.l.filter((e) => e && jetzt >= e.t1) : []);
function hexpRest(ms) {
  if (ms <= 0) return 'Zurück!';
  const min = Math.ceil(ms / 60000);
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h && m ? `noch ${h} Std. ${m} Min.` : h ? `noch ${h} Std.` : `noch ${m} Min.`;
}

// --- Beute -----------------------------------------------------------------------------------------------------------
// Monster-Teile, die die angelegte Ausrüstung beim Schmied als Nächstes braucht (ohne die Endboss-Teile legendärer
// Stücke und ohne fertig verstärkte Teile); braucht sie keine, die Teile der Gegenstandsstufe zur Stufe der Figur
function hexpTeileListe(p, L) {
  const ids = [];
  const eq = p.equipment || {};
  for (const slot of Object.keys(eq)) {
    const it = eq[slot];
    if (!it || (it.legend && it.raidMat) || !Number.isInteger(it.tier) || !ITEM_TIERS[it.tier] || (it.plus | 0) >= MAX_PLUS) continue;
    const m = upgradeMaterial(it);
    if (m && MOB_MATS[m.id] && !ids.includes(m.id)) ids.push(m.id);
  }
  if (ids.length) return ids;
  const T = UPGRADE_MAT_MONSTERS[Math.min(UPGRADE_MAT_MONSTERS.length - 1, rarityTierFor(L))] || [];
  return T.filter((id) => MOB_MATS[id]);
}
// Die Beute einer Expedition – aus ihrem Würfel, also beim selben Stand immer gleich. Alle Zufallszahlen werden vorweg
// gezogen, damit ein Ausgang die anderen nicht verschiebt.
function hexpBeute(p, e) {
  const D = HST_BY_ID[e.id];
  const i = Math.max(0, HEXP.dauer.indexOf(e.h));
  const u = HEXP.einheit[i];
  const L = e.L;
  const M = 1 + HEXP.stufe * (hstStufe(p, e.id) - 1);
  const art = hexpArt(D, L);
  const r = hexpRnd(e.s);
  const w = Array.from({ length: 12 }, () => r());
  // zufällig gerundet: 1,5 wird halb so oft 2 wie 1
  const rund = (x, k) => Math.floor(x) + (w[k] < x - Math.floor(x) ? 1 : 0);
  const R = { art, gold: 0, spl: 0, teile: [], kern: 0, juwel: '', ei: '', eiEp: 0, ep: 0 };
  R.gold = Math.round((killGoldBase(L) * HEXP.gold * u * M * (art === 'gold' ? HEXP.art : 1) * (0.85 + 0.3 * w[0])) / 10) * 10;
  R.spl = rund(HEXP.spl * u * M * (art === 'spl' ? HEXP.artSpl : 1), 1);
  const n = Math.round((HEXP.teile[0] + w[2] * (HEXP.teile[1] - HEXP.teile[0])) * u * M * (art === 'teile' ? HEXP.art : 1));
  const liste = hexpTeileListe(p, L);
  if (liste.length && n > 0) {
    const a = liste[Math.floor(w[3] * liste.length)];
    const rest = liste.filter((id) => id !== a);
    if (rest.length && n >= 4) {
      const na = Math.ceil(n * (0.5 + 0.2 * w[5]));
      R.teile.push([a, na], [rest[Math.floor(w[4] * rest.length)], n - na]);
    } else R.teile.push([a, n]);
  }
  if (L >= HEXP.kernL) R.kern = rund(HEXP.kern[i] * M * (art === 'kern' ? 2 : 1), 6);
  if (L >= HEXP.juwelL && typeof JUWEL !== 'undefined' && w[7] < HEXP.juwel[i] * M) {
    const arten = Object.keys(JUWEL.arten);
    R.juwel = arten[Math.floor(w[8] * arten.length)] + (w[11] < 0.25 ? '2' : '1');
  }
  if (w[9] < HEXP.ei[i] * (art === 'ei' ? 2 : 1)) {
    // ein Tier, das man noch nicht hat (keine Mini-Bosse und seit 16.96 nicht das Geschenk der vier Lager, ruf.js); hat
    // man alle, wird aus dem Ei Erfahrung für das Tier
    const frei = HAUSTIERE.filter((T) => T.art !== 'mini' && !T.start && !(T.fund && T.fund.art === 'ruf') && !hstHat(p, T.id));
    if (frei.length) R.ei = frei[Math.floor(w[10] * frei.length)].id;
    else R.eiEp = HEXP.eiEp;
  }
  R.ep = Math.round(HEXP.ep[i] * (art === 'ep' ? HEXP.art : 1)) + R.eiEp;
  return R;
}
// Erfahrung für ein bestimmtes Tier (hstEpGeben füttert nur das gerufene)
function hexpEp(p, id, pts) {
  if (!(pts > 0)) return 0;
  const h = hstState(p);
  const alt = hstEpVon(p, id);
  if (alt >= HST_EP_MAX) return 0;
  const neu = Math.min(HST_EP_MAX, Math.round((alt + pts) * 100) / 100);
  h.ep[id] = neu;
  const st = hstStufeAus(neu);
  if (st > hstStufeAus(alt)) hstAufstieg(p, id, st);
  return neu - alt;
}
function hexpGeben(p, e, R) {
  if (R.gold > 0) {
    p.gold += R.gold;
    ui.loot('Gold', R.gold, lootIconUrl('gold'), '#ffd96a');
  }
  if (R.spl > 0) giveSplinters(R.spl);
  for (const [id, n] of R.teile) if (n > 0) addMobMat(id, n, null);
  if (R.kern > 0) {
    p.materials.aetherkern = (p.materials.aetherkern || 0) + R.kern;
    ui.loot('Ätherkern', R.kern, materialIconUrl('aetherkern'), MATERIAL_COLORS.aetherkern);
  }
  if (R.juwel && typeof juwelAdd === 'function') juwelAdd(R.juwel, 1);
  hexpEp(p, e.id, R.ep);
  // das Ei: neues Tier mit eigenem Banner (hstGeben)
  if (R.ei) hstGeben(R.ei);
}

// --- Losschicken, Abholen, Zurückrufen ---------------------------------------------------------------------------------
function hexpSenden(id, h) {
  const p = game.player;
  if (!p || p.level < HEXP.minLevel || !HEXP.dauer.includes(h) || !hstHat(p, id)) return false;
  const X = hexpState(p);
  if (X.l.some((e) => e.id === id) || X.l.length >= hexpPlaetze(p)) return false;
  const jetzt = Date.now();
  X.l.push({ id, h, t0: jetzt, t1: jetzt + h * 3600e3, L: p.level, s: Math.floor(Math.random() * 4294967296) >>> 0 });
  const H = hstState(p);
  if (H.aktiv === id) {
    H.aktiv = '';
    if (game.stats) game.stats = playerStats(p);
  }
  ui.log(`Expedition · ${HST_BY_ID[id].name} · ${h} Std.`, 'info');
  saveGame();
  return true;
}
function hexpAbholen(id, still) {
  const p = game.player;
  if (!p) return null;
  const X = hexpState(p);
  const e = X.l.find((x) => x.id === id);
  if (!e || Date.now() < e.t1) return null;
  const R = hexpBeute(p, e);
  X.l = X.l.filter((x) => x !== e);
  X.n++;
  if (R.ei || R.eiEp) X.e++;
  const D = HST_BY_ID[id];
  ui.log(`Expedition zurück · ${D.name}` + (R.ei ? ' · Ein Ei!' : R.eiEp ? ` · Ein Ei! · +${R.eiEp} Erfahrung für das Tier` : ''), 'level');
  if (!R.ei && !still) ui.banner('Expedition zurück!', D.name);
  hexpGeben(p, e, R);
  hexpTon('beute', { vol: 0.35 });
  hexpTon('gold', { vol: 0.3 }, 'coin');
  saveGame();
  return R;
}
function hexpAlleAbholen() {
  const ids = hexpFertig(game.player).map((e) => e.id);
  let ei = false;
  for (const id of ids) {
    const R = hexpAbholen(id, true);
    if (R && R.ei) ei = true;
  }
  if (ids.length && !ei) ui.banner('Expeditionen zurück!', 'Alle Tiere sind wieder da.');
  return ids.length;
}
function hexpZurueckrufen(id) {
  const p = game.player;
  if (!p) return false;
  const X = hexpState(p);
  if (!X.l.some((e) => e.id === id)) return false;
  X.l = X.l.filter((e) => e.id !== id);
  ui.log(`Expedition abgebrochen · ${HST_BY_ID[id].name}`, 'info');
  saveGame();
  return true;
}
// Tiere auf Expedition lassen sich nicht rufen
if (typeof hstRufen === 'function') {
  const _hexpRufen = hstRufen;
  hstRufen = function (id) {
    if (hexpUnterwegs(game.player, id)) {
      ui.log('Dieses Tier ist auf Expedition.', 'warn');
      return false;
    }
    return _hexpRufen(id);
  };
}

// --- Meldung „zurück“, einmaliger Hinweis und Restzeit im offenen Fenster (einmal je Sekunde) ------------------------------
function hexpTick() {
  const p = typeof game !== 'undefined' ? game.player : null;
  if (!p || !game.running) return;
  if (p.level >= HEXP.minLevel && !(p.hexp && p.hexp.tipp)) {
    hexpState(p).tipp = 1;
    ui.log('Neu · Haustier-Expeditionen · Charakterfenster → Haustiere', 'info');
  }
  if (!p.hexp || !Array.isArray(p.hexp.l) || !p.hexp.l.length) return;
  hexpState(p);
  const jetzt = Date.now();
  let neu = 0;
  for (const e of p.hexp.l) {
    const k = e.id + ':' + e.t0;
    if (jetzt < e.t1 || HEXP_UI.gemeldet.has(k)) continue;
    HEXP_UI.gemeldet.add(k);
    neu++;
    ui.log(`Expedition zurück · ${HST_BY_ID[e.id].name} · Charakterfenster → Haustiere`, 'level');
  }
  if (neu) hexpTon('glocke', { vol: 0.3 }, 'coin');
  const pc = typeof $ === 'function' ? $('panelChar') : null;
  if (!pc || pc.hidden || ui.charTab !== 'haustiere') return;
  if (neu) {
    ui.renderCharPanel();
    return;
  }
  pc.querySelectorAll('[data-hexpbis]').forEach((el) => {
    const bis = +el.dataset.hexpbis;
    const t = hexpRest(bis - jetzt);
    if (el.dataset.t !== t) {
      el.dataset.t = t;
      el.textContent = t;
    }
    const bar = el.parentElement && el.parentElement.classList.contains('hst-bar') ? el.previousElementSibling : null;
    const von = +el.dataset.hexpvon;
    if (bar && bis > von) bar.style.width = (Math.max(0, Math.min(1, (jetzt - von) / (bis - von))) * 100).toFixed(1) + '%';
  });
}
setInterval(hexpTick, 1000);

// --- Reiter „Haustiere“ -------------------------------------------------------------------------------------------------
function hexpKarte(p, e, jetzt) {
  const D = HST_BY_ID[e.id];
  const da = jetzt >= e.t1;
  const anteil = Math.max(0, Math.min(1, (jetzt - e.t0) / (e.t1 - e.t0)));
  const zur = HEXP_UI.zur === e.id;
  return `<div class="hexp-k${da ? ' da' : ''}">` +
    `<span class="hst-bild"><span class="hst-rund"><img src="${hstBildUrl(D, false)}" alt=""></span><i class="hst-lv">${hstStufe(p, e.id)}</i></span>` +
    `<div class="hexp-info"><b>${D.name}</b><small>${e.h} Std.</small>` +
    `<span class="hst-bar${da ? ' voll' : ''}"><i style="width:${(anteil * 100).toFixed(1)}%"></i>` +
    `<em data-hexpbis="${e.t1}" data-hexpvon="${e.t0}" data-t="${hexpRest(e.t1 - jetzt)}">${hexpRest(e.t1 - jetzt)}</em></span>` +
    (da ? `<button type="button" class="mini-btn btn-primary" data-hexpab="${e.id}">Abholen</button>` :
      `<button type="button" class="mini-btn${zur ? ' scharf' : ''}" data-hexpzur="${e.id}">${zur ? 'Wirklich? Ohne Beute' : 'Zurückrufen'}</button>`) +
    '</div></div>';
}
function hexpListeHtml(p) {
  const X = hexpState(p);
  const plaetze = hexpPlaetze(p);
  const jetzt = Date.now();
  const fertig = X.l.filter((e) => jetzt >= e.t1).length;
  let s = '<div class="hexp"><h4 class="hst-gruppe"><span>Expeditionen</span>' +
    ` <small class="hexp-plaetze"><span>Plätze:</span> ${X.l.length} / ${plaetze}</small>` +
    (fertig > 1 ? ' <button type="button" class="mini-btn btn-primary" data-hexpalle>Alle abholen</button>' : '') + '</h4>' +
    '<p class="hst-hint">Schick ein Tier für 1, 4 oder 8 Stunden los – auch, wenn das Spiel zu ist. Zurück bringt es Gold, ' +
    'Seelensplitter und Monster-Teile für deine Ausrüstung, ab Stufe 45 manchmal Ätherkerne, auf Stufe 80 Juwelen und ganz selten ein Ei.</p>' +
    '<div class="hexp-grid">';
  for (const e of X.l) s += hexpKarte(p, e, jetzt);
  for (let k = X.l.length; k < HEXP.plaetze.length; k++) {
    s += k < plaetze ?
      '<div class="hexp-k leer"><span class="hexp-plus">+</span><div class="hexp-info"><b>Freier Platz</b><small>Wähle oben ein Tier und schick es los.</small></div></div>' :
      `<div class="hexp-k zu"><span class="hexp-plus">+</span><div class="hexp-info"><b>Gesperrt</b><small>Ab ${HEXP.plaetze[k]} Haustieren</small></div></div>`;
  }
  return s + '</div></div>';
}
// im Steckbrief: was die Art unterwegs besser kann, dazu Losschicken – oder der Stand der Expedition
function hexpSteckHtml(p, id) {
  if (p.level < HEXP.minLevel) return `<small class="hexp-voll">Expeditionen ab Stufe ${HEXP.minLevel}</small>`;
  const D = HST_BY_ID[id];
  const X = hexpState(p);
  const e = X.l.find((x) => x.id === id);
  let s = `<small class="hexp-art"><span>Auf Expedition:</span> <b>${HEXP_ART_TEXT[hexpArt(D, p.level)]}</b></small>`;
  if (e) {
    const jetzt = Date.now();
    s += `<span class="hexp-status"><b>Unterwegs</b> <span data-hexpbis="${e.t1}" data-hexpvon="${e.t0}" data-t="${hexpRest(e.t1 - jetzt)}">${hexpRest(e.t1 - jetzt)}</span></span>`;
    if (jetzt >= e.t1) s += `<button type="button" class="mini-btn btn-primary" data-hexpab="${id}">Abholen</button>`;
    return s;
  }
  const frei = X.l.length < hexpPlaetze(p);
  s += '<span class="hexp-go"><span>Losschicken:</span>' +
    HEXP.dauer.map((h) => `<button type="button" class="mini-btn" data-hexpgo="${id}" data-hexph="${h}"${frei ? '' : ' disabled'}>${h} Std.</button>`).join('') + '</span>';
  if (!frei) s += '<small class="hexp-voll">Alle Plätze sind belegt.</small>';
  else if (hstAktivId(p) === id) s += '<small class="hexp-voll">Dein gerufenes Tier verlässt dich dafür.</small>';
  return s;
}
// Einbau in die fertige Seite (nach hstHtml): Steckbrief, Abschnitt und „Unterwegs“ an den Karten
function hexpEinbauen(root) {
  const p = game.player;
  const box = root && root.querySelector('.hst');
  if (!p || !box) return;
  hexpCss();
  hexpState(p);
  box.querySelectorAll('[data-hstruf]').forEach((b) => {
    if (!hexpUnterwegs(p, b.dataset.hstruf)) return;
    const k = b.closest('.hst-karte');
    if (!k) {
      b.remove();
      return;
    }
    k.classList.add('hexp-weg');
    const s = document.createElement('span');
    s.className = 'hexp-badge';
    s.textContent = 'Unterwegs';
    b.replaceWith(s);
  });
  const info = box.querySelector('.hst-steck-info');
  const id = HST_UI.sicht;
  if (info && id && hstHat(p, id)) info.insertAdjacentHTML('beforeend', hexpSteckHtml(p, id));
  // unter Stufe 10 nur der Hinweis im Steckbrief
  const grid = box.querySelector('.hst-grid');
  if (grid && p.level >= HEXP.minLevel) grid.insertAdjacentHTML('beforebegin', hexpListeHtml(p) + '<h4 class="hst-gruppe">Haustiere</h4>');
}
function hexpBind(root) {
  root.querySelectorAll('[data-hexpgo]').forEach((b) => b.addEventListener('click', () => {
    if (hexpSenden(b.dataset.hexpgo, +b.dataset.hexph)) ui.renderCharPanel();
  }));
  root.querySelectorAll('[data-hexpab]').forEach((b) => b.addEventListener('click', () => {
    if (hexpAbholen(b.dataset.hexpab)) ui.renderCharPanel();
  }));
  root.querySelectorAll('[data-hexpalle]').forEach((b) => b.addEventListener('click', () => {
    if (hexpAlleAbholen()) ui.renderCharPanel();
  }));
  // Zurückrufen mit zweitem Klick (die Beute geht verloren)
  root.querySelectorAll('[data-hexpzur]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.hexpzur;
    if (HEXP_UI.zur !== id) HEXP_UI.zur = id;
    else {
      HEXP_UI.zur = '';
      hexpZurueckrufen(id);
    }
    ui.renderCharPanel();
  }));
}
if (typeof CHAR_TABS_EXTRA !== 'undefined') {
  const tab = CHAR_TABS_EXTRA.find((t) => t.id === 'haustiere');
  if (tab) {
    const bind0 = tab.bind;
    const dot0 = tab.dot;
    tab.bind = (root) => {
      hexpEinbauen(root);
      if (bind0) bind0(root);
      hexpBind(root);
    };
    tab.dot = (p) => (dot0 ? dot0(p) : 0) + hexpFertig(p).length;
  }
}
function hexpCss() {
  if (document.getElementById('hexpCss')) return;
  const st = document.createElement('style');
  st.id = 'hexpCss';
  st.textContent =
    '.hexp{margin:2px 0 4px}.hexp .hst-gruppe{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}' +
    '.hexp-plaetze{font-size:11.5px;font-weight:400;color:#c9b88a}.hexp-plaetze span{color:#c9b88a}' +
    '.hexp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:7px}' +
    '.hexp-k{display:flex;gap:10px;align-items:center;padding:7px 9px;border-radius:9px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12)}' +
    '.hexp-k.da{border-color:rgba(255,217,106,.65);box-shadow:0 0 10px rgba(255,210,100,.15) inset}' +
    '.hexp-k .hst-bild{width:56px;height:56px;flex:none;margin:0}.hexp-k .hst-rund img{display:block;width:100%;height:100%;object-fit:contain}' +
    '.hexp-k .hst-lv{min-width:19px;height:19px;font-size:10.5px;border-radius:10px}' +
    '.hexp-info{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;flex:1}' +
    '.hexp-info b{font-size:13px;color:#f0e6cc}.hexp-info small{font-size:11px;opacity:.8}.hexp-k .hst-bar{max-width:none}' +
    '.hexp-k.leer,.hexp-k.zu{border-style:dashed;background:rgba(255,255,255,.02)}.hexp-k.zu{opacity:.6}' +
    '.hexp-plus{display:grid;place-items:center;width:56px;height:56px;flex:none;box-sizing:border-box;border-radius:50%;' +
    'border:2px dashed rgba(201,163,90,.5);font:700 26px/1 system-ui,sans-serif;color:rgba(201,163,90,.8)}' +
    '.hexp-k.zu .hexp-plus{border-color:rgba(255,255,255,.2);color:rgba(255,255,255,.35)}' +
    '.hexp .mini-btn.btn-primary,.hexp-status~.mini-btn.btn-primary{background:linear-gradient(#d2ae66,#a9833d);color:#1b130a;border-color:#e5c582}' +
    '.hexp-k .mini-btn.scharf{border-color:rgba(255,120,90,.6);color:#ffb09a;background:rgba(255,90,60,.1)}' +
    '.hexp-go{display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin-top:4px;font-size:12px;color:#e8dcc0}' +
    '.hexp-go .mini-btn{margin-top:0}.hexp-go .mini-btn[disabled]{opacity:.45;cursor:default}' +
    '.hexp-art{color:#ffe2a0}.hexp-art b{color:#ffd96a}.hexp-voll{color:#c9b88a}' +
    '.hexp-status{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:3px;font-size:12.5px;color:#ffe2a0}.hexp-status b{color:#ffd96a}' +
    '.hexp-badge{margin-top:auto;font-size:11px;font-weight:700;padding:2px 9px;border-radius:8px;background:rgba(255,217,106,.14);' +
    'border:1px solid rgba(255,217,106,.45);color:#ffd96a}.hst-karte.hexp-weg .hst-rund{opacity:.55}';
  document.head.appendChild(st);
}

// --- Erfolge und Titel (erfolge.js) ----------------------------------------------------------------------------------
if (typeof ERFOLGE !== 'undefined' && typeof ERFOLG_BY_ID !== 'undefined') {
  const add = (E) => {
    ERFOLGE.push(E);
    ERFOLG_BY_ID[E.id] = E;
  };
  const reisen = (p) => hexpState(p).n;
  add({ id: 'hexp-1', kat: 'Haustiere', name: 'Erste Reise', text: 'Hole eine Expedition ab', need: 1, val: reisen, pts: 5 });
  add({ id: 'hexp-25', kat: 'Haustiere', name: 'Reiseleiter', text: 'Hole {n} Expeditionen ab', need: 25, val: reisen, pts: 15 });
  add({ id: 'hexp-100', kat: 'Haustiere', name: 'Weltenbummler', text: 'Hole {n} Expeditionen ab', need: 100, val: reisen, pts: 30, titel: 'Weltenbummler' });
  add({ id: 'hexp-ei', kat: 'Haustiere', name: 'Nestfund', text: 'Finde ein Ei auf einer Expedition', need: 1, val: (p) => hexpState(p).e, pts: 20, titel: 'Nesthüter' });
}
