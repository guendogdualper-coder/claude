#!/usr/bin/env node
// Seelenstein – Prüfbilder und Prüfungen der Spielerfiguren (seit 16.05, Auftrag docs/figuren-ueberarbeitung.md, Abschnitt 5)
//
// Startet einen eigenen kleinen Webserver auf das Repo (sw.js gibt 404, kein Service Worker; äußere Netzziele sind
// gesperrt), öffnet das Spiel in Chromium (Playwright, 3D, Grafik „hoch“, ohne Namen und Zahlen) und stellt jede gewählte
// Figur (Klasse × Geschlecht × Waffe × Ausrüstungsstufe, Stufe 80, Ausrüstung je Platz aus makeItem) bei Tag auf die
// Himmelsterrassen (Karte 19, Stadt plus 30/30 Kacheln). Je Figur:
//   Bilder           vier Ansichten (vorne, schräg, Seite, hinten) im Schulterblick (Zoom 0,6) und mit der festen Kamera
//                    (Zoom 1), als Einzelbild und als Kontaktbogen je Kamera, Stufe und Ansicht (Klassen × Geschlecht)
//   Dreiecke         je Teilmodell (lit, face, glow, aura, outline, shadow, wglow); sichtbar = lit + face + glow + aura
//                    (Grafik-Bibel Abschnitt 7: sichtbar höchstens etwa 24.000, Schattenmodell etwa 7.000)
//   Überschneidungen Abschnitt 4.8 und 4.6: Schulterpanzer im Kopf und Kopf (mit Helm) im Schulterpanzer, Schulterpanzer
//                    im Rumpf, Waffe in Beinen, Rumpf und Kopf, Schild in Rumpf und Beinen, Umhang in den Beinen – in Ruhe,
//                    im Lauf (vier Zeitpunkte) und im Angriff (drei Zeitpunkte)
//
// So prüft die Überschneidung: Die Figur wird mit derselben Bauvorschrift wie im Spiel noch einmal gebacken
// (humanoid3 mit playerConfig3), dabei merkt sich jedes Teil, welche Baufunktion es gesetzt hat (Waffe, Schild, Umhang,
// Schulterpanzer, sonst nach dem Knochen: Kopf, Rumpf, Arme, Beine). Jede Ecke wird wie beim Zusammenführen
// (mergeRaw) platziert, verformt (Körperform, Saumfalten) und auf ihre Knochen verteilt (Gelenke an Ellbogen, Knie und
// Knöchel). Die Haltungen stellt das Spiel selbst (syncPlayer3 an der echten Figur); die Ecken folgen den Knochen
// wie auf der Grafikkarte. Geprüft wird: Liegen Ecken oder Dreiecksmitten eines Teils tiefer als --tiefe in einem
// geschlossenen Körper des anderen (nächste Ecke des Körpers und ihre Normale)? Offene Flächen (Umhang, Rock) zählen
// nur als Prüfling, nicht als Körper.
//
// Aufruf (im Repo-Ordner):
//   node tools/figuren-pruefbilder.js                              alle 5 Klassen × 2 Geschlechter × Stufe 0–9, vier
//                                                                  Ansichten, beide Kameras (dauert etwa eine halbe Stunde)
//   node tools/figuren-pruefbilder.js --stufen 9 --klassen ninja   nur der Ninja auf Stufe 9 (Ewig)
//   node tools/figuren-pruefbilder.js --stufen 0,5,9 --kamera schulter --ansichten vorne,hinten
//   node tools/figuren-pruefbilder.js --nur-pruefung               ohne Bilder: Dreiecke und Überschneidungen
//   node tools/figuren-pruefbilder.js --waffen alle --klassen krieger   jede Waffenart der Klasse einzeln
//   node tools/figuren-pruefbilder.js --haltungen --nur-pruefung --stufen 9 --ansichten vorne,seite
//                                                                  dazu je Figur ein Bogen aller acht Haltungen (Ruhe, Lauf,
//                                                                  Angriff) im Schulterblick, mit den Treffern je Haltung
// Optionen: --geschlecht m,w  --waffen <art,…|alle> (Standard: erste Waffe der Klasse; Schwert und Axt mit Schild,
//           Bogen mit Köcher)  --weg 0  --plus 9  --aus <ordner> (Standard: <tmp>/figuren-pruefbilder)
//           --tiefe 0.012 (Mindesttiefe einer Überschneidung in Einheiten der Figur)  --groesse 1280x720  --dpr 1
//           --streng (Rückgabe 1, wenn es Überschneidungen gab)  --root <repo>
// Ausgabe: <aus>/bilder/<kamera>/stufe<N>/<klasse>-<m|w>[-<waffe>]-<ansicht>.png, <aus>/bogen-<kamera>-stufe<N>-<ansicht>.jpg,
//          mit --haltungen <aus>/haltungen/stufe<N>/…png und <aus>/haltungen-<figur>-stufe<N>.jpg,
//          <aus>/bericht.json (alle Zahlen und Treffer) und <aus>/bericht.txt (Zusammenfassung wie auf der Konsole).
// Voraussetzung: Node mit Playwright (require('playwright')) und Chromium.

'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  try { ({ chromium } = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright'))); } catch (e2) {
    console.error('Playwright fehlt: npm i -g playwright && npx playwright install chromium');
    process.exit(1);
  }
}

const ARGS = process.argv.slice(2);
const arg = (k, def) => { const i = ARGS.indexOf(k); return i >= 0 && ARGS[i + 1] != null && !ARGS[i + 1].startsWith('--') ? ARGS[i + 1] : def; };
const flag = (k) => ARGS.includes(k);
const list = (s) => String(s).split(',').map((x) => x.trim()).filter(Boolean);
const ROOT = path.resolve(arg('--root', path.join(__dirname, '..')));
const KLASSEN = ['krieger', 'ninja', 'schamane', 'nekromant', 'magier'];
const ANSICHTEN = { vorne: [0, 1], schraeg: [0.7, 0.7], seite: [1, 0], hinten: [0, -1] };
function stufenListe(s) {
  const out = [];
  for (const part of list(s)) {
    const m = part.match(/^(\d+)-(\d+)$/);
    if (m) for (let i = +m[1]; i <= +m[2]; i++) out.push(i);
    else out.push(+part);
  }
  return out.filter((t) => Number.isInteger(t) && t >= 0 && t <= 9);
}
const kamera = arg('--kamera', 'beide');
const CFG = {
  klassen: list(arg('--klassen', KLASSEN.join(','))),
  geschlecht: list(arg('--geschlecht', 'm,w')).map((g) => (g === 'w' || g === '1' ? 1 : 0)),
  stufen: stufenListe(arg('--stufen', '0-9')),
  ansichten: list(arg('--ansichten', Object.keys(ANSICHTEN).join(','))),
  kameras: kamera === 'beide' ? ['schulter', 'normal'] : [kamera],
  waffen: arg('--waffen', ''),
  weg: +arg('--weg', 0),
  plus: +arg('--plus', 9),
  aus: path.resolve(arg('--aus', path.join(os.tmpdir(), 'figuren-pruefbilder'))),
  bilder: !flag('--nur-pruefung'),
  haltungen: flag('--haltungen'),
  tiefe: +arg('--tiefe', 0.012),
  groesse: arg('--groesse', '1280x720').split('x').map(Number),
  dpr: +arg('--dpr', 1),
  streng: flag('--streng')
};
for (const k of CFG.klassen) if (!KLASSEN.includes(k)) { console.error('Unbekannte Klasse: ' + k + ' (' + KLASSEN.join(', ') + ')'); process.exit(2); }
for (const v of CFG.ansichten) if (!ANSICHTEN[v]) { console.error('Unbekannte Ansicht: ' + v + ' (' + Object.keys(ANSICHTEN).join(', ') + ')'); process.exit(2); }
for (const c of CFG.kameras) if (c !== 'schulter' && c !== 'normal') { console.error('Kamera: schulter, normal oder beide'); process.exit(2); }
if (!CFG.stufen.length) { console.error('Keine gültige Stufe (0 bis 9)'); process.exit(2); }

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(ROOT, path.normalize(p));
      // kein Service Worker: er würde alte Dateien zwischenspeichern
      if (!f.startsWith(ROOT) || /[\\/]sw\.js$/.test(f)) { res.writeHead(404); return res.end(); }
      fs.readFile(f, (err, data) => {
        if (err) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
        res.end(data);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

// --- im Browser ------------------------------------------------------------------------------------------------
function pageLib() {
  const FP = (window.__FP = {});
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Herkunft jedes Teils: solange FP.rec auf einen Bake3 zeigt, merkt sich jedes neue Teil den Aufrufstapel
  const origAdd = Bake3.prototype.add;
  Bake3.prototype.add = function (geo, color, o) {
    const r = origAdd.call(this, geo, color, o);
    if (FP.rec === this) {
      const L = this.lists[(o && o.mat) || 'lit'];
      const it = L && L[L.length - 1];
      if (it && it.src == null) it.src = new Error().stack || '';
    }
    return r;
  };

  FP.items = (cls, kind, t, plus) => {
    const eq = {
      waffe: makeItem('waffe', t, plus, cls, kind || null), ruestung: makeItem('ruestung', t, plus, cls), helm: makeItem('helm', t, plus, cls),
      schultern: makeItem('schultern', t, plus), umhang: makeItem('umhang', t, plus), schild: null, schuhe: makeItem('schuhe', t, plus), guertel: makeItem('guertel', t, plus)
    };
    const k = eq.waffe.kind;
    if (k === 'sword' || k === 'axe') eq.schild = makeItem('schild', t, plus);
    if (k === 'bow') eq.schild = makeItem('koecher', t, plus);
    // zweiter Dolch wie im Spiel (startGame legt ihn nur beim ersten Start an, spätere Stufen eines Laufs hatten nur einen)
    if (k === 'dagger') eq.schild = makeItem('waffe', t, plus, cls, 'dagger');
    // feste Farbvariante (gearVariant), sonst färbt die zufällige uid jedes Teil anders und Bilder zweier Läufe
    // (vorher und nachher) lassen sich nicht vergleichen
    for (const it of Object.values(eq)) if (it) it.fv = 0;
    return eq;
  };

  // Monster und Tiere aus dem Bild
  FP.clear = () => {
    const p = game.player;
    for (const m of game.monsters || []) if (!m.dead && Math.hypot(m.x - p.x, m.y - p.y) < 1000) m.x += 1600;
  };

  FP.start = async ({ cls, sex, kind, tier, plus, weg }) => {
    dayNight.force = 0;
    const s = newCharacter('Probe', cls, weg, Object.assign({}, DEFAULT_LOOKS[cls], { sex }));
    s.level = 80;
    s.equipment = FP.items(cls, kind, tier, plus);
    s.statPoints = 0;
    s.faction = 'licht';
    startGame(s, 0);
    await wait(1200);
    // startGame (enforceGearRules) macht aus Zweihänder und Streitaxt für einen Weg ohne Zweihänder Schwert und Axt;
    // für das Prüfbild die gewünschte Waffe wieder anlegen
    if (kind && game.player.equipment.waffe && game.player.equipment.waffe.kind !== kind) game.player.equipment = FP.items(cls, kind, tier, plus);
    if (ui.closePanels) ui.closePanels();
    ui.banner = () => {};
    window.guideAktiv = () => false;
    if (!document.getElementById('__fpcss')) {
      const css = document.createElement('style');
      css.id = '__fpcss';
      css.textContent = '#hud,#banner,#log,#lootFeed,#inviteToasts,#tipBox,#touchControls,.chat,#chatBox,.toast,.toasts,.panel,#pvpHud,#pvpScore,#pvpSum,#instTrack,#htTrack,#arenaHud,#zoneBanner,#welt{visibility:hidden!important}';
      document.head.appendChild(css);
    }
    const p = game.player;
    p.protectUntil = 1e12;
    // Haustier der Figur nicht ins Bild
    if (!FP.petHidden && typeof hstVersteckt === 'function') {
      const orig = hstVersteckt;
      window.hstVersteckt = (o) => o === game.player || orig(o);
      FP.petHidden = true;
    }
    const M = WORLD_MAPS.find((m) => m.id === 19);
    p.x = (M.region[0] + M.town[0] + 30 + 0.5) * TILE;
    p.y = (M.region[1] + M.town[1] + 30 + 0.5) * TILE;
    FP.clear();
    await wait(1000);
    return FP.ready();
  };

  FP.ready = async () => {
    const p = game.player;
    let a = null;
    for (let i = 0; i < 80; i++) {
      a = p.__k3 && actors3.get(p.__k3);
      if (a && a.modelKey === 'p:' + playerKey3(p)) break;
      await wait(100);
    }
    await wait(300);
    a = p.__k3 && actors3.get(p.__k3);
    const ok = !!a && a.modelKey === 'p:' + playerKey3(p);
    const T = ITEM_TIERS[p.equipment.ruestung.tier] || {};
    return { ok, kind: p.equipment.waffe.kind, stufe: T.label || '', level: T.level || 0 };
  };

  FP.equip = async ({ cls, kind, tier, plus }) => {
    game.player.equipment = FP.items(cls, kind, tier, plus);
    return FP.ready();
  };

  FP.camera = (cam) => {
    opts.camera = cam;
    v3SetZoom(cam === 'schulter' ? 0.6 : 1);
  };
  FP.face = (f) => {
    game.player.facing = { x: f[0], y: f[1] };
    FP.clear();
  };

  // Bildausschnitt um die Figur (Bildschirmpunkte): Kasten von den Füßen bis über den Kopf, seitlich eine halbe Höhe
  FP.clip = () => {
    const a = actors3.get(game.player.__k3);
    a.group.updateMatrixWorld(true);
    const h = a.model.height * a.group.scale.y;
    const c = new THREE.Vector3().setFromMatrixPosition(a.group.matrixWorld);
    const r = V3.canvas.getBoundingClientRect();
    const v = new THREE.Vector3();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const R = h * 0.5;
    for (const dy of [-0.06 * h, 1.18 * h]) for (const dx of [-R, R]) for (const dz of [-R, R]) {
      v.set(c.x + dx, c.y + dy, c.z + dz).project(V3.camera);
      const px = r.left + ((v.x + 1) / 2) * r.width;
      const py = r.top + ((1 - v.y) / 2) * r.height;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    }
    const W = innerWidth, H = innerHeight;
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(H, Math.ceil(y1));
    return { x: x0, y: y0, width: Math.max(8, x1 - x0), height: Math.max(8, y1 - y0) };
  };

  FP.tris = (a) => {
    const o = {};
    for (const k in a.meshes) {
      const g = a.meshes[k].geometry;
      o[k] = Math.round((g.index ? g.index.count : g.attributes.position.count) / 3);
    }
    o.sichtbar = (o.lit || 0) + (o.face || 0) + (o.glow || 0) + (o.aura || 0);
    return o;
  };

  // --- Teile mit Herkunft, Ecken, Normalen und Knochen-Gewichten (wie mergeRaw in drei-kern.js) ---
  const CAT = [['waffe', /at weapon3 \(/], ['schild', /at shield3 \(/], ['koecher', /at quiver3 \(/], ['umhang', /at (gearCape3|ninjaCapelet3) \(/], ['schulter', /at gearShoulders3 \(/]];
  const closedOf = new WeakMap();
  function isClosed(g) {
    if (closedOf.has(g)) return closedOf.get(g);
    const P = g.attributes.position;
    const I = g.index ? g.index.array : null;
    if (!g.boundingBox) g.computeBoundingBox();
    const sz = g.boundingBox.getSize(new THREE.Vector3());
    const q = Math.max(sz.x, sz.y, sz.z, 1e-6) * 2e-4;
    const ids = new Map();
    const vid = new Int32Array(P.count);
    for (let i = 0; i < P.count; i++) {
      const k = Math.round(P.getX(i) / q) + ',' + Math.round(P.getY(i) / q) + ',' + Math.round(P.getZ(i) / q);
      let id = ids.get(k);
      if (id === undefined) { id = ids.size; ids.set(k, id); }
      vid[i] = id;
    }
    const edges = new Map();
    const nt = I ? I.length / 3 : Math.floor(P.count / 3);
    const edge = (x, y) => { const k = x < y ? x * 4194304 + y : y * 4194304 + x; edges.set(k, (edges.get(k) || 0) + 1); };
    for (let t = 0; t < nt; t++) {
      const a = vid[I ? I[t * 3] : t * 3], b = vid[I ? I[t * 3 + 1] : t * 3 + 1], c = vid[I ? I[t * 3 + 2] : t * 3 + 2];
      if (a === b || b === c || a === c) continue;
      edge(a, b); edge(b, c); edge(c, a);
    }
    let open = 0;
    for (const n of edges.values()) if (n === 1) open++;
    const r = edges.size > 0 && open <= edges.size * 0.02;
    closedOf.set(g, r);
    return r;
  }
  // Name eines Teils: die zwei innersten Baufunktionen (…3) und der Knochen, z. B. „gearShoulders3>coneAlong@Brust“
  function partName(src, boneName) {
    const names = [];
    for (const m of src.matchAll(/at (?:new )?([\w$.]+) \(/g)) names.push(m[1]);
    const d = names.filter((n) => /3$/.test(n) && !/^(humanoid3|model3|Bake3\.\w+)$/.test(n));
    return (d.length > 1 ? d[1] + '>' + d[0] : d.length ? d[0] : 'Körper') + '@' + boneName;
  }

  function bakeParts(p) {
    const b = new Bake3(true);
    const lim = Error.stackTraceLimit;
    Error.stackTraceLimit = 80;
    FP.rec = b;
    let info;
    try { info = humanoid3(b, playerConfig3(p)); } finally { FP.rec = null; Error.stackTraceLimit = lim; }
    const legB = new Set([BH.legL, BH.legR]);
    const armB = new Set([BH.armL, BH.armR, BH.handL, BH.handR]);
    if (info.joints) {
      for (const k of info.joints.shin) legB.add(k);
      for (const k of info.joints.foot) legB.add(k);
      for (const k of info.joints.fore) armB.add(k);
    }
    const group = (bone) => bone === BH.head ? 'kopf' : bone === BH.chest || bone === BH.hips ? 'rumpf' : legB.has(bone) ? 'beine'
      : armB.has(bone) ? 'arme' : bone === BH.cape ? 'umhang' : 'sonst';
    const BN = { [BH.root]: 'Wurzel', [BH.hips]: 'Hüfte', [BH.chest]: 'Brust', [BH.head]: 'Kopf', [BH.armL]: 'Arm l', [BH.armR]: 'Arm r', [BH.handL]: 'Hand l', [BH.handR]: 'Hand r', [BH.legL]: 'Bein l', [BH.legR]: 'Bein r', [BH.cape]: 'Umhang' };
    if (info.joints) {
      const J = info.joints;
      [[J.fore, 'Unterarm'], [J.shin, 'Schienbein'], [J.foot, 'Fuß']].forEach(([ks, nm]) => { BN[ks[0]] = nm + ' l'; BN[ks[1]] = nm + ' r'; });
    }
    const parts = [];
    const v = new THREE.Vector3();
    const w = new THREE.Vector3();
    // Schlüssel der geteilten Formen (geo3), damit „Körper“-Teile erkennbar bleiben (z. B. olimb… = Bein, lathe… = Robe)
    const geoKey = new Map();
    if (typeof GEO3 !== 'undefined') for (const [k, g] of GEO3) geoKey.set(g, k);
    for (const key of ['lit', 'face']) for (const it of b.lists[key] || []) {
      if (it.tpl || !it.geo || !it.geo.attributes.position) continue;
      const g = it.geo;
      const P = g.attributes.position;
      const N = g.attributes.normal;
      const SI = g.attributes.skinIndex;
      const SW = g.attributes.skinWeight;
      const m = it.parent ? it.parent.clone().multiply(it.m) : it.m;
      const nm = new THREE.Matrix3().getNormalMatrix(m);
      const n = P.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Float32Array(n * 4);
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < n; i++) {
        v.set(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m);
        if (it.warp) it.warp(v);
        pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
        if (v.x < lo[0]) lo[0] = v.x; if (v.y < lo[1]) lo[1] = v.y; if (v.z < lo[2]) lo[2] = v.z;
        if (v.x > hi[0]) hi[0] = v.x; if (v.y > hi[1]) hi[1] = v.y; if (v.z > hi[2]) hi[2] = v.z;
        if (N) {
          w.set(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(nm).normalize();
          nor[i * 3] = w.x; nor[i * 3 + 1] = w.y; nor[i * 3 + 2] = w.z;
        }
        if (SI) {
          for (let c = 0; c < 4; c++) { si[i * 4 + c] = SI.array[i * 4 + c]; sw[i * 4 + c] = SW.array[i * 4 + c]; }
        } else {
          si[i * 4] = it.bone;
          sw[i * 4] = 1;
          if (it.skin) it.skin(v, si, sw, i * 4);
        }
      }
      const src = it.src || '';
      let cat = null;
      for (const [c, re] of CAT) if (re.test(src)) { cat = c; break; }
      if (!cat) cat = group(it.bone);
      const I = g.index ? g.index.array : null;
      const pname = partName(src, BN[it.bone] || 'Knochen ' + it.bone);
      parts.push({
        cat, name: pname, fn: pname.split('@')[0], geo: (geoKey.get(g) || '').slice(0, 28), mat: key, color: it.color, n, pos, nor, si, sw, idx: I, nt: I ? I.length / 3 : Math.floor(n / 3),
        size: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), closed: N ? isClosed(g) : false, rest: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]
      });
    }
    return { parts, info };
  }

  // Ecken (und Normalen) in eine Haltung: S je Knochen die Matrix Knochen × Ruhe-Kehrwert (ohne die Figurengruppe)
  function posePart(pt, S) {
    if (!pt.pp) { pt.pp = new Float32Array(pt.n * 3); pt.pn = new Float32Array(pt.n * 3); }
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pt.n; i++) {
      const vx = pt.pos[i * 3], vy = pt.pos[i * 3 + 1], vz = pt.pos[i * 3 + 2];
      const qx = pt.nor[i * 3], qy = pt.nor[i * 3 + 1], qz = pt.nor[i * 3 + 2];
      let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0;
      for (let c = 0; c < 4; c++) {
        const wt = pt.sw[i * 4 + c];
        if (!wt) continue;
        const o = pt.si[i * 4 + c] * 16;
        x += wt * (S[o] * vx + S[o + 4] * vy + S[o + 8] * vz + S[o + 12]);
        y += wt * (S[o + 1] * vx + S[o + 5] * vy + S[o + 9] * vz + S[o + 13]);
        z += wt * (S[o + 2] * vx + S[o + 6] * vy + S[o + 10] * vz + S[o + 14]);
        nx += wt * (S[o] * qx + S[o + 4] * qy + S[o + 8] * qz);
        ny += wt * (S[o + 1] * qx + S[o + 5] * qy + S[o + 9] * qz);
        nz += wt * (S[o + 2] * qx + S[o + 6] * qy + S[o + 10] * qz);
      }
      const l = Math.hypot(nx, ny, nz) || 1;
      pt.pp[i * 3] = x; pt.pp[i * 3 + 1] = y; pt.pp[i * 3 + 2] = z;
      pt.pn[i * 3] = nx / l; pt.pn[i * 3 + 1] = ny / l; pt.pn[i * 3 + 2] = nz / l;
      if (x < box[0]) box[0] = x; if (y < box[1]) box[1] = y; if (z < box[2]) box[2] = z;
      if (x > box[3]) box[3] = x; if (y > box[4]) box[4] = y; if (z > box[5]) box[5] = z;
    }
    pt.box = box;
  }
  // Tiefe eines Punkts in einem geschlossenen Teil: nächste Ecke und ihre Normale (bei gleich nahen Ecken, etwa an
  // Kanten, zählt die nach außen zeigende); 0 = außen
  function depthIn(pb, x, y, z) {
    const B = pb.box;
    if (x < B[0] || y < B[1] || z < B[2] || x > B[3] || y > B[4] || z > B[5]) return 0;
    const P = pb.pp, N = pb.pn;
    let best = Infinity;
    for (let i = 0; i < pb.n; i++) {
      const dx = x - P[i * 3], dy = y - P[i * 3 + 1], dz = z - P[i * 3 + 2];
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < best) best = d2;
    }
    const lim = (Math.sqrt(best) + 0.004) ** 2;
    let dot = -Infinity;
    for (let i = 0; i < pb.n; i++) {
      const dx = x - P[i * 3], dy = y - P[i * 3 + 1], dz = z - P[i * 3 + 2];
      if (dx * dx + dy * dy + dz * dz > lim) continue;
      const d = dx * N[i * 3] + dy * N[i * 3 + 1] + dz * N[i * 3 + 2];
      if (d > dot) dot = d;
    }
    return dot < 0 ? -dot : 0;
  }
  function boxHit(a, b, m) {
    return a[0] <= b[3] + m && b[0] <= a[3] + m && a[1] <= b[4] + m && b[1] <= a[4] + m && a[2] <= b[5] + m && b[2] <= a[5] + m;
  }
  // Prüfling A (alle Teile) gegen Körper B (nur geschlossene Teile ab 0,03 Größe)
  const PAIRS = [['schulter', 'kopf'], ['kopf', 'schulter'], ['schulter', 'rumpf'], ['waffe', 'beine'], ['waffe', 'rumpf'], ['waffe', 'kopf'], ['schild', 'rumpf'], ['schild', 'beine'], ['umhang', 'beine']];
  function testPair(parts, A, B, pose, tiefe, hits) {
    const as = parts.filter((pt) => pt.cat === A);
    const bs = parts.filter((pt) => pt.cat === B && pt.closed && pt.size >= 0.03);
    for (const pa of as) {
      let worst = null;
      for (const pb of bs) {
        if (pb === pa || !boxHit(pa.box, pb.box, 0)) continue;
        let n = 0, dmax = 0, wo = null;
        const probe = (x, y, z) => {
          const d = depthIn(pb, x, y, z);
          if (d > tiefe) { n++; if (d > dmax) { dmax = d; wo = [x, y, z]; } }
        };
        const P = pa.pp;
        for (let i = 0; i < pa.n; i++) probe(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
        for (let t = 0; t < pa.nt; t++) {
          const i0 = pa.idx ? pa.idx[t * 3] : t * 3, i1 = pa.idx ? pa.idx[t * 3 + 1] : t * 3 + 1, i2 = pa.idx ? pa.idx[t * 3 + 2] : t * 3 + 2;
          probe((P[i0 * 3] + P[i1 * 3] + P[i2 * 3]) / 3, (P[i0 * 3 + 1] + P[i1 * 3 + 1] + P[i2 * 3 + 1]) / 3, (P[i0 * 3 + 2] + P[i1 * 3 + 2] + P[i2 * 3 + 2]) / 3);
        }
        if (n && (!worst || dmax > worst.d)) worst = { b: pb, d: dmax, n, wo };
      }
      if (worst) hits.push({ haltung: pose, paar: A + '/' + B, a: pa.name, b: worst.b.name, aGeo: pa.geo, bGeo: worst.b.geo, tiefe: worst.d, punkte: worst.n, at: pa.rest, wo: worst.wo });
    }
  }

  // Haltungen: Ruhe, Lauf (vier Zeitpunkte des Schritts: Phase 0, ¼, ½, ¾), Angriff (erster Schlag bei 25, 50, 80 %)
  const POSES = [
    { name: 'ruhe' },
    { name: 'lauf1', wph: 0 }, { name: 'lauf2', wph: Math.PI / 2 }, { name: 'lauf3', wph: Math.PI }, { name: 'lauf4', wph: Math.PI * 1.5 },
    { name: 'angriff1', sw: 0.25 }, { name: 'angriff2', sw: 0.5 }, { name: 'angriff3', sw: 0.8 }
  ];
  FP.poseNames = POSES.map((x) => x.name);
  // Zustand vor syncPlayer3 setzen; walk3 zählt bei stehender Figur 5,5·dt weiter, darum vorher abziehen
  function setPose(p, a, ps, dt) {
    p.moving = ps.wph != null;
    if (ps.wph != null) { a.wph = ps.wph - 5.5 * dt; a.wk = 1; } else a.wk = 0;
    if (ps.sw != null) { p.swingKind = 'combo'; p.combo = 0; p.swingDur = 0.6; p.swing = 0.6 * (1 - ps.sw); } else p.swing = 0;
  }
  // Haltung für Bilder festhalten: vor jedem Bild der Spielfigur denselben Zustand setzen (FP.hold)
  const origSync = syncPlayer3;
  window.syncPlayer3 = function (p, dt) {
    const ps = FP.hold;
    if (ps && p === game.player) {
      const a = p.__k3 && actors3.get(p.__k3);
      if (a) setPose(p, a, ps, dt);
    }
    return origSync.call(this, p, dt);
  };
  FP.holdPose = (name) => {
    FP.hold = POSES.find((x) => x.name === name) || null;
    if (!FP.hold) { game.player.moving = false; game.player.swing = 0; }
  };

  // Haltungen vom Spiel stellen lassen (syncPlayer3 an der echten Figur, alles in einem Zug, danach zurück)
  function poses(p, a) {
    const keep = { moving: p.moving, swing: p.swing, swingDur: p.swingDur, swingKind: p.swingKind, combo: p.combo, wph: a.wph, wk: a.wk };
    const out = [];
    const Gi = new THREE.Matrix4();
    const M = new THREE.Matrix4();
    const grab = (name) => {
      a.group.updateMatrixWorld(true);
      Gi.copy(a.group.matrixWorld).invert();
      const nb = a.skeleton.bones.length;
      const S = new Float32Array(nb * 16);
      for (let k = 0; k < nb; k++) {
        M.multiplyMatrices(a.skeleton.bones[k].matrixWorld, a.skeleton.boneInverses[k]).premultiply(Gi);
        S.set(M.elements, k * 16);
      }
      out.push({ name, S });
    };
    // feste Spielzeit, damit jeder Lauf dieselben Haltungen prüft; die Ruhe an sechs Zeitpunkten (Atmen, Wiegen und
    // Gewichtswechsel alle 6,5–8,5 s in life3), sonst kamen Grenzfälle wie Schildrand oder Fächerknauf nur manchmal
    const t0 = game.time;
    try {
      for (const ps of POSES) {
        const zeiten = ps.name === 'ruhe' ? [0, 2.5, 5, 7.5, 10, 12.5] : [0];
        for (const dz of zeiten) {
          game.time = 40 + dz;
          // Ruhehaltung der Waffe voll eingeblendet (a.restK, syncPlayer3): nach einem Angriff, auch dem der vorigen
          // Figur, stand sie sonst in der ersten Probe erst halb und meldete Treffer, die es im Spiel nicht gibt
          if (ps.sw == null) { a.restK = 1; a.restT = game.time; }
          for (let i = 0; i < 20; i++) {
            setPose(p, a, ps, 1 / 60);
            origSync(p, 1 / 60);
          }
          grab(ps.name);
        }
      }
    } finally {
      game.time = t0;
      p.moving = keep.moving;
      p.swing = keep.swing;
      p.swingDur = keep.swingDur;
      p.swingKind = keep.swingKind;
      p.combo = keep.combo;
      a.wph = keep.wph;
      a.wk = keep.wk;
    }
    return out;
  }

  FP.probe = ({ tiefe }) => {
    const p = game.player;
    const a = p.__k3 && actors3.get(p.__k3);
    if (!a) return { err: 'keine 3D-Figur' };
    const res = { tris: FP.tris(a), treffer: [] };
    const { parts, info } = bakeParts(p);
    if (info.rig.length !== a.skeleton.bones.length) return Object.assign(res, { err: 'Knochenzahl ungleich (' + info.rig.length + '/' + a.skeleton.bones.length + ')' });
    // Dreiecke (lit und face) je Teilgruppe und je Baufunktion, die größten zuerst
    const jeGruppe = {}, jeBau = {};
    for (const pt of parts) {
      jeGruppe[pt.cat] = (jeGruppe[pt.cat] || 0) + pt.nt;
      jeBau[pt.fn] = (jeBau[pt.fn] || 0) + pt.nt;
    }
    const sortiert = (o) => Object.fromEntries(Object.entries(o).sort((x, y) => y[1] - x[1]));
    res.dreieckeJeGruppe = sortiert(jeGruppe);
    res.dreieckeJeBau = Object.fromEntries(Object.entries(sortiert(jeBau)).slice(0, 12));
    const hits = [];
    for (const ps of poses(p, a)) {
      for (const pt of parts) posePart(pt, ps.S);
      for (const [A, B] of PAIRS) testPair(parts, A, B, ps.name, tiefe, hits);
    }
    // gleiche Paare über die Haltungen zusammenfassen
    const by = new Map();
    for (const h of hits) {
      const k = h.paar + '|' + h.a + '|' + h.b + '|' + h.aGeo + '|' + h.bGeo;
      let e = by.get(k);
      if (!e) by.set(k, (e = { paar: h.paar, a: h.a, b: h.b, aGeo: h.aGeo, bGeo: h.bGeo, tiefe: 0, punkte: 0, haltungen: [], at: h.at.map((x) => +x.toFixed(2)) }));
      // je Haltung die größte Tiefe und ihr tiefster Punkt (Modellmaße, die rechte Seite der Figur bei negativem x)
      e.je = e.je || {};
      const j = e.je[h.haltung];
      if (!j || h.tiefe > j.tiefe) e.je[h.haltung] = { tiefe: +h.tiefe.toFixed(3), wo: h.wo.map((x) => +x.toFixed(2)) };
      e.tiefe = Math.max(e.tiefe, +h.tiefe.toFixed(3));
      e.punkte = Math.max(e.punkte, h.punkte);
      if (!e.haltungen.includes(h.haltung)) e.haltungen.push(h.haltung);
    }
    res.treffer = [...by.values()].sort((x, y) => y.tiefe - x.tiefe);
    return res;
  };
}

// --- Kontaktbogen: Bilder als Raster (Zeilen Geschlecht, Spalten Klasse und Waffe) ---------------------------------
// Kontaktbogen: rows ist eine Liste von Zeilen, jede Zelle { file, label, tris, hits }
async function contactSheet(page, file, title, rows) {
  const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  const html = `<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:#1c1f24;color:#e8e4da;font:15px system-ui,sans-serif;padding:14px;width:max-content}
    h1{font-size:19px;margin:0 0 10px} .row{display:flex;gap:10px;margin-bottom:10px}
    .cell{background:#2a2e35;padding:6px;border-radius:6px;text-align:center}
    .cell img{height:420px;display:block;margin:0 auto 4px;image-rendering:pixelated}
    .t{font-weight:600} .ok{color:#8fd18f} .bad{color:#ff8a7a}</style>
    <h1>${esc(title)}</h1>
    ${rows.map((r) => `<div class="row">${r.map((c) => `<div class="cell"><img src="data:image/png;base64,${fs.readFileSync(c.file).toString('base64')}">
      <div class="t">${esc(c.label)}</div><div>${esc(c.tris)}</div><div class="${c.hits ? 'bad' : 'ok'}">${c.hits ? c.hits + ' Überschneidung' + (c.hits > 1 ? 'en' : '') : 'keine Überschneidung'}</div></div>`).join('')}</div>`).join('')}`;
  await page.setContent(html);
  await page.waitForTimeout(150);
  await page.screenshot({ path: file, fullPage: true, type: 'jpeg', quality: 86 });
}

const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

(async () => {
  fs.mkdirSync(CFG.aus, { recursive: true });
  const { srv, url } = await startServer();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: CFG.groesse[0], height: CFG.groesse[1] }, deviceScaleFactor: CFG.dpr, bypassCSP: true });
  await ctx.route('**/sw.js', (r) => r.fulfill({ status: 404, body: '' }));
  await ctx.route((u) => !/^https?:\/\/127\.0\.0\.1/.test(u.href) && !/^(data|blob):/.test(u.href), (r) => r.abort());
  const pg = await ctx.newPage();
  const errs = [];
  pg.on('pageerror', (e) => errs.push(String((e && e.stack) || e).split('\n').slice(0, 3).join(' | ')));
  const optsLS = { optsVer: 5, view: '3d', graphics: 'hoch', music: false, volume: 0, lang: 'de', names: false, numbers: false, camera: CFG.kameras[0], leistung: 'max', fps: '60' };
  await pg.addInitScript((v) => {
    localStorage.setItem('seelenstein.optionen', JSON.stringify(v));
    localStorage.setItem('seelenstein.tipps', '1');
  }, optsLS);
  await pg.goto(url + '?quelle=ios', { timeout: 240000, waitUntil: 'domcontentloaded' });
  await pg.waitForFunction(() => typeof startGame === 'function' && typeof game !== 'undefined' && game.world, null, { timeout: 180000 });
  await pg.waitForTimeout(500);
  await pg.addScriptTag({ content: '(' + pageLib.toString() + ')();' });
  const version = await pg.evaluate(() => (typeof GAME_VERSION !== 'undefined' ? GAME_VERSION : '?'));
  const kinds = await pg.evaluate(() => CLASS_WEAPON_KINDS);

  const report = { version, datum: new Date().toISOString(), tiefe: CFG.tiefe, figuren: [] };
  const lines = [];
  const say = (s) => { console.log(s); lines.push(s); };
  say(`Seelenstein ${version} – Prüfbilder der Spielerfiguren (Mindesttiefe einer Überschneidung ${CFG.tiefe})`);
  const shots = [];
  const poseSheets = [];
  const poseNames = await pg.evaluate(() => __FP.poseNames);
  for (const cls of CFG.klassen) {
    const wk = CFG.waffen === 'alle' ? kinds[cls] : CFG.waffen ? list(CFG.waffen).filter((k) => kinds[cls].includes(k)) : [kinds[cls][0]];
    for (const kind of wk.length ? wk : [kinds[cls][0]]) for (const sex of CFG.geschlecht) {
      const tag = `${cls}-${sex ? 'w' : 'm'}${wk.length > 1 ? '-' + kind : ''}`;
      let first = true;
      for (const tier of CFG.stufen) {
        const o = { cls, sex, kind, tier, plus: CFG.plus, weg: CFG.weg };
        const st = first ? await pg.evaluate((x) => __FP.start(x), o) : await pg.evaluate((x) => __FP.equip(x), o);
        first = false;
        if (!st.ok) say(`  ${tag} Stufe ${tier}: Figur nicht fertig gebaut`);
        const pr = await pg.evaluate((x) => __FP.probe(x), { tiefe: CFG.tiefe });
        const T = pr.tris || {};
        const fig = { klasse: cls, geschlecht: sex ? 'w' : 'm', waffe: st.kind, stufe: tier, name: st.stufe, dreiecke: T, dreieckeJeGruppe: pr.dreieckeJeGruppe || {}, dreieckeJeBau: pr.dreieckeJeBau || {}, treffer: pr.treffer || [], fehler: pr.err || null, bilder: {} };
        report.figuren.push(fig);
        say(`${tag.padEnd(22)} Stufe ${tier} ${String(st.stufe).padEnd(10)} sichtbar ${fmt(T.sichtbar || 0).padStart(6)} (lit ${fmt(T.lit || 0)}, face ${fmt(T.face || 0)}, glow ${fmt(T.glow || 0)}${T.aura ? ', aura ' + fmt(T.aura) : ''})  Schatten ${fmt(T.shadow || 0)}  Überschneidungen ${fig.treffer.length}${pr.err ? '  FEHLER ' + pr.err : ''}`);
        const k1 = (n) => (n / 1000).toFixed(1).replace('.', ',') + 'k';
        say(`    je Gruppe: ${Object.entries(fig.dreieckeJeGruppe).map(([k, n]) => k + ' ' + k1(n)).join(', ')}`);
        say(`    größte Bauteile: ${Object.entries(fig.dreieckeJeBau).slice(0, 8).map(([k, n]) => k + ' ' + k1(n)).join(', ')}`);
        for (const h of fig.treffer) say(`    ${h.paar.padEnd(16)} ${h.a} [${h.aGeo}] in ${h.b} [${h.bGeo}]: Tiefe ${h.tiefe}, ${h.punkte} Punkte, ${h.haltungen.map((n) => `${n} ${h.je[n].tiefe} bei (${h.je[n].wo.join(', ')})`).join(', ')}`);
        if (CFG.haltungen) {
          await pg.evaluate((c) => __FP.camera(c), 'schulter');
          const dir = path.join(CFG.aus, 'haltungen', 'stufe' + tier);
          fs.mkdirSync(dir, { recursive: true });
          const rows = [];
          for (const v of CFG.ansichten) {
            const row = [];
            for (const ps of poseNames) {
              await pg.evaluate((x) => { __FP.holdPose(x.ps); __FP.face(x.f); }, { ps, f: ANSICHTEN[v] });
              await pg.waitForTimeout(row.length ? 350 : 900);
              const clip = await pg.evaluate(() => __FP.clip());
              const file = path.join(dir, `${tag}-${v}-${ps}.png`);
              await pg.screenshot({ path: file, clip });
              const n = fig.treffer.filter((h) => h.haltungen.includes(ps)).length;
              row.push({ file, label: `${v} · ${ps}`, tris: fig.treffer.filter((h) => h.haltungen.includes(ps)).map((h) => h.paar).filter((x, i, a) => a.indexOf(x) === i).join(', ') || '–', hits: n });
            }
            rows.push(row);
          }
          await pg.evaluate(() => __FP.holdPose(null));
          poseSheets.push({ file: path.join(CFG.aus, `haltungen-${tag}-stufe${tier}.jpg`), title: `Seelenstein ${version} · ${tag} · Stufe ${tier} (${st.stufe}) · Haltungen im Schulterblick`, rows });
        }
        if (!CFG.bilder) continue;
        for (const cam of CFG.kameras) {
          await pg.evaluate((c) => __FP.camera(c), cam);
          await pg.waitForTimeout(900);
          const dir = path.join(CFG.aus, 'bilder', cam, 'stufe' + tier);
          fs.mkdirSync(dir, { recursive: true });
          for (const v of CFG.ansichten) {
            await pg.evaluate((f) => __FP.face(f), ANSICHTEN[v]);
            await pg.waitForTimeout(700);
            await pg.evaluate((f) => __FP.face(f), ANSICHTEN[v]);
            await pg.waitForTimeout(300);
            const clip = await pg.evaluate(() => __FP.clip());
            const file = path.join(dir, `${tag}-${v}.png`);
            await pg.screenshot({ path: file, clip });
            fig.bilder[cam + '/' + v] = path.relative(CFG.aus, file);
            shots.push({ cam, tier, view: v, sex, file, label: `${cls} ${sex ? 'w' : 'm'}${wk.length > 1 ? ' ' + kind : ''}`, tris: fmt(T.sichtbar || 0) + ' Dreiecke', hits: fig.treffer.length, stufe: st.stufe });
          }
        }
      }
    }
  }

  // Kontaktbögen je Kamera, Stufe und Ansicht
  if (shots.length || poseSheets.length) {
    const sheet = await ctx.newPage();
    for (const cam of CFG.kameras) for (const tier of CFG.stufen) for (const v of CFG.ansichten) {
      const cells = shots.filter((s) => s.cam === cam && s.tier === tier && s.view === v);
      if (!cells.length) continue;
      const file = path.join(CFG.aus, `bogen-${cam}-stufe${tier}-${v}.jpg`);
      const rows = [0, 1].map((sex) => cells.filter((c) => c.sex === sex)).filter((r) => r.length);
      await contactSheet(sheet, file, `Seelenstein ${version} · Stufe ${tier} (${cells[0].stufe}) · ${v} · ${cam === 'schulter' ? 'Schulterblick, Zoom 0,6' : 'feste Kamera, Zoom 1'}`, rows);
    }
    // Haltungsbögen je Figur: Zeilen Ansicht, Spalten Haltung
    for (const h of poseSheets) await contactSheet(sheet, h.file, h.title, h.rows);
    await sheet.close();
  }

  // Zusammenfassung
  const figs = report.figuren;
  const vis = figs.map((f) => f.dreiecke.sichtbar || 0);
  const sh = figs.map((f) => f.dreiecke.shadow || 0);
  const nHits = figs.reduce((s, f) => s + f.treffer.length, 0);
  say('');
  say(`${figs.length} Figuren: sichtbar ${fmt(Math.min(...vis))}–${fmt(Math.max(...vis))} Dreiecke (Ziel höchstens etwa 24.000), Schatten ${fmt(Math.min(...sh))}–${fmt(Math.max(...sh))} (Ziel etwa 7.000)`);
  const over = figs.filter((f) => (f.dreiecke.sichtbar || 0) > 24000);
  if (over.length) say(`  über 24.000: ${over.map((f) => `${f.klasse} ${f.geschlecht} Stufe ${f.stufe} (${fmt(f.dreiecke.sichtbar)})`).join(', ')}`);
  say(`Überschneidungen: ${nHits} in ${figs.filter((f) => f.treffer.length).length} Figuren`);
  say(`Seitenfehler im Browser: ${errs.length}${errs.length ? ' – ' + errs.slice(0, 3).join(' || ') : ''}`);
  report.seitenfehler = errs;
  fs.writeFileSync(path.join(CFG.aus, 'bericht.json'), JSON.stringify(report, null, 1));
  fs.writeFileSync(path.join(CFG.aus, 'bericht.txt'), lines.join('\n') + '\n');
  console.log('Ausgabe: ' + CFG.aus);
  await browser.close();
  srv.close();
  process.exit(CFG.streng && nHits ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
