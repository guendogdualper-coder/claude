'use strict';
// Baukasten fürs Zuhause, Teil 2: was man beim Bauen sieht (seit 16.57). Die Leiste unten mit Werkzeugen, Gruppen und Stücken,
// die Bilder der Stücke, und auf dem Land die Markierungen: Raster, belegte Plätze, grün (hier geht es), rot (hier nicht oder
// kommt weg), gold (gewählt), Hilfslinien beim Ziehen, das Modell unter dem Finger und das Schildchen mit Anzahl und Preis.
// Regeln und Gesten: zuhause-baukasten.js.
const ZBV = {
  dock: null, schild: null, teile: {}, h: {}, zeitT: 0, sig: '',
  m3: null, m3sig: '', geist: null, geistSig: '', ueber: new Map(), mat: {}, over: {},
  icon: new Map(), warte: [], ic: null, bild2: new Map()
};
// Farben der Markierungen: Fläche, Rand
const ZBV_F = {
  ok: ['#3fe07a', '#d2ffdc'], nein: ['#ff4a3c', '#ffd0c8'], teuer: ['#ffa02e', '#ffe2b0'], da: ['#ffffff', '#ffffff'], weg: ['#ff3a2c', '#ffb0a4'],
  wahl: ['#ffcf3a', '#fff0b0'], belegt: ['#ffd27a', '#ffd98a'], alt: ['#ffffff', '#ffffff'], land: ['#fff2c4', '#fff2c4'], kauf: ['#5ad0ff', '#d4f4ff'], nass: ['#2f9cff', '#c8ecff'], linie: ['#fff6cf', '#fff6cf']
};

// === Modelle und Bilder der Stücke =========================================================================================
// Beschreibung wie in zbkTeile, für ein Stück aus dem Katalog; mit Stufe im Namen: „turm0:3“, „goldmine:L5F2“, „hof:L3F1“ (Karte beim Antippen)
const zbvS = () => (ZBK.an ? ZBK.s : Math.max(0, zuMeinS()));
function zbvKatalogTeil(id, hs) {
  // „haus@10“, „mauer@3“, „mtor@3“: so sieht es auf dieser Stufe aus (Vorschau „Neuer Look“, zaLookHtml)
  const [art, stufe] = id.split('@');
  if (art === 'haus') return { art, id, x: 0, y: 0, w: hs[2], h: hs[3], rot: 0, hs, stufe: +stufe || 0 };
  if (id === 'beet') return { art: 'beet', id, x: 0, y: 0, w: ZH.beete.breit, h: 1, rot: 0 };
  if (art === 'mauer') return { art, id, x: 0, y: 0, w: 1, h: 1, rot: 0, stufe: +stufe || 0 };
  if (art === 'mtor') return { art, id, x: 0, y: 0, w: 3, h: 1, rot: 0, stufe: +stufe || 0 };
  if (id.slice(0, 4) === 'turm') return { art: 'turm', id, x: 0, y: 0, w: 1, h: 1, rot: 0 };
  const S = zgSt(id.slice(0, 9) === 'goldmine:' ? 'goldmine' : id.slice(0, 4) === 'hof:' ? 'hof' : id);
  if (!S) return null;
  return { art: S.art === 'furn' ? 'moebel' : 'stueck', id, S, x: 0, y: 0, w: S.w, h: S.h, rot: 0 };
}
// Bauteil (PROP3, PROP_ART) eines Stücks und wie weit es vor (+) oder hinter (−) der Mitte steht; null = kein Bauteil
function zbvProp(T) {
  const Z = zbkZ();
  if (T.art === 'beet') return [{ type: T.rot & 1 ? 'zhbeetl' : 'zhbeet', roof: zhRahmen(zhGs(Z)) }, 0, -0.25];
  if (T.art === 'mauer' || T.art === 'mtor' || T.art === 'turm') {
    // steht es schon, dann genau so, wie es dort gebaut ist (Mauern je nach Nachbarn)
    const L = T.key && game.world && game.world.zuProps && game.world.zuProps[ZBK.s];
    if (L) {
      const R = zhRect(ZBK.s);
      const pr = L.find((q) => (q.type === 'zhmauer' || q.type === 'zhtor' || q.type === 'zhturm') && Math.floor(q.x / TILE) - R.cx === T.e[0] && Math.floor(q.y / TILE) - R.cy === T.e[1]);
      if (pr) return [{ type: pr.type, roof: pr.roof, zuCode: pr.zuCode }, 0.25, 0];
    }
    const ms = T.stufe || Z.ms || 1;
    if (T.art === 'mauer') return [{ type: 'zhmauer', roof: 'm' + ms + '-0' }, 0.25, 0];
    if (T.art === 'mtor') return [{ type: 'zhtor', roof: 't' + ms + (T.rot ? 'v3' : 'h3') }, 0.25, 0];
    const c = zuMitDreh(T.e ? T.e[2] : zuTCode(+T.id[4], +T.id.slice(6) || 1), T.rot);
    return [{ type: 'zhturm', roof: 'w' + zuBasis(c), zuCode: c }, 0.25, 0];
  }
  const S = T.S;
  if (!S) return null;
  if (S.art === 'prop') return [{ type: S.typ, roof: S.id === 'goldmine' ? T.id.slice(9) || zaMineBild(Z) : S.id === 'hof' ? T.id.slice(4) || zaHofBild(Z) : S.roof || '' }, 0.25, S.typ === 'stall' ? -0.2 : 0];
  if (S.art === 'tro') return [{ type: 'zhsockel', roof: '' }, 0.25, 0];
  if (S.art === 'puppe') return [{ type: 'zhpuppe', roof: '' }, 0.1, -0.15];
  if (S.art === 'tor') return [{ type: 'zhausgang', roof: '' }, 0.25, 0];
  return null;
}
// Mauer auf den kleinen Bildern (seit 16.70): drei Kacheln mit Pfeilern an den Enden. Ein einzelnes Stück ist nur ein Pfeiler, an ihm
// sieht man kaum, wie die Mauer auf dieser Stufe wird
const zbvMauerReihe = (roof) => [[-1, '1'], [0, '5p'], [1, '4']].map(([dx, m]) => [dx, { type: 'zhmauer', roof: roof.replace(/-0$/, '-' + m), va: 0 }]);
// 3D: Vorlage des Stücks in eine Bake3 legen, Ursprung in der Mitte seiner Grundfläche
function zbvBacke(b, T, innen, voll) {
  const rot = zgWinkel(T.rot);
  if (T.art === 'haus') {
    const H = Object.assign(zgHausBau(zbvS(), T.hs || zbkZ().hs, T.stufe || zaMb(zbkZ())), { x: -T.w / 2, y: -T.h / 2 });
    WORLD3.house(b, H, innen ? new Bake3(false) : null);
    return;
  }
  const P = zbvProp(T);
  if (P) {
    const M = placeAt(0, P[2], T.art === 'stueck' || T.art === 'turm' ? rot : 0);
    if (T.reihe) for (const [dx, q] of zbvMauerReihe(P[0].roof)) b.addTemplate(tplProp(q), placeAt(dx, P[2], 0));
    else if (PROP3[P[0].type]) b.addTemplate(tplProp(P[0]), M);
    // Türme: auch Armbrust, Kristall und Flammen, die im Spiel als eigene Teile dazukommen; Goldmine: Seilrad, Kübel und Lore
    const still = !voll ? null : T.art === 'turm' ? (c) => ztStill3(c, P[0].zuCode) : P[0].type === 'zhmine' ? (c) => gmStill3(c, zwMineRoof(P[0].roof)[0]) : P[0].type === 'zhhof' ? (c) => hoErde3(c, hoM(), hoRoof(P[0].roof)[0]) : P[0].type === 'zhpresse' ? (c) => saftStill3(c, placeAt(0, 0, 0)) : null;
    if (still) {
      const c = new Bake3(false);
      still(c);
      b.addTemplate(c.raw(), M);
    }
    return;
  }
  const S = T.S;
  if (S.art === 'furn') {
    if (FURN3[S.kind]) FURN3[S.kind](b, placeAt(0, S.wand ? -0.2 : 0, rot));
  } else if (S.art === 'baum') {
    const kind = OBJ_KIND[OBJ[S.obj]];
    const style = ZONES[ZH_ZI].id;
    if (T.key) {
      // steht schon da: genau dieses Exemplar
      const R = zhRect(ZBK.s);
      const h = tileHash(R.cx + T.x, R.cy + T.y);
      const Q = Object.assign({}, treeVar3(R.cx + T.x, R.cy + T.y, h, kind, {}));
      Q.x -= R.cx + T.x + 0.5;
      Q.z -= R.cy + T.y + 0.5;
      b.addTemplate(tplTree(kind, h % 3, kind === 'rock' || kind === 'pine' ? style : ''), placeTree3(Q), Q.tint);
    } else b.addTemplate(tplTree(kind, 1, kind === 'rock' || kind === 'pine' ? style : ''), placeAt(0, 0, 0.4, 0.98));
  } else if (S.art === 'busch') b.addTemplate(tplDeco(DECO[S.deco], ZONES[ZH_ZI].id, 1, false), placeAt(0, 0, 0.3, DECO_SIZE3[DECO[S.deco]] || 1));
  else if (S.art === 'herd' && typeof kochHerdBuild3 === 'function') {
    const c = new Bake3(false);
    (typeof fwHerd3 === 'function' ? fwHerd3 : kochHerdBuild3)(c);
    b.addTemplate(c.raw(), placeAt(0, 0.35, rot));
  }
}
const zbvSig3 = (T, innen) => [T.art, T.id, T.rot | 0, T.hs ? T.hs.slice(2).join() : '', T.key ? T.key + '@' + ((game.world.zuSig && game.world.zuSig[ZBK.s]) || '').length : '', innen ? 'i' : '',
  T.art === 'haus' ? zaMb(zbkZ()) + (T.hs ? '' : JSON.stringify(zbkZ().hs.slice(2))) : T.id === 'goldmine' ? zaMineBild(zbkZ()) : T.id === 'hof' ? zaHofBild(zbkZ()) : '', T.art[0] === 'm' || T.art === 'turm' ? zbkZ().ms || 1 : '', T.e ? T.e[2] : ''].join('|');
// Deckfarbe über einem Modell (gewählt, frei, belegt, Abriss)
function zbvOver(farbe, alpha) {
  const k = farbe + alpha;
  return ZBV.over[k] || (ZBV.over[k] = new THREE.MeshBasicMaterial({
    color: farbe, transparent: true, opacity: alpha, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6
  }));
}
// Gruppe mit dem Modell. voll: mit eigenem Aussehen (Stück in der Hand), sonst nur die Deckfarbe über dem, was dort steht
function zbvGruppe(T, voll, innen, zweck) {
  const b = new Bake3(false);
  zbvBacke(b, T, innen, voll);
  const geos = b.build();
  const grp = new THREE.Group();
  const deck = [];
  for (const key of Object.keys(geos)) {
    const geo = geos[key];
    if (!geo) continue;
    if (voll) worldMesh(grp, key, geo, opts.graphics === 'niedrig');
    if (key === 'aura' || key === 'glow') { if (!voll) geo.dispose(); continue; }
    const m = new THREE.Mesh(geo, zbvOver(ZBV_F.ok[0], 0.3));
    m.renderOrder = 6;
    m.frustumCulled = false;
    grp.add(m);
    deck.push(m);
  }
  grp.userData.deck = deck;
  if (voll && T.art === 'turm' && typeof twStehend3 === 'function') {
    const w = twStehend3(zbvProp(T)[0].zuCode, zweck || 'hand', opts.graphics === 'niedrig');
    if (w) {
      // die Besatzung dreht sich mit dem Turm
      const halt = new THREE.Group();
      halt.rotation.y = zgWinkel(T.rot);
      halt.add(w);
      grp.add(halt);
    }
  }
  // die Tiere des Bauernhofs stehen still dabei
  if (voll && T.S && T.S.typ === 'zhhof' && typeof hoStehend3 === 'function') {
    const halt = new THREE.Group();
    halt.rotation.y = zgWinkel(T.rot);
    halt.add(hoStehend3(hoRoof(zbvProp(T)[0].roof)[0], zweck || 'hand', opts.graphics === 'niedrig'));
    grp.add(halt);
  }
  return grp;
}
const zbvFarbe = (grp, farbe, alpha) => { for (const m of grp.userData.deck) m.material = zbvOver(farbe, alpha); };

// --- Bilder der Stücke für die Leiste ------------------------------------------------------------------------------------
// In 3D ein kleines Foto des echten Modells (höchstens eins je Bild, drei zusammen von der Grafikkarte gelesen), in 2D das
// gemalte Bild des Stücks. Boden bekommt ein gemaltes Muster.
// Seit 16.76 wartet das Spiel nicht mehr auf die Grafikkarte (pxLesen3, drei-kern.js), und je Bild entsteht höchstens ein
// fertiges Kärtchen (toDataURL kostet am Handy selbst einige Millisekunden).
// seit 16.61: Bild 192 Punkte (große Karten im Bauladen), gerechnet wird doppelt so fein
const ZBV_IC = 192;
const ZBV_IC_N = 3;
function zbvIcon(id, hs) {
  const Z = zbkZ();
  const drei = zbkDrei();
  if (id.slice(0, 6) === 'boden:') return zbvBodenBild(id.slice(6));
  const key = (drei ? '3|' : '2|') + id + (hs ? '|' + zaMb(Z) + '|' + hs.slice(2).join() : '') + (id === 'mauer' || id === 'mtor' ? '|' + (Z.ms || 1) : '') + (id === 'beet' ? '|' + zhRahmen(zhGs(Z)) : '');
  const da = ZBV.icon.get(key);
  if (da !== undefined) return da;
  if (!drei) {
    const u = zbvIcon2(id, hs);
    ZBV.icon.set(key, u);
    return u;
  }
  // schon bestellt oder gerade unterwegs?
  const I = ZBV.ic;
  if (!ZBV.warte.some((q) => q.key === key) && !(I && [...I.voll, ...(I.lesen ? I.lesen.L : []), ...I.malen].some(([q]) => q.key === key))) ZBV.warte.push({ key, id, hs });
  return '?' + key;
}
function zbvIconSzene() {
  if (ZBV.ic) return ZBV.ic;
  const sz = new THREE.Scene();
  const hemi = new THREE.HemisphereLight(0xe8f4ff, 0x6a5a48, 0.5);
  const sonne = new THREE.DirectionalLight(0xfff0d4, 0.72);
  sonne.position.set(-3, 6, 4.5);
  sz.add(hemi, sonne, sonne.target);
  return (ZBV.ic = { sz, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80), rt: null, buf: null, voll: [], lesen: null, malen: [] });
}
// noch etwas zu tun: Aufträge, volle Plätze im Streifen, unterwegs von der Grafikkarte oder noch zu malen
const zbvIconOffen = () => !!(ZBV.warte.length || (ZBV.ic && (ZBV.ic.voll.length || ZBV.ic.lesen || ZBV.ic.malen.length)));
function zbvIconArbeit() {
  if (!zbkDrei() || !V3.gl || !zbvIconOffen()) return;
  const I = zbvIconSzene();
  // gelesene Bilder malen, je Durchgang eins
  if (I.malen.length) {
    zbvIconMalen(I, I.malen.shift());
    return;
  }
  // unterwegs von der Grafikkarte
  if (I.lesen) {
    const st = pxStand3(I.lesen.J);
    if (st) {
      pxHolen3(I.lesen.J, st > 0 ? I.buf : null);
      if (st > 0) I.malen = I.lesen.L;
      // verloren (Grafik neu gestartet): noch einmal, höchstens zweimal
      else for (const [Q] of I.lesen.L) if ((Q.mal = (Q.mal || 0) + 1) < 3) ZBV.warte.push(Q); else ZBV.icon.set(Q.key, '');
      I.lesen = null;
      return;
    }
    if (I.voll.length === ZBV_IC_N || !ZBV.warte.length) return;
  }
  const N = ZBV_IC * 2;
  const Q6 = ZBV_IC_N;
  if (!I.rt) {
    I.rt = new THREE.WebGLRenderTarget(N * Q6, N);
    I.buf = new Uint8Array(N * Q6 * N * 4);
  }
  const gl = V3.gl;
  const alt = { rt: gl.getRenderTarget(), c: gl.getClearColor(new THREE.Color()), a: gl.getClearAlpha(), s: gl.shadowMap.enabled, f: V3.fadeScreen[2] };
  gl.shadowMap.enabled = false;
  V3.fadeScreen[2] = 0;
  // nur, solange im Streifen Platz ist (er kann sich gefüllt haben, während der vorige unterwegs war)
  const Q = I.voll.length < Q6 ? ZBV.warte.shift() : null;
  if (Q) {
    try {
      const T = zbvKatalogTeil(Q.id, Q.hs);
      T.reihe = T.art === 'mauer';
      const grp = zbvGruppe(T, true, false, 'bild');
      for (const m of grp.userData.deck) grp.remove(m);
      // Kamera schräg von oben, so nah, dass das Stück das Bild füllt
      grp.updateMatrixWorld(true);
      const bb = new THREE.Box3();
      grp.traverse((o) => {
        if (!o.geometry || o.isSkinnedMesh) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        bb.union(o.geometry.boundingBox);
      });
      if (T.art === 'turm' && typeof tnKasten3 === 'function') tnKasten3(grp, bb);
      const cam = I.cam;
      const m = bb.getCenter(new THREE.Vector3());
      cam.position.set(m.x + 11, m.y + 13, m.z + 20);
      cam.lookAt(m);
      cam.updateMatrixWorld(true);
      const inv = cam.matrixWorld.clone().invert();
      let r = 0.05;
      const v = new THREE.Vector3();
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(inv);
        r = Math.max(r, Math.abs(v.x), Math.abs(v.y));
      }
      // der Hof ist flach und breit: Die Ecken seines Kastens sind leer, er darf näher heran
      r *= T.S && T.S.typ === 'zhhof' ? 0.93 : 1.02;
      cam.left = cam.bottom = -r;
      cam.right = cam.top = r;
      cam.updateProjectionMatrix();
      I.sz.add(grp);
      const n = I.voll.length;
      I.rt.viewport.set(n * N, 0, N, N);
      I.rt.scissor.set(n * N, 0, N, N);
      I.rt.scissorTest = true;
      gl.setRenderTarget(I.rt);
      gl.setClearColor(0x000000, 0);
      gl.clear();
      gl.render(I.sz, cam);
      disposeTree(grp);
      I.voll.push([Q, n]);
    } catch (err) {
      ZBV.icon.set(Q.key, '');
      zbkFehler(err);
    }
  }
  if (!I.lesen && (I.voll.length === Q6 || (!ZBV.warte.length && I.voll.length))) {
    gl.setRenderTarget(I.rt);
    const J = pxLesen3(N * Q6, N);
    if (J) I.lesen = { J, L: I.voll };
    else {
      gl.readRenderTargetPixels(I.rt, 0, 0, N * Q6, N, I.buf);
      I.malen = I.voll;
    }
    I.voll = [];
  }
  gl.setRenderTarget(alt.rt);
  gl.setClearColor(alt.c, alt.a);
  gl.shadowMap.enabled = alt.s;
  V3.fadeScreen[2] = alt.f;
}
// ein gelesenes Bild ([Auftrag, Platz im Streifen]) verkleinern und an seinen Platz setzen
function zbvIconMalen(I, [{ key }, n]) {
  const N = ZBV_IC * 2;
  const cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const cx = cv.getContext('2d');
  const kl = document.createElement('canvas');
  kl.width = kl.height = ZBV_IC;
  const kx = kl.getContext('2d');
  kx.imageSmoothingQuality = 'high';
  const id = cx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    const o = ((N - 1 - y) * N * ZBV_IC_N + n * N) * 4;
    id.data.set(I.buf.subarray(o, o + N * 4), y * N * 4);
  }
  cx.putImageData(id, 0, 0);
  kx.drawImage(cv, 0, 0, ZBV_IC, ZBV_IC);
  const u = kl.toDataURL();
  ZBV.icon.set(key, u);
  // gleich an seinen Platz in der Leiste, ohne sie neu aufzubauen
  for (const q of document.querySelectorAll('#zbkDock [data-ic],#zlHandy [data-ic]')) if (q.dataset.ic === key) q.outerHTML = `<img alt="" src="${u}">`;
}
// 2D: Bild eines Stücks { img, x, y, w, h } – Lage in Weltpixeln um die Mitte seiner Grundfläche
function zbvBild2(T) {
  const P = zbvProp(T);
  const aus = (sp, dx, dy) => ({ img: sp.img, x: sp.bounds.x + dx, y: sp.bounds.y + dy, w: sp.bounds.w, h: sp.bounds.h });
  if (P) {
    if (typeof PROP_ART === 'undefined') return null;
    if (T.S && T.S.art === 'puppe') return aus(zlPuppe2(), 0, P[1] * TILE);
    if (typeof PROP_ART[P[0].type] !== 'function') return null;
    if (T.S && T.S.art === 'tro') return aus(zlTro2(T.S.id.slice(4), (T.rot & 3) > 1), 0, P[1] * TILE);
    // das große Tor besteht im Spiel aus zwei Bildern (hinten, vorn), hier braucht es eins
    if (P[0].type === 'zhtor' && typeof zt2TorGanz === 'function' && zuRoof(P[0].roof).gross) return aus(zt2TorGanz(P[0].roof), 0, P[1] * TILE);
    if (P[0].type === 'zhausgang' && typeof zt2AusgangGanz === 'function') return aus(zt2AusgangGanz(), 0, P[1] * TILE);
    if (T.reihe) {
      return aus(getSprite('zbvreihe:' + P[0].roof, { x: -52, y: -90, w: 104, h: 106 }, (c) => {
        for (const [dx, q] of zbvMauerReihe(P[0].roof)) { c.save(); c.translate(dx * TILE, 0); PROP_ART.zhmauer(c, q); c.restore(); }
      }), 0, P[1] * TILE);
    }
    if (T.rot) P[0].rot = zgWinkel(T.rot);
    // Golem-, Drachen-, Seelen- und Gewitterturm: mit der Figur darauf
    if (P[0].type === 'zhturm' && zuRoof(P[0].roof).ai > 3) return aus(tn2Ganz(P[0].roof, T.rot & 3), 0, P[1] * TILE);
    return aus(propSprite(P[0]), 0, P[1] * TILE);
  }
  if (T.art === 'haus') {
    const H = Object.assign(zgHausBau(zbvS(), T.hs || zbkZ().hs, T.stufe || zaMb(zbkZ())), { x: 0, y: 0 });
    return aus(houseSprite(H), T.w * TILE * (H.enter ? 0 : 0), (T.h / 2) * TILE);
  }
  const S = T.S;
  if (S.art === 'furn') {
    if (typeof FURN2 === 'undefined' || !FURN2[S.kind]) return null;
    if (T.rot & 3 && FURN3[S.kind]) return aus(zqMoebelBild(S.kind, T.rot & 3), 0, -B2.OY);
    const g = typeof ZH_FURN2_GROSS !== 'undefined' && ZH_FURN2_GROSS[S.kind];
    return aus(getSprite('f2:' + S.kind, g || { x: -30, y: -62, w: 60, h: 66 }, (c) => FURN2[S.kind](c)), 0, (FURN2_DEPTH[S.kind] || 0.2) * TILE);
  }
  if (S.art === 'baum') return aus(objectSprite(OBJ_KIND[OBJ[S.obj]], 1, ZONES[ZH_ZI].id), 0, 0.4 * TILE);
  if (S.art === 'herd' && typeof kochHerdArt === 'function') return aus(T.rot & 3 ? zqHerdBild(T.rot & 3) : getSprite('kochherd', KOCH_HERD_BOUNDS, kochHerdArt), 0, 0.3 * TILE);
  if (S.art === 'busch') {
    return aus(getSprite('zbv:busch', { x: -20, y: -26, w: 40, h: 34 }, (c) => drawDeco(c, DECO[S.deco], GROUND.GRASS, -16, -18, 5)), 0, 0.1 * TILE);
  }
  return null;
}
function zbvIcon2(id, hs) {
  const T = zbvKatalogTeil(id, hs);
  if (T && T.art === 'mauer') T.reihe = true;
  const B = T && zbvBild2(T);
  const cv = document.createElement('canvas');
  cv.width = cv.height = ZBV_IC;
  const cx = cv.getContext('2d');
  cx.scale(ZBV_IC / 128, ZBV_IC / 128);
  if (!B) {
    // Teppiche haben kein eigenes Bild: Muster von oben
    const F = { teppich: ['#8a3a3a', '#d8b060'], teppich_blau: ['#3a5a8a', '#cfe0f0'], teppich_fell: ['#c8b494', '#efe2c8'], teppich_pracht: ['#6a2a5a', '#ffd76a'] }[id] || ['#6a5a48', '#c8b896'];
    cx.fillStyle = F[0];
    cx.beginPath();
    cx.ellipse(64, 70, 52, 34, 0, 0, 7);
    cx.fill();
    cx.lineWidth = 6;
    cx.strokeStyle = F[1];
    cx.beginPath();
    cx.ellipse(64, 70, 40, 24, 0, 0, 7);
    cx.stroke();
    return cv.toDataURL();
  }
  // leeren Rand wegschneiden
  const t = document.createElement('canvas');
  t.width = Math.min(200, Math.ceil(B.w));
  t.height = Math.min(240, Math.ceil(B.h));
  const tx = t.getContext('2d', { willReadFrequently: true });
  tx.drawImage(B.img, 0, 0, t.width, t.height);
  const D = tx.getImageData(0, 0, t.width, t.height).data;
  let [xa, ya, xb, yb] = [t.width, t.height, 0, 0];
  for (let y = 0; y < t.height; y++) {
    for (let x = 0; x < t.width; x++) {
      if (D[(y * t.width + x) * 4 + 3] < 24) continue;
      if (x < xa) xa = x;
      if (x > xb) xb = x;
      if (y < ya) ya = y;
      if (y > yb) yb = y;
    }
  }
  if (xb <= xa || yb <= ya) return '';
  const f = B.img.width / t.width;
  const k = Math.min(120 / (xb - xa + 1), 120 / (yb - ya + 1), 3.2);
  const w = (xb - xa + 1) * k;
  const h = (yb - ya + 1) * k;
  cx.imageSmoothingEnabled = k < 1;
  cx.drawImage(B.img, xa * f, ya * f, (xb - xa + 1) * f, (yb - ya + 1) * f, (128 - w) / 2, (128 - h) / 2, w, h);
  return cv.toDataURL();
}
// Bodenarten: schräg liegende Platte mit dem Muster des Bodens
function zbvBodenBild(t) {
  const key = 'b|' + t;
  const da = ZBV.icon.get(key);
  if (da !== undefined) return da;
  const cv = document.createElement('canvas');
  cv.width = cv.height = ZBV_IC;
  const c = cv.getContext('2d');
  const gr = ZBV_IC / 128;
  c.scale(gr, gr);
  const zuf = (n) => { const v = Math.sin(n * 127.1 + t.charCodeAt(0) * 3.7) * 43758.5453; return v - Math.floor(v); };
  const F = { a: ['#8a6a44', '#5e4630'], b: ['#8e8678', '#5c564c'], c: ['#7d786c', '#4c4840'], d: ['#d8b984', '#a08654'], e: ['#6aa04a', '#3e6a2c'], f: ['#3a88b4', '#285a7a'], g: ['#a8794a', '#6a4a2c'], '-': ['#5f9a44', '#3a6428'] }[t];
  // Dicke der Platte, dann die Oberseite
  c.fillStyle = F[1];
  c.beginPath();
  c.moveTo(6, 62); c.lineTo(64, 30); c.lineTo(122, 62); c.lineTo(122, 74); c.lineTo(64, 106); c.lineTo(6, 74); c.closePath();
  c.fill();
  c.save();
  c.beginPath();
  c.moveTo(6, 62); c.lineTo(64, 30); c.lineTo(122, 62); c.lineTo(64, 94); c.closePath();
  c.clip();
  c.fillStyle = F[0];
  c.fillRect(0, 0, 128, 128);
  // Muster in der Ebene der Platte (0…100 × 0…100)
  c.setTransform(0.58 * gr, 0.32 * gr, -0.58 * gr, 0.32 * gr, 64 * gr, 30 * gr);
  if (t === 'b') {
    for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
      const g = 118 + Math.floor(zuf(x * 7 + y) * 60);
      c.fillStyle = `rgb(${g + 8},${g},${g - 14})`;
      c.beginPath();
      c.ellipse(x * 18 + (y % 2) * 9, y * 18 + 6, 8.4, 7.6, 0, 0, 7);
      c.fill();
    }
  } else if (t === 'c') {
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
      const g = 112 + Math.floor(zuf(x * 5 + y * 3) * 40);
      c.fillStyle = `rgb(${g + 10},${g + 5},${g - 8})`;
      c.fillRect(x * 34 + 2, y * 34 + 2, 30, 30);
      c.fillStyle = 'rgba(255,255,255,.12)';
      c.fillRect(x * 34 + 2, y * 34 + 2, 30, 4);
    }
  } else if (t === 'g') {
    for (let y = 0; y < 5; y++) {
      c.fillStyle = y % 2 ? '#b98a56' : '#9a6c40';
      c.fillRect(-4, y * 20 + 1, 110, 17);
      c.fillStyle = '#5c3e24';
      c.beginPath();
      c.arc(8, y * 20 + 9, 2.4, 0, 7);
      c.arc(92, y * 20 + 9, 2.4, 0, 7);
      c.fill();
    }
  } else if (t === 'f') {
    c.strokeStyle = 'rgba(214,240,255,.8)';
    c.lineWidth = 4;
    for (let y = 0; y < 5; y++) {
      c.beginPath();
      for (let x = -10; x <= 110; x += 6) c.lineTo(x, y * 22 + 8 + Math.sin(x * 0.12 + y * 1.9) * 4);
      c.stroke();
    }
  } else {
    const P = { a: ['#a5855a', '#6e5236', '#c2a57a'], d: ['#ecd4a4', '#c2a06a', '#f6e6c0'], e: ['#e8506a', '#f4d040', '#ffffff', '#4f8a34'], '-': ['#7cb85a', '#4a8234', '#94cc70'] }[t];
    for (let i = 0; i < 46; i++) {
      c.fillStyle = P[i % P.length];
      c.beginPath();
      c.ellipse(zuf(i) * 100, zuf(i + 50) * 100, t === 'e' ? 5 : 3 + zuf(i + 9) * 4, t === 'e' ? 5 : 3, 0, 0, 7);
      c.fill();
    }
  }
  c.restore();
  if (t === '-') {
    // Halme: hier kommt die Wiese zurück
    c.strokeStyle = '#a4dc7c';
    c.lineWidth = 4;
    c.lineCap = 'round';
    for (const [x, y, d] of [[44, 62, -5], [50, 60, 1], [56, 62, 6], [74, 70, -4], [80, 68, 2], [86, 70, 7]]) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + d, y - 20);
      c.stroke();
    }
  }
  const u = cv.toDataURL();
  ZBV.icon.set(key, u);
  return u;
}

// === Was ist gerade zu markieren? ==========================================================================================
// Schichten { r: [[x, y, w, h] …], f: Farbe der Fläche, a: Deckkraft, k: Farbe des Randes, ka, d: Randbreite (1 = normal),
//   vorn: auch durch Bäume und Häuser hindurch, y: Höhe über dem Boden } in Kacheln ab der Mitte
function zbvSchichten() {
  const Z = zbkZ();
  const L = [];
  const G = ZBK.g;
  const V = ZBK.v;
  const innen = ZBK.innen && Z.hs;
  // Umstellen: nur das Stück und seine Umgebung (zuhause-umstellen.js)
  if (ZUM.an) L.push(...zumRaster(Z, V, zbkAlle(Z)));
  // Grenze des Landes
  else L.push({ r: [[-Z.land[0], -Z.land[1], Z.land[0] + Z.land[2], Z.land[1] + Z.land[3]]], k: ZBV_F.land[1], ka: 0.7, d: 1.3 });
  const teile = zbkAlle(Z);
  if (ZBK.kat === 'land' && ZBK.wz === 'bauen') {
    for (let i = 0; i < 4; i++) {
      if (!zgLandGeht(Z.land, i)) continue;
      const w = ZBK.land === i;
      L.push({ r: [zbkStreifen(Z.land, i)], f: w ? ZBV_F.wahl[0] : ZBV_F.kauf[0], a: w ? 0.5 : 0.26, k: w ? ZBV_F.wahl[1] : ZBV_F.kauf[1], ka: 0.95, d: w ? 2 : 1.3, vorn: true });
    }
    return L;
  }
  // Raster: beim Bauen und Versetzen, nur auf dem eigenen Land (im Haus halbe Kacheln)
  if (ZBK.wz !== 'weg' && !ZUM.an) L.push({ raster: innen && ZBK.kat === 'moebel' ? zbvInnenRaster(Z) : [-Z.land[0], -Z.land[1], Z.land[2], Z.land[3], 1], k: '#ffffff', ka: 0.3, d: 0.55, y: innen && ZBK.kat === 'moebel' ? 0.1 : 0.035 });
  // was schon steht: zart gold (nicht, was gerade in der Hand ist)
  if (ZBK.wz !== 'weg' && !ZUM.an) {
    const r = teile.filter((T) => T.art !== 'moebel' && !(G && G.zieht && G.T.key === T.key)).map((T) => [T.x, T.y, T.w, T.h]);
    if (r.length) L.push({ r, f: ZBV_F.belegt[0], a: 0.12, k: ZBV_F.belegt[1], ka: 0.42, d: 0.7, einzeln: true });
    if (innen) {
      const m = teile.filter((T) => T.art === 'moebel' && !(G && G.zieht && G.T.key === T.key)).map((T) => [T.x, T.y, T.w, T.h]);
      if (m.length) L.push({ r: m, f: ZBV_F.belegt[0], a: 0.14, k: ZBV_F.belegt[1], ka: 0.6, d: 0.7, einzeln: true, y: 0.1 });
    }
  }
  const hoehe = (T) => (T && (T.art === 'moebel' || (innen && T.key !== 'haus' && zbvDrin(Z, T))) ? 0.1 : 0.05);
  // unter der Maus
  if (ZBK.hover && !G && ZBK.hover !== ZBK.sel) {
    const T = teile.find((q) => q.key === ZBK.hover);
    if (T) L.push({ r: [[T.x, T.y, T.w, T.h]], f: ZBK.wz === 'weg' ? ZBV_F.weg[0] : '#ffffff', a: 0.16, k: ZBK.wz === 'weg' ? ZBV_F.weg[1] : '#ffffff', ka: 0.8, d: 1, vorn: true, y: hoehe(T) });
  }
  // gewählt
  const S = ZBK.sel && teile.find((T) => T.key === ZBK.sel);
  if (S && !(G && G.zieht)) L.push({ r: [[S.x, S.y, S.w, S.h]], f: ZBV_F.wahl[0], a: 0.34, k: ZBV_F.wahl[1], ka: 1, d: 1.8, vorn: true, y: hoehe(S) });
  // Reichweite des gewählten oder gerade gesetzten Turms
  const turm = S && S.art === 'turm' ? S : V && V.art === 'turm' ? V : null;
  if (turm) {
    const W = zuTWerte(turm.e ? turm.e[2] : turm.T ? turm.T.e[2] : zuTCode(+turm.id[4], 1));
    L.push({ kreis: [turm.x + 0.5, turm.y + 0.5, W.reich || W.giess || 0], k: ZBV_F.wahl[1], ka: 0.75, d: 1.1, vorn: true });
  }
  // Wasserblock in der Hand oder gewählt: diese Beete bekommen sein Wasser
  const nass = V && V.id === 'wasserblock' ? (V.ok ? zaWasserProbe(Z, V.x, V.y, V.T) : []) : S && S.id === 'wasserblock' ? zaBlockBeete(Z, S.x, S.y) : [];
  if (nass.length) L.push({ r: nass.map((i) => zhBeetKasten(Z, i)), f: ZBV_F.nass[0], a: 0.38, k: ZBV_F.nass[1], ka: 1, d: 1.4, vorn: true, einzeln: true });
  // Abreißen
  if (ZBK.wz === 'weg') {
    const st = [];
    const bo = [];
    const zu = new Set(ZBK.weg);
    if (G && G.art === 'rahmen' && G.bewegt) {
      for (const k of zbkRahmenKeys(G.x0, G.y0, G.x1, G.y1)) zu.add(k);
      const x = Math.min(G.x0, G.x1);
      const y = Math.min(G.y0, G.y1);
      L.push({ r: [[x, y, Math.abs(G.x1 - G.x0) + 1, Math.abs(G.y1 - G.y0) + 1]], f: ZBV_F.weg[0], a: 0.1, k: '#ffffff', ka: 0.95, d: 1.2, vorn: true });
    }
    for (const k of zu) {
      if (k.slice(0, 2) === 'f|') {
        const [, x, y] = k.split('|').map(Number);
        bo.push([x, y, 1, 1]);
        continue;
      }
      const T = teile.find((q) => q.key === k);
      if (T) st.push(T);
    }
    // reißt man das Haus ab, gehen die Möbel mit
    if (zu.has('haus')) for (const T of teile) if (T.art === 'moebel' && !zu.has(T.key)) st.push(T);
    if (bo.length) L.push({ r: bo, f: ZBV_F.weg[0], a: 0.5, k: ZBV_F.weg[1], ka: 1, d: 1.2, vorn: true });
    if (st.length) L.push({ r: st.map((T) => [T.x, T.y, T.w, T.h]), f: ZBV_F.weg[0], a: 0.5, k: ZBV_F.weg[1], ka: 1, d: 1.7, einzeln: true, vorn: true, y: innen ? 0.1 : 0.05 });
    L.weg = st;
    return L;
  }
  if (V) {
    // alter Platz des Stücks in der Hand
    if (V.T) L.push({ r: [[V.T.x, V.T.y, V.T.w, V.T.h]], f: '#ffffff', a: 0.12, k: '#ffffff', ka: 0.7, d: 0.9, y: hoehe(V.T) });
    if (V.achse) {
      // Hilfslinie: die ganze Reihe, an der die Linie eingerastet ist
      const [a, x, y] = V.achse;
      L.push({ r: [a === 'x' ? [-Z.land[0], y, Z.land[0] + Z.land[2], 1] : [x, -Z.land[1], 1, Z.land[1] + Z.land[3]]], f: ZBV_F.linie[0], a: 0.1, k: ZBV_F.linie[1], ka: 0.4, d: 0.6 });
    }
    const je = {};
    for (const k of V.k) {
      const st = V.art === 'boden' || V.art === 'mauer' && !V.S && k.length === 3 || V.art === 'baum' ? k[2] : k[4] ? (V.teuer ? 'teuer' : 'ok') : 'nein';
      (je[st] = je[st] || []).push(k.length === 3 ? [k[0], k[1], 1, 1] : [k[0], k[1], k[2], k[3]]);
    }
    const y = V.art === 'moebel' || (V.S && innen && zbvDrin(Z, V)) ? 0.1 : 0.05;
    if (je.da) L.push({ r: je.da, f: ZBV_F.da[0], a: 0.12, k: ZBV_F.da[1], ka: 0.35, d: 0.8, y });
    for (const st of ['ok', 'weg', 'teuer', 'nein']) if (je[st]) L.push({ r: je[st], f: ZBV_F[st][0], a: 0.46, k: ZBV_F[st][1], ka: 1, d: 1.7, vorn: true, y: y + (st === 'nein' ? 0.005 : 0) });
  }
  return L;
}
function zbvInnenRaster(Z) {
  const [x0, y0, x1, y1] = zgHausInnen(Z.hs);
  return [x0, y0, x1, y1, 0.5];
}
function zbvDrin(Z, T) {
  const [x0, y0, x1, y1] = zgHausInnen(Z.hs);
  return T.x >= x0 && T.y >= y0 && T.x + T.w <= x1 && T.y + T.h <= y1;
}
// Außenkanten einer Schicht: [xa, ya, xb, yb] – bei ganzen Kacheln nur dort, wo keine Nachbarkachel dazugehört
function zbvKanten(S) {
  const out = [];
  if (S.kreis) {
    const [x, y, r] = S.kreis;
    const n = 56;
    for (let i = 0; i < n; i++) {
      if (i % 4 === 3) continue;
      const a = (i / n) * Math.PI * 2;
      const b = ((i + 1) / n) * Math.PI * 2;
      out.push([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(b) * r, y + Math.sin(b) * r]);
    }
    return out;
  }
  if (S.raster) {
    const [x0, y0, x1, y1, q] = S.raster;
    for (let x = x0; x <= x1 + 1e-6; x += q) out.push([x, y0, x, y1]);
    for (let y = y0; y <= y1 + 1e-6; y += q) out.push([x0, y, x1, y]);
    return out;
  }
  if (S.einzeln || S.r.length === 1 || S.r.some((r) => r[2] !== 1 || r[3] !== 1 || r[0] % 1 || r[1] % 1)) {
    for (const [x, y, w, h] of S.r) out.push([x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]);
    return out;
  }
  const M = new Set(S.r.map((r) => r[0] + ',' + r[1]));
  for (const [x, y] of S.r) {
    if (!M.has(x + ',' + (y - 1))) out.push([x, y, x + 1, y]);
    if (!M.has(x + ',' + (y + 1))) out.push([x, y + 1, x + 1, y + 1]);
    if (!M.has(x - 1 + ',' + y)) out.push([x, y, x, y + 1]);
    if (!M.has(x + 1 + ',' + y)) out.push([x + 1, y, x + 1, y + 1]);
  }
  return out;
}

// --- 3D ------------------------------------------------------------------------------------------------------------------
function zbvMat3(vorn) {
  const k = vorn ? 'vorn' : 'boden';
  return ZBV.mat[k] || (ZBV.mat[k] = new THREE.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: vorn ? 0.42 : 1, depthWrite: false, depthTest: !vorn, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6
  }));
}
const _zbvC = {};
function zbvRgb(hex) {
  return _zbvC[hex] || (_zbvC[hex] = [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255]);
}
// so viele Bildpunkte ist eine Kachel in der Bildmitte breit
function zbvPx() {
  if (zbkDrei()) {
    const a = v3Project(ZBK.cam.x, ZBK.cam.y, 0, {});
    const b = v3Project(ZBK.cam.x + TILE, ZBK.cam.y, 0, {});
    return Math.max(4, Math.abs(b.x - a.x));
  }
  return TILE * renderer.zoom;
}
function zbvMarken3(L) {
  const R = zhRect(ZBK.s);
  const px = ZBV.px || 24;
  const bau = (nurVorn) => {
    const pos = [];
    const col = [];
    const quad = (x0, z0, x1, z1, x2, z2, x3, z3, y, c, a) => {
      pos.push(x0, y, z0, x1, y, z1, x2, y, z2, x0, y, z0, x2, y, z2, x3, y, z3);
      for (let i = 0; i < 6; i++) col.push(c[0], c[1], c[2], a);
    };
    for (const S of L) {
      if (nurVorn && !S.vorn) continue;
      const y = S.y || 0.05;
      if (S.f && S.r) {
        const c = zbvRgb(S.f);
        for (const [x, z, w, h] of S.r) quad(R.cx + x, R.cy + z, R.cx + x + w, R.cy + z, R.cx + x + w, R.cy + z + h, R.cx + x, R.cy + z + h, y, c, S.a);
      }
      if (!S.k) continue;
      const c = zbvRgb(S.k);
      const d = Math.max(0.022, (1.9 * S.d) / px);
      for (const [xa, za, xb, zb] of zbvKanten(S)) {
        const l = Math.hypot(xb - xa, zb - za) || 1;
        const nx = (-(zb - za) / l) * d * 0.5;
        const nz = ((xb - xa) / l) * d * 0.5;
        // an den Enden um die halbe Breite länger, damit die Ecken geschlossen sind
        const ex = S.kreis ? 0 : ((xb - xa) / l) * d * 0.5;
        const ez = S.kreis ? 0 : ((zb - za) / l) * d * 0.5;
        quad(R.cx + xa - ex + nx, R.cy + za - ez + nz, R.cx + xb + ex + nx, R.cy + zb + ez + nz, R.cx + xb + ex - nx, R.cy + zb + ez - nz, R.cx + xa - ex - nx, R.cy + za - ez - nz, y + 0.006, c, S.ka);
      }
    }
    if (!pos.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 4));
    const m = new THREE.Mesh(g, zbvMat3(nurVorn));
    m.renderOrder = nurVorn ? 8 : 4;
    m.frustumCulled = false;
    return m;
  };
  zbvMarkenWeg();
  const grp = new THREE.Group();
  for (const v of [false, true]) {
    const m = bau(v);
    if (m) grp.add(m);
  }
  V3.scene.add(grp);
  ZBV.m3 = grp;
}
function zbvMarkenWeg() {
  if (ZBV.m3) disposeTree(ZBV.m3);
  ZBV.m3 = null;
}
// Modell in der Hand und Deckfarbe über allem, was gewählt ist oder wegkommt
function zbvModelle3(L) {
  const R = zhRect(ZBK.s);
  const V = ZBK.v;
  const setz = V && V.art !== 'boden' && V.art !== 'baum' && !(V.art === 'mauer' && V.bau) ? V : null;
  let sig = '';
  if (setz) {
    const T = setz.T ? Object.assign({}, setz.T, { rot: setz.rot | 0 }) : Object.assign(zbvKatalogTeil(setz.id, setz.hs), { rot: setz.rot | 0 });
    if (T.art === 'haus') T.hs = setz.hs;
    // nach dem Drehen gilt die Fläche der neuen Richtung, das Modell steht in ihrer Mitte
    delete T.key;
    if (setz.T && T.e) T.key = undefined;
    sig = zbvSig3(T, false) + (T.art === 'haus' ? T.hs.slice(2).join() : '');
    if (sig !== ZBV.geistSig) {
      zbvGeistWeg();
      ZBV.geist = zbvGruppe(T, true, false);
      ZBV.geistSig = sig;
      V3.scene.add(ZBV.geist);
    }
    const g = ZBV.geist;
    g.position.set(R.cx + setz.x + setz.w / 2, setz.T ? 0.22 : 0.05, R.cy + setz.y + setz.h / 2);
    if (setz.ok && !setz.teuer) zbvFarbe(g, ZBV_F.ok[0], 0.26);
    else zbvFarbe(g, ZBV_F[setz.ok ? 'teuer' : 'nein'][0], 0.5);
    g.visible = true;
  } else zbvGeistWeg();
  // Deckfarben
  const soll = new Map();
  const Z = zbkZ();
  const G = ZBK.g;
  const teil = (k) => zbkTeil(Z, k);
  if (ZBK.wz === 'weg') for (const T of (L.weg || []).slice(0, 40)) soll.set(T.key, [T, ZBV_F.weg[0], 0.55]);
  else if (ZBK.sel && !(G && G.zieht)) {
    const T = teil(ZBK.sel);
    if (T) soll.set(T.key, [T, ZBV_F.wahl[0], 0.3]);
  }
  if (ZBK.hover && !G && !soll.has(ZBK.hover)) {
    const T = teil(ZBK.hover);
    if (T) soll.set(T.key, [T, ZBK.wz === 'weg' ? ZBV_F.weg[0] : '#ffffff', ZBK.wz === 'weg' ? 0.3 : 0.18]);
  }
  for (const [k, q] of ZBV.ueber) {
    const S = soll.get(k);
    if (S && q.sig === zbvSig3(S[0], ZBK.innen)) continue;
    disposeTree(q.grp);
    ZBV.ueber.delete(k);
  }
  let neu = 0;
  for (const [k, [T, f, a]] of soll) {
    let q = ZBV.ueber.get(k);
    if (!q) {
      // große Rahmen: je Bild nur ein paar neue Modelle
      if (neu++ > 5) { ZBV.m3sig = ''; break; }
      const grp = zbvGruppe(T, false, ZBK.innen);
      grp.position.set(R.cx + T.x + T.w / 2, 0, R.cy + T.y + T.h / 2);
      V3.scene.add(grp);
      q = { grp, sig: zbvSig3(T, ZBK.innen) };
      ZBV.ueber.set(k, q);
    }
    zbvFarbe(q.grp, f, a);
  }
}
function zbvGeistWeg() {
  if (ZBV.geist) disposeTree(ZBV.geist);
  ZBV.geist = null;
  ZBV.geistSig = '';
}

// --- 2D ------------------------------------------------------------------------------------------------------------------
// auf dem Boden, unter Häusern, Bäumen und Figuren (Weltkoordinaten; eingehängt über drawDuelArena wie die Wahrzeichen)
function zbvBoden2(ctx, L) {
  const R = zhRect(ZBK.s);
  const U = typeof PIX !== 'undefined' && PIX.inWorld ? PIX.units : 0;
  const X = (x) => (R.cx + x) * TILE;
  const Y = (y) => (R.cy + y) * TILE;
  ctx.save();
  ctx.lineCap = 'square';
  for (const S of L) {
    if (S.f && S.r) {
      ctx.globalAlpha = S.a;
      ctx.fillStyle = S.f;
      for (const [x, y, w, h] of S.r) ctx.fillRect(X(x), Y(y), w * TILE, h * TILE);
    }
    if (!S.k) continue;
    ctx.globalAlpha = S.ka * (S.raster ? 0.75 : 1);
    ctx.strokeStyle = S.k;
    ctx.lineWidth = Math.max(U || 0.8, 1.5 * S.d);
    ctx.beginPath();
    for (const [xa, ya, xb, yb] of zbvKanten(S)) {
      ctx.moveTo(X(xa), Y(ya));
      ctx.lineTo(X(xb), Y(yb));
    }
    ctx.stroke();
  }
  ctx.restore();
}
if (typeof drawDuelArena === 'function') {
  const _zbvDuel = drawDuelArena;
  // eslint-disable-next-line no-global-assign
  drawDuelArena = function (ctx, marksOnly) {
    const r = _zbvDuel.apply(this, arguments);
    if (!marksOnly && ZBK.an && !zbkDrei() && ZBV.L) {
      try { zbvBoden2(ctx, ZBV.L); } catch (err) { zbkFehler(err); }
    }
    return r;
  };
}
// über dem fertigen Bild, in Bildschirmpunkten (gilt für die flache und die schräge Sicht): was durch Häuser und Bäume
// hindurch zu sehen sein muss, und das Stück in der Hand
function zbvMarken2(L) {
  const r = renderer;
  const ctx = r.ctx;
  const R = zhRect(ZBK.s);
  const q = {};
  const P = (x, y) => {
    worldToScreen2d((R.cx + x) * TILE, (R.cy + y) * TILE, q);
    return [q.x, q.y];
  };
  ctx.save();
  ctx.setTransform(r.dpr, 0, 0, r.dpr, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const S of L) {
    if (!S.vorn) continue;
    if (S.f && S.r) {
      ctx.globalAlpha = S.a * 0.45;
      ctx.fillStyle = S.f;
      ctx.beginPath();
      for (const [x, y, w, h] of S.r) {
        const [ax, ay] = P(x, y);
        const [bx, by] = P(x + w, y);
        const [cx, cy] = P(x + w, y + h);
        const [dx, dy] = P(x, y + h);
        if (Math.max(ax, bx, cx, dx) < 0 || Math.min(ax, bx, cx, dx) > r.w || Math.max(cy, dy) < 0 || Math.min(ay, by) > r.h) continue;
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.lineTo(cx, cy);
        ctx.lineTo(dx, dy);
        ctx.closePath();
      }
      ctx.fill();
    }
    if (!S.k) continue;
    const zieh = () => {
      ctx.beginPath();
      for (const [xa, ya, xb, yb] of zbvKanten(S)) {
        const [ax, ay] = P(xa, ya);
        const [bx, by] = P(xb, yb);
        if (Math.max(ax, bx) < -20 || Math.min(ax, bx) > r.w + 20 || Math.max(ay, by) < -20 || Math.min(ay, by) > r.h + 20) continue;
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
      }
      ctx.stroke();
    };
    // dunkler Saum, damit der Rand auf hellem Boden zu sehen ist
    ctx.globalAlpha = S.ka * 0.5;
    ctx.strokeStyle = '#14100a';
    ctx.lineWidth = 1.9 * S.d + 2.4;
    zieh();
    ctx.globalAlpha = S.ka;
    ctx.strokeStyle = S.k;
    ctx.lineWidth = Math.max(0.8, 1.9 * S.d);
    zieh();
  }
  // Stück in der Hand, Deckfarbe über Gewähltem und dem, was wegkommt
  const bild = (T, x, y, farbe, a, voll) => {
    const B = zbvBild2(T);
    if (!B) return;
    worldToScreen2d((R.cx + x + T.w / 2) * TILE, (R.cy + y + T.h / 2) * TILE, q);
    const k = r.zoom * (q.s || 1);
    const [px, py, w, h] = [q.x + B.x * k, q.y + B.y * k, B.w * k, B.h * k];
    ctx.imageSmoothingEnabled = false;
    if (T.art === 'beet' && T.rot & 1) {
      const [m, c, d, e, f] = zqLage((R.cx + x + T.w / 2) * TILE, (R.cy + y + T.h / 2) * TILE);
      ctx.save();
      ctx.transform(m, 0, c, d, e, f);
      if (voll) {
        ctx.globalAlpha = 0.94;
        ctx.drawImage(B.img, B.x, B.y, B.w, B.h);
      }
      ctx.globalAlpha = a;
      ctx.drawImage(zbvGetoent(B.img, farbe), B.x, B.y, B.w, B.h);
      ctx.restore();
      return;
    }
    if (voll) {
      ctx.globalAlpha = 0.94;
      ctx.drawImage(B.img, px, py, w, h);
    }
    ctx.globalAlpha = a;
    ctx.drawImage(zbvGetoent(B.img, farbe), px, py, w, h);
  };
  const V = ZBK.v;
  const Z = zbkZ();
  if (ZBK.wz === 'weg') for (const T of L.weg || []) bild(T, T.x, T.y, ZBV_F.weg[0], 0.55, false);
  else if (ZBK.sel && !(ZBK.g && ZBK.g.zieht)) {
    const T = zbkTeil(Z, ZBK.sel);
    if (T && !(T.art === 'haus' && ZBK.innen)) bild(T, T.x, T.y, ZBV_F.wahl[0], 0.32, false);
  }
  if (V && V.art !== 'boden' && V.art !== 'baum' && !(V.art === 'mauer' && V.bau)) {
    const T = V.T ? Object.assign({}, V.T, { rot: V.rot | 0, w: V.w, h: V.h, key: undefined }) : Object.assign(zbvKatalogTeil(V.id, V.hs), { rot: V.rot | 0, w: V.w, h: V.h });
    if (T.art === 'haus') T.hs = V.hs;
    bild(T, V.x, V.y - (V.T ? 0.15 : 0), V.ok ? (V.teuer ? ZBV_F.teuer[0] : ZBV_F.ok[0]) : ZBV_F.nein[0], V.ok && !V.teuer ? 0.26 : 0.5, true);
  }
  ctx.restore();
}
// einfarbige Silhouette eines Bildes (gemerkt)
function zbvGetoent(img, farbe) {
  let M = ZBV.bild2.get(img);
  if (!M) {
    if (ZBV.bild2.size > 60) ZBV.bild2.clear();
    ZBV.bild2.set(img, M = {});
  }
  if (M[farbe]) return M[farbe];
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = farbe;
  x.fillRect(0, 0, c.width, c.height);
  return (M[farbe] = c);
}

// === Jedes Bild ============================================================================================================
// vor dem Zeichnen (zbkVorBild)
function zbvBild() {
  if (ZUM.an) zumBild();
  else zbvDock();
  // was liegt unter der Maus? (Versetzen und Abreißen)
  let hov = '';
  if (!ZBK.g && ZBK.maus && ZBK.wz !== 'bauen' && !(ZBK.wz === 'weg' && ZBK.wegArt === 'boden')) {
    const q = zbkWelt(ZBK.maus.x, ZBK.maus.y);
    const T = q && zbkTreffer(q.fx, q.fy, false);
    if (T && !(ZBK.wz === 'weg' && T.S && T.S.fest)) hov = T.key;
  }
  if (hov !== (ZBK.hover || '')) {
    ZBK.hover = hov;
    renderer.canvas.style.cursor = hov ? 'pointer' : '';
    zbkNeu();
  }
  ZBV.px = zbvPx();
  if (!zbkDrei()) {
    ZBV.L = zbvSchichten();
    return;
  }
  const G = ZBK.g;
  const sig = [ZBK.nr, ZBK.vNr, ZBK.v ? 1 : 0, G ? G.art + (G.zieht ? 'z' : '') + (G.art === 'rahmen' ? [G.x0, G.y0, G.x1, G.y1].join() : '') : '', Math.round(ZBV.px / 3)].join('|');
  if (sig !== ZBV.m3sig || !ZBV.m3 || ZBV.m3.parent !== V3.scene) {
    ZBV.m3sig = sig;
    const L = zbvSchichten();
    zbvMarken3(L);
    zbvModelle3(L);
  }
  zbvIconArbeit();
}
// nach dem Zeichnen
function zbvNachBild() {
  if (!zbkDrei() && ZBV.L) zbvMarken2(ZBV.L);
  if (!ZUM.an) zbvSchild();
}
function zbvAus() {
  zbvGeistWeg();
  zbvMarkenWeg();
  for (const q of ZBV.ueber.values()) disposeTree(q.grp);
  ZBV.ueber.clear();
  ZBV.m3sig = '';
  if (ZBV.dock) ZBV.dock.hidden = true;
  if (ZBV.schild) ZBV.schild.hidden = true;
  if (ZBV.ic) {
    if (ZBV.ic.lesen) pxHolen3(ZBV.ic.lesen.J);
    if (ZBV.ic.rt) ZBV.ic.rt.dispose();
    Object.assign(ZBV.ic, { rt: null, buf: null, voll: [], lesen: null, malen: [] });
  }
  ZBV.warte = [];
  ZBV.L = null;
  if (renderer && renderer.canvas) renderer.canvas.style.cursor = '';
}

// === Schildchen am Finger ==================================================================================================
// Wasserblock oder Beet in der Hand: Was bekommt hier Wasser?
function zbvNass(V) {
  const Z = zbkZ();
  if (V.id === 'wasserblock') return ` · bewässert ${zaWasserProbe(Z, V.x, V.y, V.T).length} von ${ZA.wasser.beete} Beeten`;
  if (V.art !== 'beet') return '';
  let i = V.T ? V.T.i : 0;
  if (!V.T) while (i < ZH.beete.n && zhBeetDa(i, Z.plus)) i++;
  const K = Object.assign({}, Z, { lage: Object.assign({}, Z.lage, { ['b' + i]: [V.x, V.y] }), plus: (Z.plus || 0) | (1 << i), bl: V.rot ? (Z.bl | 0) | (1 << i) : (Z.bl | 0) & ~(1 << i) });
  return zuGiessBeete(ZBK.s, K).has(i) ? ' · wird bewässert' : ' · noch ohne Wasser';
}
function zbvSchildText() {
  const G = ZBK.g;
  const V = ZBK.v;
  const gold = (n) => (n > 0 ? `${zhGold(n)} Gold` : n < 0 ? `${zhGold(-n)} Gold zurück` : 'umsonst');
  if (G && G.art === 'rahmen' && G.bewegt) {
    const K = zbkRahmenKeys(G.x0, G.y0, G.x1, G.y1);
    if (!K.size) return ['nichts im Rahmen', ''];
    const W = zbkAbrissWert(K);
    return [`${W.n ? `${W.n} ${W.n === 1 ? 'Stück' : 'Stücke'}` : `${W.boden} ${W.boden === 1 ? 'Kachel' : 'Kacheln'}`}${W.gold ? ` · ${zhGold(W.gold)} Gold zurück` : ''}`, 'nein'];
  }
  if (!V) return null;
  if (V.k && V.bau) {
    const wort = V.id === 'boden:-' ? 'Kacheln Gras' : V.art === 'boden' ? 'Kacheln' : V.art === 'mauer' ? (V.n === 1 ? 'Mauerstück' : 'Mauerstücke') : '';
    if (!V.n) return [V.teuer ? zbkTeuerText(V) : V.k.every((q) => q[2] === 'da') ? 'steht schon' : ZBK_GRUND[V.grund] || 'Hier geht das nicht', V.teuer ? 'teuer' : 'nein'];
    const nein = V.k.filter((q) => q[2] === 'nein').length;
    return [`${V.n} ${V.n === 1 && wort === 'Kacheln' ? 'Kachel' : wort || (V.n === 1 ? 'Stück' : 'Stücke')} · ${gold(V.preis)}${V.teuer ? ' · mehr Gold reicht nicht' : nein ? ` · ${nein} ${nein === 1 ? 'geht' : 'gehen'} nicht` : ''}`, V.teuer ? 'teuer' : 'ok'];
  }
  if (!V.ok) return [ZBK_GRUND[V.grund] || 'Hier ist kein Platz', 'nein'];
  const nass = zbvNass(V);
  if (V.T) return [G ? 'Loslassen zum Abstellen' + nass : '', 'ok'];
  if (V.teuer) return [`kostet ${zhGold(V.preis)} Gold – zu wenig Gold`, 'teuer'];
  if (V.ersetzt) return [`Tor in die Mauer setzen · ${gold(V.preis)}`, 'ok'];
  return [`${V.art === 'haus' ? 'Mainbase' : V.art === 'beet' ? 'Beet' : V.S ? V.S.name : zbkEintrag(V.id) ? zbkEintrag(V.id).name : ''} · ${gold(V.preis)}${nass}`, 'ok'];
}
function zbvSchild() {
  const G = ZBK.g;
  const M = G && G.cx != null ? { x: G.cx, y: G.cy } : ZBK.maus;
  const t = M ? zbvSchildText() : null;
  let el = ZBV.schild;
  if (!t || !t[0]) {
    if (el && !el.hidden) el.hidden = true;
    return;
  }
  if (!el) {
    el = ZBV.schild = document.createElement('div');
    el.id = 'zbkSchild';
    document.body.appendChild(el);
  }
  el.hidden = false;
  if (el.__t !== t.join('|')) {
    el.__t = t.join('|');
    el.textContent = t[0];
    el.className = 'zbk-s-' + (t[1] || 'leer');
    ZBV.sw = el.offsetWidth;
  }
  // über dem Finger (und über dem Stück, das über ihm schwebt), bei der Maus rechts daneben
  const w = ZBV.sw || 120;
  const touch = G && G.touch;
  const hoch = touch ? 74 + (G.hoch || 0) : 30;
  const x = Math.max(6, Math.min(innerWidth - w - 6, touch ? M.x - w / 2 : M.x + 16));
  let y = M.y - hoch;
  if (y < 8) y = M.y + 40;
  el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}

// === Leiste ================================================================================================================
const zbvSvg = (d, o = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${o}>${d}</svg>`;
const ZBV_SVG = {
  bauen: zbvSvg('<path d="M13.5 6.5l4 4M4 20l9.6-9.6M11 5.2l3.4-2.4 6.8 6.8-2.4 3.4z" />'),
  hand: zbvSvg('<path d="M12 3v18M3 12h18M12 3l-2.6 2.6M12 3l2.6 2.6M12 21l-2.6-2.6M12 21l2.6-2.6M3 12l2.6-2.6M3 12l2.6 2.6M21 12l-2.6-2.6M21 12l-2.6 2.6"/>'),
  weg: zbvSvg('<path d="M4 7.5C8 3 16 3 20 7.5M12 5v15.5M9.6 20.5h4.8"/>'),
  undo: zbvSvg('<path d="M8.5 5L4 9.5 8.5 14M4.4 9.5H14a5.5 5.5 0 0 1 0 11H9"/>'),
  dach: zbvSvg('<path d="M3 12l9-7.5 9 7.5M6 11v8.5h12V11"/>'),
  dachweg: zbvSvg('<path d="M6 11v8.5h12V11"/><path d="M3 12l9-7.5 9 7.5" stroke-dasharray="2 3.4"/>'),
  dreh: zbvSvg('<path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5M19.8 3.4v4h-4"/>'),
  linie: zbvSvg('<path d="M4 12h16"/><path d="M4 9v6M20 9v6"/>'),
  rahmen: zbvSvg('<rect x="4.5" y="5.5" width="15" height="13"/>'),
  flaeche: zbvSvg('<rect x="4.5" y="5.5" width="15" height="13" fill="currentColor" fill-opacity=".5"/>'),
  frei: zbvSvg('<path d="M3.5 17c3-9 6 3 9-4s5-5 8-6"/>'),
  einzeln: zbvSvg('<rect x="8" y="8" width="8" height="8" fill="currentColor" fill-opacity=".5"/>'),
  ok: zbvSvg('<path d="M5 12.5l4.6 4.6L19.5 7.2"/>'),
  auf: zbvSvg('<path d="M12 19V5M6 11l6-6 6 6"/>'),
  flick: zbvSvg('<path d="M14.6 6.2a4.2 4.2 0 0 0 5.2 5.2L12 19.2a2.6 2.6 0 0 1-3.7-3.7z"/>')
};
function zbvCss() {
  if (zbvCss.da) return;
  zbvCss.da = true;
  const st = document.createElement('style');
  st.textContent = `
body.zbk-an #hud,body.zbk-an #zhHud,body.zbk-an #zbSchilder{visibility:hidden!important;pointer-events:none!important}
body.zbk-an #hud *{pointer-events:none!important}
#zbkDock{position:fixed;left:0;right:0;bottom:0;z-index:40;pointer-events:none;color:#f4ecd0;font-size:13px;line-height:1.25;
 -webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#zbkDock[hidden],#zbkSchild[hidden]{display:none}
#zbkDock *{box-sizing:border-box}
#zbkDock button{font:inherit;color:inherit;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#zbkDock svg{width:18px;height:18px;flex:none;display:block}
#zbkDock .zbk-info{display:table;margin:0 auto 7px;max-width:min(680px,calc(100vw - 20px));padding:5px 13px 6px;border-radius:16px;background:rgba(18,22,14,.86);
 border:1px solid rgba(214,200,140,.45);text-align:center;font-size:12.5px;text-shadow:0 1px 1px rgba(0,0,0,.6)}
#zbkDock .zbk-info.warn{background:rgba(74,20,12,.92);border-color:rgba(255,150,130,.8);color:#ffdcd2}
#zbkDock .zbk-info.gut{background:rgba(24,60,20,.92);border-color:rgba(160,230,130,.75);color:#e4ffd4}
#zbkDock .zbk-kasten{pointer-events:auto;max-width:1060px;margin:0 auto;padding:7px max(9px,env(safe-area-inset-right)) calc(7px + env(safe-area-inset-bottom)) max(9px,env(safe-area-inset-left));
 display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:"wz . re" "ka ka ka" "un un un";gap:6px 9px;align-items:center;
 background:linear-gradient(180deg,rgba(44,54,32,.95),rgba(20,25,15,.97));border:1px solid rgba(214,200,140,.55);border-bottom:0;border-radius:14px 14px 0 0;
 box-shadow:0 -4px 18px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,240,190,.12);transition:opacity .15s}
#zbkDock.zieht .zbk-kasten,#zbkDock.zieht .zbk-hilfe{opacity:.35;pointer-events:none}#zbkDock.zieht .zbk-info{opacity:0}
#zbkDock .zbk-wz{grid-area:wz;display:flex;border-radius:10px;overflow:hidden;border:1px solid #7a6334;background:#17150d}
#zbkDock .zbk-wz button{display:flex;align-items:center;gap:6px;padding:7px 12px;border:0;border-right:1px solid #4a3e22;background:none;font-weight:700;color:#d8cba0}
#zbkDock .zbk-wz button:last-child{border-right:0}
#zbkDock .zbk-wz button.an{background:linear-gradient(180deg,#ffe9a8,#e0b552);color:#2a2010}
#zbkDock .zbk-wz button.an.rot{background:linear-gradient(180deg,#ff9a80,#d04a34);color:#2a0a04}
#zbkDock .zbk-re{grid-area:re;display:flex;align-items:center;gap:6px}
#zbkDock .zbk-gold{display:flex;align-items:center;gap:5px;font-weight:700;color:#ffe08a;padding:0 4px;white-space:nowrap}
#zbkDock .zbk-gold i{width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff0b0,#e0a83a 60%,#9a6a1a);box-shadow:0 0 0 1px #5a3e10}
#zbkDock .zbk-k{display:flex;align-items:center;justify-content:center;gap:5px;min-height:34px;padding:5px 10px;border-radius:9px;border:1px solid #7a6334;background:linear-gradient(180deg,#4a4028,#2c2516);font-weight:700;color:#f0e2b4}
#zbkDock .zbk-k:hover{filter:brightness(1.14)}#zbkDock .zbk-k:active{transform:translateY(1px)}
#zbkDock .zbk-k[disabled]{opacity:.42;cursor:default;filter:none}
#zbkDock .zbk-k.an{border-color:#ffd76a;box-shadow:inset 0 0 0 1px #ffd76a;color:#ffe9a8}
#zbkDock .zbk-k.gold{background:linear-gradient(180deg,#ffe9a8,#e0b552);border-color:#8a6a2a;color:#2a2010}
#zbkDock .zbk-k.rot{background:linear-gradient(180deg,#ff9478,#c8432e);border-color:#6a1c10;color:#2a0a04}
#zbkDock .zbk-kats{grid-area:ka;display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x}
#zbkDock .zbk-kats::-webkit-scrollbar,#zbkDock .zbk-li::-webkit-scrollbar{display:none}
#zbkDock .zbk-kats button{flex:none;padding:5px 12px;border-radius:14px;border:1px solid rgba(214,200,140,.35);background:rgba(0,0,0,.28);color:#e2d8b4;font-weight:600}
#zbkDock .zbk-kats button.an{background:linear-gradient(180deg,#ffe9a8,#e0b552);border-color:#8a6a2a;color:#2a2010;font-weight:700}
#zbkDock .zbk-un{grid-area:un;display:flex;gap:9px;align-items:center;min-width:0}
#zbkDock .zbk-op{flex:none;display:flex;gap:5px;align-items:center}
#zbkDock .zbk-op:empty{display:none}
#zbkDock .zbk-form{display:grid;grid-template-columns:repeat(2,auto);gap:4px}
#zbkDock .zbk-form .zbk-k{min-height:30px;padding:3px 9px;font-size:12px;justify-content:flex-start}
#zbkDock .zbk-breit{display:flex;flex-direction:column;gap:4px}
#zbkDock .zbk-breit .zbk-k{min-height:19px;padding:0 9px;font-size:11.5px;border-radius:7px}
#zbkDock .zbk-li{flex:1;min-width:0;display:flex;gap:6px;align-items:stretch;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;min-height:78px;padding:1px}
#zbkDock .zbk-t{flex:none;position:relative;width:80px;padding:3px 3px 4px;display:flex;flex-direction:column;align-items:center;border-radius:10px;border:1px solid rgba(214,200,140,.34);
 background:linear-gradient(180deg,rgba(110,124,74,.34),rgba(20,24,14,.5));text-align:center}
#zbkDock .zbk-t img,#zbkDock .zbk-t .zbk-leer{width:46px;height:42px;object-fit:contain;display:block;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45));pointer-events:none}
#zbkDock .zbk-t b{font-size:10.5px;line-height:1.1;font-weight:600;max-height:23px;overflow:hidden;margin-top:1px}
#zbkDock .zbk-t small{font-size:10px;line-height:1.15;color:#ffd76a;margin-top:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#zbkDock .zbk-t small.frei{color:#a8f08a}
#zbkDock .zbk-t em{position:absolute;right:4px;top:2px;font-style:normal;font-size:9.5px;color:#d8cfae;opacity:.85}
#zbkDock .zbk-t.an{border-color:#ffd76a;box-shadow:inset 0 0 0 1.5px #ffd76a;background:linear-gradient(180deg,rgba(210,170,80,.45),rgba(60,48,20,.6))}
#zbkDock .zbk-t.zu{opacity:.5}#zbkDock .zbk-t.zu small{color:#e8c8a0}
#zbkDock .zbk-gr{flex:none;display:flex;flex-direction:column;gap:3px;padding:0 9px 0 0;border-right:1px solid rgba(214,200,140,.2)}
#zbkDock .zbk-gr:last-child{border-right:0}
#zbkDock .zbk-gr>span{font-size:10.5px;opacity:.8;padding-left:2px}
#zbkDock .zbk-gr>div{display:flex;gap:4px;align-items:stretch}
#zbkDock .zbk-gr .zbk-t{width:62px}#zbkDock .zbk-gr .zbk-t img,#zbkDock .zbk-gr .zbk-leer{width:46px;height:38px}
#zbkDock .zf-reihe>div{display:grid;grid-template-rows:1fr 1fr;grid-auto-flow:column;gap:4px;min-height:60px}
#zbkDock .zf-f{width:29px;min-height:26px}#zbkDock .zf-f.nat{grid-row:1/3;width:38px}
#zbkDock .zbk-auf{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left}#zbkDock .zbk-auf small{font-size:11px;font-weight:600}
#zbkDock .zbk-text{align-self:center;padding:2px 4px;max-width:560px;font-size:12.5px}
#zbkDock .zbk-text b{color:#ffe6a0}
#zbkDock .zbk-pan{display:flex;align-items:center;gap:8px}
#zbkDock .zbk-pan .zbk-t{width:74px}
#zbkDock .zbk-li .zt-fks{display:flex;gap:6px;margin:0;max-width:none}
#zbkDock .zbk-li .zt-fk{width:186px;flex:none}
#zbkDock .zbk-hilfe{pointer-events:auto;position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);width:max-content;max-width:min(520px,calc(100vw - 16px));
 display:grid;grid-template-columns:auto 1fr auto;gap:1px 10px;align-items:center;padding:8px 10px 9px 12px;border-radius:12px;background:linear-gradient(180deg,rgba(62,50,24,.96),rgba(32,25,12,.96));
 border:1px solid #d8b45a;box-shadow:0 5px 16px rgba(0,0,0,.5)}
#zbkDock .zbk-hilfe i{grid-row:1/3;font-style:normal;font-weight:800;font-size:17px;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#ffe9a8,#e0b552);color:#2a2010}
#zbkDock .zbk-hilfe b{color:#ffe6a0;font-size:14px}#zbkDock .zbk-hilfe span{grid-column:2;font-size:12.5px}
#zbkDock .zbk-hilfe button{grid-row:1/3;grid-column:3;background:none;border:0;color:#d8c48a;font-size:11.5px;text-decoration:underline;padding:8px 4px}
#zbkDock .zbk-hilfe button.los{color:#2a2010;background:linear-gradient(180deg,#ffe9a8,#e0b552);border:1px solid #8a6a2a;border-radius:9px;font-size:13px;font-weight:700;text-decoration:none;padding:7px 13px}
#zbkSchild{position:fixed;left:0;top:0;z-index:41;pointer-events:none;white-space:nowrap;padding:4px 10px 5px;border-radius:9px;font-weight:700;font-size:13px;color:#fff;background:rgba(18,22,14,.9);
 border:1.5px solid rgba(255,255,255,.6);text-shadow:0 1px 1px rgba(0,0,0,.6);max-width:calc(100vw - 12px);overflow:hidden;text-overflow:ellipsis}
#zbkSchild.zbk-s-ok{border-color:#7af0a0;background:rgba(14,58,28,.93)}#zbkSchild.zbk-s-nein{border-color:#ff9484;background:rgba(92,20,12,.94)}#zbkSchild.zbk-s-teuer{border-color:#ffc070;background:rgba(92,54,8,.94)}
@media (min-width:1000px) and (min-height:640px){#zbkDock .zbk-li{flex-wrap:wrap;max-height:176px;overflow-y:auto;touch-action:auto}#zbkDock .zbk-kats{justify-content:center}}
@media (max-width:560px){#zbkDock .zbk-kasten{grid-template-areas:"wz wz re" "ka ka ka" "un un un";padding-left:7px;padding-right:7px;gap:6px}
 #zbkDock .zbk-wz button{padding:7px 9px;gap:4px;font-size:12px}#zbkDock .zbk-re .zbk-k{padding:5px 8px}#zbkDock .zbk-gold{display:none}#zbkDock .zbk-re .zbk-gross{display:flex}
 #zbkDock .zbk-un{flex-direction:column;align-items:stretch;gap:6px}#zbkDock .zbk-op{overflow-x:auto;scrollbar-width:none}#zbkDock .zbk-form{display:flex}#zbkDock .zbk-breit{flex-direction:row}#zbkDock .zbk-breit .zbk-k{min-height:30px}
 #zbkDock .zbk-hilfe{width:calc(100vw - 16px)}}
@media (max-width:360px){#zbkDock .zbk-wz button span{display:none}}
@media (max-height:480px){#zbkDock{font-size:12px}#zbkDock .zbk-kasten{max-width:none;grid-template-areas:"wz ka re" "un un un";gap:5px 8px;padding-top:5px;padding-bottom:calc(4px + env(safe-area-inset-bottom));border-radius:10px 10px 0 0}
 #zbkDock .zbk-wz button{padding:5px 9px}#zbkDock .zbk-k{min-height:29px;padding:3px 9px}#zbkDock .zbk-kats button{padding:4px 10px}#zbkDock .zbk-info{margin-bottom:4px;font-size:12px;padding:3px 11px 4px}
 #zbkDock .zbk-li{min-height:62px;gap:5px}#zbkDock .zbk-t{width:70px;padding:2px 2px 3px}#zbkDock .zbk-t img,#zbkDock .zbk-t .zbk-leer{width:40px;height:32px}#zbkDock .zbk-t b{font-size:10px;max-height:21px}
 #zbkDock .zbk-t small{font-size:9.5px}#zbkDock .zbk-form .zbk-k{min-height:26px;padding:2px 7px;font-size:11px}#zbkDock .zbk-breit .zbk-k{min-height:17px;font-size:10.5px}#zbkDock .zf-reihe>div{min-height:50px;gap:3px}#zbkDock .zf-f{min-height:23px;width:30px}
 #zbkDock .zbk-gr>span{font-size:9.5px}#zbkDock .zbk-gr .zbk-t{width:56px}#zbkDock .zbk-gr .zbk-t img,#zbkDock .zbk-gr .zbk-leer{height:28px}
 #zbkDock .zbk-hilfe{padding:5px 8px 6px 9px;max-width:min(560px,calc(100vw - 150px))}#zbkDock .zbk-hilfe b{font-size:13px}#zbkDock .zbk-hilfe span{font-size:11.5px}}
@media (max-height:480px) and (max-width:760px){#zbkDock .zbk-wz button span,#zbkDock .zbk-gold{display:none}}
`;
  document.head.appendChild(st);
}
const zbvK = (b, t, cls = '', o = '') => `<button type="button" class="zbk-k ${cls}" data-b="${b}"${o}>${t}</button>`;
const zbvPreis = (n) => (n > 0 ? `${zhGold(n)} Gold` : 'umsonst');
// lange Namen dürfen in der schmalen Kachel getrennt werden
const zbvTrenn = (t) => zhEsc(t).replace(/(Kopfstein|Kräuter|Vogel|Bienen|Wasser|Garten|Spring|Zier|Pracht|Topf|Wand|Rüstungs|Alchemie|Schatz|Zitronen|Feder|Stein|Holz|Blumen|Kirsch|Pfeil|Frost|Feuer)(?=[a-zäöüß]{4})/g, '$1&shy;');
function zbvKachel(b, name, bild, unten, cls = '', ecke = '') {
  return `<button type="button" class="zbk-t ${cls}" data-b="${b}">${bild && bild[0] !== '?' ? `<img alt="" src="${bild}">` : `<span class="zbk-leer"${bild ? ` data-ic="${zhEsc(bild.slice(1))}"` : ''}></span>`}${ecke ? `<em>${ecke}</em>` : ''}<b>${zbvTrenn(name)}</b>${unten}</button>`;
}
// Knopf „Verbessern“ für ein Stück mit Stufen (Mainbase, Goldmine, Turm, Mauern): Preis und Bauzeit; wird schon gebaut, die Restzeit
function zbvAuf(T, id) {
  const p = game.player;
  const Z = zbkZ();
  const I = zaInfo(p, Z, T);
  if (!I) return '';
  const was = id === 'ms' ? 'Alle Mauern' : `Stufe ${I.n ? I.n.st : I.st}`;
  if (I.job) return `<div class="zbk-text"><b>${I.job.z > 1 ? `Stufe ${I.job.z} wird gebaut` : 'wird gerade gebaut'}</b><br>noch <span data-uhr="${I.job.e}">${zaUhr(I.job.e - Date.now())}</span></div>`;
  if (!I.n) return '<div class="zbk-text"><b>Höchste Stufe</b><br>mehr geht nicht</div>';
  const N = I.n;
  const zu = N.zu || (zaFrei(Z) < 1 ? 'alle Bauarbeiter beschäftigt' : '');
  return zaLookHtml(I) + `<div class="zbk-pan">${zbvK('auf:' + id, `${ZBV_SVG.auf}<span class="zbk-auf"><b>${was}${id === 'ms' || (id === 't' && N.name) ? `: ${zhEsc(N.name)}` : ''}</b><small>${zu || `${zhGold(N.gold)} Gold · ${zaDauer(N.s)}`}</small></span>`, 'gold', zu || p.gold < N.gold ? ' disabled' : '')}</div>`;
}
// Mainbase: Stufe und Verbessern, dazu Farben, Dach, Baustoff und Tür (gilt für die gebaute, sonst für die Vorlage)
function zbvHausHtml() {
  const Z = zbkZ();
  const mb = Z.hs ? zaMb(Z) : 1;
  const hs = Z.hs || [0, 0].concat(zbkPlan());
  const mit = (i, v) => { const q = hs.slice(); q[i] = v; return q; };
  const reihe = (i, L) => L.map(([n, name]) => zbvKachel(`ha:${i},${n}`, name, zbvIcon('haus', mit(i, n)), '', hs[i] === n ? 'an' : '')).join('');
  const gr = (t, html, cls = '') => `<div class="zbk-gr ${cls}"><span>${t}</span><div>${html}</div></div>`;
  return (Z.hs ? gr(`Mainbase · Stufe ${mb} von ${ZA.base.length}`, zbvAuf({ art: 'haus' }, 'mb'))
    : zbvKachel('st:haus', 'Mainbase', zbvIcon('haus', hs), '<small class="frei">umsonst</small>', ZBK.stk === 'haus' ? 'an' : '')) +
    gr('Wandfarbe', zfFarbKnoepfe(hs, mb, 8, 'data-b'), 'zf-reihe') + gr('Dachfarbe', zfFarbKnoepfe(hs, mb, 6, 'data-b'), 'zf-reihe') +
    gr('Dach', reihe(5, ZG.haus.dach.map((e, n) => [n, e[1]]))) + (mb > 1 ? gr('Baustoff', reihe(4, zfWahl(mb))) : '') +
    gr('Haustür', [['Links', 0], ['Mitte', 1], ['Rechts', 2]].map(([t, n]) => zbvK(`ha:7,${n}`, t, hs[7] === n ? 'an' : '')).join(''));
}
function zbvReihe() {
  const p = game.player;
  const Z = zbkZ();
  if (ZBK.wz === 'weg') {
    const W = zbkAbrissWert(ZBK.weg);
    const n = W.n + W.boden;
    if (!n) return '<div class="zbk-text">Tippe an, was weg soll – oder zieh einen <b>Rahmen</b> darum. Alles, was rot leuchtet, wird erst nach „Abreißen“ entfernt. Die Hälfte des Goldes kommt zurück, bei Türmen, Goldmine und Bauernhof ein Viertel.</div>';
    const T = ZBK.weg.size === 1 ? zbkTeil(Z, [...ZBK.weg][0]) : null;
    const was = T ? T.name : [W.n ? `${W.n} ${W.n === 1 ? 'Stück' : 'Stücke'}` : '', W.boden ? `${W.boden} ${W.boden === 1 ? 'Kachel' : 'Kacheln'} Boden` : ''].filter(Boolean).join(' und ');
    return `<div class="zbk-pan">${zbvK('abriss', `${ZBV_SVG.weg}Abreißen`, 'rot')}${zbvK('wegleer', 'Doch nicht')}</div><div class="zbk-text"><b>${zhEsc(was)}</b>${ZBK.weg.has('haus') ? ` – mit allen Möbeln${zaMb(Z) > 1 ? '; eine neue fängt wieder bei Stufe 1 an' : ''}` : ''}<br>${W.gold ? `${zhGold(W.gold)} Gold kommen zurück` : 'kostet nichts, bringt nichts zurück'}</div>`;
  }
  if (ZBK.wz === 'hand') {
    const T = zbkTeil(Z, ZBK.sel);
    if (!T) return '<div class="zbk-text">Tippe ein Stück an: Es leuchtet <b>gold</b>. Dann zieh es an seinen neuen Platz – <b>grün</b> heißt frei, <b>rot</b> heißt belegt. Möbel siehst du mit offenem Dach.</div>';
    if (T.art === 'haus') return zbvHausHtml() + `<div class="zbk-pan">${zbvK('wegwahl', `${ZBV_SVG.weg}Abreißen …`, 'rot')}</div>`;
    const W = zbkAbrissWert(new Set([T.key]));
    const fest = T.S && T.S.fest;
    let mehr = '';
    if (T.art === 'turm') {
      const c = T.e[2];
      const TW = zuTWerte(c);
      mehr = `<div class="zbk-text"><b>${zhEsc(T.name)}</b><br>${zuIstWasser(c) ? `gießt ${ztKomma(TW.giess)} Kacheln weit` : `${ztKomma(TW.reich)} Kacheln weit`}</div>` +
        zbvAuf(T, 't') + ztFkHtml(p, T.e).replace(/data-zu="fk(\d)"/g, 'data-b="fk:$1"');
    } else if (T.id === 'goldmine') {
      const M = zaMine(Z);
      mehr = `<div class="zbk-text"><b>Goldmine · Stufe ${M ? M.st : 1}</b><br>${M ? `${zhGold(M.std)} Gold in der Stunde` : ''}</div>` + zbvAuf(T, 'gm');
    } else if (T.id === 'hof') {
      const H = zaHof(Z);
      mehr = `<div class="zbk-text"><b>Bauernhof · Stufe ${H ? H.st : 1}</b><br>${H ? `${zaHofText(H.std)} in der Stunde` : ''}</div>` + zbvAuf(T, 'hf');
    } else if (T.id === 'wasserblock') {
      const n = zaBlockBeete(Z, T.x, T.y).length;
      mehr = `<div class="zbk-text"><b>Wasserblock</b><br>bewässert ${n} von ${ZA.wasser.beete} Beeten</div>`;
    } else if (T.art === 'mauer' || T.art === 'mtor') {
      mehr = `<div class="zbk-text"><b>${zhEsc(T.name)}</b><br>zieh es an seinen neuen Platz</div>` + zbvAuf(T, 'ms');
    } else if (T.art === 'beet') mehr = `<div class="zbk-text"><b>${zhEsc(T.name)}</b><br>zieh es an einen freien Platz</div>`;
    else mehr = `<div class="zbk-text"><b>${zhEsc(T.name)}</b><br>${fest ? 'bleibt immer stehen, lässt sich aber versetzen' : 'zieh es an seinen neuen Platz'}</div>`;
    return `<div class="zbk-pan">${zqDrehbar(T) ? zbvK('dreh', `${ZBV_SVG.dreh}${T.art === 'haus' ? 'Tür versetzen' : 'Drehen'}`) : ''}${fest ? '' : zbvK('weg1', `${ZBV_SVG.weg}Abreißen${W.gold ? ` · ${zhGold(W.gold)} zurück` : ''}`, 'rot')}</div>${mehr}`;
  }
  if (ZBK.kat === 'haus') return zbvHausHtml();
  if (ZBK.kat === 'land') {
    const preis = zgLandPreis(Z.land);
    const pf = [90, 180, 270, 0];
    const i = ZBK.land;
    const L = ZG.seiten.map(([name, n]) => {
      const geht = zgLandGeht(Z.land, n);
      return `<button type="button" class="zbk-t${ZBK.land === n ? ' an' : ''}${geht ? '' : ' zu'}" data-b="land:${n}"><span class="zbk-leer" style="transform:rotate(${pf[n]}deg);display:flex;align-items:center;justify-content:center">${ZBV_SVG.auf.replace('class=', 'style="width:26px;height:26px" class=')}</span><b>${name}</b><small>${geht ? `${zhGold(preis)} Gold` : 'Ende'}</small></button>`;
    });
    // Pfeile: Westen links, Norden oben, Osten rechts, Süden unten
    const dreh = { 0: -90, 1: 0, 2: 90, 3: 180 };
    const html = L.map((h, n) => h.replace(/rotate\([^)]*\)/, `rotate(${dreh[n]}deg)`)).join('');
    const [w, h] = [Z.land[0] + Z.land[2], Z.land[1] + Z.land[3]];
    return html + (i >= 0 ? `<div class="zbk-pan">${zbvK('landkauf', `Kaufen · ${zhGold(preis)} Gold`, 'gold', p.gold >= preis ? '' : ' disabled')}</div>` : '') +
      `<div class="zbk-text">Dein Land: <b>${w} × ${h} Felder</b><br>${i >= 0 ? `Im ${ZG.seiten[i][0]} kommen ${ZH.landSchritt} Felder dazu, der Wald wird dort gerodet.` : 'Wähle eine Seite – unten in der Leiste oder direkt auf dem Land.'}</div>`;
  }
  if (ZBK.kat === 'moebel' && !Z.hs) return '<div class="zbk-text">Möbel stehen im Haus. <b>Setz zuerst deine Mainbase</b>, dann geht hier das Dach auf.</div>';
  // Karten wie im Bauladen am Handy (zuhause-laden.js)
  return zlKarten(ZBK.kat);
}
function zbvOptionen() {
  if (ZBK.wz === 'weg') return zbvK('wegart:stk', 'Stücke', ZBK.wegArt === 'stk' ? 'an' : '') + zbvK('wegart:boden', 'Boden', ZBK.wegArt === 'boden' ? 'an' : '');
  if (ZBK.wz !== 'bauen' || !ZBK.stk) return '';
  const art = zbkZugArt(ZBK.stk);
  if (!art) {
    return zqSeiten(ZBK.stk) > 1 ? zbvK('dreh', `${ZBV_SVG.dreh}Drehen`) : '';
  }
  const F = art === 'baum' ? [['einzeln', 'Einzeln'], ['linie', 'Reihe'], ['flaeche', 'Fläche']] : [['linie', 'Linie'], ['rahmen', 'Rahmen'], ...(art === 'boden' ? [['flaeche', 'Fläche']] : []), ['frei', 'Frei']];
  return `<div class="zbk-form">${F.map(([id, t]) => zbvK('form:' + id, ZBV_SVG[id] + t, zbkForm() === id ? 'an' : '')).join('')}</div>` +
    (art === 'boden' && (ZBK.form === 'linie' || ZBK.form === 'frei') ? `<div class="zbk-breit">${[1, 2, 3].map((n) => zbvK('breit:' + n, n + ' breit', ZBK.breit === n ? 'an' : '')).join('')}</div>` : '');
}
function zbvInfo() {
  const M = ZBK.meld;
  if (M && performance.now() < M.bis) return [M.t, M.art === 'gut' ? 'gut' : 'warn'];
  const touch = input.touchUi;
  const t = zbkTipp();
  const finger = touch ? ' · zwei Finger schieben das Bild' : ' · WASD schiebt das Bild';
  const satz = touch ? ' Zwei Finger schieben das Bild.' : ' WASD schiebt das Bild.';
  if (ZBK.wz === 'hand') return [ZBK.sel ? 'Ziehen verschiebt das gewählte Stück.' : `${t} ein Stück an.${satz}`, ''];
  if (ZBK.wz === 'weg') return [ZBK.weg.size ? 'Rot kommt weg. Noch etwas dazu? Sonst „Abreißen“.' : `${t} etwas an oder zieh einen Rahmen.${satz}`, ''];
  if (ZBK.kat === 'land') return ['Mehr Land: Wähle eine Seite.', ''];
  if (ZBK.kat === 'haus' && zbkZ().hs && !ZBK.stk) return ['Deine Mainbase: verbessern, streichen, Dach und Tür ändern. Ziehen versetzt sie.', ''];
  if (!ZBK.stk) return ['Wähle unten, was du bauen willst.' + (touch ? ' Ein Finger schiebt das Bild.' : ''), ''];
  const art = zbkZugArt(ZBK.stk);
  const E = ZBK.stk === 'haus' ? { name: 'Mainbase' } : zbkEintrag(ZBK.stk);
  if (!E) return ['', ''];
  if (art) {
    const f = zbkForm();
    const w = f === 'linie' ? 'ziehen baut eine gerade Linie' : f === 'rahmen' ? 'ziehen baut einen Rahmen' : f === 'flaeche' ? 'ziehen füllt eine Fläche' : f === 'einzeln' ? `${t.toLowerCase()} auf eine freie Stelle` : 'frei malen';
    return [`${E.name}: ${w}${finger}`, ''];
  }
  if (ZBK.stk === 'mtor') return [`Tor (drei Felder): ${t.toLowerCase()} auf eine Mauer oder eine freie Stelle${finger}`, ''];
  return [`${E.name}: ${t.toLowerCase()} auf eine freie Stelle${finger}`, ''];
}
function zbvDock() {
  zbvCss();
  let el = ZBV.dock;
  if (!el) {
    el = ZBV.dock = document.createElement('div');
    el.id = 'zbkDock';
    el.innerHTML = '<div data-r="hilfe"></div><div data-r="info" class="zbk-info"></div><div class="zbk-kasten"><div data-r="wz" class="zbk-wz"></div><div data-r="ka" class="zbk-kats"></div>' +
      '<div data-r="re" class="zbk-re"></div><div class="zbk-un"><div data-r="op" class="zbk-op"></div><div data-r="li" class="zbk-li"></div></div></div>';
    document.body.appendChild(el);
    for (const q of el.querySelectorAll('[data-r]')) ZBV.teile[q.dataset.r] = q;
    el.addEventListener('click', zbvKlick);
    // Mausrad rollt die Reihen zur Seite
    for (const r of ['ka', 'li']) ZBV.teile[r].addEventListener('wheel', (e) => {
      const q = e.currentTarget;
      if (q.scrollWidth > q.clientWidth + 4 && !e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        q.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });
    for (const t of ['pointerdown', 'touchstart', 'mousedown']) el.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  }
  if (el.hidden) {
    el.hidden = false;
    ZBV.h = {};
  }
  const G = ZBK.g;
  el.classList.toggle('zieht', !!(G && G.bewegt && G.art !== 'schwenk' && G.art !== 'zwei' && G.art !== 'rest'));
  const setz = (r, html, merk) => {
    if (ZBV.h[r] === html) return;
    ZBV.h[r] = html;
    const q = ZBV.teile[r];
    const x = merk && merk === q.__m ? q.scrollLeft : 0;
    q.innerHTML = html;
    q.__m = merk;
    q.scrollLeft = x;
  };
  const [info, art] = zbvInfo();
  if (ZBV.h.info !== info + art) {
    ZBV.h.info = info + art;
    ZBV.teile.info.textContent = info;
    ZBV.teile.info.className = 'zbk-info' + (art ? ' ' + art : '');
    ZBV.teile.info.style.visibility = info ? '' : 'hidden';
  }
  // der Rest nur, wenn sich etwas geändert hat
  const p = game.player;
  for (const q of el.querySelectorAll('[data-uhr]')) {
    const u = zaUhr(+q.dataset.uhr - Date.now());
    if (q.textContent !== u) q.textContent = u;
  }
  const sig = [ZBK.nr, p.gold, ZBK.undo.length, ZBK.hilfe, input.touchUi, zaJobs(zbkZ()).length].join('|');
  if (sig === ZBV.sig && ZBV.h.wz) return;
  ZBV.sig = sig;
  const Z = zbkZ();
  setz('wz', [['bauen', 'Bauen'], ['hand', 'Versetzen'], ['weg', 'Abreißen']].map(([id, t]) => `<button type="button" class="${ZBK.wz === id ? `an${id === 'weg' ? ' rot' : ''}` : ''}" data-b="wz:${id}" aria-label="${t}">${ZBV_SVG[id]}<span>${t}</span></button>`).join(''));
  setz('re', `<div class="zbk-gold"><i></i>${zhGold(p.gold)}</div>${Z.hs ? zbvK('dach', ZBK.innen ? ZBV_SVG.dachweg : ZBV_SVG.dach, ZBK.innen ? 'an' : '', ` aria-label="Dach" title="${ZBK.innen ? 'Dach zeigen' : 'Dach abnehmen'}"`) : ''}` +
    `${zbvK('undo', ZBV_SVG.undo, '', `${ZBK.undo.length ? '' : ' disabled'} aria-label="Rückgängig" title="Rückgängig"`)}${zbvK('fertig', 'Fertig', 'gold')}`);
  setz('op', zbvOptionen(), 'op');
  if (ZBV.gruppe !== ZBK.wz + ZBK.kat) {
    ZBV.gruppe = ZBK.wz + ZBK.kat;
    ZBV.warte = [];
  }
  setz('li', zbvReihe(), ZBK.wz + ZBK.kat);
  setz('ka', ZG.kats.map((k) => zlReiter(k, ZBK.wz === 'bauen' && ZBK.kat === k.id, 'data-b')).join(''), 'ka');
  // gewähltes Stück in Sicht rollen
  if (ZBV.anSicht !== ZBK.wz + ZBK.kat) {
    ZBV.anSicht = ZBK.wz + ZBK.kat;
    const a = ZBV.teile.ka.querySelector('.an');
    if (a) ZBV.teile.ka.scrollLeft = Math.max(0, a.offsetLeft - ZBV.teile.ka.offsetLeft - 60);
  }
  const H = ZBK.hilfe && ZBK_HILFE[ZBK.hilfe - 1];
  if (H && ZBK.gruss != null) {
    setz('hilfe', `<div class="zbk-hilfe"><i>!</i><b>Neues, größeres Land für dich</b><span>Ab jetzt baust du alles selbst.${ZBK.gruss ? ` Für dein altes Zuhause hast du ${zhGold(ZBK.gruss)} Gold zurück.` : ''}</span>${zbvK('gruss', 'Los geht’s', 'los').replace('zbk-k ', '')}</div>`);
  } else setz('hilfe', H ? `<div class="zbk-hilfe"><i>${ZBK.hilfe}</i><b>${H.t}</b><span>${H.x()}</span>${ZBK.hilfe < ZBK_HILFE.length ? zbvK('hilfeaus', 'Überspringen').replace('zbk-k ', '') : zbvK('hilfeaus', 'Verstanden').replace('zbk-k ', '')}</div>` : '');
}
function zbvKlick(e) {
  const b = e.target.closest('[data-b]');
  if (!b || !ZBK.an) return;
  e.stopPropagation();
  if (b.disabled) return;
  const [a, w] = b.dataset.b.split(/:(.*)/s);
  const Z = zbkZ();
  if (a === 'wz') zbkWerkzeug(w);
  else if (a === 'kat') zbkGruppe(w);
  else if (a === 'st') {
    if (w === 'haus') { ZBK.stk = 'haus'; zbkNeu(); } else zbkStueckWahl(w);
  } else if (a === 'form') {
    if (zbkZugArt(ZBK.stk) === 'baum') ZBK.baumForm = w;
    else ZBK.form = w;
    zbkNeu();
  } else if (a === 'breit') { ZBK.breit = +w; zbkNeu(); } else if (a === 'dreh') zbkDrehe();
  else if (a === 'undo') zbkRueckgaengig();
  else if (a === 'fertig') zhBauEnde();
  else if (a === 'dach') {
    zbkDach(!ZBK.innen);
    if (!ZBK.innen && zbkTeil(Z, ZBK.sel) && zbkTeil(Z, ZBK.sel).art === 'moebel') zbkWaehle('');
    zbkNeu();
  } else if (a === 'ha') zbkHausAendern(...w.split(',').map(Number));
  else if (a === 'land') zbkLandWahl(+w);
  else if (a === 'landkauf') zbkLandKaufen();
  else if (a === 'wegart') { ZBK.wegArt = w; zbkNeu(); } else if (a === 'wegleer') { ZBK.weg.clear(); zbkNeu(); } else if (a === 'abriss') zbkAbreissen(ZBK.weg);
  else if (a === 'weg1') zbkAbreissen([ZBK.sel]);
  else if (a === 'fk') {
    const e = zbkTeil(Z, ZBK.sel);
    if (e && e.e) zbkMach('Fähigkeit', () => {
      const vor = e.e[2];
      ztFkAusbauen(+w);
      return zbkZ().turm.some((q) => q[0] === e.x && q[1] === e.y && q[2] !== vor);
    }, true);
  } else if (a === 'auf') {
    // Verbessern: Mainbase, Goldmine, alle Mauern oder der gewählte Turm
    const T = w === 'mb' ? { art: 'haus' } : w === 'ms' ? { art: 'mauer' } : w === 'gm' ? { id: 'goldmine' } : w === 'hf' ? { id: 'hof' } : zbkTeil(Z, ZBK.sel);
    zbkMach('Verbessert', () => zaVerbessern(T), true);
  } else if (a === 'wegwahl') {
    // die Mainbase reißt man nicht mit einem Tipp ab: erst rot zeigen, was alles wegkommt
    const k = ZBK.sel;
    zbkWerkzeug('weg');
    ZBK.weg.add(k);
    zbkNeu();
  }
  else if (a === 'rep') { zuReparieren(); zbkNeu(); } else if (a === 'hilfeaus') zbkHilfe(99);
  else if (a === 'gruss') { ZBK.gruss = null; zbkNeu(); }
}
