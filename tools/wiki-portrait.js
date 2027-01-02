// Wird vom Wiki-Bauskript in die Spielseite geladen (nicht Teil des Spiels): 3D-Bilder von Monstern, NPCs und
// Spielerfiguren mit durchsichtigem Hintergrund.
//
// Seit 17.07 stehen Monster so da wie im Spiel: Sie laufen zwei Sekunden lang durch dieselben Bewegungen (Körper, Flügel und
// Schwänze sind ohne sie in der Grundstellung ausgestreckt, Schlangen lagen als gerader Strich im Bild). Der Ausschnitt
// richtet sich nach den gemalten Punkten statt nach den Maßen des Modells, darum füllt jede Figur ihr Bild.
window.wikiPortrait3 = function (kind, id, size = 256, yaw = -0.5) {
  if (!V3.on || !V3.gl) return null;
  const P = (window._wikiP = window._wikiP || {});
  if (!P.scene) {
    P.scene = new THREE.Scene();
    const hemi = new THREE.HemisphereLight(0xe4f2ff, 0x5a4a3a, 0.62);
    const sun = new THREE.DirectionalLight(0xfff0d4, 0.86);
    sun.position.set(-2.6, 5, 5.4);
    const fill = new THREE.DirectionalLight(0xd8e4ff, 0.2);
    fill.position.set(4, 2, 3);
    P.scene.add(hemi, sun, sun.target, fill);
    P.cam = new THREE.PerspectiveCamera(24, 1, 0.1, 400);
    P.rt = {};
  }
  let model;
  let v = -1;
  if (kind === 'monster') {
    const T = MONSTER_TYPES[id];
    if (!T || T.crystal) return null;
    v = monArten3(id) > 1 ? 0 : -1;
    model = model3(monKey3(id, v), (b) => monsterBuild(b, id, v));
  } else if (kind === 'npc') model = model3('wiki:n:' + id, (b) => buildNpc3(b, id));
  else if (kind === 'player') model = model3('wiki:p:' + id.classId + id.sex, (b) => humanoid3(b, playerConfig3(id)));
  else if (kind === 'ding') model = model3('wiki:d:' + id.key, id.build); // Bauwerke: { key, build }
  if (!model) return null;
  const a = makeActor(model);
  if (kind === 'monster') wikiStand3(a, id, yaw);
  else {
    resetBones(a);
    if (kind === 'player') {
      a.bones[BH.head].rotation.x = -0.08;
      readyPose3(a.bones, id);
    }
    a.group.rotation.set(0, yaw, 0);
    a.group.position.set(0, 0, 0);
    a.group.scale.setScalar(model.scale);
  }
  for (const k of ['shadow', 'aura']) if (a.meshes[k]) a.meshes[k].visible = false;
  P.scene.add(a.group);
  a.group.updateMatrixWorld(true);

  const gl = V3.gl;
  const alt = { rt: gl.getRenderTarget(), c: gl.getClearColor(new THREE.Color()), a: gl.getClearAlpha(), s: gl.shadowMap.enabled, f: V3.fadeScreen[2] };
  gl.shadowMap.enabled = false;
  V3.fadeScreen[2] = 0; // Bosse werden sonst dort durchsichtig, wo im Spiel die eigene Figur steht
  gl.setClearColor(0x000000, 0);
  const malen = (W) => {
    const rt = P.rt[W] || (P.rt[W] = { z: new THREE.WebGLRenderTarget(W, W), b: new Uint8Array(W * W * 4) });
    gl.setRenderTarget(rt.z);
    gl.clear();
    gl.render(P.scene, P.cam);
    gl.readRenderTargetPixels(rt.z, 0, 0, W, W, rt.b);
    return rt.b;
  };
  // gemalte Punkte: [links, oben, rechts, unten] oder null
  const rand = (W) => {
    const b = malen(W);
    let x0 = W, y0 = W, x1 = -1, y1 = -1;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (b[((W - 1 - y) * W + x) * 4 + 3] > 24) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return x1 < 0 ? null : [x0, y0, x1, y1];
  };
  const cam = P.cam;
  const pos = a.group.position;
  const G = 200; // grobes Bild zum Suchen
  let hoch = Math.max((model.height || 1.6) * model.scale, 0.8) * 1.9;
  let R = null;
  let c = null;
  try {
    for (let k = 0; k < 5; k++, hoch *= 1.45) {
      // weit weg und lange Brennweite: kaum Verzerrung bei ausladenden Flügeln und Schwänzen
      const dist = hoch / (2 * Math.tan((cam.fov * Math.PI) / 360));
      cam.clearViewOffset();
      cam.aspect = 1;
      cam.position.set(pos.x, pos.y + hoch * 0.3 + dist * 0.24, pos.z + dist);
      cam.lookAt(pos.x, pos.y + hoch * 0.3, pos.z);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld(true);
      if (a.blob) a.blob.visible = false;
      R = rand(G);
      if (!R) break;
      // weicher Schatten unter den Füßen nur, wenn er den Ausschnitt nicht vergrößert (Fliegendes, Schmales)
      if (a.blob) {
        a.blob.visible = true;
        const S = rand(G);
        const breit = R[2] - R[0];
        const lang = R[3] - R[1];
        if (S && S[2] - S[0] <= breit * 1.1 + 2 && S[3] - S[1] <= lang * 1.06 + 2) R = S;
        else a.blob.visible = false;
      }
      if (R[0] > 0 && R[1] > 0 && R[2] < G - 1 && R[3] < G - 1) break;
    }
    if (R) {
      const s = Math.max(R[2] - R[0] + 1, R[3] - R[1] + 1) * 1.07 + 2;
      const FEIN = 1000;
      const m = FEIN / G;
      cam.setViewOffset(FEIN, FEIN, ((R[0] + R[2] + 1) / 2 - s / 2) * m, ((R[1] + R[3] + 1) / 2 - s / 2) * m, s * m, s * m);
      cam.updateProjectionMatrix();
      const W = size * 3; // dreifach malen und verkleinern: glatte Kanten
      const buf = malen(W);
      // halb Durchsichtiges (Geister, Flammen) kommt mit Deckkraft malgenommen aus der Grafikkarte
      for (let i = 0; i < buf.length; i += 4) {
        const al = buf[i + 3];
        if (al > 0 && al < 255) for (let j = 0; j < 3; j++) buf[i + j] = Math.min(255, Math.round((buf[i + j] * 255) / al));
      }
      const g = document.createElement('canvas');
      g.width = g.height = W;
      const gx = g.getContext('2d');
      const im = gx.createImageData(W, W);
      const row = W * 4;
      for (let y = 0; y < W; y++) im.data.set(buf.subarray((W - 1 - y) * row, (W - y) * row), y * row);
      gx.putImageData(im, 0, 0);
      c = document.createElement('canvas');
      c.width = c.height = size;
      const cx = c.getContext('2d');
      cx.imageSmoothingEnabled = true;
      cx.imageSmoothingQuality = 'high';
      cx.drawImage(g, 0, 0, size, size);
    }
  } finally {
    cam.clearViewOffset();
    gl.setRenderTarget(alt.rt);
    gl.setClearColor(alt.c, alt.a);
    gl.shadowMap.enabled = alt.s;
    V3.fadeScreen[2] = alt.f;
    P.scene.remove(a.group);
    disposeActor(a);
  }
  return c ? c.toDataURL('image/png') : null;
};

// Monster zwei Sekunden lang stehen lassen wie im Spiel, ohne Klänge, Funken, Brüllen und Einlagen (Strecken, Putzen)
function wikiStand3(a, id, yaw) {
  const aus = {};
  for (const f of ['bsBlink3', 'bsAddFx3', 'bsRoarFx3', 'shakeScreen', 'particles', 'addEffect']) if (typeof window[f] === 'function') {
    aus[f] = window[f];
    window[f] = () => {};
  }
  const alt = [game.time, LOAD.lodK, LOAD.force];
  const zufall = Math.random;
  // immer dieselben Zahlen: gleiche Haltung bei jedem Bau
  let n = 11;
  Math.random = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  LOAD.lodK = 0;
  LOAD.force = 0;
  try {
    const m = createMonster(id, 4000, 4000, {});
    Object.assign(m, { lab: 1, state: 'chase', hp: m.maxHp, target: null, bsRoar: -99, aelRoar: -99, id: 1, windup: 0, attackAnim: 0, moving: false });
    Object.assign(a, { heading: yaw, want: yaw, lastX: null, refX: null, lastY: null, lift: 0 });
    for (let i = 0; i < 120; i++) {
      game.time += 1 / 60;
      a.want = a.heading = yaw;
      if (a.bs) {
        a.bs.geste = null;
        a.bs.gestAb = 1e9;
        if (a.bs.tie) Object.assign(a.bs.tie, { ein: null, einAb: 1e9, blitz: 0 });
      }
      if (a.gd3) Object.assign(a.gd3, { ein: null, einAb: 1e9 });
      if (a.model.aelvyr) aelAnim3(a, m, 1 / 60);
      else if (a.model.boss3) bossAnim3(a, m, 1 / 60);
      else animateCreature(a, m, 1 / 60, false, 0, 0, 0);
    }
  } finally {
    Math.random = zufall;
    [game.time, LOAD.lodK, LOAD.force] = alt;
    Object.assign(window, aus);
  }
}
