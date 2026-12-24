// Inschriften (seit 16.17): Grabsteine vor den Städten und Zettelpfähle in den Städten, auf denen Sätze über Liebe,
// Glück, Hass, Abschied und Hoffnung stehen. Antippen oder anklicken (nah dran: sofort lesen, sonst hinlaufen), am PC
// auch F (Sprechen) oder der Knopf „Lesen“. Es öffnet sich eine Karte mit dem Satz.
// - Grabsteine: fester Spruch je Stein (Name, wer sie oder er war, ein Satz). Kazehana hat vor der Stadt drei Steine
//   nebeneinander, jede andere Karte einen, die frühen Karten zwei. Seit 16.35.1 steht am Frostgipfel zusätzlich ein
//   Paar Steine nebeneinander (INS_PAAR, erst sie, 39 Jahre später er).
// - Zettelpfähle: Kazehana zwei, jede andere Stadt einen. Jedes Lesen zeigt einen anderen Gedanken aus INS_GEDANKEN –
//   erst wenn alle gefunden sind, wiederholen sie sich.
// - Platz: wie der Stadtschmuck (stadtschmuck.js spFree, Ringsuche wie spSites) aus der fertigen Welt berechnet, ohne Zufall – alle
//   Mitspieler sehen dieselben Steine an derselben Stelle. Die Steine stehen bevorzugt an Wegen.
// - Ungelesenes zeigt ein paar aufsteigende Lichtpunkte (runde Teilchen, kein Bodenzeichen).
// - Spielstand: p.inschriften = { g: gelesene Grabsteine, z: gelesene Pfähle, s: gefundene Gedanken (Nummern) }.
// - Alle Sätze sind für das Spiel geschrieben (keine bekannten Zitate).

const INS = { reach: 1.9 * TILE, tapReach: 3.2 * TILE, weg: 3.4 * TILE, ziel: null, offen: null, mote: 0, btn: null, karte: null, naechste: [], letzter: -1 };

// Grabsprüche: n Name, r wer sie/er war, t Spruch, k bevorzugte Karte
const INS_GRAB = [
  { n: 'Mira Tannengrund', r: 'Lehrerin', t: 'Sie hat hundert Kindern das Lesen beigebracht. Diese Zeilen hat eines von ihnen gemeißelt.' },
  { n: 'Orm und Ilse Brack', r: 'Nachbarn', t: 'Vierzig Jahre stritten sie um einen Zaun. Jetzt liegen sie nebeneinander, und der Zaun ist fort.' },
  { n: 'Bram Holzer', r: 'Vater', t: 'Er hat nie gesagt, dass er uns liebt. Er stand nur jeden Morgen als Erster auf und machte Feuer.' },
  { n: 'Selma Grauwasser', r: 'Mutter', t: 'Sie sagte immer, sie habe keinen Hunger. Erst viel später verstanden wir, warum.' },
  { n: 'Edda Rabenfeld', r: 'Heilerin', t: 'Sie heilte jeden, der an ihre Tür kam. Auch den, der später ihr Dorf anzündete. Sie hätte es wieder getan.' },
  { n: 'Gerold Goldhand', r: 'Kaufmann', t: 'Er besaß drei Häuser und keinen Freund. Zu seinem Abschied kam nur der Regen.' },
  { n: 'Ulf Breitlach', r: 'Wirt', t: 'Er hat jedem zugehört. Niemand hat ihn je gefragt, wie es ihm geht.' },
  { n: 'Nika Federlicht', r: 'Botin', t: 'Zwanzig Jahre trug sie Briefe aus. Der eine, auf den sie selbst gewartet hat, kam nie.' },
  { n: 'Corvin Schwarzklinge', r: 'Söldner', t: 'In seiner Jugend tötete er für Gold. Den Rest seines Lebens grub er Brunnen. Es wurden einundvierzig.' },
  { n: 'Yara Mondweide', r: 'Sternguckerin', t: 'Ihr Leben lang sah sie zum Himmel hinauf. Jetzt sieht der Himmel zu ihr herunter.', k: 11 },
  { n: 'Lio Sandwind', r: 'Spielmann', t: 'Er spielte auf jeder Hochzeit und an jedem Grab. Für ihn spielt keiner mehr. Summ etwas, wenn du vorbeigehst.', k: 2 },
  { n: 'Ragna Eisenfaust', r: 'Kriegerin', t: 'Sie gewann jeden Kampf, nur den gegen das Vergessen nicht. Sag ihren Namen einmal laut.', k: 14 },
  { n: 'Ohne Namen', r: '', t: 'Hier liegt jemand, den niemand vermisst hat. Vielleicht, weil nie jemand nach ihm gefragt hat.' },
  { n: 'Asra Dornfeld', r: 'Verräterin', t: 'Sie verriet ihr Volk aus Liebe. Ihr Volk hat ihr nie verziehen. Der Mann, den sie liebte, auch nicht.' },
  { n: 'Hanne Feldmann', r: 'Ehefrau', t: 'Ich decke immer noch für zwei. So ist der Tisch weniger leer. – J.' },
  { n: 'Fenn Ackerling', r: 'Bauer', t: 'Er pflanzte Apfelbäume, deren Früchte er nie sehen würde. Nimm dir einen Apfel, wenn sie tragen.' },
  { n: 'Tamsin Weitblick', r: 'Abenteurerin', t: 'Sie wollte die ganze Welt sehen. Am Ende sagte sie, das Schönste sei der Weg nach Hause gewesen.' },
  { n: 'Wido Krummbein', r: 'Bettler', t: 'Ihm gehörte nichts. Trotzdem teilte er jeden Tag sein Brot mit den Tauben.' },
  { n: 'Lene Haselruh', r: 'Großmutter', t: 'Sie kannte den Geburtstag jedes Kindes im Dorf. Ihren eigenen vergaß sie oft.' },
  { n: 'Treu', r: 'ein Hund', t: 'Er wartete jeden Abend am Tor. Auch noch, als niemand mehr kam.' },
  { n: 'Malte Nebelfeld', r: 'Leuchtturmwärter', t: 'Dreißig Jahre hielt er das Licht wach für Schiffe, auf die er nie steigen durfte.', k: 18 },
  { n: 'Kael', r: 'Wanderer', t: 'Niemand wusste, woher er kam. Aber jedes Dorf, durch das er zog, hat ihn vermisst.' },
  { n: 'Ada Silberfaden', r: 'Weberin', t: 'Sie webte jedem Kind im Tal eine Decke. Sie selbst schlief auf Stroh.' },
  { n: 'Jorin Kaltwasser', r: 'Bruder', t: 'Er hat seinem Bruder nie verziehen. Am Ende wusste keiner von beiden mehr, weshalb.' },
  { n: 'Isa Morgenrot', r: 'Malerin', t: 'Sie malte nur Sonnenaufgänge. Weil sie die Nächte kannte.' },
  { n: 'Halvar Steinbart', r: 'Bergmann', t: 'Vierzig Jahre unter der Erde, damit seine Kinder im Licht leben konnten.', k: 5 }
];

// seit 16.35.1: zwei Steine nebeneinander am Frostgipfel (eigene Liste: die Sprüche aller anderen Steine bleiben, wie sie
// waren). Erst liest man ihren Stein, dann seinen.
const INS_PAAR_KARTE = 7;
const INS_PAAR = [
  { n: 'Liv Wintermond', r: 'gestorben im Jahr 312', t: 'Ich warte am Tor auf dich.' },
  { n: 'Aren Wintermond', r: 'gestorben im Jahr 351', t: 'Entschuldige. Jetzt bin ich da.' }
];

// Gedanken auf den Zetteln
const INS_GEDANKEN = [
  'Liebe ist, wenn jemand deinen Namen anders ausspricht als alle anderen.',
  'Man verliert niemanden ganz, den man ganz geliebt hat. Man trägt ihn nur ab jetzt allein.',
  'Ich habe dich nicht vergessen. Ich habe nur gelernt, an dich zu denken, ohne stehen zu bleiben.',
  'Die ehrlichsten Briefe sind die, die man nie abschickt.',
  'Es ist selten die große Lüge, die eine Liebe beendet. Es sind die tausend kleinen Wahrheiten, die keiner ausgesprochen hat.',
  'Wer dich liebt, merkt, wenn dein Lachen nicht bis zu den Augen reicht.',
  'Ein gebrochenes Herz schlägt trotzdem weiter. Das ist das Mutigste, was es kann.',
  'Manche Menschen sind wie Regen in der Wüste: Sie bleiben nicht lange, aber danach blüht alles.',
  'Irgendwann wirst du dich nach genau diesem Tag zurücksehnen. Sieh ihn dir gut an.',
  'Das Glück ist leise. Darum hört es nur, wer aufhört zu rufen.',
  'Glück ist, wenn das Herz für einen Augenblick nichts mehr will.',
  'Am Ende fragt niemand, wie viel Gold du hattest. Nur, wer an deinem Feuer saß.',
  'Wir warten ein Leben lang auf den großen Tag und übersehen die kleinen, die jeden Morgen vor der Tür liegen.',
  'Jeder Abend, an dem dich jemand fragt, wie dein Tag war, ist ein Schatz. Gezählt wird er erst später.',
  'Glück wohnt nicht in großen Häusern. Es kommt nur öfter zu Besuch, wo die Tür offen steht.',
  'Wer hasst, gibt dem anderen einen Schlüssel zum eigenen Kopf und wundert sich, dass er nie wieder auszieht.',
  'Ich habe meinen Feind jahrelang mit mir getragen. Er wog nichts. Schwer wurde nur ich.',
  'Hass macht dich nicht stärker. Er macht deine Welt nur so klein, dass nichts anderes mehr hineinpasst.',
  'Vergeben heißt nicht, dass es gut war. Es heißt, dass du den Stein endlich hinlegst.',
  'Der Zorn baut schnell. Aber er baut nur Mauern.',
  'Auch wer dich verletzt hat, war einmal ein Kind, das sich vor der Dunkelheit fürchtete.',
  'Wer andere klein macht, steht dadurch nicht höher. Er steht nur allein.',
  'Jeder Abschied war vorher ein ganz gewöhnlicher Tag. Niemand hat es uns gesagt.',
  'Morgen ist ein Versprechen, das niemand unterschrieben hat.',
  'Sag es heute. Sonst sagt es eines Tages ein Grabstein für dich.',
  'Die Kerze fragt nicht, wie lange sie noch brennt. Sie leuchtet einfach.',
  'Das Lauteste auf der Welt ist ein Raum, in dem jemand fehlt.',
  'Niemand bereut am Ende die Abende, an denen er zu lange geblieben ist.',
  'Es gibt Worte, die man jahrelang zu spät sagt. Und es gibt heute.',
  'Auch der dunkelste Wald hat einen Rand. Du bist nur noch nicht dort.',
  'Erinnerst du dich an den Tag, von dem du dachtest, er würde dich zerbrechen? Du hast ihn überstanden. Diesen hier auch.',
  'Manchmal ist der mutigste Schritt der, umzukehren.',
  'Narben sind die Stellen, an denen du dich selbst geheilt hast, als niemand hinsah.',
  'Lass die Tür einen Spalt offen. Manche finden nur so zurück.',
  'Du bist weiter gekommen, als dein früheres Ich je zu hoffen gewagt hätte. Vergiss das nicht, wenn du müde bist.',
  'Der Regen fragt die Blume nicht, ob sie bereit ist. Und doch blüht sie danach.',
  'Niemand ist so allein wie einer, der in einer vollen Halle lacht, damit es keiner merkt.',
  'Frag heute jemanden, wie es ihm wirklich geht. Und dann warte auf die Antwort.',
  'Wer immer der Starke ist, wird irgendwann von niemandem mehr gehalten.',
  'Wenn du wüsstest, wie oft jemand an dich gedacht hat, ohne es dir je zu sagen.',
  'Der Mensch, der dich heute nervt, wird eines Tages eine Erinnerung sein, die dir fehlt.',
  'Nicht jeder, der geht, verlässt dich. Manche machen nur Platz, damit du wachsen kannst.',
  'Man merkt erst, wie schwer etwas war, wenn man es ablegt.',
  'Wer nie zurückblickt, sieht nicht, wie weit er schon gekommen ist.',
  'Das Herz vergisst nicht. Es lernt nur, leiser zu erinnern.',
  'Nicht jede Frage braucht heute eine Antwort. Manche beantwortet der Weg.',
  'Vielleicht ist dieser Satz genau der, den du heute gebraucht hast. Wenn nicht, gib ihn jemandem, der ihn braucht.',
  // seit 16.18: elf weitere über die Liebe (Nummern 47–57; eigene Sätze, keine bekannten Zitate)
  'Er hat ihr nie gesagt, dass er sie liebt. Er hat nur fünfzig Winter lang den Schnee vor ihrer Tür geräumt.',
  'Liebe ist nicht der große Schwur. Sie ist der Tee, der schon fertig ist, wenn du heimkommst.',
  'Echte Liebe ist leise. Sie ist die Hand, die nachts die Decke über dich zieht, ohne dich zu wecken.',
  'Liebe ist, wenn du jemandem dein dunkelstes Zimmer zeigst und er eine Kerze mitbringt.',
  'Ich liebe dich nicht, weil du mich glücklich machst. Ich liebe dich, weil ich bei dir traurig sein darf.',
  'Liebe erkennt man selten an dem, was jemand sagt. Eher an dem, was er sich merkt.',
  'Die schönsten Liebesgeschichten haben kein Lied. Nur zwei Paar Stiefel, die jeden Abend nebeneinander an der Tür stehen.',
  'Wie groß eine Liebe ist, zeigt nicht der erste Frühling, sondern wer nach dem dritten Winter noch da ist.',
  'Zwei Becher auf dem Tisch. Einer wird nicht mehr warm.',
  'Wahre Liebe fragt nicht nach der Ewigkeit. Sie fragt, ob du heute schon gegessen hast.',
  'Die erste Liebe vergisst man nicht. Nur den Menschen, der man damals war.'
];
const INS_SIG = ['eine Reisende', 'jemand, der hier war', 'ohne Namen', 'für dich', 'ein Fremder', 'eine, die blieb', 'einer, der ging', 'aus dem Norden', 'M.', 'gefunden, nicht geschrieben'];

const insList = () => (game.world && game.world.inschriften) || [];
function insDaten(p) {
  if (!p.inschriften || typeof p.inschriften !== 'object') p.inschriften = {};
  const d = p.inschriften;
  for (const k of ['g', 'z', 's']) if (!Array.isArray(d[k])) d[k] = [];
  return d;
}
if (typeof SAVE_FIELDS !== 'undefined' && !SAVE_FIELDS.includes('inschriften')) SAVE_FIELDS.push('inschriften');
const insGelesen = (d, s) => (s.art === 'grab' ? d.g : d.z).includes(s.id);

// nächste Inschrift in Reichweite (Pixel) oder null
function insNah(p, r = INS.reach) {
  let best = null;
  let bd = r;
  for (const s of insList()) {
    const d = hyp(s.x - p.x, s.y - p.y);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}

// --- Platz in der Welt -------------------------------------------------------------------------------------------
// fester Zufall je Karte (alle Mitspieler bekommen dieselben Stellen)
function insRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Liegt ein Weg in der Nähe (r Kacheln), aber nicht direkt unter dem Stein?
function insAmWeg(w, x, y, r) {
  const W = [GROUND.PATH, GROUND.FLAGSTONE];
  let nah = false;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const tx = Math.floor(x + dx), ty = Math.floor(y + dy);
    if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) continue;
    if (!W.includes(w.ground[ty * MAP_W + tx])) continue;
    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) return false;
    nah = true;
  }
  return nah;
}
// Stelle vor der Stadt: Abstand half+3 … half+17 vom Stadtkern, in der eigenen Karte, mit Abstand zu anderen Steinen
// Sperrfläche um Brücken (schmuckplatz.js brueckenSperre): weder Stein noch Lesestelle im Anlauf einer Brücke
function insFrei(w, sperre, x, y, R) {
  if (sperre) for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
    const tx = Math.floor(x + dx), ty = Math.floor(y + dy);
    if (tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H && sperre[ty * MAP_W + tx]) return false;
  }
  return spFree(w, x, y, R) && spFree(w, x, y + 1, 0.6);
}
function insGrabPlatz(w, t, R, used, rnd, sperre) {
  const wm = WORLD_MAPS.find((m) => m.id === t.id);
  const [rx, ry, rw, rh] = wm && wm.region ? wm.region : [0, 0, MAP_W, MAP_H];
  for (const amWeg of [true, false]) {
    for (let i = 0; i < 320; i++) {
      const a = rnd() * Math.PI * 2;
      const r = t.half + 3 + rnd() * 14;
      const x = Math.round((t.cx + Math.cos(a) * r) * 2) / 2;
      const y = Math.round((t.cy + Math.sin(a) * r) * 2) / 2;
      if (x < rx + 6 || y < ry + 6 || x > rx + rw - 6 || y > ry + rh - 6) continue;
      if (used.some((u) => hyp(u.x - x, u.y - y) < 12)) continue;
      if (amWeg && !insAmWeg(w, x, y, 3)) continue;
      // Platz vor dem Stein frei lassen (dort steht man beim Lesen)
      if (!insFrei(w, sperre, x, y, R)) continue;
      return { x, y };
    }
  }
  return null;
}

// Stelle in der Stadt auf Ringen um den Kern (Diagonalen zuerst, wie stadtschmuck.js spSites), Tore frei lassen
function insRing(w, t, rMin, rMax, sperre) {
  for (let r = rMin; r <= rMax; r += 0.5) {
    const steps = Math.max(8, Math.round(r * 4));
    for (let k = 0; k < steps; k++) {
      const a = Math.PI / 4 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * ((Math.PI * 2) / steps);
      const x = Math.round((t.cx + Math.cos(a) * r) * 4) / 4;
      const y = Math.round((t.cy + Math.sin(a) * r) * 4) / 4;
      if (Math.abs(x - t.cx) > t.half - 2.5 || Math.abs(y - t.cy) > t.half - 2.5) continue;
      if (!t.custom && (Math.abs(x - t.cx) <= 2.4 || Math.abs(y - t.cy) <= 2.4)) continue;
      if (insFrei(w, sperre, x, y, 0.8)) return { x, y };
    }
  }
  return null;
}

if (typeof generateWorld === 'function' && typeof spFree === 'function') {
  const _insGenerateWorld = generateWorld;
  // eslint-disable-next-line no-global-assign
  generateWorld = function () {
    const w = _insGenerateWorld.apply(this, arguments);
    const list = [];
    try {
      const towns = [{ id: 1, cx: CENTER_X, cy: CENTER_Y, half: typeof VILLAGE_HALF !== 'undefined' ? VILLAGE_HALF : 20, custom: false }];
      for (const wm of WORLD_MAPS) {
        if (wm.id === 1 || typeof wm.cx !== 'number') continue;
        towns.push({ id: wm.id, cx: wm.cx, cy: wm.cy, half: wm.camp || wm.genCamp || 13, custom: typeof townLayout === 'function' && !!townLayout(wm.id) });
      }
      const sperre = typeof brueckenSperre === 'function' ? brueckenSperre(w) : null;
      const frei = INS_GRAB.map((e, i) => i);
      const spruch = (mapId) => {
        let j = frei.findIndex((i) => INS_GRAB[i].k === mapId);
        if (j < 0) j = frei.findIndex((i) => !INS_GRAB[i].k);
        if (j < 0) j = 0;
        return frei.splice(j, 1)[0];
      };
      const grab = (t, x, y, v, n) => {
        w.props.push({ type: 'grabstein', roof: v, x: x * TILE, y: y * TILE, rot: 0 });
        const e = { id: 'g' + list.filter((s) => s.art === 'grab').length, art: 'grab', map: t.id, x: x * TILE, y: y * TILE, n };
        list.push(e);
        return e;
      };
      const used = [];
      const VAR = ['a', 'b', 'c'];
      // Gräber: Kazehana drei nebeneinander, die frühen Karten zwei, sonst einer
      const zwei = [4, 2, 17, 6, 8];
      for (const t of towns) {
        if (!frei.length) break;
        const rnd = insRng(t.id * 7919 + 101);
        if (t.id === 1) {
          const at = insGrabPlatz(w, t, 2.6, used, rnd, sperre);
          if (!at) continue;
          used.push(at);
          [-1.6, 0, 1.6].forEach((dx, i) => grab(t, at.x + dx, at.y, VAR[(i + 2) % 3], spruch(1)));
          continue;
        }
        for (let k = 0; k < (zwei.includes(t.id) ? 2 : 1) && frei.length; k++) {
          const at = insGrabPlatz(w, t, 0.9, used, rnd, sperre);
          if (!at) break;
          used.push(at);
          grab(t, at.x, at.y, VAR[(t.id + k) % 3], spruch(t.id));
        }
      }
      // Zettelpfähle in den Städten (Kazehana zwei)
      let z = 0;
      for (const t of towns) {
        const bereiche = t.id === 1 ? [[6, 12], [12.5, t.half - 3]] : [[4, Math.max(4.5, t.half - 3)]];
        for (const [r0, r1] of bereiche) {
          const at = insRing(w, t, r0, r1, sperre);
          if (!at) continue;
          w.props.push({ type: 'zettel', roof: '', x: at.x * TILE, y: at.y * TILE, rot: 0 });
          list.push({ id: 'z' + z++, art: 'zettel', map: t.id, x: at.x * TILE, y: at.y * TILE });
        }
      }
      // das Paar am Frostgipfel ganz zum Schluss: alle älteren Steine und Pfähle behalten Platz und Nummer
      const tp = towns.find((q) => q.id === INS_PAAR_KARTE);
      const at = tp && insGrabPlatz(w, tp, 1.9, used, insRng(tp.id * 7919 + 977), sperre);
      if (at) {
        used.push(at);
        INS_PAAR.forEach((e, i) => { grab(tp, at.x + (i ? 0.75 : -0.75), at.y, 'b', -1).p = i; });
      }
    } catch (e) {
      console.warn('Inschriften: Platz nicht gefunden', e);
    }
    w.inschriften = list;
    return w;
  };
}

// --- Lesen ---------------------------------------------------------------------------------------------------------
function inschriftLesen(s) {
  const p = game.player;
  if (!p || p.dead || !s) return;
  const d = insDaten(p);
  INS.ziel = null;
  if (typeof faceTowards === 'function') faceTowards(s.x, s.y);
  let inhalt;
  if (s.art === 'grab') {
    const e = (s.p != null ? INS_PAAR[s.p] : INS_GRAB[s.n]) || INS_GRAB[0];
    if (!d.g.includes(s.id)) d.g.push(s.id);
    const alle = insList().filter((q) => q.art === 'grab').length;
    inhalt = { art: 'grab', kopf: 'Hier ruht', name: e.n, rolle: e.r, satz: e.t, fuss: `Grabsteine gelesen: ${d.g.length} von ${alle}` };
  } else {
    if (!d.z.includes(s.id)) d.z.push(s.id);
    // ein Gedanke, den man noch nicht kennt (INS.naechste: feste Reihenfolge, z. B. für Aufnahmen)
    let i = INS.naechste.length ? INS.naechste.shift() : -1;
    if (!(i >= 0 && i < INS_GEDANKEN.length)) {
      const neu = INS_GEDANKEN.map((t, j) => j).filter((j) => !d.s.includes(j));
      const pool = (neu.length ? neu : INS_GEDANKEN.map((t, j) => j)).filter((j) => j !== INS.letzter);
      i = pool[Math.floor(Math.random() * pool.length)];
    }
    INS.letzter = i;
    if (!d.s.includes(i)) d.s.push(i);
    inhalt = {
      art: 'zettel', kopf: 'Ein neuer Zettel am Pfahl', satz: INS_GEDANKEN[i], sig: INS_SIG[(i * 7 + d.s.length) % INS_SIG.length],
      fuss: `Gedanken gefunden: ${d.s.length} von ${INS_GEDANKEN.length}`
    };
  }
  insKarte(s, inhalt);
  particles(s.x, s.y - 10, { count: 10, color: s.art === 'grab' ? ['#d8ecff', '#ffffff'] : ['#ffe7a8', '#ffffff'], angle: -Math.PI / 2, spread: 0.5, speed: [20, 60], life: [0.6, 1.2], size: [1.2, 2.2], jitter: 8, drag: 1.2, rankExtra: true });
  if (typeof saveGame === 'function') saveGame();
}

function insKarte(s, c) {
  insCss();
  let el = INS.karte;
  if (!el) {
    el = document.createElement('div');
    el.id = 'insKarte';
    el.hidden = true;
    el.setAttribute('role', 'dialog');
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      insZu();
    });
    document.body.appendChild(el);
    INS.karte = el;
  }
  el.className = 'ins-' + c.art;
  el.textContent = '';
  const blatt = document.createElement('div');
  blatt.className = 'ins-blatt';
  const teil = (cls, text) => {
    if (!text) return;
    const d = document.createElement('div');
    d.className = cls;
    d.textContent = text;
    blatt.appendChild(d);
  };
  teil('ins-kopf', c.kopf);
  teil('ins-name', c.name);
  teil('ins-rolle', c.rolle);
  teil('ins-satz', '„' + c.satz + '“');
  teil('ins-sig', c.sig ? '– ' + c.sig : '');
  teil('ins-fuss', c.fuss);
  teil('ins-zu', typeof input !== 'undefined' && input.touchUi ? 'Tippen zum Schließen' : 'Klicken oder Esc zum Schließen');
  el.appendChild(blatt);
  el.hidden = false;
  el.classList.remove('an');
  void el.offsetWidth; // Übergang neu starten
  el.classList.add('an');
  INS.offen = s;
  if (INS.btn) INS.btn.hidden = true;
}
function insZu() {
  INS.offen = null;
  const el = INS.karte;
  if (!el || el.hidden) return;
  el.classList.remove('an');
  setTimeout(() => { if (!INS.offen) el.hidden = true; }, 380);
}
// Esc und die Sprechen-Taste schließen die Karte (vor allen anderen Tasten-Aktionen)
window.addEventListener('keydown', (e) => {
  if (!INS.offen) return;
  const act = typeof keyAction === 'function' ? keyAction(e.code) : null;
  if (e.code === 'Escape' || act === 'interact') {
    e.preventDefault();
    e.stopImmediatePropagation();
    insZu();
  }
}, true);

// --- Antippen, Hinlaufen, F ------------------------------------------------------------------------------------------
function insSegDist(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay;
  const l = vx * vx + vy * vy || 1;
  const k = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l));
  return hyp(px - ax - k * vx, py - ay - k * vy);
}
// Inschrift unter dem Finger (Bildschirmpunkt cx/cy, Bodenpunkt wx/wy) oder null
function insAmBild(cx, cy, wx, wy) {
  const p = game.player;
  let best = null;
  let bd = Infinity;
  const a = {}, b = {}, c = {}, e = {};
  for (const s of insList()) {
    if (Math.abs(s.x - p.x) > 28 * TILE || Math.abs(s.y - p.y) > 22 * TILE) continue;
    if (typeof V3 !== 'undefined' && V3.on) {
      v3Project(s.x, s.y, 0, a);
      v3Project(s.x, s.y, s.art === 'zettel' ? 1.4 : 0.95, b);
      if (!(a.z > -1 && a.z < 1 && b.z > -1 && b.z < 1)) continue;
      v3Project(s.x + TILE, s.y, 0, c);
      v3Project(s.x, s.y + TILE, 0, e);
      const k = Math.max(10, hyp(c.x - a.x, c.y - a.y), hyp(e.x - a.x, e.y - a.y));
      const d = insSegDist(cx, cy, a.x, a.y, b.x, b.y);
      if (d < 0.45 * k + 8 && d < bd) { bd = d; best = s; }
    } else {
      const h = (s.art === 'zettel' ? 60 : 42) / (typeof TILT !== 'undefined' && TILT.on ? Math.max(0.5, TILT.cy) : 1);
      if (Math.abs(wx - s.x) > 18 || wy < s.y - h || wy > s.y + 10) continue;
      const d = hyp(wx - s.x, wy - (s.y - h / 2));
      if (d < bd) { bd = d; best = s; }
    }
  }
  return best;
}
// eingabe.js selectAt: true, wenn eine Inschrift getroffen ist (nah dran: lesen, sonst hinlaufen)
function inschriftTap(cx, cy, wx, wy) {
  const p = game.player;
  if (!p || p.dead || !insList().length) return false;
  const s = insAmBild(cx, cy, wx, wy);
  if (!s) return false;
  if (hyp(s.x - p.x, s.y - p.y) <= INS.tapReach) inschriftLesen(s);
  else {
    input.walkTo = { x: s.x, y: s.y + 0.85 * TILE };
    INS.ziel = s;
  }
  return true;
}

// je Bild (spiel.js update): angekommen → lesen; weggegangen → Karte zu; Lichtpunkte über Ungelesenem
function inschriftTick() {
  const p = game.player;
  if (!p || !game.running) return;
  const L = insList();
  if (!L.length) return;
  if (INS.ziel) {
    const s = INS.ziel;
    const d = hyp(s.x - p.x, s.y - p.y);
    if (p.dead) INS.ziel = null;
    else if (d <= 1.2 * TILE || (!input.walkTo && d <= INS.reach)) {
      input.walkTo = null;
      inschriftLesen(s);
    } else if (!input.walkTo) INS.ziel = null;
  }
  if (INS.offen && (p.dead || hyp(INS.offen.x - p.x, INS.offen.y - p.y) > INS.weg)) insZu();
  if (game.time - INS.mote < 0.5) return;
  INS.mote = game.time;
  const d = insDaten(p);
  for (const s of L) {
    if (Math.abs(s.x - p.x) > 16 * TILE || Math.abs(s.y - p.y) > 12 * TILE || insGelesen(d, s)) continue;
    const z = s.art === 'zettel';
    particles(s.x + (Math.random() - 0.5) * 12, s.y - (z ? 26 : 12), {
      count: 1, color: z ? ['#ffe7a8', '#fff6dc'] : ['#cfe6ff', '#ffffff'], angle: -Math.PI / 2, spread: 0.3,
      speed: [10, 22], life: [1.2, 1.9], size: [1.1, 1.9], drag: 0.3, jitter: 3, rankExtra: true
    });
  }
}

// Liest F (Sprechen) gerade die Inschrift s? Nur, wenn keine Person näher steht (in den Städten stehen oft Leute
// in Sprechweite neben dem Pfahl)
function insVorNpc(p, s) {
  const n = game.nearNpc;
  return !n || hyp(s.x - p.x, s.y - p.y) < dist(n, p);
}
// Sprechen (F): die Inschrift davor lesen, wenn sie näher ist als die nächste Person
if (typeof interact === 'function') {
  const _insInteract = interact;
  // eslint-disable-next-line no-global-assign
  interact = function () {
    const p = game.player;
    if (p && !p.dead && !(typeof AN !== 'undefined' && AN.phase)) {
      const s = insNah(p);
      if (s && insVorNpc(p, s)) {
        inschriftLesen(s);
        return;
      }
    }
    return _insInteract.apply(this, arguments);
  };
}

// Knopf „Lesen“ (Handy über dem Sprechen-Knopf, PC unten in der Mitte mit Taste)
function insKnopfTick() {
  // läuft schon, bevor spiel.js geladen ist (dann gibt es game noch nicht)
  if (typeof game === 'undefined' || !game) return;
  const p = game.player;
  const s = p && game.running && !p.dead && !INS.offen ? insNah(p) : null;
  if (!s && !INS.btn) return;
  const b = insKnopf();
  if (!b) return;
  if (s) {
    const touch = typeof input !== 'undefined' && input.touchUi;
    const sicht = (id) => {
      const e = document.getElementById(id);
      return !!e && !e.hidden;
    };
    const ueber = (sicht('btnTalk') && touch ? 1 : 0) + (sicht('btnAngeln') ? 1 : 0) + (sicht('btnGraben') ? 1 : 0);
    b.className = 'ins-lesen' + (touch ? ' touch-talk' : ' ins-pc');
    b.style.transform = touch ? (ueber ? `translateY(${-72 * ueber}px)` : '') : 'translateX(-50%)';
    b.style.bottom = touch ? '' : `calc(var(--edge-b, 0px) + ${104 + 34 * ueber}px)`;
    const k = touch || !insVorNpc(p, s) ? '' : typeof keyLabel === 'function' && typeof actionKey === 'function' ? keyLabel(actionKey('interact')) : 'F';
    const lab = b.querySelector('span');
    if (lab && (lab.dataset.k || '') !== k) {
      lab.dataset.k = k;
      lab.textContent = '';
      if (k) {
        const kb = document.createElement('kbd');
        kb.textContent = k;
        lab.appendChild(kb);
        lab.appendChild(document.createTextNode(' Lesen'));
      } else lab.textContent = 'Lesen';
    }
  }
  b.hidden = !s;
}
function insKnopf() {
  if (INS.btn) return INS.btn;
  const hud = document.getElementById('hud');
  if (!hud) return null;
  insCss();
  const b = document.createElement('button');
  b.type = 'button';
  b.id = 'btnLesen';
  b.className = 'ins-lesen';
  b.hidden = true;
  b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 7h17l7 7v27H13z" stroke-width="2.2"/>' +
    '<path d="M18 20h14M18 26h14M18 32h9" stroke-width="2.2" fill="none"/></svg><span>Lesen</span>';
  b.addEventListener('click', (e) => {
    e.preventDefault();
    const p = game.player;
    const s = p ? insNah(p) : null;
    if (s) inschriftLesen(s);
  });
  hud.appendChild(b);
  INS.btn = b;
  return b;
}
setInterval(insKnopfTick, 250);

let insCssDa = false;
function insCss() {
  if (insCssDa) return;
  insCssDa = true;
  const st = document.createElement('style');
  st.textContent =
    '#insKarte{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:16px;cursor:pointer;' +
    'background:radial-gradient(ellipse at center,rgba(12,9,6,.28),rgba(6,4,2,.72));opacity:0;transition:opacity .5s}' +
    '#insKarte[hidden]{display:none}#insKarte.an{opacity:1}' +
    '.ins-blatt{position:relative;width:min(460px,88vw);max-height:calc(100% - 16px);overflow:auto;box-sizing:border-box;padding:26px 30px 16px;' +
    'text-align:center;transform:rotate(var(--ins-rot,0deg)) translateY(14px) scale(.96);transition:transform .7s cubic-bezier(.2,.8,.2,1)}' +
    '#insKarte.an .ins-blatt{transform:rotate(var(--ins-rot,0deg))}' +
    '.ins-zettel .ins-blatt{--ins-rot:-1.2deg;background:linear-gradient(172deg,#f7efdc,#ebdfc2 65%,#dfcfa8);color:#3a2c1b;border-radius:3px;' +
    'box-shadow:0 18px 44px rgba(0,0,0,.55),inset 0 0 42px rgba(140,100,50,.2)}' +
    '.ins-zettel .ins-blatt::before{content:"";position:absolute;top:9px;left:50%;width:13px;height:13px;margin-left:-6px;border-radius:50%;' +
    'background:radial-gradient(circle at 35% 35%,#ff9a8a,#a3261b);box-shadow:0 2px 3px rgba(0,0,0,.4)}' +
    '.ins-grab .ins-blatt{background:linear-gradient(180deg,#928f88,#78756f 55%,#64615c);color:#f3f0ea;padding-top:46px;' +
    'border-radius:50% 50% 10px 10px/84px 84px 10px 10px;text-shadow:0 1px 0 rgba(0,0,0,.5);' +
    'box-shadow:0 20px 46px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.16),inset 0 -14px 34px rgba(0,0,0,.28)}' +
    '.ins-grab .ins-blatt::after{content:"";position:absolute;left:0;right:0;bottom:0;height:18px;border-radius:0 0 10px 10px;' +
    'background:linear-gradient(transparent,rgba(74,98,52,.5))}' +
    '.ins-blatt>div{opacity:0;transition:opacity .9s ease}#insKarte.an .ins-blatt>div{opacity:1}' +
    '.ins-kopf{font:600 12px/1.2 var(--font-display,serif);letter-spacing:.2em;text-transform:uppercase;opacity:.75}' +
    '#insKarte.an .ins-blatt>.ins-kopf{opacity:.75;transition-delay:.15s}' +
    '.ins-name{font:26px/1.15 var(--font-display,serif);margin-top:6px}#insKarte.an .ins-blatt>.ins-name{transition-delay:.4s}' +
    '.ins-rolle{font:italic 15px/1.3 Georgia,"Palatino Linotype",serif;margin-top:3px}#insKarte.an .ins-blatt>.ins-rolle{opacity:.82;transition-delay:.6s}' +
    '.ins-satz{font:italic 21px/1.45 Georgia,"Palatino Linotype",serif;margin:16px 2px 8px}' +
    '#insKarte.an .ins-blatt>.ins-satz{transition:opacity 1.5s ease;transition-delay:.95s}' +
    '.ins-sig{font:italic 15px/1.3 Georgia,"Palatino Linotype",serif;text-align:right;margin-right:6px}#insKarte.an .ins-blatt>.ins-sig{opacity:.75;transition-delay:2.1s}' +
    '.ins-fuss{margin-top:14px;font-size:12px}#insKarte.an .ins-blatt>.ins-fuss{opacity:.6;transition-delay:2.4s}' +
    '.ins-zu{margin-top:4px;font-size:11px}#insKarte.an .ins-blatt>.ins-zu{opacity:.45;transition-delay:2.6s}' +
    '@media (orientation:landscape) and (max-height:520px){.ins-blatt{padding:18px 26px 10px}.ins-grab .ins-blatt{padding-top:30px}' +
    '.ins-name{font-size:21px}.ins-satz{font-size:18px;margin:10px 2px 6px}.ins-fuss{margin-top:8px}}' +
    '.ins-lesen{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;color:#f4f0ff;cursor:pointer}' +
    '.ins-lesen svg{width:26px;height:26px;stroke:#f1ecff;fill:#e9dfc6;stroke-linecap:round;stroke-linejoin:round}' +
    '.ins-lesen svg path+path{stroke:#6c5a44}' +
    '.ins-lesen.touch-talk{background:radial-gradient(circle at 40% 35%,#6c6a8e,#2c2a40);border:2px solid var(--brass,#c9a35a)}' +
    '.ins-lesen.ins-pc{position:absolute;left:50%;flex-direction:row;gap:6px;padding:4px 12px;border-radius:14px;' +
    'background:rgba(28,26,44,.86);border:1px solid rgba(200,190,240,.45);font-size:13px;z-index:39}' +
    '.ins-lesen.ins-pc svg{width:20px;height:20px}.ins-lesen kbd{font-size:11px;padding:0 4px;border:1px solid rgba(255,255,255,.4);border-radius:3px;margin-right:2px}';
  document.head.appendChild(st);
}

// --- Aussehen ------------------------------------------------------------------------------------------------------
// 2D (Ursprung: Mitte der unteren Kante). Grabstein in drei Formen (roof: a rund, b Kreuz, c spitz), mit Sockel,
// eingemeißelten Zeilen, Moos und zwei Blumen. Zettelpfahl: Pfahl mit kleinem Dach, Brett und drei Zetteln.
if (typeof PROP_ART !== 'undefined') {
  PROP_ART.grabstein = (ctx, pr) => {
    const v = pr.roof || 'a';
    const st = '#8f8b84';
    oval(ctx, 0, -2, 15, 4.5, 'rgba(38,32,24,0.4)');
    box(ctx, -12, -6, 24, 5, 1.2, '#615d57');
    ctx.save();
    ctx.beginPath();
    if (v === 'b') {
      ctx.rect(-4, -38, 8, 33);
      ctx.rect(-11, -31, 22, 7);
    } else if (v === 'c') {
      ctx.moveTo(-9, -5); ctx.lineTo(-9, -27); ctx.lineTo(0, -36); ctx.lineTo(9, -27); ctx.lineTo(9, -5);
    } else {
      ctx.moveTo(-10, -5); ctx.lineTo(-10, -25); ctx.arc(0, -25, 10, Math.PI, 0); ctx.lineTo(10, -5);
    }
    ctx.closePath();
    ctx.fillStyle = st;
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#6f6b65';
    ctx.fillRect(4.5, -40, 8, 36);
    ctx.fillStyle = '#aaa59c';
    ctx.fillRect(-12, -40, 2.5, 36);
    ctx.fillStyle = 'rgba(80,110,60,0.55)';
    ctx.fillRect(-12, -9, 24, 4);
    ctx.restore();
    // eingemeißelte Zeilen (dunkle Rille, helle Kante darunter)
    const zeilen = v === 'b' ? [[-2.5, -20, 5]] : [[-6, -23, 12], [-5, -18, 10], [-6, -13, 12]];
    for (const [x, y, w] of zeilen) {
      ctx.fillStyle = 'rgba(44,40,36,0.6)';
      ctx.fillRect(x, y, w, 1.3);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(x, y + 1.3, w, 0.7);
    }
    oval(ctx, -7, -6, 4, 2, '#5d7a3e');
    for (const [x, c] of [[10, '#e8d36a'], [13, '#d77aa0']]) {
      ctx.fillStyle = '#4f7a35';
      ctx.fillRect(x - 0.4, -7, 0.9, 5);
      oval(ctx, x, -7.5, 1.7, 1.7, c);
    }
  };
  PROP_ART.zettel = (ctx) => {
    oval(ctx, 0, -2, 12, 3.6, 'rgba(38,32,24,0.4)');
    box(ctx, -3, -50, 6, 49, 1, '#6e4c30');
    box(ctx, 0.8, -50, 2.2, 49, 0.5, '#593d26');
    box(ctx, -12, -45, 24, 21, 1.5, '#8b6744');
    box(ctx, -12, -26, 24, 2, 0.8, '#6e5034');
    poly(ctx, [[-15, -46], [0, -55], [15, -46], [15, -43.5], [0, -52.5], [-15, -43.5]], '#4f3522');
    const blatt = (x, y, w, h, a, c) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(-w / 2 + 0.8, -h / 2 + 0.8, w, h);
      ctx.fillStyle = c;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = 'rgba(70,60,50,0.45)';
      for (let yy = -h / 2 + 3; yy < h / 2 - 1.5; yy += 2.2) ctx.fillRect(-w / 2 + 1.5, yy, w - 3, 0.6);
      ctx.restore();
      oval(ctx, x + Math.sin(a) * h * 0.4, y - h / 2 + 1.2, 1.1, 1.1, '#c0392b');
    };
    blatt(-5.5, -38, 9, 11, -0.09, '#f1e8d2');
    blatt(5, -36.5, 9, 13, 0.08, '#e9dfc6');
    blatt(-0.5, -30.5, 8, 8, 0.03, '#f7f0e1');
    oval(ctx, 5, -2.5, 2.6, 1.6, '#7d786f');
    oval(ctx, -5, -2, 2, 1.3, '#6f6a62');
  };
  if (typeof PROP_BOUNDS !== 'undefined') Object.assign(PROP_BOUNDS, {
    grabstein: { x: -18, y: -42, w: 36, h: 46 },
    zettel: { x: -18, y: -60, w: 36, h: 64 }
  });
}
// 3D: Grabstein aus verwittertem Stein (bauWrap3 wie die Statuen) auf einem Sockel, vorne die Zeilen, Moos und Blumen;
// Zettelpfahl aus Holz mit Satteldach, Brett, drei Zetteln und roten Nadeln. Vorne ist +z (Süden, zur Kamera).
if (typeof PROP3 !== 'undefined') {
  PROP3.grabstein = (b, M, pr) => {
    const v = pr.roof || 'a';
    const B = typeof bauWrap3 === 'function' ? bauWrap3(b, typeof BAU3_STATUE !== 'undefined' ? BAU3_STATUE : 0.42) : b;
    const st = '#8f8b84';
    B.add(wbox(0.64, 0.1, 0.26, 0.03), '#6a665f', { parent: M, p: [0, 0.05, 0] });
    if (v === 'b') {
      B.add(wbox(0.16, 1.0, 0.13, 0.03), st, { parent: M, p: [0, 0.6, 0], shade: 0.3 });
      B.add(wbox(0.58, 0.16, 0.13, 0.03), st, { parent: M, p: [0, 0.8, 0] });
      b.add(wbox(0.1, 0.2, 0.012, 0.004), '#4a4640', { parent: M, p: [0, 0.46, 0.068] });
    } else {
      B.add(wbox(0.5, 0.58, 0.13, 0.03), st, { parent: M, p: [0, 0.39, 0], shade: 0.3 });
      if (v === 'c') {
        B.add(geo3('insgiebel', () => {
          const g0 = new THREE.CylinderGeometry(0.29, 0.29, 0.13, 3, 1).rotateX(-Math.PI / 2);
          const g = g0.index ? g0.toNonIndexed() : g0;
          g.computeVertexNormals();
          return g;
        }), st, { parent: M, p: [0, 0.68 + 0.145, 0] });
      } else {
        B.add(geo3('insbogen', () => new THREE.CylinderGeometry(0.25, 0.25, 0.13, 14, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2)), st, { parent: M, p: [0, 0.68, 0] });
      }
      for (const [y, w] of [[0.58, 0.3], [0.48, 0.22], [0.38, 0.3]]) b.add(wbox(w, 0.026, 0.012, 0.004), '#4a4640', { parent: M, p: [0, y, 0.068] });
    }
    b.add(wbox(0.24, 0.05, 0.12, 0.02), '#5d7a3e', { parent: M, p: [-0.17, 0.12, 0.08] });
    for (const [x, z, c] of [[0.3, 0.14, '#e8d36a'], [0.37, 0.04, '#d77aa0'], [-0.33, 0.12, '#f2f0ea']]) {
      b.add(wbox(0.016, 0.15, 0.016, 0.005), '#4f7a35', { parent: M, p: [x, 0.075, z] });
      b.add(geo3('insbluete', () => new THREE.SphereGeometry(0.038, 6, 4)), c, { parent: M, p: [x, 0.16, z] });
    }
  };
  // seit dem ersten Test größer: Brett 0,84 × 0,6 mit vier hellen Zetteln (vorher wirkte der Pfahl wie eine Laterne)
  PROP3.zettel = (b, M) => {
    b.add(wbox(0.13, 1.5, 0.13, 0.03), '#6e4c30', { parent: M, p: [0, 0.75, 0], shade: 0.35 });
    b.add(wbox(0.86, 0.62, 0.06, 0.02), '#8b6744', { parent: M, p: [0, 1.06, 0.1], shade: 0.2 });
    b.add(wbox(0.9, 0.05, 0.08, 0.02), '#6e5034', { parent: M, p: [0, 0.75, 0.12] });
    b.add(wbox(0.54, 0.05, 0.3, 0.015), '#4f3522', { parent: M, p: [-0.23, 1.47, 0.08], r: [0, 0, 0.36] });
    b.add(wbox(0.54, 0.05, 0.3, 0.015), '#4f3522', { parent: M, p: [0.23, 1.47, 0.08], r: [0, 0, -0.36] });
    for (const [x, y, rz, w, h, c] of [[-0.22, 1.13, -0.08, 0.26, 0.3, '#f6eedb'], [0.15, 1.12, 0.07, 0.26, 0.33, '#efe5cc'], [-0.04, 0.92, 0.03, 0.24, 0.22, '#fbf5e8'], [0.3, 0.9, -0.05, 0.16, 0.18, '#f2e6c9']]) {
      b.add(wbox(w, h, 0.012, 0.004), c, { parent: M, p: [x, y, 0.14], r: [0, 0, rz] });
      for (let k = 0; k < 3; k++) b.add(wbox(w * 0.7, 0.012, 0.004, 0.002), '#8a7b66', { parent: M, p: [x, y + h * 0.18 - k * h * 0.18, 0.148], r: [0, 0, rz] });
      b.add(geo3('insnadel', () => new THREE.SphereGeometry(0.026, 6, 4)), '#c0392b', { parent: M, p: [x, y + h / 2 - 0.04, 0.155] });
    }
    b.add(geo3('inskiesel', () => new THREE.DodecahedronGeometry(0.07, 0)), '#7d786f', { parent: M, p: [0.11, 0.03, 0.07], s: [1, 0.6, 1] });
    b.add(geo3('inskiesel', () => new THREE.DodecahedronGeometry(0.07, 0)), '#6f6a62', { parent: M, p: [-0.1, 0.03, -0.05], s: [0.8, 0.5, 0.9] });
  };
}
if (typeof PROP_CASTER3 !== 'undefined') {
  PROP_CASTER3.grabstein = [0.35, 0.34, 0.24];
  PROP_CASTER3.zettel = [0.65, 0.45, 0.22];
}
