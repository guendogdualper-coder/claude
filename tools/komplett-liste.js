#!/usr/bin/env node
// Seelenstein – Dateiliste für den Komplett-Download (seit 15.95, docs/komplett-download.md)
//
// Schreibt komplett-liste.json in den Repo-Ordner: jede Datei, die das Spiel braucht, mit Größe und Prüfsumme
// (SHA-256, die ersten 16 Zeichen). Die Apps (und der Browser nach „Alles herunterladen“ in den Einstellungen) laden
// danach alles einmal herunter und nach einem Update nur, was eine andere Prüfsumme hat (js/komplett-download.js).
//
// Dabei sind:  *.html und *.webmanifest im Hauptordner, css/, fonts/, icons/, js/ (mit allen Wörterbüchern), bilder/, snd/
// Nicht dabei: video/ (der Service Worker lässt Videos durch: Safari lädt sie in Stücken), wiki/ (läuft am Spiel-Speicher
//              vorbei), discord/ (ebenso), sw.js (holt der Browser selbst), docs/, tools/, server/, desktop/, ios/, android/, .github/,
//              .well-known/, Lizenz- und Textdateien
// Eintrag: "pfad": [Bytes, Prüfsumme] – oder [Bytes, Prüfsumme, 1] für Dateien, die der Service Worker ohnehin beim
// Installieren speichert (FILES in sw.js, außer snd/ und bilder/: Skripte, Stile, Schriften, Seiten). Die lädt die Seite
// nicht noch einmal; sie stehen nur der Vollständigkeit halber in der Liste.
// [Bytes, Prüfsumme, 2]: Bilder der 2D-Monster (bilder/mobs2d/, seit 16.91). Die Seite lädt sie beim Komplett-Download nur,
// wenn in der 2D-Ansicht gespielt wird; sonst holt das Spiel sie bei Bedarf. „laden“ zählt sie nicht mit.
// „stand“ ist eine Prüfsumme über die Speichernamen und alle Einträge ohne die 1 – er ändert sich nur, wenn sich an den
// Dateien etwas ändert, die die Seite selbst lädt (ein Update nur an Skripten lässt ihn gleich: kein Abgleich nötig).
// „sw“ ist VERSION aus sw.js: Der Service Worker vertraut dem Komplett-Download nur, solange die Seite ihn mit einer
// Liste derselben VERSION abgeglichen hat (Merkzettel, docs/komplett-download.md). Wer die Liste beim Release vergisst,
// bekommt also keine veralteten Dateien, sondern das bisherige Verhalten (Laden bei Bedarf).
// Die Namen der beiden Speicher (KLANG und DATEN) liest das Werkzeug aus sw.js, damit Seite und Service Worker dieselben
// verwenden. Die Version kommt aus js/spiel.js (GAME_VERSION).
//
// Aufruf (im Repo-Ordner, bei jedem Release NACH dem Erhöhen von GAME_VERSION und VERSION):
//   node tools/komplett-liste.js            Liste neu schreiben, Zusammenfassung ausgeben
//   node tools/komplett-liste.js --pruefen  nur prüfen: Exit-Code 1, wenn die Liste nicht mehr zu den Dateien passt
//                                           (z. B. vor dem Hochladen oder in GitHub Actions)
//   --root <ordner>                         anderer Repo-Ordner (Tests)

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');

const ROOT = path.resolve(process.argv.includes('--root') ? process.argv[process.argv.indexOf('--root') + 1] : path.join(__dirname, '..'));
const ZIEL = path.join(ROOT, 'komplett-liste.json');
const PRUEFEN = process.argv.includes('--pruefen');

// Ordner mit Spieldateien (rekursiv) und erlaubte Endungen
const ORDNER = ['css', 'fonts', 'icons', 'js', 'bilder', 'snd'];
const ENDUNGEN = new Set(['.html', '.webmanifest', '.js', '.css', '.woff2', '.woff', '.ttf', '.webp', '.png', '.jpg', '.jpeg', '.gif', '.svg',
  '.ico', '.mp3', '.ogg', '.m4a', '.wav', '.json']);
// Hauptordner: nur Seiten und das Web-Manifest
const HAUPT = /\.(html|webmanifest)$/;

function sammeln() {
  const liste = [];
  for (const f of fs.readdirSync(ROOT)) {
    if (f.startsWith('.') || !HAUPT.test(f)) continue;
    if (fs.statSync(path.join(ROOT, f)).isFile()) liste.push(f);
  }
  const lauf = (rel) => {
    for (const e of fs.readdirSync(path.join(ROOT, rel), { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      const r = rel + '/' + e.name;
      if (e.isDirectory()) lauf(r);
      else if (e.isFile() && ENDUNGEN.has(path.extname(e.name).toLowerCase())) liste.push(r);
    }
  };
  for (const d of ORDNER) if (fs.existsSync(path.join(ROOT, d))) lauf(d);
  // feste Reihenfolge (Code-Punkte, nicht die Sprache des Rechners), damit die Datei bei gleichem Inhalt gleich bleibt
  return liste.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

const pruefsumme = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);

function swLesen() {
  const src = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const name = (k) => { const m = src.match(new RegExp(`const ${k} = '([^']+)'`)); return m ? m[1] : null; };
  // FILES ausrechnen (Spread und flatMap): sw.js in einer leeren Umgebung ausführen, Ereignisse ignorieren
  let files = [];
  try {
    const ctx = { self: { addEventListener() {}, location: { origin: 'https://x' } }, caches: {}, fetch() {}, Response: function () {}, URL, Set, console };
    vm.runInNewContext(src + '\n;globalThis.__FILES = FILES;', ctx, { timeout: 2000 });
    files = ctx.__FILES || [];
  } catch (e) {
    console.warn('Hinweis: FILES aus sw.js nicht lesbar (' + e.message + ')');
  }
  return { klang: name('KLANG'), daten: name('DATEN'), version: name('VERSION'), files };
}

// seit 17.01: Zahl der Skripte in index.html (data-skripte am Tag von js/laden.js, für den Ladefortschritt)
function skripteZaehlen() {
  const datei = path.join(ROOT, 'index.html');
  const src = fs.readFileSync(datei, 'utf8');
  const n = (src.match(/<script src="/g) || []).length;
  const m = src.match(/data-skripte="(\d+)"/);
  if (!m || Number(m[1]) === n) return;
  if (PRUEFEN) {
    console.error(`index.html: data-skripte="${m[1]}", es sind aber ${n} Skripte. Neu erzeugen: node tools/komplett-liste.js`);
    process.exit(1);
  }
  fs.writeFileSync(datei, src.replace(m[0], `data-skripte="${n}"`));
  console.log(`index.html: data-skripte ${m[1]} → ${n}`);
}

// seit 17.01: Jedes Skript und jeder Stil der Seite muss in FILES (sw.js) stehen, sonst fehlt er beim Start ohne Internet
// (js/blender-modelle.js fehlte dort von 16.19 bis 17.00). Wörterbücher stehen nicht in index.html, sie ziehen im Worker um.
function vorratPruefen(files) {
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const eigene = [...src.matchAll(/<script src="([^"]+)"|<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1] || m[2]).filter((f) => !/^https?:/.test(f));
  const fehlt = eigene.filter((f) => !files.includes(f));
  if (!fehlt.length) return;
  console.error('sw.js: in FILES fehlen Dateien aus index.html (Start ohne Internet): ' + fehlt.join(', '));
  process.exit(1);
}

function bauen() {
  const spiel = fs.readFileSync(path.join(ROOT, 'js/spiel.js'), 'utf8');
  const vm1 = spiel.match(/const GAME_VERSION = '([^']+)'/);
  if (!vm1) throw new Error('GAME_VERSION in js/spiel.js nicht gefunden');
  const sw = swLesen();
  if (!sw.klang || !sw.daten || !sw.version) throw new Error('VERSION, KLANG oder DATEN in sw.js nicht gefunden (const VERSION = \'…\'; const KLANG = \'…\'; const DATEN = \'…\';)');
  vorratPruefen(sw.files);
  // Dateien, die der Service Worker beim Installieren selbst speichert – außer Klängen und Bildern: die legt die Seite in
  // ihre eigenen Speicher, damit sie im Spiel ohne Netz und ohne Nachsehen kommen
  const vomSw = new Set(sw.files.filter((f) => !f.startsWith('snd/') && !f.startsWith('bilder/')));
  const dateien = {};
  let bytes = 0;
  let laden = 0;
  for (const rel of sammeln()) {
    const buf = fs.readFileSync(path.join(ROOT, rel));
    const art = vomSw.has(rel) ? 1 : rel.startsWith('bilder/mobs2d/') ? 2 : 0;
    dateien[rel] = art ? [buf.length, pruefsumme(buf), art] : [buf.length, pruefsumme(buf)];
    bytes += buf.length;
    if (!art) laden += buf.length;
  }
  // Stand: eine Prüfsumme über die Speichernamen und jede Datei, die die Seite selbst lädt – ändert sich, sobald sich
  // dort etwas ändert (nicht bei jeder Version: ein Update nur an Skripten lässt ihn gleich)
  const zeilen = Object.entries(dateien).filter(([, v]) => v[2] !== 1).map(([p, [n, h]]) => `${p} ${n} ${h}`);
  const stand = pruefsumme(Buffer.from([sw.klang, sw.daten, ...zeilen].join('\n')));
  return { version: vm1[1], sw: sw.version, stand, speicher: { klang: sw.klang, daten: sw.daten }, bytes, laden, dateien, files: sw.files };
}

// Eine Datei je Zeile, damit Änderungen im Diff lesbar bleiben
function text(L) {
  const kopf = {
    hinweis: 'Von tools/komplett-liste.js geschrieben (nicht von Hand ändern): alle Spieldateien mit [Bytes, SHA-256 (16 Zeichen)] für den Komplett-Download (js/komplett-download.js, docs/komplett-download.md); eine 1 dahinter: speichert der Service Worker selbst. Bei jedem Release nach dem Erhöhen der Versionen neu erzeugen.',
    version: L.version,
    sw: L.sw,
    stand: L.stand,
    speicher: L.speicher,
    bytes: L.bytes,
    laden: L.laden
  };
  const rumpf = Object.entries(L.dateien).map(([p, v]) => `    ${JSON.stringify(p)}: ${JSON.stringify(v)}`).join(',\n');
  return JSON.stringify(kopf, null, 2).replace(/\n}$/, `,\n  "dateien": {\n${rumpf}\n  }\n}\n`);
}

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';

function main() {
  skripteZaehlen();
  const L = bauen();
  const neu = text(L);
  // FILES aus sw.js, die es nicht gibt (Tippfehler), fallen sonst erst beim Installieren des Service Workers auf
  const fehlt = L.files.filter((f) => f !== './' && !L.dateien[f]);
  if (fehlt.length) console.warn('Achtung: in sw.js (FILES), aber nicht in der Liste:', fehlt.join(', '));
  if (PRUEFEN) {
    const alt = fs.existsSync(ZIEL) ? fs.readFileSync(ZIEL, 'utf8') : '';
    if (alt === neu) {
      console.log(`komplett-liste.json passt (Version ${L.version}, ${L.sw}, ${Object.keys(L.dateien).length} Dateien, ${mb(L.bytes)}, davon lädt die Seite ${mb(L.laden)}).`);
      return;
    }
    let a = {};
    try { a = JSON.parse(alt); } catch (e) { /* fehlt oder kaputt */ }
    const ad = a.dateien || {};
    const geaendert = Object.keys(L.dateien).filter((p) => !ad[p] || ad[p][1] !== L.dateien[p][1]);
    const weg = Object.keys(ad).filter((p) => !L.dateien[p]);
    console.error(`komplett-liste.json ist veraltet${a.version && a.version !== L.version ? ` (Liste ${a.version}, Spiel ${L.version})` : ''}${a.sw && a.sw !== L.sw ? ` (Liste ${a.sw}, sw.js ${L.sw})` : ''}.`);
    if (geaendert.length) console.error(`  neu oder geändert (${geaendert.length}): ${geaendert.slice(0, 20).join(', ')}${geaendert.length > 20 ? ' …' : ''}`);
    if (weg.length) console.error(`  entfernt (${weg.length}): ${weg.slice(0, 20).join(', ')}${weg.length > 20 ? ' …' : ''}`);
    console.error('  Neu erzeugen: node tools/komplett-liste.js');
    process.exit(1);
  }
  fs.writeFileSync(ZIEL, neu);
  const gruppen = {};
  for (const [p, [n]] of Object.entries(L.dateien)) {
    const g = p.startsWith('bilder/mobs2d/') ? 'Bilder der 2D-Monster' : p.startsWith('snd/musik/') ? 'Musik' : p.startsWith('snd/') ? 'Klänge' : p.startsWith('bilder/') ? 'Bilder'
      : p.startsWith('js/sprachen/') ? 'Wörterbücher' : p.startsWith('js/') ? 'Skripte' : 'Seiten, Stile, Schriften, Symbole';
    const x = gruppen[g] || (gruppen[g] = { n: 0, bytes: 0 });
    x.n++;
    x.bytes += n;
  }
  console.log(`komplett-liste.json geschrieben: Version ${L.version}, ${L.sw}, Stand ${L.stand}, ${Object.keys(L.dateien).length} Dateien, ${mb(L.bytes)}`);
  for (const [g, x] of Object.entries(gruppen).sort((a, b) => b[1].bytes - a[1].bytes)) console.log(`  ${g.padEnd(34)} ${String(x.n).padStart(4)} Dateien  ${mb(x.bytes).padStart(9)}`);
  console.log(`  Davon lädt die Seite ${mb(L.laden)} (${Object.values(L.dateien).filter((v) => !v[2]).length} Dateien); den Rest speichert der Service Worker beim Installieren.`);
  console.log(`  Speicher: Klänge → ${L.speicher.klang}, Bilder und alles andere → ${L.speicher.daten}`);
}

main();
