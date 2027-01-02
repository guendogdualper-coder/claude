// Service Worker: speichert das Spiel auf dem Gerät, damit es auch ohne Internet startet.
// Bei jeder neuen Version VERSION erhöhen, dann holen sich installierte Apps die neuen Dateien.
const VERSION = 'seelenstein-v558';
// Klänge und Musik (snd/, seit 14.8) liegen in einem eigenen Speicher, der Versionswechsel übersteht: einmal geladen,
// sind sie offline da und werden nach einem Update nicht neu heruntergeladen. Große Musikdateien stehen bewusst
// nicht in FILES (kein Vorabladen beim Installieren), sie kommen erst, wenn das Spiel sie braucht.
const KLANG = 'seelenstein-klang-1';
// seit 15.95: Komplett-Download (js/komplett-download.js, docs/komplett-download.md). Bilder, Wörterbücher und alles
// andere außerhalb von FILES liegen in einem eigenen Speicher, der Versionswechsel ebenfalls übersteht. Die Seite füllt
// ihn (und KLANG) selbst nach komplett-liste.json, nach einem Update nur Geänderte; der Worker nimmt daraus Bilder und
// alles, was ohne Netz fehlt.
const DATEN = 'seelenstein-daten-1';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'css/schriften.css', 'fonts/alegreya-sans-400-latin-ext.woff2', 'fonts/alegreya-sans-400-latin-lnum.woff2', 'fonts/alegreya-sans-500-latin-ext.woff2', 'fonts/alegreya-sans-500-latin-lnum.woff2', 'fonts/alegreya-sans-700-latin-ext.woff2', 'fonts/alegreya-sans-700-latin-lnum.woff2', 'fonts/alegreya-sans-800-latin-ext.woff2', 'fonts/alegreya-sans-800-latin-lnum.woff2', 'fonts/marcellus-sc-400-latin-ext.woff2', 'fonts/marcellus-sc-400-latin.woff2',
  'css/seltenheit.css',
  'css/handel.css',
  'css/titel.css',
  'js/laden.js',
  'js/sprache.js',
  'js/titel.js',
  // Wörterbücher (js/sprachen/*.js) stehen bewusst nicht hier: jedes Gerät lädt nur seine Sprache und legt sie beim ersten Laden
  // in den Speicher; beim Wechsel der Version ziehen sie mit um (worteMitnehmen)
  'js/daten/klassen.js',
  'js/daten/rangnamen.js',
  'js/daten/monster.js',
  'js/daten/schattenmonster.js',
  'js/daten/instanzen.js',
  'js/daten/zonen.js',
  'js/daten/stadtformen.js',
  'js/daten/gegenstaende.js',
  'js/daten/quests.js',
  'js/daten/geschichte.js',
  'js/welt.js',
  'js/spieler.js',
  'js/kampf.js',
  'js/effekte.js',
  'js/gegner.js',
  'js/npcreiter.js',
  'js/ausruestung.js',
  'js/symbole-vorrat.js',
  'js/figuren.js',
  'js/umgebung.js',
  'js/wind2d.js',
  'js/klang.js',
  'snd/tier-deer.mp3',
  'snd/tier-dog.mp3',
  'snd/tier-fox.mp3',
  'snd/tier-hyena.mp3',
  'snd/tier-horse.mp3',
  'js/klang-aufnahmen.js',
  'js/klang-welt.js',
  'js/daten/klang-dateien.js',
  'js/klang-dateien.js',
  'js/musik.js',
  'js/musik-lieder.js',
  'js/optionen.js',
  'js/fertigkeiten.js',
  'js/ultimativ.js',
  'js/zeichnen.js',
  'js/pixel2d.js',
  'js/pixeldeko.js',
  'js/lastschutz.js',
  'js/waermeschutz.js',
  'js/three.min.js',
  'js/kartenladen.js',
  'js/drei-kern.js',
  'js/blender-modelle.js', // (fehlte hier bis 17.01: nach einem Update ohne Internet standen die Monster ohne Körper da)
  'js/grafik-plus.js',
  'js/drei-welt.js',
  'js/drei-figuren.js',
  'js/drei-ausruestung.js',
  'js/drei-haut.js',
  'js/drei-bewegung.js',
  'js/drei-wolf.js',
  'js/drei-katze.js',
  'js/drei-baer.js',
  'js/drei-keiler.js',
  'js/drei-hirsch.js',
  'js/drei-mammut.js',
  'js/drei-flugdrache.js',
  'js/drei-greif.js',
  'js/drei-mensch.js',
  'js/drei-spinne.js',
  'js/drei-schlange.js',
  'js/drei-geist.js',
  'js/drei-tiere.js',
  'js/brocken3d.js',
  'js/drei-drache.js',
  'js/teufel.js',
  'js/drei-fx.js',
  'js/geisterdrache.js',
  'js/drei-grossdrache.js',
  'js/drei-grossdrache-gang.js',
  'js/aelvyr.js',
  'js/bosse3d.js',
  'js/bosse3d-koerper.js',
  'js/bosse3d-tiere.js',
  'js/bosse3d-gewand.js',
  'js/bosse3d-naga.js',
  'js/bosse3d-modelle.js',
  'js/bosse3d-modelle2.js',
  'js/bosse3d-modelle3.js',
  'js/mobs3d.js', 'js/mobs3d-horden.js', 'js/mobs3d-skelette.js', 'js/mobs3d-kriecher.js', 'js/mobs3d-nagas.js', 'js/mobs3d-spinnen.js', 'js/mobs3d-kraken.js', 'js/mobs3d-skorpione.js', 'js/mobs3d-geister.js', 'js/mobs3d-harpyien.js', 'js/mobs3d-drachen.js', 'js/mobs3d-greife.js', 'js/mobs3d-tiere.js', 'js/mobs3d-wildtiere.js', 'js/mobs3d-menschen.js',
  'js/kartenformen.js',
  'js/wahrzeichen.js',
  'js/wahrzeichen2d.js',
  'js/mobs2d-daten.js',
  'js/mobs2d.js',
  'js/tod2d.js',
  'js/kartenrand.js',
  'js/kartenluecken.js',
  'js/karte82.js',
  'js/daten/kartenformen.js',
  'js/magier.js',
  'js/eisstrahl.js',
  'js/elementkreis.js',
  'js/nekro-totenruf.js',
  'js/seelenernte.js',
  'js/endboss.js',
  'js/hoellenthron.js',
  'js/magier-neu.js',
  'js/erdbeben.js',
  'js/bodenspuren.js',
  'js/nekro-neu.js',
  'js/nekro-diener.js',
  'js/rang-fx.js',
  'js/rang2d.js',
  'js/legendaura.js',
  'js/seltenheit.js',
  'js/klassensegen.js',
  'js/ninja-fx.js',
  'js/heiler-fx.js',
  'js/hud-layout.js',
  'js/magier-symbole.js',
  'js/symbol-kunst.js',
  'js/symbole-krieger.js',
  'js/symbole-ninja.js',
  'js/symbole-schamane.js',
  'js/symbole-nekromant.js',
  'js/symbole-magier.js',
  'js/symbole-magier2.js',
  'js/symbole-magier3.js',
  'js/feuerfeld.js',
  'js/pixelfx.js',
  'js/flammenwoge.js',
  'js/klingenkreuz.js',
  'js/aderlass.js',
  'js/klingenbogen.js',
  'js/fernninja.js',
  'js/mobs3d-geschosse.js',
  'js/koerperaura.js',
  'js/schneesturm.js',
  'js/frostgefaengnis.js',
  'js/sturmgericht.js',
  'js/donnerkeile.js',
  'js/symbole-nekro2.js',
  'js/oberflaeche.js',
  'js/quests.js',
  'js/dungeon-wandern.js',
  'js/karte.js',
  'js/karte80.js',
  'js/schattenwelt.js',
  'js/karte81.js',
  'js/teleportsteine.js',
  'js/werbung.js',
  'js/tagesbelohnung.js',
  'js/eingabe.js',
  'js/tasten.js',
  'js/autoangriff.js',
  'js/tipps.js',
  'js/questfenster.js',
  'js/geschichte.js',
  'js/tag-nacht.js',
  'js/daten/nachtmonster.js',
  'js/daten/weltbosse.js',
  'js/netz-signal.js',
  'js/netz.js',
  'js/rechnen.js',
  'js/umzug.js',
  'js/waechter.js',
  'js/konto-config.js',
  'js/konto.js',
  'js/konto-loeschen.js',
  'js/handel-db.js',
  'js/handel-ware.js',
  'js/kontolager.js',
  'js/sozial-freischalten.js',
  'js/post.js',
  'js/auktionshaus.js',
  'js/handel-npc.js',
  'js/gemeinschaft.js',
  'js/interaktion.js',
  'js/spielerschutz.js',
  'js/bewerten.js',
  'js/neustart.js',
  'js/gruppe.js',
  'js/gruppenfinder.js',
  'js/instanzen.js',
  'js/instanzen82.js',
  'js/herausforderung.js',
  'js/turnierarena.js',
  'js/schadensmeter.js',
  'js/fertigkeit-vorschau.js',
  'js/bestenliste.js',
  'js/seiten.js',
  'js/daten/ratgeber-wissen.js',
  'js/ratgeber.js',
  'js/teilewandler.js',
  'js/erfahrungsring.js',
  'js/stadtschmuck.js',
  'js/inschriften.js', // seit 16.17: Grabsteine und Zettel mit Sätzen
  'js/schmuckplatz.js',
  'js/schmuckordnung.js',
  'js/klassensets.js',
  'js/turm.js',
  'js/endgame80.js',
  'js/bossangriffe.js',
  'js/bossangriffe-bosse.js',
  'js/kharzul.js',
  'js/tribuene.js',
  'js/tribuene-bild.js',
  'js/turmfinale.js',
  'js/seelenstufen.js',
  'js/tagesauftraege.js',
  'js/weltboss.js',
  'js/pechschutz.js',
  'js/schwierigkeit.js',
  'js/juwelen.js',
  'js/erfolge.js',
  'js/ereignisse.js',
  'js/arena-bots.js',
  'js/begleiter.js',
  'js/benachrichtigung.js',
  'js/garderobe.js',
  'js/haustiere.js',
  'js/emotes.js',
  'js/risslauf.js',
  'js/stadtangriff.js',
  'js/gilden-inhalte.js',
  'js/angeln.js',
  'js/kochen.js',
  'js/monsterbuch.js', // seit 16.06: Monsterbuch
  'js/schatzkarten.js', // seit 16.07: Schatzkarten
  'js/expeditionen.js', // seit 16.08: Haustier-Expeditionen
  'js/meisterpruefung.js', // seit 16.09: Meisterprüfung je Weg
  'js/bossansturm.js', // seit 16.10: Boss-Ansturm
  'js/ruf.js', // seit 16.11: Ruf bei den vier Lagern
  'js/zuhause.js', // seit 16.45: Eigenes Zuhause
  'js/zuhause-baustoff.js', // seit 16.60: Baustoffe je Stufe und Farben der Mainbase (3D und 2D)
  'js/zuhause-grund.js', // seit 16.57: eigenes Grundstück – Land, Boden, Haus, alle baubaren Stücke, Spielstand
  'js/zuhause-bau.js', // seit 16.50: neue Saaten und Schmuck
  'js/zuhause-baukasten.js', // seit 16.57: Baukasten – Werkzeuge, Gesten, gerade Linien, Rückgängig, Anleitung
  'js/zuhause-bauansicht.js', // seit 16.57: Baukasten – Leiste, Bilder der Stücke, Markierungen in 3D und 2D
  'js/zuhause-ueberfall.js', // seit 16.51: Mauern, Tore und Überfälle in Wellen; seit 16.52 Türme, Schaden, Reparatur; seit 16.53 Frost, Feuer, Wasserspender
  'js/zuhause-tuerme.js', // seit 16.54: Aussehen der Mauern, Tore und Türme in 3D, Bodenschatten
  'js/zuhause-feinwerk.js', // seit 16.62: Feinheiten daheim – Mauersteine, Efeu, Dachziegel, Wiese, Garten, Kochstelle, Rauch
  'js/zuhause-glanz.js', // seit 16.69: goldene Steine, Funken und Klang beim Verbessern
  'js/zuhause-turmkraft.js', // seit 16.54: Turm-Fähigkeiten, Geschosse, Armbrust, Fahnen, Torflügel
  'js/zuhause-besatzung.js', // seit 16.62: Figuren der Turmbesatzung, von Hand gebaut
  'js/zuhause-turmwache.js', // seit 16.60: Haltung und Bewegung der Turmbesatzung
  'js/zuhause-tuerme2d.js', // seit 16.54: Mauern, Tore und Türme in der 2D-Ansicht
  'js/zuhause-samen.js', // seit 16.54: Samen, Gärtnerin mit Samenstand
  'js/zuhause-pflanzen.js', // seit 16.54: Pflanzen in den Beeten (3D und 2D)
  'js/zuhause-karte.js', // seit 16.57: kleine und große Karte vom eigenen Land
  'js/zuhause-ausbau.js', // seit 16.59: Mainbase mit Stufen, Bauzeiten, Goldmine, Wasserblöcke, Karte beim Antippen
  'js/zuhause-werk.js', // seit 16.59: Aussehen von Mainbase je Stufe, Goldmine, Wasserblock, Gerüst und Beeten (3D und 2D)
  'js/zuhause-handy.js', // seit 16.61: Zuhause auf dem Handy – aufgeräumte Anzeige, Tasten beim Antippen
  'js/zuhause-laden.js', // seit 16.61: Bauladen mit Abteilungen (Ressourcen, Verteidigung …) und großen Karten
  'js/zuhause-goldmine.js', // seit 16.61: Goldmine neu – Fels mit Goldadern, Förderturm, Winde, Lore, Goldkiste
  'js/zuhause-bauhof.js', // seit 16.63: Gerüst mit Bühne und Kran, Bauhof (Sägebock, Mauerstück, Amboss, Holz, Mörtel, Plantisch)
  'js/zuhause-bauleute.js', 'js/zuhause-bauleute2d.js', // seit 16.63: kleine Bauarbeiter an jeder Baustelle (3D und 2D)
  'js/zuhause-umstellen.js', // seit 16.64: „Umstellen“ – nur das eine Stück hängt am Zeiger, ohne Baumenü
  'js/zuhause-wellen.js', // seit 16.65: Wellen aussuchen und selbst starten, Horden, Lohn
  'js/zuhause-fluessig.js', // seit 16.65: Gegner, Geschosse und Stimmen einer Welle vorab bauen und laden
  'js/zuhause-drehen.js', // seit 16.66: Drehen – Beete längs, Bilder von der Seite und von hinten in 2D
  'js/zuhause-turmneu.js', 'js/zuhause-turmwesen.js', // seit 16.67: Gewitter-, Golem-, Drachen- und Seelenturm – Türme und Figuren
  'js/zuhause-turmzauber.js', 'js/zuhause-turmneu2d.js', // seit 16.67: Blitze, Felsen, Feuer und Strahl der neuen Türme; 2D-Ansicht
  'js/zuhause-hof.js', 'js/zuhause-hoftiere.js', 'js/zuhause-hofwerk.js', 'js/zuhause-hof2d.js', // seit 16.68: Bauernhof mit Hühnern, Bienen und Kühen
  'js/zuhause-presse.js', 'js/zuhause-saft.js', // seit 16.68: Saftpresse, neun Säfte und fünf Gerichte mit einer Stunde Wirkung
  'js/zuhause-sterne.js', 'js/zuhause-aufgaben.js', // seit 17.07: Sterne je Welle mit Truhen, drei Tagesaufgaben für zu Hause
  'js/peerjs.min.js',
  'js/nativ.js',
  'js/spiel.js',
  'js/einfuehrung.js',
  'js/lernauftraege.js',
  'js/retten.js',
  'js/komplett-download.js', // seit 15.95: Komplett-Download
  'datenschutz.html',
  'konto-loeschen.html', 'regeln.html',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  // seit 14.67: Vorschaubilder der Drachenfarben beim Stallmeister (tools/drache-farbbilder.js)
  'bilder/drache-rot.webp',
  'bilder/zeiger.svg',
  'bilder/zeiger-hand.svg',
  'bilder/zeiger-greif.svg',
  'bilder/drache-blau.webp',
  'bilder/drache-schwarz.webp',
  'bilder/drache-weiss.webp',
  'bilder/lade-licht.webp',
  'bilder/lade-schatten.webp',
  // seit 15.46: Bilder des Titelbildschirms (die 4K-Fassung lädt erst bei Bedarf)
  'bilder/titel.webp',
  'bilder/titel-hoch.webp',
  // seit 15.93: Porträts der Haustiere aus ihren 3D-Modellen (tools/haustier-bilder.js), je Tier mit dunkler Silhouette
  ...['igelchen', 'fuchsjunges', 'eulenkueken', 'laternenkaefer', 'kristallgeist', 'schneehase', 'pilzling', 'glutsalamander',
    'mondmotte', 'wolkenschaf', 'mini_ignar', 'mini_tarkon', 'mini_morrak', 'mini_varnhal', 'mini_aurun', 'mini_morvath',
    'mini_helyra', 'sonnenjunges'].flatMap((id) => [`bilder/haustiere/${id}.webp`, `bilder/haustiere/${id}-d.webp`])
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    worteMitnehmen().catch(() => {})
      .then(() => caches.keys())
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== KLANG && k !== DATEN).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// seit 17.01: Wörterbücher aus dem Speicher der alten Version übernehmen. Sie stehen nicht in FILES und kamen sonst erst
// beim nächsten Start mit Internet wieder hinein – wer gleich nach einem Update ohne Internet startete, spielte auf Deutsch.
async function worteMitnehmen() {
  const neu = await caches.open(VERSION);
  for (const k of await caches.keys()) {
    if (k === VERSION || k === KLANG || k === DATEN) continue;
    const alt = await caches.open(k);
    for (const req of await alt.keys()) {
      if (!new URL(req.url).pathname.includes('/js/sprachen/') || (await neu.match(req))) continue;
      const res = await alt.match(req);
      if (res) await neu.put(req, res);
    }
  }
}

// Erst aus dem Netz laden, damit Updates sofort ankommen. Ohne Internet aus dem Speicher.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // seit 15.95: Der Komplett-Download holt seine Dateien selbst am Speicher vorbei (Kopfzeile x-seelenstein-vorrat)
  if (e.request.headers.has('x-seelenstein-vorrat')) return;
  const sameOrigin = new URL(e.request.url).origin === self.location.origin;
  // das Wiki (seit 11.9) läuft am Spiel-Speicher vorbei: viele Bilder, die das Spiel nicht braucht
  if (sameOrigin && new URL(e.request.url).pathname.includes('/wiki/')) return;
  // seelenstein.online/discord: immer frisch vom Netz, sonst führt der Knopf auf eine alte Einladung
  if (sameOrigin && new URL(e.request.url).pathname.includes('/discord/')) return;
  // Videos (Werbepause, seit 15.72) direkt vom Netz: Safari lädt sie in Stücken (Range), der Speicher hilft da nicht
  if (sameOrigin && new URL(e.request.url).pathname.includes('/video/')) return;
  if (sameOrigin && new URL(e.request.url).pathname.includes('/snd/')) {
    e.respondWith(klang(e));
    return;
  }
  // seit 15.84: fremde Adressen (Firebase mit ?auth=…, Werbung, Broker) gehen am Speicher vorbei – vorher landete jede
  // Antwort samt Zugangsschlüssel in der Adresse im Speicher des Geräts
  if (!sameOrigin) return;
  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      // seit 15.95: Bilder aus dem Komplett-Download gleich aus dem Speicher – im Spiel lädt dann nichts nach
      const bild = new URL(e.request.url).pathname.includes('/bilder/') && (await vorratGilt()) && (await ausDaten(e.request));
      if (bild) return bild;
      try {
        const res = await fetch(new Request(e.request.url, { cache: 'no-cache' }));
        // seit 15.84 nur vollständige eigene Antworten. Abfragen wählen im Spiel keine andere Datei: Die Seite selbst
        // (?quelle=…, ?server=…&kanal=…) liegt unter ihrer Adresse ohne Abfrage; Dateien mit Abfrage (die Prüfung auf eine
        // neue Version, js/spiel.js?v=Zeit) kommen gar nicht in den Speicher – vorher legte jede Prüfung einen neuen Eintrag
        // an. Gesucht wird ohnehin mit ignoreSearch.
        const key = new URL(e.request.url);
        if (res.ok && res.type === 'basic' && (!key.search || e.request.mode === 'navigate')) {
          key.search = '';
          key.hash = '';
          cache.put(key.href, res.clone());
        }
        return res;
      } catch {
        // (seit 15.95 auch aus dem Speicher des Komplett-Downloads)
        const cached = (await cache.match(e.request, { ignoreSearch: true })) || (await ausDaten(e.request));
        return cached || Response.error();
      }
    })
  );
});

// Klänge und Musik: aus dem Speicher, wenn vorhanden (schnell, offline), und einmal je Sitzung im Hintergrund
// nachsehen, ob es eine neue Fassung gibt. Fehlt eine Datei offline, antwortet der Worker mit 204 (leer):
// das Spiel nimmt dann still den im Browser erzeugten Klang, ohne Fehlermeldung.
const klangGeprueft = new Set();
async function klang(e) {
  const url = e.request.url.split('#')[0];
  const cache = await caches.open(KLANG);
  const hit = (await cache.match(url, { ignoreSearch: true })) || (await caches.match(url, { ignoreSearch: true }));
  const holen = () => fetch(new Request(url, { cache: 'no-cache' })).then((res) => {
    if (res.ok && res.status === 200) {
      // (seit 15.95 mit Vergleich der Prüfsumme; der Worker bleibt wach, bis abgelegt ist)
      const ablegen = klangAblegen(cache, url, res.clone());
      try { e.waitUntil(ablegen); } catch { /* Ereignis schon vorbei */ }
    }
    return res;
  });
  if (hit) {
    // seit 15.95: ausdrücklich frisch verlangt (Musik in veralteter Fassung, klang-dateien.js): erst aus dem Netz
    if (e.request.cache === 'reload') return holen().then((r) => (r.ok ? r : hit), () => hit);
    // seit 15.95: Dateien des Komplett-Downloads (Kopfzeile x-vorrat-hash) hält js/komplett-download.js nach
    // komplett-liste.json aktuell – kein Nachsehen im Hintergrund, im Spiel lädt dann nichts nach
    if (!klangGeprueft.has(url) && !(hit.headers.has('x-vorrat-hash') && (await vorratGilt()))) {
      klangGeprueft.add(url);
      e.waitUntil(holen().catch(() => {}));
    }
    return hit;
  }
  try {
    return await holen();
  } catch {
    return new Response(null, { status: 204, statusText: 'offline' });
  }
}

// seit 15.95: Klang aus dem Netz in KLANG ablegen. Liegt dort schon dieselbe Datei aus dem Komplett-Download (gleiche
// Prüfsumme wie in x-vorrat-hash), bleibt der Eintrag, wie er ist. Sonst verlöre er beim Nachsehen seine Prüfsumme –
// nach jedem Update, solange der Merkzettel noch nicht zur neuen VERSION passt – und würde danach in jeder Sitzung
// wieder im Netz nachgesehen. Eine andere Fassung aus dem Netz ersetzt ihn wie bisher (ohne Prüfsumme; der nächste
// Abgleich der Seite prüft sie).
async function klangAblegen(cache, url, res) {
  try {
    const alt = await cache.match(url);
    const h = alt && alt.headers.get('x-vorrat-hash');
    if (h && h === (await pruefsumme(await res.clone().arrayBuffer()))) return;
  } catch { /* ohne Prüfsumme (kein WebCrypto): wie bisher ablegen */ }
  return cache.put(url, res).catch(() => {});
}

// seit 15.95: Prüfsumme wie tools/komplett-liste.js und js/komplett-download.js (SHA-256, die ersten 16 Zeichen)
async function pruefsumme(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  let s = '';
  for (let i = 0; i < 8; i++) s += d[i].toString(16).padStart(2, '0');
  return s;
}

// seit 15.95: Datei aus dem Speicher des Komplett-Downloads (DATEN); ohne diesen Speicher (Browser ohne Download) leer
function ausDaten(req) {
  return caches.match(req, { cacheName: DATEN, ignoreSearch: true }).catch(() => undefined);
}

// seit 15.95: Gilt der Komplett-Download für diese Fassung? Nach jedem Abgleich mit komplett-liste.json legt die Seite
// den Merkzettel „komplett-stand“ in DATEN (Kopfzeile x-vorrat-sw = VERSION aus der Liste). Passt er nicht zu VERSION
// (Liste beim Release vergessen, Update noch nicht abgeglichen, Speicher voll und DATEN gelöscht), gilt das bisherige
// Verhalten: Bilder aus dem Netz, Klänge einmal je Sitzung nachsehen. (Ein Nachschlagen mit genauer Adresse, je Bild
// und Klang höchstens einmal je Sitzung.)
function vorratGilt() {
  const zettel = new URL('komplett-stand', self.registration.scope).href;
  return caches.match(zettel, { cacheName: DATEN }).then((r) => !!r && r.headers.get('x-vorrat-sw') === VERSION, () => false);
}
