'use strict';
// Komplett-Download (seit 15.95, docs/komplett-download.md): In den Apps (iPhone/iPad, Android, Windows) liegen alle
// Spieldaten auf dem Gerät – Klänge, Musik, Bilder, Wörterbücher –, damit im Spiel nichts nachlädt, vor allem keine
// Klänge in großen Kämpfen. Einmal beim ersten Start alles, nach einem Update nur, was sich geändert hat. Im Browser
// bleibt es wie bisher (Laden bei Bedarf); dort gibt es dasselbe über Einstellungen → Audio → „Alles herunterladen“.
//
// Grundlage ist komplett-liste.json (tools/komplett-liste.js, bei jedem Release neu): jede Datei mit Größe und Prüfsumme
// (SHA-256, 16 Zeichen). Geladen wird am Service Worker vorbei (Kopfzeile x-seelenstein-vorrat); jede Datei kommt mit
// der Prüfsumme ihres Inhalts (Kopfzeile x-vorrat-hash) in die Speicher des Service Workers: Klänge und Musik in KLANG
// (wie bisher getrennt vom Speicher der Version), Bilder, Wörterbücher und den Rest in DATEN. Beide überstehen
// Versionswechsel. Was in FILES steht (Skripte, Stile, Seiten), speichert der Service Worker beim Installieren ohnehin
// (in der Liste mit einer 1 markiert) – das lädt der Download nicht noch einmal.
//
// Die Arbeit (Liste, Abgleich, Laden, Prüfsummen) macht ein eigener Hintergrund-Faden (Web Worker mit dieser Datei),
// damit das Bild des Spiels nie darauf wartet; ohne Worker ersatzweise die Seite selbst (kdKern läuft in beiden).
// Ablauf (Apps bei jedem Start, Browser nur nach „Alles herunterladen“):
//   1. Liste holen (rund 25 KB). Gleicher „stand“ wie beim letzten vollständigen Lauf (der übliche Start; ein Update
//      nur an Skripten ändert den Stand nicht): nur nachsehen, ob jede Datei noch mit Prüfsumme im Speicher liegt –
//      ohne Netz, ohne Löschen, 50–70 ms am PC im Hintergrund-Faden. Meist ist dann nichts zu tun.
//   2. Abgleich: jede Datei im Speicher mit der Prüfsumme der Liste vergleichen. Veraltete löschen; Einträge ohne
//      Prüfsumme (früher bei Bedarf geladen) selbst prüfen und übernehmen, statt sie neu zu laden. Danach kommt der
//      Merkzettel „komplett-stand“ in DATEN (Kopfzeile x-vorrat-sw = VERSION aus der Liste): Erst damit nimmt der
//      Service Worker Bilder zuerst aus dem Speicher und sieht bei Klängen nicht mehr nach (sw.js vorratGilt). Passt
//      VERSION nicht (Liste beim Release vergessen), bleibt dort das bisherige Verhalten – nie veraltete Dateien.
//   3. Fehlende laden: zuerst die Kampfklänge, dann Bilder, Tierlaute, Musik, Wörterbücher; vor dem Spiel drei Dateien
//      gleichzeitig, im laufenden Spiel eine nach der anderen mit kleinen Pausen. Weicht eine Datei von der Liste ab
//      (Zwischenspeicher, CDN), wird sie einmal am Zwischenspeicher vorbei neu geholt.
// Fortsetzen: Bricht es ab (App geschlossen, kein Netz), sind alle fertigen Dateien schon gespeichert; der nächste
// Start (oder „wieder online“) lädt nur den Rest. Eine halbe Datei wird nie gespeichert.
// Anzeige „Spieldaten werden geladen … 45 % · 18 von 43 MB“ im Titelbildschirm, sonst im Startbildschirm – nie über dem
// laufenden Spiel und erst ab 2 MB (kleine Updates laufen still). Ohne Netz oder bei Fehlern wartet nichts.
// Speicher voll (vorher geschätzt oder beim Schreiben): kurze Meldung, DATEN wird gelöscht (samt Merkzettel), damit
// gilt wieder Laden bei Bedarf wie im Browser. Neuer Versuch erst bei neuem Stand, nach drei Tagen oder von Hand.
// Danach (oder ohne Netz, wenn schon einmal alles da war): Kampfklänge vorab dekodieren (sfxFiles.vorab,
// klang-dateien.js), ohne auf die erste Berührung zu warten.

const KD = {
  key: 'seelenstein.komplett', // Gerät: { an (Browser: eingeschaltet), stand (letzter vollständiger), bytes, voll }
  liste: 'komplett-liste.json',
  zettel: 'komplett-stand',
  kopf: 'x-seelenstein-vorrat',
  zeigenAb: 2 * 1048576, // Anzeige im Titel erst ab so vielen Bytes
  vollPause: 3 * 864e5, // nach „Speicher voll“ so lange kein neuer Versuch (außer neuer Stand oder von Hand)
  skript: 'js/komplett-download.js', // für den Worker (beim Laden aus document.currentScript)
  zustand: 'aus', // aus | pruefen | laden | fertig | pause | voll
  grund: '', // bei pause: 'netz' oder 'hand'
  app: false,
  L: null, // Kopf der Liste (ohne Dateien): version, sw, stand, laden, speicher
  lauf: 0, // Nummer des laufenden Durchgangs (Anhalten beendet ältere)
  laeuft: false,
  arbeiter: undefined, // Worker (null: keiner, dann auf der Seite)
  imSpiel: false, // dem Worker zuletzt gemeldet
  gesamt: 0, // Bytes für die Anzeige
  geladen: 0,
  zeigen: false, // Anzeige im Titel/Startbildschirm für diesen Durchgang
  update: false, // „aktualisiert“ statt „geladen“
  meldung: '', // kurze Meldung (fertig, Speicher voll, kein Netz) im Titel/Startbildschirm
  meldungBis: 0,
  takt: 0, // Zeitgeber der Anzeige
  optArt: '' // zuletzt gezeichnete Knöpfe in den Einstellungen
};

const kdWarte = (ms) => new Promise((r) => setTimeout(r, ms));
const kdFehler = (art, status) => Object.assign(new Error(art), { art, status });
const kdIstVoll = (e) => !!e && (e.art === 'voll' || e.name === 'QuotaExceededError' || e.code === 22 || /quota/i.test(String(e.message || '')));

// =====================================================================================================================
// Kern: läuft im Worker (oder ersatzweise auf der Seite). Nur fetch, caches, crypto – kein document, kein localStorage.
// =====================================================================================================================

// Prüfsumme wie tools/komplett-liste.js (SHA-256, erste 16 Zeichen); ohne WebCrypto null (dann zählt nur die Größe)
async function kdHash(buf) {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return null;
    const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
    let s = '';
    for (let i = 0; i < 8; i++) s += d[i].toString(16).padStart(2, '0');
    return s;
  } catch (e) {
    return null;
  }
}

// Datei holen, am Service Worker vorbei; Zeitgrenze für Antwort und Inhalt (langsames Netz: großzügig)
async function kdHol(url, modus, ms) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctl ? setTimeout(() => ctl.abort(), ms) : 0;
  try {
    let r;
    try {
      r = await fetch(url, { cache: modus, credentials: 'same-origin', headers: { [KD.kopf]: '1' }, signal: ctl ? ctl.signal : undefined });
    } catch (e) {
      throw kdFehler('netz');
    }
    if (!r.ok || r.status !== 200) throw kdFehler('http', r.status);
    let buf;
    try {
      buf = await r.arrayBuffer();
    } catch (e) {
      throw kdFehler('netz');
    }
    return { buf, typ: r.headers.get('content-type') || '' };
  } finally {
    clearTimeout(t);
  }
}

// Liste holen – wie die Prüfung auf eine neue Version (spiel.js) an allen Zwischenspeichern vorbei
async function kdListeHolen(basis) {
  const { buf } = await kdHol(new URL(KD.liste, basis).href + '?t=' + Date.now(), 'no-store', 15000);
  let L = null;
  try { L = JSON.parse(new TextDecoder().decode(buf)); } catch (e) { /* kaputt */ }
  if (!L || !L.dateien || !L.speicher || !L.speicher.klang || !L.speicher.daten || !L.stand) throw kdFehler('netz');
  return L;
}

// Datei mit Prüfsumme in den Speicher legen; Speicher voll → Fehler „voll“
async function kdPut(cache, url, buf, typ, hash) {
  const h = { 'x-vorrat-hash': hash };
  if (typ) h['content-type'] = typ;
  try {
    await cache.put(url, new Response(buf, { status: 200, headers: h }));
  } catch (e) {
    throw kdIstVoll(e) ? kdFehler('voll') : e;
  }
}

// Einträge der Liste, die der Download selbst lädt (ohne die 1: die speichert der Service Worker). Die 2 steht an den
// Bildern der 2D-Monster (seit 16.91): die lädt er nur, wenn in der 2D-Ansicht gespielt wird (zwei)
const kdEigene = (L, zwei) => Object.keys(L.dateien).filter((p) => !L.dateien[p][2] || (zwei && L.dateien[p][2] === 2));

// Abgleich mit der Liste: Was fehlt, was ist veraltet? Liefert den Plan zum Laden (null: Durchgang abgebrochen).
// Neuer Stand (erster Lauf, Update): Einträge mit anderer Prüfsumme und Dateien, die nicht mehr in der Liste stehen,
// werden gelöscht. leicht (gleicher Stand wie beim letzten vollständigen Lauf – der übliche Start): nur nachsehen, ob
// jede Datei noch mit Prüfsumme daliegt, nichts löschen. Der Browser kann Speicher unter Druck leeren, und ein Service
// Worker vor 15.95 ersetzte beim Nachsehen Einträge durch solche ohne Prüfsumme; das Zählen der Einträge übersah eine
// fehlende Datei (50–70 ms für 183 Dateien am PC statt 8 ms, im Hintergrund-Faden). Eine Datei, die mit einer anderen
// Prüfsumme gespeichert ist (der Server liefert etwas anderes als die Liste, z. B. Liste beim Release vergessen), bleibt
// dabei liegen – sonst lüde jeder Start sie neu.
async function kdAbgleich(L, url, abbruch, leicht, zwei) {
  const K = await caches.open(L.speicher.klang);
  const D = await caches.open(L.speicher.daten);
  const eigene = kdEigene(L, zwei);
  const plan = [];
  for (let i = 0; i < eigene.length; i += 24) {
    if (abbruch()) return null;
    await Promise.all(eigene.slice(i, i + 24).map(async (p) => {
      const [bytes, hash] = L.dateien[p];
      const klang = p.startsWith('snd/');
      const u = url(p);
      const cache = klang ? K : D;
      // genau diese Adresse (ohne ignoreSearch: das liest in Chromium jeden Eintrag des Speichers)
      const hit = await cache.match(u);
      const h = hit && hit.headers.get('x-vorrat-hash');
      if (h === hash || (leicht && h)) return;
      if (h) await cache.delete(u);
      // alt: liegt schon da, aber ohne Prüfsumme (bei Bedarf geladen) – erst selbst prüfen, dann erst laden
      plan.push({ p, url: u, bytes, hash, klang, alt: !!hit && !h });
    }));
  }
  // aufräumen: Dateien, die nicht (mehr) in der Liste stehen (nur bei neuem Stand und einer plausiblen Liste), dazu
  // überholte Bilder der 2D-Monster, die dieser Durchgang nicht selbst lädt (3D-Ansicht)
  if (!leicht && eigene.filter((p) => p.startsWith('snd/')).length >= 10) {
    const gilt = new Map(Object.keys(L.dateien).map((p) => [url(p), L.dateien[p]]));
    const zettel = url(KD.zettel);
    for (const c of [D, K]) {
      for (const req of await c.keys()) {
        const u = req.url.split('?')[0];
        if (u === zettel) continue;
        const e = gilt.get(u);
        let weg = !e;
        if (e && e[2] === 2 && !zwei) {
          const r = await c.match(req);
          const h = r && r.headers.get('x-vorrat-hash');
          weg = !!h && h !== e[1];
        }
        if (weg) await c.delete(req);
      }
    }
  }
  // Reihenfolge: schon vorhandene (nur prüfen), Kampfklänge, Bilder, Tierlaute, Musik, Wörterbücher; je Gruppe kleine zuerst
  const rang = (e) => (e.alt ? 0 : e.p.startsWith('snd/sfx/') ? 1 : e.p.startsWith('bilder/') ? 2 : e.p.startsWith('snd/tier') ? 3
    : e.p.startsWith('snd/') ? 4 : e.p.startsWith('js/sprachen/') ? 6 : 5);
  plan.sort((a, b) => rang(a) - rang(b) || a.bytes - b.bytes);
  return plan;
}

// Merkzettel für den Service Worker: Alle Einträge mit Prüfsumme passen jetzt zu dieser Liste (und ihrer VERSION)
async function kdZettel(L, url) {
  try {
    const D = await caches.open(L.speicher.daten);
    const u = url(KD.zettel);
    const alt = await D.match(u);
    if (alt && alt.headers.get('x-vorrat-sw') === String(L.sw || '') && alt.headers.get('x-vorrat-stand') === L.stand) return;
    await D.put(u, new Response(JSON.stringify({ version: L.version, sw: L.sw, stand: L.stand }), {
      headers: { 'content-type': 'application/json', 'x-vorrat-sw': String(L.sw || ''), 'x-vorrat-stand': L.stand }
    }));
  } catch (e) { /* ohne Merkzettel gilt im Service Worker das bisherige Verhalten */ }
}

// Genug Platz? (Schätzung des Browsers; dazu Reserve für das nächste Update des Service Workers)
async function kdPlatz(bytes) {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage || typeof navigator.storage.estimate !== 'function') return true;
    const s = await navigator.storage.estimate();
    if (!s || !s.quota) return true;
    return s.quota - (s.usage || 0) > bytes * 1.1 + 30 * 1048576;
  } catch (e) {
    return true;
  }
}

// Eine Datei: vorhandene ohne Prüfsumme erst selbst prüfen; sonst laden, prüfen und speichern
async function kdDatei(L, e) {
  const cache = await caches.open(e.klang ? L.speicher.klang : L.speicher.daten);
  if (e.alt) {
    const r = await cache.match(e.url).catch(() => null);
    if (r) {
      const buf = await r.arrayBuffer().catch(() => null);
      if (buf && (await kdHash(buf)) === e.hash) {
        await kdPut(cache, e.url, buf, r.headers.get('content-type'), e.hash);
        return true;
      }
    }
  }
  let d = null;
  let h = null;
  for (let v = 0; v < 2; v++) {
    // zweiter Versuch am Zwischenspeicher (Browser, CDN) vorbei: dort lag vielleicht noch die alte Fassung
    d = await kdHol(v ? e.url + '?v=' + e.hash : e.url, v ? 'reload' : 'no-cache', 30000 + e.bytes / 40);
    h = await kdHash(d.buf);
    if (h ? h === e.hash : d.buf.byteLength === e.bytes) break;
  }
  const ok = h ? h === e.hash : d.buf.byteLength === e.bytes;
  // Gespeichert wird mit der Prüfsumme des echten Inhalts: Passt die Liste nicht (beim Release vergessen, Update mitten
  // im Laden), findet der nächste Abgleich mit der richtigen Liste die Datei trotzdem richtig – nie eine falsche Marke.
  await kdPut(cache, e.url, d.buf, d.typ, h || (ok ? e.hash : 'x'));
  if (!ok) console.warn('[komplett] weicht von der Liste ab:', e.p);
  return ok;
}

// Alle Dateien des Plans laden. Vor dem Spiel drei gleichzeitig, im Spiel nur eine (mit kleinen Pausen).
async function kdLaden(L, plan, lage, lauf, melde) {
  const q = plan.slice();
  let stopp = null;
  let fehlt = 0;
  const arbeit = async (nr) => {
    while (q.length && !stopp && lauf === lage.lauf) {
      if (nr > 0 && lage.imSpiel) return;
      const e = q.shift();
      try {
        await kdDatei(L, e);
      } catch (err) {
        if (err && (err.art === 'netz' || kdIstVoll(err))) {
          stopp = err;
          return;
        }
        // HTTP-Fehler (Datei fehlt auf dem Server) oder kaputter Eintrag: auslassen, das Spiel lädt sie bei Bedarf
        fehlt++;
        console.warn('[komplett] nicht geladen:', e.p, err && (err.status || err.message));
      }
      if (lauf === lage.lauf) melde({ art: 'datei', bytes: e.bytes });
      if (lage.imSpiel) await kdWarte(300);
    }
  };
  await Promise.all([0, 1, 2].map(arbeit));
  if (stopp) throw stopp;
  return fehlt;
}

// Ein Durchgang. auftrag: { basis, stand (letzter vollständiger), voll ({stand, zeit} oder null), hand (Knopf) }
// lage: { lauf, imSpiel } – von außen geändert (Anhalten, Spiel gestartet). melde(ereignis) an die Seite:
//   liste { L: Kopf } · plan { bytes, neu } · datei { bytes } · fertig { geladen, fehlt } · voll { still } · netz · unmoeglich
async function kdKern(auftrag, lage, lauf, melde) {
  if (typeof caches === 'undefined' || typeof fetch !== 'function') {
    melde({ art: 'unmoeglich' });
    return;
  }
  const url = (p) => new URL(p, auftrag.basis).href;
  let L = null;
  try {
    L = await kdListeHolen(auftrag.basis);
    if (lauf !== lage.lauf) return;
    melde({ art: 'liste', L: { version: L.version, sw: L.sw, stand: L.stand, laden: L.laden, speicher: L.speicher } });
    // nach „Speicher voll“ erst bei einem neuen Stand, nach drei Tagen oder von Hand wieder
    if (auftrag.voll && !auftrag.hand && auftrag.voll.stand === L.stand && Date.now() - auftrag.voll.zeit < KD.vollPause) {
      melde({ art: 'voll', still: true });
      return;
    }
    // gleicher Stand wie beim letzten vollständigen Lauf (der übliche Start; ein Update nur an Skripten ändert ihn nicht):
    // nur nachsehen, ob noch alles daliegt
    const plan = await kdAbgleich(L, url, () => lauf !== lage.lauf, auftrag.stand === L.stand, auftrag.zwei);
    if (!plan || lauf !== lage.lauf) return;
    await kdZettel(L, url);
    if (!plan.length) {
      melde({ art: 'fertig', geladen: false, fehlt: 0 });
      return;
    }
    const bytes = plan.reduce((s, e) => s + e.bytes, 0);
    if (!(await kdPlatz(bytes))) throw kdFehler('voll');
    // neu: was wirklich aus dem Netz kommt (schon vorhandene werden nur geprüft)
    melde({ art: 'plan', bytes, neu: plan.filter((e) => !e.alt).reduce((s, e) => s + e.bytes, 0) });
    const fehlt = await kdLaden(L, plan, lage, lauf, melde);
    if (lauf !== lage.lauf) return;
    melde({ art: 'fertig', geladen: true, fehlt });
  } catch (e) {
    if (lauf !== lage.lauf) return;
    if (kdIstVoll(e)) {
      // DATEN löschen (samt Merkzettel): der Service Worker arbeitet dann wieder wie im Browser, Platz wird frei
      try { if (L) await caches.delete(L.speicher.daten); } catch (e2) { /* bleibt */ }
      melde({ art: 'voll', still: false });
      return;
    }
    // kein Netz (oder Liste nicht lesbar): später noch einmal
    melde({ art: 'netz' });
  }
}

// Im Worker: Aufträge der Seite annehmen
function kdArbeiterStart() {
  const lage = { lauf: 0, imSpiel: false };
  self.onmessage = (ev) => {
    const m = ev.data || {};
    if (m.cmd === 'lauf') {
      lage.lauf = m.lauf;
      lage.imSpiel = !!m.imSpiel;
      kdKern(m.auftrag, lage, m.lauf, (x) => self.postMessage(Object.assign({ lauf: m.lauf }, x)));
    } else if (m.cmd === 'halt') lage.lauf = -1;
    else if (m.cmd === 'imSpiel') lage.imSpiel = !!m.wert;
  };
}

// =====================================================================================================================
// Seite: wann, Anzeige, Einstellungen
// =====================================================================================================================

function kdLesen() {
  try { return JSON.parse(localStorage.getItem(KD.key) || '{}') || {}; } catch (e) { return {}; }
}
function kdSchreiben(st) {
  try { localStorage.setItem(KD.key, JSON.stringify(st)); } catch (e) { /* privat */ }
}

// Geht das hier überhaupt? Ohne Service Worker nützt der Speicher nichts (die Seite fragt ihn nie direkt).
function kdMoeglich() {
  try {
    return typeof caches !== 'undefined' && !!window.caches && 'serviceWorker' in navigator && typeof fetch === 'function' &&
      /^https?:$/.test(location.protocol) && window.isSecureContext !== false;
  } catch (e) {
    return false;
  }
}

// Läuft das Spiel in einer der Apps? Erkennung wie überall im Spiel (sozial-freischalten.js sozialStoreApp):
// Capacitor (iPhone/iPad, ?quelle=ios), TWA (?quelle=play, Referrer android-app://), Electron (?quelle=desktop) und
// die Store-PWA; für die Sitzung gemerkt (Neuladen ohne ?quelle).
function kdIstApp() {
  try {
    if (typeof sozialStoreApp === 'function') return !!sozialStoreApp();
    const q = new URLSearchParams(location.search).get('quelle');
    const cap = window.Capacitor;
    return !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) || /Electron\//.test(navigator.userAgent || '') ||
      ['ios', 'play', 'desktop', 'msstore'].includes(q) || String(document.referrer || '').startsWith('android-app://');
  } catch (e) {
    return false;
  }
}

const kdImSpiel = () => typeof game !== 'undefined' && !!game.running;

// Ist ein Service Worker da (oder kommt gleich)? Beim allerersten Start installiert er sich noch (registerApp in spiel.js).
async function kdSwBereit(ms) {
  try {
    if (navigator.serviceWorker.controller) return true;
    return !!(await Promise.race([navigator.serviceWorker.ready, kdWarte(ms).then(() => null)]));
  } catch (e) {
    return false;
  }
}

// Worker anlegen (einmal); ohne Worker null – dann rechnet die Seite selbst
function kdArbeiter() {
  if (KD.arbeiter !== undefined) return KD.arbeiter;
  KD.arbeiter = null;
  try {
    if (typeof Worker === 'function') {
      const w = new Worker(KD.skript);
      w.onmessage = (ev) => kdEreignis(ev.data || {});
      // Worker kaputt (Skript nicht ladbar, Fehler): weg damit, der laufende Durchgang kommt auf der Seite neu
      w.onerror = (ev) => {
        if (ev && ev.preventDefault) ev.preventDefault();
        kdOhneArbeiter();
      };
      KD.arbeiter = w;
    }
  } catch (e) {
    KD.arbeiter = null;
  }
  return KD.arbeiter;
}
function kdOhneArbeiter() {
  try { if (KD.arbeiter) KD.arbeiter.terminate(); } catch (e) { /* egal */ }
  KD.arbeiter = null;
  if (KD.laeuft && KD.auftrag) kdArbeit(KD.auftrag, KD.lauf);
}

// Auftrag ausführen: im Worker, sonst auf der Seite (gleicher Kern)
function kdArbeit(auftrag, lauf) {
  KD.auftrag = auftrag;
  KD.imSpiel = kdImSpiel();
  const w = kdArbeiter();
  if (w) {
    w.postMessage({ cmd: 'lauf', lauf, auftrag, imSpiel: KD.imSpiel });
    return;
  }
  const lage = { get lauf() { return KD.lauf; }, get imSpiel() { return kdImSpiel(); } };
  kdKern(auftrag, lage, lauf, (x) => kdEreignis(Object.assign({ lauf }, x)));
}

// Ein Durchgang (grund: 'start', 'online', 'sichtbar', 'hand' = Knopf). Wartet auf nichts, was das Spiel braucht.
async function kdLauf(grund) {
  if (!kdMoeglich() || (KD.laeuft && grund !== 'hand')) return;
  const lauf = ++KD.lauf;
  if (KD.arbeiter) KD.arbeiter.postMessage({ cmd: 'halt' });
  KD.laeuft = true;
  KD.zustand = 'pruefen';
  KD.grund = '';
  KD.zeigen = false;
  kdAnzeigen();
  // ohne Service Worker nützt der Speicher nichts; beim ersten Start installiert er sich gerade
  if (!(await kdSwBereit(60000))) {
    if (lauf === KD.lauf) {
      KD.laeuft = false;
      KD.zustand = 'aus';
      kdAnzeigen();
    }
    return;
  }
  if (lauf !== KD.lauf) return;
  const st = kdLesen();
  kdArbeit({ basis: document.baseURI, stand: st.stand || '', voll: st.voll || null, hand: grund === 'hand', zwei: typeof opts !== 'undefined' && opts.view === '2d' }, lauf);
}

// Meldungen aus dem Kern (Worker oder Seite)
function kdEreignis(m) {
  if (m.lauf !== KD.lauf) return;
  if (m.art === 'liste') {
    KD.L = m.L;
    if (m.L.version && typeof GAME_VERSION !== 'undefined' && m.L.version !== GAME_VERSION) {
      console.info('[komplett] Liste ist für Version ' + m.L.version + ', das Spiel ist ' + GAME_VERSION + ' (tools/komplett-liste.js neu laufen lassen?)');
    }
  } else if (m.art === 'plan') {
    // erster Download (auch fortgesetzt): Fortschritt über alles; Update: nur über die geänderten Dateien
    KD.update = !!kdLesen().stand;
    KD.gesamt = KD.update ? m.bytes : Math.max(m.bytes, (KD.L && KD.L.laden) || 0);
    KD.geladen = KD.gesamt - m.bytes;
    KD.zeigen = m.neu >= KD.zeigenAb;
    KD.zustand = 'laden';
    // in den Apps bitten, die Daten nicht unter Speicherdruck zu löschen (im Browser fragt Firefox nach – dort nicht)
    if (KD.app && navigator.storage && typeof navigator.storage.persist === 'function') navigator.storage.persist().catch(() => {});
  } else if (m.art === 'datei') {
    KD.geladen += m.bytes;
  } else if (m.art === 'fertig') {
    KD.laeuft = false;
    const st = kdLesen();
    st.stand = KD.L.stand;
    st.bytes = KD.L.laden || 0;
    delete st.voll;
    kdSchreiben(st);
    KD.zustand = 'fertig';
    if (m.geladen && KD.zeigen) kdMeldung('Alle Spieldaten sind auf dem Gerät', 4000);
    kdVorab();
  } else if (m.art === 'voll') {
    KD.laeuft = false;
    KD.zustand = 'voll';
    if (!m.still) {
      const st = kdLesen();
      st.voll = { stand: KD.L ? KD.L.stand : '', zeit: Date.now() };
      delete st.stand;
      kdSchreiben(st);
      kdMeldung('Nicht genug Speicher – Klänge und Bilder laden bei Bedarf', 7000);
      if (kdImSpiel() && typeof ui !== 'undefined' && typeof ui.log === 'function') ui.log('Nicht genug Speicher – Klänge und Bilder laden bei Bedarf', 'warn');
    }
  } else if (m.art === 'netz') {
    KD.laeuft = false;
    if (KD.zustand === 'laden' && KD.zeigen) kdMeldung('Keine Verbindung – geht später weiter', 5000);
    KD.zustand = 'pause';
    KD.grund = 'netz';
    // ohne Netz: was schon einmal vollständig da war, liegt auf dem Gerät – Kampfklänge trotzdem vorab dekodieren
    if (kdLesen().stand) kdVorab();
    clearTimeout(KD.wieder);
    KD.wieder = setTimeout(() => { if (KD.zustand === 'pause' && KD.grund === 'netz') kdLauf('online'); }, 90000);
  } else if (m.art === 'unmoeglich') {
    // Worker ohne Speicher-Zugriff (ältere Browser): auf der Seite rechnen
    kdOhneArbeiter();
    return;
  }
  kdAnzeigen();
}

// Kampfklänge vorab dekodieren, sobald sie auf dem Gerät liegen (klang-dateien.js). Installiert sich gerade ein neuer
// Service Worker (Update), erst danach: Der alte kennt den neuen Merkzettel nicht und sähe bei jedem Klang im Netz nach.
async function kdVorab() {
  if (typeof sfxFiles === 'undefined' || typeof sfxFiles.vorab !== 'function' || typeof sfxKampfSatz !== 'function') return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (reg && (reg.installing || reg.waiting)) {
      await Promise.race([new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true })), kdWarte(30000)]);
    }
  } catch (e) { /* ohne Service Worker: gleich */ }
  sfxFiles.vorab(sfxKampfSatz());
}

// --- Knöpfe (Einstellungen → Audio → Spieldaten) ------------------------------------------------------------------
function kdHerunterladen() {
  const st = kdLesen();
  st.an = true;
  delete st.voll;
  kdSchreiben(st);
  kdLauf('hand');
}
function kdAnhalten() {
  KD.lauf++;
  if (KD.arbeiter) KD.arbeiter.postMessage({ cmd: 'halt' });
  KD.laeuft = false;
  KD.zustand = 'pause';
  KD.grund = 'hand';
  kdAnzeigen();
}
// Browser: alles wieder vom Gerät nehmen (beide Speicher; Klänge kommen danach wieder bei Bedarf wie bisher)
async function kdEntfernen() {
  kdAnhalten();
  const sp = (KD.L && KD.L.speicher) || { daten: 'seelenstein-daten-1', klang: 'seelenstein-klang-1' };
  kdSchreiben({});
  try {
    await caches.delete(sp.daten);
    await caches.delete(sp.klang);
  } catch (e) { /* egal */ }
  KD.zustand = 'aus';
  KD.grund = '';
  kdAnzeigen();
}

// --- Anzeige ------------------------------------------------------------------------------------------------------
function kdMeldung(text, ms) {
  KD.meldung = text;
  KD.meldungBis = Date.now() + ms;
}

const kdProzent = () => (KD.gesamt ? Math.min(100, Math.floor((KD.geladen / KD.gesamt) * 100)) : 0);
// ganze MB: die geladenen abgerundet, das Ziel aufgerundet (nie „43 von 43“ vor dem Ende)
const kdMbText = () => `${Math.floor(KD.geladen / 1048576)} von ${Math.ceil(KD.gesamt / 1048576)} MB`;

// Text der Anzeige (deutsch; das Wörterbuch übersetzt beim Anzeigen, Teile mit „ · “ einzeln)
function kdText() {
  if (KD.zustand === 'laden') return `${KD.update ? 'Spieldaten werden aktualisiert' : 'Spieldaten werden geladen'} … ${kdProzent()} % · ${kdMbText()}`;
  if (KD.zustand === 'pruefen') return 'Spieldaten werden geprüft …';
  if (KD.zustand === 'pause') return (KD.grund === 'hand' ? 'Angehalten' : 'Keine Verbindung – geht später weiter') + (KD.gesamt ? ' · ' + kdMbText() : '');
  if (KD.zustand === 'voll') return 'Nicht genug Speicher – Klänge und Bilder laden bei Bedarf';
  if (KD.zustand === 'fertig') {
    const b = kdLesen().bytes;
    return 'Alle Spieldaten sind auf dem Gerät' + (b ? ` · ${Math.round(b / 1048576)} MB` : '');
  }
  return '';
}

// Wo steht die Anzeige? Im Titel (über der Versionszeile), sonst im Startbildschirm, im laufenden Spiel nirgends
function kdOrt() {
  if (kdImSpiel()) return null;
  const t = document.getElementById('titelScreen');
  if (t && !t.hidden && !t.classList.contains('zu')) return t.querySelector('.titel-fuss');
  const s = document.getElementById('startScreen');
  return s && !s.hidden ? s : null;
}

function kdBalken(el, pct, text) {
  const bar = el.querySelector('.kd-balken');
  const fill = bar && bar.firstElementChild;
  if (fill) fill.style.width = pct + '%';
  if (bar) bar.setAttribute('aria-valuenow', String(pct));
  const p = el.querySelector('.kd-text');
  if (p && p.dataset.de !== text) {
    p.dataset.de = text;
    p.textContent = text;
  }
}

// höchstens fünfmal je Sekunde neu zeichnen (viele kleine Dateien)
function kdAnzeigen() {
  if (KD.anzeigeWartet || typeof document === 'undefined') return;
  KD.anzeigeWartet = true;
  setTimeout(() => {
    KD.anzeigeWartet = false;
    kdZeichnen();
  }, 200);
}

function kdZeichnen() {
  // Spiel gestartet: dem Worker sagen, dass er sanfter laden soll
  const imSpiel = kdImSpiel();
  if (imSpiel !== KD.imSpiel) {
    KD.imSpiel = imSpiel;
    if (KD.arbeiter) KD.arbeiter.postMessage({ cmd: 'imSpiel', wert: imSpiel });
  }
  const meldung = KD.meldungBis > Date.now();
  const sichtbar = (KD.zustand === 'laden' && KD.zeigen) || meldung;
  const ort = sichtbar ? kdOrt() : null;
  let el = document.getElementById('kdAnzeige');
  if (!ort) {
    if (el) el.hidden = true;
  } else {
    if (!el) {
      el = document.createElement('div');
      el.id = 'kdAnzeige';
      el.className = 'kd-anzeige';
      el.setAttribute('role', 'status');
      el.innerHTML = '<div class="kd-balken" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Spieldaten"><i></i></div><p class="kd-text"></p>';
    }
    if (el.parentElement !== ort) {
      const vor = ort.querySelector('.titel-version');
      if (vor) ort.insertBefore(el, vor);
      else ort.append(el);
    }
    el.hidden = false;
    el.classList.toggle('kd-warn', KD.zustand === 'voll' || KD.zustand === 'pause');
    el.querySelector('.kd-balken').hidden = KD.zustand !== 'laden' && KD.zustand !== 'fertig';
    kdBalken(el, KD.zustand === 'fertig' ? 100 : kdProzent(), KD.zustand === 'laden' && KD.zeigen ? kdText() : KD.meldung);
  }
  kdOptZeichnen();
  // solange etwas läuft oder eine Meldung steht: Ort regelmäßig neu prüfen (Titel zu, Spiel gestartet)
  const weiter = KD.zustand === 'laden' || KD.zustand === 'pruefen' || meldung;
  if (weiter && !KD.takt) KD.takt = setInterval(kdZeichnen, 500);
  else if (!weiter && KD.takt) {
    clearInterval(KD.takt);
    KD.takt = 0;
  }
}

// --- Einstellungen → Audio: Abschnitt „Spieldaten“ (optionen.js) ---------------------------------------------------
function kdOptArt() {
  if (!kdMoeglich()) return 'nicht';
  if (KD.zustand === 'laden' || KD.zustand === 'pruefen') return 'laeuft';
  if (KD.zustand === 'pause') return 'pause';
  if (KD.zustand === 'voll') return 'voll';
  if (KD.zustand === 'fertig') return KD.app ? 'fertig-app' : 'fertig';
  return KD.app || kdLesen().an ? 'weiter' : 'aus';
}

function kdOptInnen() {
  const art = kdOptArt();
  const mb = KD.L && KD.L.laden ? Math.round(KD.L.laden / 1048576) : 0;
  const hinweis = KD.app
    ? 'Die App hält Klänge, Musik und Bilder auf dem Gerät und lädt nach einem Update nur geänderte Dateien.'
    : art === 'nicht'
      ? 'In diesem Browser nicht möglich.'
      : `Klänge, Musik und Bilder einmal auf dieses Gerät laden${mb ? ` (${mb} MB)` : ''}. Danach lädt im Spiel nichts mehr nach, auch ohne Internet. Nach einem Update kommen nur geänderte Dateien.`;
  const knopf = (was, text) => `<button type="button" class="btn btn-ghost" data-kd="${was}">${text}</button>`;
  const knoepfe = {
    aus: knopf('laden', 'Herunterladen'),
    laeuft: knopf('anhalten', 'Anhalten'),
    pause: knopf('weiter', 'Fortsetzen'),
    voll: knopf('weiter', 'Erneut versuchen'),
    weiter: knopf('weiter', 'Erneut versuchen'),
    fertig: knopf('entfernen', 'Vom Gerät entfernen')
  }[art] || '';
  const balken = art !== 'aus' && art !== 'nicht' && art !== 'weiter'
    ? '<div class="kd-anzeige"><div class="kd-balken" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-label="Spieldaten"><i></i></div><p class="kd-text"></p></div>'
    : '';
  return `<h3>Spieldaten</h3><div class="opt-row"><div class="opt-text"><strong>Alles herunterladen</strong><small>${hinweis}</small></div>${knoepfe}</div>${balken}`;
}

function kdOptHtml() {
  KD.optArt = '';
  // Größe für den Hinweis: Kopf der Liste still im Hintergrund holen (klein), dann neu zeichnen
  if (!KD.L && !KD.listeHolt && kdMoeglich()) {
    KD.listeHolt = true;
    kdListeHolen(document.baseURI)
      .then((L) => {
        if (!KD.L) KD.L = { version: L.version, sw: L.sw, stand: L.stand, laden: L.laden, speicher: L.speicher };
        KD.optArt = '';
        kdOptZeichnen();
      }, () => {})
      .finally(() => { KD.listeHolt = false; });
  }
  return `<section class="opt-group kd-opt" id="kdOpt">${kdOptInnen()}</section>`;
}

function kdOptWire(body) {
  const sec = body && body.querySelector('#kdOpt');
  if (!sec || sec.dataset.wired) return;
  sec.dataset.wired = '1';
  sec.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kd]');
    if (!b) return;
    const was = b.dataset.kd;
    if (was === 'laden' || was === 'weiter') kdHerunterladen();
    else if (was === 'anhalten') kdAnhalten();
    else if (was === 'entfernen') kdEntfernen();
    KD.optArt = '';
    kdOptZeichnen();
  });
  kdOptZeichnen();
}

function kdOptZeichnen() {
  const sec = document.getElementById('kdOpt');
  if (!sec) return;
  const art = kdOptArt() + (KD.L ? '+' : '');
  if (art !== KD.optArt) {
    KD.optArt = art;
    sec.innerHTML = kdOptInnen();
  }
  const el = sec.querySelector('.kd-anzeige');
  if (el) kdBalken(el, KD.zustand === 'fertig' ? 100 : kdProzent(), kdText());
}

// Aussehen (im Titel golden wie die Knöpfe, in den Einstellungen schlicht)
function kdStil() {
  if (document.getElementById('kdStil')) return;
  const s = document.createElement('style');
  s.id = 'kdStil';
  s.textContent =
    '.kd-anzeige{display:flex;flex-direction:column;align-items:center;gap:6px;width:min(440px,86vw);pointer-events:none}' +
    '.kd-anzeige[hidden],.kd-balken[hidden]{display:none!important}' +
    '#startScreen>.kd-anzeige{position:absolute;left:50%;bottom:max(12px,calc(env(safe-area-inset-bottom,0px) + 8px));transform:translateX(-50%);z-index:3}' +
    '.kd-balken{position:relative;width:100%;height:6px;border-radius:4px;overflow:hidden;background:rgba(20,14,8,.72);box-shadow:inset 0 0 0 1px rgba(232,196,120,.45)}' +
    '.kd-balken i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#b97f2c,#f3d389);box-shadow:0 0 10px rgba(255,200,110,.55);transition:width .3s ease}' +
    '.kd-text{margin:0;font-size:13px;line-height:1.35;color:#f1e3c2;text-align:center;text-shadow:0 1px 2px #000,0 0 6px #000}' +
    '.kd-anzeige.kd-warn .kd-text{color:#ffcf8a}' +
    '.kd-opt .kd-anzeige{width:100%;align-items:stretch;margin-top:2px}' +
    '.kd-opt .kd-text{text-align:left;text-shadow:none;color:inherit;opacity:.85}' +
    '@media (prefers-reduced-motion:reduce){.kd-balken i{transition:none}}';
  document.head.append(s);
}

// Start auf der Seite: Apps immer, Browser nur nach „Alles herunterladen“. Erst wenn die Seite steht (Titelbild
// geladen), höchstens nach 3 s – das Spiel wartet nie darauf.
function kdStart() {
  if (document.currentScript && document.currentScript.src) KD.skript = document.currentScript.src;
  if (!kdMoeglich() || (typeof WAECHTER !== 'undefined' && WAECHTER)) return;
  KD.app = kdIstApp();
  kdStil();
  // wieder online oder zurück in der App: abgebrochenen Download fortsetzen (auch, wenn er erst später von Hand kommt)
  window.addEventListener('online', () => { if (KD.zustand === 'pause' && KD.grund === 'netz') kdLauf('online'); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && KD.zustand === 'pause' && KD.grund === 'netz') setTimeout(() => kdLauf('sichtbar'), 1500);
  });
  const st = kdLesen();
  if (!KD.app && !st.an) return;
  // Kampfklänge dekodiert kdVorab erst nach dem Abgleich („fertig“) oder ohne Netz: Direkt nach einem Update gilt der
  // alte Merkzettel noch nicht, der Service Worker sähe sonst bei jedem Klang im Netz nach
  let los = false;
  const start = () => {
    if (los) return;
    los = true;
    setTimeout(() => kdLauf('start'), 600);
  };
  if (document.readyState === 'complete') start();
  else {
    window.addEventListener('load', start, { once: true });
    setTimeout(start, 3000);
  }
}

// Diese Datei läuft zweimal: als Skript der Seite (index.html) und als Worker (kdArbeiter)
if (typeof window === 'undefined' && typeof self !== 'undefined' && typeof importScripts === 'function') kdArbeiterStart();
else kdStart();
