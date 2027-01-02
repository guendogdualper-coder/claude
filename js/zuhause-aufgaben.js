'use strict';
// Zuhause Teil 27 (17.07, docs/zuhause.md): Tagesaufgaben für zu Hause.
// - Jeden Tag drei kleine Aufgaben: eine aus dem Garten, eine für die Wellen, eine vom Bauen und Sammeln – nur, was mit dem eigenen
//   Zuhause auch geht (ohne Bauernhof keine Milch). Eine davon darf man am Tag tauschen.
// - Jede geschaffte gibt gleich Gold und Erfahrung, alle drei zusammen eine Tagestruhe. Nach sieben geschafften Tagen kommt die Wochentruhe
//   dazu; die Tage müssen nicht hintereinander liegen, und wer Pause macht, verliert nichts.
// - Anzeige: am Handy ein schmales Schild oben neben der Mainbase, am PC drei Zeilen im Kasten „Dein Zuhause“. Beide öffnen das Fenster.
// - Gezählt wird, was es schon gibt (zhErnten, zuEnde, zaMineLeeren …): Die Funktionen sind unten eingehängt.
// Spielstand: p.zuhause.auf = { d: Tag, l: [[Art, Ziel, Stand, Sorte], …], t: getauscht, w: geschaffte Tage, h: heute alle geschafft,
// o: Fenster schon einmal geöffnet }

const ZAU = {
  woche: 7,                                     // so viele geschaffte Tage bis zur Wochentruhe
  lohn: { gold: 25, xp: 12 },                   // je Aufgabe so viel wie so viele Monster der eigenen Stufe
  blatt: null, zeile: null,                     // Fenster und Meldung
  reihe: [], frei: 0,                           // Meldungen, die noch kommen, und ab wann die nächste darf
  neu: null,                                    // letzter Fortschritt fürs Schild am Handy { t, k, bis }
  gut: null                                     // der zuletzt geprüfte Stand
};
if (typeof ZHI !== 'undefined') {
  ZHI.liste = zhiSvg('<path class="o" fill="url(#miWood)" d="M7 8h34v36H7z"/><path class="o" fill="url(#miParch)" d="M11 12h26v28H11z"/><path class="o" fill="url(#miSteel)" d="M17 4h14v8H17z"/>' +
    '<path fill="none" stroke="#3f8a2a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M14.5 19.5l2.5 2.5 4-5M14.5 28.5l2.5 2.5 4-5"/><path class="d" stroke-width="2.2" d="M25 20h8M25 29h8M15 36h18"/>');
  ZHI.tausch = zhiSvg('<path class="o" fill="#ffd76a" d="M6 17h23V9l13 11-13 11v-8H6z" transform="translate(0 -6)"/><path class="o" fill="#8fd0ff" d="M42 31H19v-8L6 34l13 11v-8h23z" transform="translate(0 1)"/>');
}

// === Die Aufgaben ==========================================================================================================
// g: Gruppe · da(Z): geht das hier? · ziel(Z, Zufall, Sorte): wie viel · t(n, Sorte): Text · k: kurz fürs Schild · bild · los: wohin das Antippen führt
const zauRund = (n, r) => Math.max(r, Math.round(n / r) * r);
// zwei Stellen genau: 1.234 → 1.200
const zauGlatt = (n) => { const q = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return Math.round(n / q) * q; };
const zauBeete = (Z) => zgBeetZahl(Z.plus || 0);
const zauHat = (Z, art) => (Z.bau || []).some((e) => { const S = zgSt(e[0]); return !!S && (S.grp === art || S.art === art); });
// Sorten, die schnell wachsen und von denen man Samen hat oder die gerade im Beet stehen
const zauSorten = (Z) => ZH.saat.filter((c) => c.min <= 8 && zsOffen(c, zhGs(Z)) && (zsZahl(Z, c.id) > 0 || (Z.beet || []).some((b) => b && b.c === c.id)));
const ZAU_ART = {
  ernte: { g: 'garten', da: (Z) => zauBeete(Z) > 0, ziel: (Z) => zaKlemm(2 * zauBeete(Z), 3, 20), t: (n) => `Ernte ${n} Beete`, k: 'Beete', bild: () => ZHI.ernten },
  sorte: {
    g: 'garten', da: (Z) => zauBeete(Z) > 0 && zauSorten(Z).length > 0, sorte: (Z, r) => { const L = zauSorten(Z); return L[Math.floor(r() * L.length)].id; },
    ziel: (Z, r, c) => zaKlemm(zauRund(zauBeete(Z) * (ZH.saatBy[c].n + zhErtragPlus(zhGs(Z))), 5), 5, 30), t: (n, c) => `Ernte ${n} ${ZH.saatBy[c].name}`, k: (c) => ZH.saatBy[c].name, bild: (c) => zauImg(fangIconUrl(ZH.saatBy[c].ernte))
  },
  saat: { g: 'garten', da: (Z) => zauBeete(Z) > 1, ziel: (Z) => zaKlemm(2 * zauBeete(Z), 4, 16), t: (n) => `Bepflanze ${n} Beete`, k: 'Beete', bild: () => ZHI.samen },
  welle: { g: 'kampf', da: (Z) => !!Z.hs, ziel: () => 1, t: () => 'Wehre eine Welle ab', k: 'Welle', bild: () => ZHI.horn, los: 'welle' },
  sterne: { g: 'kampf', da: (Z) => !!Z.hs, ziel: () => 3, t: (n) => `Hol ${n} Sterne in Wellen`, k: 'Sterne', bild: () => zauImg(zstBild('an')), los: 'welle' },
  mobs: { g: 'kampf', da: (Z) => !!Z.hs, ziel: (Z) => zaKlemm(zauRund(wlPlan(wlNaechste(Z)).N * 1.25, 10), 20, 150), t: (n) => `Besiege ${n} Plünderer`, k: 'Plünderer', bild: () => ZHI.schwerter, los: 'welle' },
  bau: { g: 'werk', da: () => true, ziel: () => 1, t: () => 'Bau oder verbessere etwas', k: 'Bauen', bild: () => ZHI.bauen, los: 'bauen' },
  mine: { g: 'werk', da: (Z) => !!Z.gm, ziel: (Z) => zauGlatt(Math.min(zaMine(Z).max * 0.9, zaMine(Z).std * 2.5)), t: (n) => `Hol ${zhGold(n)} Gold aus der Goldmine`, k: 'Goldmine', bild: () => ZHI.muenzen },
  hof: { g: 'werk', da: (Z) => !!Z.hof, ziel: (Z) => { const H = zaHof(Z); const S = (L) => L.reduce((a, v) => a + v, 0); return Math.max(2, Math.floor(Math.min(S(H.max) * 0.9, S(H.std) * 2.5))); }, t: (n) => `Hol ${n} Eier, Honig oder Milch`, k: 'Bauernhof', bild: () => ZHI.ei },
  saft: { g: 'werk', da: (Z) => saftDa(Z), ziel: () => 2, t: (n) => `Presse ${n} Säfte`, k: 'Säfte', bild: () => zauImg(fangIconUrl('moehrensaft')) },
  koch: { g: 'werk', da: (Z) => zauHat(Z, 'herd'), ziel: () => 2, t: (n) => `Koche ${n} Gerichte`, k: 'Gerichte', bild: () => zauImg(fangIconUrl(KOCH_REZEPTE[0].id)) },
  ruhe: { g: 'werk', da: (Z) => zauHat(Z, 'bett'), ziel: () => 1, t: () => 'Ruh dich in deinem Bett aus', k: 'Ausruhen', bild: () => ZHI.ruhen }
};
const zauImg = (u) => `<img src="${u}" alt="" draggable="false">`;
const zauText = (e) => ZAU_ART[e[0]].t(e[1], e[3]);
const zauVoll = (e) => e[2] >= e[1];
const zauZahl = (A) => A.l.filter(zauVoll).length;

// === Der Tag ===============================================================================================================
function zauPruefen(Z) {
  const A = Z.auf;
  if (A === undefined || A === ZAU.gut) return;
  const gut = A && typeof A === 'object' && typeof A.d === 'string' && Array.isArray(A.l) && A.l.length > 0 && A.l.length <= 3 && A.l.every((e) => Array.isArray(e) && ZAU_ART[e[0]] && Number.isFinite(e[1]) && e[1] > 0 &&
    Number.isFinite(e[2]) && e[2] >= 0 && (!ZAU_ART[e[0]].sorte || !!ZH.saatBy[e[3]]));
  if (!gut) {
    const w = A && Number.isInteger(A.w) ? zaKlemm(A.w, 0, ZAU.woche - 1) : 0;
    if (w) Z.auf = { d: '', l: [], t: 0, w, h: 0 };
    else delete Z.auf;
  } else {
    A.w = Number.isInteger(A.w) ? zaKlemm(A.w, 0, ZAU.woche - 1) : 0;
    A.t = A.t ? 1 : 0;
    A.h = A.h ? 1 : 0;
  }
  ZAU.gut = Z.auf;
}
if (typeof zhDekoPruefen === 'function') {
  const _zauPruefen0 = zhDekoPruefen;
  // eslint-disable-next-line no-global-assign
  zhDekoPruefen = function (Z) {
    _zauPruefen0(Z);
    zauPruefen(Z);
  };
}
// Eine Aufgabe ziehen: nicht, was heute schon da ist, und möglichst nichts von gestern (alt); g: Gruppe oder null (egal)
function zauWahl(Z, rnd, da, alt, g) {
  const weg = new Set(da.map((e) => e[0]));
  let K = Object.keys(ZAU_ART).filter((id) => (!g || ZAU_ART[id].g === g) && !weg.has(id) && ZAU_ART[id].da(Z));
  const frisch = K.filter((id) => !alt.includes(id));
  if (frisch.length) K = frisch;
  if (!K.length) return null;
  const id = K[Math.floor(rnd() * K.length)];
  const D = ZAU_ART[id];
  const sorte = D.sorte ? D.sorte(Z, rnd) : null;
  const e = [id, Math.max(1, Math.round(D.ziel(Z, rnd, sorte))), 0];
  if (sorte) e.push(sorte);
  return e;
}
// Die Aufgaben von heute (zieht neue, sobald ein anderer Tag ist); null: noch keine Mainbase
function zauHeute(p) {
  const Z = p && p.zuhause ? zhState(p) : null;
  if (!Z || !Z.hs) return null;
  const tag = dailyKey();
  const A = Z.auf;
  if (A && A.d === tag) return A;
  const alt = A ? A.l.map((e) => e[0]) : [];
  const rnd = aufgRng(`zuhause|${p.name}|${tag}`);
  const l = [];
  for (const g of ['garten', 'kampf', 'werk', null, null]) {
    if (l.length >= 3) break;
    const e = zauWahl(Z, rnd, l, alt, g);
    if (e) l.push(e);
  }
  Z.auf = Object.assign({ d: tag, l, t: 0, w: A ? A.w : 0, h: 0 }, A && A.o ? { o: 1 } : {});
  ZAU.gut = Z.auf;
  ZAU.neu = null;
  return Z.auf;
}
// bis Mitternacht (Gerätezeit, wie bei der Tagesbelohnung)
const zauRest = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d; };
function zauLohn(p) {
  const st = monsterStats(wlStufe(p.level));
  return { gold: zauGlatt(((st.gold[0] + st.gold[1]) / 2) * ZAU.lohn.gold), xp: zauGlatt(st.xp * ZAU.lohn.xp * (typeof MOB_XP_MUL !== 'undefined' ? MOB_XP_MUL : 1)) };
}

// === Fortschritt ===========================================================================================================
function zauPlus(art, n = 1, sorte) {
  const p = game.player;
  const A = n > 0 ? zauHeute(p) : null;
  if (!A) return;
  for (const e of A.l) {
    if (e[0] !== art || zauVoll(e) || (e[3] && e[3] !== sorte)) continue;
    e[2] = Math.min(e[1], e[2] + n);
    if (zauVoll(e)) zauFertig(p, A, e);
    else {
      const k = ZAU_ART[art].k;
      ZAU.neu = { t: `${typeof k === 'function' ? k(e[3]) : k} ${zhhKurz(e[2])}/${zhhKurz(e[1])}`, k: e[2] / e[1], bis: performance.now() + 4000 };
    }
  }
}
function zauFertig(p, A, e) {
  const Z = zhState(p);
  const L = zauLohn(p);
  p.gold += L.gold;
  L.xp = zstXp(p, L.xp);
  ZAU.neu = null;
  ZAU.reihe.push({ bild: ZAU_ART[e[0]].bild(e[3]), t: zauText(e), gold: L.gold, xp: L.xp });
  zhMsg(`Aufgabe geschafft · ${zauText(e)} · +${zhGold(L.gold)} Gold · +${zhGold(L.xp)} Erfahrung`, 'level');
  if (!A.h && A.l.every(zauVoll)) {
    A.h = 1;
    A.w++;
    zstTruheNeu(p, Z, 3, 0);
    ZAU.reihe.push({ truhe: 3, t: 'Alle Aufgaben geschafft' });
    if (A.w >= ZAU.woche) {
      A.w = 0;
      zstTruheNeu(p, Z, 4, 0);
      ZAU.reihe.push({ truhe: 4, t: 'Sieben Tage geschafft' });
    }
  }
  if (typeof saveGame === 'function') saveGame();
}
function zauTauschen(i) {
  const p = game.player;
  const A = zauHeute(p);
  if (!A || A.t || !A.l[i] || zauVoll(A.l[i])) return;
  const Z = zhState(p);
  const rnd = aufgRng(`tausch|${p.name}|${A.d}|${i}`);
  const g = ZAU_ART[A.l[i][0]].g;
  // erst etwas aus derselben Gruppe, sonst irgendetwas anderes
  const e = zauWahl(Z, rnd, A.l, [], g) || zauWahl(Z, rnd, A.l, [], null);
  if (!e) return;
  A.l[i] = e;
  A.t = 1;
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.25 }, 'item');
  if (typeof saveGame === 'function') saveGame();
  zauZeigen();
  const z = ZAU.blatt && ZAU.blatt.el.querySelectorAll('.zau-z')[i];
  if (z && z.animate && !zgxRuhig()) z.animate([{ transform: 'rotateX(80deg)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
}

// === Meldung ===============================================================================================================
// Oben in der Mitte, eine nach der anderen; nicht im Gefecht, beim Bauen oder über den Sternen, der Truhe und dem Fenster
function zauMelden() {
  const now = performance.now();
  if (ZBK.an || (ZUL && ZUL.ph === 'lauf') || (ZST.karte && ZST.karte.an) || (ZST.auf && ZST.auf.an) || (ZAU.blatt && ZAU.blatt.an)) {
    if (ZAU.zeile) ZAU.zeile.hidden = true;
    return;
  }
  if (!ZAU.reihe.length || now < ZAU.frei) return;
  const M = ZAU.reihe.shift();
  const p = game.player;
  ZAU.frei = now + (M.truhe ? 5200 : 3000);
  zauCss();
  const el = ZAU.zeile || (ZAU.zeile = zstKasten('zauZeile'));
  el.className = M.truhe ? 'truhe' : '';
  const oeffnen = M.truhe && zaDaheim(p);
  el.innerHTML = (M.truhe ? zstTruheKlein(M.truhe) : `<span class="zau-i">${M.bild}</span>`) +
    `<div><b>${M.truhe ? M.t : 'Aufgabe geschafft'}</b>${M.truhe ? `<small>${ZST_ART[M.truhe].name}</small>` : `<small>${zhEsc(M.t)}</small>`}</div>` +
    (M.truhe ? (oeffnen ? '<button type="button" data-zst="auf">Öffnen</button>' : '') : `<div class="zau-plus"><span>${ZA_MUENZE}+${zhGold(M.gold)}</span><span class="ep"><i>EP</i>+${zhGold(M.xp)}</span></div>`);
  el.hidden = false;
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  const b = el.firstElementChild;
  zgxFunken(b, M.truhe ? 26 : 14, M.truhe ? 110 : 70);
  zgxKlang(M.truhe ? 1 : 0.5, !!M.truhe);
  zgxVibrieren(!!M.truhe);
  clearTimeout(ZAU.aus);
  ZAU.aus = setTimeout(() => { el.hidden = true; }, M.truhe ? 5000 : 2900);
}

// === Anzeige ===============================================================================================================
// Handy: Schild oben neben der Mainbase (zhhSchilder); null, wenn heute alles geschafft ist
function zauSchild(p) {
  const A = zauHeute(p);
  if (!A || A.h || !A.l.length) return null;
  const N = ZAU.neu;
  if (N && performance.now() < N.bis) return { a: 'aufgaben', icon: 'liste', t: N.t, k: N.k, cls: 'auf' };
  return { a: 'aufgaben', icon: 'liste', t: `Aufgaben ${zauZahl(A)}/${A.l.length}`, k: null, cls: 'auf' + (A.o ? '' : ' warn') };
}
const zauStandText = (e) => `${zhhKurz(e[2])}/${zhhKurz(e[1])}`;
// PC: im Kasten „Dein Zuhause“ unter der nächsten Welle (wlRuheHtml)
function zauKasten(p) {
  const A = zauHeute(p);
  if (!A || !A.l.length) return { key: '', html: '' };
  zauCss();
  return {
    key: A.d + JSON.stringify(A.l),
    html: `<div class="zau-box" data-zau="auf" role="button" tabindex="0"><div class="zau-bk">${ZHI.liste}<b>Aufgaben heute</b><span>${zauZahl(A)}/${A.l.length}</span></div>` +
      (A.h ? '' : `<ul>${A.l.map((e) => `<li${zauVoll(e) ? ' class="an"' : ''}><span>${zhEsc(zauText(e))}</span>${zauVoll(e) || e[1] < 2 ? '' : `<small>${zauStandText(e)}</small>`}</li>`).join('')}</ul>`) + '</div>'
  };
}
function zauOeffnen() {
  const p = game.player;
  const A = zauHeute(p);
  if (!A || ZUL || ZBK.an) return;
  zauCss();
  zaZu();
  if (typeof wlSchliessen === 'function') wlSchliessen();
  zstKarteZu();
  const B = ZAU.blatt || (ZAU.blatt = { el: zstKasten('zauBlatt') });
  A.o = 1;
  if (ZAU.zeile) ZAU.zeile.hidden = true;
  B.an = true;
  B.key = '';
  B.el.hidden = false;
  document.body.classList.add('zau-auf');
  zauZeigen();
  if (typeof anTon === 'function') anTon('schwung_leicht', { vol: 0.2 }, 'item');
}
function zauZu() {
  const B = ZAU.blatt;
  if (!B || !B.an) return;
  B.an = false;
  B.el.hidden = true;
  document.body.classList.remove('zau-auf');
}
function zauZeigen() {
  const B = ZAU.blatt;
  const p = game.player;
  if (!B || !B.an) return;
  const A = zauHeute(p);
  if (!A || ZUL || ZBK.an || !zaDaheim(p) || !game.running) return zauZu();
  const Z = zhState(p);
  const L = zauLohn(p);
  const rest = zuDauerText(zauRest());
  const truhen = zstTruhen(Z);
  const key = [JSON.stringify(A), L.gold, rest, truhen].join('|');
  if (B.key === key) return;
  B.key = key;
  const zeile = (e, i) => {
    const D = ZAU_ART[e[0]];
    const v = zauVoll(e);
    return `<div class="zau-z${v ? ' an' : ''}"${!v && D.los ? ` data-zau="los:${D.los}"` : ''}><span class="zau-i">${D.bild(e[3])}</span><div class="zau-t"><b>${zhEsc(zauText(e))}</b>` +
      `<div class="zau-b"><i style="width:${Math.round((e[2] / e[1]) * 100)}%"></i><span>${zauStandText(e)}</span></div></div>` +
      (v ? `<span class="zau-ok">${ZHI.ok}</span>` : A.t ? (D.los ? '<span class="zau-pf" aria-hidden="true">›</span>' : '') : `<button type="button" data-zau="tausch:${i}">${ZHI.tausch}<span>Tauschen</span></button>`) + '</div>';
  };
  B.el.innerHTML = `<div class="zau-k">${ZHI.liste}<div><b>Aufgaben heute</b><small>Neue in ${rest}</small></div><span class="zau-lohn"><small>je Aufgabe</small>${ZA_MUENZE}${zhhKurz(L.gold)}<i>EP</i>${zhhKurz(L.xp)}</span>` +
    `<button type="button" class="zau-x" data-zau="zu" aria-label="Schließen">${ZST_X}</button></div><div class="zau-l">${A.l.map(zeile).join('')}</div>` +
    `<div class="zau-f"><div class="zau-tag${A.h ? ' an' : ''}">${zstTruheKlein(3)}<div><b>Tagestruhe</b><small>${A.h ? 'geschafft' : 'für alle drei'}</small></div>${truhen ? '<button type="button" data-zst="auf">Öffnen</button>' : ''}</div>` +
    `<div class="zau-wo"><div><b>Wochentruhe</b><div class="zau-p" aria-label="${A.w} von ${ZAU.woche} Tagen">${Array.from({ length: ZAU.woche }, (_, i) => `<i${i < A.w ? ' class="an"' : ''}></i>`).join('')}</div></div>${zstTruheKlein(4)}</div></div>`;
}

// === Einhängen: was zählt ==================================================================================================
if (typeof zhErnten === 'function') {
  const _zauErnten = zhErnten;
  // eslint-disable-next-line no-global-assign
  zhErnten = function () {
    const m = _zauErnten.apply(this, arguments);
    if (m) {
      const E = zh.ernte;
      zauPlus('ernte');
      if (E && E.c) zauPlus('sorte', E.n, E.c.id);
    }
    return m;
  };
  const _zauSaeen = zhSaeen;
  // eslint-disable-next-line no-global-assign
  zhSaeen = function (i) {
    const Z = game.player ? zhState(game.player) : null;
    const leer = !!Z && !Z.beet[i];
    const m = _zauSaeen.apply(this, arguments);
    if (leer && Z.beet[i]) zauPlus('saat');
    return m;
  };
}
// Zähler, die es schon gibt: vorher und nachher vergleichen
const zauZaehler = (fn, lesen, art) => function () {
  const p = game.player;
  const vor = (p && lesen(p)) || 0;
  const r = fn.apply(this, arguments);
  if (p) zauPlus(art, (lesen(p) || 0) - vor);
  return r;
};
/* eslint-disable no-global-assign */
if (typeof zaMineLeeren === 'function') zaMineLeeren = zauZaehler(zaMineLeeren, (p) => p.zuhause && p.zuhause.gmSum, 'mine');
if (typeof zaHofLeeren === 'function') zaHofLeeren = zauZaehler(zaHofLeeren, (p) => p.zuhause && p.zuhause.hofSum, 'hof');
if (typeof saftPressen === 'function') saftPressen = zauZaehler(saftPressen, (p) => p.koch && p.koch.saftN, 'saft');
if (typeof kochKochen === 'function') kochKochen = zauZaehler(kochKochen, (p) => p.koch && p.koch.n, 'koch');
// eine Turmfähigkeit kostet Gold (im Baukasten zählt erst das Ende, siehe zhBauEnde)
if (typeof ztFkAusbauen === 'function') {
  const _zauFk = ztFkAusbauen;
  ztFkAusbauen = function () {
    const g = game.player.gold;
    const r = _zauFk.apply(this, arguments);
    if (!ZBK.an && game.player.gold < g) zauPlus('bau');
    return r;
  };
}
if (typeof zhAusruhen === 'function') {
  const _zauRuhen = zhAusruhen;
  zhAusruhen = function () {
    const r = _zauRuhen.apply(this, arguments);
    if (r) zauPlus('ruhe');
    return r;
  };
}
if (typeof zaAuftrag === 'function') {
  const _zauAuftrag = zaAuftrag;
  zaAuftrag = function () {
    _zauAuftrag.apply(this, arguments);
    if (!ZBK.an) zauPlus('bau');
  };
}
// Im Baukasten lässt sich alles rückgängig machen: gezählt wird erst beim Verlassen, wenn mehr dasteht als vorher oder etwas bezahlt ist
const zauStuecke = (Z) => (Z.hs ? 1 : 0) + ['bau', 'mauer', 'turm'].reduce((a, k) => a + (Z[k] || []).length, 0) + zauBeete(Z) + Object.values(zgBdZahl(Z.bd)).reduce((a, n) => a + n, 0);
if (typeof zhBauEnde === 'function') {
  const _zauBauEnde = zhBauEnde;
  zhBauEnde = function () {
    const U = (ZBK.an && ZBK.undo) || [];
    const neu = U.some((u) => u.gold < 0) || (U.length > 0 && zauStuecke(zhState(game.player)) > zauStuecke(U[0].S));
    const r = _zauBauEnde.apply(this, arguments);
    if (neu) zauPlus('bau');
    return r;
  };
}
if (typeof zuEnde === 'function') {
  const _zauEnde = zuEnde;
  zuEnde = function (win) {
    const L = ZUL;
    const lief = !!L && L.ph === 'lauf';
    const r = _zauEnde.apply(this, arguments);
    if (lief) {
      if (L.tot) zauPlus('mobs', L.tot);
      if (win) {
        zauPlus('welle');
        if (L.st) zauPlus('sterne', zstZahl(L.st.b));
      }
    }
    return r;
  };
}
/* eslint-enable no-global-assign */

// === Klick und Takt ========================================================================================================
if (typeof window !== 'undefined') {
  window.addEventListener('click', (e) => {
    const b = e.target && e.target.closest ? e.target.closest('[data-zau]') : null;
    if (!b) return;
    e.stopPropagation();
    if (typeof ZHH !== 'undefined') ZHH.druck = 0;
    const [a, w] = b.dataset.zau.split(':');
    if (a === 'auf') zauOeffnen();
    else if (a === 'zu') zauZu();
    else if (a === 'tausch') zauTauschen(+w);
    else if (a === 'los') {
      zauZu();
      if (w === 'welle') wlOeffnen();
      else if (w === 'bauen') zhBauStart();
    }
  }, true);
  document.addEventListener('pointerdown', (e) => {
    if (ZAU.blatt && ZAU.blatt.an && !(e.target.closest && e.target.closest('#zauBlatt,#zauZeile,[data-zau],[data-zhh="aufgaben"]'))) zauZu();
  }, true);
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || !ZAU.blatt || !ZAU.blatt.an) return;
    e.stopPropagation();
    zauZu();
  }, true);
  setInterval(() => { try { zauTick(); } catch (err) { console.warn('Aufgaben:', err); } }, 300);
}
function zauTick() {
  if (typeof game === 'undefined' || !game.player || !game.running) {
    zauZu();
    ZAU.reihe.length = 0;
    return;
  }
  zauMelden();
  zauZeigen();
}

// === Aussehen ==============================================================================================================
function zauCss() {
  if (zauCss.da) return;
  zauCss.da = true;
  zstCss();
  const st = document.createElement('style');
  st.textContent = `
#zauBlatt{position:fixed;z-index:31;left:50%;top:50%;transform:translate(-50%,-50%);width:min(540px,calc(100vw - 16px));max-height:calc(100vh - 12px);overflow-y:auto;box-sizing:border-box;padding:10px 13px 12px;border-radius:16px;border:1.5px solid #c9a35a;color:#f4ecd0;font-size:13px;line-height:1.25;
 background:linear-gradient(180deg,rgba(66,52,32,.98),rgba(28,20,11,.99));box-shadow:0 0 0 1.5px #120c08,0 10px 34px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,240,190,.2);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;animation:zau-auf .16s ease-out}
#zauBlatt[hidden],#zauZeile[hidden]{display:none}#zauBlatt *,#zauZeile *{box-sizing:border-box}
@keyframes zau-auf{from{transform:translate(-50%,-47%);opacity:0}}
:is(#zauBlatt,#zauZeile) button{font:inherit;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#zauBlatt .zau-k{display:flex;align-items:center;gap:10px}#zauBlatt .zau-k>.zhi{width:36px;height:36px}#zauBlatt .zau-k>div{flex:1;min-width:0}#zauBlatt .zau-k b{display:block;font-size:19px;line-height:1.1;color:#ffe6a0}#zauBlatt .zau-k small{font-size:12.5px;color:#d9c69a}
#zauBlatt .zau-lohn{display:flex;align-items:center;gap:5px;padding:5px 11px 6px;border-radius:10px;background:rgba(0,0,0,.34);font-size:15px;font-weight:700;color:#ffe08a;white-space:nowrap}#zauBlatt .zau-lohn i:not(.za-mz){font-style:normal;margin-left:5px;color:#c9a8ff}#zauBlatt .zau-k .zau-lohn small{margin-right:3px;font-weight:400;font-size:12px;color:#d9c69a}
#zauBlatt .zau-x{width:34px;height:34px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.36);color:#f0dfae;display:flex;align-items:center;justify-content:center;flex:none}#zauBlatt .zau-x svg{width:17px;height:17px}
#zauBlatt .zau-l{display:grid;gap:7px;margin-top:10px}
#zauBlatt .zau-z{display:flex;align-items:center;gap:11px;min-height:56px;padding:5px 9px 5px 7px;border-radius:13px;background:linear-gradient(180deg,rgba(0,0,0,.24),rgba(0,0,0,.36));box-shadow:inset 0 0 0 1px rgba(201,163,90,.35)}
#zauBlatt .zau-z[data-zau]{cursor:pointer}#zauBlatt .zau-z[data-zau]:active{transform:scale(.99)}
#zauBlatt .zau-z.an{background:linear-gradient(180deg,rgba(96,122,44,.42),rgba(48,66,20,.5));box-shadow:inset 0 0 0 1px rgba(170,206,96,.6)}
.zau-i{position:relative;display:flex;align-items:center;justify-content:center;flex:none;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#7a6844,#2c2112 75%);box-shadow:0 0 0 1.5px #1a1008,0 0 0 3px #a08048}
.zau-i .zhi{width:31px;height:31px}.zau-i img{width:34px;height:34px;object-fit:contain;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
#zauBlatt .zau-t{flex:1;min-width:0}#zauBlatt .zau-t>b{display:block;font-size:15px;line-height:1.15;color:#fff3cf}#zauBlatt .zau-z.an .zau-t>b{color:#dcefae}
#zauBlatt .zau-b{position:relative;height:15px;margin-top:5px;border-radius:8px;overflow:hidden;background:rgba(0,0,0,.5);box-shadow:inset 0 0 0 1px rgba(255,236,190,.16)}#zauBlatt .zau-b i{position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(180deg,#ffe17a,#d9902a);box-shadow:inset 0 1px 0 rgba(255,255,255,.5)}
#zauBlatt .zau-z.an .zau-b i{background:linear-gradient(180deg,#c4ea6a,#5f9a2a)}#zauBlatt .zau-b span{position:absolute;inset:0;text-align:center;font-size:11px;font-weight:700;line-height:15px;color:#fff;text-shadow:0 0 2px #1a1008,0 1px 2px #1a1008,0 0 3px #1a1008}
#zauBlatt .zau-z button{display:flex;flex-direction:column;align-items:center;gap:1px;flex:none;padding:4px 7px 5px;border:0;border-radius:10px;background:rgba(0,0,0,.34);box-shadow:inset 0 0 0 1px rgba(201,163,90,.5);font-size:10.5px;color:#f0dfae}#zauBlatt .zau-z button .zhi{width:22px;height:22px}#zauBlatt .zau-z button:active{transform:scale(.94)}
#zauBlatt .zau-ok{flex:none;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center}#zauBlatt .zau-ok .zhi{width:32px;height:32px}#zauBlatt .zau-pf{flex:none;width:20px;text-align:center;font-size:26px;line-height:1;color:#e8c77a}
#zauBlatt .zau-f{display:flex;gap:8px;margin-top:9px}#zauBlatt .zau-f>div{display:flex;align-items:center;gap:9px;flex:1;min-width:0;min-height:54px;padding:4px 10px;border-radius:13px;background:rgba(0,0,0,.28);box-shadow:inset 0 0 0 1px rgba(201,163,90,.28)}
#zauBlatt .zau-f .zst-tb{width:46px;flex:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}#zauBlatt .zau-f b{display:block;font-size:13.5px;color:#ffe6a0}#zauBlatt .zau-f small{font-size:12px;color:#d9c69a}#zauBlatt .zau-f .zau-tag.an small{color:#c4ea6a;font-weight:700}
#zauBlatt .zau-wo{justify-content:space-between}#zauBlatt .zau-p{display:flex;gap:4px;margin-top:5px}#zauBlatt .zau-p i{width:13px;height:13px;border-radius:50%;background:#1a1109;box-shadow:inset 0 0 0 1.5px #6a5430}#zauBlatt .zau-p i.an{background:radial-gradient(circle at 36% 30%,#fff3b0,#ffc933 48%,#c9760f);box-shadow:0 0 0 1px #4a2706,0 0 6px rgba(255,200,60,.55)}
:is(#zauBlatt .zau-f,#zauZeile) button{margin-left:auto;padding:7px 14px 8px;border:0;border-radius:11px;font-weight:700;color:#3a2206;background:linear-gradient(180deg,#fff3c4,#ffcf52 52%,#dd9320);box-shadow:0 0 0 1.5px #120c08,inset 0 0 0 1px #fff0bc;white-space:nowrap}
#zauZeile{position:fixed;z-index:30;left:50%;top:max(44px,7vh);transform:translateX(-50%);display:flex;align-items:center;gap:11px;max-width:calc(100vw - 20px);padding:7px 16px 8px 10px;border-radius:17px;border:1.5px solid #e8b84a;color:#fff3cf;font-size:13px;line-height:1.2;white-space:nowrap;pointer-events:none;
 background:linear-gradient(180deg,rgba(84,64,32,.98),rgba(34,24,12,.99));box-shadow:0 0 0 1.5px #120c08,0 8px 24px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,240,190,.3);-webkit-user-select:none;user-select:none;animation:zau-ein .42s cubic-bezier(.2,1.5,.4,1)}
#zauZeile.truhe{pointer-events:auto}#zauZeile .zst-tb{width:50px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}#zauZeile b{display:block;font-size:16px;color:#ffe08a}#zauZeile small{font-size:13px;color:#f4ecd0}#zauZeile .zau-i{width:40px;height:40px}#zauZeile button{margin-left:6px}
#zauZeile .zau-plus{display:grid;gap:2px;margin-left:6px;font-weight:700;font-size:13.5px;color:#ffe08a}#zauZeile .zau-plus span{display:flex;align-items:center;gap:5px}#zauZeile .zau-plus i{font-style:normal}#zauZeile .zau-plus .ep{color:#d3b8ff}
@keyframes zau-ein{from{transform:translate(-50%,-26px) scale(.8);opacity:0}}
body.zau-auf #zhhEcke,body.zau-auf #btnAttack,body.zau-auf .hud-bottom{visibility:hidden}
#hud .zhh-chip.auf>i{background:linear-gradient(180deg,rgba(226,170,58,.8),rgba(160,98,20,.8))}
#zhHud .zau-box{margin-top:8px;padding-top:7px;border-top:1px solid rgba(214,200,140,.3);cursor:pointer}#zhHud .zau-box:hover b{text-decoration:underline}
#zhHud .zau-bk{display:flex;align-items:center;gap:7px;font-size:13px;color:#ffe6a0}#zhHud .zau-bk .zhi{width:20px;height:20px}#zhHud .zau-bk span{margin-left:auto;font-weight:700;color:#ffe08a}
#zhHud .zau-box ul{margin:4px 0 0;padding:0;list-style:none}#zhHud .zau-box li{display:flex;align-items:center;gap:7px;padding:1.5px 0;font-size:12.5px;line-height:1.25;color:#f4ecd0}#zhHud .zau-box li>span{flex:1;min-width:0}#zhHud .zau-box li small{color:#e8c77a;font-size:11.5px;font-variant-numeric:tabular-nums}
#zhHud .zau-box li::before{content:'';flex:none;width:11px;height:11px;margin:0 2px 0 4px;border-radius:50%;background:rgba(0,0,0,.35);box-shadow:inset 0 0 0 1.5px #a08048}#zhHud .zau-box li.an{color:#b9d98a}#zhHud .zau-box li.an::before{background:radial-gradient(circle at 36% 30%,#e6ffb0,#8fd04a 50%,#4a8a20);box-shadow:0 0 0 1px #24400c}
@media (max-height:430px){#zauBlatt{padding:7px 12px 9px}#zauBlatt .zau-l{gap:5px;margin-top:6px}#zauBlatt .zau-z{min-height:51px;padding-top:3px;padding-bottom:3px}#zauBlatt .zau-f{margin-top:6px}#zauBlatt .zau-f>div{min-height:48px;padding-top:2px;padding-bottom:2px}#zauBlatt .zau-k>.zhi{width:30px;height:30px}#zauBlatt .zau-f .zst-tb{width:42px}}
@media (max-width:480px){#zauBlatt .zau-k .zau-lohn small{display:none}#zauBlatt .zau-f .zst-tb{width:36px}#zauBlatt .zau-f>div{padding:4px 7px;gap:6px}#zauBlatt .zau-p i{width:11px;height:11px}}
`;
  document.head.appendChild(st);
}

// === Ratgeber und Ladebild =================================================================================================
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'karten', q: 'Was sind die Tagesaufgaben zu Hause?',
    a: () => 'Steht deine Mainbase, warten daheim jeden Tag <b>drei kleine Aufgaben</b> auf dich, zum Beispiel Beete ernten, eine Welle abwehren oder etwas verbessern. ' +
      'Du findest sie [[im Kasten „Dein Zuhause“|oben im Schild „Aufgaben“]]. Jede gibt sofort Gold und Erfahrung, alle drei zusammen eine <b>Tagestruhe</b>. ' +
      `Hast du an ${ZAU.woche} Tagen alle drei geschafft, bekommst du eine <b>Wochentruhe</b>. Die Tage müssen nicht hintereinander liegen: Machst du Pause, verlierst du nichts. ` +
      'Passt dir eine Aufgabe nicht, tausche sie. Das geht einmal am Tag. Um Mitternacht kommen neue.',
    k: 'tagesaufgabe tagesaufgaben aufgabe aufgaben täglich tag zuhause tagestruhe wochentruhe tauschen belohnung'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') MAPLOAD_TIPPS.push(['', () => 'Daheim warten jeden Tag drei kleine Aufgaben. Hast du alle geschafft, öffnest du eine Tagestruhe.', ZH.minLevel]);
