'use strict';
// Zuhause Teil 19 (16.65, docs/zuhause.md): Wellen per Knopf.
// - Überfälle kommen nicht mehr von allein: Man öffnet „Wellen“, sucht sich eine aus und startet sie. Zur Wahl stehen alle
//   schon geschafften und die nächste. Wer mag, lässt sie weiter von selbst kommen (alle 30 Minuten, jede Stunde, alle zwei
//   Stunden; Z.wauto, am Anfang aus).
// - Größer statt stärker: Welle n bringt 12 + 4 × (n − 1) Plünderer (höchstens 150) in Gruppen, jede aus einer anderen
//   Richtung. Leben und Angriff bleiben in jeder Welle gleich – gut halb so viel Leben wie ein Monster draußen.
// - Acht Horden wechseln sich ab, ab Welle 9 kommen zwei zusammen. Die Zusammenstellung steht vorher fest (wlPlan), darum
//   zeigt das Fenster genau, wer kommt. Jede fünfte Welle bringt einen Anführer mit.
// - Lohn: Eine neue Welle zahlt am meisten, eine schon geschaffte nur noch wenig. Je Plünderer gibt es Erfahrung, Gold und
//   Beute nach seinem Leben, in großen Wellen weniger je Kopf (wlSatz): Wellen lassen sich beliebig oft starten, je Stunde
//   sollen sie etwa so viel bringen wie das Jagen draußen (480 Kills/h, docs/gold-beute.md) und nicht das Fünffache.
// Ablauf, Mauern und Host stehen weiter in zuhause-ueberfall.js.

const WL = {
  start: 12, mehr: 4, max: 150,       // Plünderer der ersten Welle, je Welle mehr, höchstens
  gruppe: 24,                         // je so viele Plünderer eine Gruppe mehr (mindestens zwei)
  pause: [15, 9, 0.15],               // Sekunden von einer Gruppe zur nächsten: am Anfang, mindestens, je Welle weniger
  takt: 0.22,                         // Sekunden zwischen zwei Plünderern einer Gruppe
  dauer: [240, 1.6],                  // Zeit für die Welle (s): fest, dazu je Plünderer
  warn: 5,                            // Countdown nach dem Knopf (s)
  leben: 0.55, kraft: 0.65,           // Leben und Angriff eines einfachen Plünderers (1: Monster draußen auf seiner Stufe)
  rolle: { mob: [1, 1], elite: [2, 1.3], leader: [5, 1.5] },
  zugleich: { pc: 40, handy: 32, niedrig: 28 },
  auto: [0, 30, 60, 120],             // Minuten, wenn sie von selbst kommen sollen (0: aus)
  lohn: { neu: 1.5, wieder: 0.2, satz: [0.12, 8.5] }, // Lohn der Welle beim ersten Mal, bei jeder Wiederholung; je Plünderer
  streifen: 200                       // so viele Wellen stehen höchstens zur Auswahl nebeneinander (Sterne lassen sich überall nachholen)
};
// ids: einfache Plünderer der Reihe nach (öfter genannt = öfter dabei)
const WL_HORDEN = [
  { name: 'Banditen', ids: ['bandit', 'bandit', 'banditschuetze', 'bandit'], elite: 'kellerwache', chef: 'oger' },
  { name: 'Wölfe', ids: ['wolf', 'wolf', 'wolf', 'alphawolf'], elite: 'warg', chef: 'braunbaer' },
  { name: 'Orks', ids: ['ork', 'ork', 'orkschamane', 'ork'], elite: 'orkberserker', chef: 'orkhauptmann' },
  { name: 'Spinnen', ids: ['waldspinne', 'hoehlenspinne', 'waldspinne', 'giftspinne'], elite: 'skorpion', chef: 'splitterspinne' },
  { name: 'Untote', ids: ['untoter', 'untoter', 'sumpfhexe', 'untoter'], elite: 'grabwaechter', chef: 'ghul' },
  { name: 'Wüstenbestien', ids: ['hyaene', 'skorpion', 'schakal', 'sandviper'], elite: 'klapperschlange', chef: 'riesenpython' },
  { name: 'Trolle', ids: ['trollkrieger', 'orkelite', 'trollkrieger'], elite: 'oger', chef: 'minotaurus' },
  { name: 'Dämonen', ids: ['daemon', 'hoellenhund', 'daemon', 'harpyie'], elite: 'feuerdaemon', chef: 'lavagolem' }
];
const wlArt = (id) => (typeof MONSTER_TYPES !== 'undefined' && MONSTER_TYPES[id] && !MONSTER_TYPES[id].boss ? id : 'bandit');
const wlZahl = (n) => Math.min(WL.max, WL.start + WL.mehr * (n - 1));
const wlDauer = (N) => Math.round(WL.dauer[0] + WL.dauer[1] * N);
const wlZugleich = () => (typeof WAECHTER !== 'undefined' && WAECHTER ? WL.zugleich.pc : opts.graphics === 'niedrig' ? WL.zugleich.niedrig : input.touchUi ? WL.zugleich.handy : WL.zugleich.pc);

// === Wer kommt in Welle n? =================================================================================================
// → { n, N, name, gruppen: [{ name, wer: [[Art, Rolle], …] }], arten: [{ id, rolle, zahl }] } – ohne Zufall, damit das Fenster
// genau das zeigt, was später aus dem Wald kommt
const WL_PLAENE = new Map();
function wlPlan(n) {
  n = Math.max(1, Math.min(999, n | 0));
  if (WL_PLAENE.has(n)) return WL_PLAENE.get(n);
  const H = WL_HORDEN.length;
  const i = (n - 1) % H;
  const A = WL_HORDEN[i];
  let B = null;
  if (n > H) {
    const j = (i + 2 + Math.floor((n - 1) / H)) % H;
    B = WL_HORDEN[j === i ? (j + 1) % H : j];
  }
  const N = wlZahl(n);
  const chefs = n % 5 ? 0 : n >= 30 ? 3 : n >= 15 ? 2 : 1;
  const elite = n < 3 ? 0 : Math.min(12, Math.floor(n / 3));
  const G = 2 + Math.floor(N / WL.gruppe);
  const gruppen = [];
  let rest = N - chefs;
  for (let g = 0; g < G; g++) {
    const zahl = Math.ceil(rest / (G - g));
    rest -= zahl;
    // jede dritte Gruppe stellt die zweite Horde
    const Q = B && g % 3 === 1 ? B : A;
    const wer = Array.from({ length: zahl }, (_, j) => [wlArt(Q.ids[j % Q.ids.length]), 'mob']);
    const E = Math.floor((elite * (g + 1)) / G) - Math.floor((elite * g) / G);
    for (let e = 0; e < E; e++) wer[Math.min(zahl - 1, Math.floor(((e + 0.5) * zahl) / E))] = [wlArt(Q.elite), 'elite'];
    gruppen.push({ name: Q.name, chef: Q.chef, wer });
  }
  // Anführer: mit der zweiten Gruppe, ab Welle 15 noch einer mit der letzten, ab 30 einer in der Mitte
  for (let k = 0; k < chefs; k++) {
    const g = gruppen[k === 0 ? 1 : k === 1 ? G - 1 : Math.floor(G / 2)];
    g.wer.push([wlArt(g.chef), 'leader']);
  }
  const zaehl = new Map();
  for (const g of gruppen) for (const [id, rolle] of g.wer) {
    const k = rolle + ':' + id;
    if (!zaehl.has(k)) zaehl.set(k, { id, rolle, zahl: 0 });
    zaehl.get(k).zahl++;
  }
  const rang = { mob: 0, elite: 1, leader: 2 };
  const P = { n, N, name: B ? `${A.name} und ${B.name}` : A.name, bild: wlArt(A.ids[0]), chef: chefs > 0, gruppen,
    arten: [...zaehl.values()].sort((a, b) => rang[a.rolle] - rang[b.rolle] || b.zahl - a.zahl) };
  WL_PLAENE.set(n, P);
  return P;
}
// Leben und Angriff im Vergleich zu einem Monster draußen; zähe Arten (Trolle, Oger) nur etwas zäher
const wlLeben = (id, rolle) => WL.leben * Math.pow((MONSTER_TYPES[id] && MONSTER_TYPES[id].hpMul) || 1, 0.4) * WL.rolle[rolle][0];
const wlKraft = (id, rolle) => WL.kraft * Math.pow((MONSTER_TYPES[id] && MONSTER_TYPES[id].atkMul) || 1, 0.5) * WL.rolle[rolle][1];
const wlStufe = (lvl) => Math.max(1, lvl - 2);
const wlSeiten = (n) => (n < 2 ? 1 : n < 4 ? 2 : n < 7 ? 3 : 4);

// Beim Host: die Plünderer der Welle mit Zeit und Seite (R.queue). Jede Gruppe kommt geballt von einer Seite, große noch von
// einer zweiten
function zuWelleBauen(R) {
  const P = wlPlan(R.n);
  const alle = ['S', 'W', 'E', 'N'].filter((k) => R.spawns[k]);
  if (!alle.length) return false;
  const dirs = [alle[0], ...alle.slice(1).sort(() => Math.random() - 0.5)].slice(0, Math.min(wlSeiten(R.n), alle.length));
  R.dirs = dirs;
  const pause = Math.max(WL.pause[1], WL.pause[0] - WL.pause[2] * R.n);
  R.gruppen = P.gruppen.map((G, g) => {
    const d1 = dirs[g % dirs.length];
    const d2 = dirs[(g + 1) % dirs.length];
    const beide = dirs.length > 1 && G.wer.length >= 10;
    G.wer.forEach(([type, role], j) => {
      R.queue.push({ at: R.t0 + 1 + g * pause + j * WL.takt, type, role, g, dir: beide && j % 3 === 2 && role !== 'leader' ? d2 : d1 });
    });
    return { zahl: G.wer.length, name: G.name, dirs: beide ? [d1, d2] : [d1] };
  });
  R.queue.sort((a, b) => a.at - b.at);
  R.gesamt = R.queue.length;
  R.dauer = wlDauer(R.gesamt);
  return true;
}
// die erste Figur einer Gruppe bricht aus dem Wald: dem Besitzer sagen, wer von wo kommt
function wlGruppe(R, g) {
  if (R.gAn != null && g <= R.gAn) return;
  R.gAn = g;
  const G = R.gruppen && R.gruppen[g];
  if (G && g > 0) zuHostSagen(R, { k: 'zug', s: R.s, i: g + 1, von: R.gruppen.length, z: G.zahl, h: G.name, d: G.dirs });
}

// === Lohn ==================================================================================================================
function wlLohn(p, w, neu) {
  const lv = wlStufe(p.level);
  const st = monsterStats(lv);
  const k = neu ? WL.lohn.neu : WL.lohn.wieder;
  return {
    gold: Math.round((((st.gold[0] + st.gold[1]) / 2) * (4 + 1.5 * w) + 3 * lv) * k),
    xp: Math.max(1, Math.round(st.xp * (3 + w) * (typeof MOB_XP_MUL !== 'undefined' ? MOB_XP_MUL : 1) * k))
  };
}
// Plünderer sind schwächer als Monster draußen, dafür viele: Erfahrung, Gold und Beute im Verhältnis zu ihrem Leben. Mitspieler
// kennen die Rolle nicht, ihr Leben schon – auf dem Grundstück gibt es sonst keine Monster
const wlPluenderer = (m) => !!m && !m.isStone && !!m.type && (m.zuR || m.zone === ZH_ZONE || zhSlotAt(m.x, m.y) >= 0);
const wlAnteil = (m) => Math.max(0.2, Math.min(4, m.maxHp / Math.max(1, monsterStats(m.level).maxHp)));
// N Plünderer in der Welle: je mehr, desto weniger je Kopf (Gäste kennen die Zahl seit 16.95; wer sie nicht kennt: eine mittlere Welle)
const wlSatz = (N) => Math.min(1, WL.lohn.satz[0] + WL.lohn.satz[1] / Math.max(1, N));
const wlBeute = { k: 0 };
if (typeof rewardKillInner === 'function') {
  const _wlKill = rewardKillInner;
  // eslint-disable-next-line no-global-assign
  rewardKillInner = function (m) {
    if (!wlPluenderer(m)) return _wlKill.apply(this, arguments);
    const L = ZUL || zuGastUeb();
    const k = wlAnteil(m) * wlSatz((L && L.gesamt) || 40);
    m.xp = Math.max(1, Math.round(monsterStats(m.level).xp * k));
    wlBeute.k = k;
    try {
      return _wlKill.apply(this, arguments);
    } finally {
      wlBeute.k = 0;
    }
  };
  const _wlGold = killGoldRoll;
  // eslint-disable-next-line no-global-assign
  killGoldRoll = function () {
    const r = _wlGold.apply(this, arguments);
    if (wlBeute.k && r.gold > 0) r.gold = Math.max(1, Math.round(r.gold * Math.min(3, wlBeute.k)));
    return r;
  };
  // Splitter und Ausrüstung: seltener, so wie es ihrem Leben entspricht
  const _wlSplitter = giveSplinters;
  // eslint-disable-next-line no-global-assign
  giveSplinters = function () {
    if (wlBeute.k && Math.random() > wlBeute.k) return undefined;
    return _wlSplitter.apply(this, arguments);
  };
  const _wlRoll = rollLoot;
  // eslint-disable-next-line no-global-assign
  rollLoot = function () {
    if (wlBeute.k && Math.random() > wlBeute.k) return undefined;
    return _wlRoll.apply(this, arguments);
  };
}

// === Starten, abbrechen, von selbst ========================================================================================
// WLB.n: gewählte Welle (0: die nächste)
const WLB = { el: null, an: false, n: 0, key: '', strKey: '', druck: 0, ruf: null };
const wlNaechste = (Z) => Z.welle || 1;
const wlWahl = (Z) => (WLB.n >= 1 && WLB.n <= wlNaechste(Z) ? WLB.n : wlNaechste(Z));
// Was hält die Welle auf? '' oder ein Satz
function wlSperre(p, Z, s) {
  if (!p || !Z) return 'Gerade geht es nicht.';
  if (ZUL) return 'Es läuft schon eine Welle.';
  if (!Z.hs) return 'Baue zuerst deine Mainbase.';
  if (p.dead) return 'Steh erst wieder auf.';
  if (!zuIstMein(p, s)) return 'Dafür musst du zu Hause sein.';
  return '';
}
function wlStarten(n) {
  const p = game.player;
  const Z = p && zhState(p);
  const s = p ? zhSlotOf(p.name) : -1;
  const zu = wlSperre(p, Z, s);
  if (zu) {
    zhMsg(zu, 'warn');
    return false;
  }
  if (ZBK.an) zhBauEnde();
  if (typeof zumEnde === 'function') zumEnde();
  zaZu();
  wlSchliessen();
  const w = Math.max(1, Math.min(wlNaechste(Z), n || wlWahl(Z)));
  wlAnmarsch(Z, s, w, WL.warn, false);
  return true;
}
function wlAnmarsch(Z, s, n, sek, selbst) {
  ZUL = { s, n, ph: 'warn', at: Date.now() + sek * 1000, selbst: !!selbst, kaputt: new Set(), hp: new Map(), rest: 0, gesamt: 0, endAt: 0,
    hh: Number.isInteger(Z.hausHp) ? Z.hausHp : 100 };
  zh.key = '';
  const P = wlPlan(n);
  zuBanner(selbst ? 'Plünderer im Anmarsch!' : `Welle ${n}`, `${P.N} Plünderer · ${P.name} · in ${sek} Sekunden`);
  if (typeof anTon === 'function') anTon('kriegshorn', { vol: 0.7 }, 'item');
}
// solange sie noch nicht da sind
function wlAbbrechen() {
  if (!ZUL || ZUL.ph !== 'warn') return;
  const Z = zhState(game.player);
  if (ZUL.selbst) {
    Z.ueb = Date.now();
    Z.uebMeld = 0;
  }
  ZUL = null;
  zh.key = '';
  zhMsg('Abgebrochen. Die Plünderer bleiben im Wald.');
  if (typeof zhhTick === 'function') zhhTick();
}
function wlSelbst(min) {
  const Z = zhState(game.player);
  Z.wauto = WL.auto.includes(min) ? min : 0;
  Z.uebMeld = 0;
  if (Z.wauto) Z.ueb = Date.now();
  else delete Z.ueb;
  zh.key = '';
  if (typeof saveGame === 'function') saveGame();
}
const wlAutoText = (m) => (!m ? 'Aus' : m < 60 ? `${m} Min.` : `${m / 60} Std.`);
// zum ersten Mal mit dieser Fassung daheim (zuTick): bisher kamen die Wellen von allein
function wlErstesMal(Z) {
  const alt = Number.isFinite(Z.ueb);
  Z.wauto = 0;
  Z.uebMeld = 0;
  delete Z.ueb;
  zh.key = '';
  zuChat(alt ? 'Neu: Die Plünderer kommen nicht mehr von allein. Mit „Welle“ suchst du dir eine aus und startest sie, wann du willst.'
    : 'Deine Mainbase steht! Mit „Welle“ holst du dir den ersten Überfall – wann du willst.');
}

// === Fenster „Wellen“ ======================================================================================================
const wlBild = (id) => `<img src="wiki/bilder/monster-${id}.webp" alt="" loading="lazy" decoding="async" draggable="false">`;
const wlRolleText = { mob: '', elite: 'Elite', leader: 'Anführer' };
function wlOeffnen() {
  const p = game.player;
  if (!p || ZUL) return;
  wlCss();
  zaZu();
  if (!WLB.el) {
    const el = WLB.el = document.createElement('div');
    el.id = 'wlBlatt';
    el.innerHTML = '<div class="wl-kopf"></div><div class="wl-streif"></div><div class="wl-inhalt"></div>';
    document.body.appendChild(el);
    for (const t of ['pointerdown', 'touchstart', 'mousedown', 'wheel']) el.addEventListener(t, (e) => { e.stopPropagation(); if (t === 'pointerdown') WLB.druck = performance.now(); }, { passive: true });
    for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => { WLB.druck = 0; }, { passive: true });
    // Mausrad blättert durch die Wellen
    el.querySelector('.wl-streif').addEventListener('wheel', (e) => { e.currentTarget.scrollLeft += e.deltaY || e.deltaX; }, { passive: true });
    document.addEventListener('pointerdown', (e) => {
      if (WLB.an && !(e.target.closest && e.target.closest('#wlBlatt,[data-wl],[data-zhh="welle"]'))) wlSchliessen();
    }, true);
    window.addEventListener('keydown', (e) => {
      if (!WLB.an || e.code !== 'Escape') return;
      e.stopPropagation();
      wlSchliessen();
    }, true);
  }
  WLB.an = true;
  WLB.n = 0;
  WLB.key = WLB.strKey = '';
  WLB.el.hidden = false;
  document.body.classList.add('wl-auf');
  wlZeigen();
}
function wlSchliessen() {
  if (!WLB.an) return;
  WLB.an = false;
  WLB.el.hidden = true;
  document.body.classList.remove('wl-auf');
}
function wlZeigen() {
  const p = game.player;
  const Z = p && zhState(p);
  const s = p ? zhSlotOf(p.name) : -1;
  if (!Z || ZUL || ZBK.an || !zuIstMein(p, s) || !game.running) return wlSchliessen();
  if (WLB.druck && performance.now() - WLB.druck < 900) return;
  const el = WLB.el;
  const letzte = wlNaechste(Z);
  const n = wlWahl(Z);
  const P = wlPlan(n);
  // Streifen: die letzten Wellen, vorn die leichten, ganz rechts die nächste
  const strKey = letzte + '|' + (Z.sterne || '');
  const str = el.children[1];
  if (strKey !== WLB.strKey) {
    WLB.strKey = strKey;
    const links = str.scrollLeft;
    let h = '';
    for (let w = Math.max(1, letzte - WL.streifen + 1); w <= letzte; w++) {
      const Q = wlPlan(w);
      h += `<button type="button" class="wl-w${w === letzte ? ' neu' : ''}${Q.chef ? ' chef' : ''}" data-wl="w:${w}" aria-label="Welle ${w}">${wlBild(Q.bild)}<b>${w}</b>${w === letzte ? '<em>Neu</em>' : zstDrei(zstBits(Z, w))}</button>`;
    }
    str.innerHTML = h;
    str.scrollLeft = links;
  }
  for (const b of str.children) b.classList.toggle('an', b.dataset.wl === 'w:' + n);
  const SD = zuSchaden(p);
  const L = wlLohn(p, n, n >= letzte);
  const bits = zstBits(Z, n);
  const key = [n, letzte, Z.wauto || 0, SD.summe, p.gold < SD.summe, p.level, bits, zstSumme(Z), SD.haus < ZST.haus].join('|');
  if (key === WLB.key) return;
  const erst = !WLB.key;
  const seiten = wlSeiten(n);
  WLB.key = key;
  el.children[0].innerHTML = `${ZHI.horn}<div><b>Welle ${n}</b><small>${zhEsc(P.name)}</small></div>` +
    (letzte > 1 ? `<button type="button" class="wl-zahl wl-sum" data-wl="rang" aria-label="Bestenliste"><i></i><b>${zstSumme(Z)}</b><small>/${3 * (letzte - 1)}</small>${ZHI.pokal}</button>` : '') +
    `<span class="wl-zahl"><b>${P.N}</b> Plünderer</span><button type="button" class="wl-x" data-wl="zu" aria-label="Schließen">${zaSvg('<path d="M6 6l12 12M18 6L6 18" stroke-width="3"/>')}</button>`;
  const koepfe = P.arten.map((a) => `<div class="wl-k ${a.rolle}"><span>${wlBild(a.id)}<b>${a.zahl}</b></span><small>${zhEsc(MONSTER_TYPES[a.id].name)}</small>${wlRolleText[a.rolle] ? `<i>${wlRolleText[a.rolle]}</i>` : ''}</div>`).join('');
  // die drei Sterne dieser Welle: geholt (golden) oder noch offen; alle drei zusammen geben einmal eine Truhe
  const ziel = (q, text, rot) => `<li class="${bits & q ? 'an' : ''}${rot ? ' rot' : ''}">${text}</li>`;
  const truhe = ZST_ART[n % 5 ? 1 : 2].name;
  el.children[2].innerHTML = `<div class="wl-wer${P.arten.length > 7 ? ' eng' : ''}" style="--n:${P.arten.length}">${koepfe}</div>` +
    `<div class="wl-ziel${bits === 7 ? ' voll' : ''}"><ul>${ziel(1, 'Abwehren')}${ziel(2, `Mainbase ab ${ZST.haus} %`, SD.haus < ZST.haus)}${ziel(4, 'Nichts zerstört')}</ul><div class="wl-truhe" aria-label="${truhe}">${zstTruheKlein(n % 5 ? 1 : 2)}${bits === 7 ? wlHaken : ''}</div></div>` +
    `<div class="wl-info"><span class="wl-lohn">${ZA_MUENZE}${zhGold(L.gold)}<i>EP</i>${zhGold(L.xp)}${n < letzte ? '<small>schon geschafft, kleiner Lohn</small>' : ''}</span>` +
    `<span class="wl-aus">aus ${seiten === 1 ? 'einer Richtung' : seiten === 4 ? 'allen Richtungen' : seiten === 2 ? 'zwei Richtungen' : 'drei Richtungen'}</span></div>` +
    (SD.summe ? `<div class="wl-schaden"><span>${zhEsc(zuSchadenText(SD))}</span><button type="button" data-wl="rep"${p.gold < 1 ? ' disabled' : ''}>${ZHI.flick}Reparieren · ${zhGold(SD.summe)}</button></div>` : '') +
    `<button type="button" class="wl-los" data-wl="los">${ZHI.horn}<span>Welle ${n} starten</span></button>` +
    `<div class="wl-auto"><span>Von selbst</span>${WL.auto.map((m) => `<button type="button" data-wl="auto:${m}"${(Z.wauto || 0) === m ? ' class="an"' : ''}>${wlAutoText(m)}</button>`).join('')}</div>`;
  const an = str.querySelector('.wl-w.an');
  if (an) {
    const x = an.offsetLeft - (str.clientWidth - an.offsetWidth) / 2;
    if (erst) str.scrollLeft = x;
    else str.scrollTo({ left: x, behavior: 'smooth' });
  }
}
const wlHaken = '<svg class="wl-h" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1d1209"/><circle cx="12" cy="12" r="9.4" fill="#5c9a2c"/><path d="M6.8 12.4l3.6 3.6 6.8-7.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
if (typeof window !== 'undefined') {
  window.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('#wlBlatt [data-wl],#zhHud [data-wl],#zhhEcke [data-wl]') : null;
    if (!b || b.disabled) return;
    e.stopPropagation();
    WLB.druck = 0;
    const [a, w] = b.dataset.wl.split(':');
    if (a === 'auf') wlOeffnen();
    else if (a === 'zu') wlSchliessen();
    else if (a === 'los') wlStarten();
    else if (a === 'weg') wlAbbrechen();
    else if (a === 'rep') zuReparieren();
    else if (a === 'auto') wlSelbst(+w);
    else if (a === 'rang') {
      wlSchliessen();
      rankOpen('sterne');
    }
    else if (a === 'w') WLB.n = +w;
    if (WLB.an) wlZeigen();
    zhHud();
  }, true);
  setInterval(() => {
    try {
      if (WLB.an) wlZeigen();
    } catch (err) {
      console.warn('Wellen:', err);
    }
  }, 300);
}

// === Anzeige am PC (Kasten „Dein Zuhause“) =================================================================================
// solange keine Welle läuft: die nächste mit Knöpfen, dazu die Uhrzeit, wenn sie von selbst kommen
function wlRuheHtml(p, Z) {
  if (!Z.hs) return { key: 'ohne', html: '<div class="zu-kopf"><b>Überfälle</b></div><div class="zu-txt">Baue zuerst deine Mainbase.</div>' };
  const n = wlNaechste(Z);
  const P = wlPlan(n);
  const auf = zauKasten(p);
  let zeit = '';
  if (Z.wauto && Number.isFinite(Z.ueb)) {
    const L = zuLeiste(Z);
    zeit = L.voll ? 'kommt gleich von selbst' : `von selbst um ${zuUhr(L.at)} Uhr · in ${zuDauerText(L.at - Date.now())}`;
  }
  return {
    key: [n, zeit, zstSumme(Z), zstTruhen(Z), auf.key].join('|'),
    html: `<div class="wl-box">${wlBild(P.bild)}<div><b>Welle ${n}</b><span>${P.N} Plünderer · ${zhEsc(P.name)}</span></div>${n > 1 ? `<em>${zstSumme(Z)}</em>` : ''}</div>` + (zeit ? `<div class="zu-txt">${zhEsc(zeit)}</div>` : '') +
      '<div class="zh-b"><button type="button" class="wl-rot" data-wl="los">Welle starten</button><button type="button" data-wl="auf">Aussuchen</button></div>' + (zstTruhen(Z) ? `<div class="zh-b">${zstPille(Z, 'zst-pcknopf')}</div>` : '') + auf.html
  };
}
// kurze Meldung oben: die nächste Gruppe und ihre Seite (mit Pfeil dorthin)
const WL_PFEIL = { N: 0, E: 90, S: 180, W: 270 };
function wlRuf(d) {
  const L = zuLauf(d.s);
  if (!L || L.ph !== 'lauf' || !Number.isFinite(d.z)) return;
  wlCss();
  let el = WLB.ruf;
  if (!el) {
    el = WLB.ruf = document.createElement('div');
    el.id = 'wlRuf';
    document.body.appendChild(el);
  }
  const dirs = (Array.isArray(d.d) ? d.d : []).filter((k) => k in WL_PFEIL).slice(0, 2);
  const name = WL_HORDEN.some((q) => q.name === d.h) ? d.h : 'Plünderer';
  el.innerHTML = `<span>${Math.max(1, d.z | 0)} ${name} aus ${dirs.map((k) => zuRichtungName[k]).join(' und ')}</span>` +
    dirs.map((k) => `<svg viewBox="0 0 24 24" style="transform:rotate(${WL_PFEIL[k]}deg)" aria-hidden="true"><path d="M12 2l8 11h-5v9H9v-9H4z" fill="#ffcf6a" stroke="#1d1209" stroke-width="1.8" stroke-linejoin="round"/></svg>`).join('');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  el.hidden = false;
  clearTimeout(wlRuf.t);
  wlRuf.t = setTimeout(wlRufWeg, 3600);
}
// auch, wenn die Welle vorbei ist: sonst läge die Ansage über dem Ergebnis
function wlRufWeg() {
  if (WLB.ruf) WLB.ruf.hidden = true;
}

function wlCss() {
  if (wlCss.da) return;
  wlCss.da = true;
  if (typeof zhhCss === 'function') zhhCss();
  zstCss();
  const st = document.createElement('style');
  st.textContent = `
#wlBlatt{position:fixed;z-index:31;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 16px));max-height:calc(100vh - 12px);overflow-y:auto;box-sizing:border-box;padding:10px 13px 12px;border-radius:16px;
 border:1.5px solid #c9a35a;color:#f4ecd0;font-size:13px;line-height:1.25;background:linear-gradient(180deg,rgba(66,52,32,.98),rgba(28,20,11,.99));box-shadow:0 0 0 1.5px #120c08,0 10px 34px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,240,190,.2);
 -webkit-user-select:none;user-select:none;-webkit-touch-callout:none;animation:wl-auf .16s ease-out}
#wlBlatt[hidden],#wlRuf[hidden]{display:none}#wlBlatt *{box-sizing:border-box}
@keyframes wl-auf{from{transform:translate(-50%,-47%);opacity:0}}
#wlBlatt button{font:inherit;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#wlBlatt .wl-kopf{display:flex;align-items:center;gap:10px}#wlBlatt .wl-kopf>.zhi{width:38px;height:38px}
#wlBlatt .wl-kopf>div{flex:1;min-width:0}#wlBlatt .wl-kopf div b{display:block;font-size:19px;line-height:1.1;color:#ffe6a0}
#wlBlatt .wl-kopf small{display:block;font-size:13px;color:#f0dfae;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#wlBlatt .wl-zahl{padding:4px 11px 5px;border-radius:10px;background:rgba(0,0,0,.34);font-size:12.5px;color:#f0dfae;white-space:nowrap}#wlBlatt .wl-zahl b{font-size:18px;color:#fff3cf;margin-right:2px}
#wlBlatt .wl-x{width:34px;height:34px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.36);color:#f0dfae;display:flex;align-items:center;justify-content:center;flex:none}#wlBlatt .wl-x svg{width:17px;height:17px}
#wlBlatt .wl-streif{position:relative;display:flex;gap:7px;margin:9px -13px 0;padding:5px 13px 8px;overflow-x:auto;scrollbar-width:thin;scrollbar-color:#8a6a2a transparent;touch-action:pan-x}
#wlBlatt .wl-w{position:relative;flex:none;width:58px;height:62px;padding:0;border-radius:11px;border:1.5px solid #1a1008;overflow:hidden;color:#fff3cf;background:radial-gradient(circle at 50% 34%,#8a744a,#4a3a22 70%);box-shadow:inset 0 0 0 1.5px #a08048;opacity:.8}
#wlBlatt .wl-w.chef{background:radial-gradient(circle at 50% 34%,#a0503a,#4a1c14 72%);box-shadow:inset 0 0 0 1.5px #c87a4a}
#wlBlatt .wl-w.an{opacity:1;border-color:#fff3cf;box-shadow:inset 0 0 0 2px #ffcf4a,0 0 0 1px #1a1008,0 3px 8px rgba(0,0,0,.5)}
#wlBlatt .wl-w img{position:absolute;left:4px;top:2px;width:50px;height:50px;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.55))}
#wlBlatt .wl-w>b{position:absolute;left:0;right:0;bottom:0;padding:2px 0 3px;font-size:13px;line-height:1;text-align:center;background:rgba(20,13,7,.78)}
#wlBlatt .wl-w .zst-drei{position:absolute;left:0;right:0;bottom:17px;justify-content:center}#wlBlatt .wl-w .zst-drei i{width:17px;height:17px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.7))}#wlBlatt .wl-w .zst-drei i:nth-child(2){margin-bottom:3px}
#wlBlatt .wl-w em{position:absolute;right:0;top:0;padding:2px 6px 3px;border-radius:0 0 0 8px;background:#d8452c;font-style:normal;font-size:10.5px;font-weight:700;line-height:1;color:#fff}
#wlBlatt .wl-sum{display:flex;align-items:center;gap:3px;padding-left:7px;border:0;font-family:inherit;color:inherit;cursor:pointer}#wlBlatt .wl-sum .zhi{width:20px;height:20px;margin-left:5px}#wlBlatt .wl-sum i{width:19px;height:19px;background:url("${zstBild('an')}") center/contain no-repeat}#wlBlatt .wl-sum small{font-size:12px;color:#cdbb92}
#wlBlatt .wl-wer{display:flex;flex-wrap:wrap;gap:6px 9px;margin-top:3px}
#wlBlatt .wl-ziel{display:flex;align-items:center;gap:12px;margin-top:8px;padding:3px 9px 3px 10px;border-radius:12px;background:rgba(0,0,0,.3);box-shadow:inset 0 0 0 1px rgba(201,163,90,.35)}
#wlBlatt .wl-ziel ul{display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px 12px;flex:1;margin:0;padding:0;list-style:none}#wlBlatt .wl-ziel li{display:flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap;color:#d9c69a}#wlBlatt .wl-ziel li.an{color:#ffe08a;font-weight:700}#wlBlatt .wl-ziel li.rot{color:#ffae90}
#wlBlatt .wl-ziel li::before{content:'';width:18px;height:18px;flex:none;background:url("${zstBild('aus')}") center/contain no-repeat}#wlBlatt .wl-ziel li.an::before{background-image:url("${zstBild('an')}")}
#wlBlatt .wl-truhe{position:relative}#wlBlatt .wl-truhe .zst-tb{width:42px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}#wlBlatt .voll .wl-truhe .zst-tb{opacity:.5}#wlBlatt .wl-truhe .wl-h{position:absolute;right:-5px;bottom:-2px;width:18px;height:18px}
#wlBlatt .wl-k{position:relative;width:62px;text-align:center}
#wlBlatt .wl-k span{position:relative;display:block;width:48px;height:48px;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 50% 35%,#7a6844,#2c2112 75%);box-shadow:0 0 0 1.5px #1a1008,0 0 0 3px #a08048}
#wlBlatt .wl-k.elite span{box-shadow:0 0 0 1.5px #1a1008,0 0 0 3px #6fb8ec}#wlBlatt .wl-k.leader span{box-shadow:0 0 0 1.5px #1a1008,0 0 0 3px #e8603a}
#wlBlatt .wl-k img{position:absolute;inset:1px;width:46px;height:46px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#wlBlatt .wl-k span b{position:absolute;right:-7px;bottom:-3px;min-width:21px;padding:2px 5px 3px;border-radius:9px;background:#1a1008;border:1px solid #c9a35a;color:#ffe08a;font-size:12px;line-height:1}
#wlBlatt .wl-k small{display:block;margin-top:5px;font-size:10.5px;line-height:1.1;color:#f0dfae;overflow-wrap:break-word;hyphens:auto}
#wlBlatt .wl-k i{display:block;font-style:normal;font-weight:700;font-size:10.5px;color:#9fd4ff}#wlBlatt .wl-k.leader i{color:#ff9a78}
#wlBlatt .wl-wer.eng{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px}#wlBlatt .eng .wl-k{width:auto}#wlBlatt .eng .wl-k span{width:42px;height:42px}#wlBlatt .eng .wl-k img{width:40px;height:40px}#wlBlatt .eng .wl-k small{font-size:10px}
#wlBlatt .wl-info{display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px 12px;margin-top:9px;font-size:12.5px;color:#f0dfae}
#wlBlatt .wl-lohn{display:flex;align-items:center;gap:5px;font-weight:700;color:#ffe08a}#wlBlatt .wl-lohn i{font-style:normal;margin-left:7px;color:#c9a8ff}#wlBlatt .wl-lohn small{margin-left:6px;font-weight:400;font-size:11px;color:#cdbb92}
#wlBlatt .za-mz{display:inline-block;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff0b0,#e0a83a 60%,#9a6a1a);box-shadow:0 0 0 1px #5a3e10}
#wlBlatt .wl-schaden{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:8px;padding:5px 6px 5px 10px;border-radius:10px;background:rgba(150,46,24,.34);font-size:12px;color:#ffd2b8}
#wlBlatt .wl-schaden button{display:flex;align-items:center;gap:5px;padding:4px 11px 5px 7px;border:0;border-radius:9px;font-weight:700;color:#2a1c08;background:linear-gradient(180deg,#fff0bc,#e8bc52);box-shadow:0 0 0 1.5px #120c08;white-space:nowrap}#wlBlatt .wl-schaden .zhi{width:19px;height:19px}
#wlBlatt .wl-los{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;margin-top:10px;border:0;border-radius:13px;font-size:18px;font-weight:700;color:#fff6e0;text-shadow:0 1px 2px #4a0e04,0 0 3px #4a0e04;
 background:linear-gradient(180deg,#f0744a,#c43c20 55%,#8e2412);box-shadow:0 0 0 1.5px #120c08,inset 0 0 0 1.5px #ffb48a,inset 0 12px 14px -8px rgba(255,236,200,.6),0 4px 10px rgba(0,0,0,.5);transition:transform .1s}
#wlBlatt .wl-los:active{transform:scale(.985)}#wlBlatt .wl-los .zhi{width:33px;height:33px}
#wlBlatt .wl-auto{display:flex;align-items:center;gap:6px;margin-top:10px;font-size:12.5px;color:#f0dfae}#wlBlatt .wl-auto span{margin-right:auto}
#wlBlatt .wl-auto button{min-width:52px;min-height:30px;padding:3px 9px;border-radius:9px;border:1px solid #6a5430;background:rgba(0,0,0,.3);color:#f0dfae;font-weight:700}
#wlBlatt .wl-auto button.an{background:linear-gradient(180deg,#ffe7a2,#d8a23a);border-color:#fff0bc;color:#2a1c08}
@media (max-height:430px){#wlBlatt{padding:7px 12px 8px}#wlBlatt .wl-streif{margin-top:4px;padding:3px 12px 5px}#wlBlatt .wl-w{height:52px;width:54px}#wlBlatt .wl-w img{width:42px;height:42px;left:6px;top:1px}#wlBlatt .wl-los{min-height:42px;margin-top:7px}
 #wlBlatt .wl-auto{margin-top:7px}#wlBlatt .wl-info{margin-top:5px}#wlBlatt .wl-ziel{margin-top:5px;padding:1px 9px 1px 10px}#wlBlatt .wl-truhe .zst-tb{width:36px}#wlBlatt .wl-kopf>.zhi{width:30px;height:30px}}
@media (max-width:480px){#wlBlatt .wl-auto button{min-width:46px;padding:3px 6px}#wlBlatt .wl-lohn small{display:none}#wlBlatt .wl-aus{display:none}}
body.wl-auf #zhhEcke,body.wl-auf #btnAttack,body.wl-auf .hud-bottom{visibility:hidden}
#zhHud .wl-box{display:flex;align-items:center;gap:8px}#zhHud .wl-box img{width:38px;height:38px;object-fit:contain;flex:none;border-radius:9px;background:radial-gradient(circle at 50% 35%,#7a6844,#2c2112 75%);box-shadow:inset 0 0 0 1px #a08048}
#zhHud .wl-box b{display:block;font-size:13.5px;color:#ffe6a0;line-height:1.15}#zhHud .wl-box span{display:block;font-size:11.5px;opacity:.95;line-height:1.2}
#zhHud .wl-box em{display:flex;align-items:center;gap:3px;margin-left:auto;font-style:normal;font-weight:700;font-size:13px;color:#ffe08a}#zhHud .wl-box em::before{content:'';width:18px;height:18px;background:url("${zstBild('an')}") center/contain no-repeat}
#zhHud button.zst-pcknopf{display:flex;align-items:center;justify-content:center;gap:7px;flex:1;padding:2px 9px 3px;color:#3a2206;border-color:#7a5214;background:linear-gradient(180deg,#fff3c4,#ffcf52 52%,#dd9320)}#zhHud .zst-pcknopf .zst-tb{width:27px}
#zhHud button.wl-rot{color:#fff6e0;border-color:#5a160a;background:linear-gradient(180deg,#ec6a42,#a82e18);text-shadow:0 1px 2px #4a0e04}
#wlRuf{position:fixed;z-index:6;left:50%;top:max(78px,17vh);transform:translateX(-50%);display:flex;align-items:center;gap:7px;padding:5px 13px 6px;border-radius:15px;border:1.5px solid #c9a35a;pointer-events:none;white-space:nowrap;
 background:linear-gradient(180deg,rgba(92,34,20,.95),rgba(44,14,8,.96));box-shadow:0 0 0 1.5px rgba(18,12,8,.85),0 3px 9px rgba(0,0,0,.5);color:#fff0cc;font-weight:700;font-size:14px;animation:wl-ruf 3.6s ease-out both}
#wlRuf svg{width:20px;height:20px}
@keyframes wl-ruf{0%{opacity:0;transform:translate(-50%,-10px)}6%,86%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}
#hud .zhh-rund.welle{width:60px;height:60px;font-size:11.5px;background:radial-gradient(circle at 40% 26%,#ff9a6a,#c43c20 60%,#7a1c0e);color:#fff6e0;text-shadow:0 1px 2px #4a0e04,0 0 3px #4a0e04}
#hud .zhh-rund.welle .zhi{width:34px;height:34px;margin-top:-3px}
#hud .zhh-pille.rot{background:linear-gradient(180deg,#ffb89a,#d8603a);box-shadow:0 0 0 1.5px #120c08,0 0 0 3px #8e2412,0 3px 8px rgba(0,0,0,.5)}
`;
  document.head.appendChild(st);
}
