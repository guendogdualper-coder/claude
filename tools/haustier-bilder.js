// Porträts der Haustiere (seit 15.93): zeichnet jedes Haustier aus seinem echten 3D-Modell von vorn (leicht gedreht) in
// einer eigenen kleinen Bühne mit durchsichtigem Hintergrund (Tiermodell HST_BAU3). Seit 15.94 haben die Mini-Bosse
// gezeichnete Bilder (tools/haustier-svg/<id>.svg: von vorn, mit Umriss, Schattierung und den Merkmalen ihres Bosses –
// die groben Bossmodelle waren als Bild kaum zu erkennen); liegt dort ein SVG, wird es statt des Modells genommen.
// Alles wird gleich zugeschnitten und als bilder/haustiere/<id>.webp abgelegt, dazu die dunkle
// Silhouette für noch nicht gefundene Tiere (<id>-d.webp). Das Spiel zeigt nur diese fertigen Bilder (Sammlung,
// Steckbrief; auch im 2D-Modus, kein WebGL im Fenster). Nach einer Änderung an einem Modell einfach neu erzeugen.
// Aufruf: node tools/haustier-bilder.js [URL] [Zielordner]
// Voraussetzung: das Spiel läuft auf einem lokalen Server (z. B. python3 -m http.server 8795 im Projektordner)
// und Playwright (Chromium) ist installiert. Mit NUR=id1,id2 nur diese Tiere.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.argv[2] || 'http://localhost:8795/';
const OUT = process.argv[3] || path.join(__dirname, '..', 'bilder', 'haustiere');
// Ausgabegröße: das runde Bild im Steckbrief ist 112 CSS-Pixel groß, am Handy bis dreifach
const OW = 336;
const NUR = (process.env.NUR || '').split(',').filter(Boolean);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('seelenstein.optionen', JSON.stringify({ graphics: 'hoch', optsVer: 2, sound: false, music: false })));
  await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await p.waitForFunction(() => typeof HAUSTIERE !== 'undefined' && typeof makeActor === 'function' && typeof monsterBuild === 'function', null, { timeout: 120000 });
  await p.waitForTimeout(1000);

  // Bühne: eigener Renderer in großer Auflösung, durchsichtiger Hintergrund. Licht wie beim Figurenbild im Inventar
  // (v3Portrait), etwas heller, dazu ein Gegenlicht von hinten oben (helle Kante, das Tier hebt sich vom dunklen Rund ab).
  // Danach eng ausgeschnitten (Rand aus dem Alphakanal), mittig und quadratisch eingepasst, schrittweise verkleinert.
  await p.evaluate((OW) => {
    const RW = 1200;
    const c = document.createElement('canvas');
    c.width = RW;
    c.height = RW;
    const R = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true });
    R.setClearColor(0x000000, 0);
    R.setSize(RW, RW, false);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 400);
    scene.add(new THREE.HemisphereLight(0xe4f2ff, 0x5a4a3a, 0.62));
    const sun = new THREE.DirectionalLight(0xfff0d4, 0.82);
    sun.position.set(-4.5, 6, 6);
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xffe6c0, 0.42);
    rim.position.set(3, 7, -8);
    scene.add(rim);
    const fill = new THREE.DirectionalLight(0xd8e4ff, 0.2);
    fill.position.set(5, 2, 5);
    scene.add(fill);
    let actor = null;
    window.__hstShot = (id, yaw, pad, hoch) => {
      const D = HAUSTIERE.find((x) => x.id === id);
      if (actor) scene.remove(actor.group);
      const mini = D.art === 'mini';
      const typ = mini ? D.mini.typ : null;
      const model = model3('hstbild:' + id, (bb) => {
        if (mini) {
          bb.ohneKreis = true;
          return monsterBuild(bb, typ, 0);
        }
        const r = HST_BAU3[id](bb);
        r.scale = HST.gross3 / HST.K3;
        return r;
      });
      actor = makeActor(model);
      actor.group.traverse((m) => { if (m.isMesh) m.frustumCulled = false; });
      if (actor.blob) actor.blob.visible = false;
      if (actor.aura) actor.aura.visible = false;
      scene.add(actor.group);
      resetBones(actor);
      actor.group.rotation.set(0, yaw, 0);
      actor.group.position.set(0, 0, 0);
      // Mini-Bosse in der ruhigen Haltung ihres Bosses (wie im Spiel, ohne Dauereffekte)
      if (mini) {
        const e = { id: 7, typeId: typ, type: MONSTER_TYPES[typ], r: 4, hp: 1, maxHp: 1, target: null, facing: 1, moving: false, x: 0, y: 0 };
        try {
          if (actor.model.boss3 && typeof bossAnim3 === 'function') {
            bossAnim3(actor, e, 0.016);
            if (typeof BS_LIVE3 !== 'undefined') BS_LIVE3.delete(actor);
          } else if (typeof animateCreature === 'function') animateCreature(actor, e, 0.016, false, 0, 0, 0);
        } catch (err) { /* Ruhehaltung */ }
        if (actor.aura) actor.aura.visible = false;
        actor.group.rotation.set(0, yaw, 0);
        actor.group.position.set(0, 0, 0);
      }
      actor.group.updateMatrixWorld(true);
      // Kamera: von vorn, etwas über der Mitte, so weit weg, dass alles hineinpasst (das Einpassen folgt unten)
      const box = new THREE.Box3().setFromObject(actor.group);
      const hgt = Math.max(0.2, box.max.y - Math.max(0, box.min.y));
      const half = Math.max(box.max.x, -box.min.x, box.max.z, -box.min.z, hgt * 0.4);
      const t = Math.tan((cam.fov * Math.PI) / 360);
      const dist = Math.max(hgt * 1.15, half * 2.3) / (2 * t) + half;
      const cy = Math.max(0, box.min.y) + hgt * 0.5;
      // hoch: Blick von schräg oben (flache Tiere mit Flügeln: Motte, Käfer, Salamander)
      const el = hoch || 0.16;
      cam.position.set(0, cy + dist * el, dist);
      cam.lookAt(0, cy, 0);
      cam.updateProjectionMatrix();
      R.render(scene, cam);
      return fit(c, pad);
    };
    // Zuschnitt und Ausgabe aus einem Bild (wird auf RW × RW gezeichnet)
    function fit(quelle, pad) {
      const big = document.createElement('canvas');
      big.width = RW;
      big.height = RW;
      const bx = big.getContext('2d');
      bx.drawImage(quelle, 0, 0, RW, RW);
      const d = bx.getImageData(0, 0, RW, RW).data;
      let x0 = RW, y0 = RW, x1 = -1, y1 = -1, cut = 0;
      for (let y = 0; y < RW; y++) for (let x = 0; x < RW; x++) {
        if (d[(y * RW + x) * 4 + 3] > 6) {
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (x === 0 || y === 0 || x === RW - 1 || y === RW - 1) cut++;
        }
      }
      if (x1 < 0) return { leer: true };
      const P = pad == null ? 0.07 : pad;
      const k = (OW * (1 - 2 * P)) / Math.max(x1 - x0 + 1, y1 - y0 + 1);
      const w = (x1 - x0 + 1) * k;
      const h = (y1 - y0 + 1) * k;
      let src = big, sx = x0, sy = y0, sw = x1 - x0 + 1, sh = y1 - y0 + 1;
      while (sw * 0.5 > w * 1.01) {
        const m = document.createElement('canvas');
        m.width = Math.ceil(sw * 0.5);
        m.height = Math.ceil(sh * 0.5);
        const mx = m.getContext('2d');
        mx.imageSmoothingQuality = 'high';
        mx.drawImage(src, sx, sy, sw, sh, 0, 0, m.width, m.height);
        src = m; sx = 0; sy = 0; sw = m.width; sh = m.height;
      }
      const out = document.createElement('canvas');
      out.width = OW;
      out.height = OW;
      const x = out.getContext('2d');
      x.imageSmoothingQuality = 'high';
      // mittig; hohe Tiere stehen unten etwas tiefer (Füße zum unteren Rand des Runds)
      x.drawImage(src, sx, sy, sw, sh, (OW - w) / 2, (OW - h) / 2 + (OW - h) * 0.08, w, h);
      const webp = out.toDataURL('image/webp', 0.9);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = '#6a5e50';
      x.fillRect(0, 0, OW, OW);
      return { webp, dunkel: out.toDataURL('image/webp', 0.9), cut, fill: [(x1 - x0 + 1) / RW, (y1 - y0 + 1) / RW] };
    }
    // gezeichnete Bilder (SVG aus tools/haustier-svg): groß zeichnen, dann wie die Modelle zuschneiden
    window.__hstSvg = async (svg) => {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await img.decode();
      return fit(img, 0.05);
    };
  }, OW);

  const save = (file, url) => fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  const ids = await p.evaluate(() => HAUSTIERE.map((D) => D.id));
  for (const id of ids) {
    if (NUR.length && !NUR.includes(id)) continue;
    // leicht gedreht (etwa 17°): von vorn, aber mit Tiefe; flache Tiere schräg von oben
    const hoch = { mondmotte: 0.95, laternenkaefer: 0.7, glutsalamander: 0.75 }[id];
    const svgDatei = path.join(__dirname, 'haustier-svg', `${id}.svg`);
    const r = fs.existsSync(svgDatei)
      ? await p.evaluate((svg) => window.__hstSvg(svg), fs.readFileSync(svgDatei, 'utf8'))
      : await p.evaluate(([id, hoch]) => window.__hstShot(id, -0.3, null, hoch), [id, hoch]);
    if (r.leer) { console.log('[leer]', id); continue; }
    save(path.join(OUT, `${id}.webp`), r.webp);
    save(path.join(OUT, `${id}-d.webp`), r.dunkel);
    console.log('[bild]', id, fs.statSync(path.join(OUT, `${id}.webp`)).size, 'Bytes', r.cut ? `– Achtung: ${r.cut} Randpunkte belegt` : '');
  }
  if (errs.length) console.log('Fehler:', errs);
  await b.close();
})();
