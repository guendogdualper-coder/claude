// Aelvyr, Wyrm des Abgrunds (Endboss von Karte 10, Halle raid_aelvyr): Farben, Haltung und eigene Effekte.
//
// Körper und Bewegung sind seit 16.77 die der Großdrachen (drei-grossdrache.js, drei-grossdrache-gang.js): eine Haut aus
// einem Guss, Schuppen, echte Flügel, Füße, die am Boden bleiben. Hier stehen seine Angriffseffekte in 3D (aelFx3):
// Abgrund-Atem als Kegel mit Teilchen, herabstürzende Kristallsplitter, Druckwelle aus Staub, Dampf beim Brüllen,
// Splitter beim Tod. Keine Bodenringe. aelSkin3, aelChainW3 und aelBoneAt3 (Gewichte je Ecke) nutzen auch die anderen Bosse.
// Der Kampfkreis (r 74) ist unverändert: Treffer, Reichweiten und Zielwahl wie bisher.

// Modellmaß und Leuchtfarben der Effekte (Hautfarben: GDR_AELVYR3)
const AEL3 = { scale: 1.0, glow: '#8fdcff', glowV: '#b48cff' };

// Gewichte zu skinIndex/skinWeight (höchstens vier, gleiche Knochen zusammengefasst)
function aelPushW3(si, sw, list) {
  const m = new Map();
  for (const [bn, w] of list) if (w > 1e-4) m.set(bn, (m.get(bn) || 0) + w);
  const w = [...m].sort((p, q) => q[1] - p[1]).slice(0, 4);
  const sum = w.reduce((acc, [, v]) => acc + v, 0) || 1;
  for (let k = 0; k < 4; k++) {
    si.push(w[k] ? w[k][0] : 0);
    sw.push(w[k] ? w[k][1] / sum : 0);
  }
}

// Form mit eigenen Knochengewichten: fn(x, y, z) → [[Knochen, Gewicht], …]. Die Form liegt schon im Modellraum.
function aelSkin3(key, geo, fn) {
  return geo3('ael:skin:' + key, () => {
    const g = geo.clone();
    // keine volle Fassung mitnehmen (lodBig3 würde sie ohne Gewichte einsetzen); offene Formen bleiben offen (Innenseite)
    g.userData = geo.userData && geo.userData.open ? { open: true } : {};
    const P = g.attributes.position;
    const si = [], sw = [];
    for (let i = 0; i < P.count; i++) aelPushW3(si, sw, fn(P.getX(i), P.getY(i), P.getZ(i)));
    g.setAttribute('skinIndex', new THREE.Float32BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    return g;
  });
}
// Gewichte entlang einer Gelenkkette [[Knochen, Punkt], …]: das Stück zwischen Gelenk k und k+1 gehört Knochen k,
// über jedem Gelenk weich zwischen beiden überblendet
function aelChainW3(chain, x, y, z) {
  let best = 1e9, bu = 0;
  for (let k = 0; k < chain.length - 1; k++) {
    const a = chain[k][1], b = chain[k + 1][1];
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const l2 = dx * dx + dy * dy + dz * dz || 1;
    let t = ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / l2;
    if (k > 0) t = Math.max(0, t);
    if (k < chain.length - 2) t = Math.min(1, t);
    const px = a[0] + dx * t - x, py = a[1] + dy * t - y, pz = a[2] + dz * t - z;
    const d = px * px + py * py + pz * pz;
    if (d < best) {
      best = d;
      bu = k + t;
    }
  }
  const g = bu - 0.5;
  const k0 = Math.floor(g);
  const f = g - k0;
  const n = chain.length - 1;
  const bone = (k) => chain[Math.max(0, Math.min(n, k))][0];
  return [[bone(k0), 1 - f], [bone(k0 + 1), f]];
}
// stärkster Knochen an einer Stelle (für feste Teile wie Stacheln und Platten)
function aelBoneAt3(fn, p) {
  const w = fn(p[0], p[1], p[2]);
  let bb = w[0][0], bw = -1;
  for (const [bn, v] of w) if (v > bw) { bw = v; bb = bn; }
  return bb;
}

// --- Modell ----------------------------------------------------------------------------------------------
// Seit 16.77: Körper der Großdrachen (drei-grossdrache.js)
MON3_BUILD.aelvyr = (b) => Object.assign(grossdrache3(b, 'aelvyr', GDR_AELVYR3), { family: 'aelvyr', boss3: null, aelvyr: true, jaw: true });

// --- Falten der Flügel ------------------------------------------------------------------------------------

// --- Animation ------------------------------------------------------------------------------------------
const _aelY = new THREE.Vector3(0, 1, 0);

// Seit 16.77 trägt er den Körper der Großdrachen (drei-grossdrache.js) und bewegt sich wie sie
const AEL_BOSS3 = { kind: 'drake', drake: true, melee: ['bite', 'claw', 'maul', 'bite', 'tail', 'fluegel'], blob: 1.75, pts: GDR_PTS3, emi: [0.03, 0.02, 0.06], felder: { cast: 'aelCast', roar: 'aelRoar', roarFx: (m) => aelRoarFx3(m) } };
const aelAnim3 = (a, e, dt, corpse) => gdrAnim3(a, e, dt, corpse, AEL_BOSS3);

// --- Effekte in 3D (FX3_HOOKS, drei-fx.js) ----------------------------------------------------------------
// Liste laufender Effekte; jeder kennt seinen Anfang, seine Dauer und seine Teile (zufällige Werte einmal festgelegt)
const AEL_FX3 = [];
function aelAddFx3(o) {
  if (!V3.on) return;
  o.t0 = game.time;
  AEL_FX3.push(o);
  if (AEL_FX3.length > 24) AEL_FX3.shift();
}
function aelMouth3(e, out, dir) {
  const a = e && e.__k3 && actors3.get(e.__k3);
  if (!a || !a.model.aelvyr) {
    out.set(e.x * U3, 4, feetY(e) * U3);
    if (dir) dir.set(0, -0.2, 1).normalize();
    return out;
  }
  gdrMaul3(a, out, dir);
  return out;
}
function aelRoarFx3(m) {
  aelAddFx3({ kind: 'roar', m, dur: 1.6 });
  bebenBei(m, 7);
}

const _aelP = new THREE.Vector3();
const _aelP2 = new THREE.Vector3();
const _aelDir = new THREE.Vector3();
const _aelNeg = new THREE.Vector3();
function aelSprite3(h, x, y, z, s, tex, color, op) {
  const o = fx3Take(h, 'sprite');
  o.position.set(x, y, z);
  o.scale.set(s, s, 1);
  fx3Map(o, tex);
  fx3Color(o, color, op);
  return o;
}
function aelShard3(h, x, y, z, s, len, rx, rz, color, op) {
  // verblasst nicht, sondern wird kleiner: voll deckend werden alle Splitter in einem Aufruf gezeichnet (fxb3Solid)
  const o = fx3Take(h, 'splitter'), k = Math.max(0.001, Math.min(1, op));
  o.position.set(x, y, z);
  o.scale.set(s * k, len * k, s * k);
  o.rotation.set(rx, 0, rz);
  o.material.color.set(color);
  o.material.opacity = 1;
  return o;
}
function aelSeed3(f, key, n, make) {
  if (!f[key]) f[key] = Array.from({ length: n }, make);
  return f[key];
}
function aelFx3(h) {
  const now = game.time;
  for (let i = AEL_FX3.length - 1; i >= 0; i--) {
    const f = AEL_FX3[i];
    const u = now - f.t0;
    if (u > f.dur || u < 0) {
      if (u > f.dur) AEL_FX3.splice(i, 1);
      continue;
    }
    const k = u / f.dur;
    if (f.kind === 'breath') aelFxBreath3(h, f, u, k);
    else if (f.kind === 'charge') {
      // Glühen im Maul vor dem Atem
      aelMouth3(f.m, _aelP);
      aelSprite3(h, _aelP.x, _aelP.y, _aelP.z, 0.6 + 1.1 * k, 'disc', AEL3.glow, 0.35 + 0.4 * k);
      aelSprite3(h, _aelP.x, _aelP.y, _aelP.z, 0.3 + 0.5 * k, 'spark', '#e8fbff', 0.5 + 0.4 * k);
      const sd = aelSeed3(f, 'sd', 10, () => ({ a: Math.random() * 6.3, b: Math.random() * 6.3, r: 1.2 + Math.random() * 1.2, o: Math.random() }));
      for (const q of sd) {
        const v = (k + q.o) % 1;
        const r = q.r * (1 - v);
        aelSprite3(h, _aelP.x + Math.cos(q.a) * Math.cos(q.b) * r, _aelP.y + Math.sin(q.b) * r, _aelP.z + Math.sin(q.a) * Math.cos(q.b) * r, 0.18, 'spark', AEL3.glowV, 0.8 * v);
      }
    } else if (f.kind === 'fall') aelFxFall3(h, f, u);
    else if (f.kind === 'gust') aelFxGust3(h, f, u, k);
    else if (f.kind === 'roar') {
      aelMouth3(f.m, _aelP, _aelDir);
      const sd = aelSeed3(f, 'sd', 12, () => ({ o: Math.random() * 0.6, s: 0.5 + Math.random() * 0.6, x: Math.random() - 0.5, y: Math.random() - 0.2 }));
      for (const q of sd) {
        const v = (u - q.o) / 1.0;
        if (v < 0 || v > 1) continue;
        const d = v * 4.5;
        const o = fx3Take(h, 'smoke');
        o.position.set(_aelP.x + _aelDir.x * d + q.x * d * 0.6, _aelP.y + _aelDir.y * d + (q.y + 0.5) * d * 0.5, _aelP.z + _aelDir.z * d + q.x * d * 0.3);
        const s = q.s * (0.6 + v * 2.2);
        o.scale.set(s, s, 1);
        o.material.color.set('#8a7ac8');
        o.material.opacity = 0.32 * (1 - v);
      }
    } else if (f.kind === 'shatter') aelFxShatter3(h, f, u, k);
  }
}
// Abgrund-Atem: Kegel aus drei Hüllen vom Maul entlang der Linie, darin strömende Lichtteilchen und Kristallsplitter
function aelFxBreath3(h, f, u, k) {
  const m = f.m;
  aelMouth3(m, _aelP, null);
  // Ziel am Boden: Ende der Linie
  _aelP2.set(f.tx * U3, 0.3, f.ty * U3);
  _aelDir.subVectors(_aelP2, _aelP);
  const full = _aelDir.length();
  _aelDir.divideScalar(full || 1);
  const grow = Math.min(1, u / 0.18);
  const fade = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
  const len = full * grow;
  const shells = [[2.9, '#3a2290', 0.26], [1.8, AEL3.glowV, 0.3], [0.85, AEL3.glow, 0.45], [0.3, '#f2fdff', 0.6]];
  shells.forEach(([r, col, op], i) => {
    const o = fx3Take(h, 'coneG');
    o.position.copy(_aelP).addScaledVector(_aelDir, len / 2);
    o.scale.set(r * (0.9 + 0.1 * Math.sin(u * 30 + i)), Math.max(0.01, len), r * (0.9 + 0.1 * Math.cos(u * 27 + i)));
    o.quaternion.setFromUnitVectors(_aelY, _aelNeg.copy(_aelDir).negate());
    o.rotateY(u * (2 + i));
    o.material.color.set(col);
    o.material.opacity = op * fade;
  });
  const sd = aelSeed3(f, 'sd', 40, () => ({ o: Math.random(), a: Math.random() * 6.3, r: Math.random(), s: 0.35 + Math.random() * 0.6, c: Math.random() }));
  for (const q of sd) {
    const v = (q.o + u * 1.7) % 1;
    if (v > grow) continue;
    const rr = q.r * 2.6 * v;
    // quer zur Strahlrichtung versetzt
    const px = _aelP.x + _aelDir.x * full * v + Math.cos(q.a) * rr * Math.abs(_aelDir.z);
    const pz = _aelP.z + _aelDir.z * full * v - Math.cos(q.a) * rr * Math.abs(_aelDir.x);
    const py = _aelP.y + _aelDir.y * full * v + Math.sin(q.a) * rr;
    aelSprite3(h, px, Math.max(0.1, py), pz, q.s * (0.6 + v), q.c < 0.5 ? 'spark' : 'disc', q.c < 0.35 ? '#f2fdff' : q.c < 0.7 ? AEL3.glow : AEL3.glowV, 0.75 * fade * (1 - v * 0.4));
  }
  for (const q of aelSeed3(f, 'cr', 8, () => ({ o: Math.random(), a: Math.random() * 6.3, r: Math.random(), sp: Math.random() * 6 }))) {
    const v = (q.o + u * 1.2) % 1;
    if (v > grow) continue;
    const rr = q.r * 1.4 * v;
    aelShard3(h, _aelP.x + _aelDir.x * full * v + Math.cos(q.a) * rr, Math.max(0.15, _aelP.y + _aelDir.y * full * v + Math.sin(q.a) * rr), _aelP.z + _aelDir.z * full * v, 0.08, 0.3, u * 9 + q.sp, u * 7, AEL3.glow, 0.9 * fade);
  }
  // Glut im Maul, am Ende des Strahls wirbeln Funken und Staub auf
  aelSprite3(h, _aelP.x, _aelP.y, _aelP.z, 1.6, 'disc', AEL3.glow, 0.45 * fade);
  if (grow >= 1) {
    aelSprite3(h, _aelP2.x, 0.6, _aelP2.z, 3.2, 'disc', AEL3.glowV, 0.3 * fade);
    for (const q of aelSeed3(f, 'end', 10, () => ({ a: Math.random() * 6.3, o: Math.random(), up: 1 + Math.random() * 2.5 }))) {
      const v = (q.o + u * 1.4) % 1;
      const o = fx3Take(h, 'smoke');
      o.position.set(_aelP2.x + Math.cos(q.a) * v * 2.2, 0.3 + v * q.up, _aelP2.z + Math.sin(q.a) * v * 2.2);
      const s = 0.8 + v * 1.6;
      o.scale.set(s, s, 1);
      o.material.color.set('#3a2c66');
      o.material.opacity = 0.4 * (1 - v) * fade;
    }
  }
}
// Kristallsplitter stürzen vom Himmel und zerspringen am Boden (statt der Meteore)
function aelFxFall3(h, f, u) {
  const fall = f.fall;
  const x = f.x * U3, z = f.y * U3;
  if (u < fall) {
    const q = u / fall;
    const y = 0.2 + (1 - q * q) * 11;
    const ox = (1 - q * q) * 1.6;
    aelShard3(h, x + ox, y + 0.9, z - ox * 0.4, 0.36, 2.2, Math.PI, 0.2, AEL3.glow, 1);
    for (let i = 1; i <= 4; i++) aelSprite3(h, x + ox + i * 0.25, y + 1.6 + i * 0.9, z - ox * 0.4 - i * 0.1, 0.9 - i * 0.12, 'disc', i < 2 ? AEL3.glow : AEL3.glowV, 0.5 - i * 0.08);
    // Schatten wächst am Boden
    const sh = fx3Take(h, 'planeN');
    fx3Ground(sh, f.x, f.y, 0.4 + q * 1.2, 0.05, 'disc');
    fx3Color(sh, '#120c2a', 0.25 + q * 0.35);
    return;
  }
  const v = (u - fall) / (f.dur - fall);
  const sd = aelSeed3(f, 'sd', 12, () => ({ a: Math.random() * 6.3, sp: 2 + Math.random() * 4, up: 2 + Math.random() * 5, s: 0.06 + Math.random() * 0.12, l: 0.2 + Math.random() * 0.4, r: Math.random() * 6 }));
  const tt = u - fall;
  for (const q of sd) {
    const y = 0.3 + q.up * tt - 9 * tt * tt;
    if (y < 0) continue;
    aelShard3(h, x + Math.cos(q.a) * q.sp * tt, y, z + Math.sin(q.a) * q.sp * tt, q.s, q.l, tt * 10 + q.r, tt * 8, q.r > 3 ? AEL3.glow : AEL3.glowV, 1 - v);
  }
  // Rest des Kristalls steckt kurz im Boden und versinkt
  if (v < 0.8) aelShard3(h, x, 0.4 - v * 0.7, z, 0.34, 1.3, Math.PI + 0.15, 0.1, AEL3.glow, Math.min(1, 2.4 * (0.8 - v)));
  aelSprite3(h, x, 0.6, z, 2.4 * (1 - v * 0.5), 'disc', AEL3.glow, 0.35 * (1 - v));
}
// Flügelstoß / Landung: Staub und Splitter fliegen flach nach außen (eine Wolke, keine Linie am Boden).
// Seit 17.05 quillt der Staub in den ersten Bildern auf, vorher stand die Wolke von einem Bild aufs andere da.
function aelFxGust3(h, f, u, k) {
  const x = f.x * U3, z = f.y * U3;
  const R = f.r || 12;
  const sd = aelSeed3(f, 'sd', 30, () => ({ a: Math.random() * 6.3, s: 0.8 + Math.random() * 1.3, y: 0.2 + Math.random() * 0.9, d: 0.6 + Math.random() * 0.4 }));
  const e = easeOut(k);
  const an = Math.min(1, u / 0.12); // Staub und Splitter blenden in 0,12 s ein
  const auf = an * an * (3 - 2 * an);
  for (const q of sd) {
    const d = 0.5 + auf + R * q.d * e;
    const o = fx3Take(h, 'smoke');
    o.position.set(x + Math.cos(q.a) * d, q.y + e * 0.6, z + Math.sin(q.a) * d * 0.9);
    const s = q.s * (0.7 + e * 1.6);
    o.scale.set(s, s, 1);
    o.material.color.set(q.d > 0.8 ? '#7a6ab8' : '#4a3a80');
    o.material.opacity = 0.5 * (1 - k) * auf;
  }
  for (const q of aelSeed3(f, 'sp', 34, () => ({ a: Math.random() * 6.3, d: 0.5 + Math.random() * 0.5, up: 1 + Math.random() * 3, c: Math.random() }))) {
    const d = 1 + R * 1.1 * q.d * e;
    const y = 0.3 + q.up * k * 2 - 4 * k * k;
    if (y < 0) continue;
    aelSprite3(h, x + Math.cos(q.a) * d, y, z + Math.sin(q.a) * d * 0.9, 0.22, 'spark', q.c < 0.5 ? AEL3.glow : AEL3.glowV, 0.9 * (1 - k) * auf);
  }
}
// Tod: die Kristalle auf dem Rücken zerspringen – Splitter fliegen hoch und fallen, Funken, das Leuchten erlischt
function aelFxShatter3(h, f, u, k) {
  const a = f.a;
  if (!a || !a.bones) return;
  const kn = [GDR.chest, GDR.body, GDR.t[0], GDR.t[1], GDR.hals[0], GDR.hals[2]];
  const sd = aelSeed3(f, 'sd', 26, (v, i) => ({ b: kn[i % 6], ox: (Math.random() - 0.5) * 0.4, oz: (Math.random() - 0.5) * 0.5, a: Math.random() * 6.3, sp: 1.5 + Math.random() * 4, up: 3 + Math.random() * 5, s: 0.05 + Math.random() * 0.1, l: 0.28 + Math.random() * 0.5, r: Math.random() * 6 }));
  if (!f.base) {
    // Ausgangspunkte einmal aus den Knochen (über dem Rücken)
    f.base = sd.map((q) => {
      const p = new THREE.Vector3(q.ox, 0.45, q.oz);
      a.bones[q.b].localToWorld(p);
      return p;
    });
  }
  sd.forEach((q, i) => {
    const p = f.base[i];
    const y = p.y + q.up * u - 9 * u * u;
    if (y < 0.05) return;
    aelShard3(h, p.x + Math.cos(q.a) * q.sp * u, y, p.z + Math.sin(q.a) * q.sp * u, q.s, q.l, u * 8 + q.r, u * 6, q.r > 3 ? AEL3.glow : AEL3.glowV, Math.min(1, 2.2 * (1 - k)));
    if (i % 2 === 0) aelSprite3(h, p.x + Math.cos(q.a) * q.sp * u * 0.8, Math.max(0.1, y + 0.2), p.z + Math.sin(q.a) * q.sp * u * 0.8, 0.3, 'spark', '#f2fdff', 0.8 * (1 - k));
  });
}
if (typeof FX3_HOOKS !== 'undefined') FX3_HOOKS.push({ parts: [], fn: aelFx3 });

// --- Anbindung an den Kampf (gegner.js, endboss.js, effekte.js) -------------------------------------------
// Ankündigung eines Endboss-Angriffs (Host und Mitspieler): Pose merken, Effekte anlegen. Gibt true zurück, wenn der
// gewöhnliche Meteor-Fall entfallen soll (in 3D stürzen stattdessen Kristalle).
function aelTelegraph(m, kind, circles, inner, delay) {
  const now = game.time;
  let dir = null;
  if (kind === 'line' && circles.length) {
    const end = circles[circles.length - 1];
    dir = Math.atan2(end.x - m.x, end.y - feetY(m));
  } else if ((kind === 'buster' || kind === 'charge' || kind === 'leap') && circles.length) {
    const end = circles[circles.length - 1];
    dir = Math.atan2(end.x - m.x, end.y - feetY(m));
  }
  m.aelCast = { kind, t0: now, d: delay, dir };
  if (!V3.on) return false;
  if (kind === 'line' && circles.length) {
    const end = circles[circles.length - 1];
    aelAddFx3({ kind: 'charge', m, dur: delay });
    later(delay, () => aelAddFx3({ kind: 'breath', m, tx: end.x + (end.x - m.x) * 0.08, ty: end.y + (end.y - feetY(m)) * 0.08, dur: 0.95 }));
  } else if (kind === 'meteor') {
    for (const c of circles) later(Math.max(0, delay - 0.5), () => aelAddFx3({ kind: 'fall', x: c.x, y: c.y, fall: 0.5, dur: 1.4 }));
    return true;
  } else if (kind === 'nova') {
    later(delay, () => {
      aelAddFx3({ kind: 'gust', x: m.x, y: feetY(m), r: 13, dur: 1.1 });
      bebenBei(m, 10);
    });
  } else if (kind === 'slam') later(delay, () => aelAddFx3({ kind: 'gust', x: m.x, y: feetY(m), r: 7, dur: 0.8 }));
  else if (kind === 'leap') later(delay + 0.3, () => aelAddFx3({ kind: 'gust', x: m.x, y: feetY(m), r: 6, dur: 0.7 }));
  else if (kind === 'doom') {
    later(0.2, () => aelAddFx3({ kind: 'gust', x: m.homeX, y: m.homeY, r: 6, dur: 0.9 }));
    later(delay, () => {
      aelAddFx3({ kind: 'gust', x: m.homeX, y: m.homeY + 10, r: 16, dur: 1.3 });
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + Math.random() * 0.5;
        const d = 180 + Math.random() * 300;
        later(Math.random() * 0.5, () => aelAddFx3({ kind: 'fall', x: m.homeX + Math.cos(a) * d, y: m.homeY + Math.sin(a) * d, fall: 0.45, dur: 1.3 }));
      }
    });
  }
  return false;
}
// Brüllen beim Phasenwechsel (raidRoarFx, auch beim Mitspieler)
function aelRoar(m) {
  m.aelRoar = game.time;
  aelRoarFx3(m);
  aelAddFx3({ kind: 'gust', x: m.x, y: feetY(m), r: 9, dur: 1.2 });
}
// Tod: längere Leiche (Zusammensinken), Blickrichtung behalten
function aelCorpse(m, e) {
  e.dur = 4.6;
  const a = m.__k3 && actors3.get(m.__k3);
  if (a) e.heading3 = a.heading;
  bebenBei(m, 10);
}
// Leiche in 3D (syncCorpse3): Todesanimation, ab 1,3 s zerspringen die Kristalle, danach liegt er still und versinkt am
// Ende wie die übrigen Bosse (BS_TOD3; bis 16.76 rutschte er schon nach drei Sekunden mit festem Tempo in den Boden)
function aelCorpse3(a, e) {
  if (e.heading3 != null) a.heading = e.heading3;
  e.dur = Math.max(e.dur || 0, BS_TOD3.dur);
  const dt = Math.min(0.1, Math.max(0, game.time - (a.aelT ?? game.time)));
  a.aelT = game.time;
  const S = aelAnim3(a, e, dt || 1 / 60, true);
  const u = game.time - e.start;
  if (u > 1.3 && !e.aelShatter) {
    e.aelShatter = true;
    aelAddFx3({ kind: 'shatter', a, dur: 1.6 });
    bebenBei(e, 9);
  }
  if (u > BS_TOD3.sinkAt - 0.2 && !e.bsDust2) {
    e.bsDust2 = true;
    bsAddFx3({ kind: 'death', a, def: AEL_BOSS3, th: BS_FXT3.kristall || BS_FXT3.erde, dur: BS_TOD3.sinkDur + 0.3, soft: true });
  }
  bsSinkt3(a, u);
  if (a.mats.glow && u > 1.3) a.mats.glow.color.setScalar(Math.max(0.3, 0.9 - (u - 1.3) * 0.5));
  if (a.mats.lit) a.mats.lit.emissive.setRGB(0, 0, 0);
  return S;
}
