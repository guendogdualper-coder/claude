'use strict';
// Zuhause Teil 10 (16.54, docs/zuhause.md): Fähigkeiten der Türme, ihre Geschosse und alles, was sich an Türmen, Toren und
// Brunnen bewegt. Die festen Modelle stehen in zuhause-tuerme.js, Bauen und Überfall in zuhause-ueberfall.js.
// - Fähigkeiten: jeder Turm wird für sich besser – Schussrate, Reichweite und Schaden (je so hoch wie seine Stufe) und
//   seine eigene Fähigkeit in drei Schritten (Pfeil: Doppelpfeil, Dreifachpfeil, Pfeilhagel …). Sie stehen mit im Code des
//   Turms: Art × 10 + Stufe + 100 × (Schussrate + 10 × Reichweite + 100 × Schaden + 1000 × Eigenes). So laufen sie ohne
//   neue Felder durch Spielstand, Besuch und Überfall; alte Spielstände (Code unter 100) haben einfach noch keine.
//   Seit 16.70 haben Türme zwanzig Stufen; „Stufe“ meint hier im Code die Form 1–5 (zuTSt, ab Stufe 1, 5, 10, 15, 20): Mit jeder neuen
//   Form geht jede Fähigkeit eine Stufe höher.
// - Geschosse: eigene Liste ZT_FLUG (nicht game.projectiles) – ein Geschoss fliegt in fester Zeit im Bogen von der Spitze
//   des Turms zu seinem Ziel, auch wenn es läuft. Beim Ankommen das Bild (ztTreff) und beim Host der Schaden (onHit).
// - Bewegliche Teile: Armbrust mit Wache (zielt, schießt, spannt nach), schwebender Kristall, Flammen, Fahnen, Torflügel.
// Keine Bodenringe, Runen oder Sterne als Effekt – nur Partikel, Eis, Feuer und feste Körper.

// --- Fähigkeiten -----------------------------------------------------------------------------------------------------------
// je: Wirkung je Stufe (Schussrate: so viel kürzer der Abstand, Reichweite: Kacheln, Schaden: Anteil mehr)
// ab: Turmstufe, ab der es den Schritt der eigenen Fähigkeit gibt
const ZT_FK = [
  { id: 'tempo', name: 'Schussrate', max: 5, je: 0.06 },
  { id: 'reich', name: 'Reichweite', max: 5, je: 0.4 },
  { id: 'kraft', name: 'Schaden', max: 5, je: 0.1 },
  { id: 'eigen', name: 'Spezial', max: 3, ab: [2, 3, 5] }
];
const ZT_EIGEN = [
  [{ name: 'Doppelpfeil', text: '2 Pfeile auf einmal' }, { name: 'Dreifachpfeil', text: '3 Pfeile auf einmal' },
    { name: 'Pfeilhagel', text: 'jeder 6. Schuss regnet Pfeile auf die ganze Gruppe' }],
  [{ name: 'Kettenfrost', text: 'das Eis springt auf 2 Plünderer daneben über' }, { name: 'Einfrieren', text: 'jeder 4. Schuss friert das Ziel ganz ein' },
    { name: 'Schneesturm', text: 'jeder 6. Schuss wird ein Sturm, der alle ringsum bremst' }],
  [{ name: 'Brandsatz', text: 'Getroffene brennen 3 Sekunden weiter' }, { name: 'Zwillingskugel', text: '2 Feuerkugeln auf einmal' },
    { name: 'Meteor', text: 'jeder 6. Schuss lässt einen Meteor einschlagen' }],
  [{ name: 'Dünger', text: 'jede 4. Ernte in Reichweite bringt 1 mehr' }, { name: 'Guter Dünger', text: 'jede 2. Ernte in Reichweite bringt 1 mehr' },
    { name: 'Seelendünger', text: 'jede Ernte in Reichweite bringt 1 mehr' }]
];
const ZT_PREIS = [1200, 4500, 18000, 50000, 120000];
const ZT_PREIS_EIGEN = [12000, 55000, 180000];
// bis 16.69 – danach richtet sich, was das Abreißen bringt (wie zuTurmWert)
const ZT_ALT = [1000, 3000, 8000, 20000, 45000];
const ZT_ALT_EIGEN = [8000, 28000, 90000];
const ZT_PREIS_ART = [1, 1.25, 1.5, 0.75];
const ZT_STELLE = [100, 1000, 10000, 100000];
const ztZiffer = (c, i) => Math.floor((c | 0) / ZT_STELLE[i]) % 10;
// Fähigkeiten, die es für die Turmart gibt (Wasserspender: Reichweite und Dünger)
const ztFkListe = (c) => (zuTAi(c) === 3 ? [1, 3] : [0, 1, 2, 3]);
// höchste Stufe der Fähigkeit i bei der Form dieses Turms
function ztFkMax(c, i) {
  const st = zuTSt(c);
  if (!ztFkListe(c).includes(i)) return 0;
  if (i < 3 || zuTAi(c) === 3) return st;
  return ZT_FK[3].ab.filter((s) => st >= s).length;
}
// Turmstufe (1–20), ab der die Fähigkeit i auf Stufe n geht
const ztFkAb = (c, i, n) => ZU.formAb[(i < 3 || zuTAi(c) === 3 ? n : ZT_FK[3].ab[n - 1]) - 1];
// Code prüfen (Spielstand, Besuch, Anfrage beim Host): Art und Stufe gültig, Fähigkeiten höchstens so hoch wie erlaubt
function zuCodePruefen(c) {
  if (!Number.isInteger(c) || c < 1) return 1;
  const b = c % 100;
  const g = zuTGueltig(b) ? b : zuTCode(zuTAi(b), zuTSt(b));
  let aus = g;
  for (let i = 0; i < 4; i++) aus += Math.min(ztZiffer(c, i), ztFkMax(g, i)) * ZT_STELLE[i];
  return aus + zuDreh(c) * ZT_DREHUNG + zuTFein(g + (Math.floor(c / ZT_FEIN) % 10) * ZT_FEIN) * ZT_FEIN;
}
const zuBasis = (c) => (c | 0) % 100;
// Drehung (seit 16.66, Teil 20): Vierteldrehungen in der siebten Stelle, Vorderseite nach Süden, Osten, Norden, Westen. Ältere
// Fassungen kennen die Stelle nicht und zeigen den Turm wie bisher
const ZT_DREHUNG = 1e6;
const zuDreh = (c) => (Math.floor((c | 0) / ZT_DREHUNG) % 10) & 3;
const zuMitDreh = (c, r) => (c | 0) + (((r | 0) & 3) - (Math.floor((c | 0) / ZT_DREHUNG) % 10)) * ZT_DREHUNG;
// Punkt (x, z) eines Modells nach r Vierteldrehungen
const zuUm = (x, z, r) => (r === 1 ? [z, -x] : r === 2 ? [-x, -z] : r === 3 ? [-z, x] : [x, z]);
// derselbe Turm auf einer anderen Stufe (1–20), Fähigkeiten und Drehung bleiben
const zuCodeStufe = (c, st) => ((c | 0) % ZT_FEIN) - zuBasis(c) + zuTCodeSt(zuTAi(c), st);
const ztFkPreis = (c, i, n) => Math.round(((i === 3 ? ZT_PREIS_EIGEN[n - 1] : ZT_PREIS[n - 1]) * ZT_PREIS_ART[zuTAi(c)]) / 50) * 50;
const ztFkName = (c, i, n) => (i === 3 ? ZT_EIGEN[zuTAi(c)][Math.max(0, Math.min(2, n - 1))].name : ZT_FK[i].name);
// Gold, das in den Fähigkeiten steckt (Abreißen gibt ein Viertel zurück, zuRueckgabe)
function ztFkWert(c) {
  let v = 0;
  for (const i of ztFkListe(c)) for (let n = 1; n <= ztZiffer(c, i); n++) v += ztFkPreis(c, i, n);
  return v;
}
// Werte des Turms mit seinen Fähigkeiten
const ZT_WERTE = new Map();
function zuTWerte(c) {
  let W = ZT_WERTE.get(c);
  if (W) return W;
  const T = zuTDef(c);
  W = Object.assign({}, T, { eigen: ztZiffer(c, 3) });
  if (T.cd) W.cd = +(T.cd * (1 - ZT_FK[0].je * ztZiffer(c, 0))).toFixed(3);
  if (T.reich) W.reich = +(T.reich + ZT_FK[1].je * ztZiffer(c, 1)).toFixed(2);
  if (T.giess) W.giess = +(T.giess + 0.5 * ztZiffer(c, 1)).toFixed(2);
  if (T.dmg) W.dmg = T.dmg * (1 + ZT_FK[2].je * ztZiffer(c, 2));
  ZT_WERTE.set(c, W);
  return W;
}
const ztKomma = (v, n = 1) => String(+(+v).toFixed(n)).replace('.', ',');
// was ändert die nächste Stufe? (Text auf dem Knopf)
function ztFkText(c, i, n) {
  if (i === 3) return ZT_EIGEN[zuTAi(c)][n - 1].text;
  const A = zuTWerte(c);
  const B = zuTWerte(c + ZT_STELLE[i]);
  if (i === 0) return `alle ${ztKomma(A.cd, 2)} s → ${ztKomma(B.cd, 2)} s`;
  if (i === 1) return A.giess ? `${ztKomma(A.giess)} → ${ztKomma(B.giess)} Kacheln` : `${ztKomma(A.reich)} → ${ztKomma(B.reich)} Kacheln`;
  return `+${Math.round(ZT_FK[2].je * 100 * (n - 1))} % → +${Math.round(ZT_FK[2].je * 100 * n)} %`;
}
// Symbole der Fähigkeiten: Schussrate, Reichweite, Schaden, Spezial je Turmart
const ZT_SYMBOL = [
  '<path d="M4 5l6 7-6 7M12 5l6 7-6 7"/>',
  '<circle cx="12" cy="12" r="3"/><path d="M12 6V2m-3 2 3-3 3 3M12 18v4m-3-2 3 3 3-3M6 12H2m2-3-3 3 3 3M18 12h4m-2-3 3 3-3 3"/>',
  '<path d="M19 3l2 2-9 11-4 0 0-4zM5 13l6 6M7 17l-4 4"/>',
  ['<path d="M4 12h15m-4-4 4 4-4 4M4 5h9m-3-3 3 3-3 3M4 19h9m-3-3 3 3-3 3"/>', '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3"/>',
    '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/>', '<path d="M12 21V10M12 12C7 12 4 9 4 4c5 0 8 3 8 8zM12 15c4 0 8-2 8-7-5 0-8 2-8 7z"/>']
];
const ztSymbol = (c, i) => `<svg viewBox="0 0 24 24" aria-hidden="true">${i === 3 ? ZT_SYMBOL[3][zuTAi(c)] : ZT_SYMBOL[i]}</svg>`;
const ZT_SCHLOSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9.500" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
// Karten der Fähigkeiten für den gewählten Turm. Seit 16.69 je Stufe ein Stein, der beim Skillen golden aufspringt
// (zuhause-glanz.js). Wartet eine Fähigkeit auf die nächste Turmstufe, bleibt ihre Karte farbig (vorher wurde sie nach dem Skillen
// grau). Reicht das Gold nicht, lässt sie sich trotzdem antippen – dann steht da, wie viel fehlt
function ztFkHtml(p, e) {
  zgxCss();
  const c = e[2];
  const k = ztFkListe(c).map((i) => {
    const da = ztZiffer(c, i);
    const max = zuTAi(c) === 3 ? 3 : ZT_FK[i].max;
    const n = Math.min(max, da + 1);
    const karte = (cls, mehr, text, preis) => `<button type="button" class="zt-fk ${cls}" data-fk="${i}"${mehr}><span class="zg-ic">${ztSymbol(c, i)}</span><b>${zhEsc(ztFkName(c, i, n))}</b>${zgxSteine(da, max, ztFkMax(c, i))}` +
      `<span class="zg-u"><small>${zhEsc(text)}</small><em>${preis}</em></span></button>`;
    if (da >= max) return karte('voll', ' disabled', ztFkStand(c, i), 'Voll');
    if (n > ztFkMax(c, i)) return karte('wartet', ' disabled', ztFkStand(c, i), `${ZT_SCHLOSS}Turmstufe ${ztFkAb(c, i, n)}`);
    const preis = ztFkPreis(c, i, n);
    return karte(p.gold >= preis ? '' : 'arm', ` data-zu="fk${i}"`, ztFkText(c, i, n), `<i class="za-mz"></i>${zhGold(preis)}`);
  }).join('');
  return `<div class="zt-fks">${k}</div>`;
}
// was die Fähigkeit jetzt bringt (Karte, die gerade nicht weitergeht)
function ztFkStand(c, i) {
  const n = ztZiffer(c, i);
  const W = zuTWerte(c);
  if (i === 3) return n ? ZT_EIGEN[zuTAi(c)][n - 1].text : ZT_EIGEN[zuTAi(c)][0].text;
  if (i === 0) return `Schuss alle ${ztKomma(W.cd, 2)} s`;
  if (i === 1) return `${ztKomma(W.giess || W.reich)} Kacheln weit`;
  return `+${Math.round(ZT_FK[2].je * 100 * n)} % Schaden`;
}
// was diese Stufe gebracht hat, ganz kurz (steigt beim Skillen neben dem Namen auf)
const ztFkGewinn = (i) => (i === 3 ? 'Neu!' : i === 1 ? `+${ztKomma(ZT_FK[1].je)}` : `+${Math.round(ZT_FK[i].je * 100)} %`);
// was ändert die Knöpfe außer dem Code? (Schlüssel der Anzeige)
const ztFkKey = (p, c) => ztFkListe(c).map((i) => (p.gold >= ztFkPreis(c, i, Math.min(ztZiffer(c, i) + 1, ZT_FK[i].max)) ? 1 : 0)).join('');
// Fähigkeit des gewählten Turms verbessern
function ztFkAusbauen(i) {
  const p = game.player;
  const Z = zhState(p);
  const w = ZUB.wahl ? (Z.turm || []).findIndex(([x, y]) => x + ',' + y === ZUB.wahl) : -1;
  if (w < 0) return zhMsg('Erst einen Turm antippen.');
  const e = Z.turm[w];
  const n = ztZiffer(e[2], i) + 1;
  const max = zuTAi(e[2]) === 3 ? 3 : ZT_FK[i].max;
  if (!ztFkListe(e[2]).includes(i) || n > max) return;
  if (n > ztFkMax(e[2], i)) return zhMsg(`${ztFkName(e[2], i, n)} gibt es ab Turmstufe ${ztFkAb(e[2], i, n)}.`);
  const preis = ztFkPreis(e[2], i, n);
  if (p.gold < preis) return zaNein(`Zu wenig Gold – dir fehlen noch ${zhGold(preis - p.gold)} Gold.`);
  p.gold -= preis;
  const name = ztFkName(e[2], i, n);
  const text = ztFkText(e[2], i, n);
  e[2] += ZT_STELLE[i];
  const F = [['#ffe7a0', '#ffd27a', '#ffffff'], ['#dff6ff', '#9ff6ff', '#ffffff'], ['#ffb347', '#ffd36a', '#ffffff'], ['#bfe4ff', '#ffffff', '#8fd04a']][zuTAi(e[2])] || TN.farben[zuTAi(e[2])];
  zuFunken(e[0], e[1], F, i === 3 ? 26 : 16);
  const R = zhRect(zuMeinS());
  if (typeof particles === 'function') particles((R.cx + e[0] + 0.5) * TILE, (R.cy + e[1] + 0.5) * TILE - zuSpitzeH(e[2]) * TILE, { count: 12, color: F, speed: [20, 70], life: [0.4, 0.9], size: [1.6, 3], drag: 2, shape: 'spark' });
  zuNeuStellen();
  // Karte gleich neu (nicht erst beim nächsten Takt), dann springt der neue Stein auf (seit 16.69). Der Hinweis groß in der Bildmitte
  // kommt nur noch, wenn keine Karte offen ist
  zaK.druck = 0;
  zaK.key = '';
  zaKarte();
  const da = () => document.querySelector(`#zaKarte:not([hidden]) .zt-fk[data-fk="${i}"],#zbkDock .zt-fk[data-fk="${i}"]`);
  if (!da()) zuBanner(i === 3 ? name : `${name} ${n}`, `${zuTDef(e[2]).name} · ${text}`);
  if (ZBK.an) {
    // Baukasten: erst neu zeichnen (zbkMach merkt sich danach noch den Schritt für „Rückgängig“)
    setTimeout(() => {
      if (!ZBK.an) return;
      zbkNeu();
      zbvDock();
      zgxSkill(i, n, max, ztFkGewinn(i));
    }, 0);
  } else zgxSkill(i, n, max, ztFkGewinn(i));
}
// Dünger des Wasserspenders: bringt diese Ernte 1 mehr? (Beet i in Reichweite, der beste Spender zählt)
function zuDuenger(s, Z, i) {
  let best = 0;
  for (const e of Z.turm || []) {
    if (!zuIstWasser(e[2]) || e[3] === 0) continue;
    const n = ztZiffer(e[2], 3);
    if (n > best && zuGiessBeete(s, { turm: [e], beet: Z.beet, plus: Z.plus, lage: Z.lage, bl: Z.bl }).has(i)) best = n;
  }
  return best && Math.random() < [0, 0.25, 0.5, 1][best] ? 1 : 0;
}

// --- Schießen (beim Host, jedes Bild) ----------------------------------------------------------------------------------------
// Art des Schusses in der Meldung an Mitspieler ('zuf', 5. Wert): 0 einfach, 1/2 zweiter und dritter Pfeil bzw. zweite
// Feuerkugel, 5 Eis, das einfriert, 10 Pfeilhagel, 11 Schneesturm, 12 Meteor, 20 Eis springt über (Start beim Plünderer)
function zuTuermeSchiessen(R, now) {
  const RR = zhRect(R.s);
  ztNachwirken(R, now);
  tnNachwirken(R, now);
  for (const W of R.walls.values()) {
    if (!W.turm || W.ai === 3 || W.hp <= 0 || now < (W.cdAt || 0)) continue;
    const T = zuTWerte(W.code);
    const wx = (RR.cx + W.x + 0.5) * TILE;
    const wy = (RR.cy + W.y + 0.5) * TILE;
    const reich = T.reich * TILE;
    const L = [];
    for (const m of R.mons) {
      if (m.dead || m.hp <= 0) continue;
      const d = hyp(m.x - wx, m.y - wy);
      // Frost nimmt lieber einen, der noch nicht gebremst ist
      if (d < reich) L.push([d + (W.ai === 1 && m.slow && m.slow.until > game.time + 0.6 ? 3 * TILE : 0), m]);
    }
    if (!L.length) { W.cdAt = now + 0.15; continue; }
    L.sort((a, b) => a[0] - b[0]);
    W.cdAt = now + T.cd * (0.93 + Math.random() * 0.14);
    W.n = (W.n || 0) + 1;
    const dmg = Math.max(1, Math.round(R.turmDmg * T.dmg));
    const code = W.code;
    // Gewitter-, Golem-, Drachen- und Seelenturm (seit 16.67): zuhause-turmzauber.js
    if (W.ai > 3) { tnAngriff(R, W, T, L, now, dmg, wx, wy); continue; }
    const los = (m, k, anteil) => {
      zuSchuss(wx, wy, m, code, (mm, x, y) => zuTurmWirkung(R, mm, Math.max(1, Math.round(dmg * anteil)), code, k, x, y), k);
      if (net.mode === 'host') (R.netz || (R.netz = [])).push([Math.round(wx), Math.round(wy), m.id, code, k]);
    };
    const groß = T.eigen >= 3 && W.n % 6 === 0;
    if (groß) {
      los(L[0][1], 10 + W.ai, 1);
      continue;
    }
    // Pfeil: 1 bis 3 auf einmal, jeder auf ein anderes Ziel, solange es genug gibt; Feuer: ab „Zwillingskugel“ zwei
    const n = W.ai === 0 ? Math.min(3, 1 + T.eigen) : W.ai === 2 && T.eigen >= 2 ? 2 : 1;
    if (W.ai === 1 && T.eigen >= 2 && W.n % 4 === 0) los(L[0][1], 5, 1);
    else for (let i = 0; i < n; i++) los((L[i] || L[0])[1], i, i ? 0.55 : 1);
  }
}
// gesammelte Schüsse an die Mitspieler im Tal (viermal je Sekunde, zuHostTick)
function zuSchuesseSenden(R) {
  if (!R.netz || !R.netz.length) return;
  const d = { k: 'zuf', s: R.s, f: R.netz.slice(0, 48) };
  R.netz = [];
  if (net.mode !== 'host') return;
  for (const [id, o] of net.players) if (o && !o.gone && zhSlotAt(o.x, o.y) === R.s) netSocial(id, d);
}
// Plünderer in der Nähe eines Punktes (r in Pixeln), der nächste zuerst
function ztNahe(R, x, y, r, ohne) {
  const L = [];
  for (const m of R.mons) {
    if (m.dead || m.hp <= 0 || m === ohne) continue;
    const d = hyp(m.x - x, m.y - y);
    if (d <= r + (m.r || 0)) L.push([d, m]);
  }
  return L.sort((a, b) => a[0] - b[0]).map((e) => e[1]);
}
function zuEinfrieren(m, dauer) {
  if (!m || m.dead || m.isStone || (m.type && m.type.boss)) return;
  m.stun = Math.max(m.stun || 0, dauer);
  if (!(m.frozen > game.time)) m.frozenT = game.time;
  m.frozen = Math.max(m.frozen || 0, game.time + dauer);
}
// Wirkung beim Host. m: getroffener Plünderer (null: das Ziel ist unterwegs gefallen), (x, y) Aufschlag
function zuTurmWirkung(R, m, dmg, code, k = 0, x = 0, y = 0) {
  const ai = zuTAi(code);
  const T = zuTWerte(code);
  const da = m && !m.dead && m.hp > 0;
  if (ai === 1) {
    const eis = '#9ff6ff';
    const bremse = (mm) => { if (!mm.dead && mm.hp > 0 && typeof setSlow === 'function') setSlow(mm, 1 - T.slow, T.slowDur); };
    if (k === 11) {
      // Schneesturm: 3 Sekunden lang, zweimal je Sekunde
      (R.zonen || (R.zonen = [])).push({ x, y, r: 2.4 * TILE, bis: zuJetzt() + 3, next: 0, dmg: Math.max(1, Math.round(dmg * 0.4)), wirkt: (mm, d) => { zuTurmTreffer(R, mm, d, eis); bremse(mm); } });
      return;
    }
    if (!da) return;
    zuTurmTreffer(R, m, k === 20 ? Math.max(1, Math.round(dmg * 0.5)) : dmg, eis);
    bremse(m);
    if (k === 5 && !m.dead) zuEinfrieren(m, m.zuRole === 'leader' ? 0.6 : 1.5);
    if (k !== 20 && T.eigen >= 1) {
      // Kettenfrost: springt auf die zwei nächsten daneben
      for (const mm of ztNahe(R, m.x, m.y, 2.6 * TILE, m).slice(0, 2)) {
        zuSchuss(m.x, m.y, mm, code, (q) => zuTurmWirkung(R, q, dmg, code, 20), 20);
        if (net.mode === 'host') (R.netz || (R.netz = [])).push([Math.round(m.x), Math.round(m.y), mm.id, code, 20]);
      }
    }
    return;
  }
  if (ai === 2) {
    const meteor = k === 12;
    const r = T.flaeche * TILE * (meteor ? 1.7 : 1);
    const v = meteor ? 2.2 : 1;
    for (const mm of ztNahe(R, x || m.x, y || m.y, r)) {
      zuTurmTreffer(R, mm, Math.max(1, Math.round(dmg * v * (mm === m ? 1 : 0.75))), '#ff8a4a');
      // Brandsatz: brennt 3 Sekunden weiter
      if (T.eigen >= 1 && !mm.dead && mm.hp > 0) (R.brand || (R.brand = new Map())).set(mm, { bis: zuJetzt() + 3, next: zuJetzt() + 0.5, dmg: Math.max(1, Math.round(dmg * 0.12)) });
    }
    return;
  }
  // Pfeilhagel: jeder Pfeil trifft den nächsten in seiner Nähe
  if (k === 10) {
    const mm = ztNahe(R, x, y, 0.8 * TILE)[0];
    if (mm) zuTurmTreffer(R, mm, Math.max(1, Math.round(dmg * 0.6)));
    return;
  }
  if (da) zuTurmTreffer(R, m, dmg);
}
// Brand und Schneestürme wirken nach
function ztNachwirken(R, now) {
  if (R.brand) {
    for (const [m, B] of R.brand) {
      if (m.dead || m.hp <= 0 || now > B.bis) { R.brand.delete(m); continue; }
      if (now < B.next) continue;
      B.next = now + 0.5;
      zuTurmTreffer(R, m, B.dmg, '#ff8a4a', true);
    }
  }
  if (R.zonen) {
    R.zonen = R.zonen.filter((Q) => now <= Q.bis);
    for (const Q of R.zonen) {
      if (now < Q.next) continue;
      Q.next = now + 0.5;
      for (const m of ztNahe(R, Q.x, Q.y, Q.r)) Q.wirkt(m, Q.dmg);
    }
  }
}
// Schaden eines Turms: ohne Wut auf den Spieler (kein damageMonster); die Beute bekommt der Besitzer (netTag)
function zuTurmTreffer(R, m, dmg, farbe, leise) {
  if (!m || m.dead || m.hp <= 0 || m.zuR !== R.id || net.mode === 'client') return;
  const o = R.lokal ? game.player : net.players.get(R.pid);
  if (o && o.name && typeof netTag === 'function') netTag(m, o.name);
  m.struckAt = game.time;
  m.hp -= dmg;
  if (!leise) m.hitFlash = 0.12;
  if (typeof opts !== 'undefined' && opts.numbers && typeof addText === 'function') {
    const y = typeof feetY === 'function' && typeof figureHeight === 'function' ? feetY(m) - figureHeight(m) * 0.85 : m.y - 40;
    addText(m.x, y, String(dmg), 'dmg');
  }
  if (!leise && typeof vfxImpact === 'function') vfxImpact(m, false, farbe || '#c9a36a');
  if (m.hp <= 0 && typeof killMonster === 'function') killMonster(m);
}
// Schüsse der Türme beim Mitspieler (nur zum Ansehen)
function zuSchuesse(d) {
  if (!Array.isArray(d.f)) return;
  for (const e of d.f.slice(0, 48)) {
    if (!Array.isArray(e) || !e.slice(0, 3).every(Number.isFinite)) continue;
    const m = game.monsters.find((mm) => mm.id === e[2] && !mm.dead);
    // Start weit weg vom Ziel: kaputte Meldung (das Geschoss flöge ewig)
    if (m && hyp(m.x - e[0], m.y - e[1]) < 40 * TILE) zuSchuss(e[0], e[1], m, zuCodePruefen(e[3]), null, Number.isInteger(e[4]) ? e[4] : 0);
  }
}

// --- Geschosse: Start, Flug, Aufschlag -----------------------------------------------------------------------------------------
// f: art 0 Pfeil, 1 Eis, 2 Feuerkugel, 3 Meteor, 5 Blitz, 6 Fels (zuhause-turmzauber.js) · (x, y, h0) Start und (zx, zy, h1) Ziel in Pixeln · m Ziel, das mitläuft ·
// T Flugzeit, bogen Höhe des Bogens, seite Versatz am Start (Doppelpfeil) · st Turmstufe, gr Größe
const ZT_FLUG = [];
// letzter Schuss je Turm (Mitte der Kachel): Armbrust, Kristall und Flammen reagieren darauf
const ZT_SCHUSS = new Map();
const ZT_TON = {};
// fester Zufall 0 … 1 aus zwei Zahlen
const zuHash = (a, b) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const ztRund = (x, y) => Math.round(x) + ',' + Math.round(y);
const ztFuss = (m) => (typeof feetY === 'function' ? feetY(m) : m.y);
function ztTon(name, vol, x, y, abstand, art) {
  const p = game.player;
  const t = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (!p || typeof anTon !== 'function' || hyp(p.x - x, p.y - y) > 13 * TILE || t - (ZT_TON[art || name] || 0) < abstand) return;
  ZT_TON[art || name] = t;
  anTon(name, { vol }, null);
}
function ztFlug(f) {
  if (f.m) { f.zx = f.m.x; f.zy = ztFuss(f.m); }
  f.d = Math.max(1, hyp(f.zx - f.x, f.zy - f.y));
  f.T = Math.max(0.14, f.T || f.d / f.v);
  f.t0 = game.time + (f.ab || 0);
  f.seed = 1 + Math.random() * 9;
  if (f.h1 == null) f.h1 = 0.55 * TILE;
  f.gr = f.gr || 1;
  if (ZT_FLUG.length > 90) ZT_FLUG.shift();
  ZT_FLUG.push(f);
  return f;
}
// Lage zum Zeitpunkt k (0 Start … 1 Ziel) in Pixeln: out.x, out.y am Boden, out.h Höhe
function ztFlugOrt(f, k, out) {
  const q = f.seite ? f.seite * (1 - k) * (1 - k) : 0;
  const dx = f.zx - f.x;
  const dy = f.zy - f.y;
  out.x = f.x + dx * k - (dy / f.d) * q;
  out.y = f.y + dy * k + (dx / f.d) * q;
  out.h = f.h0 + (f.h1 - f.h0) * k + (f.bogen || 0) * 4 * k * (1 - k);
  return out;
}
function ztFlugTick() {
  for (let i = ZT_FLUG.length - 1; i >= 0; i--) {
    const f = ZT_FLUG[i];
    const a = game.time - f.t0;
    if (a < -3 || a > f.T + 3) { ZT_FLUG.splice(i, 1); continue; }
    if (a < 0) continue;
    if (f.m && !f.m.dead) {
      f.zx = f.m.x;
      f.zy = ztFuss(f.m);
      f.d = Math.max(1, hyp(f.zx - f.x, f.zy - f.y));
    }
    if (a < f.T) continue;
    ZT_FLUG.splice(i, 1);
    const m = f.m && !f.m.dead ? f.m : null;
    try { ztTreff(f, m); } catch (err) { /* nur das Bild */ }
    if (f.onHit) f.onHit(m, f.zx, m ? m.y : f.zy);
  }
}
if (typeof raidWatch === 'function') {
  const _ztRaidWatch = raidWatch;
  // eslint-disable-next-line no-global-assign
  raidWatch = function () {
    _ztRaidWatch();
    if (ZT_FLUG.length) ztFlugTick();
  };
}
// ein Turm bei (x, y) schießt auf m (onHit nur beim Host)
function zuSchuss(x, y, m, code, onHit, k = 0) {
  if (!m) return;
  const ai = zuTAi(code);
  const st = zuTSt(code);
  const h0 = zuSpitzeH(code) * TILE;
  const d = Math.max(1, hyp(m.x - x, ztFuss(m) - y));
  if (ai > 3) return tnSchuss(x, y, m, code, onHit, k);
  if (k !== 20) ZT_SCHUSS.set(ztRund(x, y), { t: game.time, m, k });
  if (ai === 0) {
    // die Pfeile verlassen die Spitze der Armbrust
    const v = 0.5 * TILE;
    const sx = x + ((m.x - x) / d) * v;
    const sy = y + ((ztFuss(m) - y) / d) * v;
    if (k === 10) {
      // Pfeilhagel: ein Schwarm steigt steil auf und regnet auf die Gruppe
      ztTon('pfeilregen', 0.26, x, y, 600);
      for (let i = 0; i < 12; i++) {
        const a = i * 2.4 + Math.random();
        const r = Math.sqrt((i + 0.5) / 12) * 1.9 * TILE;
        ztFlug({ art: 0, st, x: sx, y: sy, h0, zx: m.x + Math.cos(a) * r, zy: ztFuss(m) + Math.sin(a) * r, h1: 2, T: 0.85 + Math.random() * 0.12, ab: i * 0.035, bogen: (3.6 + Math.random()) * TILE, regen: true, onHit });
      }
      return;
    }
    ztTon(Math.random() < 0.5 ? 'bogen_schuss' : 'bogen_schuss2', 0.17, x, y, 180, 'bogen');
    ztFlug({ art: 0, st, x: sx, y: sy, h0, m, v: 620, bogen: 0.1 * TILE + d * 0.07, seite: [0, -7, 7][k] || 0, ab: k ? 0.03 * k : 0, onHit });
    return;
  }
  if (ai === 1) {
    if (k === 20) {
      ztFlug({ art: 1, st, x, y: y, h0: 0.7 * TILE, m, v: 300, bogen: 0.5 * TILE, gr: 0.6, kette: true, onHit });
      return;
    }
    ztTon(k === 11 ? 'eissturm' : 'eis_wirken', k === 11 ? 0.2 : 0.12, x, y, 300, 'eis');
    ztFlug({ art: 1, st, x, y, h0, m, v: 440, bogen: 0.3 * TILE + d * 0.08, gr: k === 11 ? 1.7 : k === 5 ? 1.35 : 1, sturm: k === 11, onHit });
    return;
  }
  const brand = ztZiffer(code, 3) >= 1;
  if (k === 12) {
    // Meteor: kommt schräg aus dem Himmel
    ztTon('beben', 0.16, x, y, 900);
    ztFlug({ art: 3, st, x: m.x - 5.2 * TILE, y: ztFuss(m) - 2.6 * TILE, h0: 11 * TILE, h1: 4, m, T: 0.95, brand, onHit });
    return;
  }
  ztTon('feuer_wirken', 0.14, x, y, 300, 'feuer');
  ztFlug({ art: 2, st, x, y, h0, m, v: 310, bogen: (k ? 1.3 : 0.8) * TILE + d * 0.22, seite: k ? 16 : 0, ab: k ? 0.12 : 0, brand, onHit });
}
// Nachbilder: {art, x, y, t, dur, …} – Eisblüte, Explosion, Schneesturm, Einschlag des Meteors
const ZT_NACH = [];
// Pfeile, die im Plünderer oder im Boden stecken
const ZT_STECK = [];
function ztNach(n) {
  n.t = game.time;
  n.seed = Math.random() * 7;
  if (ZT_NACH.length > 40) ZT_NACH.shift();
  ZT_NACH.push(n);
}
const _ztA = { x: 0, y: 0, h: 0 };
const _ztB = { x: 0, y: 0, h: 0 };
function ztTreff(f, m) {
  const x = f.zx;
  const y = f.zy;
  if (f.art > 4) return tnTreff(f, m);
  const P = typeof particles === 'function' ? particles : () => {};
  if (f.art === 0) {
    // steckt im Ziel (dreht sich mit ihm) bzw. im Boden
    ztFlugOrt(f, 0.94, _ztA);
    ztFlugOrt(f, 1, _ztB);
    const l = Math.hypot(_ztB.x - _ztA.x, _ztB.y - _ztA.y, _ztB.h - _ztA.h) || 1;
    const S = { st: f.st, t: game.time, m, x, y, h: m ? f.h1 + (Math.random() - 0.5) * 8 : 2, dx: (_ztB.x - _ztA.x) / l, dh: (_ztB.h - _ztA.h) / l, dy: (_ztB.y - _ztA.y) / l, w: 0, dur: m ? 4 : 1.6 };
    const a = m && typeof actors3 !== 'undefined' && m.__k3 ? actors3.get(m.__k3) : null;
    if (a && a.group) S.w = a.group.rotation.y;
    if (ZT_STECK.length > 40) ZT_STECK.shift();
    ZT_STECK.push(S);
    if (m) {
      P(x, y - f.h1, { count: 5, color: ['#fff2d0', '#e8d6a0', '#ffffff'], speed: [30, 90], life: [0.15, 0.35], size: [1.2, 2.4], drag: 4, shape: 'spark' });
      ztTon('pfeil_treffer', 0.14, x, y, 160);
    } else P(x, y, { count: 4, color: ['#b9a27a', '#8e7a58'], angle: -Math.PI / 2, spread: 1.6, speed: [14, 40], life: [0.25, 0.5], size: [1.6, 3], drag: 3, glow: false });
    return;
  }
  if (f.art === 1) {
    if (f.sturm) {
      ztNach({ art: 'sturm', x, y, dur: 3, r: 2.4 * TILE });
      ztTon('eissturm', 0.24, x, y, 500, 'sturm');
      return;
    }
    P(x, y - 14, { count: f.kette ? 5 : 10, color: ['#eafcff', '#9ff6ff', '#62c6ee'], speed: [30, 100], life: [0.3, 0.6], size: [1.4, 2.8], drag: 3, shape: 'spark' });
    ztNach({ art: 'eis', x, y, dur: 0.75, gr: f.gr * (0.8 + f.st * 0.07) });
    ztTon('eis_splitter', 0.16, x, y, 220);
    return;
  }
  const meteor = f.art === 3;
  const r = ZU.arten[2].stufen[Math.max(0, Math.min(4, f.st - 1))].flaeche * TILE * (meteor ? 1.7 : 1);
  P(x, y - 8, { count: meteor ? 30 : 16, color: ['#ff6a20', '#ffb347', '#ffd27a', '#fff1c8'], speed: meteor ? [60, 210] : [40, 140], life: [0.3, 0.8], size: [1.6, 3.6], drag: 2.5, shape: 'ember', jitter: r * 0.3 });
  if (!(typeof V3 !== 'undefined' && V3.on)) P(x, y - 10, { count: meteor ? 12 : 6, color: ['#5a4a44', '#3e3532', '#6a5a50'], angle: -Math.PI / 2, spread: 1.6, speed: [14, 40], life: [0.6, 1.2], size: [4, 8], drag: 1, glow: false, jitter: r * 0.3 });
  ztNach({ art: meteor ? 'meteor' : 'glut', x, y, dur: meteor ? 2.2 : 0.55, r, st: f.st });
  if (f.brand) for (const mm of monstersNear(x, y, r + 2 * TILE)) if (!mm.dead && hyp(mm.x - x, ztFuss(mm) - y) <= r + (mm.r || 0) + 6 && (mm.zuRole || mm === m)) mm.zuBrandBis = game.time + 3;
  ztTon('feuer_explosion', meteor ? 0.34 : 0.18, x, y, meteor ? 100 : 260, meteor ? 'meteor' : 'expl');
  if (meteor) {
    ztTon('erde_einschlag', 0.3, x, y, 300);
    const p = game.player;
    if (typeof shakeScreen === 'function' && p && hyp(p.x - x, p.y - y) < 9 * TILE) shakeScreen(5);
  }
}

// --- Bewegliche Teile in 3D: gebackene Formen ------------------------------------------------------------------------------------
const ZT_GEO = new Map();
const ztNiedrig = () => typeof opts !== 'undefined' && opts.graphics === 'niedrig';
// Form eines Teils, einmal gebacken; nach einem Verlust der Grafikkarte (V3.ctxGen steigt) entsteht sie neu
function ztForm(art, bau) {
  if (ZT_GEO.gen !== (V3.ctxGen || 0)) { ZT_GEO.clear(); ZT_GEO.gen = V3.ctxGen || 0; }
  let g = ZT_GEO.get(art);
  if (!g) {
    const b = new Bake3(false);
    bau(b);
    g = b.build();
    ZT_GEO.set(art, g);
  }
  return g;
}
// Teil aus dem Effekt-Vorrat, mit den Materialien und dem Umriss der Welt
function ztTeil(h, art, bau) {
  const low = ztNiedrig();
  return fx3Own(h, 'zt' + (low ? 'L' : '') + art, () => {
    const g = ztForm(art, bau);
    const grp = new THREE.Group();
    for (const key of Object.keys(g)) if (g[key]) worldMesh(grp, key, g[key], low);
    return grp;
  });
}
// Was sich im Spiel bewegt, einmal still in die Vorlage b gelegt: für das Bild in der Leiste und das Stück in der Hand
// (Armbrust, Kristall, Flammen; die Besatzung stellt twStehend3 dazu)
function ztStill3(b, code) {
  const ai = zuTAi(code);
  const st = zuTSt(code);
  const H = zuSpitzeH(code);
  const c = new Bake3(false);
  if (ai === 0) {
    const g = st <= 2 ? 0.92 : 0.96;
    const k = new Bake3(false);
    ztArmbrust(c, st, 1, 1, true);
    ztKurbel(k, st, 1);
    const M = new THREE.Matrix4().makeRotationY(0.5).scale(new THREE.Vector3(g, g, g)).setPosition(0, H, 0);
    b.addTemplate(c.raw(), M);
    b.addTemplate(k.raw(), M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.02, ZT_DREH.vor - 0.33)));
  } else if (ai === 1) {
    const KL = ZT_KRISTALL[st];
    kristall3(c, ztLage(new THREE.Matrix4(), [0, H - KL * 0.42, 0]), 0.17 + st * 0.012, +(KL * 0.84).toFixed(3), kristallPal3(...ZT_EIS), { v: 2, both: true, tip: 1.7, tipLow: 1.3, lod: 1 });
    b.addTemplate(c.raw(), new THREE.Matrix4());
  } else if (ai === 2) {
    const r = ZT_SCHALE[st];
    const y = ZT_PH[2][st] + 0.42;
    // seit 16.70 Zungen wie in den Feuerbecken, vorher glatte Kegel
    for (const [x, z, w, l, v] of [[0, -0.12, 1, 3, 0], [-0.44, 0.08, 0.66, 1.9, 1], [0.46, 0.04, 0.64, 2.1, 2], [0.04, 0.36, 0.72, 1.7, 3]]) {
      c.add(ztLohe(v), null, { p: [x * r, y, z * r], s: [r * w * 1.7, r * l, r * w * 1.7], r: [0, v * 1.3, -x * 0.2], mat: 'glow' });
    }
    b.addTemplate(c.raw(), new THREE.Matrix4());
  }
  // seit 16.70: kleine Flammen und Splitter der höheren Formen (zuhause-tuerme.js)
  if (ztHatZier(ai, st)) ztZier3(b, new THREE.Matrix4().makeTranslation(0, ZT_PH[ai][st], 0), ai, st);
}
// Bolzen der Türme, Spitze nach +z, Mitte bei 0 (Länge 0,66)
const ZT_BOLZEN = [null, ['#a8b0ba', '#efe8da', '#9a7650'], ['#b4bcc6', '#d24a34', '#9a7650'], ['#c3cbd5', '#d24a34', '#8f6a45'], ['#5b626d', '#9c2f38', '#4d3a2a'], ['#f0cc66', '#3a6fd0', '#6b4a2c']];
function ztBolzenGeo(b, M, st) {
  const [spitze, feder, holz] = ZT_BOLZEN[st];
  b.add(cyl3(0.017, 0.017, 0.5, 6), holz, { parent: M, p: [0, 0, -0.03], r: [Math.PI / 2, 0, 0] });
  b.add(cyl3(0.001, 0.047, 0.16, 4), spitze, { parent: M, p: [0, 0, 0.29], r: [Math.PI / 2, 0, 0] });
  b.add(cyl3(0.024, 0.024, 0.035, 6), st >= 5 ? ZT_GOLD : ZT_DUNKEL, { parent: M, p: [0, 0, 0.2], r: [Math.PI / 2, 0, 0], mat: 'detail' });
  for (let i = 0; i < 3; i++) {
    const A = ztLage(M, [0, 0, -0.21], [0, 0, (i * 2 * Math.PI) / 3]);
    b.add(ztFeder(), feder, { parent: A, mat: 'detail' });
  }
}
// eine Feder (Fläche in der yz-Ebene, von beiden Seiten sichtbar)
const ztFeder = () => geo3('ztfeder', () => {
  const v = [[0, 0.012, 0.09], [0, 0.062, 0.02], [0, 0.066, -0.1], [0, 0.012, -0.07]];
  const t = [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(t.flatMap((i) => v[i]), 3));
  g.computeVertexNormals();
  return g;
});
// Drehkranz auf der Plattform (seit 16.60): vorn die Armbrust auf ihrem Fuß, dahinter der Schütze (zuhause-turmwache.js).
// vor: Drehpunkt der Armbrust vor der Turmmitte, hinten: Stand des Schützen, fuss: Höhe des Drehpunkts über dem Boden
const ZT_DREH = { vor: 0.17, hinten: 0.4, fuss: 0.58, dick: 0.04 };
// Armbrust auf dem Drehkranz: Turmmitte bei 0, Höhe 0 ist der Drehpunkt (fuss über der Plattform), Blick nach +z. n Bolzen
// nebeneinander, q Spannung 0 … 1, geladen: die Bolzen liegen auf. Die Kurbeln der Winde sind ein eigenes Teil (ztKurbel)
function ztArmbrust(b, st, n, q, geladen) {
  const M0 = new THREE.Matrix4();
  const M = ztLage(M0, [0, 0, ZT_DREH.vor]);
  const holz = st >= 4 ? '#5a4028' : '#96683f';
  const metall = st >= 5 ? ZT_GOLD : st >= 3 ? '#6a727d' : '#5b4a3a';
  const B = 0.1 + 0.075 * (n - 1);
  const F = -ZT_DREH.fuss;
  // Drehkranz: Scheibe aus Dielen mit Reif und Nieten
  b.add(cyl3(0.5, 0.52, ZT_DREH.dick, 22), metall, { parent: M0, p: [0, F + ZT_DREH.dick / 2, 0] });
  b.add(cyl3(0.46, 0.46, 0.012, 22), st >= 5 ? '#e8dcc0' : '#a07c54', ztQ(BAU3_BRETTER, { parent: M0, p: [0, F + ZT_DREH.dick + 0.002, 0] }));
  for (const [x, z] of ztKreis(8, 0.482, 0.2)) b.add(sphere3(0.017, 5, 3), st >= 5 ? '#fff0c0' : '#9aa2ad', { parent: M0, p: [x, F + ZT_DREH.dick, z], mat: 'detail' });
  // Fuß: Sockel, Säule mit drei Streben, Gabel
  b.add(cyl3(0.13, 0.17, 0.06, 10), metall, { parent: M, p: [0, F + 0.07, 0] });
  b.add(cyl3(0.055, 0.085, -F - 0.14, 8), ZT_DUNKEL, { parent: M, p: [0, F / 2 - 0.02, 0] });
  for (const a of [0, 2.1, -2.1]) ztStab(b, M, [Math.sin(a) * 0.17, F + 0.07, Math.cos(a) * 0.17], [Math.sin(a) * 0.05, F + 0.36, Math.cos(a) * 0.05], 0.02, metall, { kant: true, o: { mat: 'detail' } });
  b.add(cyl3(0.085, 0.085, 0.05, 10), metall, { parent: M, p: [0, -0.12, 0] });
  for (const s of [-1, 1]) {
    b.add(ztKante(0.035, 0.2, 0.17), metall, { parent: M, p: [s * (B / 2 + 0.028), -0.05, 0.02] });
    b.add(cyl3(0.03, 0.03, 0.03, 8), st >= 5 ? '#fff0c0' : '#9aa2ad', { parent: M, p: [s * (B / 2 + 0.05), 0, 0.02], r: [0, 0, Math.PI / 2], mat: 'detail' });
  }
  // Schaft mit Rinne je Bolzen, hinten ein geschwungener Kolben
  b.add(ztKante(+B.toFixed(3), 0.1, 0.84), holz, { parent: M, p: [0, 0, 0.02] });
  b.add(tube3([[0, -0.01, -0.36], [0, -0.03, -0.46], [0, -0.085, -0.53]], 0.045, 0.034, 5, 6), holz, { parent: M });
  for (const z of [-0.2, 0.2]) b.add(ztKante(+(B + 0.022).toFixed(3), 0.112, 0.035), metall, { parent: M, p: [0, 0, z], mat: 'detail' });
  for (let i = 0; i < n; i++) b.add(tinyBox(0.032, 0.012, 0.8), '#d9bd8e', { parent: M, p: [(i - (n - 1) / 2) * 0.075, 0.052, 0.03], mat: 'detail' });
  // Bogen: zwei Arme aus dem Mittelstück, gespannt biegen sie sich nach hinten
  b.add(ztKante(+(B + 0.11).toFixed(3), 0.15, 0.1), metall, { parent: M, p: [0, 0.02, 0.4] });
  if (st >= 3) b.add(ztStumpf(0.07, 0.1, 0.01, 0.01, 0.12), st >= 5 ? '#6fb4ff' : '#b9c2cd', { parent: M, p: [0, 0.09, 0.4], mat: st >= 5 ? 'glow' : 'detail' });
  const zs = 0.29 - 0.23 * q;
  const xs = 0.47 - 0.07 * q;
  for (const s of [-1, 1]) {
    b.add(tube3([[s * (B / 2), 0.02, 0.41], [s * (B / 2 + 0.16), 0.02, 0.45 - 0.05 * q], [s * xs, 0.02, zs]], 0.042, 0.02, 8, 6), st >= 4 ? '#474d57' : holz, { parent: M });
    b.add(sphere3(0.034, 7, 5), metall, { parent: M, p: [s * xs, 0.02, zs] });
    b.add(torus3(0.036, 0.011, Math.PI * 2, 4, 10), metall, { parent: M, p: [s * (B / 2 + 0.17), 0.02, 0.448 - 0.05 * q], r: [0, Math.PI / 2, 0], mat: 'detail' });
    ztStab(b, M, [s * xs, 0.03, zs], [s * B * 0.3, 0.065, 0.29 - 0.5 * q], 0.011, '#fff4dc', { kant: true, o: { mat: 'detail' } });
  }
  // Winde hinten, darauf das Seil
  b.add(cyl3(0.045, 0.045, +(B + 0.14).toFixed(3), 8), metall, { parent: M, p: [0, 0.02, -0.33], r: [0, 0, Math.PI / 2] });
  b.add(cyl3(0.056, 0.056, +(B * 0.7).toFixed(3), 8), ZT_SEIL, { parent: M, p: [0, 0.02, -0.33], r: [0, 0, Math.PI / 2], mat: 'detail' });
  if (geladen) for (let i = 0; i < n; i++) ztBolzenGeo(b, ztLage(M, [(i - (n - 1) / 2) * 0.075, 0.085, 0.16]), st);
}
// die beiden Kurbeln der Winde (gegenläufig), Achse bei 0; der Schütze dreht sie mit den Händen
const ztKurbelX = (n) => (0.1 + 0.075 * (n - 1)) / 2 + 0.085;
function ztKurbel(b, st, n) {
  const M = new THREE.Matrix4();
  const metall = st >= 5 ? ZT_GOLD : st >= 3 ? '#6a727d' : '#5b4a3a';
  const x = ztKurbelX(n);
  for (const s of [-1, 1]) {
    b.add(tinyBox(0.024, 0.03, 0.12), metall, { parent: M, p: [s * x, 0, -s * 0.05] });
    b.add(cyl3(0.017, 0.017, 0.085, 6), '#b98a56', { parent: M, p: [s * (x + 0.045), 0, -s * 0.1], r: [0, 0, Math.PI / 2] });
  }
}
// Kristall des Frostturms, die Splitter um ihn, das Geschoss (Spitze nach +z) und eine Zacke der Eisblüte
function ztKristallGeo(b, st) {
  const KL = ZT_KRISTALL[st];
  kristall3(b, ztLage(new THREE.Matrix4(), [0, -KL * 0.42, 0]), 0.17 + st * 0.012, +(KL * 0.84).toFixed(3), kristallPal3(...ZT_EIS), { v: 2, both: true, tip: 1.7, tipLow: 1 });
}
const ztSplitterGeo = (b) => kristall3(b, ztLage(new THREE.Matrix4(), [0, -0.05, 0]), 0.04, 0.1, kristallPal3(...ZT_EIS), { v: 1, both: true, tip: 1.6, tipLow: 1.2, lod: 1 });
function ztEisGeo(b) {
  const E = kristallPal3(...ZT_EIS);
  kristall3(b, ztLage(new THREE.Matrix4(), [0, 0, -0.14], [Math.PI / 2, 0, 0]), 0.085, 0.24, E, { v: 1, both: true, tip: 2.4, tipLow: 1.2 });
  for (const s of [-1, 1]) kristall3(b, ztLage(new THREE.Matrix4(), [s * 0.06, 0, -0.2], [Math.PI / 2, 0, -s * 0.35]), 0.04, 0.12, E, { v: 2, tip: 2, lod: 1 });
}
const ztZackeGeo = (b) => kristall3(b, new THREE.Matrix4(), 0.07, 0.26, kristallPal3(...ZT_EIS), { v: 1, tip: 2.2, lod: 1 });
// so viele Bolzen liegen auf der Armbrust
const ztBolzenZahl = (c) => Math.min(3, 1 + zuTWerte(c).eigen);
// Was ein Turm im Kampf braucht, als [Name, Bauplan]: seit 16.65 vor der Welle gebaut (zuhause-fluessig.js). Die Armbrust hat
// neun Spannungen und eine geladene – entstand jede erst beim ersten Schuss, stockte das Bild zehnmal
function ztVorrat(c) {
  const ai = zuTAi(c);
  const st = zuTSt(c);
  if (ai === 1) return [['kristall' + st, (b) => ztKristallGeo(b, st)], ['splitter', ztSplitterGeo], ['eis', ztEisGeo], ['zacke', ztZackeGeo]];
  if (ai === 5) return [['tnfels' + st, (b) => tnFelsGeo(b, st)]];
  if (ai !== 0) return [];
  const n = ztBolzenZahl(c);
  const L = [['bolzen' + st, (b) => ztBolzenGeo(b, new THREE.Matrix4(), st)], [`kurbel${st}-${n}`, (b) => ztKurbel(b, st, n)]];
  for (let f = 0; f <= 8; f++) L.push([`arm${st}-${n}-${f}`, (b) => ztArmbrust(b, st, n, f / 8, false)]);
  L.push([`arm${st}-${n}-8g`, (b) => ztArmbrust(b, st, n, 1, true)]);
  return L;
}
// Torflügel: Angel bei x = 0, reicht um 0,3 in Richtung r (+1 oder −1); drei Bohlen (zur Mitte höher) mit Bändern
function ztFluegelGeo(b, st, r) {
  const M = new THREE.Matrix4();
  const S = ztStufe(st);
  const metall = st >= 6;
  [0.86, 0.99, 1.06].forEach((hh, i) => b.add(ztKante(0.094, hh, 0.06), metall ? (i % 2 ? S.s : S.h) : ZT_HOLZ[(i + st) % 4], ztQ(metall ? S.t : BAU3_HOLZ, { parent: M, p: [r * (0.052 + i * 0.097), 0.03 + hh / 2, 0] })));
  const band = st === 5 ? ZT_GOLD : st === 7 ? '#e3ebf3' : st === 8 ? '#2f2543' : '#4a4f58';
  for (const y of [0.24, 0.7]) b.add(ztKante(0.29, 0.055, 0.085), band, ztQ(BAU3_EISEN, { parent: M, p: [r * 0.15, y, 0] }));
  for (const s of [-1, 1]) b.add(torus3(0.04, 0.012, Math.PI * 2, 4, 10), band, { parent: M, p: [r * 0.24, 0.5, s * 0.045], mat: 'detail' });
}
// großes Torblatt (seit 16.58): Angel bei x = 0, reicht um 0,87 in Richtung r; fünf Bohlen, deren Köpfe dem Bogen folgen
function ztTorblattGeo(b, st, r) {
  const M = new THREE.Matrix4();
  const S = ztStufe(st);
  const metall = st >= 6;
  for (let i = 0; i < 5; i++) {
    const x = +(0.0875 + i * 0.173).toFixed(4);
    const hh = +(st === 1 ? 2.0 + (i % 2) * 0.08 : ztBogenY(ZT_TH.b - x) - 0.05).toFixed(3);
    b.add(ztKante(0.168, hh, 0.08), metall ? (i % 2 ? S.s : S.h) : ZT_HOLZ[(i + st) % 4], ztQ(metall ? S.t : BAU3_HOLZ, { parent: M, p: [r * x, 0.03 + hh / 2, 0], shade: 0.16 }));
  }
  const band = st === 5 ? ZT_GOLD : st === 7 ? '#e3ebf3' : st === 8 ? '#2f2543' : st === 1 ? ZT_DUNKEL : '#4a4f58';
  const niete = st === 5 ? '#fff0c0' : st === 8 ? '#b98cff' : st === 1 ? ZT_SEIL : '#a8b0ba';
  for (const y of [0.36, 1.02, 1.6]) {
    b.add(ztKante(0.83, 0.1, 0.12), band, ztQ(st === 1 ? BAU3_BALKEN : BAU3_EISEN, { parent: M, p: [r * 0.425, y, 0] }));
    for (const x of [0.09, 0.34, 0.6, 0.79]) b.add(tinyBox(0.05, 0.05, 0.145), niete, { parent: M, p: [r * x, y, 0], mat: 'detail' });
  }
  for (const s of [-1, 1]) {
    // Strebe (Holz) oder Zeichen (ab der Zitadelle), dazu der Ring zum Ziehen
    if (st <= 4) ztStab(b, M, [r * 0.1, 0.42, s * 0.052], [r * 0.76, 0.96, s * 0.052], 0.03, st === 1 ? ZT_HOLZ[3] : band, { kant: true, o: { mat: 'detail' } });
    else b.add(ztRaute(0.13, 0.19, 0.05), ZT_WAPPEN[st][1], { parent: s > 0 ? M : ztDreh(M, Math.PI), p: [s * r * 0.43, 1.31, 0.042], mat: st === 8 ? 'glow' : 'detail' });
    b.add(torus3(0.07, 0.018, Math.PI * 2, 5, 12), st === 5 ? ZT_GOLD : metall ? '#dfe6ee' : ZT_EISEN, { parent: M, p: [r * 0.7, 0.82, s * 0.07], mat: 'detail' });
    b.add(tinyBox(0.06, 0.06, 0.03), st === 5 ? ZT_GOLD : metall ? '#dfe6ee' : ZT_EISEN, { parent: M, p: [r * 0.7, 0.89, s * 0.055], mat: 'detail' });
  }
}
// Wer öffnet das große Tor? Wer im Durchgang steht oder darauf zugeht (nicht, wer nur an der Mauer entlangläuft).
// Ergebnis: Lage entlang des Durchgangs in Pixeln (> 0: Süden bzw. Osten), sonst null. Auch für die 2D-Ansicht.
function ztTorNah(pr, quer, leute) {
  const py = pr.y - 0.25 * TILE;
  let best = null;
  for (const o of leute) {
    const l = quer ? o.y - py : o.x - pr.x;
    const q = quer ? o.x - pr.x : o.y - py;
    if (Math.abs(q) < 1.3 * TILE && Math.abs(l) < 2.5 * TILE && (best === null || Math.abs(l) < Math.abs(best))) best = l;
  }
  return best;
}
// Stellung der Flügel weiterrechnen: pr.ztAuf 0 … 1, pr.ztRi Richtung. Sie schwingen von der Figur weg und behalten die
// Richtung, bis das Tor wieder zu ist (sonst schlügen sie in der Mitte des Durchgangs um)
function ztTorAuf(pr, quer, leute, dt) {
  const l = ztTorNah(pr, quer, leute);
  const z = pr.ztAuf || 0;
  if (l !== null && z <= 0) pr.ztRi = l > 0 ? -1 : 1;
  pr.ztAuf = l !== null ? Math.min(1, z + dt * 2.9) : Math.max(0, z - dt * 1.7);
  return pr.ztAuf * pr.ztAuf * (3 - 2 * pr.ztAuf);
}

// --- Bewegliche Teile in 3D: je Bild ---------------------------------------------------------------------------------------------
const _ztP = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _ztQ = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _ztD = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _ztV = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _ztU = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
const _ztZ = typeof THREE !== 'undefined' ? new THREE.Vector3(0, 0, 1) : null;
const _ztQu = typeof THREE !== 'undefined' ? new THREE.Quaternion() : null;
const ztWinkelZu = (a, z, k) => a + Math.atan2(Math.sin(z - a), Math.cos(z - a)) * k;
const ZT_BILD = { t: 0, dt: 0 };
// Hilfen, die in jedem Zeichner gleich sind
// Scheine und Nebel stehen zur Kamera gedreht: große, die in den Boden ragten, rücken entlang des Blicks nach vorn, bis
// sie ganz darüber liegen (sonst schneidet der Boden sie in einer geraden Linie ab); die Stelle im Bild bleibt gleich
function ztVor(x, y, z, s) {
  _ztV.set(x, y, z);
  const k = 0.36 * s - y;
  const C = V3.camera && V3.camera.position;
  if (k > 0 && C && C.y > y + 1) {
    _ztU.subVectors(C, _ztV).normalize();
    if (_ztU.y > 0.15) _ztV.addScaledVector(_ztU, Math.min(4, k / _ztU.y));
  }
  return _ztV;
}
const ztGlow = (h, x, y, z, s, c, op) => { const v = ztVor(x, y, z, s); return fx3MageSprite(h, 'sprite', 'disc', v.x, v.y, v.z, s, s, c, op); };
const ztRauch = (h, x, y, z, s, c, op) => { const v = ztVor(x, y, z, s); return n3Smoke(h, v.x, v.y, v.z, s, c, op); };
const ztFunke = (h, x, y, z, s, c, op) => fx3MageSprite(h, 'sprite', 'spark', x, y, z, s, s, c, op);
// Schweif aus kurzen Stücken entlang der Flugbahn: von k zurück, wird dünner und blasser
function ztSchweif(h, f, k, weit, r, farbe, op, art = 'segN', n = 5) {
  const dk = weit / Math.max(20, f.d) / n;
  ztFlugOrt(f, k, _ztA);
  _ztP.set(_ztA.x * U3, _ztA.h * U3, _ztA.y * U3);
  for (let i = 1; i <= n; i++) {
    const kk = k - dk * i;
    if (kk < 0) return;
    ztFlugOrt(f, kk, _ztA);
    _ztQ.set(_ztA.x * U3, _ztA.h * U3, _ztA.y * U3);
    const o = fx3Take(h, art);
    fx3Map(o, null);
    fx3Segment(o, _ztQ, _ztP, r * (1 - (i - 0.5) / (n + 0.6)));
    fx3Color(o, farbe, op * (1 - (i - 0.5) / (n + 0.6)));
    _ztP.copy(_ztQ);
  }
}
function ztGeschosse3(h, t, low) {
  let n = 0;
  for (const f of ZT_FLUG) {
    const k = (t - f.t0) / f.T;
    if (k < 0 || k > 1.05 || n >= 40) continue;
    ztFlugOrt(f, Math.min(1, k), _ztA);
    if (typeof v3InView === 'function' && !v3InView(_ztA.x, _ztA.y - _ztA.h * 0.5, 120)) continue;
    n++;
    const x = _ztA.x * U3;
    const y = _ztA.h * U3;
    const z = _ztA.y * U3;
    ztFlugOrt(f, Math.min(1, k) + 0.02, _ztB);
    _ztD.set(_ztB.x * U3 - x, _ztB.h * U3 - y, _ztB.y * U3 - z).normalize();
    if (f.art === 0) {
      // Bolzen mit hellem Schweif; dreht sich um die eigene Achse
      const o = ztTeil(h, 'bolzen' + f.st, (b) => ztBolzenGeo(b, new THREE.Matrix4(), f.st));
      o.position.set(x, y, z);
      o.scale.setScalar(f.regen ? 1.05 : 1.2);
      o.quaternion.setFromUnitVectors(_ztZ, _ztD).multiply(_ztQu.setFromAxisAngle(_ztZ, t * 14 + f.seed));
      ztSchweif(h, f, k, f.regen ? 46 : 58, 0.03, f.st >= 5 ? '#ffe9a8' : '#fffaf0', f.st >= 5 ? 0.7 : 0.55, 'segN', low ? 3 : 5);
      if (f.st >= 5) ztGlow(h, x + _ztD.x * 0.3, y + _ztD.y * 0.3, z + _ztD.z * 0.3, 0.4, '#ffcf6a', 0.55);
      continue;
    }
    if (f.art === 1) {
      // Eissplitter: Kristall in Flugrichtung, Reifschweif, Glitzern, Nebel
      const g = f.gr * (1.2 + f.st * 0.08);
      const o = ztTeil(h, 'eis', ztEisGeo);
      o.position.set(x, y, z);
      o.scale.setScalar(g);
      o.quaternion.setFromUnitVectors(_ztZ, _ztD).multiply(_ztQu.setFromAxisAngle(_ztZ, t * 7 + f.seed));
      ztGlow(h, x, y, z, 0.75 * g, '#5fc8ff', 0.45);
      ztSchweif(h, f, k, 60 * g, 0.055 * g, '#c9f1ff', 0.6, 'segN', low ? 3 : 5);
      for (let i = 1; i <= (low ? 2 : 5); i++) {
        const d = i * 0.17 * g;
        const tw = 0.5 + 0.5 * Math.sin(t * 34 + i * 2 + f.seed);
        ztFunke(h, x - _ztD.x * d + (zuHash(i, f.seed) - 0.5) * 0.18, y - _ztD.y * d + (zuHash(i, f.seed + 3) - 0.5) * 0.18, z - _ztD.z * d, (0.08 + 0.07 * tw) * g, '#eafcff', 0.9 - i * 0.13);
      }
      if (!low && !f.kette) for (let i = 1; i <= 3; i++) n3Smoke(h, x - _ztD.x * i * 0.26, y - _ztD.y * i * 0.26, z - _ztD.z * i * 0.26, (0.2 + i * 0.07) * g, '#dff4ff', 0.3 - i * 0.07);
      continue;
    }
    if (f.art > 4) { tnGeschoss3(h, f, k, t, low, x, y, z); continue; }
    // Feuerkugel und Meteor: brodelnde Kugel mit Flammenschweif, Rauch und Funken; der Meteor hat einen Kern aus Fels
    const M = f.art === 3;
    const r = M ? 0.34 + 0.03 * f.st : 0.17 + 0.018 * f.st;
    if (M) {
      const o = fx3Take(h, 'rock');
      o.position.set(x, y, z);
      o.scale.set(r * 0.95, r * 0.85, r * 0.9);
      o.rotation.set(t * 5, t * 3, t * 4);
      o.material.color.set('#4a2a1c');
    }
    if (typeof flmBall === 'function') {
      flmBall(h, x, y, z, r * 1.25, r * 1.25, r * (M ? 2.4 : 1.8), 1, f.seed, t, 1.25, 0, 0.8, _ztD, 0.5, 3.2);
      if (!low) flmBall(h, x - _ztD.x * r * 2.2, y - _ztD.y * r * 2.2, z - _ztD.z * r * 2.2, r * 0.9, r * 0.9, r * 2, 0.85, f.seed + 2, t, 0.9, 0.25, 0.9, _ztD, 0.6, 3.6);
    }
    ztGlow(h, x, y, z, r * 5.4, '#ff6a20', 0.34);
    if (typeof fire3 === 'function') {
      for (let i = 1; i <= (low ? 1 : 4); i++) {
        const d = r * (0.6 + i * 1.15);
        const q = 1 - i / 5.5;
        fire3(h, x - _ztD.x * d, y - _ztD.y * d - r * q, z - _ztD.z * d, r * 2 * q, r * 3.2 * q, t + i * 0.3, f.seed + i, 0.85 * q);
      }
    }
    for (let i = 1; i <= (low ? 1 : 4); i++) {
      const d = r * (3 + i * 1.5);
      n3Smoke(h, x - _ztD.x * d + (zuHash(i, f.seed) - 0.5) * 0.12, y - _ztD.y * d + 0.05 * i, z - _ztD.z * d, r * (1.5 + i * 0.45), i < 2 ? '#6a4a3a' : '#3d3430', 0.42 - i * 0.08);
    }
    if (typeof flmSpark === 'function') for (let i = 0; i < flmN(M ? 8 : 4); i++) {
      const u = (t * 3 + i * 0.37 + f.seed) % 1;
      const d = r + u * r * 7;
      flmSpark(h, x - _ztD.x * d + (zuHash(i, 5) - 0.5) * 0.5 * u, y - _ztD.y * d + (zuHash(i, 7) - 0.3) * 0.4 * u, z - _ztD.z * d + (zuHash(i, 9) - 0.5) * 0.5 * u, -_ztD.x * 3, -_ztD.y * 3, -_ztD.z * 3, 0.16, 0.045, i % 2 ? '#ffd36a' : '#fff1c8', 1 - u);
    }
    if (typeof fireLight3 === 'function') fireLight3(x, Math.max(0.6, y), z, M ? 1.1 : 0.9, 7);
  }
}
function ztNachbilder3(h, t, low) {
  for (let i = ZT_NACH.length - 1; i >= 0; i--) {
    const N = ZT_NACH[i];
    const a = t - N.t;
    const k = a / N.dur;
    if (k > 1 || a < 0) { ZT_NACH.splice(i, 1); continue; }
    if (typeof v3InView === 'function' && !v3InView(N.x, N.y, 120)) continue;
    const x = N.x * U3;
    const z = N.y * U3;
    if (N.art.startsWith('tn')) tnNachbild3(h, N, a, k, t, low, x, z);
    else if (N.art === 'eis') {
      // Eisblüte: Kristalle schießen schräg um das Ziel hoch und zerfallen
      const up = k < 0.18 ? easeOut(k / 0.18) : k > 0.62 ? 1 - (k - 0.62) / 0.38 : 1;
      const m = low ? 4 : 7;
      for (let j = 0; j < m; j++) {
        const w = (j / m) * Math.PI * 2 + N.seed;
        const r = (0.36 + 0.2 * zuHash(j, N.seed)) * N.gr;
        const o = ztTeil(h, 'zacke', ztZackeGeo);
        o.position.set(x + Math.cos(w) * r, -0.05, z + Math.sin(w) * r);
        const s = N.gr * (1.1 + 0.9 * zuHash(j, N.seed + 1));
        o.scale.set(s, Math.max(0.02, s * up), s);
        o.rotation.set(Math.sin(w) * 0.5, w, -Math.cos(w) * 0.5);
      }
      ztGlow(h, x, 0.5, z, 1.3 * N.gr, '#7fd8ff', 0.5 * (1 - k));
      if (!low) for (let j = 0; j < 3; j++) ztRauch(h, x + (zuHash(j, N.seed) - 0.5) * 0.7, 0.18 + 0.35 * k, z + (zuHash(j, N.seed + 2) - 0.5) * 0.7, 0.4 + 0.4 * k, '#e4f6ff', 0.32 * (1 - k));
    } else if (N.art === 'glut') {
      // Explosion: Feuerball bläht sich auf und kühlt zu Rauch
      const r = N.r * U3;
      const g = easeOut(Math.min(1, k * 1.6));
      if (typeof flmBall === 'function') flmBall(h, x, 0.35 + 0.3 * g, z, r * 0.62 * g + 0.1, r * 0.5 * g + 0.1, r * 0.62 * g + 0.1, 1 - k * k, N.seed, t, 1.3 - k, k * 0.9, 0, null, 0.55, 3);
      if (typeof fire3 === 'function') for (let j = 0; j < (low ? 2 : 5); j++) {
        const w = j * 1.257 + N.seed;
        fire3(h, x + Math.cos(w) * r * 0.55 * g, 0, z + Math.sin(w) * r * 0.45 * g, 0.42 * (1 - k * 0.6), 0.7 * (1 - k * 0.7), t + j, N.seed + j, 0.9 * (1 - k));
      }
      ztGlow(h, x, 0.5, z, r * 2.2, '#ff7a2a', 0.5 * (1 - k));
      if (typeof fireLight3 === 'function') fireLight3(x, 0.8, z, 1.1 * (1 - k), 7);
    } else if (N.art === 'sturm') {
      // Schneesturm: Windstriche, Flocken und Nebel wirbeln um die Gruppe, Eissplitter fliegen mit
      const r = N.r * U3;
      const auf = Math.min(1, a / 0.35) * Math.min(1, (N.dur - a) / 0.5);
      const m = low ? 16 : 54;
      for (let j = 0; j < m; j++) {
        const s = zuHash(j, N.seed);
        const u = (t * (0.35 + 0.3 * s) + zuHash(j, 3)) % 1;
        const w = t * (2.6 + 1.6 * s) + j * 2.399;
        const rr = r * (0.2 + 0.8 * zuHash(j, 8)) * auf;
        const op = auf * Math.min(1, (1 - u) * 4);
        ztFunke(h, x + Math.cos(w) * rr, 0.1 + u * 2.3, z + Math.sin(w) * rr * 0.92, 0.15 + 0.15 * zuHash(j, 5), j % 4 ? '#ffffff' : '#a9e6ff', op);
      }
      if (typeof flmSpark === 'function') for (let j = 0; j < (low ? 8 : 26); j++) {
        const s = zuHash(j, N.seed + 5);
        const w = t * (3 + 1.4 * s) + j * 1.7;
        const rr = r * (0.35 + 0.7 * zuHash(j, 15)) * (0.7 + 0.3 * auf);
        flmSpark(h, x + Math.cos(w) * rr, 0.2 + 1.9 * zuHash(j, 17), z + Math.sin(w) * rr * 0.92, -Math.sin(w), 0.12, Math.cos(w), 0.55 + 0.5 * s, 0.035, j % 3 ? '#ffffff' : '#bfeeff', 0.75 * auf);
      }
      for (let j = 0; j < (low ? 5 : 16); j++) {
        const w = t * (1.8 + 0.3 * (j % 3)) + j * 0.76 + N.seed;
        const rr = r * (0.25 + 0.62 * zuHash(j, 23));
        ztRauch(h, x + Math.cos(w) * rr, 0.35 + 0.32 * (j % 5), z + Math.sin(w) * rr * 0.92, 1.0 + 0.3 * (j % 3), j % 2 ? '#f4fbff' : '#cfeafa', 0.42 * auf);
      }
      for (let j = 0; j < (low ? 4 : 10); j++) {
        const w = t * 3.4 + j * 0.9 + N.seed;
        const rr = r * (0.35 + 0.55 * zuHash(j, 12));
        const o = ztTeil(h, 'zacke', ztZackeGeo);
        o.position.set(x + Math.cos(w) * rr, 0.4 + 1.2 * zuHash(j, 4) + 0.1 * Math.sin(t * 5 + j), z + Math.sin(w) * rr * 0.92);
        o.scale.setScalar(0.85 * auf + 0.01);
        o.rotation.set(1.4, -w, 0, 'YXZ');
      }
      ztGlow(h, x, 0.8, z, r * 2.6, '#8fdcff', 0.34 * auf);
    } else if (N.art === 'meteor') {
      // Einschlag: Feuerball, Brocken fliegen, danach brennt der Boden an einigen Stellen nach
      const r = N.r * U3;
      const e = Math.min(1, a / 0.6);
      if (e < 1) {
        const g = easeOut(Math.min(1, e * 1.5));
        if (typeof flmBall === 'function') {
          flmBall(h, x, 0.45 + 0.6 * g, z, r * 0.6 * g + 0.15, r * 0.62 * g + 0.15, r * 0.6 * g + 0.15, 1 - e * e, N.seed, t, 1.4 - e, e * 0.9, 0, null, 0.55, 3);
          if (!low) flmBall(h, x + 0.2, 0.9 + 1.2 * g, z - 0.1, r * 0.4 * g + 0.1, r * 0.4 * g + 0.1, r * 0.4 * g + 0.1, 0.9 * (1 - e), N.seed + 3, t, 1 - e, 0.3 + e * 0.7, 0, null, 0.6, 4);
        }
        ztGlow(h, x, 0.8, z, r * 3, '#ff8a3a', 0.6 * (1 - e));
        if (typeof fireLight3 === 'function') fireLight3(x, 1.2, z, 1.1 * (1 - e), 7);
      }
      for (let j = 0; j < (low ? 4 : 10); j++) {
        const w = j * 2.4 + N.seed;
        const v = 1.6 + 2.2 * zuHash(j, N.seed);
        const y = 0.2 + (3 + 2 * zuHash(j, 2)) * a - 6.5 * a * a;
        if (y < 0 || a > 1.3) continue;
        const o = fx3Take(h, 'rock');
        const s = 0.05 + 0.06 * zuHash(j, 6);
        const w0 = r * 0.4 * zuHash(j, 21);
        o.position.set(x + Math.cos(w) * (w0 + v * a), y, z + Math.sin(w) * (w0 + v * a));
        o.scale.set(s, s * 0.8, s);
        o.rotation.set(a * 9 + j, a * 7, j);
        o.material.color.set(j % 3 ? '#8a6a4e' : '#ffa04a');
      }
      const rest = Math.min(1, (N.dur - a) / 0.6);
      if (typeof fire3 === 'function') for (let j = 0; j < (low ? 3 : 7); j++) {
        const w = j * 0.9 + N.seed * 2;
        const rr = r * (0.2 + 0.6 * zuHash(j, 11));
        const g = (0.55 + 0.5 * zuHash(j, 13)) * rest * Math.min(1, a / 0.2);
        fire3(h, x + Math.cos(w) * rr, 0, z + Math.sin(w) * rr * 0.9, 0.42 * g, 0.75 * g, t + j * 0.7, N.seed + j, 0.95 * rest);
      }
      if (!low) for (let j = 0; j < 5; j++) {
        const u = (a * 0.6 + j * 0.2) % 1;
        ztRauch(h, x + (zuHash(j, N.seed) - 0.5) * r, 0.5 + u * 2, z + (zuHash(j, N.seed + 1) - 0.5) * r * 0.8, 0.6 + u * 0.9, '#3a312d', 0.36 * (1 - u) * rest);
      }
      if (typeof flmScorch === 'function') flmScorch(h, N.x, N.y, r * 0.75, 0.55 * rest, 0, N.seed);
      if (typeof fireLight3 === 'function' && e >= 1) fireLight3(x, 0.7, z, 1 * rest, 7);
    }
  }
  // steckende Bolzen
  for (let i = ZT_STECK.length - 1; i >= 0; i--) {
    const S = ZT_STECK[i];
    const a = t - S.t;
    if (a > S.dur || a < 0 || (S.m && S.m.dead)) { ZT_STECK.splice(i, 1); continue; }
    let x = S.x;
    let y = S.y;
    let w = 0;
    if (S.m) {
      x = S.m.x;
      y = ztFuss(S.m);
      const A = typeof actors3 !== 'undefined' && S.m.__k3 ? actors3.get(S.m.__k3) : null;
      if (A && A.group) w = A.group.rotation.y - S.w;
    }
    if (typeof v3InView === 'function' && !v3InView(x, y, 40)) continue;
    const c = Math.cos(w);
    const s = Math.sin(w);
    _ztD.set(S.dx * c + S.dy * s, S.dh, S.dy * c - S.dx * s);
    const o = ztTeil(h, 'bolzen' + S.st, (b) => ztBolzenGeo(b, new THREE.Matrix4(), S.st));
    const tief = S.m ? 0.3 : 0.2;
    const zitter = a < 0.35 ? Math.sin(a * 70) * 0.09 * (1 - a / 0.35) : 0;
    o.position.set(x * U3 - _ztD.x * tief, S.h * U3 - _ztD.y * tief, y * U3 - _ztD.z * tief);
    o.scale.setScalar(Math.min(1, (S.dur - a) / 0.3));
    o.quaternion.setFromUnitVectors(_ztZ, _ztD).multiply(_ztQu.setFromAxisAngle(_ztP.set(1, 0, 0), zitter));
  }
}
// Zustände an Plünderern: Eis kreist um Gebremste, Brennende stehen in Flammen
function ztZustand3(h, t, low) {
  let nm = 0;
  // seit 16.65 nur die Monster der Umgebung (v3Monsters) statt aller rund 8.700 der Welt
  for (const m of v3Monsters()) {
    if (m.dead) continue;
    if (nm >= 26) break;
    const eis = m.zuRole && m.slow && m.slow.until > t && m.slow.mul <= 0.85 && !(m.frozen > t);
    const brand = m.zuBrandBis > t;
    if (!eis && !brand) continue;
    if (typeof v3InView === 'function' && !v3InView(m.x, m.y, 60)) continue;
    nm++;
    const x = m.x * U3;
    const z = ztFuss(m) * U3;
    const hh = typeof v3HeadHeight === 'function' ? v3HeadHeight(m) : 1.2;
    const sd = (m.id || 0) % 7;
    if (eis) {
      const rest = Math.min(1, (m.slow.until - t) / 0.4);
      ztGlow(h, x, hh * 0.5, z, 0.9, '#7fd8ff', 0.14 * rest);
      for (let i = 0; i < (low ? 2 : 4); i++) {
        const a = t * 2.4 + i * (Math.PI / 2) + sd;
        const tw = 0.5 + 0.5 * Math.sin(t * 11 + i * 1.7 + sd);
        ztFunke(h, x + Math.cos(a) * 0.36, hh * (0.25 + 0.15 * i) + 0.06 * Math.sin(t * 3 + i), z + Math.sin(a) * 0.36, 0.07 + 0.06 * tw, i % 2 ? '#eafcff' : '#9fe6ff', (0.5 + 0.45 * tw) * rest);
      }
    }
    if (brand && typeof fire3 === 'function') {
      const rest = Math.min(1, (m.zuBrandBis - t) / 0.5);
      for (let i = 0; i < (low ? 1 : 3); i++) {
        const w = i * 2.1 + sd;
        fire3(h, x + Math.cos(w) * 0.16, hh * (0.12 + 0.2 * i), z + Math.sin(w) * 0.12, 0.3 * rest, 0.52 * rest, t + i * 0.5, sd + i, 0.9 * rest);
      }
      if (typeof flmSpark === 'function') for (let i = 0; i < (low ? 1 : 3); i++) {
        const u = (t * 1.1 + i * 0.33 + sd) % 1;
        flmSpark(h, x + (zuHash(i, sd) - 0.5) * 0.4, hh * 0.4 + u * 0.9, z, 0, 1.4, 0, 0.1, 0.035, i % 2 ? '#ffd36a' : '#ff9a3a', (1 - u) * rest);
      }
    }
  }
}
// wehende Fahne: Mastspitze (x, y, z), Länge L, Höhe H, Farbe und Saum; weht mit dem Wind
const ZT_FAHNE_N = 9;
function ztFahne3(h, x, y, z, L, H, farbe, saum, t, sd) {
  const o = fx3Own(h, 'ztfahne', () => {
    const R = 5;
    const nv = (ZT_FAHNE_N + 1) * (R - 1) * 2;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    const idx = [];
    for (let s = 0; s < R - 1; s++) for (let i = 0; i < ZT_FAHNE_N; i++) {
      const a = (s * (ZT_FAHNE_N + 1) + i) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setIndex(idx);
    const m = new THREE.Mesh(g, mat3('ztTuch', () => addFade(toonMat({ side: THREE.DoubleSide }), 0.45)));
    m.frustumCulled = false;
    const grp = new THREE.Group();
    grp.add(m);
    return grp;
  });
  const g = o.children[0].geometry;
  const P = g.attributes.position.array;
  const Nn = g.attributes.normal.array;
  if (o.userData.ztF !== farbe + saum) {
    o.userData.ztF = farbe + saum;
    const C = g.attributes.color.array;
    const a = new THREE.Color(farbe);
    const b = new THREE.Color(saum);
    for (let s = 0; s < 4; s++) for (let i = 0; i <= ZT_FAHNE_N; i++) {
      const c = s === 0 || s === 3 ? b : a;
      for (let q = 0; q < 2; q++) C.set([c.r, c.g, c.b], ((s * (ZT_FAHNE_N + 1) + i) * 2 + q) * 3);
    }
    g.attributes.color.needsUpdate = true;
  }
  const w = 0.55 + 0.22 * Math.sin(t * 0.31) + 0.1 * Math.sin(t * 1.3 + sd);
  const dx = Math.cos(w);
  const dz = Math.sin(w);
  const V = [0, 0.13, 0.5, 0.87, 1];
  for (let i = 0; i <= ZT_FAHNE_N; i++) {
    const u = i / ZT_FAHNE_N;
    const f = 7.5 * u - t * 6.2 - sd;
    const q = 0.16 * L * u * Math.sin(f);
    const sl = 0.16 * L * (Math.sin(f) + u * 7.5 * Math.cos(f)) / L;
    const nl = Math.hypot(1, sl);
    for (let s = 0; s < 4; s++) for (let e = 0; e < 2; e++) {
      const v = V[s + e];
      // Schwalbenschwanz am Ende
      const l = L * u * (1 - 0.24 * u * (1 - Math.abs(v - 0.5) * 2));
      const j = ((s * (ZT_FAHNE_N + 1) + i) * 2 + e) * 3;
      P[j] = x + dx * l - dz * q;
      P[j + 1] = y - v * H - 0.1 * L * u * u + 0.03 * Math.sin(f * 0.7) * u;
      P[j + 2] = z + dz * l + dx * q;
      Nn[j] = (-dz - dx * sl) / nl;
      Nn[j + 1] = 0.25;
      Nn[j + 2] = (dx - dz * sl) / nl;
    }
  }
  g.attributes.position.needsUpdate = true;
  g.attributes.normal.needsUpdate = true;
  return o;
}
// Spieler, die Tore öffnen: man selbst und alle Mitspieler im Bild
function ztLeute() {
  const L = [];
  if (game.player && !game.player.dead) L.push(game.player);
  if (typeof net !== 'undefined' && net.players && net.mode !== 'off') for (const o of net.players.values()) if (o && !o.gone && !o.dead) L.push(o);
  return L;
}
function ztTuerme3(h, t, low) {
  const w = game.world;
  if (!w || !w.zuProps) return;
  const dt = ZT_BILD.dt;
  let leute = null;
  let feinde = null;
  let nf = 0;
  for (const L of w.zuProps) {
    if (!L) continue;
    for (const pr of L) {
      const turm = pr.type === 'zhturm';
      if (!turm && pr.type !== 'zhtor') continue;
      let R = pr.zuR3;
      if (!R || R.roof !== pr.roof) R = pr.zuR3 = Object.assign(zuRoof(pr.roof), { roof: pr.roof });
      if (R.kap || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 140))) continue;
      const x = pr.x * U3;
      const py = pr.y - 0.25 * TILE;
      const z = py * U3;
      const sd = (pr.x * 0.013 + pr.y * 0.007) % 7;
      if (!turm && R.gross) {
        // großes Tor (seit 16.58): zwei hohe Flügel und vorn zwei Fackeln, deren Licht flackert
        leute = leute || ztLeute();
        const q = ztTorAuf(pr, R.quer, leute, dt);
        for (const s of [-1, 1]) {
          const o = ztTeil(h, 'torblatt' + R.st + (s < 0 ? 'a' : 'b'), (b) => ztTorblattGeo(b, R.st, -s));
          const a = s * (pr.ztRi || 1) * q * 1.52;
          const an = s * (ZT_TH.b - 0.01);
          if (R.quer) o.position.set(x + an, 0, z);
          else o.position.set(x, 0, z - an);
          o.rotation.set(0, R.quer ? a : Math.PI / 2 + a, 0);
          if (low) continue;
          const [fy, fz] = ztFackelOrt(R.st);
          const fx = s * (R.st === 1 ? 1.02 : ZT_TH.x);
          const p = 0.5 + 0.3 * Math.sin(t * 11 + s * 2 + sd) + 0.2 * Math.sin(t * 17.3 + sd * 3);
          for (const v of R.quer ? [1] : [1, -1]) ztGlow(h, x + (R.quer ? fx : v * fz), fy + 0.14, z + (R.quer ? fz : -fx), 0.62 + 0.12 * p, R.st === 8 ? '#a870ff' : '#ff8a34', 0.3 + 0.1 * p);
        }
        continue;
      }
      if (!turm) {
        // Torflügel: schwingen nach innen auf, wenn ein Spieler davor steht
        leute = leute || ztLeute();
        const nah = leute.some((o) => hyp(o.x - pr.x, o.y - py) < 1.55 * TILE);
        const z0 = pr.ztAuf || 0;
        pr.ztAuf = nah ? Math.min(1, z0 + dt * 4.2) : Math.max(0, z0 - dt * 2.6);
        const q = pr.ztAuf * pr.ztAuf * (3 - 2 * pr.ztAuf);
        const M = zhRect(pr.zuS);
        // Achse des Durchgangs: quer (Mauer läuft waagerecht) entlang z, sonst entlang x
        const innen = R.quer ? Math.sign((M.cy + 0.5) * TILE - py) || 1 : Math.sign((M.cx + 0.5) * TILE - pr.x) || 1;
        for (const s of [-1, 1]) {
          const o = ztTeil(h, 'fluegel' + R.st + (s < 0 ? 'a' : 'b'), (b) => ztFluegelGeo(b, R.st, -s));
          // Angel an der Innenseite des Pfeilers
          const a = s * innen * q * 1.75;
          if (R.quer) {
            o.position.set(x + s * 0.3, 0, z);
            o.rotation.set(0, a, 0);
          } else {
            // um 90° gedreht wie das Tor selbst (ztDreh)
            o.position.set(x, 0, z - s * 0.3);
            o.rotation.set(0, Math.PI / 2 + a, 0);
          }
        }
        continue;
      }
      const code = pr.zuCode || R.code;
      const Hp = zuSpitzeH(code);
      const S = ZT_SCHUSS.get(ztRund(pr.x, py));
      const alt = S ? t - S.t : 99;
      const rq = zuDreh(code); // Vierteldrehungen (seit 16.66)
      for (const [fx, fy, fz, fl, fh, c, c2] of ztFahnen(R.ai, R.st)) {
        const [ox, oz] = zuUm(fx, fz, rq);
        ztFahne3(h, x + ox, fy, z + oz, fl, fh, c, c2, t, sd + fx * 3);
      }
      if (R.ai === 0) {
        // Ziel: der nächste Plünderer in Reichweite, sonst das letzte Ziel; in Ruhe schaut die Wache umher
        const T = zuTWerte(code);
        if (!feinde) feinde = ZUH.size || ZUL ? v3Monsters().filter((m) => m.zuR && !m.dead) : [];
        let m = S && alt < T.cd * 0.8 && S.m && !S.m.dead ? S.m : null;
        let bd = T.reich * TILE;
        if (!m) for (const f of feinde) {
          const d = hyp(f.x - pr.x, f.y - py);
          if (d < bd) { bd = d; m = f; }
        }
        if (!m && S && alt < 3 && S.m && !S.m.dead) m = S.m;
        const M = zhRect(pr.zuS);
        const aus = Math.atan2(pr.x - (M.cx + 0.5) * TILE, py - (M.cy + 0.5) * TILE);
        const ziel = m ? Math.atan2(m.x - pr.x, ztFuss(m) - py) : aus + 0.75 * Math.sin(t * 0.32 + sd) + 0.2 * Math.sin(t * 0.9 + sd * 2);
        pr.ztW = pr.ztW == null ? ziel : ztWinkelZu(pr.ztW, ziel, Math.min(1, dt * (m ? 11 : 2.2)));
        // Spannung: nach dem Schuss 0, dann in vier Schritten gespannt, zuletzt liegen neue Bolzen auf
        const n = ztBolzenZahl(code);
        const ph = alt / Math.max(0.3, T.cd);
        const spann = clamp01((ph - 0.12) / 0.62);
        const f = Math.round(spann * 8);
        const geladen = ph >= 0.82;
        const o = ztTeil(h, `arm${R.st}-${n}-${f}${geladen ? 'g' : ''}`, (b) => ztArmbrust(b, R.st, n, f / 8, geladen));
        const stoss = alt < 0.5 ? 0.08 * Math.exp(-alt * 13) : 0;
        // Fuß auf dem Boden der Plattform, auf den schmalen Türmen etwas kleiner
        const g = R.st <= 2 ? 0.92 : 0.96;
        const sw = Math.sin(pr.ztW);
        const cw = Math.cos(pr.ztW);
        const yb = Hp - ZT_DREH.fuss;
        o.position.set(x - sw * stoss, yb + ZT_DREH.fuss * g, z - cw * stoss);
        o.rotation.set(0, pr.ztW, 0);
        o.scale.setScalar(g);
        // Kurbeln der Winde und der Schütze, der sie dreht: zwei Umdrehungen je Schuss, bei hoher Schussrate eine
        const kurbel = spann * Math.PI * (T.cd > 1.1 ? 4 : 2);
        const kw = (ZT_DREH.vor - 0.33) * g - stoss;
        const kb = ztTeil(h, `kurbel${R.st}-${n}`, (b) => ztKurbel(b, R.st, n));
        kb.position.set(x + sw * kw, yb + (ZT_DREH.fuss + 0.02) * g, z + cw * kw);
        kb.rotation.set(-kurbel, pr.ztW, 0, 'YXZ');
        kb.scale.setScalar(g);
        const w = twHole3(h, 0, R.st, low);
        const hw = ZT_DREH.hinten * g + stoss * 0.4;
        w.position.set(x - sw * hw, yb + ZT_DREH.dick * g, z - cw * hw);
        w.rotation.set(0, pr.ztW, 0);
        w.scale.setScalar(TURMW.gr[0] * g);
        twSchuetze3(w.userData.tw, t, sd, { ph, kurbel, kx: ztKurbelX(n), ziel: !!m, alt });
        if (alt < 0.12) {
          const vx = x + sw * 0.68;
          const vz = z + cw * 0.68;
          ztGlow(h, vx, Hp + 0.06, vz, 0.5, '#fff0c0', 0.7 * (1 - alt / 0.12));
        }
      } else if (R.ai === 1) {
        // der große Kristall schwebt zwischen den Klauen, dreht sich, leuchtet beim Schuss auf; kleine Splitter kreisen
        const blitz = Math.exp(-alt * 6);
        const o = ztTeil(h, 'kristall' + R.st, (b) => ztKristallGeo(b, R.st));
        const y = Hp + 0.05 * Math.sin(t * 1.7 + sd);
        o.position.set(x, y, z);
        o.rotation.set(0.06 * Math.sin(t * 0.9 + sd), t * 0.8 + sd + blitz * 0.8, 0.06 * Math.cos(t * 0.8));
        o.scale.setScalar(1 + 0.22 * blitz);
        const p = 0.5 + 0.5 * Math.sin(t * 2.2 + sd);
        ztGlow(h, x, y, z, 1.15 + 0.2 * p + 0.9 * blitz, '#7fd8ff', 0.24 + 0.1 * p + 0.5 * blitz);
        const ns = ztHatZier(1, R.st) ? 0 : low ? 2 : 3 + (R.st >= 4 ? 1 : 0); // ab Form 5 fliegen mehr Splitter in einem Stück (ztZierLauf)
        for (let i = 0; i < ns; i++) {
          const a = t * 1.5 + (i * Math.PI * 2) / ns + sd;
          const q = ztTeil(h, 'splitter', ztSplitterGeo);
          q.position.set(x + Math.cos(a) * 0.42, y - 0.05 + 0.13 * Math.sin(t * 1.9 + i * 2), z + Math.sin(a) * 0.42);
          q.rotation.set(0.5, -a * 1.5, 0.3);
          q.scale.setScalar(1);
          const tw = 0.5 + 0.5 * Math.sin(t * 9 + i * 2.1 + sd);
          ztFunke(h, x + Math.cos(a - 0.35) * 0.42, y - 0.05 + 0.13 * Math.sin(t * 1.9 + i * 2 - 0.3), z + Math.sin(a - 0.35) * 0.42, 0.05 + 0.08 * tw, '#eafcff', 0.5 + 0.45 * tw);
        }
        twKanzel3(h, t, dt, low, pr, R, S, alt, x, z, sd, y);
        // Schneeflocken rieseln von der Krone
        for (let i = 0; i < (low ? 2 : 6); i++) {
          const u = (t * 0.24 + zuHash(i, sd)) % 1;
          const a = zuHash(i, sd + 2) * 6.28 + u * 1.4;
          ztFunke(h, x + Math.cos(a) * 0.66, ZT_PH[1][R.st] - u * ZT_PH[1][R.st] * 0.95, z + Math.sin(a) * 0.66, 0.055, '#ffffff', 0.85 * Math.min(1, (1 - u) * 3));
        }
      } else if (R.ai === 2) {
        // Flammen in der Schale, Funken, Rauch und warmes Licht; beim Schuss lodern sie auf
        const R0 = ZT_SCHALE[R.st];
        const auf = 1 + 0.55 * Math.exp(-alt * 5);
        const yb = ZT_PH[2][R.st] + 0.46;
        if (typeof fire3 === 'function' && nf < 10) {
          nf++;
          fire3(h, x, yb, z, R0 * 2.2, R0 * 3.3 * auf, t, sd, 0.95);
          if (!low) {
            fire3(h, x - R0 * 0.45, yb, z + 0.06, R0 * 1.3, R0 * 2.1 * auf, t + 0.4, sd + 2, 0.9);
            fire3(h, x + R0 * 0.45, yb, z + 0.05, R0 * 1.25, R0 * 1.9 * auf, t + 0.9, sd + 4, 0.9);
          }
        }
        ztGlow(h, x, yb + R0 * 1.2, z, R0 * 5.4 * auf, '#ff7a2a', 0.24);
        if (typeof flmSpark === 'function') for (let i = ztHatZier(2, R.st) ? 1 : 0; i < (low ? 2 : 6); i++) {
          const ph = (t * (0.55 + 0.25 * zuHash(i, 4)) + zuHash(i, sd)) % 1;
          flmSpark(h, x + (zuHash(i, sd + 1) - 0.5) * (0.4 + 0.7 * ph), yb + 0.25 + ph * 1.5, z + (zuHash(i, sd + 2) - 0.5) * (0.4 + 0.5 * ph), 0.2, 1.2, 0, 0.12, 0.04, i % 2 ? '#ffd36a' : '#ff9a3a', 1 - ph);
        }
        if (!low) for (let i = 0; i < 3; i++) {
          const ph = (t * 0.33 + i / 3 + sd) % 1;
          n3Smoke(h, x + 0.25 * ph + 0.05 * Math.sin(t + i), yb + R0 * 2.6 + ph * 1.1, z, 0.24 + ph * 0.5, '#3a302c', 0.24 * Math.min(1, ph * 5) * (1 - ph));
        }
        if (typeof fireLight3 === 'function') fireLight3(x, yb + 0.5, z, 0.75 * auf, 6);
        twKanzel3(h, t, dt, low, pr, R, S, alt, x, z, sd, yb + 0.02);
      } else if (R.ai > 3) {
        if (!feinde) feinde = ZUH.size || ZUL ? v3Monsters().filter((m) => m.zuR && !m.dead) : [];
        tnTuerme3(h, t, dt, low, pr, R, code, S, alt, x, z, py, sd, rq, feinde);
      } else if (R.st === 1) {
        // Regentonne: ab und zu fällt ein Tropfen aus der Rinne
        const u = (t * 0.9 + sd) % 1;
        const [ox, oz] = zuUm(0.09, -0.1, rq);
        ztFunke(h, x + ox, 1.16 - 0.36 * u * u, z + oz, 0.055, '#cfeaff', 0.9);
      } else if (R.st === 2) {
        // Pumpe: ein Strahl aus dem Auslauf in den Trog, kleine Spritzer
        for (let i = 0; i < 5; i++) {
          const ph = (t * 1.8 + i / 5) % 1;
          const [ox, oz] = zuUm(0.01 * Math.sin(i * 9), -0.01 + 0.06 * ph, rq);
          ztFunke(h, x + ox, 0.7 - 0.31 * ph * ph, z + oz, 0.07 - 0.02 * ph, i % 2 ? '#bfe4ff' : '#ffffff', 0.9 - 0.3 * ph);
        }
        for (let i = 0; i < (low ? 1 : 3); i++) {
          const ph = (t * 2.1 + i * 0.37) % 1;
          const [ox, oz] = zuUm((zuHash(i, 3) - 0.5) * 0.34 * ph, 0.05 + (zuHash(i, 6) - 0.5) * 0.3 * ph, rq);
          ztFunke(h, x + ox, 0.4 + 0.3 * ph * (1 - ph), z + oz, 0.04, '#e8f6ff', 0.8 * (1 - ph));
        }
      } else {
        // Sprühbrunnen: Bögen aus der Spitze in die Schale, aus der Schale ins Becken
        const N = low ? 8 : 24;
        for (let i = 0; i < N; i++) {
          const a = ((i % 8) / 8) * Math.PI * 2 + sd;
          const ph = (t * 1.05 + i * 0.137) % 1;
          const rr = 0.03 + 0.38 * ph;
          ztFunke(h, x + Math.cos(a) * rr, 1.2 + 1.3 * ph - 2.12 * ph * ph, z + Math.sin(a) * rr, 0.075 - 0.03 * ph, i % 3 ? '#cfeaff' : '#ffffff', 0.9 - 0.35 * ph);
        }
        if (!low) for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.4 + sd;
          const ph = (t * 1.5 + i * 0.29) % 1;
          ztFunke(h, x + Math.cos(a) * (0.29 + 0.06 * ph), 0.95 - 0.55 * ph * ph, z + Math.sin(a) * (0.29 + 0.06 * ph), 0.05, '#dff2ff', 0.8);
        }
        ztGlow(h, x, 1.15, z, 0.6, '#9fd8ff', 0.14);
      }
    }
  }
}
// Ausgang des Landes (seit 16.58): im Bogen des Hoftors hängt ein Schleier aus Licht, derselbe Wirbel wie in den
// Weltentoren, nur durchscheinend – wer hindurchgeht, verschwindet darin. Dazu flackern die beiden Laternen
const ztSchleierGeo = () => geo3('ztschleier', () => {
  const { b, auf } = ZT_AG;
  const s = new THREE.Shape();
  s.moveTo(-b, 0.04);
  s.lineTo(b, 0.04);
  s.lineTo(b, auf);
  s.absarc(0, auf, b, 0, Math.PI, false);
  s.lineTo(-b, 0.04);
  const g = new THREE.ShapeGeometry(s, 20);
  const P = g.attributes.position;
  const U = g.attributes.uv;
  for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / 2.2 + 0.5, (P.getY(i) - 1.2) / 2.2 + 0.5);
  return g;
});
function ztAusgang3(h, t, low) {
  const w = game.world;
  if (!w || !w.zg || typeof vortexMat !== 'function') return;
  for (const g of w.zg) {
    const pr = g && g.props.find((q) => q.type === 'zhausgang');
    if (!pr || (typeof v3InView === 'function' && !v3InView(pr.x, pr.y, 160))) continue;
    const x = pr.x * U3;
    const z = pr.y * U3 - 0.25;
    PORTAL_T.value = t;
    const o = fx3Own(h, 'ztschleier', () => {
      const m = vortexMat(Object.assign({}, WELTTOR_LOOK, { id: 'zhausgang' }), false, [(ZT_AG.auf - 1.2) / 1.1, ZT_AG.b / 1.1, 1.16 / 1.1]);
      m.uniforms.uAlpha.value = 0.62;
      return new THREE.Mesh(ztSchleierGeo(), m);
    });
    o.position.set(x, 0, z);
    if (low) continue;
    ztGlow(h, x, 1.15, z + 0.1, 2.5 + 0.12 * Math.sin(t * 1.7), '#7ab8ff', 0.2);
    // feine Lichtpunkte lösen sich aus dem Schleier und steigen auf
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.28 + i * 0.37) % 1;
      const n = Math.floor(t * 0.28 + i * 0.37) + i * 7;
      ztFunke(h, x + Math.sin(n * 2.4) * 0.6 + Math.sin(t + i) * 0.05, 0.3 + k * 1.7, z + 0.12 + 0.3 * k, 0.1, '#d8f0ff', 0.75 * Math.sin(k * Math.PI));
    }
    for (const s of [-1, 1]) ztGlow(h, x + s * ZT_AG.x, 1.62, z + 0.7, 0.85, '#ffb84a', 0.42 + 0.05 * Math.sin(t * 9 + s * 2) + 0.03 * Math.sin(t * 14.7 + s));
  }
}
function ztBild3(h) {
  if (typeof V3 === 'undefined' || !V3.on || typeof fx3Take !== 'function' || typeof fx3Own !== 'function' || !_ztP) return;
  const t = game.time;
  ZT_BILD.dt = Math.max(0, Math.min(0.1, t - ZT_BILD.t));
  ZT_BILD.t = t;
  const low = ztNiedrig();
  ztTuerme3(h, t, low);
  ztAusgang3(h, t, low);
  if (ZT_FLUG.length) ztGeschosse3(h, t, low);
  if (ZT_NACH.length || ZT_STECK.length) ztNachbilder3(h, t, low);
  ztZustand3(h, t, low);
}
if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: ztBild3 });

// --- Geschosse und Nachbilder in 2D ---------------------------------------------------------------------------------------------------
// Die Effekte liegen in der schrägen 2D-Sicht flach auf dem Boden, Türme und Figuren stehen aufrecht (pixelRenderTilt, pixel2d.js).
// ztOrt2 sucht den Punkt der Effekt-Ebene, der im Bild genau h über (x, y) liegt (rechts: Versatz zur Seite wie im aufrechten Bild)
const _zt2A = { x: 0, y: 0, s: 1 };
const _zt2B = { x: 0, y: 0 };
const _zt2C = { x: 0, y: 0 };
function ztOrt2(x, y, h, out, rechts = 0) {
  if (typeof TILT === 'undefined' || !TILT.on) {
    out.x = x + rechts;
    out.y = y - h;
    return out;
  }
  worldToScreen2d(x, y, _zt2A);
  const k = TILT.zoom * _zt2A.s;
  const p = tiltScreenToWorld(_zt2A.x + rechts * k, _zt2A.y - h * k);
  out.x = p.x;
  out.y = p.y;
  return out;
}
// Zeilen, in denen gerade etwas fliegt oder strahlt (pixelRenderTilt malt die Effekt-Ebene nur dort)
function ztStreifen2(zeile) {
  const t = game.time;
  for (const f of ZT_FLUG) { zeile(f.y); zeile(f.zy); }
  for (const N of ZT_NACH) if (t - N.t < N.dur) zeile(N.y);
  for (const s of ZT_STECK) if (t - s.t < s.dur) zeile(s.m ? s.m.y : s.y);
  for (const s of ZT_SCHUSS.values()) if (s.code && t - s.t < 4) { zeile(s.y); if (s.m) zeile(s.m.y); }
}
function ztBild2(ctx) {
  const t = game.time;
  ctx.save();
  for (const S of ZT_STECK) {
    const a = t - S.t;
    if (a > S.dur || (S.m && S.m.dead)) continue;
    ztOrt2(S.m ? S.m.x : S.x, S.m ? ztFuss(S.m) : S.y, S.h, _zt2B);
    ctx.globalAlpha = Math.min(1, (S.dur - a) / 0.3);
    ztBolzen2(ctx, _zt2B.x, _zt2B.y, Math.atan2(S.dy - S.dh, S.dx), S.st, 0.8);
  }
  ctx.globalAlpha = 1;
  for (const f of ZT_FLUG) {
    const k = (t - f.t0) / f.T;
    if (k < 0 || k > 1.05) continue;
    ztFlugOrt(f, Math.min(1, k), _ztA);
    ztFlugOrt(f, Math.min(1, k) + 0.02, _ztB);
    ztOrt2(_ztA.x, _ztA.y, _ztA.h, _zt2B);
    ztOrt2(_ztB.x, _ztB.y, _ztB.h, _zt2C);
    const x = _zt2B.x;
    const y = _zt2B.y;
    const w = Math.atan2(_zt2C.y - y, _zt2C.x - x);
    if (f.art > 4) tnGeschoss2(ctx, f, k, t, x, y, w);
    else if (f.art === 0) {
      ctx.strokeStyle = f.st >= 5 ? 'rgba(255,226,150,0.7)' : 'rgba(255,250,236,0.6)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(w) * 30, y - Math.sin(w) * 30);
      ctx.lineTo(x, y);
      ctx.stroke();
      ztBolzen2(ctx, x, y, w, f.st, 1);
    } else if (f.art === 1) {
      // Eissplitter: Kristall mit dunklem Rand, dahinter ein heller Schweif und Funken
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(w);
      ctx.scale(f.gr, f.gr);
      ctx.globalAlpha = 0.5;
      zt2P(ctx, [[2, -3.4], [-30, 0], [2, 3.4]], '#a8e6ff');
      ctx.globalAlpha = 1;
      zt2P(ctx, [[16, 0], [3, -5.6], [-9, -3.4], [-13, 0], [-9, 3.4], [3, 5.6]], '#58bdf2', '#143f66');
      zt2P(ctx, [[14, -0.6], [3, -4.2], [-8, -2.2], [-3, -0.6]], '#e2fbff');
      for (let i = 0; i < 3; i++) {
        const q = (t * 3 + i * 0.37) % 1;
        zt2F(ctx, -14 - q * 20, Math.sin(i * 2.4 + q * 5) * 4, 2, 2, '#ffffff');
      }
      ctx.restore();
    } else {
      const g = f.art === 3 ? 2.2 : 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(w);
      ctx.scale(g, g);
      const q = Math.sin(t * 30) * 1.5;
      ctx.globalAlpha = 0.35;
      dot(ctx, 0, 0, 13, 13, '#ff6a20');
      ctx.globalAlpha = 0.9;
      zt2P(ctx, [[5, -7], [-10, -5 + q * 0.6], [-17 - q, -3], [-20, -1], [-28 - q, 0.6], [-19, 2], [-12 + q, 4.6], [5, 7]], '#f0561e');
      zt2P(ctx, [[4, -4.4], [-12 - q, -2], [-18 - q, 0], [-11 - q, 2.4], [4, 4.4]], '#ffb03c');
      ctx.globalAlpha = 1;
      zt2O(ctx, 0, 0, 7.2, 7.2, '#ff8a3a', '#7a2408');
      dot(ctx, 1, -1, 4.4, 4.4, '#ffe7a0');
      ctx.restore();
    }
  }
  for (const N of ZT_NACH) {
    const a = t - N.t;
    const k = a / N.dur;
    if (k < 0 || k > 1) continue;
    if (N.art.startsWith('tn')) tnNachbild2(ctx, N, a, k, t);
    else if (N.art === 'eis') {
      const up = k < 0.2 ? k / 0.2 : 1 - Math.max(0, (k - 0.6) / 0.4);
      for (let j = 0; j < 6; j++) {
        const w = j * 1.05 + N.seed;
        const x = N.x + Math.cos(w) * 13;
        const y = N.y + Math.sin(w) * 6;
        zt2P(ctx, [[x - 3.6, y], [x + Math.cos(w) * 6, y - 19 * up * N.gr], [x + 3.6, y]], '#74c8f4', '#143f66');
        zt2P(ctx, [[x - 2, y - 0.8], [x + Math.cos(w) * 5, y - 16 * up * N.gr], [x, y - 0.8]], '#e2fbff');
      }
    } else if (N.art === 'glut' || N.art === 'meteor') {
      const e = Math.min(1, a / 0.5);
      if (e < 1) {
        ctx.globalAlpha = 0.8 * (1 - e);
        dot(ctx, N.x, N.y - 10, N.r * 0.8 * (0.4 + e * 0.6), N.r * 0.6 * (0.4 + e * 0.6), '#ff8a3a');
        dot(ctx, N.x, N.y - 12, N.r * 0.45 * (0.4 + e * 0.6), N.r * 0.35 * (0.4 + e * 0.6), '#ffe7a0');
        ctx.globalAlpha = 1;
      }
    } else if (N.art === 'sturm') {
      const auf = Math.min(1, a / 0.35) * Math.min(1, (N.dur - a) / 0.5);
      ctx.globalAlpha = 0.9 * auf;
      for (let j = 0; j < 34; j++) {
        const w = t * (2.2 + zuHash(j, 1)) + j * 2.399;
        const r = N.r * (0.25 + 0.75 * zuHash(j, 8));
        const u = (t * 0.5 + zuHash(j, 3)) % 1;
        dot(ctx, N.x + Math.cos(w) * r, N.y + Math.sin(w) * r * 0.6 - u * 50, 1.8, 1.8, j % 4 ? '#ffffff' : '#a9e6ff');
      }
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
function ztBolzen2(ctx, x, y, w, st, g) {
  const [spitze, feder, holz] = ZT_BOLZEN[st] || ZT_BOLZEN[1];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(w);
  ctx.scale(g, g);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#2a1d14';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(7, 0);
  ctx.stroke();
  ctx.strokeStyle = holz;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  zt2P(ctx, [[15, 0], [6, -4], [8, 0], [6, 4]], spitze, '#2a1d14');
  zt2P(ctx, [[-5, 0], [-8, -4], [-14, -4], [-10.5, 0], [-14, 4], [-8, 4]], feder, '#2a1d14');
  ctx.restore();
}
if (typeof drawParticles === 'function') {
  const _ztTeilchen = drawParticles;
  // eslint-disable-next-line no-global-assign
  drawParticles = function (ctx) {
    if (!(typeof V3 !== 'undefined' && V3.on) && (ZT_FLUG.length || ZT_NACH.length || ZT_STECK.length)) {
      try { ztBild2(ctx); } catch (err) { /* nur das Bild */ }
    }
    return _ztTeilchen(ctx);
  };
}

// --- Ratgeber und Ladebild-Tipp --------------------------------------------------------------------------------------------
if (typeof RATGEBER_WISSEN !== 'undefined') {
  RATGEBER_WISSEN.push({
    c: 'karten', q: 'Wie verteidige ich mein Zuhause?',
    a: () => 'Die nächste Welle startest du selbst: Tippe daheim auf den runden Knopf <b>„Welle“</b> mit dem Horn (am PC im Kasten „Dein Zuhause“ auf „Aussuchen“), wähle eine Welle und starte sie. Im selben Fenster stellst du ein, ob Wellen auch von selbst kommen sollen. Unter <b>Bauen</b> stellst du <b>Mauern</b>, <b>Tore</b> und <b>Türme</b> auf, wenn du willst bis ans letzte Feld deines Landes. Ein Tor ist drei Felder breit; seine Flügel öffnen sich für dich und deine Gäste, für Plünderer nicht. ' +
      'Pfeiltürme treffen einzelne Plünderer, Frosttürme bremsen, Feuertürme treffen alle rund um das Ziel. ' +
      `Mit einer höheren Mainbase kommen vier besondere Türme dazu: ${[4, 5, 6, 7].map((ai) => `der ${ZU.arten[ai].name} ab Stufe ${ZU.arten[ai].stufen[0].ws} (${ZU.arten[ai].text}, höchstens ${ZU.arten[ai].je})`).join(', ')}. ` +
      '<b>Tippst du auf einen Turm oder eine Mauer</b>, siehst du sofort, was du verbessern kannst. Ausbauen kostet Gold und etwas Zeit; wie hoch es geht, bestimmt die Stufe deiner Mainbase. ' +
      'Türme haben <b>20 Stufen</b>. Auf den Stufen 5, 10, 15 und 20 bekommen sie jedes Mal ein <b>neues Aussehen</b>; wie das nächste aussieht, zeigt dir die Karte des Turms. ' +
      'Dort verbesserst du auch die <b>Skills</b>: Schussrate, Reichweite und Schaden. Mit jedem neuen Aussehen des Turms gehen sie eine Stufe höher. ' +
      'Dazu hat jede Art ihren eigenen Skill in drei Schritten (ab Turmstufe 5, 10 und 20): ' +
      [0, 1, 2, 4, 5, 6, 7].map((ai) => `${ZU.arten[ai].name}: ${ZT_EIGEN[ai].map((e) => e.name).join(' → ')}`).join('; ') + '. ' +
      'Nach dem Überfall bleibt der Schaden, bis du auf „Reparieren“ tippst.',
    k: 'turm türme mauer tor überfall plünderer welle verteidigen fähigkeit skillen doppelpfeil schussrate reichweite schaden frostturm feuerturm gewitterturm golemturm drachenturm seelenturm blitz golem drache seele reparieren'
  });
}
if (typeof MAPLOAD_TIPPS !== 'undefined') MAPLOAD_TIPPS.push(['', () => 'Ab Mainbase Stufe 8 stehen besondere Türme im Bauladen: Blitze, die springen, ein Golem, ein Drache und eine Seele, deren Strahl immer stärker wird.', ZH.minLevel], ['', () => 'Tipp im Zuhause auf einen Turm: Schussrate, Reichweite, Schaden und sogar 2 oder 3 Pfeile auf einmal kannst du verbessern.', ZH.minLevel]);
