// Zuhause Teil 11 (seit 16.54): Samen – zum Säen braucht man einen Samen der Pflanze (vorher nur Gold). Samen verkauft die
// Gärtnerin, die in jeder Stadt und jedem Lager vor ihrem Samenstand steht; jede Ernte bringt 1–2 Samen zurück, so baut man
// sich seinen Vorrat selbst auf. Zum Start liegen ein paar bereit. Am freien Beet wählt man den Samen gleich in der Anzeige
// oben links (ein Knopf je Sorte mit der Zahl), im Reiter „Zuhause“ wie bisher oder für alle freien Beete auf einmal.
// Spielstand: p.zuhause.samen = { Saat: Zahl } (zsPruefen, aus zhBeetPruefen), p.zuhause.samenTipp = Hinweis gezeigt.
// Lädt nach zuhause-tuerme2d.js; Säen und Ernten selbst stehen in zuhause.js (zhSaeen, zhErnten).
const ZS = {
  id: 'gaertnerin',
  namen: { 1: 'Sumire', 2: 'Zaina', 3: 'Gerda', 4: 'Rosa', 5: 'Wurza', 6: 'Safra', 7: 'Runa', 8: 'Distel', 9: 'Kressa', 10: 'Flora', 11: 'Viola', 12: 'Hasel',
    13: 'Malve', 14: 'Mohna', 15: 'Enzia', 16: 'Iris', 17: 'Lilia', 18: 'Linde', 19: 'Kamille' },
  max: 9999,
  mengen: [1, 5, 10],
  // je Saat: Name der Samen, Farbe der Körner
  saat: {
    kraeuter: ['Kräutersamen', '#8a7a4a'], moehren: ['Möhrensamen', '#b88a4a'], zwiebeln: ['Zwiebelsamen', '#3a3434'], kartoffeln: ['Saatkartoffeln', '#c8a060'],
    beeren: ['Sonnenbeersamen', '#e8a030'], kuerbis: ['Kürbissamen', '#efe2c0'], erdbeeren: ['Erdbeersamen', '#e8c860'], tomaten: ['Tomatensamen', '#e6d0a0'],
    mais: ['Maissamen', '#f0c830'], sonnenblumen: ['Sonnenblumensamen', '#4a4440']
  },
  // Startvorrat [neu im Garten, wer schon geerntet oder gesät hat]; alles andere startSonst
  start: { kraeuter: [3, 5], moehren: [6, 8], zwiebeln: [4, 6], kartoffeln: [4, 6], beeren: [1, 3], kuerbis: [1, 3] },
  startSonst: [2, 4]
};
const zsName = (cid) => (ZS.saat[cid] ? ZS.saat[cid][0] : 'Samen');
const zsZahl = (Z, cid) => (Z && Z.samen && Z.samen[cid]) || 0;
const zsOffen = (c, gs) => !(c.gs && gs < c.gs);
// für den Schlüssel der Anzeige: ändert sich mit jedem Samen
const zsKey = (Z) => ZH.saat.map((c) => zsZahl(Z, c.id)).join('.');

// Spielstand prüfen (aus zhBeetPruefen): beim ersten Mal der Startvorrat für alle Sorten, die man schon säen darf
function zsPruefen(Z) {
  if (!Z.samen || typeof Z.samen !== 'object' || Array.isArray(Z.samen)) {
    const alt = (Z.ernten || 0) > 0 || (Array.isArray(Z.beet) && Z.beet.some(Boolean)) ? 1 : 0;
    const gs = zhGs(Z);
    Z.samen = {};
    for (const c of ZH.saat) if (zsOffen(c, gs)) Z.samen[c.id] = (ZS.start[c.id] || ZS.startSonst)[alt];
    return;
  }
  for (const k of Object.keys(Z.samen)) {
    const n = Z.samen[k];
    if (!Object.prototype.hasOwnProperty.call(ZH.saatBy, k) || !Number.isInteger(n) || n <= 0) delete Z.samen[k];
    else if (n > ZS.max) Z.samen[k] = ZS.max;
  }
}
function zsGeben(Z, cid, n) {
  if (!ZH.saatBy[cid] || !(n > 0)) return;
  Z.samen[cid] = Math.min(ZS.max, zsZahl(Z, cid) + n);
}
function zsNehmen(Z, cid) {
  const n = zsZahl(Z, cid);
  if (!(n > 0)) return false;
  if (n > 1) Z.samen[cid] = n - 1;
  else delete Z.samen[cid];
  return true;
}
// Samen aus einer Ernte: einer sicher, der zweite in der Hälfte der Fälle, mit der Gartenstufe öfter (bis 77 %)
const zsZurueck = (gs) => 1 + (Math.random() < 0.5 + 0.03 * (Math.max(1, gs) - 1) ? 1 : 0);
const zsSamenText = (n) => `${n} Samen`;
const zsWo = 'Samen verkauft die Gärtnerin in jeder Stadt.';

// --- Bild einer Samentüte (64 × 64): Papiertüte mit dem Bild der Pflanze, davor ein paar Körner -------------------------
const zsIcons = new Map();
function zsLeinwand(cid) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const U = typeof AN_UMRISS !== 'undefined' ? AN_UMRISS : '#2a1a10';
  const F = typeof ZB_FARBE !== 'undefined' && ZB_FARBE[cid] ? ZB_FARBE[cid] : ['#c8a060', '#4a8a3a'];
  const S = ZH.saatBy[cid];
  g.lineJoin = 'round';
  g.save();
  g.translate(31, 32);
  g.rotate(-0.07);
  // Tüte mit gefaltetem Rand, unten ein farbiger Streifen
  anPoly(g, [[-18, -24], [18, -24], [20, 25], [17, 28], [-17, 28], [-20, 25]], '#ecdcb4', U, 1.6);
  anPoly(g, [[-18.3, -14], [18.3, -14], [18, -24], [-18, -24]], F[1], null);
  anPoly(g, [[-18, -24], [18, -24], [18.2, -19.6], [-18.2, -19.6]], 'rgba(255,255,255,0.28)', null);
  anPoly(g, [[-19.7, 18], [19.7, 18], [20, 25], [17, 28], [-17, 28], [-20, 25]], F[0], null);
  anPoly(g, [[-18, -24], [18, -24], [20, 25], [17, 28], [-17, 28], [-20, 25]], null, U, 1.6);
  g.strokeStyle = 'rgba(70,45,20,0.35)';
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(-18.3, -14); g.lineTo(18.3, -14); g.stroke();
  // Falz an der Seite
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.beginPath(); g.moveTo(-15.4, -12); g.lineTo(-16.6, 16); g.stroke();
  g.restore();
  // Bild der Pflanze auf der Tüte
  if (S && typeof anFangLeinwand === 'function') {
    try {
      g.save();
      g.translate(31, 34);
      g.rotate(-0.07);
      g.drawImage(anFangLeinwand(S.ernte), -17, -17, 34, 34);
      g.restore();
    } catch (err) { /* ohne Bild */ }
  }
  // Körner davor
  const korn = ZS.saat[cid] ? ZS.saat[cid][1] : '#c8a060';
  const gross = cid === 'kartoffeln' ? 1.5 : 1;
  for (const [x, y, a] of [[44, 55, 0.5], [51, 51, -0.4], [53, 58, 1.1], [46, 61, -0.9]]) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    anOval(g, 0, 0, 3.8 * gross, 2.6 * gross, korn, U, 1.1);
    anOval(g, -1, -0.7, 1.2 * gross, 0.7 * gross, 'rgba(255,255,255,0.45)');
    g.restore();
  }
  return c;
}
function zsIcon(cid) {
  let u = zsIcons.get(cid);
  if (!u) {
    try { u = zsLeinwand(cid).toDataURL(); } catch (err) { u = ''; }
    zsIcons.set(cid, u);
  }
  return u;
}

// --- Am Beet: Samen gleich in der Anzeige wählen ------------------------------------------------------------------------
function zsCss() {
  if (zsCss.da) return;
  zsCss.da = true;
  const st = document.createElement('style');
  st.textContent =
    '#zhHud .zs-wahl{display:flex;flex-wrap:wrap;gap:5px;width:100%}' +
    '#zhHud .zs-chip{position:relative;padding:1px 3px 0;width:42px;height:42px;background:linear-gradient(180deg,#f7ecc9,#d9c08a);border-color:#7a6032}' +
    '#zhHud .zs-chip img{width:34px;height:34px;display:block;margin:0 auto}' +
    '#zhHud .zs-chip b{position:absolute;right:2px;bottom:1px;min-width:15px;padding:0 3px;border-radius:7px;background:#2c3a1e;color:#fff6d0;font-size:11px;line-height:15px;text-align:center}' +
    '#zhHud .zs-chip.an{border-color:#fff0a8;box-shadow:0 0 0 2px #e8b03a}' +
    '.zh-seite .zs-leer small{color:#ffb79a;opacity:1}.zh-seite .zh-saat .zs-n{color:#d8f0a8;font-weight:700;opacity:1}' +
    '.zs-laden .shop-item.zs-zu{opacity:.62}.zs-hat{color:#4f7a2c;font-weight:700}';
  document.head.appendChild(st);
}
// Knöpfe am freien Beet: je Sorte im Vorrat die Tüte mit der Zahl; ohne Samen steht da, wo es welche gibt
function zsHudKnoepfe(Z, i) {
  zsCss();
  const gs = zhGs(Z);
  const L = ZH.saat.filter((c) => zsOffen(c, gs) && zsZahl(Z, c.id) > 0);
  if (!L.length) return `<div class="zh-l zs-ohne">Keine Samen mehr. ${zsWo}</div><button type="button" data-zh="garten">Saatgut</button>`;
  return '<div class="zs-wahl">' + L.map((c) => `<button type="button" class="zs-chip${c.id === Z.wahl ? ' an' : ''}" data-zh="saeen" data-i="${i}" data-c="${c.id}" ` +
    `title="${zhEsc(c.name)} säen" aria-label="${zhEsc(c.name)} säen, ${zsSamenText(zsZahl(Z, c.id))}"><img src="${zsIcon(c.id)}" alt=""><b>${zsZahl(Z, c.id)}</b></button>`).join('') +
    '</div><button type="button" data-zh="garten">Saatgut</button>';
}
// Beim Säen fallen Körner in die Erde, dazu ein wenig aufgewirbelte Krume
function zsSaatBild(s, i, cid) {
  if (typeof particles !== 'function') return;
  const B = zhBeetAt(s, i);
  const korn = ZS.saat[cid] ? ZS.saat[cid][1] : '#c8a060';
  for (const d of [-0.95, 0, 0.95]) {
    const [dx, dy] = B.lang ? [0, d * TILE] : [d, 0];
    particles(B.x + dx * TILE, B.y + dy - 26, { count: 7, color: [korn, lighter(korn, 0.25)], angle: Math.PI / 2, spread: 0.5, speed: [30, 62], life: [0.3, 0.5], size: [1.5, 2.3], drag: 0.3, jitter: 9, gravity: 240 });
    particles(B.x + dx * TILE, B.y + dy, { count: 4, color: ['#6a4a30', '#8a6442'], angle: -Math.PI / 2, spread: 2.2, speed: [10, 26], life: [0.25, 0.45], size: [1.4, 2.4], drag: 2, jitter: 10 });
  }
}
// Einmal je Spielfigur: zum Säen braucht man jetzt Samen
function zsHinweis(Z) {
  if (Z.samenTipp) return;
  Z.samenTipp = 1;
  zhMsg('Dein Garten · Zum Säen brauchst du Samen – ein paar liegen schon bereit. Neue verkauft die Gärtnerin in jeder Stadt, und jede Ernte gibt 1–2 zurück.', 'level');
}

// --- Laden der Gärtnerin ------------------------------------------------------------------------------------------------
function zsKaufen(cid, n) {
  const p = game.player;
  const c = ZH.saatBy[cid];
  if (!p || !c || !(n > 0)) return '';
  if (p.level < ZH.minLevel) return `Dein eigener Garten wartet ab Stufe ${ZH.minLevel} auf dich.`;
  if (!(typeof nearTrader === 'function' && nearTrader())) return '';
  const Z = zhState(p);
  if (!zsOffen(c, zhGs(Z))) return `${zsName(cid)} – ab Gartenstufe ${c.gs}`;
  const preis = c.kauf * n;
  if (!(p.gold >= preis)) return 'Dafür reicht dein Gold nicht.';
  if (zsZahl(Z, cid) + n > ZS.max) return 'So viele Samen passen nicht in deinen Beutel.';
  p.gold -= preis;
  zsGeben(Z, cid, n);
  zh.key = '';
  if (typeof anTon === 'function') anTon('gold', { vol: 0.35 }, 'coin');
  if (typeof ui !== 'undefined' && ui.log) ui.log(`Gekauft · ${n} × ${zsName(cid)}`, 'level');
  if (typeof saveGame === 'function') saveGame();
  return `Gekauft · ${n} × ${zsName(cid)}`;
}
const ZS_SPRUECHE = ['Aus einem Samen wird ein ganzer Korb – wenn du gießt.', 'Heb dir die Samen aus der Ernte auf, dann brauchst du mich bald nicht mehr.',
  'Möhren sind schnell, Kürbisse brauchen Geduld.', 'Mit jeder Ernte lernt dein Garten dazu. Dann habe ich Neues für dich.'];
function zsLadenRender(msg) {
  const p = game.player;
  const body = document.getElementById('npcBody');
  if (!p || !body) return;
  if (typeof anCss === 'function') anCss();
  zsCss();
  const Z = zhState(p);
  const gs = zhGs(Z);
  const zuJung = p.level < ZH.minLevel;
  const samen = (zuJung ? `<p class="hint-text">Ab Stufe ${ZH.minLevel} hast du ein eigenes Zuhause mit Gemüsegarten – dann komm wieder.</p>` : '') +
    '<div class="shop shop-klein zs-laden">' + ZH.saat.map((c) => {
      const zu = zuJung || !zsOffen(c, gs);
      const n = zsZahl(Z, c.id);
      const info = !zsOffen(c, gs) ? `ab Gartenstufe ${c.gs}` : `reif in ${zhDauerText(zhWachsZeit(c, Z) * 60000)} · du hast <span class="zs-hat">${anDe(n)}</span>`;
      return `<div class="shop-item${zu ? ' zs-zu' : ''}"><img class="shop-icon" src="${zsIcon(c.id)}" alt="">` +
        `<strong>${zsName(c.id)} <span class="price">${anDe(c.kauf)} Gold</span></strong><small>${info}</small>` +
        `<div class="buy">${ZS.mengen.map((m) => `<button class="mini-btn" type="button" data-zskauf="${c.id}" data-n="${m}" ${zu || p.gold < c.kauf * m ? 'disabled' : ''} title="${m} kaufen für ${anDe(c.kauf * m)} Gold">+${m}</button>`).join('')}</div></div>`;
    }).join('') + '</div><p class="hint">Ein Samen reicht für ein Beet. Jede Ernte gibt 1–2 Samen zurück.</p>';
  const da = ZH.saat.map((c) => ({ d: fangDef(c.ernte), n: fangN(p, c.ernte) })).filter((x) => x.d && x.n > 0);
  const ernte = '<div class="shop shop-klein">' + (da.map(({ d, n }) =>
    `<div class="shop-item"><img class="shop-icon" src="${fangIconUrl(d.id)}" alt=""><strong><span>${anEsc(d.name)}</span> × ${anDe(n)}</strong>` +
    `<small>${anDe(fangPreis(d))} Gold je Stück</small><div class="buy"><button class="mini-btn btn-sell" type="button" data-zssell="${d.id}" data-n="1">1</button>` +
    (n > 1 ? `<button class="mini-btn btn-sell" type="button" data-zssell="${d.id}" data-n="${n}">Alle · ${anDe(n * fangPreis(d))}</button>` : '') + '</div></div>').join('') ||
    '<p class="hint-text">Du hast gerade nichts aus deinem Garten dabei.</p>') + '</div>';
  body.innerHTML = `<p class="npc-kopf"><span>„${anEsc(ZS_SPRUECHE[(Math.floor(game.time / 20) + (Z.ernten || 0)) % ZS_SPRUECHE.length])}“</span><span>Gold <span class="price">${anDe(p.gold)}</span></span></p>` +
    npcTabsHtml('gaertnerin', [{ id: 'samen', label: 'Samen', html: samen }, { id: 'ernte', label: 'Ernte verkaufen', html: ernte }]) +
    `<p class="gear-msg">${msg ? anEsc(msg) : ''}</p>`;
  npcTabsWire(body, () => zsLadenRender());
  body.querySelectorAll('[data-zskauf]').forEach((b) => b.addEventListener('click', () => zsLadenRender(zsKaufen(b.dataset.zskauf, Number(b.dataset.n)))));
  body.querySelectorAll('[data-zssell]').forEach((b) => b.addEventListener('click', () => {
    const n = Number(b.dataset.n);
    if (n > 1 && typeof armConfirm === 'function' && !armConfirm(b)) return;
    const d = fangDef(b.dataset.zssell);
    const g = fangVerkaufen(b.dataset.zssell, n);
    zsLadenRender(g && d ? `Verkauft · ${Math.round(g / fangPreis(d))} × ${d.name} · ${anDe(g)} Gold` : '');
  }));
}
if (typeof ui !== 'undefined' && typeof ui.openNpc === 'function') {
  const _zsOpenNpc = ui.openNpc;
  ui.openNpc = function (npc) {
    const r = _zsOpenNpc.apply(this, arguments);
    if (npc && npc.id === ZS.id) zsLadenRender();
    return r;
  };
}

// --- Gärtnerin mit Samenstand in jeder Stadt und jedem Lager --------------------------------------------------------------
// Platz für sie und den Stand hinter ihr (2,5 Kacheln breit, eine gute Kachel nach Norden): Aus allen freien Stellen im
// Umkreis der Händlerin gewinnt die mit den wenigsten Punkten – der Stand soll niemanden verdecken, sie selbst soll nichts
// verdecken, und die Wege bleiben frei. Feste Rechnung ohne Zufall: alle Mitspieler sehen sie an derselben Stelle.
const ZS_HOCH = new Set(['stand', 'tower', 'gate', 'statue', 'zierbrunnen', 'holzturm', 'holztor', 'kristallturm', 'well', 'totem', 'turmbau', 'wallbanner', 'horse', 'waesche']);
function zsPlatz(w, mapId) {
  const h = townPlace(mapId, 'haendler') || townPlace(mapId, 'frei');
  if (!h) return null;
  const nah = (o) => Math.abs(o.x / TILE - h.x) < 24 && Math.abs(o.y / TILE - h.y) < 24;
  const props = w.props.filter(nah).map((pr) => [pr.x / TILE, pr.y / TILE, ZS_HOCH.has(pr.type)]);
  const leute = w.npcs.filter((n) => !n.wander && nah(n)).map((n) => [n.x / TILE, n.y / TILE, n.id === 'weltentor' || n.id === 'eingang']);
  const laeufer = w.npcs.filter((n) => n.wander && nah(n)).map((n) => [n.homeX / TILE, n.homeY / TILE]);
  // Wege zu den Toren (Mittellinien) in der Nähe
  const wege = [];
  for (const R of w.roads || []) {
    if (R.map !== mapId || !R.pts) continue;
    for (let i = 0; i < R.pts.length; i += 2) if (Math.abs(R.pts[i] - h.x) < 24 && Math.abs(R.pts[i + 1] - h.y) < 24) wege.push([R.pts[i], R.pts[i + 1]]);
  }
  const at = (x, y) => Math.floor(y) * MAP_W + Math.floor(x);
  const boden = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && w.obj[at(x, y)] === OBJ.NONE && !LIQUID.has(w.ground[at(x, y)]);
  const drin = (x, y) => typeof inVillage !== 'function' || inVillage(x * TILE, y * TILE);
  let best = null;
  for (let oy = -18; oy <= 18; oy += 0.5) for (let ox = -18; ox <= 18; ox += 0.5) {
    const x = Math.round((h.x + ox) * 2) / 2;
    const y = Math.round((h.y + oy) * 2) / 2;
    if (!boden(x, y) || !drin(x, y) || !drin(x - 1.4, y - 2) || !drin(x + 1.4, y - 2) || !drin(x, y + 1.2)) continue;
    let ok = true;
    let pfad = 0;
    for (let j = 0; j <= 6 && ok; j++) for (let k = 0; k <= 4 && ok; k++) {
      const bx = x - 1.45 + k * 0.725;
      const by = y - 1.9 + j * 0.533;
      if (!boden(bx, by)) ok = false;
      else if (w.ground[at(bx, by)] === GROUND.PATH || w.deco[at(bx, by)] === DECO.BRIDGE) pfad++;
    }
    if (!ok || hyp(x - CENTER_X, y - (CENTER_Y + 1)) < 3) continue;
    let p = hyp(ox, oy) * 0.22 + (pfad / 35) * 9;
    for (const [nx, ny, tor] of leute) {
      const dx = Math.abs(nx - x);
      const dy = ny - y;
      if (hyp(dx, dy) < (tor ? 4 : 2.2) || hyp(dx, dy + 1.25) < (tor ? 3.6 : 2)) { ok = false; break; }
      if (dx < 2.5 && dy < -1 && dy > -5.4) p += 7 * (1 - Math.max(0, dx - 1.6) / 0.9);
      else if (dx < 2 && dy > 0 && dy < 3.4) p += 9;
      else if (hyp(dx, dy) < 3) p += 2;
    }
    if (!ok) continue;
    for (const [nx, ny] of laeufer) if (Math.abs(nx - x) < 3.1 && Math.abs(ny - y) < 2.4) p += 5;
    for (const [px, py, hoch] of props) {
      const dx = Math.abs(px - x);
      const dy = py - y;
      if (dx < (hoch ? 2.9 : 1.8) && dy > (hoch ? -3 : -2.4) && dy < (hoch ? 1.2 : 0.9)) p += hoch ? 14 : 9;
      else if (hoch && dx < 2.4 && dy > 0 && dy < 4) p += 15;
      else if (hoch && dx < 2.6 && dy < 0 && dy > -4.8) p += 4;
      else if (!hoch && dx < 1.3 && dy > 0 && dy < 2) p += 2;
    }
    // Häuser, Mauern und Bäume südlich davor verdecken sie
    for (const by of [2, 3, 4]) for (const bx of [-1, 0, 1]) {
      const o = w.obj[at(x + bx, y + by)];
      if (o !== OBJ.NONE) p += o === OBJ.TREE || o === OBJ.PINE || o === OBJ.BLOSSOM || o === OBJ.DEADTREE ? 24 : 1.6;
    }
    let wd = 2.6;
    for (const [rx, ry] of wege) wd = Math.min(wd, hyp(rx - x, ry - (y - 0.6)));
    p += (2.6 - wd) * 4;
    // Brücken und Stege münden nicht in den Stand
    for (const by of [-4, -3, 1, 2, 3, 4]) if (w.deco[at(x, y + by)] === DECO.BRIDGE) p += 1.5;
    for (const bx of [-3, -2, 2, 3]) if (w.deco[at(x + bx, y)] === DECO.BRIDGE) p += 1.5;
    if (!best || p < best.p - 1e-6) best = { x, y, p };
  }
  return best;
}
if (typeof generateWorld === 'function' && typeof townPlace === 'function') {
  const _zsGenerateWorld = generateWorld;
  // eslint-disable-next-line no-global-assign
  generateWorld = function () {
    const w = _zsGenerateWorld.apply(this, arguments);
    for (const mapId of [1].concat((w.maps || []).map((m) => m.id))) {
      try {
        const at = zsPlatz(w, mapId);
        if (!at) continue;
        w.npcs.push({ id: ZS.id, name: `Gärtnerin ${ZS.namen[mapId] || ''}`.trim(), x: at.x * TILE, y: at.y * TILE, r: 11, restYaw: 0, facing: 1 });
        w.props.push({ type: 'stand', roof: ZS.id, x: at.x * TILE, y: (at.y - 1.25) * TILE, rot: 0 });
      } catch (err) {
        console.warn('Gärtnerin: kein Platz auf Map ' + mapId, err);
      }
    }
    return w;
  };
}
if (typeof TRADERS !== 'undefined' && !TRADERS.includes(ZS.id)) TRADERS.push(ZS.id);
if (typeof NPC_TALK_LABEL !== 'undefined') NPC_TALK_LABEL[ZS.id] = 'Samen';
if (typeof NPC_LINES !== 'undefined') NPC_LINES[ZS.id] = ['Frische Samen, frische Erde!', 'Gieß sie, und sie danken es dir.', 'Aus eins mach viele.'];
if (typeof STAND_COLORS !== 'undefined') STAND_COLORS[ZS.id] = '#4f8a46';

// --- Aussehen der Gärtnerin: grünes Kleid, helle Schürze, rotes Kopftuch mit Blume ---------------------------------------
if (typeof NPC_ART !== 'undefined' && typeof villagerArt === 'function') {
  NPC_ART[ZS.id] = (ctx) => villagerArt(ctx, {
    skin: '#e8bd96', robe: '#4f8a46', torso: '#4f8a46', sleeve: '#efe4c8', cuff: '#d8c49a', boots: '#5a4030', eyes: { blush: true },
    behind: (c) => {
      // Zopf über der Schulter
      box(c, -9.4, -33, 3.6, 15, 1.8, '#8a4a22');
      box(c, -9.6, -19.4, 4, 2.2, 0.8, '#c8402f');
    },
    body: (c) => {
      box(c, -6, -18, 12, 14.5, 3, '#f0e6cc');
      box(c, -9.2, -14, 18.4, 2.4, 1, '#8a5a34');
      box(c, -4.4, -10.4, 8.8, 5, 1.2, '#dccfa8');
      // Kräuter aus der Tasche
      for (const [x, h, f] of [[-2.6, 4.6, '#4f9a36'], [0, 5.6, '#6ab84a'], [2.6, 4.4, '#4f9a36']]) stroke(c, f, 1.1, [[x, -10], [x * 1.2, -10 - h]]);
      dot(c, 0, -16, 1.1, 1.1, '#ffd34d');
    },
    head: (c, cx, cy) => {
      hairCap(c, cx, cy, '#8a4a22', 5);
      paintShape(c, () => {
        c.beginPath();
        c.moveTo(cx - 11.8, cy - 1.5);
        c.quadraticCurveTo(cx - 12.5, cy - 13.5, cx, cy - 13.8);
        c.quadraticCurveTo(cx + 12.5, cy - 13.5, cx + 11.8, cy - 1.5);
        c.quadraticCurveTo(cx, cy - 8.6, cx - 11.8, cy - 1.5);
        c.closePath();
      }, '#c8402f', cx - 12, cy - 14, 24, 13);
      for (const [x, y] of [[-6.5, -8], [-1.5, -10.6], [4, -9.8], [0.5, -7.6]]) dot(c, cx + x, cy + y, 0.9, 0.9, '#ffe9c8');
      // Blume am Tuch
      for (let k = 0; k < 5; k++) dot(c, cx + 9.4 + Math.cos(k * 1.257) * 2.1, cy - 6.6 + Math.sin(k * 1.257) * 2.1, 1.5, 1.5, '#fff6e0');
      dot(c, cx + 9.4, cy - 6.6, 1.3, 1.3, '#ffc82a');
    },
    extra: (c) => {
      // Gießkanne in der rechten Hand
      box(c, 8.6, -11.5, 9.4, 8, 1.6, '#5a8aa8');
      box(c, 8.6, -11.5, 9.4, 1.6, 0.6, '#8ab8d0');
      stroke(c, '#4a7a96', 2, [[17.6, -5.6], [23, -11.6]]);
      box(c, 21.4, -13.8, 4, 3, 0.9, '#7aaac4');
      stroke(c, '#3f6a84', 1.3, [[9.6, -11.5], [11, -15.4], [15.6, -15.4], [17, -11.5]]);
    }
  });
}
if (typeof NPC3 !== 'undefined') {
  NPC3[ZS.id] = { skin: '#e8bd96', robe: '#4f8a46', torso: '#4f8a46', sleeve: '#efe4c8', pants: '#4f8a46', boots: '#5a4030', hemTrim: '#d8c49a', cuff: '#d8c49a', collar: '#efe4c8',
    hair: { style: 4, color: '#8a4a22' }, tuch: '#c8402f', apron: '#f0e6cc', belt: '#8a5a34', eyeShape: 2 };
}
if (typeof NPC_FORM !== 'undefined') {
  NPC_FORM[ZS.id] = { female: true, legLen: 0.35, headForm: { w: 0.99, h: 0.99 }, mark: 1, gesicht: { augen: { k: 1.04 }, nase: { k: 0.94, knolle: 1 }, braue: { d: 0.95, y: 0.01 }, mund: { b: 1.1, laecheln: 1 } } };
}
if (typeof NPC_ICONS !== 'undefined') {
  // Keimling mit zwei Blättern
  NPC_ICONS[ZS.id] = (ctx) => {
    stroke(ctx, '#4a8a2e', 2, [[0, 7], [0, -1]]);
    poly(ctx, [[0, -1], [-8.5, -3], [-7, -8], [-1.5, -6.5]], '#7ac04a');
    poly(ctx, [[0, -1], [8.5, -4.5], [6.5, -9.5], [1, -7]], '#5aa83a');
    poly(ctx, [[-6, 7], [6, 7], [4, 9.5], [-4, 9.5]], '#8a5a34');
  };
}

// --- Samenstand in 3D ----------------------------------------------------------------------------------------------------
if (typeof STAND3 !== 'undefined') {
  const TON = '#b8653a';
  // Samentüte: Papier, oben grün, darauf die Frucht mit Blatt
  const tuete = (b, M, x, y, z, ry, cid) => {
    const F = typeof ZB_FARBE !== 'undefined' && ZB_FARBE[cid] ? ZB_FARBE[cid] : ['#e8822a', '#4f8f3a'];
    const v = (d, h) => [x + Math.sin(ry) * d, y + h, z + Math.cos(ry) * d];
    b.add(wbox(0.15, 0.2, 0.035, 0.008), '#ecdcb4', { parent: M, p: v(0, 0.1), r: [-0.12, ry, 0] });
    b.add(tinyBox(0.152, 0.045, 0.037), F[1], { parent: M, p: v(-0.01, 0.182), r: [-0.12, ry, 0] });
    b.add(sphere3(1, 8, 6), F[0], { parent: M, p: v(0.018, 0.085), s: [0.045, 0.045, 0.012], r: [-0.12, ry, 0] });
    b.add(sphere3(1, 6, 4), F[1], { parent: M, p: v(0.022, 0.128), s: [0.03, 0.012, 0.008], r: [-0.12, ry, 0.5] });
  };
  // Blatt: flach, von (x, y, z) nach außen (Winkel a), k nach oben geneigt
  const blatt = (b, M, x, y, z, a, k, l, w, c) => b.add(sphere3(1, 7, 4), c, { parent: M, p: [x + Math.cos(a) * l * 0.5 * Math.cos(k), y + Math.sin(k) * l * 0.5, z + Math.sin(a) * l * 0.5 * Math.cos(k)], s: [l * 0.5, 0.012, w * 0.5], r: [0, -a, k] });
  // Tontopf mit Pflanze: 0 Tomate, 1 Lavendel, 2 Blume, 3 Keimling
  const topf = (b, M, x, y, z, s, art, c) => {
    b.add(lathe3('zstopf', [[0, 0], [0.07, 0], [0.092, 0.12], [0.108, 0.12], [0.108, 0.158], [0.086, 0.158], [0.08, 0.13], [0, 0.13]], 12), TON, { parent: M, p: [x, y, z], s, shade: 0.25 });
    b.add(cyl3(0.082, 0.082, 0.012, 10), '#3a2618', { parent: M, p: [x, y + 0.138 * s, z], s });
    const o = y + 0.14 * s;
    if (art === 3) {
      b.add(cyl3(0.008, 0.01, 0.07, 5), '#5a9a38', { parent: M, p: [x, o + 0.035 * s, z], s });
      blatt(b, M, x, o + 0.07 * s, z, 0.2, 0.35, 0.09 * s, 0.05 * s, '#7ac04a');
      blatt(b, M, x, o + 0.07 * s, z, 3.3, 0.35, 0.09 * s, 0.05 * s, '#5aa83a');
      return;
    }
    const g = ['#4f9a36', '#62b046', '#3f8a30'];
    for (let k = 0; k < 6; k++) blatt(b, M, x, o + (0.02 + (k % 2) * 0.05) * s, z, k * 1.05 + 0.4, 0.5 + (k % 3) * 0.2, 0.17 * s, 0.09 * s, g[k % 3]);
    if (art === 0) {
      b.add(limb3(0.3, 0.012, 0.014, 5), '#4a7a30', { parent: M, p: [x, o + 0.3 * s, z], s });
      for (let k = 0; k < 4; k++) blatt(b, M, x, o + (0.14 + k * 0.05) * s, z, k * 1.7, 0.3, 0.12 * s, 0.07 * s, g[k % 3]);
      for (const [dx, dy, dz] of [[0.06, 0.1, 0.06], [-0.06, 0.17, 0.05], [0.03, 0.25, 0.05]]) b.add(sphere3(0.036, 9, 7), c || '#e03a2a', { parent: M, p: [x + dx * s, o + dy * s, z + dz * s], s, shine: 0.5 });
    } else if (art === 1) {
      for (const [dx, dz, h] of [[0, 0, 0.3], [0.05, 0.03, 0.25], [-0.05, 0.02, 0.27], [0.02, -0.05, 0.24]]) {
        b.add(limb3(h, 0.006, 0.007, 4), '#5a8a3a', { parent: M, p: [x + dx * s, o + h * s, z + dz * s], s });
        b.add(sphere3(1, 6, 5), c || '#8a5ad0', { parent: M, p: [x + dx * s, o + h * s, z + dz * s], s: [0.02 * s, 0.055 * s, 0.02 * s] });
      }
    } else {
      b.add(limb3(0.26, 0.01, 0.012, 5), '#5a8a30', { parent: M, p: [x, o + 0.26 * s, z], s });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        b.add(sphere3(1, 6, 4), c || '#ffc820', { parent: M, p: [x + Math.cos(a) * 0.06 * s, o + (0.28 + Math.sin(a) * 0.045) * s, z + 0.02 * s - Math.sin(a) * 0.035 * s], s: [0.034 * s, 0.024 * s, 0.018 * s], r: [0, 0, a] });
      }
      b.add(sphere3(0.036, 8, 6), '#6a4220', { parent: M, p: [x, o + 0.285 * s, z + 0.03 * s], s });
    }
  };
  // offener Sack mit Körnern
  const sack = (b, M, x, z, s, korn) => {
    b.add(lathe3('zssack', [[0, 0], [0.17, 0], [0.21, 0.09], [0.205, 0.22], [0.18, 0.3], [0.215, 0.335], [0.205, 0.36], [0.165, 0.33], [0, 0.3]], 12), '#cbb48a', { parent: M, p: [x, 0.02, z], s, shade: 0.3 });
    b.add(cap3(0.17, 1.2, 0, Math.PI * 2, 12, 4), korn, { parent: M, p: [x, 0.2 * s, z], s });
    for (let k = 0; k < 7; k++) b.add(sphere3(0.024, 5, 4), k % 2 ? lighter(korn, 0.22) : darker(korn, 0.12), { parent: M, p: [x + Math.cos(k * 0.9 + 0.3) * 0.09 * s, 0.365 * s - (k % 3) * 0.008, z + Math.sin(k * 0.9 + 0.3) * 0.08 * s], s });
  };
  STAND3[ZS.id] = (b, M) => {
    stFrame3(b, M, { awning: ['#4f8a46', '#f4ecd0'], cloth: '#4f8a46' });
    // Schild mit Keimling
    b.add(wbox(0.6, 0.42, 0.05, 0.02), '#3a2618', { parent: M, p: [0, 2.12, -0.47] });
    b.add(wbox(0.52, 0.34, 0.03, 0.015), '#f4ecd0', { parent: M, p: [0, 2.12, -0.44] });
    b.add(cyl3(0.014, 0.018, 0.14, 6), '#5a8a30', { parent: M, p: [0, 2.06, -0.415] });
    for (const sx of [-1, 1]) b.add(sphere3(1, 8, 5), sx > 0 ? '#5aa83a' : '#7ac04a', { parent: M, p: [sx * 0.075, 2.16, -0.412], s: [0.085, 0.042, 0.014], r: [0, 0, sx * 0.45] });
    // Regal hinten: zwei Bretter mit Töpfen
    stShelf3(b, M, 1.9, 2, 0.8, 0.52);
    for (let k = 0; k < 6; k++) topf(b, M, -0.78 + k * 0.312, 0.82, -0.32, 0.92, [0, 1, 3, 2, 1, 0][k], [null, null, null, '#ff8a5a', '#d86ac0', '#ffa41a'][k]);
    for (let k = 0; k < 5; k++) topf(b, M, -0.72 + k * 0.36, 1.34, -0.32, 0.86, [2, 3, 0, 1, 2][k], ['#ffc820', null, null, null, '#f6f2ff'][k]);
    // Tresen: Stufe mit zwei Reihen Samentüten, eine je Sorte
    b.add(wbox(1.5, 0.1, 0.16, 0.015), ST3.woodL, { parent: M, p: [-0.18, 0.82, 0.16] });
    const L = ZH.saat.map((c) => c.id);
    for (let k = 0; k < 5; k++) {
      tuete(b, M, -0.8 + k * 0.31, 0.87, 0.16, (k - 2) * 0.05, L[k]);
      tuete(b, M, -0.66 + k * 0.31, 0.77, 0.36, (k - 2) * 0.06, L[(k + 5) % L.length]);
    }
    // Schale mit Körnern und Handschaufel
    b.add(lathe3('zsschale', [[0, 0], [0.09, 0], [0.15, 0.07], [0.14, 0.085], [0.08, 0.03], [0, 0.03]], 14), '#8a5a34', { parent: M, p: [0.86, 0.77, 0.3], shade: 0.2 });
    b.add(cap3(0.125, 1.0, 0, Math.PI * 2, 10, 4), '#efe2c0', { parent: M, p: [0.86, 0.73, 0.3] });
    // Säcke links, rechts eine Kiste mit Ernte und die Gießkanne
    sack(b, M, -1.36, 0.28, 1, '#b88a4a');
    sack(b, M, -1.5, -0.14, 0.92, '#3a3434');
    sack(b, M, -1.72, 0.32, 0.78, '#f0c830');
    stCrate3(b, M, 1.42, 0.0, 0.12, 0.4, '#a07a4a', 0.12);
    for (const [dx, dz, r] of [[-0.09, 0.06, 0.12], [0.1, -0.04, 0.105]]) {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        b.add(sphere3(1, 8, 6), k % 2 ? '#e8822a' : '#d87422', { parent: M, p: [1.42 + dx + Math.cos(a) * r * 0.5, 0.42, 0.12 + dz + Math.sin(a) * r * 0.5], s: [r * 0.58, r * 0.8, r * 0.58] });
      }
      b.add(cyl3(0.012, 0.018, 0.06, 5), '#6a7a2a', { parent: M, p: [1.42 + dx, 0.42 + r * 0.8, 0.12 + dz] });
    }
    // Gießkanne aus Blech
    const kx = 1.32;
    const kz = 0.62;
    b.add(cyl3(0.13, 0.145, 0.24, 14), '#6a98b4', { parent: M, p: [kx, 0.13, kz], shine: 0.7, shade: 0.2 });
    b.add(torus3(0.132, 0.012, Math.PI * 2, 4, 16), '#9ac4d8', { parent: M, p: [kx, 0.25, kz], r: [Math.PI / 2, 0, 0], shine: 0.8 });
    b.add(torus3(0.1, 0.013, Math.PI, 4, 12), '#4a7a96', { parent: M, p: [kx, 0.25, kz], shine: 0.7 });
    b.add(limb3(0.32, 0.018, 0.028, 6), '#6a98b4', { parent: M, p: [kx + 0.31, 0.33, kz], r: [0, 0, 0.92 - Math.PI / 2 + 0.05], shine: 0.7 });
    b.add(cyl3(0.045, 0.02, 0.04, 10), '#9ac4d8', { parent: M, p: [kx + 0.325, 0.345, kz], r: [0, 0, -0.75], shine: 0.8 });
    // Harke am linken Pfosten
    b.add(limb3(1.5, 0.017, 0.02, 6), '#a8844e', { parent: M, p: [-1.2, 1.55, 0.52], r: [0.05, 0, 0.1] });
    b.add(tinyBox(0.3, 0.03, 0.03), ST3.steel, { parent: M, p: [-1.2, 1.57, 0.52], r: [0, 0, 0.1], shine: 0.7 });
    for (let k = 0; k < 6; k++) b.add(horn3(0.09, 0.012, 4), ST3.steel, { parent: M, p: [-1.32 + k * 0.05, 1.575 + k * 0.004, 0.52], r: [0.5, 0, 0.1] });
    // große Sonnenblume am rechten Pfosten
    b.add(limb3(1.72, 0.022, 0.028, 6), '#5a8a30', { parent: M, p: [1.3, 1.72, -0.28] });
    for (let k = 0; k < 5; k++) blatt(b, M, 1.3, 0.45 + k * 0.24, -0.28, k * 2.2 + 0.4, 0.3, 0.26, 0.17, k % 2 ? '#4f8f3a' : '#5a9a40');
    b.add(cyl3(0.13, 0.13, 0.04, 16), '#6a4220', { parent: M, p: [1.3, 1.76, -0.22], r: [Math.PI / 2 - 0.35, 0, 0] });
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const t = 0.35;
      b.add(sphere3(1, 7, 4), k % 2 ? '#ffc820' : '#f8b018', { parent: M, p: [1.3 + Math.cos(a) * 0.185, 1.76 + Math.sin(a) * 0.185 * Math.cos(t), -0.22 - Math.sin(a) * 0.185 * Math.sin(t)], s: [0.075, 0.034, 0.012], r: [-t, 0, a] });
    }
  };
}

// --- Samenstand in 2D ----------------------------------------------------------------------------------------------------
if (typeof PROP_ART !== 'undefined' && PROP_ART.stand) {
  const _zsStand = PROP_ART.stand;
  const zsStand2 = (ctx) => {
    // Rückwand mit Regal und Töpfen
    for (const x of [-27, 24]) box(ctx, x, -52, 3.4, 52, 1, '#5a3a22');
    box(ctx, -24, -44, 48, 30, 1, '#6b4a2e');
    box(ctx, -24, -31.5, 48, 2.2, 0.6, '#b08c5c');
    const topf = (x, y, c, art) => {
      poly(ctx, [[x - 3, y - 4.6], [x + 3, y - 4.6], [x + 2.2, y], [x - 2.2, y]], '#b8653a');
      if (art === 3) { oval(ctx, x - 1.8, y - 6.4, 1.8, 1, '#7ac04a'); oval(ctx, x + 1.8, y - 7, 1.8, 1, '#5aa83a'); return; }
      oval(ctx, x, y - 6.4, 3.6, 2.6, '#4f9a36');
      if (art === 1) for (const d of [-2.2, 0, 2.2]) oval(ctx, x + d, y - 9.6, 0.9, 2.2, c);
      else if (art === 0) for (const [dx, dy] of [[-2, -6], [1.6, -7], [0, -9]]) dot(ctx, x + dx, y + dy, 1.2, 1.2, c);
      else { for (let k = 0; k < 6; k++) dot(ctx, x + Math.cos(k * 1.05) * 2.4, y - 10 + Math.sin(k * 1.05) * 2.2, 1.3, 1.3, c); dot(ctx, x, y - 10, 1.3, 1.3, '#6a4220'); }
    };
    [[-19, '#e03a2a', 0], [-9.5, '#a07ae0', 1], [0, '', 3], [9.5, '#ffc820', 2], [19, '#ffa41a', 0]].forEach(([x, c, a]) => topf(x, -31.8, c, a));
    [[-17, '#ff8a5a', 2], [-6, '', 3], [6, '#e03a2a', 0], [17, '#d86ac0', 1]].forEach(([x, c, a]) => topf(x, -19, c, a));
    // Tresen mit Samentüten
    box(ctx, -30, -17, 60, 15.5, 1.6, '#8a6a44');
    box(ctx, -28, -13.4, 56, 9, 1, '#4f8a46');
    box(ctx, -31, -18.6, 62, 3, 1, '#b08c5c');
    ZH.saat.forEach((c, k) => {
      const F = typeof ZB_FARBE !== 'undefined' && ZB_FARBE[c.id] ? ZB_FARBE[c.id] : ['#e8822a', '#4f8f3a'];
      const x = -27 + k * 5.4;
      box(ctx, x, -25.6, 4.6, 7.4, 0.6, '#ecdcb4');
      box(ctx, x, -25.6, 4.6, 2, 0.4, F[1]);
      dot(ctx, x + 2.3, -21.2, 1.5, 1.5, F[0]);
    });
    // Dach in Streifen mit Zacken
    paintShape(ctx, () => { ctx.beginPath(); ctx.moveTo(-35, -48); ctx.lineTo(35, -48); ctx.lineTo(30, -60); ctx.lineTo(-30, -60); ctx.closePath(); }, '#4f8a46', -35, -60, 70, 12);
    for (let k = 0; k < 7; k += 2) poly(ctx, [[-35 + k * 10, -48], [-25 + k * 10, -48], [-25.7 + k * 8.57, -60], [-30 + k * 8.57, -60]], '#f4ecd0');
    for (let k = 0; k < 7; k++) poly(ctx, [[-35 + k * 10, -48], [-25 + k * 10, -48], [-30 + k * 10, -43.5]], k % 2 ? '#4f8a46' : '#f4ecd0');
    // Säcke, Gießkanne und Kürbis davor
    for (const [x, c] of [[-34, '#b88a4a'], [33, '#f0c830']]) {
      box(ctx, x - 5, -9.5, 10, 10, 3, '#cbb48a');
      oval(ctx, x, -9.6, 4.6, 2, c);
    }
    oval(ctx, 21, -1.4, 4.6, 3.6, '#e8822a');
    oval(ctx, 21, -1.4, 1.8, 3.6, '#f09440');
    box(ctx, 20.3, -6.6, 1.4, 2.2, 0.4, '#6a7a2a');
  };
  PROP_ART.stand = function (ctx, pr) {
    if (!pr || pr.roof !== ZS.id) return _zsStand.apply(this, arguments);
    return zsStand2(ctx);
  };
}

// --- Ratgeber und Ladebild-Tipp --------------------------------------------------------------------------------------------
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: typeof RATGEBER_KATEGORIEN !== 'undefined' && RATGEBER_KATEGORIEN.some((k) => k.id === 'angeln') ? 'angeln' : 'karten',
    q: 'Woher bekomme ich Samen?',
    a: () => 'Samen verkauft die <b>Gärtnerin</b>. Sie steht mit ihrem Samenstand in jeder Stadt und jedem Lager – auf der großen Karte ist sie mit Namen eingetragen. ' +
      'Zum Pflanzen <b>tippst du auf ein leeres Beet</b> und wählst einen Samen aus deinem Inventar. ' +
      'Ein Samen reicht für ein Beet, und <b>jede Ernte gibt 1–2 Samen zurück</b>: So wächst dein Vorrat von selbst, und mit höherer Gartenstufe bekommst du öfter zwei. ' +
      'Neue Sorten (Erdbeeren, Tomaten, Mais, Sonnenblumen) verkauft sie dir, sobald deine Gartenstufe reicht. Bei ihr kannst du auch deine Ernte verkaufen.',
    k: 'samen saatgut säen kaufen gärtnerin garten beet ernte saatkartoffeln sorte'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') MAPLOAD_TIPPS.push(['', () => 'Samen für deinen Garten verkauft die Gärtnerin in jeder Stadt – jede Ernte gibt 1–2 zurück.', ZH.minLevel]);
