#!/usr/bin/env node
// Seelenstein – Pixelbilder der Monster für die 2D-Ansicht (seit 16.91)
//
// Die 2D-Ansicht zeigt dieselben Körper und Bewegungen wie die 3D-Ansicht: Dieses Werkzeug startet das Spiel in Chromium
// (eigener kleiner Webserver auf das Repo), stellt jedes Monster in seine Haltungen (seite.js) und legt die Bilder roh ab;
// packen.py macht daraus je Art einen Bogen (bilder/mobs2d/<art>.webp) und das Verzeichnis js/mobs2d-daten.js.
//
// Aufruf (im Repo-Ordner):
//   node tools/mobs2d/backen.js --aus /tmp/mobs2d                    alle Arten (mit vier Kernen etwa eine Viertelstunde)
//   node tools/mobs2d/backen.js --aus /tmp/mobs2d wolf ork morrak    nur diese
//   Optionen: --teil 1/3 (nur jede dritte Art, für mehrere Läufe nebeneinander)  --neu (auch schon gebackene)
//   python3 tools/mobs2d/packen.py /tmp/mobs2d                       danach: Bögen und Verzeichnis schreiben
// Neu backen, wenn sich ein Körper, eine Farbe oder eine Bewegung in 3D ändert oder eine Art dazukommt.
// Voraussetzung: Node mit Playwright und Chromium; Python mit numpy und Pillow.
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) {
  ({ chromium } = require(path.join(require('child_process').execSync('npm root -g').toString().trim(), 'playwright')));
}
const ROOT = path.resolve(__dirname, '../..');
const ARGS = process.argv.slice(2);
const arg = (k, d) => { const i = ARGS.indexOf(k); if (i < 0) return d; const v = ARGS[i + 1]; ARGS.splice(i, 2); return v; };
const flag = (k) => { const i = ARGS.indexOf(k); if (i < 0) return false; ARGS.splice(i, 1); return true; };
const AUS = path.resolve(arg('--aus', '/tmp/mobs2d'));
const [TEIL, TEILE] = arg('--teil', '1/1').split('/').map(Number);
const NEU = flag('--neu');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(AUS, { recursive: true });
  const srv = http.createServer((q, a) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p));
    if (!f.startsWith(ROOT) || /[\\/]sw\.js$/.test(f)) { a.writeHead(404); return a.end(); }
    fs.readFile(f, (e, d) => { if (e) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); a.end(d); });
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 320, height: 200 }, deviceScaleFactor: 1, bypassCSP: true, serviceWorkers: 'block' });
  await ctx.route((u) => !u.href.startsWith(url) && !/^(data|blob):/.test(u.href), (r) => r.abort());
  const pg = await ctx.newPage();
  const fehler = [];
  pg.on('pageerror', (e) => fehler.push(String((e && e.stack) || e).split('\n').slice(0, 3).join(' | ')));
  await pg.addInitScript(() => {
    localStorage.setItem('seelenstein.optionen', JSON.stringify({ optsVer: 5, view: '3d', graphics: 'hoch', music: false, volume: 0, lang: 'de' }));
    localStorage.setItem('seelenstein.tipps', '1');
  });
  await pg.goto(url, { timeout: 240000, waitUntil: 'domcontentloaded' });
  await pg.waitForFunction(() => typeof startGame === 'function' && typeof game !== 'undefined' && game.world, null, { timeout: 180000 });
  await pg.evaluate(async () => {
    startGame(newCharacter('Mira', 'ninja', 1), 0);
    for (let i = 0; i < 200 && !(V3.on && V3.gl); i++) await new Promise((r) => setTimeout(r, 100));
    await new Promise((r) => setTimeout(r, 800));
    // Spiel anhalten: ab hier läuft die Uhr nur noch in seite.js
    window.requestAnimationFrame = () => 0;
    await new Promise((r) => setTimeout(r, 200));
    game.monsters = [];
  });
  await pg.evaluate(fs.readFileSync(path.join(__dirname, 'seite.js'), 'utf8'));
  // alle Monster und die Mini-Bosse unter den Haustieren
  let ids = ARGS.length ? ARGS : await pg.evaluate(() => Object.keys(MONSTER_TYPES).filter((id) => !MONSTER_TYPES[id].crystal).concat(HAUSTIERE.filter((d) => d.mini).map((d) => d.id)));
  ids = ids.filter((id, i) => i % TEILE === TEIL - 1);
  let n = 0;
  for (const id of ids) {
    const f = path.join(AUS, id + '.json');
    if (!NEU && !ARGS.length && fs.existsSync(f)) continue;
    const t0 = Date.now();
    try {
      const A = await pg.evaluate((id) => (MONSTER_TYPES[id] ? window.M2D.art(id) : window.M2D.mini(id)), id);
      if (!A) { console.log('ohne Modell', id); continue; }
      fs.writeFileSync(f, JSON.stringify(A));
      n++;
      console.log(`${id} ${Math.round(A.hoehe)} (alt ${Math.round(A.alt)}) Schritt ${A.gang.T.toFixed(2)} s ${Math.round(A.gang.L)} Rest ${A.gang.r} – ${Date.now() - t0} ms`);
    } catch (e) { console.log('!!!', id, String(e).slice(0, 400)); }
  }
  console.log('fertig', n, 'Fehler', JSON.stringify(fehler.slice(0, 5)));
  await browser.close();
  srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
