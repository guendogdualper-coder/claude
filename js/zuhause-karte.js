'use strict';
// Karte vom Zuhause (seit 16.57): Kleine und große Karte zeigen das eigene Land so, wie es wirklich aussieht – Haus mit
// Dach, Wege, Mauern, Türme, Beete, Bäume und der Wald ringsum. Dafür malt niemand etwas nach: Das Spiel fotografiert das
// Land von oben, in 3D mit einer eigenen Kamera (gerade Projektion, damit jede Kachel gleich groß ist), in 2D mit denselben
// Bildern wie im Spiel. Das Foto entsteht in kleinen Stücken zwischen den Bildern und erst, wenn eine Weile nichts mehr
// gebaut wurde; bis dahin bleibt das alte stehen. Danach ist die Karte nur noch ein Bild und kostet nichts.
// Seit 16.76 wartet das Spiel dabei nie mehr auf die Grafikkarte: Die Stücke werden in einen Puffer gelesen und erst
// abgeholt, wenn sie fertig sind (pxLesen3, drei-kern.js). Vorher hielt jedes Stück das iPhone rund 60 ms an, 30 Stücke
// hintereinander – und weil jede Änderung an einem Beet (nass, trocken, gewachsen) ein neues Foto auslöste, lief das Spiel
// daheim immer wieder für Sekunden mit 15 statt 60 Bildern. Ein neues Foto gibt es jetzt nur, wenn etwas gebaut wurde;
// Pflanzen werden höchstens alle zwei Minuten nachgetragen.
// Gehört zu karte.js (mapArt, renderMinimap, renderBigMap) und zuhause-grund.js (Land, mapAreaAt).

const ZK = {
  nr: 0,        // zählt die fertigen Fotos (steckt im Schlüssel der großen Karte: neues Foto, neu gezeichnet)
  a: null,      // fertiges Foto { s, key, sig, S, c, klein }
  job: null,    // angefangenes Foto { s, key, sig, S, gen }
  sig: '',      // letzter gesehener Stand des Landes und seit wann er ruht
  seit: 0,
  ruhe: 2500,   // so viele Millisekunden Ruhe nach dem letzten Bauen
  beete: 120000, // nur Pflanzen gewachsen: frühestens so lange nach dem letzten Foto
  naechst: 0,   // 3D: vorher kein weiteres Stück fotografieren
  winkel: 1.12, // Blick der 3D-Kamera: 64° – Dächer von oben, dazu ein Stück der Vorderseiten
  N: 512,       // Kantenlänge eines Teilfotos
  rt: null,
  fehl: 0
};
const zkDrei = () => typeof V3 !== 'undefined' && V3.on && !!V3.gl && ZK.fehl < 3;
// Bildpunkte je Kachel: 16 (genau das Raster des Pixel-Stils), auf schwachen Geräten 12
const zkS = () => (zkDrei() && opts.graphics === 'niedrig' ? 12 : 16);
const zkKey = (s) => {
  const g = game.world && game.world.zg && game.world.zg[s];
  return [s, g ? g.nr : -1, zkDrei() ? '3' : '2' + (typeof pixel2dAktiv === 'function' && pixel2dAktiv() ? 'p' : '')].join(':');
};
// Stand von allem Gebauten auf dem Foto (Bauten, Mauern und Türme, Trophäen); '' solange zhShowUpdate noch nicht lief
const zkSig = (s) => (zh.showKey && zh.showBau ? zh.showBau + '|' + ((game.world.zuSig && game.world.zuSig[s]) || '') : '');
function zkArea(s) {
  const R = zhRect(s);
  const L = zgLandVon(s);
  const B = ZG_SAUM + MAP_BORDER;
  return { x: R.cx - L[0] - B, y: R.cy - L[1] - B, w: L[0] + L[2] + 2 * B, h: L[1] + L[3] + 2 * B };
}

// === 3D ===================================================================================================================
// Die Szene für das Foto herrichten, fotografieren, alles wieder wie vorher: heller Tag ohne Nebel, keine Leute und Tiere
// (nur Statuen, Übungspuppe und Pflanzen), jedes Haus mit Dach, keine Marken vom Bauen
function zkSzene3(fn) {
  const gl = V3.gl;
  const sz = V3.scene;
  const { sun, hemi } = V3;
  const weg = [];
  const an = [];
  const dazu = [];
  const aus = (o) => { if (o.visible) { o.visible = false; weg.push(o); } };
  const zeig = (o) => { if (!o.visible) { o.visible = true; an.push(o); } };
  const lassen = new Set([V3.terrain, V3.objects, V3.actors, hemi, sun, sun.target, ...V3.pointsAll]);
  const F = sz.fog;
  const smap = gl.shadowMap;
  const alt = {
    bg: sz.background, near: F.near, far: F.far, sc: sun.color.clone(), si: sun.intensity, hc: hemi.color.clone(), hg: hemi.groundColor.clone(), hi: hemi.intensity,
    p: V3.pointsAll.map((l) => l.intensity), fade: V3.fadeScreen[2], sm: sun.shadow.matrix.clone(), au: smap.autoUpdate, nu: smap.needsUpdate, rt: gl.getRenderTarget()
  };
  try {
    // Blöcke weit weg von der Figur liegen fertig bereit, hängen aber nicht in der Szene (FULL3, drei-kern.js)
    for (const ch of chunks3.values()) {
      if (ch.on) continue;
      V3.terrain.add(ch.terrain);
      if (ch.objects) V3.objects.add(ch.objects);
      dazu.push(ch);
    }
    for (const o of sz.children) if (!lassen.has(o)) aus(o);
    const puppe = zh.show && zh.show.fig && zh.show.fig.__k3;
    const da = new Set();
    for (const [k, a] of actors3) if (typeof k === 'string' && (k.startsWith('zhtro:') || k.startsWith('zhpfl:') || k === puppe)) da.add(a.group);
    for (const o of V3.actors.children) (da.has(o) ? zeig : aus)(o);
    for (const g of V3.objects.children) for (const h of g.userData.shells || []) zeig(h);
    sz.background = ZK.wald || (ZK.wald = new THREE.Color('#2f5a30'));
    F.near = 1e5;
    F.far = 2e5;
    const M = MOOD3.zuhause;
    const L = typeof LIGHT3 !== 'undefined' ? LIGHT3 : { sun: 1, hemi: 1 };
    sun.color.set(M.sun);
    sun.intensity = M.sunI * L.sun;
    hemi.color.set(M.hemi);
    hemi.groundColor.set(M.ground);
    hemi.intensity = M.hemiI * L.hemi;
    for (const l of V3.pointsAll) l.intensity = 0;
    V3.fadeScreen[2] = 0;
    // die Schatten der Figuren gehören nicht aufs Foto: Schattenkarte nicht neu zeichnen und ihre Lage aus dem Bild schieben
    smap.autoUpdate = false;
    smap.needsUpdate = false;
    sun.shadow.matrix.set(0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 2, 0, 0, 0, 1);
    fn(gl, sz);
  } finally {
    gl.setRenderTarget(alt.rt);
    sz.background = alt.bg;
    F.near = alt.near;
    F.far = alt.far;
    sun.color.copy(alt.sc);
    sun.intensity = alt.si;
    hemi.color.copy(alt.hc);
    hemi.groundColor.copy(alt.hg);
    hemi.intensity = alt.hi;
    V3.pointsAll.forEach((l, i) => { l.intensity = alt.p[i]; });
    V3.fadeScreen[2] = alt.fade;
    sun.shadow.matrix.copy(alt.sm);
    smap.autoUpdate = alt.au;
    smap.needsUpdate = alt.nu;
    for (const o of weg) o.visible = true;
    for (const o of an) o.visible = false;
    for (const ch of dazu) {
      V3.terrain.remove(ch.terrain);
      if (ch.objects) V3.objects.remove(ch.objects);
    }
  }
}
function* zkFoto3(A, S) {
  const N = ZK.N;
  // doppelt so groß fotografiert und verkleinert: glatte Kanten
  const ss = opts.graphics === 'niedrig' ? 1 : 2;
  const W = A.w * S * ss;
  const H = A.h * S * ss;
  const cv = newCanvas(A.w * S, A.h * S);
  const cx = cv.getContext('2d', { alpha: false });
  cx.imageSmoothingEnabled = true;
  cx.imageSmoothingQuality = 'high';
  const teil = newCanvas(N, N);
  const tx = teil.getContext('2d');
  const id = tx.createImageData(N, N);
  const id32 = new Uint32Array(id.data.buffer);
  const buf = new Uint8Array(N * N * 4);
  const buf32 = new Uint32Array(buf.buffer);
  if (!ZK.rt) ZK.rt = new THREE.WebGLRenderTarget(N, N);
  // Kamera von Süden schräg oben, gerade Projektion. Der Boden erscheint um sin(Winkel) gestaucht – der Bildausschnitt ist
  // im selben Maß niedriger, dadurch ist eine Kachel auf der Karte genau quadratisch
  const w = ZK.winkel;
  const sn = Math.sin(w);
  const cam = new THREE.OrthographicCamera(-A.w / 2, A.w / 2, (A.h / 2) * sn, (-A.h / 2) * sn, 1, 400);
  const mx = A.x + A.w / 2;
  const mz = A.y + A.h / 2;
  cam.position.set(mx, 200 * sn, mz + 200 * Math.cos(w));
  cam.lookAt(mx, 0, mz);
  cam.updateMatrixWorld(true);
  const malen = (x, y) => {
    // die Zeilen stehen auf dem Kopf; überall voll deckend
    for (let r = 0; r < N; r++) {
      const von = (N - 1 - r) * N;
      const nach = r * N;
      for (let i = 0; i < N; i++) id32[nach + i] = buf32[von + i] | 0xff000000;
    }
    tx.putImageData(id, 0, 0);
    cx.drawImage(teil, 0, 0, N, N, x / ss, y / ss, N / ss, N / ss);
  };
  // Stücke, die noch auf der Grafikkarte unterwegs sind (seit 16.76): [Auftrag, x, y]
  const weg = [];
  try {
    for (let y = 0; y < H; y += N) {
      for (let x = 0; x < W; x += N) {
        // höchstens zwei gleichzeitig unterwegs; fertige abholen, je Bild eins
        while (weg.length) {
          const st = pxStand3(weg[0][0]);
          if (st < 0) throw new Error('Foto nicht angekommen');
          if (st) {
            const [J, vx, vy] = weg.shift();
            pxHolen3(J, buf);
            malen(vx, vy);
            yield 'da';
          } else if (weg.length > 1) yield 'warte';
          else break;
        }
        let J = null;
        zkSzene3((gl, sz) => {
          cam.setViewOffset(W, H, x, y, N, N);
          gl.setRenderTarget(ZK.rt);
          gl.render(sz, cam);
          J = pxLesen3(N, N);
          if (!J) gl.readRenderTargetPixels(ZK.rt, 0, 0, N, N, buf);
        });
        if (J) weg.push([J, x, y]);
        else malen(x, y);
        yield 'foto';
      }
    }
    while (weg.length) {
      const st = pxStand3(weg[0][0]);
      if (st < 0) throw new Error('Foto nicht angekommen');
      if (!st) {
        yield 'warte';
        continue;
      }
      const [J, vx, vy] = weg.shift();
      pxHolen3(J, buf);
      malen(vx, vy);
      yield 'da';
    }
  } finally {
    // abgebrochen (Land verlassen, neu gebaut): nichts auf der Grafikkarte liegen lassen
    for (const [J] of weg) pxHolen3(J);
  }
  return cv;
}

// === 2D ===================================================================================================================
// Boden, Gegenstände und Figuren mit denselben Bildern wie im Spiel (umgebung.js), nur flach von oben
function* zkFoto2(A, S, s) {
  const cv = newCanvas(A.w * S, A.h * S);
  const cx = cv.getContext('2d', { alpha: false });
  const pix = typeof pixel2dAktiv === 'function' && pixel2dAktiv();
  const q = S / TILE;
  cx.imageSmoothingEnabled = true;
  cx.imageSmoothingQuality = 'high';
  cx.setTransform(q, 0, 0, q, -A.x * S, -A.y * S);
  // so zeichnen, als stünde niemand auf dem Land (sonst fehlte dem Haus das Dach, und Bäume vor der Figur wären blass)
  const ohne = (fn) => {
    const lief = game.running;
    game.running = false;
    if (typeof PIX !== 'undefined') PIX.inWorld = pix;
    try { return fn(); } finally {
      game.running = lief;
      if (typeof PIX !== 'undefined') PIX.inWorld = false;
    }
  };
  const gr = CHUNK * TILE;
  for (let cy = Math.floor(A.y / CHUNK); cy <= Math.floor((A.y + A.h - 1) / CHUNK); cy++) {
    for (let bx = Math.floor(A.x / CHUNK); bx <= Math.floor((A.x + A.w - 1) / CHUNK); bx++) {
      ohne(() => {
        const c = chunkCache.get(bx + ':' + cy + (pix ? 'p' : '')) || renderGroundChunk(bx, cy);
        cx.drawImage(c, bx * gr, cy * gr, gr, gr);
      });
      yield;
    }
  }
  const x1 = A.x + A.w;
  const y1 = A.y + A.h;
  const w = game.world;
  ohne(() => {
    for (let y = A.y; y < y1; y++) for (let x = A.x; x < x1; x++) {
      const i = y * MAP_W + x;
      if (w.ground[i] === GROUND.WATER && w.deco[i] !== DECO.BRIDGE) drawWaterTile(cx, x, y, x * TILE, y * TILE, tileHash(x, y), 1);
    }
  });
  const list = [];
  ohne(() => collectWorldObjects(list, A.x - 1, A.y - 1, x1 + 1, y1 + 1));
  if (zh.show && zh.show.s === s) {
    list.push(...zh.show.items);
    if (zh.show.fig) list.push(zh.show.fig);
  }
  list.sort((a, b) => sceneBaseY(a) - sceneBaseY(b));
  yield;
  for (let i = 0; i < list.length; i += 40) {
    ohne(() => { for (const e of list.slice(i, i + 40)) drawSceneEntity(cx, e); });
    yield;
  }
  return cv;
}

// === Ablauf ===============================================================================================================
// angefangenes Foto verwerfen (räumt auf der Grafikkarte auf, finally in zkFoto3)
function zkAbbruch() {
  const J = ZK.job;
  ZK.job = null;
  if (!J) return;
  try { J.gen.return(); } catch (err) { /* Kontext weg */ }
}
function zkWeg() {
  zkAbbruch();
  ZK.a = null;
  ZK.vor = null;
  ZK.vorG = null;
  if (ZK.rt) {
    ZK.rt.dispose();
    ZK.rt = null;
  }
}
// Fehlen Blöcke des Landes? Am Handy mit wenig Speicher bleiben bei sehr großem Land nur die nächsten gebaut; dann malt
// die 2D-Fassung das Foto
function zkLuecke(s) {
  const A = zkArea(s);
  for (let y = Math.floor(A.y / CHUNK3); y <= Math.floor((A.y + A.h - 1) / CHUNK3); y++) {
    for (let x = Math.floor(A.x / CHUNK3); x <= Math.floor((A.x + A.w - 1) / CHUNK3); x++) {
      const ch = chunks3.get(x + ':' + y);
      if (!ch || !ch.objects) return true;
    }
  }
  return false;
}
// Steht alles, was aufs Foto soll? (Ladebild, Blöcke in 3D, umgebaute Blöcke)
function zkBereit(s) {
  if (typeof MAPLOAD !== 'undefined' && MAPLOAD.on) return false;
  if (!zkDrei()) return true;
  return (FULL3.done || FULL3.full) && !FULL3.loading && !ZG3.job && !ZG3.q.size && !!V3.home && V3.home.key === zgGebiet(s).key;
}
function zkAnfang(s, key, sig) {
  const S = zkS();
  const A = zkArea(s);
  const drei = zkDrei() && !zkLuecke(s);
  zkAbbruch();
  ZK.naechst = 0;
  ZK.job = { s, key, sig, beet: zh.showBeet || '', S, drei, gen: drei ? zkFoto3(A, S) : zkFoto2(A, S, s) };
}
// weiterarbeiten: in 2D höchstens ms Millisekunden (mindestens ein Stück), in 3D ein Schritt je Aufruf und nach jedem
// fotografierten Stück eine Pause – ein zusätzliches Bild der Szene in jedem Bild des Spiels wäre auch ohne Warten zu viel
function zkSchritt(ms, offen) {
  const J = ZK.job;
  if (!J) return;
  const t0 = performance.now();
  if (J.drei && t0 < ZK.naechst) return;
  try {
    for (;;) {
      const r = J.gen.next();
      if (r.done) {
        zkFertig(J, r.value);
        return;
      }
      if (r.value === 'foto') ZK.naechst = t0 + (offen ? 0 : zkPause());
      if ((offen ? r.value === 'warte' : r.value) || performance.now() - t0 >= ms) return;
    }
  } catch (err) {
    // geht es in 3D nicht (Grafik verloren), malt die 2D-Fassung
    ZK.job = null;
    if (J.drei) ZK.fehl++;
    else ZK.aus = J.key;
    console.warn('Karte vom Zuhause:', err);
  }
}
// Ton der übrigen Karten: etwas wärmer und ruhiger; der Wald wird nach außen dunkler, das eigene Land steht hell darin
function zkTon(J, c) {
  const g = c.getContext('2d');
  const W = c.width;
  const H = c.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = J.drei ? '#dfd6b6' : '#efe8d0';
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  const b = (ZG_SAUM + MAP_BORDER + 0.7) * J.S;
  for (const [x0, y0, x1, y1, x, y, w, h] of [[0, 0, 0, b, 0, 0, W, b], [0, H, 0, H - b, 0, H - b, W, b], [0, 0, b, 0, 0, 0, b, H], [W, 0, W - b, 0, W - b, 0, b, H]]) {
    const v = g.createLinearGradient(x0, y0, x1, y1);
    v.addColorStop(0, 'rgba(14,32,18,0.62)');
    v.addColorStop(0.55, 'rgba(14,32,18,0.3)');
    v.addColorStop(1, 'rgba(14,32,18,0)');
    g.fillStyle = v;
    g.fillRect(x, y, w, h);
  }
}
// Pause nach jedem Stück; fehlt noch das erste Foto, geht es zügiger
function zkPause() {
  const pc = typeof IS_PC !== 'undefined' && IS_PC;
  return ZK.a ? (pc ? 60 : 130) : pc ? 30 : 70;
}
function zkFertig(J, c) {
  zkTon(J, c);
  // halb so groß für die kleine Karte (sonst flimmert das stark verkleinerte Bild)
  const klein = newCanvas(Math.round(c.width / 2), Math.round(c.height / 2));
  const kx = klein.getContext('2d', { alpha: false });
  kx.imageSmoothingEnabled = true;
  kx.imageSmoothingQuality = 'high';
  kx.drawImage(c, 0, 0, klein.width, klein.height);
  ZK.a = { world: game.world, s: J.s, key: J.key, sig: J.sig, beet: J.beet, at: performance.now(), S: J.S, c, gen: null, klein: { world: game.world, S: J.S / 2, c: klein, gen: null } };
  ZK.job = null;
  ZK.vor = null;
  ZK.vorG = null;
  ZK.nr++;
}
function zkArbeit() {
  const p = game.player;
  if (!p || !game.running || !game.world || !game.world.zg) return;
  const s = zhSlotAt(p.x, p.y);
  if (s < 0 || !game.world.zg[s]) {
    if (ZK.a || ZK.job) zkWeg();
    return;
  }
  const key = zkKey(s);
  const sig = zkSig(s);
  // gleich nach einer Änderung fehlt der neue Stand noch (zhShowUpdate läuft viermal je Sekunde)
  if (!sig) return;
  const now = performance.now();
  if (ZK.sig !== sig) {
    ZK.sig = sig;
    ZK.seit = now;
  }
  // anderes Land oder mittendrin gebaut: verwerfen (nur das allererste Foto wird trotzdem fertig, damit es eins gibt)
  if (ZK.job && (ZK.job.key !== key || (ZK.job.sig !== sig && ZK.a && ZK.a.key === key))) zkAbbruch();
  if (ZK.job) {
    // steht die große Karte offen, zügig: alles dahinter ruht
    const offen = typeof bigMapOpen === 'function' && bigMapOpen();
    zkSchritt(offen ? 14 : typeof IS_PC !== 'undefined' && IS_PC ? 6 : 2, offen);
    return;
  }
  const neu = !ZK.a || ZK.a.key !== key;
  // Bauten gleich, Pflanzen erst nach einer Weile
  const alt = !neu && (ZK.a.sig !== sig || (ZK.a.beet !== zh.showBeet && now - ZK.a.at > ZK.beete));
  if ((!neu && !alt) || ZK.aus === key || !zkBereit(s)) return;
  // beim Bauen ist die kleine Karte nicht zu sehen; im Überfall fällt ständig etwas um – beides danach
  if (typeof ZBK !== 'undefined' && ZBK.an) return;
  if (!neu && (now - ZK.seit < ZK.ruhe || (typeof ZUL !== 'undefined' && ZUL && ZUL.ph === 'lauf'))) return;
  zkAnfang(s, key, sig);
}
if (typeof render === 'function') {
  const _zkRender = render;
  // eslint-disable-next-line no-global-assign
  render = function () {
    const r = _zkRender.apply(this, arguments);
    zkArbeit();
    return r;
  };
}

// === Einbau in die Karte ==================================================================================================
// mapArt (karte.js): fürs Zuhause das Foto, für die kleine Karte halb so groß. Öffnet jemand die große Karte, bevor es
// fertig ist, zeigt sie erst die schlichte Fassung (buildMapArt) und tauscht sie aus, sobald das Foto da ist (seit 16.76;
// vorher hielt das Spiel an, bis es fertig war, am Handy bis zu zwei Sekunden)
if (typeof mapArt === 'function') {
  const _zkMapArt = mapArt;
  // eslint-disable-next-line no-global-assign
  mapArt = function (area, klein) {
    if (!area || !(area.zh >= 0)) return _zkMapArt.apply(this, arguments);
    const s = area.zh;
    const key = zkKey(s);
    const passt = () => ZK.a && ZK.a.world === game.world && ZK.a.key === key;
    if (klein) {
      if (passt()) return ZK.a.klein;
      // gleich nach der Ankunft, solange das Foto entsteht: die schlichte Fassung (buildMapArt, karte.js)
      if (!ZK.vor || ZK.vor.key !== area.key || ZK.vor.world !== game.world) ZK.vor = { key: area.key, world: game.world, S: 6, c: buildMapArt(area, 6), gen: null };
      return ZK.vor;
    }
    if (passt()) return ZK.a;
    if (!ZK.vorG || ZK.vorG.key !== key || ZK.vorG.world !== game.world) ZK.vorG = { key, world: game.world, S: 10, c: buildMapArt(area, 10), gen: null };
    return ZK.vorG;
  };
}
// Rahmen und Kompass wie auf den anderen Karten
if (typeof drawZoneLabels === 'function') {
  const _zkZoneLabels = drawZoneLabels;
  // eslint-disable-next-line no-global-assign
  drawZoneLabels = function (ctx, area, v) {
    if (!area || !(area.zh >= 0)) return _zkZoneLabels.apply(this, arguments);
    drawMapFrame(ctx, v.w, v.h, area);
    drawMapCompass(ctx, v.w, v.h, { wm: { id: -1 } }, v);
  };
}
// Zeichen: das Tor hinaus und (große Karte) reife Beete
if (typeof drawMapMarks === 'function') {
  const _zkMarks = drawMapMarks;
  // eslint-disable-next-line no-global-assign
  drawMapMarks = function (ctx, v, area) {
    if (area && area.zh >= 0) zkZeichen(ctx, v, area.zh);
    return _zkMarks.apply(this, arguments);
  };
}
function zkZeichen(ctx, v, s) {
  const g = game.world.zg && game.world.zg[s];
  const X = (wx) => (wx / TILE - v.ox) * v.sc;
  const Y = (wy) => (wy / TILE - v.oy) * v.sc;
  if (g && g.tor) {
    const x = X(g.tor.x);
    const y = Y(g.tor.y);
    mapArch(ctx, x, y, v.u, '#9fd8ff');
    // steht man selbst davor, bleibt die Schrift weg (sonst läge sie unter dem eigenen Pfeil)
    const p = game.player;
    if (v.big && !(p && hyp(p.x - g.tor.x, p.y - g.tor.y) < 3.5 * TILE)) zkSchrift(ctx, x, y + 13 * v.u, 'Ausgang', '#cfeaff', v.u);
  }
  if (!v.big || !zh.show || zh.show.s !== s) return;
  const now = Date.now();
  (zh.show.beete || []).forEach((b, i) => {
    if (!b || !ZH.saatBy[b.c] || !zhBeetDa(i, (zhState().plus | 0)) || !zhBeetStand(b, now).reif) return;
    const B = zhBeetAt(s, i);
    zkSchrift(ctx, X(B.x), Y(B.y) - 0.9 * v.sc, 'Reif!', '#ffe08a', v.u);
  });
}
function zkSchrift(ctx, x, y, t0, farbe, u) {
  const t = typeof trName === 'function' ? trName(t0) : t0;
  ctx.save();
  ctx.font = `700 ${Math.round(10.5 * u)}px "Alegreya Sans", "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3 * u;
  ctx.strokeStyle = 'rgba(16,10,4,0.85)';
  ctx.strokeText(t, x, y);
  ctx.fillStyle = farbe;
  ctx.fillText(t, x, y);
  ctx.restore();
}
