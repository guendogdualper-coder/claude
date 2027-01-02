// Läuft in der Spielseite (3D-Ansicht), geladen von backen.js: stellt ein Monster in seine Haltungen und macht daraus
// kleine Bilder im Raster der 2D-Ansicht (ein Bildpunkt = PIX.units Welt-Einheiten, pixel2d.js).
//
// Zwei Blickrichtungen: schräg von vorn (v) und schräg von hinten (h), beide nach rechts; nach links spiegelt das Spiel.
// Gruppen je Richtung: s Stand (4, vor und zurück abgespielt), g Gang (8, genau ein Doppelschritt), a Angriff (6:
// ausholen, gespannt, Treffer, drei Bilder Ausklang), z Zauber (4, nur Bosse), t Sturz (4, das letzte liegt).
window.M2D = (() => {
  const U = typeof PIX !== 'undefined' ? PIX.units : 1.35;
  const WE = 28.7;                 // Welt-Einheiten je 3D-Einheit in 2D (die Spielfigur ist 47 hoch, in 3D 1,64)
  const NEIG = 0.42;               // Kamera so weit von oben
  let PU = WE / U;                 // Bildpunkte je 3D-Einheit
  const FF = 1 / 60;
  let sz = null, cam = null, rt = null;
  const saat = (n) => { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const szene = () => {
    if (sz) return;
    sz = new THREE.Scene();
    // Licht von links oben wie bei allen 2D-Bildern (shadeSprite)
    const hemi = new THREE.HemisphereLight(0xe8f2ff, 0x6a5a48, 0.6);
    const sun = new THREE.DirectionalLight(0xfff0d4, 0.86);
    sun.position.set(-3.6, 6.5, 5.2);
    sz.add(hemi, sun, sun.target);
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  };
  // keine Einlagen (Strecken, Putzen …), kein Blinzeln, keine Effekte
  const still = () => {
    for (const f of ['bsBlink3', 'bsAddFx3', 'shakeScreen', 'particles', 'addEffect', 'bsRoarFx3']) if (typeof window[f] === 'function') window[f] = () => {};
    LOAD.lodK = 0;
    LOAD.force = 0;
  };
  const ruhig = (a) => {
    const S = a.bs;
    if (S) {
      S.geste = null;
      S.gestAb = 1e9;
      if (S.tie) { S.tie.ein = null; S.tie.einAb = 1e9; S.tie.blitz = 0; }
    }
    if (a.gd3) { a.gd3.ein = null; a.gd3.einAb = 1e9; }
  };
  const figur = (typ) => {
    const v = monArten3(typ) > 1 ? 0 : -1;
    const model = model3(monKey3(typ, v), (b) => monsterBuild(b, typ, v));
    if (!model) return null;
    const F = { typ, v, model, a: null, m: null, h: 0, weg: null };
    neu(F, 0);
    return F;
  };
  // frische Figur in Blickrichtung h
  const neu = (F, h) => {
    if (F.a && F.a.group.parent) F.a.group.parent.remove(F.a.group);
    saat(11);
    const m = createMonster(F.typ, 4000, 4000, {});
    Object.assign(m, { lab: 1, state: 'chase', hp: m.maxHp, target: null, bsRoar: -99, aelRoar: -99, id: 1, windup: 0, attackAnim: 0 });
    const a = makeActor(F.model);
    Object.assign(a, { heading: h, want: h, lastX: null, refX: null, lastY: null, lift: 0 });
    if (a.blob) a.blob.visible = false;
    for (const k of ['shadow', 'aura', 'wglow']) if (a.meshes[k]) a.meshes[k].visible = false;
    F.a = a;
    const HU = a.meshes.lit && a.meshes.lit.material.userData.haut;
    if (HU && F.grob && !HU.__grob) { HU.__grob = 1; HU.uHautM.value.x *= F.grob; }
    F.m = m;
    F.h = h;
    F.weg = null;
  };
  const schritt = (F, dt) => {
    const { m, a } = F;
    game.time += dt;
    if (F.weg) { m.x += F.weg.x * dt; m.y += F.weg.y * dt; m.moving = true; } else m.moving = false;
    if (m.windup > 0) { m.windup -= dt; if (m.windup <= 0) { m.windup = 0; m.attackAnim = 0.25; } } else if (m.attackAnim > 0) m.attackAnim = Math.max(0, m.attackAnim - dt);
    a.want = a.heading = F.h;
    ruhig(a);
    if (a.model.aelvyr) aelAnim3(a, m, dt);
    else if (a.model.boss3) bossAnim3(a, m, dt);
    else animateCreature(a, m, dt, m.moving, m.attackAnim > 0 ? m.attackAnim / 0.25 : 0, 0, m.windup > 0 ? 1 - m.windup / (m.windupMax || 0.4) : 0);
    ruhig(a);
  };
  const lauf = (F, t) => { const n = Math.max(1, Math.round(t / FF)); for (let i = 0; i < n; i++) schritt(F, t / n); };
  const leiche = (F, e, dt) => {
    const a = F.a;
    game.time += dt;
    a.corpse = true;
    if (a.model.aelvyr) aelCorpse3(a, e);
    else if (a.model.boss3) bossCorpse3(a, e);
    else if (a.model.def3) gmoCorpse3(a, e);
  };

  // --- Bild ----------------------------------------------------------------------------------------------------------
  const rahmen = (F, b, SS, px, pz) => {
    const W = b.w * SS, H = b.h * SS;
    if (!rt || rt.width !== W || rt.height !== H) { if (rt) rt.dispose(); rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
    const mx = (b.x + b.w / 2) / PU, my = -(b.y + b.h / 2) / PU, D = 120;
    cam.left = -b.w / 2 / PU; cam.right = b.w / 2 / PU; cam.top = b.h / 2 / PU; cam.bottom = -b.h / 2 / PU;
    cam.updateProjectionMatrix();
    const s = Math.sin(NEIG), c = Math.cos(NEIG), tx = px + mx, ty = my * c, tz = pz - my * s;
    cam.position.set(tx, ty + s * D, tz + c * D);
    cam.up.set(0, 1, 0);
    cam.lookAt(tx, ty, tz);
    cam.updateMatrixWorld(true);
  };
  const malen = (F, b, SS, nurGlut) => {
    const gl = V3.gl, a = F.a, W = b.w * SS, H = b.h * SS;
    const alt = { rt: gl.getRenderTarget(), c: gl.getClearColor(new THREE.Color()), a: gl.getClearAlpha(), s: gl.shadowMap.enabled, f: V3.fadeScreen[2] };
    gl.shadowMap.enabled = false;
    V3.fadeScreen[2] = 0;
    const weg = [];
    if (nurGlut) for (const k of ['lit', 'face', 'outline']) { const q = a.meshes[k]; if (q && q.visible) { weg.push([q, q.material.colorWrite]); q.material.colorWrite = false; } }
    const buf = new Uint8Array(W * H * 4);
    sz.add(a.group);
    try {
      gl.setRenderTarget(rt);
      gl.setClearColor(0x000000, 0);
      gl.clear();
      gl.render(sz, cam);
      gl.readRenderTargetPixels(rt, 0, 0, W, H, buf);
    } finally {
      for (const [q, cw] of weg) q.material.colorWrite = cw;
      gl.setRenderTarget(alt.rt);
      gl.setClearColor(alt.c, alt.a);
      gl.shadowMap.enabled = alt.s;
      V3.fadeScreen[2] = alt.f;
      sz.remove(a.group);
    }
    return buf;
  };
  // ein Bild: erst grob den Ausschnitt suchen, dann fein malen und auf das Raster verkleinern
  const bild = (F, px, pz) => {
    szene();
    const a = F.a;
    let R = Math.ceil(Math.max(a.model.height * a.model.scale, 1) * PU * 1.7) + 8;
    let g, x0, y0, x1, y1;
    // Fenster suchen: berührt die Figur den Rand (Flügel im Sprung, lange Schlangen), noch einmal mit einem größeren
    for (let k = 0; k < 4; k++, R = Math.ceil(R * 1.35)) {
      g = { x: -R, y: -R, w: 2 * R, h: Math.ceil(1.7 * R) };
      rahmen(F, g, 1, px, pz);
      const roh = malen(F, g, 1);
      x0 = y0 = 1e9; x1 = y1 = -1;
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (roh[((g.h - 1 - y) * g.w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0 || (x0 > 0 && y0 > 0 && x1 < g.w - 1 && y1 < g.h - 1)) break;
    }
    if (x1 < 0) return { x: 0, y: 0, w: 1, h: 1, d: btoa('\0\0\0\0') };
    const b = { x: g.x + x0 - 2, y: g.y + y0 - 2, w: x1 - x0 + 5, h: y1 - y0 + 5 };
    const SS = b.w * b.h > 26000 ? 4 : 6;
    rahmen(F, b, SS, px, pz);
    const buf = malen(F, b, SS), W = b.w * SS;
    const glut = a.meshes.glow && a.meshes.glow.visible ? malen(F, b, SS, true) : null;
    // Glühende Risse in Fels und Haut (Lavagolems, Glutdämonen) sind im kleinen Bild dünner als ein Punkt und gingen beim
    // Verkleinern verloren: einmal kräftig und einmal ganz ohne Glut malen, der Unterschied zeigt, wo sie liegen
    const HU = F.a.meshes.lit && F.a.meshes.lit.material.userData.haut, netz = HU && F.netz ? [0, 0] : null;
    if (netz) {
      const k = HU.uGlutK.value;
      HU.uGlutK.value = k * 2.2;
      netz[0] = malen(F, b, SS);
      HU.uGlutK.value = 0;
      netz[1] = malen(F, b, SS);
      HU.uGlutK.value = k;
    }
    const n = SS * SS, out = new Uint8Array(b.w * b.h * 4);
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      let r = 0, gr = 0, bl = 0, al = 0, lr = 0, lg = 0, lb = 0, la = 0, nr = 0, ng = 0, nb = 0, na = 0;
      for (let j = 0; j < SS; j++) {
        let k = (((b.h - 1 - y) * SS + j) * W + x * SS) * 4;
        for (let i = 0; i < SS; i++, k += 4) {
          const A = buf[k + 3] / 255;
          if (A > 0) { r += buf[k] * A; gr += buf[k + 1] * A; bl += buf[k + 2] * A; al += A; }
          if (netz && A > 0) {
            const p = netz[0], q = netz[1], d = Math.max(p[k] - q[k], p[k + 1] - q[k + 1], p[k + 2] - q[k + 2], 0) / 255;
            if (d > 0.08) { nr += p[k] * d; ng += p[k + 1] * d; nb += p[k + 2] * d; na += d; }
          }
          if (glut && glut[k + 3] > 0) { const G = glut[k + 3] / 255; lr += glut[k] * G; lg += glut[k + 1] * G; lb += glut[k + 2] * G; la += G; }
        }
      }
      if (al <= 0 && la <= 0) continue;
      let R0 = al > 0 ? r / al : 0, G0 = al > 0 ? gr / al : 0, B0 = al > 0 ? bl / al : 0, A0 = al / n;
      if (na / n > 0.09) {
        const f = Math.min(0.9, (na / n - 0.05) * F.netz);
        R0 += (nr / na - R0) * f; G0 += (ng / na - G0) * f; B0 += (nb / na - B0) * f;
      }
      // kleine Leuchtpunkte (Augen, Kristalle) nicht wegmitteln
      if (la / n > 0.1) {
        const f = Math.min(1, (la / n) * 2.4);
        R0 += (lr / la - R0) * f; G0 += (lg / la - G0) * f; B0 += (lb / la - B0) * f;
        A0 = Math.max(A0, f);
      }
      const q = (y * b.w + x) * 4;
      out[q] = Math.min(255, Math.round(R0)); out[q + 1] = Math.min(255, Math.round(G0)); out[q + 2] = Math.min(255, Math.round(B0)); out[q + 3] = Math.min(255, Math.round(A0 * 255));
    }
    let s = '';
    for (let i = 0; i < out.length; i += 32768) s += String.fromCharCode.apply(null, out.subarray(i, i + 32768));
    return { x: b.x, y: b.y, w: b.w, h: b.h, d: btoa(s) };
  };
  const knips = (F) => bild(F, F.m.x * U3, feetY(F.m) * U3);

  // --- Gang: Dauer eines Doppelschritts aus der Bewegung der Knochen ------------------------------------------------
  const _i = new THREE.Matrix4(), _v = new THREE.Vector3();
  const merkmal = (F) => {
    const a = F.a, B = a.bones;
    a.group.updateMatrixWorld(true);
    _i.copy(a.group.matrixWorld).invert();
    const o = new Float32Array(B.length * 3);
    for (let i = 0; i < B.length; i++) { _v.setFromMatrixPosition(B[i].matrixWorld).applyMatrix4(_i); o[i * 3] = _v.x; o[i * 3 + 1] = _v.y; o[i * 3 + 2] = _v.z; }
    return o;
  };
  const zyklus = (F) => {
    const N = 480, M = [];
    for (let i = 0; i < N; i++) { schritt(F, FF); M.push(merkmal(F)); }
    const n = M[0].length, mit = new Float64Array(n);
    for (const q of M) for (let i = 0; i < n; i++) mit[i] += q[i] / N;
    let vr = 0;
    for (const q of M) for (let i = 0; i < n; i++) vr += (q[i] - mit[i]) ** 2 / N;
    const r = [];
    for (let t = 10; t < 300; t++) {
      let d = 0, k = 0;
      for (let i = 0; i + t < N; i += 4) { const p = M[i], q = M[i + t]; for (let j = 0; j < n; j++) d += (p[j] - q[j]) ** 2; k++; }
      r[t] = d / k / (2 * vr || 1);
    }
    // die erste Verschiebung, bei der die Haltung wieder fast dieselbe ist (Schlängeln trifft sich nie ganz genau)
    const tal = [];
    for (let t = 12; t < 298; t++) if (r[t] <= r[t - 1] && r[t] <= r[t + 1]) tal.push(t);
    const min = Math.min(1, ...tal.map((t) => r[t])), best = tal.find((t) => r[t] <= Math.max(0.07, min * 1.5 + 0.03)) || 60;
    return { T: best * FF, r: +r[best].toFixed(3) };
  };

  // --- alle Bilder einer Art ------------------------------------------------------------------------------------------
  // Aufrechte Figuren drehen sich vorn weiter zum Betrachter (Gesicht), Tiere und Drachen zeigen mehr Seite
  const richtung = (F) => {
    const g = F.a.meshes.lit.geometry;
    g.computeBoundingBox();
    const B = g.boundingBox, v = (B.max.z - B.min.z) < (B.max.y - B.min.y) * 0.9 ? (M2D.steil || 0.7) : 0.92;
    return { v, h: Math.PI - 0.92 };
  };
  // Arten aus Lava: [wie kräftig die glühenden Risse im Bild stehen, wie viel gröber ihr Netz ist]. Bei den anderen Golems
  // (Eis, Kristall, Stein) und den Glutdämonen macht es kaum einen Unterschied
  const LAVA = [1.8, 0.4], LAVAG = [1.5, 0.5];
  const NETZ = {
    lavagolem: LAVA, i_magmagolem: LAVA, riss_e_i_magmagolem: LAVA, i_aschedaemon: LAVAG, riss_e_i_aschedaemon: LAVAG,
    schlackenfaust: LAVAG, ignaroth: LAVAG, riss_herr_glut: LAVAG, pyrrhos: LAVAG, molgrath: LAVAG, turm_hueter: LAVAG
  };
  const art = (typ, o = {}) => {
    still();
    const t = MONSTER_TYPES[typ];
    const F = figur(typ);
    if (!F) return null;
    const boss = !!(t.boss || t.raid);
    const aus = { typ, boss, hoehe: F.model.height * F.model.scale * WE, alt: MONSTER_ART[typ] ? MONSTER_ART[typ].h * mon2dScale(typ) : 0, v: {}, h: {} };
    const tempo = Math.max(36, Math.min(96, (t.speed || 60) * 0.92 * 0.7)), RICHT = richtung(F);
    aus.winkel = RICHT.v;
    F.netz = NETZ[typ] ? NETZ[typ][0] : 0;
    F.grob = NETZ[typ] ? NETZ[typ][1] : 1;
    for (const r of ['v', 'h']) {
      const h = RICHT[r], G = aus[r];
      // Stand: ein halber Atemzug
      neu(F, h);
      lauf(F, 1.4);
      G.s = [];
      for (let i = 0; i < 4; i++) { G.s.push(knips(F)); lauf(F, 0.62); }
      // Gang
      neu(F, h);
      F.weg = { x: Math.sin(h) * tempo, y: Math.cos(h) * tempo };
      lauf(F, 1.8);
      if (!aus.gang) { const Z = zyklus(F); aus.gang = { T: Z.T, r: Z.r, L: Z.T * tempo, tempo }; }
      G.g = [];
      for (let i = 0; i < 8; i++) { G.g.push(knips(F)); lauf(F, aus.gang.T / 8); }
      if (o.klein) continue;
      // Angriff: das Ziel steht vor ihm, die Kampfstellung ist schon eingenommen
      const ziel = () => {
        neu(F, h);
        lauf(F, 0.3);
        if (F.a.bs) F.a.bs.engaged = true;
        F.m.target = { x: F.m.x + Math.sin(h) * 60, y: F.m.y + Math.cos(h) * 60, hp: 1, dead: false, r: 10 };
        lauf(F, 0.8);
      };
      ziel();
      const W = windupTime(typ);
      F.m.windupMax = F.m.windup = W;
      G.a = [];
      lauf(F, W * 0.45);
      G.a.push(knips(F));
      lauf(F, W * 0.55 - 0.05);
      G.a.push(knips(F));
      lauf(F, 0.07);
      G.a.push(knips(F));
      for (const d of [0.1, 0.15, 0.17]) { lauf(F, d); G.a.push(knips(F)); }
      // Zauber der Bosse
      if (boss) {
        ziel();
        const c = { kind: 'nova', t0: game.time, d: 1, dir: h };
        F.m.bsCast = c;
        F.m.aelCast = c;
        G.z = [];
        for (const d of [0.4, 0.5, 0.2, 0.35]) { lauf(F, d); G.z.push(knips(F)); }
      }
      // Sturz
      neu(F, h);
      lauf(F, 0.6);
      const e = { type: 'corpse', typeId: typ, v3: F.v, x: F.m.x, y: feetY(F.m), flip: false, dur: 9, start: game.time, h3: h, heading3: h };
      const d3 = F.model.def3, lie = d3 && d3.tod ? d3.tod.at + d3.tod.dur + 0.12 : 2.6;
      G.t = [];
      let u = 0;
      for (const k of [0.25, 0.52, 0.8, 1]) {
        const bis = k * lie + (k === 1 && !d3 ? 0.7 : 0);
        while (u < bis) { leiche(F, e, FF); u += FF; }
        G.t.push(bild(F, e.x * U3, e.y * U3));
      }
      aus.lie = lie;
    }
    if (F.a.group.parent) F.a.group.parent.remove(F.a.group);
    return aus;
  };
  // Mini-Bosse (Haustiere): dieselbe Figur in Haustiergröße, nur Stand und Gang
  const mini = (id) => {
    const D = HAUSTIERE.find((d) => d.id === id), F = figur(D.mini.typ), alt = PU;
    const k = (D.mini.h2 * HST_GROSS2D_PIX) / (F.model.height * F.model.scale * WE);
    PU *= k;
    try {
      const A = art(D.mini.typ, { klein: true });
      A.typ = id;
      A.hoehe *= k;
      A.gang.L *= k;
      return A;
    } finally { PU = alt; }
  };
  return { art, mini, U, WE };
})();
