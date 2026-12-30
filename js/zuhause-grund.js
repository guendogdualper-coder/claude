'use strict';
// Grundstück von Null (seit 16.57, Teil 11; Stand und Regeln in docs/zuhause.md). Wer sein Zuhause zum ersten Mal betritt,
// steht auf einer leeren Wiese im Wald: Boden und Wege, Haus, Möbel, Beete, Kochstelle, Teich, Bäume, Mauern, Türme,
// Trophäen und Schmuck baut und setzt man selbst (Baukasten: zuhause-baukasten.js). Mehr Wohnfläche gibt es für Gold.
// - Lage: 16 Grundstücke im Osten der Welt (zhRect, zuhause.js), jedes mit eigenem Land, Z.land = [West, Nord, Ost, Süd]
//   in Kacheln ab der Mitte. Der ganze Streifen ist Wald; nur auf dem Grundstück, das man gerade sieht (eigenes oder zu
//   Besuch), ist das Land gerodet. Nachbarn gibt es deshalb nie zu sehen, weder im Spiel noch auf der Karte.
// - Spielstand (p.zuhause, v: 2): land; bd (gestalteter Boden, siehe zgBdLesen); hs = [ox, oy, w, h, Baustoff, Dach,
//   Dachfarbe, Tür, Wandfarbe] oder null (Baustoff und Farben: zuhause-baustoff.js); bau = [[Stück, ox, oy, Drehung] …] (linke obere Kachel ab der Mitte, im Haus auf halbe Kacheln genau);
//   lage = { b0: [ox, oy] … } und plus (Bitmaske) für die gesetzten Beete; Mauern und Türme wie bisher (zuhause-ueberfall.js).
// - Kosten: Von vielem ist eine Grundmenge umsonst (frei), alles Weitere kostet Gold. Abreißen gibt die Hälfte zurück (Türme und Goldmine seit 16.66 ein Viertel).
// - Seit 16.59 (Teil 13, zuhause-ausbau.js): Das Haus ist die Mainbase mit Stufen (mb, seit 16.64 zwanzig), Größe je Stufe; dazu Goldmine
//   (gm), Wasserblöcke und Bauzeiten (jobs). Aussehen: zuhause-werk.js.
// - Umzug (zgUmzug): Zuhause bis 16.56 fangen auf dem leeren Land neu an. Bezahltes kommt voll als Gold zurück, Trophäen,
//   Samen, Garten- und Wohnstufe und die Wellen bleiben; der alte Stand liegt in Z.alt.
// - Welt: zhDekoAnwenden rechnet das ganze Grundstück aus dem Stand (zgZiel), vergleicht es mit der Welt und ändert nur, was
//   anders ist. In 3D baut zg3Arbeit die betroffenen Blöcke in kleinen Zeitscheiben neu und tauscht sie erst dann, in 2D
//   werden Bodenbild und Bodenblöcke geflickt (zg2Flicken).

// === Baukasten: alle Stücke ===============================================================================================
// kat: Abteilung im Bauladen · w, h: Grundfläche in Kacheln · frei: so viele umsonst · preis: jedes weitere · max: höchstens
// art: prop (Bauteil, PROP3) · furn (Möbel im Haus, FURN3) · baum (OBJ) · busch (DECO) · herd, puppe, tro, tor (eigene)
// g: Gemütlichkeit, je Gruppe grp zählt das beste Stück einmal · ws/gs: nötige Wohn-/Gartenstufe · flach: man läuft darüber
// wand: steht an der Rückwand des Hauses · dreh: lässt sich drehen
// Unterholz rings um das Land, so viele Kacheln breit (seit 16.58): Mauern stehen bis ans letzte Feld; dahinter kommt man noch durch
// die Büsche (durch ein Tor am Rand nach draußen, und die Plünderer aus den Bäumen bis an die Mauer), dann beginnt der dichte Wald
const ZG_SAUM = 2;
const ZG = {
  // Abteilungen des Bauladens (seit 16.61): bild ist das Stück auf dem Reiter
  kats: [
    { id: 'res', name: 'Ressourcen', bild: 'goldmine' }, { id: 'wehr', name: 'Verteidigung', bild: 'turm0' }, { id: 'haus', name: 'Mainbase' }, { id: 'boden', name: 'Wege', bild: 'boden:b' },
    { id: 'natur', name: 'Natur', bild: 'kirsche' }, { id: 'deko', name: 'Deko', bild: 'gartenbank' }, { id: 'moebel', name: 'Möbel', bild: 'bett_flicken' }, { id: 'tro', name: 'Trophäen', bild: 'puppe' }, { id: 'land', name: 'Land' }
  ],
  st: {}, liste: [], tro: new Map(),
  maxBau: 240, maxBoden: 2200,
  // halbe Größe des Feldes, das ein Grundstück höchstens braucht (größtes Land, Unterholz und der Waldrand)
  hw: ZH.landMax[0] + ZG_SAUM + MAP_BORDER, hh: ZH.landMax[1] + ZG_SAUM + MAP_BORDER,
  slot: -1, bauNr: 0, landNr: 0
};
function zgStueck(kat, id, name, o) {
  const S = Object.assign({ kat, id, name, w: 1, h: 1, art: 'prop', preis: 0, frei: 0, max: 30, g: 0 }, o);
  ZG.st[id] = S;
  ZG.liste.push(S);
  return S;
}
{
  const M = (id, name, kind, grp, g, preis, o) => zgStueck('moebel', id, name, Object.assign({ art: 'furn', kind, grp, g, preis, dreh: true, max: 8 }, o));
  M('kamin', 'Kamin', 'kamin', 'kamin', 1, 900, { w: 1.5, h: 0.5, frei: 1, wand: true, dreh: false, max: 2 });
  M('bett', 'Schlichtes Bett', 'bett', 'bett', 1, 600, { w: 1, h: 2, frei: 1 });
  M('bett_flicken', 'Bett mit Flickendecke', 'zhbett_flicken', 'bett', 2, 3000, { w: 1, h: 2 });
  M('bett_himmel', 'Himmelbett', 'zhbett_himmel', 'bett', 5, 80000, { w: 1, h: 2, ws: 3 });
  M('tisch', 'Schlichter Tisch', 'tisch', 'tisch', 1, 500, { w: 2, h: 1, frei: 1 });
  M('tisch_gedeckt', 'Gedeckter Tisch', 'zhtisch_gedeckt', 'tisch', 2, 2200, { w: 2, h: 1 });
  M('tisch_fest', 'Festtafel', 'zhtisch_fest', 'tisch', 4, 50000, { w: 2, h: 1, ws: 3 });
  M('teppich', 'Roter Teppich', 'teppich', 'teppich', 1, 400, { w: 2, h: 1.5, frei: 1, flach: true });
  M('teppich_blau', 'Blauer Rundteppich', 'zhteppich_blau', 'teppich', 2, 1500, { w: 2, h: 1.5, flach: true });
  M('teppich_fell', 'Fellteppich', 'zhteppich_fell', 'teppich', 3, 10000, { w: 2, h: 1.5, ws: 2, flach: true });
  M('teppich_pracht', 'Prachtteppich', 'zhteppich_pracht', 'teppich', 5, 200000, { w: 2.5, h: 1.5, ws: 4, flach: true });
  M('regal', 'Bücherregal', 'regal', 'regal', 1, 500, { w: 1.5, h: 0.5, frei: 1, wand: true, dreh: false });
  M('regal_alchemie', 'Alchemieregal', 'zhregal_alchemie', 'regal', 3, 4000, { w: 1.5, h: 0.5, wand: true, dreh: false });
  M('regal_schatz', 'Schatzregal', 'zhregal_schatz', 'regal', 4, 250000, { w: 1.5, h: 0.5, ws: 4, wand: true, dreh: false });
  M('bord', 'Kräuterbord', 'kraeuter', 'wand', 1, 400, { w: 1, h: 0.5, frei: 1, wand: true, dreh: false });
  M('bild', 'Gemälde', 'zhwand_bild', 'wand', 2, 2000, { w: 1, h: 0.5, wand: true, dreh: false });
  M('wandteppich', 'Wandteppich', 'zhwand_teppich', 'wand', 2, 3500, { w: 1, h: 0.5, wand: true, dreh: false });
  M('wappen', 'Wappen', 'zhwand_wappen', 'wand', 3, 13000, { w: 1, h: 0.5, ws: 2, wand: true, dreh: false });
  M('topf', 'Zimmerpflanze', 'zhecke_pflanze', 'pflanze', 2, 600, { w: 0.5, h: 0.5 });
  M('zitrone', 'Zitronenbäumchen', 'zhecke_zitrone', 'pflanze', 3, 9000, { w: 0.5, h: 0.5, ws: 2 });
  M('truhe_klein', 'Kiste', 'kiste', 'truhe', 1, 200, { w: 0.5, h: 0.5, frei: 1 });
  M('truhe', 'Truhe', 'zhtruhe', 'truhe', 2, 2000, { w: 0.5, h: 0.5 });
  M('leuchter', 'Kerzenleuchter', 'zhleuchter', 'licht', 3, 12000, { w: 0.5, h: 0.5, ws: 2 });
  M('hausfass', 'Fass', 'fass', 'vorrat', 1, 200, { w: 0.5, h: 0.5, frei: 1 });
  M('krug', 'Krüge', 'krug', 'geschirr', 1, 200, { w: 0.5, h: 0.5, frei: 1 });
  M('vase', 'Blumenvase', 'zhvase', 'geschirr', 2, 500, { w: 0.5, h: 0.5 });
  M('sessel', 'Lesesessel', 'zhsessel', 'sessel', 3, 45000, { w: 1, h: 1, ws: 3 });

  // seit 16.59 (Teil 13): sammelt von selbst Gold, zwanzig Stufen (zuhause-ausbau.js)
  zgStueck('res', 'goldmine', 'Goldmine', { typ: 'zhmine', w: 3, h: 3, max: 1, frei: 1, dreh: true });
  // seit 16.68 (Teil 22): Eier, Honig, Milch, zehn Stufen (zuhause-hofwerk.js); mb: ab dieser Stufe der Mainbase
  zgStueck('res', 'hof', 'Bauernhof', { typ: 'zhhof', w: 5, h: 4, max: 1, preis: 1000, mb: 2, dreh: true });

  const G = (id, name, o) => zgStueck('res', id, name, o);
  const N = (id, name, o) => zgStueck('natur', id, name, o);
  // seit 16.59: tränkt bis zu fünf Beete daneben (zaTraenkt)
  G('wasserblock', 'Wasserblock', { typ: 'zhwasserblock', frei: 1, preis: 400, max: 8 });
  G('herd', 'Kochstelle', { art: 'herd', w: 2, h: 2, frei: 1, preis: 5000, max: 2, dreh: true });
  // seit 16.68 (Teil 22): macht aus der Ernte Säfte, die eine Stunde wirken (zuhause-saft.js, Modell zuhause-presse.js)
  G('presse', 'Saftpresse', { typ: 'zhpresse', w: 2, h: 2, preis: 2500, max: 1, dreh: true });
  N('baum', 'Laubbaum', { art: 'baum', obj: 'TREE', frei: 6, preis: 150, max: 80 });
  N('tanne', 'Tanne', { art: 'baum', obj: 'PINE', frei: 4, preis: 150, max: 80 });
  N('kirsche', 'Kirschbaum', { art: 'baum', obj: 'BLOSSOM', frei: 2, preis: 300, max: 60 });
  N('busch', 'Busch', { art: 'busch', deco: 'SHRUB', frei: 6, preis: 60, max: 80 });
  N('fels', 'Felsen', { art: 'baum', obj: 'ROCK', frei: 2, preis: 80, max: 40 });
  G('tonne', 'Regentonne', { typ: 'zhdeko', roof: 'tonne', grp: 'tonne', g: 1, preis: 800, dreh: true });
  G('scheuche', 'Vogelscheuche', { typ: 'zhdeko', roof: 'scheuche', grp: 'scheuche', g: 2, preis: 5000, gs: 2, dreh: true });
  G('bienen', 'Bienenstock', { typ: 'zhdeko', roof: 'bienen', grp: 'bienen', g: 3, preis: 15000, gs: 4, dreh: true });
  G('krautkasten', 'Kräuterkasten', { typ: 'herbs', grp: 'krautkasten', g: 1, preis: 350, dreh: true });
  G('heu', 'Heuballen', { typ: 'hay', preis: 120, dreh: true });

  const D = (id, name, o) => zgStueck('deko', id, name, o);
  D('laterne', 'Laterne', { typ: 'lantern', frei: 3, preis: 300, grp: 'laterne', g: 1, licht: true });
  D('gartenlaterne', 'Gartenlaterne', { typ: 'zhdeko', roof: 'laterne', grp: 'gartenlaterne', g: 2, preis: 2000, dreh: true });
  D('schale', 'Feuerschale', { typ: 'brazier', grp: 'schale', g: 2, preis: 2800, licht: true });
  D('bank', 'Holzbank', { typ: 'bench', roof: 'holz', w: 2, frei: 1, preis: 600, grp: 'bank', g: 1, dreh: true });
  D('gartenbank', 'Gartenbank', { typ: 'zhdeko', roof: 'bank', grp: 'gartenbank', g: 2, preis: 3200, dreh: true });
  D('brunnen', 'Brunnen', { typ: 'well', w: 2, frei: 1, preis: 2000, grp: 'brunnen', g: 1, dreh: true });
  D('zierbrunnen', 'Zierbrunnen', { typ: 'zhdeko', roof: 'brunnen', w: 2, h: 2, grp: 'zierbrunnen', g: 5, preis: 300000, ws: 4, max: 4 });
  D('kasten', 'Blumenkasten', { typ: 'planter', roof: 'blumen', frei: 2, preis: 200, grp: 'kuebel', g: 1, dreh: true });
  D('farn', 'Farn im Baumstumpf', { typ: 'planter', roof: 'farn', preis: 400, grp: 'kuebel', g: 1, dreh: true });
  D('taennchen', 'Tännchen im Bottich', { typ: 'planter', roof: 'tanne', preis: 900, grp: 'kuebel', g: 2 });
  D('pilze', 'Leuchtpilze', { typ: 'planter', roof: 'pilz', preis: 8000, grp: 'kuebel', g: 2, ws: 2, dreh: true });
  D('palme', 'Palme im Topf', { typ: 'planter', roof: 'palme', preis: 40000, grp: 'kuebel', g: 3, ws: 3, dreh: true });
  D('rosen', 'Rosenbogen', { typ: 'zhdeko', roof: 'rosen', grp: 'rosen', g: 3, preis: 12000, ws: 2, dreh: true });
  D('vogel', 'Vogeltränke', { typ: 'zhdeko', roof: 'vogel', grp: 'vogel', g: 2, preis: 2500, dreh: true });
  D('uhr', 'Sonnenuhr', { typ: 'zhdeko', roof: 'uhr', grp: 'uhr', g: 3, preis: 15000, ws: 2, dreh: true });
  D('holz', 'Holzstoß', { typ: 'woodpile', frei: 1, preis: 250, dreh: true });
  D('waesche', 'Wäscheleine', { typ: 'waesche', roof: '#9a2f2a', w: 2, frei: 1, preis: 400, grp: 'waesche', g: 1, dreh: true });
  D('fass', 'Fass', { typ: 'barrel', frei: 1, preis: 120, dreh: true });
  D('kiste', 'Kiste', { typ: 'crate', frei: 1, preis: 120, dreh: true });
  D('saecke', 'Säcke', { typ: 'sacks', preis: 150, dreh: true });
  D('toepfe', 'Tontöpfe', { typ: 'pots', preis: 180, dreh: true });
  D('karren', 'Handkarren', { typ: 'karren', w: 2, preis: 900, grp: 'karren', g: 1, dreh: true });
  D('stand', 'Marktstand', { typ: 'stall', roof: '#b8452e', w: 2, preis: 4500, grp: 'stand', g: 2, dreh: true, max: 6 });
  D('ziel', 'Zielscheibe', { typ: 'targets', preis: 700, dreh: true });
  D('amboss', 'Amboss', { typ: 'anvil', preis: 1500, dreh: true });
  D('statue', 'Große Statue', { typ: 'statue', w: 2, h: 2, preis: 120000, ws: 3, grp: 'statue', g: 4, max: 4, dreh: true });
  D('springbrunnen', 'Großer Springbrunnen', { typ: 'zierbrunnen', w: 3, h: 3, preis: 500000, ws: 5, grp: 'springbrunnen', g: 6, max: 2 });

  zgStueck('tro', 'puppe', 'Rüstungsständer', { art: 'puppe', frei: 1, preis: 6500, max: 1, dreh: true });
  // der Ausgang: steht immer da, lässt sich versetzen, aber nicht abreißen
  zgStueck('', 'tor', 'Ausgang', { art: 'tor', w: 2, h: 2, frei: 1, max: 1, flach: true, fest: true });
}
// Trophäen: ein Sockel je Endboss, Kennung „tro:Monsterart“; ohne Sieg bleibt er leer
function zgSt(id) {
  if (typeof id !== 'string') return null;
  if (ZG.st[id]) return ZG.st[id];
  if (id.slice(0, 4) !== 'tro:') return null;
  let S = ZG.tro.get(id);
  if (S) return S;
  const m = id.slice(4);
  if (typeof MONSTER_TYPES === 'undefined' || !MONSTER_TYPES[m] || !MONSTER_TYPES[m].raidBoss) return null;
  S = { kat: 'tro', id, name: MONSTER_TYPES[m].name, boss: m, art: 'tro', w: 1, h: 1, preis: 0, frei: 1, max: 1, g: 0, dreh: true };
  ZG.tro.set(id, S);
  return S;
}
// Boden: Kennbuchstabe im Spielstand, Bodenart, umsonst, Preis je Kachel
ZG.boden = {
  a: { t: 'a', id: 'weg', name: 'Erdweg', ground: 'PATH', frei: 120, preis: 10 },
  b: { t: 'b', id: 'pflaster', name: 'Kopfsteinpflaster', ground: 'PLAZA', frei: 40, preis: 30 },
  c: { t: 'c', id: 'platten', name: 'Steinplatten', ground: 'FLAGSTONE', frei: 20, preis: 40 },
  d: { t: 'd', id: 'sand', name: 'Sand', ground: 'SAND', frei: 30, preis: 15 },
  e: { t: 'e', id: 'blumen', name: 'Blumenwiese', ground: 'MEADOW', frei: 40, preis: 20 },
  f: { t: 'f', id: 'wasser', name: 'Wasser', ground: 'WATER', frei: 40, preis: 80 },
  g: { t: 'g', id: 'steg', name: 'Holzsteg', ground: 'WATER', frei: 0, preis: 120 }
};
ZG.bodenBy = {};
for (const t in ZG.boden) ZG.bodenBy[ZG.boden[t].id] = ZG.boden[t];
// Haus: Dachformen (Kennungen wie im Dorf, welt.js), Farben für Dach und Wände, kleinstes und größtes Haus. Woraus es gebaut ist,
// folgt seit 16.60 aus der Stufe (zuhause-baustoff.js), die Größe kommt seit 16.59 von der
// Stufe der Mainbase (ZA.base); frei und preis (je Kachel über 48) galten bis 16.58 und zählen nur noch für alte Stände
ZG.haus = {
  dach: [['giebel', 'Giebel'], ['sattel', 'Satteldach'], ['walm', 'Walmdach'], ['pagode', 'Pagode'], ['flach', 'Flachdach']],
  farbe: ZF_DACH, wandF: ZF_WAND,
  min: [4, 4], max: [14, 10], start: [4, 4], frei: 48, preis: 400
};
ZG.hausS = { id: 'haus', kat: 'haus', name: 'Mainbase', art: 'haus', fest: false };

// === Rechnen ==============================================================================================================
// Grundfläche nach Drehung (viertel Umdrehungen)
const zgMass = (S, rot) => ((rot | 0) & 1 ? [S.h, S.w] : [S.w, S.h]);
const zgKey = (e) => 'p|' + e[0] + '|' + e[1] + '|' + e[2];
// Was gerade am Finger hängt und an seinem alten Platz so lange fehlt (w.zhVersteckt, zuhause-baukasten.js: Schlüssel mit '§')
const ZG_KEINE = new Set();
const zgWegSet = () => {
  const t = (typeof game !== 'undefined' && game.world && game.world.zhVersteckt) || '';
  return t ? new Set(t.split('§')) : ZG_KEINE;
};
const zgHausWert = (hs) => (hs ? Math.max(0, hs[2] * hs[3] - ZG.haus.frei) * ZG.haus.preis : 0);
const zgZahl = (Z, id) => (Z.bau || []).reduce((n, e) => n + (e[0] === id ? 1 : 0), 0);
const zgPreis = (S, n) => (n < (S.frei || 0) ? 0 : S.preis);
// Beete: sechs gleich, danach mit der Gartenstufe und für Gold (ZH.beete.neu)
const zgBeetZahl = (plus) => {
  let n = 0;
  for (let i = 0; i < ZH.beete.n; i++) if ((plus >>> i) & 1) n++;
  return n;
};
const zgBeetNaechstes = (n) => ZH.beete.neu[n] || null;
// Boden im Spielstand: Läufe zu je sieben Zeichen – Art, x und y (ab der Mitte, um 648 verschoben) und Länge, je zwei
// Ziffern zur Basis 36. Als Karte „x,y“ → Art
const zg36 = (n) => (n < 36 ? '0' : '') + n.toString(36);
function zgBdLesen(bd) {
  const M = new Map();
  if (typeof bd !== 'string') return M;
  for (let k = 0; k + 7 <= bd.length; k += 7) {
    const t = bd[k];
    if (!ZG.boden[t]) continue;
    const x = parseInt(bd.slice(k + 1, k + 3), 36) - 648;
    const y = parseInt(bd.slice(k + 3, k + 5), 36) - 648;
    const n = parseInt(bd.slice(k + 5, k + 7), 36);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(n)) continue;
    for (let j = 0; j < n && M.size < ZG.maxBoden; j++) if (Math.abs(x + j) <= ZH.landMax[0] && Math.abs(y) <= ZH.landMax[1]) M.set(x + j + ',' + y, t);
  }
  return M;
}
function zgBdSchreiben(M) {
  const L = [...M].map(([k, t]) => {
    const [x, y] = k.split(',').map(Number);
    return [x, y, t];
  }).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  let out = '';
  for (let k = 0; k < L.length;) {
    const [x, y, t] = L[k];
    let n = 1;
    while (k + n < L.length && L[k + n][1] === y && L[k + n][0] === x + n && L[k + n][2] === t) n++;
    out += t + zg36(x + 648) + zg36(y + 648) + zg36(n);
    k += n;
  }
  return out;
}
function zgBdZahl(bd) {
  const n = {};
  for (const t in ZG.boden) n[t] = 0;
  for (const t of zgBdLesen(bd).values()) n[t]++;
  return n;
}
const zgImLand = (land, x, y) => x >= -land[0] && x < land[2] && y >= -land[1] && y < land[3];
// Gebautes insgesamt in Gold (ohne die Freimengen): so viel kostet, was dazukommt; Abreißen gibt die Hälfte davon zurück
function zgWert(Z) {
  let g = zaBauWert(Z);
  const n = {};
  for (const e of Z.bau || []) n[e[0]] = (n[e[0]] || 0) + 1;
  for (const id in n) {
    const S = zgSt(id);
    if (S) g += Math.max(0, n[id] - (S.frei || 0)) * S.preis;
  }
  const b = zgBdZahl(Z.bd);
  for (const t in b) g += Math.max(0, b[t] - ZG.boden[t].frei) * ZG.boden[t].preis;
  for (let i = zgBeetZahl(Z.plus) - 1; i >= 0; i--) g += ZH.beete.neu[i].preis;
  return g;
}
// Land kaufen: je Kauf vier Kacheln an einer Seite; der Preis steigt mit jedem Kauf
ZG.landPreis = [2000, 4000, 7000, 11000, 17000, 25000, 35000, 48000, 64000, 84000, 108000, 138000, 175000, 220000, 270000, 330000];
ZG.seiten = [['Westen', 0], ['Norden', 1], ['Osten', 2], ['Süden', 3]];
const zgLandKaeufe = (land) => land.reduce((n, v, i) => n + Math.max(0, Math.round((v - ZH.land0[i]) / ZH.landSchritt)), 0);
const zgLandPreis = (land) => ZG.landPreis[Math.min(ZG.landPreis.length - 1, zgLandKaeufe(land))];
const zgLandGeht = (land, i) => land[i] + ZH.landSchritt <= ZH.landMax[i];
const zgFlaeche = (land) => (land[0] + land[2]) * (land[1] + land[3]);

// === Spielstand prüfen =====================================================================================================
const ZG_GEPRUEFT = new WeakSet();
function zgLandPruefen(l) {
  if (!Array.isArray(l) || l.length !== 4) return ZH.land0.slice();
  return l.map((v, i) => {
    if (!Number.isInteger(v)) return ZH.land0[i];
    const n = Math.round((v - ZH.land0[i]) / ZH.landSchritt);
    return Math.min(ZH.landMax[i], ZH.land0[i] + Math.max(0, n) * ZH.landSchritt);
  });
}
function zgHausPruefen(h, land) {
  if (!Array.isArray(h) || h.length < 4) return null;
  const [x, y, w, d] = h;
  if (![x, y, w, d].every(Number.isInteger)) return null;
  const H = ZG.haus;
  if (w < H.min[0] || d < H.min[1] || w > H.max[0] || d > H.max[1]) return null;
  if (!zgImLand(land, x, y) || !zgImLand(land, x + w - 1, y + d)) return null;
  const in3 = (L, v) => (Number.isInteger(v) && L[v] ? v : 0);
  // bis 16.59 acht Einträge: Stelle 4 war die Wandart (heute der Baustoff, 0 = immer der neueste), eine Wandfarbe gab es nicht
  const alt = h.length < 9;
  return [x, y, w, d, alt ? 0 : in3(ZF_STOFF, h[4]), in3(H.dach, h[5]), in3(H.farbe, h[6]), Number.isInteger(h[7]) && h[7] >= 0 && h[7] <= 2 ? h[7] : 1, alt ? 0 : in3(H.wandF, h[8])];
}
// Inneres des Hauses in Kacheln ab der Mitte: [x0, y0, x1, y1]
const zgHausInnen = (hs) => [hs[0] + 1, hs[1] + 1, hs[0] + hs[2] - 1, hs[1] + hs[3] - 1];
const zgHausTuer = (hs) => (hs[7] === 0 ? 1 : hs[7] === 2 ? hs[2] - 3 : Math.floor((hs[2] - 2) / 2));
function zgBauPruefen(L, land, hs) {
  const out = [];
  if (Array.isArray(L)) {
    const n = {};
    const da = new Set();
    for (const e of L) {
      if (out.length >= ZG.maxBau) break;
      if (!Array.isArray(e)) continue;
      const S = zgSt(e[0]);
      if (!S) continue;
      const innen = S.art === 'furn';
      const x = e[1];
      const y = e[2];
      if (!(innen ? Number.isInteger(x * 2) && Number.isInteger(y * 2) : Number.isInteger(x) && Number.isInteger(y))) continue;
      const rot = S.dreh && Number.isInteger(e[3]) ? e[3] & 3 : 0;
      const [w, h] = zgMass(S, rot);
      if (innen) {
        if (!hs) continue;
        const [x0, y0, x1, y1] = zgHausInnen(hs);
        if (x < x0 || y < y0 || x + w > x1 || y + h > y1) continue;
      } else if (!zgImLand(land, x, y) || !zgImLand(land, x + w - 1, y + h - 1)) continue;
      const k = e[0] + '|' + x + '|' + y;
      if (da.has(k) || (n[e[0]] || 0) >= S.max) continue;
      da.add(k);
      n[e[0]] = (n[e[0]] || 0) + 1;
      out.push(rot ? [e[0], x, y, rot] : [e[0], x, y]);
    }
  }
  if (!out.some((e) => e[0] === 'tor')) out.unshift(['tor', -1, land[3] - 3]);
  return out;
}
function zhLagePruefen(L) {
  const out = {};
  if (!L || typeof L !== 'object' || Array.isArray(L)) return out;
  for (const k of Object.keys(L)) {
    const v = L[k];
    if (!/^b([0-9]|1[0-9])$/.test(k) || !Array.isArray(v) || v.length !== 2 || !Number.isInteger(v[0]) || !Number.isInteger(v[1])) continue;
    if (Math.abs(v[0]) > ZH.landMax[0] || Math.abs(v[1]) > ZH.landMax[1]) continue;
    out[k] = [v[0], v[1]];
  }
  return out;
}
// Aus dem Spielstand (Z) oder einer Nachricht (d): Land, Boden, Haus, Stücke, Beete
function zgPaketPruefen(d) {
  d = zaUmrechnen(d);
  const land = zgLandPruefen(d && d.land);
  const bd = d && typeof d.bd === 'string' && d.bd.length <= 40000 ? zgBdSchreiben(new Map([...zgBdLesen(d.bd)].filter(([k]) => {
    const [x, y] = k.split(',').map(Number);
    return zgImLand(land, x, y);
  }))) : '';
  const hs = zgHausPruefen(d && d.hs, land);
  const bau = zgBauPruefen(d && d.bau, land, hs);
  const lage = zhLagePruefen(d && d.lage);
  const alle = (1 << ZH.beete.n) - 1;
  let plus = d && Number.isInteger(d.plus) && d.plus >= 0 ? d.plus & alle : 0;
  // längs gestellte Beete (seit 16.66)
  let bl = d && Number.isInteger(d.bl) && d.bl >= 0 ? d.bl & alle : 0;
  for (let i = 0; i < ZH.beete.n; i++) {
    const o = zhBeetKasten({ lage, bl }, i);
    if (!o || !zgImLand(land, o[0], o[1]) || !zgImLand(land, o[0] + o[2] - 1, o[1] + o[3] - 1)) {
      plus &= ~(1 << i);
      delete lage['b' + i];
    } else if (!((plus >>> i) & 1)) delete lage['b' + i];
  }
  bl &= plus;
  return Object.assign({ land, bd, hs, bau, lage, plus, bl }, zaPruefen(d, land, hs, bau));
}
// was ein Gast von Land und Bauten wissen muss (zhBesuchStand)
const zgPaket = (Z) => Object.assign({ land: Z.land, bd: Z.bd, hs: Z.hs, bau: Z.bau, lage: Z.lage, plus: Z.plus, bl: Z.bl }, zaPaket(Z));
// aus zhState: einmal je Spielstand prüfen (alles Weitere ändern nur noch die Funktionen des Baukastens)
function zhDekoPruefen(Z) {
  if (Z.v !== 2) zgUmzug(Z);
  if (!ZG_GEPRUEFT.has(Z)) {
    ZG_GEPRUEFT.add(Z);
    Object.assign(Z, zgPaketPruefen(Z));
    if (Array.isArray(Z.beet)) for (let i = 0; i < Z.beet.length; i++) if (!zhBeetDa(i, Z.plus)) Z.beet[i] = null;
  }
  // Stufe der Mainbase doppelt, als Kennzeichen der neuen Zählung (zaUmrechnen)
  Z.mb20 = zaMb(Z);
  Z.wsMax = Number.isInteger(Z.wsMax) && Z.wsMax >= 1 ? Math.min(Z.wsMax, ZH.wohn.length) : 1;
  // Garten-Erfahrung: bestehende Spielstände beginnen mit dem, was sie schon geerntet haben
  if (!Number.isFinite(Z.gxp) || Z.gxp < 0) Z.gxp = (Number.isInteger(Z.ernten) ? Z.ernten : 0) * 6;
  Z.gxp = Math.min(Math.round(Z.gxp), 1e9);
  Z.ruhe = Number.isFinite(Z.ruhe) && Z.ruhe > 0 ? Math.min(Math.round(Z.ruhe), ZH.ruhe.dauer) : 0;
  Z.ruheS = Number.isInteger(Z.ruheS) && Z.ruheS >= 1 ? Math.min(Z.ruheS, ZH.wohn.length) : 1;
}

// === Umzug: Zuhause bis 16.56 =============================================================================================
// Preise der alten Einrichtung („Platz:Stück“, gleich auf jedem Platz)
const ZG_ALT = {
  blau: 1200, fell: 8000, pracht: 150000, flicken: 2500, himmel: 60000, gedeckt: 1800, fest: 40000, alchemie: 3000, schatz: 200000, bild: 1500,
  wandteppich: 2800, wappen: 10000, pflanze: 600, zitrone: 7000, truhe: 1600, leuchter: 9000, vase: 500, sessel: 35000,
  farn: 400, tanne: 900, pilz: 6000, palme: 30000,
  tonne: 800, laterne: 1500, vogel: 2000, bank: 2500, scheuche: 4000, rosen: 9000, uhr: 12000, bienen: 12000, brunnen: 250000
};
const ZG_ALT_MAUER = [0, 6000, 25000, 60000, 120000, 180000, 320000, 500000]; // Ausbau der Mauern bis 16.58
// … Beete, Mauerstücke, Türme je Art und Stufe und ihre Fähigkeiten. Seit 16.66 kostet das alles mehr: zurück gibt es, was es damals gekostet hat
const ZG_ALT_BEET = [2500, 5000, 8000, 12000, 20000, 30000, 50000, 65000, 80000, 100000, 125000, 150000];
const ZG_ALT_STUECK = [40, 90, 160, 240, 330, 420, 520, 650];
const ZG_ALT_TURM = [[1500, 4000, 10000, 24000, 50000], [3000, 7000, 16000, 34000, 70000], [4000, 9000, 20000, 42000, 85000], [2000, 8000, 25000]];
const ZG_ALT_FK = { stufe: [800, 2000, 5000, 12000, 26000], eigen: [6000, 18000, 55000], art: [1, 1.25, 1.5, 0.75] };
function zgAltTurm(c) {
  const a = zuTAi(c);
  let g = (ZG_ALT_TURM[a] || []).slice(0, zuTSt(c)).reduce((s, v) => s + v, 0);
  for (const i of ztFkListe(c)) for (let n = 0; n < ztZiffer(c, i); n++) g += ((i === 3 ? ZG_ALT_FK.eigen : ZG_ALT_FK.stufe)[n] || 0) * (ZG_ALT_FK.art[a] || 1);
  return g;
}
// Was im alten Zuhause bezahlt war (Einrichtung, Beete, Mauern samt Ausbau, Türme samt Fähigkeiten)
function zgAltWert(Z) {
  let g = 0;
  if (Array.isArray(Z.hab)) for (const k of new Set(Z.hab)) g += ZG_ALT[String(k).split(':')[1]] || 0;
  const plus = Number.isInteger(Z.plus) ? Z.plus : 0;
  ZG_ALT_BEET.slice(0, Math.max(0, plus)).forEach((v) => { g += v; });
  try {
    const st = Number.isInteger(Z.ms) ? Math.max(1, Math.min(ZU.stufen.length, Z.ms)) : 1;
    if (Array.isArray(Z.mauer)) for (const e of Z.mauer) if (Array.isArray(e)) g += e[2] ? 400 : ZG_ALT_STUECK[st - 1];
    for (let i = 1; i < st; i++) g += ZG_ALT_MAUER[i - 1] || 0;
    if (Array.isArray(Z.turm)) for (const e of Z.turm) if (Array.isArray(e) && Number.isInteger(e[2])) g += zgAltTurm(zuCodePruefen(e[2]));
  } catch (err) { /* ohne Mauern und Türme */ }
  return Math.max(0, Math.round(g));
}
function zgUmzug(Z) {
  const bewohnt = Number.isInteger(Z.n) && Z.n > 0;
  const gold = zgAltWert(Z);
  // gesäte Beete: der Samen kommt zurück
  const samen = {};
  if (Array.isArray(Z.beet)) for (const b of Z.beet) if (b && ZH.saatBy[b.c]) samen[b.c] = (samen[b.c] || 0) + 1;
  if (bewohnt || gold) {
    const alt = { gold };
    for (const k of ['dk', 'hab', 'lage', 'plus', 'mauer', 'ms', 'turm', 'hausHp', 'beet']) if (Z[k] != null) alt[k] = Z[k];
    Z.alt = alt;
  }
  for (const k of ['dk', 'hab', 'hausHp', 'mauer', 'turm', 'ms', 'ueb', 'uebMeld', 'uebWarte']) delete Z[k];
  Z.v = 2;
  Z.land = ZH.land0.slice();
  Z.bd = '';
  Z.hs = null;
  Z.bau = [];
  Z.lage = {};
  Z.plus = 0;
  Z.bl = 0;
  Z.beet = [];
  // Gold und Samen gibt es, sobald die Figur im Spiel ist (zgUmzugAbschluss) – der Betrag steht bis dahin im Spielstand
  if (gold || bewohnt) Z.umzug = { gold, samen };
}
// Rückzahlung und Nachricht (aus zhTick, sobald die Figur spielt)
function zgUmzugAbschluss(p) {
  const Z = p && p.zuhause;
  const U = Z && Z.umzug;
  if (!U || !game.running || p.dead) return;
  const gold = Number.isFinite(U.gold) ? Math.max(0, Math.round(U.gold)) : 0;
  delete Z.umzug;
  p.gold = (p.gold || 0) + gold;
  if (U.samen && typeof U.samen === 'object') {
    if (!Z.samen || typeof Z.samen !== 'object') Z.samen = {};
    for (const k of Object.keys(U.samen)) if (ZH.saatBy[k] && Number.isInteger(U.samen[k])) Z.samen[k] = (Number.isInteger(Z.samen[k]) ? Z.samen[k] : 0) + Math.min(40, U.samen[k]);
  }
  zhMsg('Dein Zuhause · Neues, größeres Land im Wald – ab jetzt baust du alles selbst, von Null an.' + (gold ? ` Für dein altes Zuhause bekommst du ${zhGold(gold)} Gold zurück.` : ''), 'level');
  if (typeof saveGame === 'function') saveGame();
}

// Noch gar nichts gebaut? (dann beginnt der Baukasten mit einer kurzen Anleitung, zuhause-baukasten.js)
const zgLeer = (Z) => !Z.hs && !Z.bd && !Z.plus && !(Z.bau || []).some((e) => e[0] !== 'tor') && !(Z.mauer || []).length && !(Z.turm || []).length;
function zgErsterTag() {
  ZG.neu = true;
}
// Reiter „Zuhause“: Größe des Landes
function zgLandHtml(p) {
  const Z = zhState(p);
  const [w, h] = [Z.land[0] + Z.land[2], Z.land[1] + Z.land[3]];
  const mehr = ZG.seiten.some(([, i]) => zgLandGeht(Z.land, i));
  return `<p class="zh-zeile"><span>Dein Land</span> <b>${w} × ${h} Felder</b>` +
    (mehr ? ` <span>· mehr Land: Bauen → Land, der nächste Streifen kostet</span> <b>${zhGold(zgLandPreis(Z.land))} Gold</b>` : ' <span>· größer geht es nicht</span>') + '</p>' +
    `<p class="zh-zeile"><span>Mainbase</span> <b>${Z.hs ? `Stufe ${zaMb(Z)} · ${zaBase(zaMb(Z)).name}` : 'steht noch nicht'}</b></p>` +
    (Z.gm ? `<p class="zh-zeile"><span>Goldmine</span> <b>Stufe ${Z.gm[0]} · ${zhGold(ZA.mine.std[Z.gm[0] - 1])} Gold in der Stunde</b></p>` : '') +
    (Z.hof ? `<p class="zh-zeile"><span>Bauernhof</span> <b>Stufe ${Z.hof[0]} · ${zaHofText(HOF.std[Z.hof[0] - 1])} in der Stunde</b></p>` : '');
}

// === Laden und Besuch =====================================================================================================
// Beim Laden steht im Streifen noch überall Wald: erst das eigene Land aufbauen, dann die Figur dorthin stellen, wo sie
// war (makePlayer hält die Stelle sonst für versperrt). Stände von vor 16.57 kommen vor dem Tor an, auf fremdem Land geht
// es zurück an den Rückweg.
if (typeof makePlayer === 'function') {
  const _zgMakePlayer = makePlayer;
  // eslint-disable-next-line no-global-assign
  makePlayer = function (save) {
    const alt = save && save.zuhause && save.zuhause.v !== 2;
    const p = _zgMakePlayer.apply(this, arguments);
    try {
      if (save && Number.isFinite(save.x) && Number.isFinite(save.y) && save.worldVersion === WORLD_VERSION && zhImFeld(save.x, save.y)) zgAnkunft(p, save, alt);
    } catch (err) {
      console.warn('Zuhause:', err);
    }
    return p;
  };
}
function zgAnkunft(p, save, alt) {
  const s = zhSlotOf(p.name);
  // Stände bis 16.56 lagen anders im Streifen: wer dort zu Hause war, ist es auch jetzt; Gäste gehen zurück
  const eigen = alt ? zgAltSlot(save.x, save.y) === s : zhSlotAt(save.x, save.y) === s;
  if (!eigen || p.level < ZH.minLevel) return;
  zhDekoAnwenden(s, zhQuelle(p, null));
  let at = alt || !zhImSaum(s, save.x / TILE, save.y / TILE) ? zhSpot(s, 'entry') : { x: save.x, y: save.y };
  if (!canStand(at.x, at.y, p.r * 0.7, false)) at = zgFreieStelle(at.x, at.y) || zhSpot(s, 'entry');
  p.x = at.x;
  p.y = at.y;
  // noch nichts gebaut: gleich mit dem Baukasten anfangen (zuhause-baukasten.js)
  if (zgLeer(p.zuhause)) ZG.neu = true;
}
// Grundstück an einer Stelle nach der Aufteilung bis 16.56 (Pixel), sonst -1
ZG.altFeld = { x0: WORLD_W + 14, y0: DUNGEON_H + 990, pitchX: 60, pitchY: 54, cols: 8 };
function zgAltSlot(px, py) {
  const A = ZG.altFeld;
  const tx = Math.floor(px / TILE) - A.x0;
  const ty = Math.floor(py / TILE) - A.y0;
  if (tx < 0 || ty < 0) return -1;
  const c = Math.floor(tx / A.pitchX);
  const r = Math.floor(ty / A.pitchY);
  return c < A.cols && r * A.cols + c < ZH.slots ? r * A.cols + c : -1;
}
// Zu Besuch, bevor der Stand des Gastgebers da ist: leeres Land mit seinem Tor
function zgLeeresLand(s, name) {
  zhDekoAnwenden(s, Object.assign({ wer: name, gs: 1 }, zgPaketPruefen(null)));
}
// Ladebild beim Besuch: bis der Stand da ist, höchstens vier Sekunden (drei-kern.js, v3UpdateChunks)
function zgWarten() {
  const B = zh.besuch;
  return !!(B && B.neu && !B.dat && Date.now() - B.neu < 4000);
}
// Der Stand ist da: aufbauen und vor dem Tor des Gastgebers ankommen (nach einem Neuladen: dort bleiben, wo man steht)
function zgBesuchAnkunft(B) {
  const p = game.player;
  if (!p || zhSlotAt(p.x, p.y) !== B.s) return;
  zhDekoAnwenden(B.s, zhQuelle(p, B));
  if (!B.neu) return;
  B.neu = 0;
  const at = zhSpot(B.s, 'entry');
  p.x = at.x;
  p.y = at.y;
}

// === Welt: Wald, Wiese und alles Gebaute ==================================================================================
// Mischwald (fester Zufall je Kachel): Bäume dicht an dicht, dazwischen Unterholz; dort kommt man nirgends durch
function zgMix(x, y) {
  let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) | 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}
function zgWaldKachel(x, y) {
  const h = zgMix(x, y);
  const nadel = Math.sin(x * 0.19 + Math.sin(y * 0.11) * 1.7) + Math.cos(y * 0.23 + x * 0.05) > 0.55;
  const k = h % 100;
  if (k < 54) return [k < 3 ? OBJ.BLOSSOM : nadel ? (k < 12 ? OBJ.TREE : OBJ.PINE) : k < 14 ? OBJ.PINE : OBJ.TREE, DECO.NONE];
  return [OBJ.PILLAR, (h >>> 8) % 100 < 42 ? DECO.SHRUB : (h >>> 8) % 100 < 60 ? DECO.TUFT : DECO.NONE];
}
// Unterholz am Rand des Landes (r: Reihe, 1 direkt daneben): so dicht wie der Wald dahinter, aber man kommt hindurch. In der äußeren
// Reihe stehen schon einzelne Bäume – nicht im Süden, dort ständen sie vor der Mauer im Bild
function zgSaumKachel(x, y, r, sued) {
  const h = zgMix(x, y);
  if (r > 1 && !sued && h % 100 < 32) return zgWaldKachel(x, y);
  const k = (h >>> 8) % 100;
  return [OBJ.NONE, k < 48 ? DECO.SHRUB : k < 80 ? DECO.TUFT : k < 86 ? DECO.MUSHROOM : k < 90 ? DECO.LOG : k < 93 ? DECO.STUMP : k < 96 ? DECO.FLOWER_WHITE : DECO.NONE];
}
function zgWieseKachel(x, y) {
  const h = tileHash(x, y);
  return [h % 5 === 0 ? GROUND.MEADOW : GROUND.GRASS, h % 13 === 0 ? DECO.TUFT : h % 29 === 0 ? [DECO.FLOWER_WHITE, DECO.FLOWER_YELLOW, DECO.FLOWER_RED][h % 3] : DECO.NONE];
}
// beim Erzeugen der Welt: der ganze Streifen ist Wald
function zhBuild(w) {
  for (let y = ZH.feld[1]; y < ZH.feld[3]; y++) {
    for (let x = ZH.feld[0]; x < ZH.feld[2]; x++) {
      const i = y * MAP_W + x;
      const [o, d] = zgWaldKachel(x, y);
      w.zoneIdx[i] = ZH_ZI;
      w.ground[i] = GROUND.FOREST;
      w.obj[i] = o;
      w.deco[i] = d;
    }
  }
  w.zg = [];
  w.zhSig = [];
  w.zhLage = [];
  w.zhLang = [];
  w.zhFurn = [];
}
// Land des Grundstücks s, wie es gerade in der Welt liegt
const zgLandVon = (s) => (game.world && game.world.zg && game.world.zg[s] ? game.world.zg[s].land : ZH.land0);
function zhInPlot(s, tx, ty) {
  const R = zhRect(s);
  return zgImLand(zgLandVon(s), Math.floor(tx) - R.cx, Math.floor(ty) - R.cy);
}
// Land und Unterholz: überall, wo man zu Hause gehen kann
function zhImSaum(s, tx, ty) {
  const R = zhRect(s);
  return zgImLand(zgLandVon(s).map((v) => v + ZG_SAUM), Math.floor(tx) - R.cx, Math.floor(ty) - R.cy);
}
// Haus-Eintrag für w.houses; stufe: der Mainbase (Schmuck in zuhause-werk.js, einen Schornstein gibt es ab der zweiten)
function zgHausBau(s, hs, stufe) {
  const R = zhRect(s);
  const st = stufe || 1;
  return {
    x: R.cx + hs[0], y: R.cy + hs[1], w: hs[2], h: hs[3], roof: zfDachF(hs, st),
    look: Object.assign({ roof: ZG.haus.dach[hs[5]][0], chimney: st > 11 ? 0.42 : st > 1 ? 0.3 : null, stufe: st, tall: zaBase(st).hoch || 1 }, zfLook(hs, st)), enter: { door: zgHausTuer(hs), room: 'heim' }, zuhause: s
  };
}
// Mitte eines Stücks in Kacheln ab der Mitte des Grundstücks
function zgMitte(e) {
  const [w, h] = zgMass(zgSt(e[0]), e[3]);
  return [e[1] + w / 2, e[2] + h / 2];
}
// Drehung in 3D (Vorderseite nach Süden, je Vierteldrehung nach Osten, Norden, Westen)
const zgWinkel = (rot) => ((rot | 0) & 3) * (Math.PI / 2);
// Anker eines Stücks in Pixeln, wie ihn zgZiel setzt (Mitte, eine Viertelkachel nach Süden), und der Puppe
function zgAnker(s, e) {
  const R = zhRect(s);
  const [mx, my] = zgMitte(e);
  return { x: (R.cx + mx) * TILE, y: (R.cy + my + 0.25) * TILE, rot: zgWinkel(e[3]) };
}
function zgPuppeAt(s, e) {
  const k = zgAnker(s, e);
  return { x: k.x, y: k.y - 0.15 * TILE, rot: k.rot };
}
// Alles, was auf dem Grundstück s aus dem Stand Q folgt: Boden, Hindernisse, Bodendeko, Haus, Bauteile, Möbel, Kochstellen
function zgZiel(s, Q, weg) {
  const R = zhRect(s);
  const W = ZG.hw * 2;
  const H = ZG.hh * 2;
  const bx = R.cx - ZG.hw;
  const by = R.cy - ZG.hh;
  const G = new Uint8Array(W * H);
  const O = new Uint8Array(W * H);
  const D = new Uint8Array(W * H);
  const K = (ox, oy) => (oy + ZG.hh) * W + ox + ZG.hw;
  const land = Q.land;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const k = y * W + x;
      const ox = x - ZG.hw;
      const oy = y - ZG.hh;
      // Reihen außerhalb des Landes (0 und weniger: darin)
      const r = Math.max(-land[0] - ox, ox - land[2] + 1, -land[1] - oy, oy - land[3] + 1);
      if (r <= 0) {
        const [g, d] = zgWieseKachel(bx + x, by + y);
        G[k] = g;
        D[k] = d;
      } else {
        const [o, d] = r <= ZG_SAUM ? zgSaumKachel(bx + x, by + y, r, oy >= land[3]) : zgWaldKachel(bx + x, by + y);
        G[k] = GROUND.FOREST;
        O[k] = o;
        D[k] = d;
      }
    }
  }
  const nass = new Set();
  for (const [key, t] of zgBdLesen(Q.bd)) {
    const [ox, oy] = key.split(',').map(Number);
    if (!zgImLand(land, ox, oy)) continue;
    const k = K(ox, oy);
    const h = tileHash(bx + ox + ZG.hw, by + oy + ZG.hh);
    G[k] = GROUND[ZG.boden[t].ground];
    D[k] = t === 'e' ? (h % 10 < 8 ? [DECO.FLOWER_RED, DECO.FLOWER_YELLOW, DECO.FLOWER_WHITE][(h >> 3) % 3] : DECO.TUFT)
      : t === 'g' ? DECO.BRIDGE : t === 'a' ? (h % 9 === 0 ? DECO.PEBBLE : DECO.NONE) : t === 'd' ? (h % 7 === 0 ? DECO.PEBBLE : DECO.NONE) : DECO.NONE;
    if (t === 'f' || t === 'g') nass.add(k);
  }
  const out = { bx, by, W, H, G, O, D, props: [], furn: [], herde: [], haus: null, tor: null, teile: [] };
  // Haus: Wände sperren, innen und in der Tür Dielen
  let hs = Q.hs;
  if (hs && weg.has('haus')) hs = null;
  if (hs) {
    const h = zgHausBau(s, hs, Q.mb);
    out.haus = h;
    for (let y = 0; y < h.h; y++) {
      for (let x = 0; x < h.w; x++) {
        const k = K(hs[0] + x, hs[1] + y);
        const innen = x > 0 && x < h.w - 1 && y > 0 && (y < h.h - 1 || x === h.enter.door || x === h.enter.door + 1);
        O[k] = innen ? OBJ.NONE : OBJ.HOUSE;
        D[k] = DECO.NONE;
        if (innen) G[k] = GROUND.PLAZA;
      }
    }
    // vor der Tür liegt die Fußmatte: kein Grasbüschel darauf
    for (const dx of [0, 1]) if (D[K(hs[0] + h.enter.door + dx, hs[1] + h.h)] !== DECO.BRIDGE) D[K(hs[0] + h.enter.door + dx, hs[1] + h.h)] = DECO.NONE;
  }
  const frei = (ox, oy, w, h, sperr) => {
    for (let y = Math.floor(oy); y < oy + h; y++) {
      for (let x = Math.floor(ox); x < ox + w; x++) {
        const k = K(x, y);
        if (D[k] !== DECO.BRIDGE) D[k] = DECO.NONE;
        if (sperr && O[k] === OBJ.NONE) O[k] = OBJ.PILLAR;
      }
    }
  };
  for (const e of Q.bau || []) {
    const S = zgSt(e[0]);
    if (!S || weg.has(zgKey(e))) continue;
    if (S.art === 'furn' && !hs) continue;
    const [w, h] = zgMass(S, e[3]);
    const mx = e[1] + w / 2;
    const my = e[2] + h / 2;
    const px = (R.cx + mx) * TILE;
    const py = (R.cy + my + 0.25) * TILE;
    const rot = zgWinkel(e[3]);
    if (S.art === 'furn') {
      // Wandstücke stehen mit dem Rücken an der Wand (z = −0,21 im Modell)
      out.furn.push([S.kind, mx - hs[0], my - hs[1] - (S.wand ? 0.2 : 0), rot, S.flach ? 0 : 1]);
      continue;
    }
    if (S.art === 'baum') {
      const k = K(e[1], e[2]);
      O[k] = OBJ[S.obj];
      D[k] = DECO.NONE;
      continue;
    }
    if (S.art === 'busch') {
      D[K(e[1], e[2])] = DECO[S.deco];
      continue;
    }
    frei(e[1], e[2], w, h, !S.flach && S.art !== 'herd');
    // Bauernhof: Hof und Weg sind Erde, die Weide ist Gras – auch wenn dort ein anderer Boden lag
    if (S.id === 'hof') for (const [a, c, erde] of hoErdeFelder(e[3])) G[K(e[1] + a, e[2] + c)] = erde ? GROUND.PATH : zgWieseKachel(R.cx + e[1] + a, R.cy + e[2] + c)[0];
    if (S.art === 'prop') out.props.push(Object.assign({ type: S.typ, roof: S.id === 'goldmine' ? zaMineBild(Q) : S.id === 'hof' ? zaHofBild(Q) : S.roof || '', x: px, y: py }, rot ? { rot } : null));
    else if (S.art === 'tro') out.props.push({ type: 'zhsockel', roof: '', rot, x: px, y: py });
    else if (S.art === 'puppe') out.props.push(Object.assign({ type: 'zhpuppe', roof: '', x: px, y: zgPuppeAt(s, e).y }, rot ? { rot } : null));
    else if (S.art === 'herd') out.herde.push({ x: px, y: (R.cy + my) * TILE, rot });
    else if (S.art === 'tor') {
      out.tor = { x: px, y: (R.cy + my) * TILE };
      out.props.push({ type: 'zhausgang', roof: '', x: px, y: py });
      // 2D: die Platten am Boden sind ein eigenes Bild und liegen unter der Figur
      out.props.push({ type: 'zhausgangb', roof: '', x: px, y: py - 40 });
    }
  }
  // Beete
  const rahmen = zhRahmen(Q.gs || 1);
  for (let i = 0; i < ZH.beete.n; i++) {
    if (!zhBeetDa(i, Q.plus) || weg.has('b' + i)) continue;
    const o = zhBeetKasten(Q, i);
    if (!o) continue;
    const [bx0, by0, bw, bh] = o;
    frei(bx0, by0, bw, bh, true);
    // va (seit 16.62): welcher Kleinkram am Beet steht (fwBeet); +8, wenn davor (südlich, bei längs gestellten östlich) gleich
    // das nächste Beet kommt
    const lang = bw < bh;
    let eng = false;
    for (let q = 0; q < ZH.beete.n && !eng; q++) {
      const a = q !== i && zhBeetDa(q, Q.plus) && zhBeetKasten(Q, q);
      if (a) eng = lang ? a[0] <= bx0 + 1 && a[0] + a[2] > bx0 + 1 && a[1] < by0 + bh && by0 < a[1] + a[3] : a[1] <= by0 + 1 && a[1] + a[3] > by0 + 1 && a[0] < bx0 + bw && bx0 < a[0] + a[2];
    }
    out.props.push({ type: lang ? 'zhbeetl' : 'zhbeet', roof: rahmen, va: (i % 6) + (eng ? 8 : 0), x: (R.cx + bx0 + bw / 2) * TILE, y: (R.cy + by0 + bh / 2) * TILE });
  }
  // Gerüste an den Baustellen (seit 16.59, zuhause-ausbau.js): y ist die Vorderkante, eine Viertelkachel weiter südlich
  for (const J of Q.jobs || []) {
    const B = zaGeruest(Q, J, weg);
    if (B) out.props.push({ type: 'zhgeruest', roof: B.bild, x: (R.cx + B.x + B.w / 2) * TILE, y: (R.cy + B.y + B.h + 0.25) * TILE });
  }
  // Mauern und Türme (zuhause-ueberfall.js setzt sie selbst): keine Blumen darunter, ihre Sperren bleiben
  const zu = typeof zuBelegt === 'function' ? zuBelegt(s) : null;
  if (zu) {
    for (const key of zu) {
      const [ox, oy] = key.split(',').map(Number);
      if (Math.abs(ox) < ZG.hw && Math.abs(oy) < ZG.hh && D[K(ox, oy)] !== DECO.BRIDGE) D[K(ox, oy)] = DECO.NONE;
    }
  }
  // Tor am Rand des Landes: der Weg hindurch bleibt frei von Büschen und Bäumen (zuAnwenden: Kachel → 1 Weg, 0 nur frei)
  const vor = game.world.zuVor && game.world.zuVor[s];
  if (vor) {
    for (const [key, weg2] of vor) {
      const [ox, oy] = key.split(',').map(Number);
      if (Math.abs(ox) >= ZG.hw || Math.abs(oy) >= ZG.hh || zgImLand(land, ox, oy)) continue;
      const k = K(ox, oy);
      O[k] = OBJ.NONE;
      D[k] = DECO.NONE;
      if (weg2) G[k] = GROUND.PATH;
    }
  }
  const blk = game.world.zuBlk && game.world.zuBlk[s];
  if (blk) {
    for (const i of blk) {
      const x = (i % MAP_W) - bx;
      const y = Math.floor(i / MAP_W) - by;
      if (x >= 0 && y >= 0 && x < W && y < H && O[y * W + x] === OBJ.NONE) O[y * W + x] = OBJ.PILLAR;
    }
  }
  return out;
}
const zgPropKey = (pr) => pr.type + '|' + pr.roof + '|' + pr.x + '|' + pr.y + '|' + (pr.rot || 0) + '|' + (pr.va || 0);
// Stand Q auf dem Grundstück s in die Welt bringen. Läuft viermal je Sekunde (zhShowUpdate) und nach jedem Bauen und tut
// nur etwas, wenn sich etwas geändert hat. Q.wer: von wem der Stand ist ('' eigener, sonst der Name des Gastgebers)
function zhDekoAnwenden(s, Q) {
  const w = game.world;
  if (!w || !w.zg || !Q || !Q.land) return false;
  const weg = zgWegSet();
  const wer = Q.wer || '';
  // werden gerade die Mauern verbessert, steht ihr Bauhof an einem Mauerstück (bhMauerOrt)
  const wand = (Q.jobs || []).some((J) => J.a === 'ms') && w.zuSetSig ? w.zuSetSig[s] : '';
  const sig = [wer, Q.land.join(','), Q.bd, JSON.stringify(Q.hs), JSON.stringify(Q.bau), JSON.stringify(Q.lage), Q.plus, Q.bl | 0, zhRahmen(Q.gs || 1), zaSig(Q), wand, w.zhVersteckt || ''].join('|');
  if (w.zhSig[s] === sig) return false;
  w.zhSig[s] = sig;
  const alt = w.zg[s];
  const neuesLand = !alt || alt.wer !== wer || alt.land.join() !== Q.land.join();
  const T = zgZiel(s, Q, weg);
  const g = alt || (w.zg[s] = { nr: 0, props: [], herde: [], haus: null, furn: '' });
  // Lage der Beete für alle, die sie brauchen (zhBeetAt, zuhause-pflanzen.js, Überfall)
  w.zhLage[s] = Q.lage;
  w.zhLang[s] = Q.bl | 0;
  ZG.bauNr++;
  g.bauNr = ZG.bauNr;
  const kB = new Set(); // 3D: Boden neu
  const kO = new Set(); // 3D: Gegenstände neu
  const C = typeof CHUNK3 !== 'undefined' ? CHUNK3 : 16;
  const merk = (K, x, y, r) => {
    for (let cy = Math.floor((y - r) / C); cy <= Math.floor((y + r) / C); cy++) for (let cx = Math.floor((x - r) / C); cx <= Math.floor((x + r) / C); cx++) K.add(cx + ':' + cy);
  };
  const boden = [];
  const flach = [];
  const werfer = typeof CASTER3 !== 'undefined' ? CASTER3 : {};
  for (let y = 0; y < T.H; y++) {
    for (let x = 0; x < T.W; x++) {
      const k = y * T.W + x;
      const tx = T.bx + x;
      const ty = T.by + y;
      const i = ty * MAP_W + tx;
      const g0 = w.ground[i];
      const o0 = w.obj[i];
      const d0 = w.deco[i];
      if (g0 === T.G[k] && o0 === T.O[k] && d0 === T.D[k]) continue;
      w.ground[i] = T.G[k];
      w.obj[i] = T.O[k];
      w.deco[i] = T.D[k];
      if (neuesLand) continue;
      if (g0 !== T.G[k]) {
        merk(kB, tx, ty, 1);
        boden.push(i);
      }
      if (g0 !== T.G[k] || d0 !== T.D[k] || werfer[o0] || werfer[T.O[k]]) merk(kO, tx, ty, 0);
      if (d0 === DECO.BRIDGE || T.D[k] === DECO.BRIDGE) merk(kO, tx, ty, 1);
      // Bäume und Büsche werfen Schatten auf den Boden ringsum (shadeCasters3)
      if ((werfer[o0] || werfer[T.O[k]]) && o0 !== T.O[k]) merk(kB, tx, ty, 3);
      else if (d0 !== T.D[k] && (d0 >= DECO.STUMP || T.D[k] >= DECO.STUMP)) merk(kB, tx, ty, 1);
      flach.push(i);
    }
  }
  // Haus
  const hSig = T.haus ? JSON.stringify([T.haus.x, T.haus.y, T.haus.w, T.haus.h, T.haus.roof, T.haus.look, T.haus.enter]) : '';
  const fSig = JSON.stringify(T.furn);
  let licht3 = neuesLand || g.hSig !== hSig;
  if (g.hSig !== hSig) {
    for (const h of [g.haus, T.haus]) {
      if (!h) continue;
      merk(kO, h.x + h.w / 2, h.y + h.h / 2, 0);
      merk(kB, h.x + h.w / 2, h.y + h.h / 2, Math.max(h.w, h.h) / 2 + 3);
    }
    if (g.haus) w.houses = w.houses.filter((h) => h !== g.haus);
    if (T.haus) w.houses.push(T.haus);
    g.haus = T.haus;
    g.hSig = hSig;
    w.zuHaus && (w.zuHaus[s] = 0);
    if (w.zuSig) w.zuSig[s] = '';
  } else if (g.furn !== fSig && g.haus) merk(kO, g.haus.x + g.haus.w / 2, g.haus.y + g.haus.h / 2, 0);
  g.furn = fSig;
  w.zhFurn[s] = T.furn;
  // Bauteile: was gleich geblieben ist, behält sein Objekt
  const vorher = new Map(g.props.map((pr) => [zgPropKey(pr), pr]));
  const props = T.props.map((pr) => {
    const k = zgPropKey(pr);
    const a = vorher.get(k);
    if (a) { vorher.delete(k); return a; }
    pr.zg = s;
    pr.neu = true;
    return pr;
  });
  const wirft = typeof PROP_CASTER3 !== 'undefined' ? PROP_CASTER3 : {};
  const licht = (pr) => pr.type === 'lantern' || pr.type === 'brazier' || pr.type === 'zhausgang';
  const merkProp = (pr) => {
    merk(kO, pr.x / TILE, pr.y / TILE, 0);
    if (wirft[pr.type]) merk(kB, pr.x / TILE, pr.y / TILE - 0.3, pr.type === 'zhhof' ? 5 : 3);
    else if (pr.type === 'zhausgang') merk(kB, pr.x / TILE, pr.y / TILE - 0.25, 4); // ztWirftAusgang3
    if (licht(pr)) licht3 = true;
  };
  if (vorher.size) {
    const wegP = new Set(vorher.values());
    wegP.forEach(merkProp);
    w.props = w.props.filter((pr) => !wegP.has(pr));
  }
  for (const pr of props) {
    if (!pr.neu) continue;
    delete pr.neu;
    merkProp(pr);
    w.props.push(pr);
  }
  g.props = props;
  // Kochstellen
  const hh = T.herde.map((h) => h.x + ',' + h.y + ',' + (h.rot || 0)).join(';');
  if (g.hh !== hh) {
    g.hh = hh;
    if (g.herde.length) w.npcs = w.npcs.filter((n) => !g.herde.includes(n));
    g.herde = T.herde.map((h) => ({ id: 'kochstelle', name: 'Kochstelle', x: h.x, y: h.y, rot: h.rot || 0, r: 14, silent: true }));
    w.npcs.push(...g.herde);
  }
  g.tor = T.tor || g.tor;
  g.land = Q.land.slice();
  g.wer = wer;
  if (w.zhHausR) w.zhHausR[s] = g.haus;
  // andere Ansicht des Landes (gekauft, zu Besuch, wieder daheim): neue Kennung, 3D und Karte bauen das Gebiet neu
  if (neuesLand) {
    g.nr = ++ZG.landNr;
    zg2Flicken(T, null);
    if (typeof CAVEDEPTH3 !== 'undefined') CAVEDEPTH3.key = '';
  } else {
    if (flach.length) zg2Flicken(T, flach, boden.length > 0);
    zhRebake3(kO, kB);
  }
  if (licht3 && typeof lightSpots3 !== 'undefined') lightSpots3.length = 0;
  zgHeraustreten(s);
  return true;
}
// Land wieder zu Wald: Haus, Bauteile, Kochstellen, Mauern und Türme verschwinden, der Waldboden kommt zurück
function zgAufforsten(s) {
  const w = game.world;
  const g = w && w.zg && w.zg[s];
  if (!g) return;
  const R = zhRect(s);
  const T = { bx: R.cx - ZG.hw, by: R.cy - ZG.hh, W: ZG.hw * 2, H: ZG.hh * 2 };
  for (let y = T.by; y < T.by + T.H; y++) {
    for (let x = T.bx; x < T.bx + T.W; x++) {
      const i = y * MAP_W + x;
      const [o, d] = zgWaldKachel(x, y);
      w.ground[i] = GROUND.FOREST;
      w.obj[i] = o;
      w.deco[i] = d;
    }
  }
  if (g.haus) w.houses = w.houses.filter((h) => h !== g.haus);
  const weg = new Set([...g.props, ...((w.zuProps && w.zuProps[s]) || [])]);
  if (weg.size) w.props = w.props.filter((pr) => !weg.has(pr));
  if (g.herde.length) w.npcs = w.npcs.filter((n) => !g.herde.includes(n));
  for (const k of ['zg', 'zuProps', 'zuBlk', 'zuSet', 'zuSetSig', 'zuVor', 'zuSig', 'zuHaus', 'zhFurn', 'zhLage', 'zhLang', 'zhSig']) if (w[k]) w[k][s] = undefined;
  if (typeof ZU_TORE !== 'undefined') ZU_TORE.delete('l' + s);
  zg2Flicken(T, null);
  if (typeof lightSpots3 !== 'undefined') lightSpots3.length = 0;
}
// Grundstücke, auf denen man gerade nicht steht (nach dem Heimweg, nach einem Besuch), werden wieder Wald – sonst sähe man am
// Rand der 2D-Ansicht das gerodete Land daneben. Läuft dort ein Überfall, bleibt es
function zgAufraeumen() {
  const w = game.world;
  const p = game.player;
  if (!w || !w.zg || !p || !game.running || p.dead) return;
  const hier = zhSlotAt(p.x, p.y);
  for (let s = 0; s < ZH.slots; s++) {
    if (!w.zg[s] || s === hier || (typeof ZUH !== 'undefined' && ZUH.has(s)) || (typeof ZUL !== 'undefined' && ZUL && ZUL.s === s)) continue;
    zgAufforsten(s);
  }
}
// Steht die eigene Figur jetzt in etwas drin, tritt sie an die nächste freie Stelle
function zgHeraustreten(s) {
  const p = game.player;
  if (!p || p.dead || zhSlotAt(p.x, p.y) !== s || typeof canStand !== 'function' || canStand(p.x, p.y, 11, false)) return;
  const at = zgFreieStelle(p.x, p.y);
  if (at) {
    p.x = at.x;
    p.y = at.y;
  }
}
function zgFreieStelle(x, y) {
  for (let r = 8; r <= 640; r += 12) {
    for (let k = 0; k < 16; k++) {
      // zuerst nach Süden (zur Kamera), dann die anderen Richtungen
      const a = Math.PI / 2 + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (canStand(px, py, 11, false)) return { x: px, y: py };
    }
  }
  return null;
}
function zhHausRect(s) {
  const w = game.world;
  return (w && w.zg && w.zg[s] && w.zg[s].haus) || null;
}
// Was steht wo? Karte „x,y“ (Kacheln ab der Mitte) → Kennung: 'haus' (Mauer), 'innen', 'vor' (Stelle vor der Haustür), 'b3'
// (Beet), 'm|x|y' (Mauer, Tor), 't|x|y' (Turm, Wasserspender), 'bau' (dort wächst die Mainbase gerade hin), sonst zgKey (Stück).
// Möbel zählen nicht (halbe Kacheln).
// ohne: Kennungen, die gerade weggenommen sind
function zgBelegung(Z, ohne) {
  const M = new Map();
  const setz = (x0, y0, w, h, k) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) M.set(x + ',' + y, k);
  };
  const weg = (k) => !!(ohne && ohne.has(k));
  if (Z.hs && !weg('haus')) {
    const [hx, hy, w, h] = Z.hs;
    const d = zgHausTuer(Z.hs);
    setz(hx, hy, w, h, 'haus');
    setz(hx + 1, hy + 1, w - 2, h - 2, 'innen');
    setz(hx + d, hy + h - 1, 2, 1, 'tuer');
    setz(hx + d, hy + h, 2, 1, 'vor');
  }
  for (const e of Z.bau || []) {
    const S = zgSt(e[0]);
    if (!S || S.art === 'furn' || weg(zgKey(e))) continue;
    const [w, h] = zgMass(S, e[3]);
    setz(e[1], e[2], w, h, zgKey(e));
  }
  for (let i = 0; i < ZH.beete.n; i++) {
    const o = zhBeetDa(i, Z.plus) && zhBeetKasten(Z, i);
    if (o && !weg('b' + i)) setz(...o, 'b' + i);
  }
  // große Tore belegen drei Kacheln (seit 16.58), die Kennung ist immer die ihrer Mitte
  for (const e of Z.mauer || []) if (!weg('m|' + e[0] + '|' + e[1])) for (const [x, y] of zuKacheln(e)) M.set(x + ',' + y, 'm|' + e[0] + '|' + e[1]);
  for (const e of Z.turm || []) if (!weg('t|' + e[0] + '|' + e[1])) M.set(e[0] + ',' + e[1], 't|' + e[0] + '|' + e[1]);
  const bs = !weg('haus') && Z.hs && zaBaustelle(Z);
  if (bs) {
    const d = zgHausTuer(bs.concat(Z.hs.slice(4)));
    const halt = (x, y) => { if (!M.has(x + ',' + y)) M.set(x + ',' + y, 'bau'); };
    for (let y = 0; y < bs[3]; y++) for (let x = 0; x < bs[2]; x++) halt(bs[0] + x, bs[1] + y);
    for (const x of [d, d + 1]) halt(bs[0] + x, bs[1] + bs[3]);
  }
  return M;
}
// Darf auf diese Kachel des eigenen Landes etwas gebaut werden? (kein Wasser, nichts da)
// C: einmal gerechnet für viele Kacheln (zgKachelStand)
const zgKachelStand = (Z, ohne) => ({ B: zgBelegung(Z, ohne), G: zgBdLesen(Z.bd) });
function zgKachelBau(Z, ox, oy, C) {
  C = C || zgKachelStand(Z);
  if (!zgImLand(Z.land, ox, oy) || C.B.has(ox + ',' + oy)) return false;
  const t = C.G.get(ox + ',' + oy);
  return t !== 'f' && t !== 'g';
}
// Kachel frei? (Überfall, Gärtner …): im Land, nicht im Wasser, nichts im Weg
function zhKachelFrei(s, ox, oy, mein) {
  const R = zhRect(s);
  if (!zgImLand(zgLandVon(s), ox, oy)) return false;
  const w = game.world;
  const i = (R.cy + oy) * MAP_W + R.cx + ox;
  if (w.ground[i] === GROUND.WATER) return false;
  return w.obj[i] === OBJ.NONE || !!(mein && mein.has(i));
}

// === 2D: Bodenbild und Bodenblöcke flicken ================================================================================
// T: Feld des Grundstücks (zgZiel); tiles: geänderte Kacheln (null: das ganze Feld), boden: auch die Bodenfarben
function zg2Flicken(T, tiles, boden = true) {
  const w = game.world;
  if (boden && typeof groundImage !== 'undefined') {
    for (const [bild, grade] of [[groundImage, false], [typeof groundImagePix !== 'undefined' ? groundImagePix : null, true]]) {
      if (!bild) continue;
      const cx = bild.getContext('2d');
      const img = cx.createImageData(T.W, T.H);
      for (let y = 0; y < T.H; y++) {
        for (let x = 0; x < T.W; x++) {
          const i = (T.by + y) * MAP_W + T.bx + x;
          let g = w.ground[i];
          if (g === GROUND.WATER) g = GROUND.SAND;
          else if (g === GROUND.PATH || g === GROUND.PLAZA) g = GROUND.GRASS;
          const hex = GROUND_PALETTE[g][w.shade[i] >> 5];
          const c = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
          img.data.set([...(grade ? pixGradeRGB(c[0], c[1], c[2]) : c), 255], (y * T.W + x) * 4);
        }
      }
      cx.putImageData(img, T.bx, T.by);
    }
  }
  if (typeof chunkCache === 'undefined' || !chunkCache.size) return;
  const C2 = typeof CHUNK !== 'undefined' ? CHUNK : 8;
  const zwei = new Set();
  // zwei Kacheln Rand: so weit reicht der weiche Übergang der Bodenfarben in den Nachbarblock
  const merk = (x, y) => zwei.add(Math.floor(x / C2) + ':' + Math.floor(y / C2));
  if (tiles) {
    for (const i of tiles) {
      const x = i % MAP_W;
      const y = Math.floor(i / MAP_W);
      for (const dx of [-2, 2]) for (const dy of [-2, 2]) merk(x + dx, y + dy);
    }
  } else for (let y = T.by - 2; y <= T.by + T.H + 1; y += 1) for (let x = T.bx - 2; x <= T.bx + T.W + 1; x += 1) merk(x, y);
  for (const k of [...chunkCache.keys()]) {
    const m = /^(-?\d+:-?\d+)/.exec(k);
    if (m && zwei.has(m[1])) chunkCache.delete(k);
  }
}

// === 3D: geänderte Blöcke in Zeitscheiben neu bauen =======================================================================
// Der alte Block bleibt stehen, bis der neue fertig ist: kein Ruckeln und kein Loch. ZG3.q: Block → { o, b } (Gegenstände,
// Boden noch zu bauen); ist ein Block gar nicht in der Szene, wird er verworfen und beim nächsten Laden neu gebaut
const ZG3 = { q: new Map(), job: null };
// Speicher eines gebauten Blocks (wie chunkBytes3; nach dem Hochladen zur Grafikkarte sind die Listen schon freigegeben,
// dann aus Anzahl und Größe geschätzt)
function zhBytes3(obj) {
  if (obj.userData && Number.isFinite(obj.userData.zhB)) return obj.userData.zhB;
  let b = 0;
  obj.traverse((o) => {
    if (o.material && o.material.userData && o.material.userData.shade3 && typeof SHADE3_N !== 'undefined') b += SHADE3_N * SHADE3_N * 2;
    const g = o.geometry;
    if (!g || g.shared) return;
    for (const k in g.attributes) {
      const a = g.attributes[k];
      b += a.array ? a.array.byteLength : a.count * a.itemSize * 4;
    }
    if (g.index) b += g.index.array ? g.index.array.byteLength : g.index.count * 2;
  });
  return b;
}
function zhRebake3(kO, kB) {
  if (typeof chunks3 === 'undefined' || typeof objectJob !== 'function' || typeof terrainJob !== 'function' || typeof disposeTree !== 'function') return;
  const plan = (key, teil) => {
    // ein halb fertiger Bau dieses Blocks kennt den alten Stand: verwerfen
    if (typeof chunkJob !== 'undefined' && chunkJob && chunkJob.key === key) chunkJob = null;
    if (!chunks3.has(key)) return;
    let E = ZG3.q.get(key);
    if (!E) ZG3.q.set(key, E = { o: false, b: false });
    E[teil] = true;
    if (ZG3.job && ZG3.job.key === key && ZG3.job.teil === teil) ZG3.job = null;
  };
  for (const key of kO || []) plan(key, 'o');
  for (const key of kB || []) plan(key, 'b');
}
function zg3Arbeit(ms) {
  if (!ZG3.job && !ZG3.q.size) return;
  if (typeof V3 === 'undefined' || !V3.on || (typeof FULL3 !== 'undefined' && FULL3.loading)) return;
  const t0 = performance.now();
  do {
    if (!ZG3.job) {
      // der Block, der der Bildmitte am nächsten ist, zuerst
      let best = null;
      let bd = Infinity;
      const fx = (V3.focus ? V3.focus.x : game.player.x) / TILE / CHUNK3 - 0.5;
      const fy = (V3.focus ? V3.focus.y : game.player.y) / TILE / CHUNK3 - 0.5;
      for (const [key, E] of ZG3.q) {
        const ch = chunks3.get(key);
        if (!ch || (!E.o && !E.b)) { ZG3.q.delete(key); continue; }
        const d = hyp(ch.x - fx, ch.y - fy);
        if (d < bd) { bd = d; best = [key, E, ch]; }
      }
      if (!best) return;
      const [key, E, ch] = best;
      if (!ch.on) {
        // nicht zu sehen: verwerfen, der Block entsteht beim nächsten Laden neu
        if (E.b) full3Evict(ch);
        else if (ch.objects) {
          const ob = zhBytes3(ch.objects);
          disposeTree(ch.objects);
          ch.objects = null;
          ch.bytes -= ob;
          FULL3.bytes -= ob;
        }
        FULL3.done = false;
        ZG3.q.delete(key);
        continue;
      }
      if (E.o && !ch.objects) { E.o = false; continue; }
      const teil = E.o ? 'o' : 'b';
      E[teil] = false;
      ZG3.job = { key, teil, ch, snr: typeof ZT_SNR !== 'undefined' ? ZT_SNR : 0, gen: teil === 'o' ? objectJob(ch.x, ch.y) : terrainJob(ch.x, ch.y) };
    }
    const r = ZG3.job.gen.next();
    if (!r.done) continue;
    const { key, teil, ch, snr } = ZG3.job;
    ZG3.job = null;
    if (chunks3.get(key) !== ch) {
      disposeTree(r.value);
      continue;
    }
    const feld = teil === 'o' ? 'objects' : 'terrain';
    const alt = ch[feld];
    const nb = zhBytes3(r.value);
    r.value.userData.zhB = nb;
    const ob = alt ? zhBytes3(alt) : 0;
    if (alt) disposeTree(alt);
    ch[feld] = r.value;
    ch.bytes += nb - ob;
    FULL3.bytes += nb - ob;
    if (ch.on) (teil === 'o' ? V3.objects : V3.terrain).add(r.value);
    V3.chunkGen = (V3.chunkGen || 0) + 1;
    if (teil === 'b' && typeof ZT_SNR !== 'undefined' && ZT_SNR !== snr) ztSchattenBlock(key);
  } while (performance.now() - t0 < ms);
}
if (typeof v3UpdateChunks === 'function') {
  const _zgUpdateChunks = v3UpdateChunks;
  // eslint-disable-next-line no-global-assign
  v3UpdateChunks = function () {
    const r = _zgUpdateChunks.apply(this, arguments);
    // seit 16.65 während einer Welle in kleineren Häppchen: angeschlagene Mauern dürfen eine halbe Sekunde später zu sehen sein,
    // der Kampf soll dabei nicht stocken
    const PC = typeof IS_PC !== 'undefined' && IS_PC;
    try { zg3Arbeit(typeof ZUL !== 'undefined' && (ZUL || zuGastUeb()) ? (PC ? 4 : 2.5) : PC ? 10 : 7); } catch (err) { ZG3.job = null; console.warn('Zuhause 3D:', err); }
    return r;
  };
}

// === Gebiet: eigener Waldrand, Karte =======================================================================================
// Gebiet (3D, Randkulisse) = Land, Unterholz und vier Kacheln Wald ringsum; die Kennung wechselt mit dem Land (gekauft, zu Besuch)
function zgGebiet(s) {
  const R = zhRect(s);
  const g = game.world && game.world.zg && game.world.zg[s];
  const L = zgLandVon(s);
  const B = ZG_SAUM + MAP_BORDER;
  return { r: [R.cx - L[0] - B, R.cy - L[1] - B, L[0] + L[2] + 2 * B, L[1] + L[3] + 2 * B], inset: MAP_BORDER - 1, key: 'zh' + s + ':' + (g ? g.nr : 0) };
}
if (typeof regionRect3 === 'function') {
  const _zgRegionRect3 = regionRect3;
  // eslint-disable-next-line no-global-assign
  regionRect3 = function (x, y) {
    const s = zhSlotAt(x, y);
    return s >= 0 ? zgGebiet(s) : _zgRegionRect3(x, y);
  };
}
// kleine und große Karte: das eigene Land mit etwas Wald ringsum (zuhause-karte.js malt es)
if (typeof mapAreaAt === 'function') {
  const _zgMapAreaAt = mapAreaAt;
  // eslint-disable-next-line no-global-assign
  mapAreaAt = function (tx, ty) {
    const s = zhSlotAt(tx * TILE, ty * TILE);
    if (s < 0) return _zgMapAreaAt(tx, ty);
    const R = zhRect(s);
    const L = zgLandVon(s);
    const B = ZG_SAUM + MAP_BORDER;
    const g = game.world.zg && game.world.zg[s];
    const w = L[0] + L[2];
    const h = L[1] + L[3];
    return { key: 'zh' + s + ':' + (g ? g.nr : 0) + ':' + (typeof ZK !== 'undefined' ? ZK.nr : 0), x: R.cx - L[0] - B, y: R.cy - L[1] - B, w: w + 2 * B, h: h + 2 * B,
      wm: null, dungeon: -1, zh: s, titel: `${g && g.wer ? 'Zuhause von ' + g.wer : 'Dein Zuhause'} · ${w} × ${h} Felder` };
  };
}
// Waldrand in 3D: Laubbäume und Tannen dicht hintereinander, davor Büsche (drei-welt.js, kulisse3); Landschaft dahinter
// (kartenrand.js): bewaldete Hügel, vorn geschlossener Wald
if (typeof BORDER3 !== 'undefined' && typeof KUL3_FORM !== 'undefined') {
  // ein Laubbaum: Stamm und Krone aus Büscheln
  const laub = (b, x, z, s, c, top, T, v) => {
    b.add(cyl3(0.13, 0.2, 2.2, 6), T('#5a4028'), { p: [x, 1.0 * s, z], s: [s, s, s] });
    [[0, 2.7, 0, 1.15], [-0.62, 2.25, 0.18, 0.82], [0.6, 2.35, 0.1, 0.86], [0.08, 3.55, -0.05, 0.86]]
      .forEach(([dx, y, dz, r], k) => b.add(clumpGeo3((k + v) % 3, false), T(c[k % c.length]), { p: [x + dx * s, y * s, z + dz * s], s: [r * s * 1.08, r * s * 0.95, r * s], top: T(top), topK: 0.45, shade: 0.32 }));
  };
  const G1 = ['#35702c', '#3f7f34', '#2e6428'];
  const G2 = ['#47853a', '#3a7431', '#4f8f40'];
  KUL3_FORM.mischwald = {
    hw: 6.0, hf: 5.4,
    wand(b, v, T, alt) {
      const m = v === 1 ? -1 : 1;
      if (v === 2) {
        kulPine3(b, -0.6 * m, 0, 0.98, 4, ['#24563e', '#2e6646'], T, '#5a9660');
        laub(b, 0.62 * m, 0.25, 1.05, G1, '#86c262', T, v);
      } else {
        laub(b, -0.62 * m, 0.1, 1.2, alt ? ['#c86a8a', '#e08aa6', '#d87c9a'] : G1, alt ? '#ffdce6' : '#86c262', T, v);
        laub(b, 0.72 * m, -0.15, 1.05, G2, '#8cc868', T, v + 1);
        if (v === 0) kulPine3(b, 0.1, -0.55, 1.05, 4, ['#1f4c37', '#285a3f'], T, '#4e8a58');
      }
    },
    fern(b, v, T) {
      const c = ['#2c5e28', '#35692f', '#3f7836'];
      kulPine3(b, -0.85, 0.1, 1.05, 3, ['#1f4836', '#26523c'], T);
      [[0.15, 1.5, 0.1, 1.35], [0.95, 1.7, -0.1, 1.25], [0.45, 2.9, 0, 1.15]]
        .forEach(([x, y, z, r], k) => b.add(kulBlob3(), T(c[(k + v) % 3]), { p: [x, y, z], s: r, top: T('#7ab45a'), topK: 0.4, shade: 0.3 }));
    },
    busch(b, v) {
      const c = v === 2 ? ['#4d8a3c', '#6aa850'] : ['#3d7633', '#5a9a46'];
      [[-0.28, 0.32, 0, 0.42], [0.26, 0.36, 0.06, 0.46], [0, 0.64, -0.04, 0.36]].forEach(([x, y, z, r], k) => b.add(kulBlob3(), c[k === 2 ? 1 : 0], { p: [x, y, z], s: r, shade: 0.3 }));
    }
  };
  BORDER3.zuhause = { id: 'zuhause', form: 'mischwald', saum: [['tree', '', 1.18], ['pine', 'wald', 1.25, 4]], alt: 7, far: '#2f6032' };
}
if (typeof RAND3_STIL !== 'undefined' && typeof RAND3_ART !== 'undefined') {
  RAND3_STIL.zuhause = 'heimwald';
  RAND3_ART.heimwald = Object.assign({}, RAND3_ART.huegel, { id: 'heimwald', wald: [1, 0.7, 1.35] });
  if (typeof RAND3_NAH !== 'undefined') RAND3_NAH.heimwald = [0.95, 1, 12, 1];
}
